import {followMates,checkMates} from './mate-dimensions.js';
import {finishCadSteps} from './cad-steps.js';
import {resolveSketchMirrorLinks} from './sketch-mirror-links.js';
import {validateSolidBoundaryLinks,guardSolidBoundaryEdits} from './solid-boundary-link-data.js';
import {refreshPipePath} from './pipe-path.js';
import {solveSketchConstraints,earliestSketchChange} from './sketch-constraints.js';
import {findRegions} from './regions.js';
import {fillRectangleGap,gapSources} from './extrusion-gap.js';
import {filletSuppressionState,isFilletBodySuppressed,filletBodyTargets} from './fillet-state.js';
import {basisFor,worldPoint} from './frames.js';
import {depthToGridPlane} from './extrusion-extent.js';
import {depthToFacePlane} from './extrusion-face-target.js';
import {refreshLinkedOffset} from './linked-sketch-offset.js';
import {featureReads,featureWrites,localHistoryFeature,reusableHistoryResult} from './history-impact.js';
import {machiningSuppressed} from './machining-suppression.js';
import {copyHistoryForEdit} from './document-history.js';
import {sameValue} from './document-values.js';
const copy=x=>JSON.parse(JSON.stringify(x));
// Thread provenance embeds a historical document. An edit to an unrelated
// body can alter that embedded copy without changing this operation's inputs.
const sameInputs=(a,b)=>sameValue(a,b,'threadSource');
const signature=r=>JSON.stringify([...(r.sourceIds||[])].sort())+':'+r.holes.length;
function reverseRegionNormal(region){
 const basis=basisFor(region),frame={u:basis.u.toArray(),v:basis.v.negate().toArray(),n:basis.n.negate().toArray()};
 const ring=points=>points.map(([u,v])=>[u,-v]).reverse();
 return {...region,plane:'CUSTOM',frame,offset:-region.offset,outer:ring(region.outer),holes:region.holes.map(ring)};
}
function remapFillet(before,after,spec,previous,remap){
 // Disabled edges retain the coordinates of their original input shape. When
 // restoring dependent fillets together, those coordinates become valid again;
 // mapping from the temporary unrounded topology would reject them incorrectly.
 const restored=new Set(filletBodyTargets(spec).filter(id=>isFilletBodySuppressed(previous,id)&&!isFilletBodySuppressed(spec,id)));
 if(!restored.size)return remap(before,after,spec);
 if(!spec.edges?.length)return restored.has(spec.target)?spec:remap(before,after,spec);
 const edges=spec.edges.filter(edge=>!restored.has(edge.bodyId));
 if(!edges.length)return spec;
 let mapped;
 try{mapped=remap(before,after,{...spec,edges});}
 catch(error){
  if(error.retainedReferences){
   let index=0;
   error.retainedReferences=spec.edges.map(edge=>restored.has(edge.bodyId)?[edge]:error.retainedReferences[index++]);
  }
  throw error;
 }
 // One old reference may map to several surviving edge fragments.
 return {...mapped,edges:[...spec.edges.filter(edge=>restored.has(edge.bodyId)),...mapped.edges]};
}
export function refreshRegion(region,before,after){
 if(region?.gapFill){
  const sources=gapSources(region),updated=sources.map(r=>refreshRegion(r,before,after));
  if(updated.every((r,i)=>r===sources[i]))return region;
  const joined=fillRectangleGap(updated);
  if(!joined)throw Error('長方形の位置や形が変わり、隙間を埋められません。同じ平面で、平行な辺が向かい合うようにしてください。');
  return joined;
 }
 if(region?.overlapSource){
  let source=refreshRegion(region.overlapSource,before,after);if(source===region.overlapSource)return region;
  const old=region.overlapSource,oldBasis=basisFor(old),nextBasis=basisFor(source);
  if(oldBasis.n.dot(nextBasis.n)<0)source=reverseRegionNormal(source);
  const bounds=r=>[0,1].map(i=>[Math.min(...r.outer.map(p=>p[i])),Math.max(...r.outer.map(p=>p[i]))]),a=bounds(old),b=bounds(source),map=p=>p.map((v,i)=>b[i][0]+(v-a[i][0])*(b[i][1]-b[i][0])/Math.max(1e-9,a[i][1]-a[i][0]));
  const seed=region.overlapPoint,local=seed?[oldBasis.u.toArray().reduce((s,v,i)=>s+v*seed[i],0),oldBasis.v.toArray().reduce((s,v,i)=>s+v*seed[i],0)]:null;
  return {...region,plane:source.plane,frame:source.frame,offset:source.offset,outer:region.outer.map(map),holes:region.holes.map(h=>h.map(map)),sourceIds:source.sourceIds,overlapSource:source,overlapPoint:local?worldPoint(source,map(local)).toArray():undefined};
 }
 if(!region?.sourceIds?.length)return region;
 const ids=new Set(region.sourceIds),oldSketches=before.filter(f=>f.kind==='sketch'&&ids.has(f.id)),newSketches=after.filter(f=>f.kind==='sketch'&&ids.has(f.id));
 if(JSON.stringify(oldSketches)===JSON.stringify(newSketches))return region;
 const previous=findRegions(oldSketches),old=previous.find(r=>r.id===region.id);
 if(!old)throw Error('元のスケッチ領域を特定できません。輪郭を選び直してください');
 const next=findRegions(newSketches),matches=next.filter(r=>signature(r)===signature(old));
 if(previous.filter(r=>signature(r)===signature(old)).length!==1||matches.length!==1)throw Error('輪郭の数や接続が変わりました。閉じた領域を選び直してください');
 const match=matches[0];
 return copy(basisFor(region).n.dot(basisFor(old).n)<0?reverseRegionNormal(match):match);
}
// IDs stay stable across insertions and removals. Moving an existing step
// across another one, or ambiguous IDs, keeps the conservative full replay.
function alignHistory(before,next){
 const prior=new Map(),survivors=new Set();
 let ordered=true,last=-1;
 for(const [i,f] of before.entries()){
  if(!f.id||prior.has(f.id))ordered=false;
  else prior.set(f.id,i);
 }
 for(const f of next){
  const index=prior.get(f.id);
  if(!f.id||survivors.has(f.id)||index!==undefined&&index<=last)ordered=false;
  if(index!==undefined)last=index;
  survivors.add(f.id);
 }
 return {prior,ordered};
}
function invalidate(changed,feature){
 changed.add(feature.id);
 for(const id of featureWrites(feature))changed.add(id);
}
export function replayHistory(...args){
 const run=args[3];args[3]=run?function*(...input){return run(...input);}:undefined;
 return finishCadSteps(replayHistorySteps(...args));
}
export function* replayHistorySteps(before,proposed,start,run,remap,resolvePartition,onStep,refreshStart=false,forceFull=false,repairs=[]){
 if(!Array.isArray(repairs)||repairs.length>32||repairs.some(entry=>!entry||!entry.spec))throw Error('選び直す参照の工程が不正です');
 const replacements=new Map(repairs.map(entry=>[entry.id,entry.spec]));
 if(replacements.size!==repairs.length||
  repairs.some(entry=>!entry||!proposed.some(f=>f.id===entry.id&&f.spec?.type===entry.spec?.type)||
   !['fillet','chamfer','shell','reinforcementRibSupport','reinforcementRibLayout'].includes(entry.spec?.type)))throw Error('選び直す参照の工程が不正です');
 const paired=followMates(proposed,before);
 proposed=paired.next;start=Math.min(start,paired.start);
 validateSolidBoundaryLinks(proposed);
 guardSolidBoundaryEdits(proposed,before);
 proposed=solveSketchConstraints(proposed,{before});start=Math.min(start,earliestSketchChange(before,proposed));
 checkMates(proposed);
 const next=copyHistoryForEdit(proposed),prefix=[],changed=new Set(),{prior,ordered}=alignHistory(before,next);
 let cursor=0;
 let reused=0,recalculated=0;const refreshedBoundaries=new Set();
 let verifySuppressionReferences=false;
 for(let i=0;i<next.length;i++){
  let f=next[i],referenceFailed=false;
  const referenceIndex=prior.get(f.id)??-1,old=before[referenceIndex];
  // A deletion affects reads only after its original position. Include
  // removed outputs, cuts that wrote an existing ID, and indirect readers.
  const afterRemoval=ordered&&referenceIndex>cursor;
  if(ordered&&old){
   while(cursor<referenceIndex)invalidate(changed,before[cursor++]);
   cursor=referenceIndex+1;
  }
  try{
   const replacement=replacements.get(f.id);
   if(replacement){f={...f,spec:copy(replacement)};next[i]=f;}
   if(i>=start&&f.solidBoundaryLink?.enabled&&!refreshedBoundaries.has(f.solidBoundaryLink.bundleId)){
    const needed=forceFull||!ordered||JSON.stringify(old?.solidBoundaryLink)!==JSON.stringify(f.solidBoundaryLink)||[...featureReads(f)].some(id=>changed.has(id));
    if(needed){if(!run)throw Error('ソリッド境界の追従更新にはCADエンジンが必要です');const result=yield* run(prefix,{type:'refreshBoundaryLinks',features:[...prefix,...next.slice(i)],bundleId:f.solidBoundaryLink.bundleId});
     for(let j=0;j<result.features.length;j++)if(JSON.stringify(result.features[j])!==JSON.stringify(next[j])){next[j]=result.features[j];changed.add(next[j].id);if(j<i)prefix[j]=next[j];}}
    refreshedBoundaries.add(f.solidBoundaryLink.bundleId);f=next[i];
   }
   const same=ordered&&!!old&&sameInputs(old,f);
   const toggled=i>=start&&old?.id===f.id&&machiningSuppressed(old)!==machiningSuppressed(f);
   if(toggled)verifySuppressionReferences=true;
   if(i>=start&&machiningSuppressed(f)){
    prefix.push(f);
    if(toggled){changed.add(f.id);for(const step of [old,f])for(const id of featureWrites(step))changed.add(id);}
    continue;
   }
   const reuse=(i>start||i===start&&(refreshStart||afterRemoval))&&!forceFull&&!replacement&&same&&
    localHistoryFeature(f)&&reusableHistoryResult(f)&&![...featureReads(f),...featureWrites(f)].some(id=>changed.has(id));
   if(i>=start){if(reuse)reused++;else recalculated++;onStep?.({stage:(i+1)+'工程目「'+(f.name||f.spec?.type||'形状')+'」'+(reuse?'の保存済み結果を再利用しています':'を再計算しています'),current:i-start,total:next.length-start,featureId:f.id,reused,recalculated});}
   if(reuse){prefix.push(copyHistoryForEdit([old])[0]);continue;}
   // Allocate a prefix only for a non-reused operation that needs references.
   const referencePrefix=i>=start&&(f.spec||f.region||f.offsetLink||verifySuppressionReferences)
    ?before.slice(0,referenceIndex<0?i:referenceIndex):null;
   // A prepared edited extrusion is already in the prefix. Its first successor
   // still needs its sketch/face references refreshed against that new shape.
   if(i>start||(i===start&&(refreshStart||f.kind==='cadop'&&f.spec))){
    const refresh=r=>{const updated=refreshRegion(r,referencePrefix,prefix);if(updated?.overlapSource){if(!resolvePartition)throw Error('区切られた領域の再計算にはCADエンジンが必要です');return resolvePartition(updated,prefix);}return updated;};
    if(f.offsetLink)f=refreshLinkedOffset(f,refresh(f.offsetLink.region));
    if(f.sketchMirrorLink?.enabled)f=resolveSketchMirrorLinks([...prefix,f,...next.slice(i+1)])[i];
    if(f.region){const region=refresh(f.region);if(region!==f.region){const n=basisFor(region).n;f={...f,region,plane:region.plane,frame:region.frame,x:n.x*region.offset,y:n.y*region.offset,z:n.z*region.offset};}}
    if(f.kind==='cadop'&&f.spec){let spec=copy(f.spec);
     // Older hinges only added material. Never hollow their input bodies on replay.
     if(spec.type==='offsetHinge'&&spec.bodyMode===undefined&&spec.bodyWall===undefined&&spec.hingeCount===undefined&&!spec.hingeDetent&&!spec.embedPercent&&
      !spec.autoEmbed&&!spec.autoRelief&&!spec.cover)spec.bodyMode='keep';
     // Older print layouts use the two backs as their common datum.
     if(spec.type==='offsetHinge'&&f.analysis?.offsetHinge&&spec.mount===undefined&&f.analysis.offsetHinge.foundation!=='side')spec.mount='flat';
     // Old covers omitted disabled options. A programmatic operation may
     // have used the new defaults, in which case its report records them.
     if(spec.type==='offsetHinge'&&spec.cover){
      const prior=f.analysis?.offsetHinge;
      if(spec.coverAutoFit===undefined)spec.coverAutoFit=prior?.coverAutoFit===true;
      if(spec.coverSupportless===undefined&&prior?.cover)spec.coverSupportless=!!prior.cover.supportless;
     }
     if(spec.type==='offsetHinge'&&f.analysis?.offsetHinge&&spec.axialClearance===undefined&&f.analysis.offsetHinge.axialClearance==null)
      spec.legacyHingeFit=true;
     // Keep old profiles on automatic rebuilds. A workshop edit writes
     // latchWidth explicitly, opting into the continuous centred tooth.
     if(spec.type==='offsetHinge'&&spec.latch){
      const latch=f.analysis?.offsetHinge?.latch;
      // Preserve bed-facing ramps on rebuild. An explicit workshop edit
      // creates wall-mounted roots without changing the hinge itself.
      if(latch&&latch.mounting===undefined)spec.legacyLatchBase=true;
      if(spec.latchEngagement===undefined&&latch?.mounting==='wall'&&(latch.inward??.5)===.5)spec.legacyShortTooth=true;
      if(spec.latchMode==='symmetric'&&spec.latchWidth===undefined&&latch?.count===2)spec.legacyTwinLatch=true;
      if(latch&&latch.toothDepth==null){
       if(latch.tipLength===4.05)spec.legacyLongTab=true;
       else spec.legacyLatch=true;
      }
     }
     // Preserve the old hinge axis and downstream face references on rebuild.
     // Explicitly editing the hinge from the workshop upgrades the geometry.
     if(spec.type==='offsetHinge'&&f.analysis?.offsetHinge&&!f.analysis.offsetHinge.foundation){
      spec.legacyHinge=true;
      spec.printPose??=false;
     }
     if(spec.type==='pipe'){const path=refreshPipePath(prefix,spec);if(path)spec.pathFeature=path;}if(spec.region)spec.region=refresh(spec.region);if(spec.sections)spec.sections=spec.sections.map(refresh);if(remap&&!replacement&&!(spec.type==='fillet'&&filletSuppressionState(spec)==='suppressed')){try{spec=spec.type==='fillet'?remapFillet(referencePrefix,prefix,spec,old?.spec,remap):remap(referencePrefix,prefix,spec,verifySuppressionReferences,before[referenceIndex]?.spec);}catch(error){referenceFailed=true;throw error;}}const result=yield* run(prefix,{...spec,id:spec.id||f.id});f={...f,spec,...result};}
   }
   if(i>start&&verifySuppressionReferences&&f.kind==='extrusion'&&remap&&[...featureReads(f)].some(id=>changed.has(id))){
    remap(referencePrefix,prefix,{type:'extrusionReferences',feature:f});
   }
   if(i>=start&&f.kind==='extrusion'&&f.gridExtentPlane)f={...f,depth:depthToGridPlane(f,f.gridExtentPlane)};
   if(i>=start&&f.kind==='extrusion'&&f.endPlane)f={...f,depth:depthToFacePlane(f,f.endPlane)};
   if(i>=start&&f.kind==='extrusion'&&(f.operation!=='new'||f.thinFloor||f.capHoles||f.holesOnly||f.barrier||f.untilSolid||f.overlapOnly||f.profileOffset||f.region?.overlapSource||f.taperAngle||f.cadResult)&&run){const {cadResult,...input}=f;f={...input,cadResult:yield* run(prefix,{type:'extrusion',target:f.target,feature:input})};}
   prefix.push(f);
   if(!same||i>=start){invalidate(changed,f);if(old)invalidate(changed,old);}
  }catch(e){throw Object.assign(Error((i+1)+'工程目「'+(f.name||f.spec?.type||'形状')+'」: '+(e.message||'形状を再計算できません。寸法を小さくしてください')+'。変更前の形状を保持しています'),{code:e.code,layoutRepair:e.layoutRepair?{...e.layoutRepair,prefix:copy(prefix)}:undefined,diagnostics:e.diagnostics,featureId:f.id,featureIndex:i,failedOperation:f.spec?.type||f.kind,...(referenceFailed&&['fillet','chamfer','shell','reinforcementRibSupport'].includes(f.spec?.type)?{referenceRepair:{prefix:copy(prefix),spec:copy(e.referenceSpec||f.spec),retained:e.retainedReferences}}:{})});}
 }
 onStep?.({stage:'履歴更新：再計算 '+recalculated+' 工程 ／ 再利用 '+reused+' 工程',current:Math.max(0,next.length-start),total:Math.max(0,next.length-start),reused,recalculated,complete:true});
 return prefix;
}
