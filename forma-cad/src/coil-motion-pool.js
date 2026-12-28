import {previousInputs,inputTransfers,prepareMotionInputs} from './coil-motion-inputs.js';
import {loadCoilSides,saveCoilSides} from './coil-archive.js';
import {startFixation,pendingFixation,observeFixation} from './coil-fixation-jobs.js';
import {coilCheckpoint,motionBreps,coilSeatJob,coilAngleJobs,primeCoilMotion,parallelCoilDisplay,parallelCoilParts,takeEngine,releaseEngine} from './coil-engines.js';
import {cancelledCadJob} from './cad-steps.js';
import {assetUrl} from './asset-url.js';
const infrastructureError=message=>Object.assign(Error(message),{coilWorkerUnavailable:true});

// Keep smaller jobs on the original budget. Only long latch sweeps benefit
// from extra engines on high-core devices, with a separate BREP size cap.
export function coilMotionWorkerCount(q,{cores=globalThis.navigator?.hardwareConcurrency??1,memory=globalThis.navigator?.deviceMemory}={}){
 if(!(cores>=4&&(memory==null||memory>=4)&&(q.jointLatch||q.turns>=2)&&q.radius>=8))return 0;
 if(q.jointLatch&&cores>=12&&memory>=8)return 6;
 return cores>=8&&memory>=8?4:2;
}

// Initial WASM loading belongs to the worker, not to the first set of
// dimensions. A superseding request should inherit the same startup.
export async function waitForCoilEngine(startup,signal){
 if(!signal)return startup;
 if(signal.aborted)throw cancelledCadJob();
 let cancel;
 const interrupted=new Promise((_,reject)=>{
  cancel=()=>reject(cancelledCadJob());
  signal.addEventListener('abort',cancel,{once:true});
 });
 try{return await Promise.race([startup,interrupted]);}
 finally{signal.removeEventListener('abort',cancel);}
}

export async function finishCoilSteps(steps,onProgress,{advance=(method,value)=>steps[method](value),parallel=parallelCoilMotion,parts=parallelCoilParts,signal}={}){
 let method='next',value;
 try{
  while(true){
   if(signal?.aborted)throw cancelledCadJob();
   const step=advance(method,value);if(step.done)return step.value;
   method='next';value=undefined;
   if(step.value?.type==='coilCheckpoint'){
    await coilCheckpoint(signal);
   }else if(step.value?.type==='coilArchiveRead'){
    value=await loadCoilSides(step.value.key,step.value.wanted,true);
   }else if(step.value?.type==='coilArchiveWrite'){
    value=await saveCoilSides(step.value.key,step.value.parts,step.value.meshes,step.value.finishes);
   }else if(step.value?.type==='coilBegin'){
    startFixation(step.value,coilMotionWorkerCount(step.value.q),onProgress);
   }else if(step.value?.type==='coilWarm'){
    const {q,dimensions}=step.value;
    const subscribe=send=>observeFixation(q,dimensions,(checks,partial)=>{
     const count=send(checks,partial);
     if(count)onProgress?.({stage:'たわみが分かった位置から開閉を確認しています',earlyCoilAngles:count,partialRelease:partial});
    });
    if(primeCoilMotion(step.value,coilMotionWorkerCount(q),subscribe))
     onProgress?.({stage:'プレビューと並行して閉じた位置を検査しています',earlyCoilSeat:true});
   }else if(step.value?.type==='coilRelease'){
    value=await pendingFixation(step.value,signal,onProgress);
   }else if(step.value?.type==='coilDisplay'){
    try{value=await parallelCoilDisplay(step.value,{signal});}
    catch(error){method='throw';value=error;}
   }else if(step.value?.type==='coilMotion'||step.value?.type==='coilParts'){
    try{value=step.value.type==='coilParts'?await parts(step.value,onProgress,{signal}):await parallel(step.value,onProgress,{signal});}
    // Resume through the generator's catch blocks so history errors retain
    // their feature IDs and diagnostics, exactly like serial native errors.
    catch(error){method='throw';value=error;}
   }
  }
 }finally{steps.return();}
}

export async function parallelCoilMotion(task,onProgress,{count=coilMotionWorkerCount(task.q),factory,signal}={}){
 if(!Number.isFinite(count)||count<2||task.samples.length<4)return undefined;
 const workers=[];let timer,prepareTimer,cancel,reuse=false;
 try{
  const pair=motionBreps(task);
  if(!pair)return undefined;
  const {body,lid,size}=pair;
  const extended=task.q.jointLatch&&task.samples.length>=24&&size<=2*1024*1024;
  const capacity=Math.min(size>4*1024*1024?2:extended?6:4,Math.floor(count),task.samples.length);
  const url=assetUrl('coil-motion-worker.js');
  const canShare=!factory&&typeof WorkerGlobalScope!=='undefined'&&extended;
  if(signal?.aborted)throw cancelledCadJob();
  const join=canShare?previousInputs(pair,task.q):null;
  const group=canShare&&!join?prepareMotionInputs(pair,task.q,capacity):[];
  return await new Promise((resolve,reject)=>{
   const checks=new Array(task.samples.length),idle=[],prepared=new Set();
   const queue=task.preparation?[]:task.samples.map((_,i)=>i);
   let done=0,settled=false,preparing=!!task.preparation,started=false;
   const fail=error=>{if(!settled){settled=true;reject(error);}};
   const finish=()=>{if(!settled&&!preparing&&done===checks.length){settled=true;reuse=!factory&&size<=2*1024*1024;resolve(checks);}};
   cancel=()=>fail(cancelledCadJob());
   if(signal?.aborted){cancel();return;}
   signal?.addEventListener('abort',cancel,{once:true});
   // Each prepared volume belongs to one solver. All other samples
   // stay available to the first free engine.
   const reserved=new Map();
   const dispatch=()=>{
    for(let i=0;!settled&&i<idle.length&&queue.length;){
     const {slot,run}=idle[i];
     const hasProbe=reserved.size&&[...reserved.values()].includes(slot);
     const pos=reserved.size?queue.findIndex(index=>hasProbe?reserved.get(index)===slot:!reserved.has(index)):0;
     if(pos<0){i++;continue;}
     const [index]=queue.splice(pos,1);
     idle.splice(i,1);reserved.delete(index);run(index);
    }
   };
   // The same parent kernel that built the solids probes one latch position
   // at a time. Yield between native calls so completed workers can refill.
   // Never clone native wrappers or send a default deflection for an unready pose.
   const prepareNext=()=>{
    if(settled)return;
    try{
     const step=task.preparation.next();
     if(step.done){
      if(prepared.size!==checks.length)throw Error('開閉の検査結果が不足しています');
      preparing=false;finish();return;
     }
     const index=step.value;
     if(!Number.isInteger(index)||index<0||index>=checks.length||prepared.has(index))throw Error('開閉の検査位置が一致しません');
     prepared.add(index);queue.push(index);dispatch();
     if(task.readyRelease&&prepared.size<checks.length)queueMicrotask(prepareNext);
     else prepareTimer=setTimeout(prepareNext,0);
    }catch(error){fail(error);}
   };
   timer=setTimeout(()=>fail(infrastructureError('開閉検査の応答がありません')),Math.min(480000,60000+Math.ceil(task.samples.length/capacity)*12000));
   for(let slot=0;slot<capacity&&!settled;slot++){
    let worker,pending=-1,ready=false;
    try{worker=factory?factory(url,slot):takeEngine(slot);workers.push(worker);}catch(error){fail(infrastructureError(error.message));break;}
    const seat=coilSeatJob(worker,pair),angles=coilAngleJobs(worker,pair);
    if(angles)task.samples.forEach((sample,i)=>{
     if(angles.has(sample.turns))reserved.set(i,slot);
    });
    if(seat)task.samples.forEach((sample,i)=>{
     if((sample.turns===0&&seat!=='tightening')||(sample.probeSeat&&seat!=='closed'))reserved.set(i,slot);
    });
    const send=data=>{try{worker.postMessage(data,inputTransfers(data.inputs));}catch(error){fail(infrastructureError(error.message));}};
    // Faster engines take the next pose instead of waiting for a fixed batch.
    // Shapes and release geometry are reused for this job only.
    const takeNext=()=>{
     idle.push({slot,run(index){pending=index;send({type:'sample',slot,index,sample:task.samples[index]});}});
     dispatch();
     if(preparing&&!started){started=true;prepareTimer=setTimeout(prepareNext,0);}
    };
    worker.onerror=event=>fail(infrastructureError(event.message||'開閉検査を開始できません'));
    worker.onmessageerror=()=>fail(infrastructureError('開閉検査の結果を受信できません'));
    worker.onmessage=({data})=>{
     if(settled)return;
     if(data?.slot!==slot){fail(Error('開閉の検査結果が一致しません'));return;}
     if(data.error){fail(data.infrastructure?infrastructureError(data.error):Error(data.error));return;}
     if(data.ready===true&&!ready){
      if(data.reused?.clearance||data.reused?.fixed)onProgress?.({stage:'同じ接合部の検査用形状を再利用しています',sharedCoilInputs:data.reused});
      if(data.primed)onProgress?.({stage:'開閉検査の準備を再利用しています',primedCoilMotion:true});
      if(angles)for(const [i,owner] of reserved){
       const turns=task.samples[i].turns;
       if(owner===slot&&angles.has(turns)&&!data.primedAngles?.includes(turns))reserved.delete(i);
      }
      if(seat){
       // A cold or mismatching worker must release its reservations.
       for(const [i,owner] of reserved)if(owner===slot&&!angles?.has(task.samples[i].turns)&&(!data.primedSeat||
        (data.primedSeat==='closed'&&task.samples[i].turns!==0)))reserved.delete(i);
       if(data.primedSeat)onProgress?.({stage:data.primedSeat==='tightening'?'締め止めの検査結果を再利用しています':'閉じた位置の干渉量を再利用しています',primedSeat:true});
      }
      ready=true;takeNext();return;
     }
     if(!ready||pending<0||data.index!==pending||!data.check){fail(Error('開閉の検査結果が不足、または一致していません'));return;}
     checks[pending]=data.check;pending=-1;done++;
     if(data.early)onProgress?.({stage:'先に検査した開閉位置を確認しました',reusedCoilAngle:data.check.turns});
     onProgress?.({stage:'開閉の干渉を確認しています',current:done,total:task.samples.length});
     if(done===task.samples.length)finish();else takeNext();
    };
    const inputs=join&&!angles?join():group[slot];
    send({type:'init',slot,body,lid,q:task.q,seating:task.seating,inputs});
   }
   // Queue solved deflections, then check the actual receiver in parallel
   // with solver initialization. Unsolved positions still use prepareNext.
   if(preparing&&task.readyRelease&&!started&&!settled){
    started=true;prepareTimer=setTimeout(prepareNext,0);
   }
  });
 }catch(error){if(error.coilWorkerUnavailable)return undefined;throw error;}
 finally{
  if(cancel)signal?.removeEventListener('abort',cancel);
  clearTimeout(timer);clearTimeout(prepareTimer);
  workers.forEach((worker,slot)=>reuse?releaseEngine(worker,slot):worker.terminate());
 }
}
