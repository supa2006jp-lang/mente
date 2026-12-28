// Apply BREP-only edits to a save snapshot. Keep the live history and every
// render/STL vertex, triangle, dimension and operation unchanged.
export function compactProjectFeatures(features,records){
 if(!records.length)return features;
 const byFeature=new Map();for(const record of records){const list=byFeature.get(record.featureIndex)||[];list.push(record);byFeature.set(record.featureIndex,list);}
 return features.map((feature,index)=>{
  const records=byFeature.get(index);if(!records)return feature;
  const source=feature.cadResult||feature,outputs=source.outputs.map((output,i)=>{const record=records.find(r=>r.outputIndex===i);return record?{...output,brep:record.brep}:output;}),result={...source,outputs};
  return feature.cadResult?{...feature,cadResult:result}:result;
 });
}

// Native V3 files written by the CAD kernel can already be free of cached
// tessellation. Leave their exact surfaces alone. Other encodings go to OCCT.
export function alreadyCompact(brep){
 return brep.startsWith('\nCASCADE Topology V3,')&&brep.includes('\nPolygon3D 0\n')&&
  brep.includes('\nPolygonOnTriangulations 0\n')&&brep.includes('\nTriangulations 0\n');
}

export function createProjectCompactor(kernel,{maxCachedChars=4*1024*1024}={}){
 let cache=new WeakMap(),clean=new WeakMap(),prepared=new WeakMap(),byId=new Map(),preparation=null;
 return {
  clear(){cache=new WeakMap();clean=new WeakMap();},
  // Resolve as soon as the preparation phase finishes, before mesh checking.
  // Cancelling an older load must not resolve a newer document's preparation.
  beginPreparation(features){
   let finish;
   const work={features,done:new Promise(resolve=>{finish=resolve;})};
   preparation=work;
   return ()=>{if(preparation===work)preparation=null;finish();};
  },
  // Keep only reduced data for the first save, never the source mesh.
  // Both indexes release their data when the original output is collected.
  prepare(features,records,source=features){
   prepared=new WeakMap();byId=new Map();
   if(!records?.length)return;
   let remaining=maxCachedChars;
   for(const {featureIndex,outputIndex,brep} of records){
    const feature=features[featureIndex],output=(feature?.cadResult||feature)?.outputs?.[outputIndex];
    const before=source[featureIndex];
    if(!output?.brep||output.brep!==(before?.cadResult||before)?.outputs?.[outputIndex]?.brep)continue;
    if(!brep||brep.length>=output.brep.length||brep.length>remaining)continue;
    prepared.set(output,{original:output.brep,brep});
    if(output.id)byId.set(output.id,new WeakRef(output));
    remaining-=brep.length;
   }
  },
  async compact(features,{preparedOnly=false}={}){
   if(preparedOnly&&preparation?.features===features)return;
   if(preparation?.features===features&&features.some(f=>(f.cadResult?.outputs||f.outputs||[]).some(o=>o.brep&&!alreadyCompact(o.brep)))){
    // Don't start another WASM instance for the same solids. A stalled loader
    // must still allow the normal, independent save path to proceed.
    let timer;
    try{await Promise.race([preparation.done,new Promise(resolve=>{timer=setTimeout(resolve,1500);})]);}
    finally{clearTimeout(timer);}
   }
   // Preserve the worker's feature/output indices without cloning any meshes.
   const current=cache,opening=prepared,next=new WeakMap(),records=[];
   let usedPrepared=false,pending=false,remaining=maxCachedChars;
   function include(output,original,featureIndex,outputIndex,brep){
    if(output.brep!==original)return;
    records.push({featureIndex,outputIndex,brep});
    if(brep.length<=remaining){
     next.set(output,{original,brep});
     remaining-=brep.length;
    }
   }
   const request=features.map((feature,featureIndex)=>{
    const outputs=feature.cadResult?.outputs||(feature.kind==='cadop'?feature.outputs:null)||[];
    return {kind:'cadop',outputs:outputs.map((output,outputIndex)=>{
     const {brep}=output;
     if(!brep)return {};
     const hit=current.get(output);
     if(hit?.original===brep){
      include(output,brep,featureIndex,outputIndex,hit.brep);
      return {};
     }
     const ready=opening.get(output)??opening.get(byId.get(output.id)?.deref());
     if(ready?.original===brep){
      include(output,brep,featureIndex,outputIndex,ready.brep);
      usedPrepared=true;
      return {};
     }
     if(clean.get(output)===brep)return {};
     if(alreadyCompact(brep)){clean.set(output,brep);return {};}
     pending=true;
     return {brep};
    })};
   });
   if(pending){
    if(preparedOnly)return;
    const result=await kernel.run(request,{type:'compactProject'});
    for(const {featureIndex,outputIndex,brep} of result.records){
     const feature=features[featureIndex],output=(feature.cadResult||feature).outputs[outputIndex];
     include(output,request[featureIndex].outputs[outputIndex].brep,featureIndex,outputIndex,brep);
    }
   }
   // Keep just this save. Don't repopulate after an idle/hidden-tab cleanup.
   if(!preparedOnly&&cache===current)cache=next;
   if(!preparedOnly&&prepared===opening&&usedPrepared){prepared=new WeakMap();byId.clear();}
   return compactProjectFeatures(features,records);
  }
 };
}
