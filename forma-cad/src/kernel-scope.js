import {featureReads,featureWrites} from './history-impact.js';
import {allExtrusionTargets} from './extrusion-targets.js';

// Only commands whose answers depend on named bodies can take this path.
// Contact searches, assembly checks, history edits and global cutters still
// receive the entire document. Never rewrite the editor's live feature list.
const local=new Set(['fillet','chamfer','shell','simpleBoss','pull','nutPocketOpenings',
 'join','split','enclose','coilJoint','circularPatternInfo','circularPatternSpacing','svgWrapInfo','cylinderHingeInfo',
 'printSupportHoleOpenings','snapLidSamples','snapLidRim','deleteBodies']);
const noShape=f=>f.kind==='plane'||f.kind==='sketch'||f.kind==='referenceImage';
function reads(f){
 const ids=featureReads(f);
 if(f.gridSourceBodyId)ids.add(f.gridSourceBodyId);
 for(const id of f.overlapTargets||[])ids.add(id);
 return ids;
}
function globalExtent(f){
 // The default flag is also present on solid profiles and hole cuts.
 // Only thin additions can actually extend the tool back to its source.
 const fillsSource=f.mode==='thin'&&f.operation!=='cut'&&f.thinSourceFill;
 return f.barrier||f.untilSolid||f.overlapOnly||f.faceBatch||f.region?.overlapSource||
  f.region?.gapFill||fillsSource||f.holesOnly||allExtrusionTargets(f);
}
function inputs(s){
 if(s?.type==='preview'||s?.type==='filletRadiusSearch'||s?.type==='machiningValueTrial')s=s.operation;
 if(!s||s.editingId||s.sourceRibs?.length)return;
 if(s.type==='thread'&&s.target)return new Set([s.target]);
 if(s.type==='printLayoutInfo')return Array.isArray(s.targets)?new Set(s.targets):null;
 if(s.type==='drawingCoordinates')return !s.sources?.length&&Array.isArray(s.targets)?new Set(s.targets):null;
 if(local.has(s.type)){
  if(s.type==='split'&&!['XY','XZ','YZ'].includes(s.plane)&&!s.splitFrame)return;
  if(s.type==='join'&&(!s.target||!s.other&&!s.others?.length))return;
  if(s.type==='shell'&&s.extrusionOnly)return;
  return featureReads({spec:s});
 }
 const batch=['extrusionToolPreview','extrusion'].includes(s.type)?[s.feature]:
  ['extrusionBatch','exactExtrusionPreview'].includes(s.type)?s.features:null;
 if(!Array.isArray(batch)||!batch.length)return;
 const ids=new Set();
 for(const f of batch){
  if(!f||!['cut','join'].includes(f.operation)||globalExtent(f))return;
  if(!f.target&&!f.targetBodies?.length)return;
  for(const id of reads(f))ids.add(id);
 }
 if(s.target)ids.add(s.target);
 return ids;
}

export function localKernelHistory(features,spec){
 if(!Array.isArray(features)||!features.length)return features;
 try{return scoped(features,spec);}catch{
  // Validation and diagnostics still belong to the original command. A
  // legacy or malformed reference must not fail during preflight filtering.
  return features;
 }
}
function scoped(features,spec){
 const needed=inputs(spec);
 if(!needed?.size||[...needed].some(id=>!id||typeof id!=='string'))return features;
 const keep=new Set(),replacements=new Map();
 const requested=[...needed],matched=new Set();
 for(let i=features.length-1;i>=0;i--){
  const f=features[i];
  if(!f||f.spec?.type==='linkedCopy')return features;
  if(noShape(f)){
   keep.add(f);
   for(const id of reads(f))needed.add(id);
   continue;
  }
  const native=f.cadResult||(f.kind==='cadop'?f:null);
  if(native&&(!Array.isArray(native.outputs)||!Array.isArray(native.remove)))return features;
  if(!native&&(!f.operation||!['cut','join','new'].includes(f.operation)))return features;
  const writes=featureWrites(f);
  if(!native&&f.operation!=='new'&&f.target)writes.add(f.target);
  if(![...writes].some(id=>needed.has(id)))continue;
  // A raw import can hold multiple independent solids in a single feature.
  // Pattern, split and other dependent outputs stay together.
  if(native===f&&!native.remove.length&&native.outputs.length>1&&
    (!f.spec||['importSTEP','importSTL'].includes(f.spec.type))){
   const outputs=f.outputs.filter(o=>needed.has(o.id));
   if(outputs.length&&outputs.length!==f.outputs.length){
    replacements.set(f,{...f,outputs});
    keep.add(f);
    for(const o of outputs)matched.add(o.id);
    continue;
   }
  }
  // Earlier shapes can still supply face, thread, colour and sketch provenance.
  // Keep the entire multi-output operation and all of its named inputs.
  if((f.kind==='extrusion'||!native)&&globalExtent(f))return features;
  if(f.spec?.type==='enclose'&&!f.spec.boxMode&&!f.spec.hinge)return features;
  keep.add(f);
  for(const id of writes){needed.add(id);matched.add(id);}
  for(const id of reads(f))needed.add(id);
 }
 if(!requested.some(id=>matched.has(id))||(!replacements.size&&keep.size===features.length))return features;
 const result=features.filter(f=>keep.has(f));
 return replacements.size?result.map(f=>replacements.get(f)??f):result;
}
