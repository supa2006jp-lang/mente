import {cancelledCadJob} from './cad-steps.js';
import {prepareMotionInputs,inputTransfers} from './coil-motion-inputs.js';
import {earlyCoilMesh} from './coil-display.js';
import {packCoilPair} from './coil-archive.js';
import {assetUrl} from './asset-url.js';

// One parent kernel executes one CAD request at a time. Slot zero also
// builds lids so it can retain the previous receiver when the fit changes.
const idle=new Map(),activeRanges=new Map(),startingRanges=new Set();

// The parent worker may need to pump events for its children's module
// loads. Wait just for their WASM requests to start, never for a solution.
async function allowRangeStartup(){
 if(!startingRanges.size)return;
 let timer;
 try{
  await Promise.race([Promise.all([...startingRanges]),new Promise(resolve=>{timer=setTimeout(resolve,220);})]);
 }finally{clearTimeout(timer);}
}
export function takeEngine(slot){
 const entry=idle.get(slot);
 if(!entry){
  const worker=new Worker(assetUrl('coil-motion-worker.js'),{type:'module'});
  // A nested module load failure also bubbles to the parent worker unless
  // cancelled here. Its job-specific onerror still runs the serial fallback.
  worker.addEventListener('error',event=>event.preventDefault());
  return worker;
 }
 clearTimeout(entry.timer);idle.delete(slot);
 return entry.worker;
}
export function releaseEngine(worker,slot,clear=true){
 const previous=idle.get(slot);
 if(previous){clearTimeout(previous.timer);previous.worker.terminate();idle.delete(slot);}
 const drop=()=>{
  const entry=idle.get(slot);
  if(entry?.worker===worker){clearTimeout(entry.timer);idle.delete(slot);}
  worker.terminate();
 };
 worker.onmessage=null;
 worker.onerror=worker.onmessageerror=drop;
 try{
  if(clear){seatJobs.delete(worker);angleJobs.delete(worker);worker.postMessage({type:'clear'});}
  // Keep short bursts warm, without pinning large WASM heaps between edits.
  idle.set(slot,{worker,timer:setTimeout(drop,slot===0?24000:9000)});
 }catch{drop();}
}
export function warmCoilLid(){
 if(idle.has(0)||typeof Worker==='undefined'||(globalThis.navigator?.hardwareConcurrency||1)<4||(globalThis.navigator?.deviceMemory??4)<4)return;
 let worker;
 try{
  worker=takeEngine(0);
  worker.postMessage({type:'prime'});
  releaseEngine(worker,0);
 }catch{worker?.terminate();}
}
// Split the two probes when the worker budget permits it. Jobs may
// queue after the final release page on each engine. Slot 0
// remains available for the lid. Never persist a clearance verdict.
const prepared=new WeakMap(),seatJobs=new WeakMap(),angleJobs=new WeakMap();
let warmSequence=0;
export function coilSeatJob(worker,pair){
 const job=seatJobs.get(worker);
 return job&&job.pair===pair?job.mode:null;
}
export function coilAngleJobs(worker,pair){
 const job=angleJobs.get(worker);
 return job&&job.pair===pair?job.poses:null;
}
export function motionBreps(task){
 const hit=prepared.get(task.body);
 if(hit&&hit.other===task.lid)return hit.pair;
 return packCoilPair(task.body,task.lid,task.compactBrep);
}
export function primeCoilMotion(task,capacity,subscribe){
 if(capacity<2)return;
 const workers=[];
 for(let i=1;i<capacity;i++){
  const worker=idle.get(i)?.worker||activeRanges.get(i);
  if(worker)workers.push({worker,idle:idle.has(i)});
 }
 try{
  const pair=motionBreps(task);
  if(!pair||pair.size>2*1024*1024)return;
  // A manual check has no lock jobs. Start its first solver in the same
  // bounded pool now, and hand it back for the normal motion queue.
  if(!workers.length&&task.q.verifyMotion&&typeof Worker!=='undefined'){
   const count=task.q.jointLatch?Math.min(2,capacity-1):1;
   for(let slot=1;slot<=count;slot++){
    const worker=takeEngine(slot);
    releaseEngine(worker,slot,false);
    workers.push({worker,idle:true});
   }
  }
  if(!workers.length)return;
  prepared.set(task.body,{other:task.lid,pair});
  const {body,lid}=pair;
  let started=false;
  const free=workers.filter(entry=>entry.idle),probe=free[0]||workers[0];
  const both=task.q.jointLatch&&task.q.rimSeat&&!task.q.autoFillet;
  const tighten=both&&capacity>=4?(free[1]||workers.find(entry=>entry!==probe)):null;
  // Prefer a free solver for each producer. A worker still computing
  // a latch range will consume its inputs as soon as that range ends.
  workers.sort((a,b)=>Number(b.idle)-Number(a.idle));
  const key=++warmSequence;
  const group=typeof WorkerGlobalScope==='undefined'?[]:prepareMotionInputs(pair,task.q,workers.length,true);
  for(const [i,entry] of workers.entries()){
   const {worker}=entry;
   const seat=entry===probe?(both&&!tighten?'both':'closed'):entry===tighten?'tightening':null;
   const inputs=group[i];
   worker.postMessage({type:'warmGeometry',body,lid,q:task.q,seat,inputs,key},inputTransfers(inputs));
   angleJobs.set(worker,{key,pair,poses:new Set()});
   if(seat){seatJobs.set(worker,{pair,mode:seat});started=true;}
   else seatJobs.delete(worker);
  }
  if(task.q.jointLatch&&subscribe){
   // Keep expensive closed and tightening probes off the angle queue
   // when another solver can consume those poses.
   const other=workers.filter(entry=>entry!==probe&&entry!==tighten);
   const solvers=(other.length?other:workers).map(entry=>entry.worker);
   const seen=new Set();let cursor=0;
   subscribe((checks,partial)=>{
    let count=0;
    for(const {turns,deflection} of checks){
     // Start with near-closed positions. Exclude the two reserved seat
     // probes and avoid queueing long speculative jobs behind a single slot.
     if(!(turns>0&&turns<=.225)||seen.has(turns))continue;
     const worker=solvers[cursor++%solvers.length],job=angleJobs.get(worker);
     if(job?.key!==key||job.poses.size>=3)continue;
     try{
      worker.postMessage({type:'warmAngle',key,sample:{turns,deflection}});
      job.poses.add(turns);seen.add(turns);count++;
     }catch{/* The normal motion queue will issue this sample. */}
    }
    return count;
   });
  }
  return started;
 }catch{/* Normal initialization will prepare all geometry on demand. */}
}

// The same engine sends the exact receiver first and its display buffers
// second. Transfer its lease to the second reply, including cancellation.
function collectLidMesh(worker,signal){
 return new Promise(resolve=>{
  let done=false;
  const finish=mesh=>{
   if(done)return;
   done=true;clearTimeout(timer);signal?.removeEventListener('abort',cancel);
   if(mesh)releaseEngine(worker,0);else worker.terminate();
   resolve(mesh);
  };
  const cancel=()=>finish(null),timer=setTimeout(cancel,30000);
  worker.onerror=worker.onmessageerror=cancel;
  worker.onmessage=({data})=>finish(data?.type==='lidMesh'?data.mesh:null);
  if(signal?.aborted)cancel();else signal?.addEventListener('abort',cancel,{once:true});
 });
}

// Yield only between native operations. Returning the generator unwinds
// ownership of the current cutters and the incomplete sleeve on cancellation.
export async function coilCheckpoint(signal){
 if(!signal)return;
 await new Promise(resolve=>setTimeout(resolve,0));
 if(signal.aborted)throw cancelledCadJob();
}
async function finishBody(work,signal){
 if(!work?.next)return work;
 try{
  for(let step=work.next();;step=work.next()){
   if(step.done)return step.value;
   await coilCheckpoint(signal);
  }
 }finally{work.return();}
}
export async function parallelCoilParts(task,onProgress,{signal}={}){
 const cores=globalThis.navigator?.hardwareConcurrency||1;
 if(cores<4||(globalThis.navigator?.deviceMemory??4)<4||typeof Worker==='undefined')return;
 let worker,timer,cancel,good=false;
 try{
  try{worker=takeEngine(0);}catch{return;}
  let started;
  const ready=new Promise(resolve=>{started=resolve;});
  const pending=new Promise(resolve=>{
   cancel=()=>resolve();
   signal?.addEventListener('abort',cancel,{once:true});
   worker.onmessage=({data})=>{
    if(data?.type==='building'){started();return;}
    if(data?.progress){onProgress?.(data.progress);return;}
    if(data?.type!=='lid'||!data.brep){resolve();return;}
    if(data.pendingMesh){
     clearTimeout(timer);
     data.pendingMesh=collectLidMesh(worker,signal);
     worker=null;
    }
    resolve(data);
   };
   worker.onerror=worker.onmessageerror=()=>resolve();
   timer=setTimeout(resolve,Math.min(240000,30000+task.q.turns*12000));
   try{worker.postMessage({type:'buildLid',q:task.q});}catch{resolve();}
  });
  // A nested worker's module and WASM fetch may need its parent's event
  // loop. Let it start before entering a long synchronous native sweep.
  await Promise.race([ready,pending]);
  if(task.q.jointLatch)await allowRangeStartup();
  onProgress?.({stage:'本体と蓋を並行して作成しています'});
  if(signal?.aborted)throw cancelledCadJob();
  const body=await finishBody(task.makeBody(),signal);
  await coilCheckpoint(signal);
  // Let the completed latch ranges claim their next work before a long
  // synchronous mesh operation blocks this parent worker's event loop.
  if(task.q.jointLatch&&activeRanges.size)await new Promise(resolve=>setTimeout(resolve,0));
  let mesh,pendingBody;
  if(body&&!task.q.autoFillet&&!task.bodyMesh){
   onProgress?.({stage:'完成した本体の表示データを作成しています',earlyCoilMesh:'body'});
   // Borrow only an already idle solver. Never open another WASM heap
   // or queue the mesh ahead of a pending release range.
   const slot=task.q.jointLatch&&[...idle.keys()].find(i=>i>0);
   if(slot){
    const brep=body.serialize();
    if(brep.length<=4*1024*1024)pendingBody=runCoilTask(slot,{type:'bodyMesh',brep},{signal,timeout:30000});
   }
   if(!pendingBody){
    // Give both seat probes an earlier start. Defer local tessellation until
    // the exact pair has reached the solvers. Do not capture a native handle
    // that can outlive the shape when a preview is cancelled.
    if(task.q.jointLatch){
     const brep=body.serialize();
     if(brep.length<=4*1024*1024)pendingBody=()=>earlyCoilMesh(brep);
    }else mesh=earlyCoilMesh(body);
   }
  }
  const lid=await pending;
  if(signal?.aborted)throw cancelledCadJob();
  if(lid){lid.bodyMesh=mesh;lid.pendingBody=pendingBody;}
  if(task.q.jointLatch&&activeRanges.size)await new Promise(resolve=>setTimeout(resolve,0));
  good=!!worker&&!!lid&&lid.brep.length<=4*1024*1024;
  return lid;
 }finally{
  clearTimeout(timer);
  if(cancel)signal?.removeEventListener('abort',cancel);
  if(good)releaseEngine(worker,0);else worker?.terminate();
 }
}

// Jobs with one response (display or a group of lock angles) share the
// bounded pool. Any infrastructure failure leaves the serial path available.
let sequence=0;
export function runCoilTask(slot,payload,{signal,timeout=90000}={}){
 if(signal?.aborted||typeof Worker==='undefined')return Promise.resolve(null);
 return new Promise(resolve=>{
  const ticket=++sequence;
  let worker,timer,started,done=false;
  const settle=value=>{
   if(done)return;
   done=true;clearTimeout(timer);signal?.removeEventListener('abort',cancel);
   started?.();
   if(activeRanges.get(slot)===worker)activeRanges.delete(slot);
   if(worker){
    // Each range deletes all its own native tools before replying. Clearing
    // it here would instead discard the preparation queued behind the reply.
    if(value)releaseEngine(worker,slot,payload.type!=='lockRange');
    else worker.terminate();
   }
   resolve(value);
  };
  const cancel=()=>settle(null);
  try{
   worker=takeEngine(slot);
   if(payload.type==='lockRange'){
    activeRanges.set(slot,worker);
    const loading=new Promise(resolve=>{started=()=>{startingRanges.delete(loading);resolve();};});
    startingRanges.add(loading);
   }
   worker.onmessage=({data})=>{
    if(started&&data?.ticket===ticket&&data.type==='loading'){started();return;}
    settle(data?.ticket===ticket?data.result:null);
   };
   worker.onerror=worker.onmessageerror=cancel;
   timer=setTimeout(cancel,timeout);
   signal?.addEventListener('abort',cancel,{once:true});
   worker.postMessage({...payload,ticket});
  }catch{cancel();}
 });
}

export async function parallelCoilDisplay(task,{signal}={}){
 if(task.pending){task.body?.();return typeof task.pending==='function'?task.pending():task.pending;}
 if((globalThis.navigator?.hardwareConcurrency||1)<4||(globalThis.navigator?.deviceMemory??4)<4||!task.brep)return;
 const ready=runCoilTask(0,{type:'lidMesh',brep:task.brep},{signal,timeout:30000});
 task.body();
 return await ready;
}
