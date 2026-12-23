import {pipeProfile} from './pipe-thread.js';

// Only replace a suffix consisting entirely of G threads on this body.
// A later cut, transform or merge must never be lost by reverting to a blank.
export function drawingPipeGroups(features,targets){
 const pending=new Set(targets),groups=new Map();
 for(let i=features.length-1;i>=0&&pending.size;i--){
  const f=features[i],result=f.cadResult??f,spec=f.spec;
  for(const output of result.outputs??[]){
   const {id}=output;
   if(!pending.has(id))continue;
   if(f.kind!=='cadop'||spec?.type!=='thread'||spec.profile!==pipeProfile||
      spec.target!==id||!spec.surfacePoint||spec.threadVersion!==2||spec.modeled===false||
      output.threadSource?.transforms?.length){
    pending.delete(id);continue;
   }
   if(!groups.has(id))groups.set(id,[]);
   groups.get(id).push({index:i,spec,output});
  }
  // A replacement can remove and re-emit its own input in the same step.
  for(const id of result.remove??[])if(groups.get(id)?.at(-1)?.index!==i)pending.delete(id);
  if(!f.kind||f.kind==='extrusion')pending.delete(f.operation==='new'?f.id:f.target);
 }
 for(const steps of groups.values())steps.reverse();
 return groups;
}
