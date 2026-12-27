import {displayMeasures,repairDisplayEntries,streamDisplayEntries,prepareDisplaySave} from './project-display-repair.js';
import {matchDisplayParts,prepareRepairTransfer,displayPacket} from './display-repair-store.js';

// A lane has a full independent OpenCascade heap. Use measured input size
// and the browser's hardware hints to avoid launching one for small files.
export function displayLanes(entries,hardware=globalThis.navigator){
 const cores=hardware?.hardwareConcurrency||1,memory=hardware?.deviceMemory??4;
 if(cores<4||memory<4||entries.length<2)return 1;
 let bytes=0,triangles=0;
 for(const {output} of entries){bytes+=output.brep.length;triangles+=output.triangles.length/3;}
 if(bytes<1_500_000&&triangles<60000)return 1;
 return Math.min(entries.length,cores>=8&&memory>=8&&(bytes>=5_000_000||triangles>=200000)?3:2);
}
export function partitionDisplay(entries,count){
 const byShape=new Map();
 for(const entry of entries){
  const key=entry.output.brep;
  if(!byShape.has(key))byShape.set(key,[]);
  byShape.get(key).push(entry);
 }
 const lanes=Array.from({length:count},()=>({weight:0,batch:[]}));
 const cost=group=>group[0].output.brep.length+group[0].output.triangles.length*24;
 const groups=[...byShape.values()].sort((a,b)=>cost(b)-cost(a));
 for(const group of groups){
  const lane=lanes.reduce((a,b)=>a.weight<=b.weight?a:b);
  lane.batch.push(...group);lane.weight+=cost(group);
 }
 return lanes.filter(l=>l.batch.length).map(l=>l.batch);
}
// A progress packet owns no CAD objects. Keep the parent's buffers for
// verification and persistence. Only the final receipt is authoritative.
export function sendDisplayPart(progress,entry){
 try{
  const {featureIndex,outputIndex,mesh}=entry;
  const packed=mesh&&displayPacket([entry]);
  if(!mesh||packed)progress({displayPart:{featureIndex,outputIndex,mesh:packed?.meshes[0]}});
 }catch{/* Optional early detail. Always keep the final repaired model. */}
}
function remote(batch,notify){
 // The saved measurements, computed here once in doubles, are all a lane
 // needs to compare with its regenerated CAD meshes. No source mesh copies.
 const rows=batch.map(({featureIndex,outputIndex,output})=>({
  featureIndex,outputIndex,measures:displayMeasures(output),
  output:{brep:output.brep,displayMesh:output.displayMesh,id:output.id}
 }));
 return new Promise((resolve,reject)=>{
  const worker=new Worker(self.location.href,{type:'module'});
  const timeout=setTimeout(()=>fail(Error('表示確認の分担を解除しました')),60000);
  function close(){clearTimeout(timeout);worker.terminate();}
  function fail(error){close();reject(error);}
  worker.onerror=event=>{event.preventDefault?.();fail(Error(event.message));};
  worker.onmessageerror=()=>fail(Error('表示結果を受信できませんでした'));
  worker.onmessage=({data})=>{
   if(data.progress){if(data.progress.displayPart)notify?.(data.progress);return;}
   close();
   try{
    const result=data.result;
    if(!result||result.checked!==rows.length)throw Error('表示結果が不足しています');
    const p=result.packed;
    const records=p?p.slots.map(([featureIndex,outputIndex,k])=>({featureIndex,outputIndex,mesh:p.meshes[k]})):result.records;
    if(!records||records.some(r=>!r.mesh))throw Error('表示形状が不足しています');
    resolve({records,warnings:result.warnings});
   }catch(error){reject(error);}
  };
  try{worker.postMessage({type:'displayShard',id:1,displayEntries:rows,stream:!!notify});}catch(error){fail(error);}
 });
}

export async function verifyDisplay(entries,spec,progress,{store,hardware,delegate=remote,ensureReady}={}){
 const plan=await matchDisplayParts(entries,spec.displayTicket,store);
 const records=[],pending=[],warnings=[],order=new Map();
 const notify=spec.streamDisplay&&progress?progress:null;
 for(const [i,entry] of entries.entries()){
  const {featureIndex,outputIndex}=entry;
  order.set(featureIndex+':'+outputIndex,i);
  const hit=plan?.hits.get(plan.keys[i]);
  if(!hit)pending.push(entry);
  else{
   const entry={featureIndex,outputIndex,mesh:hit.mesh};
   if(hit.mesh)records.push(entry);
   if(notify)sendDisplayPart(notify,entry);
  }
 }
 const reusedParts=entries.length-pending.length;
 if(pending.length&&ensureReady)await ensureReady();
 const early=spec.prepareSave==='early';
 if(early)prepareDisplaySave(pending,progress);
 const count=early?displayLanes(pending,hardware):1;
 const batches=count===1?[pending]:partitionDisplay(pending,count);
 let fallbacks=0,current=reusedParts;
 const next=()=>progress?.({stage:'保存された面の表示を確認しています',current:++current,total:entries.length});
 const options={prepareSave:early?false:spec.prepareSave};
 const local=batch=>notify?streamDisplayEntries(batch,next,options,entry=>sendDisplayPart(notify,entry)):
  repairDisplayEntries(batch,next,options);
 // Start children before the synchronous work on this worker. The parent's
 // lifetime bounds every lane, including cancellation during a file switch.
 const remoteJobs=batches.slice(1).map(async batch=>{
  try{
   const result=await delegate(batch,notify);
   current+=batch.length-1;next();
   return result;
  }catch{fallbacks++;return local(batch);}
 });
 const main=await local(batches[0]);
 for(const result of [main,...await Promise.all(remoteJobs)]){
  records.push(...result.records);warnings.push(...result.warnings);
 }
 const rank=r=>order.get(r.featureIndex+':'+r.outputIndex);
 records.sort((a,b)=>rank(a)-rank(b));
 if(warnings.length>1){
  const byId=new Map(entries.map((e,i)=>[e.output.id,i]));
  warnings.sort((a,b)=>byId.get(a.bodyId)-byId.get(b.bodyId));
 }
 return prepareRepairTransfer({
  records,checked:entries.length,warnings,compacted:main.compacted,
  reusedParts,lanes:pending.length?batches.length-fallbacks:0,fallbacks
 },spec.displayTicket,store,plan);
}
