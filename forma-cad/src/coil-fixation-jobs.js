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

// The first few steps and the release shoulder are more expensive than the
// open end. Keep neighbours together for interpolation and preserve the final
// sequence, including repeated angles. Reserve slot zero for the lid/mesh.
export function fixationRanges(count,capacity){
 const dividers=capacity>=6?[4,7,12,15]:capacity>=5?[5,9,14]:capacity>=4?[5,12]:capacity>=3?[9]:[];
 const ends=[0,...dividers.filter(i=>i<count),count];
 return ends.slice(1).map((to,i)=>({from:ends[i],to}));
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
 const job={controller:new AbortController(),key};
 active=job;
 onProgress?.({stage:'本体・蓋と並行してロックのたわみを確認しています',fixationGroups:ranges.length});
 job.promise=Promise.all(ranges.map((range,i)=>run(i+1,{type:'lockRange',q,range},{signal:job.controller.signal})))
  .then(results=>{
   if(job!==active||job.controller.signal.aborted)return null;
   return rememberFixation(q,d,combineFixation(q,d,ranges,results));
  })
  // A missing worker or incomplete report falls back to the validated local
  // solver. It will also rethrow native modelling errors with the feature id.
  .catch(()=>null).finally(()=>{if(active===job)active=null;});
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
