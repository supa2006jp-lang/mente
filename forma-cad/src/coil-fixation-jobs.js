import {fixationTurns,completeFixation} from './coil-fixation-checks.js';
import {runCoilTask} from './coil-engines.js';

// The reference receiver and arm have no dependence on the outside height,
// fillets or positioning of the solids. A split change translates both along Z.
// Include every resolved dimension (not just the user's nominal options), the
// screw motion and receiver radii. Real lid retention and whole-pair contact
// are deliberately never included in this cache.
const solved=new Map();
let active;
export function fixationSignature(q,d){
 return JSON.stringify([q.latchStyle,q.leftHand,q.pitch,q.radius,q.boreRadius,d]);
}
export function readFixation(q,d){
 const canonical=solved.get(fixationSignature(q,d));
 return canonical?structuredClone(canonical):null;
}
export function rememberFixation(q,d,result){
 const checked=completeFixation(q,d,result.checks,result.tighteningOverlap,q.latchStyle==='ridge');
 const key=fixationSignature(q,d);
 solved.set(key,structuredClone(checked));
 if(solved.size>8)solved.delete(solved.keys().next().value);
 return checked;
}

// Keep neighbouring angles together for the release predictor. More ranges
// than engines allow a fast engine to pick up work from the shared queue.
export function fixationRanges(count,capacity){
 if(capacity<=2)return [{from:0,to:count}];
 // Breaking up the flat stretch from .01 through .05 loses the previous
 // solution as a seed. Preserve the plateaus and let the next free worker
 // claim each shoulder and tail. More groups help on slower machines.
 // Keep the inexpensive end positions in the same follow-up group.
 // Other completed solvers are then free for the display and seat probes.
 const ends=capacity>=5?[4,7,12,15,17]:[3,5,7,12,14,16,18,21];
 const ranges=[];
 let from=0;
 for(const to of [...ends.filter(i=>i<count),count]){
  ranges.push({from,to});from=to;
 }
 return ranges;
}
export function combineFixation(q,d,ranges,answers){
 const checks=[];
 for(const [i,r] of ranges.entries()){
  const page=answers[i];
  if(!page||page.from!==checks.length||page.from!==r.from||page.to!==r.to||
     !Array.isArray(page.checks)||page.checks.length!==r.to-r.from)throw Error('ロックの分担検査を完了できませんでした');
  checks.push(...page.checks);
 }
 return completeFixation(q,d,checks,answers[0].tighteningOverlap,q.latchStyle==='ridge');
}
export function cancelFixation(){
 active?.controller.abort();active=null;
}
export function startFixation({q,dimensions:d},capacity,onProgress,run=runCoilTask){
 const key=d?fixationSignature(q,d):null;
 if(active&&active.key!==key)cancelFixation();
 if(!key||solved.has(key)||active||capacity<2)return;
 const ranges=fixationRanges(fixationTurns(q,d).length,capacity);
 const job={controller:new AbortController(),key,watchers:new Set(),pages:[]};
 active=job;
 onProgress?.({stage:'本体・蓋と並行してロックのたわみを確認しています',fixationGroups:ranges.length});
 const results=new Array(ranges.length);
 let next=0;
 async function consume(slot){
  while(!job.controller.signal.aborted&&next<ranges.length){
   const i=next++,range=ranges[i];
   const page=await run(slot,{type:'lockRange',q,range},{signal:job.controller.signal});
   if(job.controller.signal.aborted)return;
   if(!page||page.from!==range.from||page.to!==range.to)throw Error('ロックの分担検査に失敗しました');
   results[i]=page;
   // Stream only self-consistent, individually solved poses. The complete
   // ordered table and real receiver remain mandatory before acceptance.
   const positions=fixationTurns(q,d);
   if(Array.isArray(page.checks)&&page.checks.length===range.to-range.from&&
    page.checks.every((c,j)=>c?.turns===positions[range.from+j]&&Number.isFinite(c.deflection)&&
     c.deflection>=0&&c.deflection<=d.release&&Number.isFinite(c.rigidOverlap)&&
     c.rigidOverlap>=0&&(c.rigidOverlap>1e-7)===(c.deflection>0)&&Number.isFinite(c.releasedOverlap)&&
     c.releasedOverlap>=0&&c.releasedOverlap<=1e-6)){
    job.pages.push(page.checks);
    for(const watcher of job.watchers)watcher(page.checks,job.pages.length<ranges.length);
   }
  }
 }
 const count=Math.min(ranges.length,capacity-1);
 job.promise=Promise.all(Array.from({length:count},(_,i)=>consume(i+1)))
  .then(()=>{
   if(job!==active||job.controller.signal.aborted)return null;
   return rememberFixation(q,d,combineFixation(q,d,ranges,results));
  })
  // A missing worker or incomplete report falls back to the validated local
  // solver. It will also rethrow native modelling errors with the feature id.
  .catch(()=>{job.controller.abort();return null;}).finally(()=>{job.watchers.clear();if(active===job)active=null;});
}
// One subscription per preview. A later preview with the same reference
// lock may target another actual shell. Do not send it stale work.
export function observeFixation(q,d,listener){
 if(!d)return;
 const already=readFixation(q,d);
 if(already){listener(already.checks,false);return;}
 if(!active||active.key!==fixationSignature(q,d)||active.controller.signal.aborted)return;
 active.watchers.clear();
 active.watchers.add(listener);
 for(const page of active.pages)listener(page,true);
}

export async function pendingFixation({q,dimensions:d},signal,onProgress){
 const hit=readFixation(q,d);
 if(hit||!active||active.key!==fixationSignature(q,d))return hit;
 const job=active;
 const abort=()=>{if(job===active)cancelFixation();};
 if(signal?.aborted){abort();return null;}
 signal?.addEventListener('abort',abort,{once:true});
 try{
  onProgress?.({stage:'ロックの分担検査を確認しています'});
  const complete=await job.promise;
  return complete?structuredClone(complete):null;
 }finally{signal?.removeEventListener('abort',abort);}
}
