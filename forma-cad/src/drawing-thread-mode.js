import {pipeProfile} from './pipe-thread.js';

const withBlank=new Set(['freeScrew','threadMate','nutPocket','pull','move','printLayout']);

function storedThread(f,output){
 if(!withBlank.has(f.spec?.type))return;
 // Generated fasteners can contain a screw and nut in one operation. Each
 // output has its own pre-thread blank, pitch, placement and fit adjustment.
 const source=output.threadSource;
 if(!source?.features?.length||!source.spec?.target)return;
 let id=source.spec.target;
 for(const move of source.transforms??[]){
  if(move.type!=='move'||move.target!==id||move.reverseCopy)return;
  if(move.copy||move.moveMode==='複製して移動')id=move.id;
 }
 if(id===output.id)return source;
}

// Never roll back through an unrelated cut or merge. A native fastener or
// adjusted thread with an explicit blank starts a new chain for that body.
export function drawingThreadGroups(features,targets,enabled=()=>true){
 const pending=new Set(targets),groups=new Map();
 for(let i=features.length-1;i>=0&&pending.size;i--){
  const f=features[i],result=f.cadResult??f;
  for(const output of result.outputs??[]){
   const {id}=output;
   if(!pending.has(id))continue;
   const source=storedThread(f,output),spec=source?.spec??f.spec;
   if(f.kind!=='cadop'||spec?.type!=='thread'||!['metric60',pipeProfile].includes(spec.profile)||
      !enabled(spec.profile)||spec.threadVersion!==2||spec.modeled===false||!spec.surfacePoint||
      (!source&&(spec.target!==id||output.threadSource?.transforms?.length))){
    pending.delete(id);continue;
   }
   if(!groups.has(id))groups.set(id,[]);
   groups.get(id).push({index:i,spec,output,source});
   if(source)pending.delete(id);
  }
  // A replacement can remove and re-emit its own input in the same step.
  for(const id of result.remove??[])if(groups.get(id)?.at(-1)?.index!==i)pending.delete(id);
  if(!f.kind||f.kind==='extrusion')pending.delete(f.operation==='new'?f.id:f.target);
 }
 for(const steps of groups.values())steps.reverse();
 return groups;
}

export function drawingPipeGroups(features,targets){
 return drawingThreadGroups(features,targets,profile=>profile===pipeProfile);
}
