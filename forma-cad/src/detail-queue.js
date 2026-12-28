import {displayBudget,laneBudget} from './display-budget.js';
// Bound parallelism on smaller devices and keep one lane available for the
// UI and kernel. Very large geometry can temporarily use the whole pool.
export function detailConcurrency(device=globalThis.navigator){
 const cores=device?.hardwareConcurrency||2,memory=device?.deviceMemory||4;
 return cores<=2||memory<=2?1:cores>=6&&memory>=4?3:2;
}
const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));

// Fill a vacant lane on completion without waiting for the slowest part.
// Consecutive small jobs may share a worker message. Reordering only
// touches the unstarted suffix, so each job still completes exactly once.
export async function runDetailQueue(queue,{signal,order,progress,onError,smallGroup,lanes=detailConcurrency(),load=displayBudget.pressure,nextFrame=frame,now=()=>performance.now()}){
 const pending=new Map(),budget=laneBudget(lanes,load);
 let started=0,done=0,bytes=0,start=now();
 const limit=32*1024*1024;
 function finish(lane,size,count,error){
  pending.delete(lane);bytes-=size;
  if(!signal.aborted){
   done+=count;
   if(error)onError(error);
  }
 }
 while(!signal.aborted){
  if(started<queue.length)order(started);
  const allowed=budget.update();
  while(started<queue.length&&pending.size<allowed&&!signal.aborted){
   const task=queue[started],group=smallGroup&&task.smallBytes?[]:null;
   let size=task.bytes||0;
   if(group){
    size=0;
    const urgent=task.priority===-1;
    for(let i=started;i<queue.length&&group.length<8;i++){
     const row=queue[i];
     if(!row.smallBytes||(row.priority===-1)!==urgent||
        (group.length&&size+row.smallBytes>1024*1024))break;
     group.push(row);size+=row.smallBytes;
    }
   }
   if(size>0&&pending.size&&bytes+size>limit)break;
   const count=group?.length||1;
   started+=count;
   let lane=0;
   while(pending.has(lane))lane++;
   let work;
   try{work=group?smallGroup(group,lane):task.run(lane);}catch(error){onError(error);}
   if(work){
    bytes+=size;
    pending.set(lane,Promise.resolve(work).then(()=>finish(lane,size,count),error=>finish(lane,size,count,error)));
   }else done+=count;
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
