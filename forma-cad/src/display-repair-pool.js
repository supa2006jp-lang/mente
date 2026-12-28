import {laneBudget} from './display-budget.js';
import {groupDisplayPlacements} from './display-placement.js';
import {displayReceipts} from './display-receipts.js';
import {omitResidentMeshes} from './display-memory.js';
import {displayMeasures,repairDisplayEntries,streamDisplayEntries,prepareDisplaySave} from './project-display-repair.js';
import {matchDisplayParts,prepareRepairTransfer,displayPacket} from './display-repair-store.js';
import {displayWorkCosts,scheduleDisplay} from './display-schedule.js';
import {displayStore,optionalStore} from './display-store.js';
export {partitionDisplay} from './display-schedule.js';

// A lane has a full independent OpenCascade heap. Use measured input size
// and the browser's hardware hints to avoid launching one for small files.
export function displayLanes(entries,hardware=globalThis.navigator){
 const cores=hardware?.hardwareConcurrency||1,memory=hardware?.deviceMemory??4;
 if(cores<4||memory<4||entries.length<2)return 1;
 let bytes=0,triangles=0;
 for(const {output} of entries){bytes+=output.brep.length;triangles+=output.triangles.length/3;}
 if(bytes<1_500_000&&triangles<60000)return 1;
 // Leave CPU and memory for rendering and picking. A fourth native heap
 // is useful only for a large queue of independent, moderately sized parts.
 // Very large inputs already put pressure on the editor's own arrays.
 if(cores>=12&&memory>=16&&entries.length>=48&&
    (bytes>=12_000_000||triangles>=200000)&&bytes<=64*1024*1024&&triangles<=1000000)return 4;
 return Math.min(entries.length,cores>=8&&memory>=8&&(bytes>=5_000_000||triangles>=200000)?3:2);
}
// A progress packet owns no CAD objects. Keep the parent's buffers for
// verification and persistence. Only the final receipt is authoritative.
export function sendDisplayPart(progress,entry,receipts){
 try{
  const {featureIndex,outputIndex,mesh}=entry;
  const packed=mesh&&displayPacket([entry]);
  if(mesh&&packed&&receipts)receipts.send(entry,packed.meshes[0],progress);
  else if(!mesh||packed)progress({displayPart:{featureIndex,outputIndex,mesh:packed?.meshes[0]}});
 }catch{/* Optional early detail. Always keep the final repaired model. */}
}
// Each helper keeps its own initialized engine across batches. Only the
// parent owns the queue, the order of output records and persistence.
function remoteLane(){
 const worker=new Worker(self.location.href,{type:'module'});
 let serial=0;
 const run=batch=>{
  const rows=batch.map(({featureIndex,outputIndex,output,placement})=>({
   featureIndex,outputIndex,placement,measures:displayMeasures(output),
   output:{brep:output.brep,displayMesh:output.displayMesh,id:output.id}
  }));
  return new Promise((resolve,reject)=>{
   const id=++serial;
   const timeout=setTimeout(()=>fail(Error('表示確認の分担を解除しました')),60000);
   function finish(){
    clearTimeout(timeout);
    worker.onerror=worker.onmessage=worker.onmessageerror=null;
   }
   function fail(error){finish();reject(error);}
   worker.onerror=event=>{event.preventDefault?.();fail(Error(event.message));};
   worker.onmessageerror=()=>fail(Error('表示結果を受信できませんでした'));
   worker.onmessage=({data})=>{
    if(data.id!==id||data.progress)return;
    finish();
    try{
     const result=data.result;
     if(!result||result.checked!==rows.length)throw Error('表示結果が不足しています');
     const p=result.packed;
     const records=p?p.slots.map(([featureIndex,outputIndex,k])=>({featureIndex,outputIndex,mesh:p.meshes[k]})):result.records;
     const expected=new Set(rows.map(slot));
     if(!records||records.some(r=>!r.mesh||!expected.delete(slot(r))))throw Error('表示形状が不足しています');
     resolve({records,warnings:result.warnings,costs:result.costs,placedParts:result.placedParts,sharedParts:result.sharedParts,engineBytes:result.engineBytes});
    }catch(error){reject(error);}
   };
   // Each batch only needs one reply. The parent streams the returned
   // buffers to the UI and also keeps them for verification and storage.
   try{worker.postMessage({type:'displayShard',id,displayEntries:rows});}catch(error){fail(error);}
  });
 };
 run.close=()=>worker.terminate();
 return run;
}
const slot=({featureIndex,outputIndex})=>featureIndex+':'+outputIndex;

// A free lane takes the next weighted group. Never split identical BReps
// across engines. On a helper failure requeue just that batch locally.
export async function runDisplayBatches(batches,count,local,remote,makeLane=remoteLane,refresh,completed,budget){
 let cursor=0,fallbacks=0,stopping=false;
 const sleepers=new Map();
 function resume(){
  for(const [index,wake] of sleepers){
   if(stopping||index<budget.limit||cursor>=batches.length){sleepers.delete(index);wake();}
  }
 }
 const results=new Array(batches.length),failed=[];
 const concurrency=Math.min(count,batches.length);
 async function consume(index){
  const child=index!==0;
  let work;
  try{
   while(!stopping&&cursor<batches.length){
    // Do not interrupt any native operation. Park spare workers only at
    // batch boundaries. The parent always makes progress and wakes them.
    if(child&&budget&&index>=budget.limit){
     if(budget.limit===1){work?.close?.();work=null;}
     await new Promise(resolve=>sleepers.set(index,resolve));
     continue;
    }
    refresh?.(cursor,child);
    const i=cursor++,batch=batches[i];
    if(child){
     try{
      work??=makeLane();
      results[i]=await remote(batch,work);
     }catch{
      fallbacks++;failed.push(i);return;
     }
    }else{
     results[i]=await local(batch);
    }
    completed?.(batch,results[i]);
    if(budget){budget.update(results[i].engineBytes);resume();}
    if(!child){
     // Let pending replies run even when each individual job is short.
     if(concurrency>1&&cursor<batches.length)await (globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0)));
    }
   }
  }finally{
   if(!child){stopping=true;resume();}
   work?.close?.();
  }
 }
 const helpers=Array.from({length:Math.max(0,concurrency-1)},(_,i)=>consume(i+1));
 await Promise.all([consume(0),...helpers]);
 for(const i of failed)results[i]=await local(batches[i]);
 return {results,lanes:concurrency-fallbacks,fallbacks};
}
// Bounded diagnostics, indexed by the live feature slot. Never include
// names, file paths or model data. Totals are CPU stage times across lanes.
export function displayTimingSummary(results){
 const slowest=[],total={parts:0,restoreMs:0,meshMs:0,inspectMs:0,sharedParts:0,slowest};
 for(const result of results){
  total.sharedParts+=result.sharedParts||0;
  for(const [featureIndex,outputIndex,ms,restoreMs,meshMs,inspectMs] of result.costs||[]){
   if(![ms,restoreMs,meshMs,inspectMs].every(n=>Number.isFinite(n)&&n>=0))continue;
   total.parts++;
   total.restoreMs+=restoreMs;total.meshMs+=meshMs;total.inspectMs+=inspectMs;
   if(slowest.length<8||ms>slowest.at(-1).ms){
    slowest.push({featureIndex,outputIndex,ms,restoreMs,meshMs,inspectMs});
    slowest.sort((a,b)=>b.ms-a.ms);
    if(slowest.length>8)slowest.pop();
   }
  }
 }
 return total;
}
export async function verifyDisplay(entries,spec,progress,{store=displayStore,hardware,delegate,ensureReady,getView,getLoad=()=>({}),engineSize}={}){
 const ticket=spec.displayTicket;
 const prior=ticket&&store.readCosts?optionalStore(()=>store.readCosts(ticket.revision),150):null;
 // A partial request has both cached and uncached shapes. Start loading
 // the engine while checking its cached neighbours. Pure references never
 // initialize OpenCascade and still retry in full on a missing receipt.
 const partial=spec.prepareSave==='early'&&entries.some(e=>e.reference)&&entries.some(e=>!e.reference);
 const loading=partial&&ensureReady?Promise.resolve().then(ensureReady):null;
 loading?.catch(()=>{}); // It may be unnecessary if a retry supersedes this job.
 const plan=await matchDisplayParts(entries,ticket,store);
 // Hints are not proof. Verify the stored checksums and revision before
 // reporting even one result, or request a complete retry from the client.
 if(entries.some((e,i)=>e.reference&&!plan?.hits.has(plan.keys[i])))return {needDisplayGeometry:true};
 const records=[],pending=[],warnings=[],order=new Map();
 const notify=spec.streamDisplay&&progress?progress:null;
 const receipts=notify&&spec.streamReceipts?displayReceipts():null;
 const emit=entry=>sendDisplayPart(notify,entry,receipts);
 // Completed parts usually have a persisted viewport analysis too. Let
 // them use the existing grouped key-only lookups, reserving direct
 // analysis lanes for meshes which actually needed a new native check.
 const cached=packet=>notify({...packet,cachedDisplay:true});
 const available=new Set(spec.available);
 let residentParts=0;
 for(const [i,entry] of entries.entries()){
  const {featureIndex,outputIndex}=entry;
  order.set(featureIndex+':'+outputIndex,i);
  const hit=plan?.hits.get(plan.keys[i]);
  if(!hit)pending.push(entry);
  else{
   const entry={featureIndex,outputIndex,mesh:hit.mesh};
   if(hit.mesh)records.push(entry);
   if(receipts&&hit.mesh&&hit.check&&available.has(hit.check)){
    receipts.send(entry,hit.mesh,notify,hit.check);
    residentParts++;
   }else if(notify)sendDisplayPart(cached,entry,receipts);
  }
 }
 const reusedParts=entries.length-pending.length;
 const early=spec.prepareSave==='early';
 const count=early?displayLanes(pending,hardware):1;
 const budget=laneBudget(count,getLoad,{device:hardware});
 const costs=displayWorkCosts(entries,plan,await prior);
 const grouped=groupDisplayPlacements(pending);
 const {batches,deferred,refresh,quickBatches,completed,rebalanced}=early
  ?scheduleDisplay(grouped,count,costs.cost,getView||(()=>spec.view),!!notify,costs)
  :{batches:grouped.length?[grouped]:[],deferred:0};
 let current=reusedParts;
 const next=()=>progress?.({stage:'保存された面の表示を確認しています',current:++current,total:entries.length});
 const options={prepareSave:early?false:spec.prepareSave,measure:true,packed:true};
 let ready=false;
 const local=async batch=>{
  if(!ready){
   ready=true;
   // Helpers start their independent engines while the parent initializes.
   if(ensureReady)await (loading||ensureReady());
   if(early)prepareDisplaySave(pending,progress);
  }
  const result=notify?await streamDisplayEntries(batch,next,options,emit):repairDisplayEntries(batch,next,options);
  if(engineSize)result.engineBytes=engineSize();
  return result;
 };
 if(early&&!pending.length)prepareDisplaySave([],progress);
 const receive=async(batch,run)=>{
  const result=await run(batch);
  if(notify){
   const returned=new Map(result.records.map(r=>[slot(r),r]));
   for(const {featureIndex,outputIndex} of batch){
    const entry={featureIndex,outputIndex};
    emit(returned.get(slot(entry))||entry);
   }
  }
  current+=batch.length-1;next();
  return result;
 };
 const {results,lanes,fallbacks}=await runDisplayBatches(batches,count,local,receive,delegate?()=>delegate:remoteLane,refresh,completed,budget);
 const observations=costs.observations(results);
 const saveCosts=ticket&&store.updateCosts&&observations.length
  ?optionalStore(()=>store.updateCosts(ticket.revision,observations),300):null;
 for(const result of results){
  records.push(...result.records);warnings.push(...result.warnings);
 }
 const rank=r=>order.get(r.featureIndex+':'+r.outputIndex);
 records.sort((a,b)=>rank(a)-rank(b));
 if(warnings.length>1){
  const byId=new Map(entries.map((e,i)=>[e.output.id,i]));
  warnings.sort((a,b)=>byId.get(a.bodyId)-byId.get(b.bodyId));
 }
 const transferred=await prepareRepairTransfer({
  records,checked:entries.length,warnings,compacted:results[0]?.compacted,timings:displayTimingSummary(results),
  minLanes:Math.min(budget.minimum,lanes),laneChanges:budget.changes,
  reusedParts,residentParts,placedParts:results.reduce((n,r)=>n+(r.placedParts||0),0),lanes,batches:batches.length,quickBatches:quickBatches?.()||0,rebalancedBatches:rebalanced?.()||0,fallbacks,learnedParts:costs.learned(),deferredParts:deferred
 },ticket,store,plan);
 await saveCosts;
 return receipts?receipts.finish(transferred,records):omitResidentMeshes(transferred,spec.available);
}
