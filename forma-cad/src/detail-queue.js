// Bound parallelism on smaller devices and keep one lane available for the
// UI and kernel. Very large geometry can temporarily use the whole pool.
export function detailConcurrency(device=globalThis.navigator){
 const cores=device?.hardwareConcurrency||2,memory=device?.deviceMemory||4;
 return cores<=2||memory<=2?1:cores>=6&&memory>=4?3:2;
}
const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));

// Fill a vacant lane on completion without waiting for the slowest part.
// Small jobs and exact copies still finish inline, within a frame budget.
export async function runDetailQueue(queue,{signal,order,progress,onError,lanes=detailConcurrency(),nextFrame=frame,now=()=>performance.now()}){
 const pending=new Map();
 let started=0,done=0,bytes=0,start=now();
 const limit=32*1024*1024;
 function finish(lane,size,error){
  pending.delete(lane);bytes-=size;
  if(!signal.aborted){
   done++;
   if(error)onError(error);
  }
 }
 while(!signal.aborted){
  if(started<queue.length)order(started);
  while(started<queue.length&&pending.size<lanes&&!signal.aborted){
   const {run,bytes:size=0}=queue[started];
   if(size>0&&pending.size&&bytes+size>limit)break;
   started++;
   let lane=0;
   while(pending.has(lane))lane++;
   let work;
   try{work=run(lane);}catch(error){onError(error);}
   if(work){
    bytes+=size;
    pending.set(lane,Promise.resolve(work).then(()=>finish(lane,size),error=>finish(lane,size,error)));
   }else done++;
   if(now()-start>=8)break;
  }
  if(signal.aborted)return;
  progress(done);
  if(done===queue.length)return;
  if(now()-start>=8&&started<queue.length){
   await nextFrame();start=now();
  }else if(pending.size){
   await Promise.race(pending.values());
   // The await yielded to the browser. Charge only synchronous UI work.
   start=now();
  }
 }
}
