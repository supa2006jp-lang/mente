// Extrusions rebuild native bodies from BREP. Keep their exact geometry and
// provenance, including nested thread sources, but omit render-only arrays.
const renderFields=new Set(['vertices','triangles','normals','faceGroups','planarFaces','cadCoordinatePrecision','colors','vertexColors']);
export function compactKernelData(value,seen=new WeakMap()){
 if(!value||typeof value!=='object'||ArrayBuffer.isView(value))return value;
 if(seen.has(value))return seen.get(value);
 const next=Array.isArray(value)?[]:{};seen.set(value,next);
 if(Array.isArray(value)){for(const item of value)next.push(compactKernelData(item,seen));return next;}
 const exact=typeof value.brep==='string'&&value.brep.length>0,result=Array.isArray(value.outputs)&&Array.isArray(value.remove);
 for(const [key,item] of Object.entries(value)){
  if(exact&&renderFields.has(key)||result&&['removed','previewWarnings'].includes(key))continue;
  next[key]=compactKernelData(item,seen);
 }
 return next;
}
export function compactExtrusionRequest(features,spec){
 const operation=spec?.type==='preview'?spec.operation:spec;
 // History edits return their complete project document, so retain its render
 // data. A new preview only needs exact source bodies, plus any prepared meshes.
 if(operation?.type==='exactExtrusionPreview')return {features:spec.editingId?features:compactKernelData(features),spec};
 if(operation?.type==='formClearance')return {features:compactKernelData(features),spec};
 if(!['barrierPreparedPreview','extrusionToolPreview','extrusionJoinInspect','extrusionBatch','extrusion'].includes(operation?.type))return {features,spec};
 return compactKernelData({features,spec});
}

// Only the binary STL consumer can use these compact buffers. Keep native
// doubles through validation and reuse, and round once in STLExporter.
// Unresolved or repaired bodies retain their full mesh and comparison data.
export function transferStlMeshes(result){
 const report=result.inspection;
 if(!report?.ok||!report.complete||report.repairedBodies||report.removedOverlapFaces||result.comparisons?.length)return [];
 const buffers=[];
 result.outputs=result.outputs.map(({id,vertices,triangles})=>{
  const positions=new Float64Array(vertices),indices=new Uint32Array(triangles);
  buffers.push(positions.buffer,indices.buffer);
  return {id,vertices:positions,triangles:indices};
 });
 return buffers;
}
