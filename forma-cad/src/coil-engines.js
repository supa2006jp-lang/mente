import {packCoilPair} from './coil-archive.js';
import {assetUrl} from './asset-url.js';

// One parent kernel executes one CAD request at a time. Slot zero also
// builds lids so it can retain the previous receiver when the fit changes.
const idle=new Map(),activeRanges=new Map();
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
  if(clear)worker.postMessage({type:'clear'});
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
// During display generation, queue the same preparation on all the existing
// angle solvers, even when a range is just finishing. The worker handles it
// after its own range. Keep slots 0 and 1 free for the seat and closed checks.
// Never allocate an extra worker or cache a clearance verdict.
const prepared=new WeakMap();
export function motionBreps(task){
 const hit=prepared.get(task.body);
 if(hit&&hit.other===task.lid)return hit.pair;
 return packCoilPair(task.body,task.lid,task.compactBrep);
}
export function primeCoilMotion(task,capacity){
 if(capacity<4)return;
 const workers=[];
 for(let i=2;i<capacity;i++){
  const worker=idle.get(i)?.worker||activeRanges.get(i);
  if(worker)workers.push(worker);
 }
 if(!workers.length)return;
 try{
  const pair=motionBreps(task);
  if(!pair||pair.size>2*1024*1024)return;
  prepared.set(task.body,{other:task.lid,pair});
  const {body,lid}=pair;
  for(const worker of workers)worker.postMessage({type:'warmGeometry',body,lid,q:task.q});
 }catch{/* Normal initialization will prepare all geometry on demand. */}
}

export async function parallelCoilParts(task,onProgress){
 const cores=globalThis.navigator?.hardwareConcurrency||1;
 if(cores<4||(globalThis.navigator?.deviceMemory??4)<4||typeof Worker==='undefined')return;
 let worker,timer,good=false;
 try{
  try{worker=takeEngine(0);}catch{return;}
  let started;
  const ready=new Promise(resolve=>{started=resolve;});
  const pending=new Promise(resolve=>{
   worker.onmessage=({data})=>{
    if(data?.type==='building'){started();return;}
    if(data?.progress){onProgress?.(data.progress);return;}
    resolve(data?.type==='lid'&&data.brep?data:undefined);
   };
   worker.onerror=worker.onmessageerror=()=>resolve();
   timer=setTimeout(resolve,Math.min(240000,30000+task.q.turns*12000));
   try{worker.postMessage({type:'buildLid',q:task.q});}catch{resolve();}
  });
  // A nested worker's module and WASM fetch may need its parent's event
  // loop. Let it start before entering a long synchronous native sweep.
  await Promise.race([ready,pending]);
  onProgress?.({stage:'本体と蓋を並行して作成しています'});
  task.makeBody();
  const lid=await pending;
  good=!!lid&&lid.brep.length<=4*1024*1024;
  return lid;
 }finally{
  clearTimeout(timer);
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
  let worker,timer,done=false;
  const settle=value=>{
   if(done)return;
   done=true;clearTimeout(timer);signal?.removeEventListener('abort',cancel);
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
   if(payload.type==='lockRange')activeRanges.set(slot,worker);
   worker.onmessage=({data})=>settle(data?.ticket===ticket?data.result:null);
   worker.onerror=worker.onmessageerror=cancel;
   timer=setTimeout(cancel,timeout);
   signal?.addEventListener('abort',cancel,{once:true});
   worker.postMessage({...payload,ticket});
  }catch{cancel();}
 });
}

export async function parallelCoilDisplay(task,{signal}={}){
 if((globalThis.navigator?.hardwareConcurrency||1)<4||(globalThis.navigator?.deviceMemory??4)<4||!task.brep)return;
 const ready=runCoilTask(0,{type:'lidMesh',brep:task.brep},{signal,timeout:30000});
 task.body();
 return await ready;
}
