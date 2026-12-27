export function bodyOutputIds(feature){
 const result=feature.cadResult||(feature.kind==='cadop'?feature:null);
 return result?result.outputs.map(output=>output.id):
  feature.operation==='new'&&(!feature.kind||feature.kind==='extrusion')?[feature.id]:[];
}

export function liveCadOutputs(features,{nativeOnly=true}={}){
 const live=new Map();
 for(const [featureIndex,feature] of features.entries()){
  const result=feature.cadResult||(feature.kind==='cadop'?feature:null);
  if(result){for(const id of result.remove||[])live.delete(id);for(const [outputIndex,output]of result.outputs.entries())live.set(output.id,{featureIndex,outputIndex,output,feature});}
  else if(feature.kind==='extrusion')live.delete(feature.operation==='new'?feature.id:feature.target);
 }
 return [...live.values()].filter(r=>!nativeOnly||r.output.brep);
}
export function applyProjectDisplayRepairs(features,records){
 if(!records.length)return features;
 const next=[...features];
 for(const record of records){
  const source=next[record.featureIndex],result=source.cadResult||source,outputs=[...result.outputs];
  outputs[record.outputIndex]={...outputs[record.outputIndex],...record.mesh,cadCoordinatePrecision:true};
  next[record.featureIndex]=source.cadResult?{...source,cadResult:{...result,outputs}}:{...source,outputs};
 }
 return next;
}

// A mesh-only model still needs normal validation and its display data.
// BREP comparison has no work to do when none of the live outputs is native.
export function projectDisplayPlan(features){
 const live=liveCadOutputs(features,{nativeOnly:false});
 const progressive=live.length>=30||live.reduce((sum,{output})=>sum+output.triangles.length/3,0)>=100000;
 return {progressive,hasNative:live.some(({output})=>!!output.brep)};
}

export function needsProgressiveProjectDisplay(features){
 return projectDisplayPlan(features).progressive;
}

// Never detach editor arrays or send an entire undo history to the verifier.
// Indices continue to name the original outputs, including superseded ones.
export function displayRepairRequest(features){
 const transfer=[],entries=[];
 for(const {featureIndex,outputIndex,output:o} of liveCadOutputs(features)){
  if(!o.vertices||!o.triangles)return;
  const vertices=new Float64Array(o.vertices),triangles=new Uint32Array(o.triangles);
  transfer.push(vertices.buffer,triangles.buffer);
  entries.push({featureIndex,outputIndex,output:{id:o.id,brep:o.brep,displayMesh:o.displayMesh,vertices,triangles}});
 }
 return {entries,transfer};
}
