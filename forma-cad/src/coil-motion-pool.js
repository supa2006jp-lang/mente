const infrastructureError=message=>Object.assign(Error(message),{coilWorkerUnavailable:true});

// At most four short-lived engines. Small jobs and low-memory devices retain
// the serial path; no SharedArrayBuffer or special hosting headers are needed.
export function coilMotionWorkerCount(q,{cores=globalThis.navigator?.hardwareConcurrency??1,memory=globalThis.navigator?.deviceMemory}={}){
 if(!(cores>=4&&(memory==null||memory>=4)&&(q.jointLatch||q.turns>=2)&&q.radius>=8))return 0;
 return cores>=8&&memory>=8?4:2;
}

export async function finishCoilSteps(steps,onProgress,{advance=(method,value)=>steps[method](value),parallel=parallelCoilMotion}={}){
 let method='next',value;
 try{
  while(true){
   const step=advance(method,value);if(step.done)return step.value;
   method='next';value=undefined;
   if(step.value?.type==='coilMotion'){
    try{value=await parallel(step.value,onProgress);}
    // Resume through the generator's catch blocks so history errors retain
    // their feature IDs and diagnostics, exactly like serial native errors.
    catch(error){method='throw';value=error;}
   }
  }
 }finally{steps.return();}
}

export async function parallelCoilMotion(task,onProgress,{count=coilMotionWorkerCount(task.q),factory}={}){
 if(!Number.isFinite(count)||count<2||task.samples.length<4)return undefined;
 const workers=[];let timer;
 try{
  const body=task.body.serialize(),lid=task.lid.serialize(),size=body.length+lid.length;
  if(size>16*1024*1024)return undefined;
  const capacity=Math.min(size>4*1024*1024?2:4,Math.floor(count),task.samples.length);
  const url=new URL('coil-motion-worker.js',import.meta.url);url.search=new URL(import.meta.url).search;
  return await new Promise((resolve,reject)=>{
   const checks=new Array(task.samples.length);let next=0,done=0,settled=false;
   const fail=error=>{if(!settled){settled=true;reject(error);}};
   timer=setTimeout(()=>fail(infrastructureError('開閉検査の応答がありません')),Math.min(480000,60000+Math.ceil(task.samples.length/capacity)*12000));
   for(let slot=0;slot<capacity&&!settled;slot++){
    let worker,pending=-1,ready=false;
    try{worker=factory?factory(url,slot):new Worker(url,{type:'module'});workers.push(worker);}catch(error){fail(infrastructureError(error.message));break;}
    const send=data=>{try{worker.postMessage(data);}catch(error){fail(infrastructureError(error.message));}};
    // Faster engines take the next pose instead of waiting for a fixed batch.
    // Shapes and release geometry are reused for this job only.
    const takeNext=()=>{if(settled||next>=task.samples.length)return;pending=next++;send({type:'sample',slot,index:pending,sample:task.samples[pending]});};
    worker.onerror=event=>fail(infrastructureError(event.message||'開閉検査を開始できません'));
    worker.onmessageerror=()=>fail(infrastructureError('開閉検査の結果を受信できません'));
    worker.onmessage=({data})=>{
     if(settled)return;
     if(data?.slot!==slot){fail(Error('開閉の検査結果が一致しません'));return;}
     if(data.error){fail(data.infrastructure?infrastructureError(data.error):Error(data.error));return;}
     if(data.ready===true&&!ready){ready=true;takeNext();return;}
     if(!ready||pending<0||data.index!==pending||!data.check){fail(Error('開閉の検査結果が不足、または一致していません'));return;}
     checks[pending]=data.check;pending=-1;done++;
     onProgress?.({stage:'開閉の干渉を確認しています',current:done,total:task.samples.length});
     if(done===task.samples.length){settled=true;resolve(checks);}else takeNext();
    };
    send({type:'init',slot,body,lid,q:task.q,seating:task.seating});
   }
  });
 }catch(error){if(error.coilWorkerUnavailable)return undefined;throw error;}
 finally{clearTimeout(timer);workers.forEach(worker=>worker.terminate());}
}
