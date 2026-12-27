import {rememberChecks,sharedStlHit} from './shared-mesh-checks.js';
import {featureEnabled} from './feature-switches.js';
import {repairPolicy} from './export-repair-state.js';
import {repairComparison,requiresRepairReview} from './export-repair-comparison.js';
import {exportLookup} from './export-repair-cache.js';
import {exportWork} from './export-jobs.js';
import {stlInspectionSummary} from './stl-mesh-health.js';

export async function prepareCheckedExport(bodies,run,{isCurrent=()=>true,onProgress,onInspection,onPrepared,onVerifiedKeys,reviewRepair,autoRepair=featureEnabled('stlAutoRepair'),policy=repairPolicy(),format='stl',initial,cache=null,binaryStl=false}={}){
 const ensure=()=>{if(!isCurrent())throw Object.assign(Error('モデルが変更されたため出力を中止しました。もう一度保存してください'),{code:'cancelled'});};ensure();
 const options={format,policy,autoRepair,binaryStl};
 if(!globalThis.crypto?.subtle)cache=null;
 const lookups=cache?await exportWork('検査済み形状の照合','keys',{parts:bodies,options},async()=>{
  const list=[];
  for(const body of bodies){list.push(await exportLookup(body,options));ensure();}
  return list;
 },isCurrent):[];
 ensure();
 const keys=lookups.map(item=>item.key),hits=[],missing=[];
 const share=cache?.checks&&binaryStl&&!initial&&format==='stl';
 let sharedBodies=0;
 for(const [i,body] of bodies.entries()){
  let hit=cache?.get(keys[i]);
  if(!hit&&share&&lookups[i].shared){
   hit=sharedStlHit(body,cache.checks.get(lookups[i].shared));
   if(hit)sharedBodies++;
  }
  hits.push(hit);
  if(!hit)missing.push(body);
 }
 let result;
 if(!missing.length)result={outputs:hits.flatMap(h=>h.outputs),inspection:stlInspectionSummary(hits.flatMap(h=>h.inspection.rows)),comparisons:hits.flatMap(h=>h.comparisons||[])};
 else{
  result=initial||await run([],{type:'stlMeshes',bodies:missing,repairOverlaps:true,...(binaryStl?{binaryStl:true}:{})},{onProgress});ensure();
  if(!initial&&hits.some(Boolean)){
   const saved=hits.filter(Boolean),rank=new Map(bodies.map((body,i)=>[body.id,i]));
   const outputs=[...result.outputs,...saved.flatMap(h=>h.outputs)];
   const rows=[...result.inspection.rows,...saved.flatMap(h=>h.inspection.rows)];
   // A partial hit must not reorder a multipart STL. Leave merged repair
   // results in the repair engine's order until that review is complete.
   if(outputs.every(o=>!o.sourceIds))outputs.sort((a,b)=>rank.get(a.id)-rank.get(b.id));
   rows.sort((a,b)=>rank.get(a.id)-rank.get(b.id));
   result={...result,outputs,inspection:stlInspectionSummary(rows),
    comparisons:[...(result.comparisons||[]),...saved.flatMap(h=>h.comparisons||[])]};
  }
  if(autoRepair&&result.inspection?.ok===false&&result.inspection.complete&&result.inspection.rows?.length&&result.outputs?.length){
   onProgress?.({stage:'出力用のコピーを自動修復しています…'});ensure();
   // Mixed cache hits may include transferred STL buffers. Repair can merge
   // bodies and needs its ordinary mutable arrays, including the checked ones.
   if(binaryStl)for(const output of result.outputs){
    if(output.vertices instanceof Float64Array)output.vertices=Array.from(output.vertices);
    if(output.triangles instanceof Uint32Array)output.triangles=Array.from(output.triangles);
   }
   try{result=await run([],{type:'stlAutoRepair',result,policy,format},{onProgress});}
   catch(error){ensure();result={...result,inspection:{...result.inspection,rows:result.inspection.rows.map(row=>row.ok?row:{...row,autoRepairFailure:'自動修復を完了できませんでした：'+error.message})}};}
   ensure();
  }
 }
 result.comparisons??=[];
 for(const output of result.outputs||[]){
  if(result.comparisons.some(c=>c.id===output.id))continue;
  const ids=output.sourceIds||[output.id],sources=bodies.filter(b=>ids.includes(b.id));
  if(!result.inspection?.rows?.some(r=>ids.includes(r.id)&&r.repaired)||sources.some(b=>!b.vertices)||sources.length!==ids.length)continue;
  const before={id:output.id,vertices:[],triangles:[]};for(const s of sources){const offset=before.vertices.length/3;for(const n of s.vertices)before.vertices.push(n);for(const i of s.triangles)before.triangles.push(i+offset);}
  const c=repairComparison(before,output);result.comparisons.push(c);for(const r of result.inspection.rows)if(ids.includes(r.id))r.repairMetrics=c.metrics;
 }
 if(result.inspection){result.inspection.autoRepairedBodies=result.inspection.rows.filter(r=>r.autoRepair).length;result.inspection.reusedBodies=hits.filter(Boolean).length;if(sharedBodies)result.inspection.sharedBodies=sharedBodies;result.inspection.policy=policy;result.inspection.format=format;}
 ensure();onInspection?.(result.inspection,result);ensure();
 const sourceIds=(result.outputs??[]).flatMap(o=>o.sourceIds||[o.id]),covered=new Set(sourceIds),rows=result.inspection?.rows||[];
 if(!result.inspection?.ok||!result.inspection.complete||result.inspection.checkedBodies!==bodies.length||sourceIds.length!==bodies.length||covered.size!==bodies.length||!bodies.every(b=>covered.has(b.id))||rows.length!==bodies.length||new Set(rows.map(r=>r.id)).size!==bodies.length||!bodies.every(b=>rows.some(r=>r.id===b.id))){throw Object.assign(Error('出力検査で未解決の問題が見つかったため保存を中止しました。問題箇所を確認してください'),{code:'stl-inspection',inspection:result.inspection});}
 if(cache)for(let i=0;i<bodies.length;i++){const id=bodies[i].id,output=result.outputs.find(o=>o.id===id&&(!o.sourceIds||o.sourceIds.length===1)),row=rows.find(r=>r.id===id);if(output&&hits[i]?.outputs?.[0]!==output)cache.set(keys[i],{outputs:[output],inspection:stlInspectionSummary([row]),comparisons:result.comparisons.filter(c=>c.id===id)});}
 if(requiresRepairReview(result.comparisons)){
  if(!reviewRepair)throw Object.assign(Error('修復で形状が大きく変わるため、比較画面で確認してから保存してください'),{code:'repair-review-required',inspection:result.inspection});
  const accepted=await reviewRepair(result,{isCurrent,format,policy});ensure();if(!accepted)throw Object.assign(Error('修復結果の保存を取り消しました。元のモデルは変更していません。'),{code:'cancelled'});
 }
 ensure();
 if(cache&&binaryStl&&!initial&&result.outputs.length===bodies.length&&
  !result.comparisons.length&&!result.inspection.removedOverlapFaces&&!result.inspection.autoRepairedBodies&&
  rows.every(r=>!r.repaired&&!r.autoRepair)&&result.outputs.every((o,i)=>o.id===bodies[i].id&&!o.sourceIds)){
  if(share)rememberChecks(cache,lookups.map(({shared},i)=>[shared,rows[i]?.id===bodies[i].id?rows[i].volume:0]));
  onVerifiedKeys?.(keys);
 }
 onPrepared?.(result);return result;
}
