import {assetUrl} from './asset-url.js';

// One parent kernel executes one CAD request at a time. Slot zero also
// builds lids so it can retain the previous receiver when the fit changes.
const idle=new Map();
export function takeEngine(slot){
 const entry=idle.get(slot);
 if(!entry)return new Worker(assetUrl('coil-motion-worker.js'),{type:'module'});
 clearTimeout(entry.timer);idle.delete(slot);
 return entry.worker;
}
export function releaseEngine(worker,slot){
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
  worker.postMessage({type:'clear'});
  // Keep short bursts warm, without pinning large WASM heaps between edits.
  idle.set(slot,{worker,timer:setTimeout(drop,slot===0?24000:9000)});
 }catch{drop();}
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
