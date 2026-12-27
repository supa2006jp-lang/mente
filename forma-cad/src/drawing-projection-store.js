import {bodyProjectionSource} from './body-cache.js';
import {displayStore,fingerprint,optionalStore} from './display-store.js';

// Only the raw visible/hidden paths are persisted. New dimensions, hole and
// thread labels, section cuts and silhouettes are still derived from the CAD.
const maxBytes=12*1024*1024,maxRows=512;
const rendererFields=new Set(['vertices','triangles','normals','faceGroups','planarFaces','colors','vertexColors']);
function drawingInput(key,item){
 if(rendererFields.has(key)&&this?.brep)return undefined;
 return item;
}
// Persist actual resolved surfaces, never a transient in-process token, a
// body name, or just bounding boxes. A linked copy / generated extrusion may
// depend on other bodies. Hash its resolved CAD solid, not its feature label.
async function resolvedIdentities(features,spec,shapes){
 const exact=new Map(),simple=new Map(),seen=new Map();
 async function stamp(shape){
  if(seen.has(shape))return seen.get(shape);
  const value=await fingerprint(bodyProjectionSource(shape)??shape.serialize());
  seen.set(shape,value);
  return value;
 }
 if(shapes){
  for(const id of spec.targets){
   exact.set(id,await stamp(shapes.bodies.get(id)));
   if(shapes.simplified?.has(id))simple.set(id,await stamp(shapes.simplified.get(id)));
  }
 }else{
  // Standalone callers without resolved solids cannot establish local
  // dependencies. A complete history match remains safe for these callers.
  const history=[];
  for(const f of features)history.push(await fingerprint(JSON.stringify(f,drawingInput)));
  const model=await fingerprint(JSON.stringify(history));
  for(const id of spec.targets)exact.set(id,await fingerprint(JSON.stringify([model,id])));
 }
 return {exact,simple};
}
async function identity(spec,version){
 const {frontFrame,threadDisplay,simplifyPipeThreads,simplifyMetricThreads}=spec;
 // One bounded LRU of projection groups for a camera/engine combination.
 // Editing the selection, adding a body, or replacing a BREP keeps the
 // unaffected groups reachable. Group membership is recomputed every time.
 return 'drawing:groups:'+version+':'+await fingerprint(JSON.stringify([
  frontFrame,threadDisplay,simplifyPipeThreads,simplifyMetricThreads
 ]));
}
const validPath=p=>typeof p==='string'&&/^[0-9aAcChHlLmMqQsStTvVzZeE.,+ \t\r\n-]+$/.test(p);
function validRow(row){
 return Array.isArray(row?.viewBox)&&row.viewBox.length===4&&row.viewBox.every(Number.isFinite)&&
  row.viewBox[2]>=0&&row.viewBox[3]>=0&&Array.isArray(row.visible)&&Array.isArray(row.hidden)&&
  row.visible.every(validPath)&&row.hidden.every(validPath);
}
const digest=(key,rows)=>fingerprint(JSON.stringify([key,rows]));

export async function startDrawingSession(features,spec,version,store=displayStore,shapes){
 if(!version||!Array.isArray(features)||!spec.targets?.length||spec.type!=='orthographic')return;
 return optionalStore(async()=>{
  const key=await identity(spec,version),saved=await store.read(key);
  if(!saved)return;
  const {revision,data}=saved,rows=new Map();
  if(Array.isArray(data?.rows)&&data.rows.length<=maxRows&&
     data.check===await digest(key,data.rows)){
   for(const [name,row] of data.rows)if(typeof name==='string'&&validRow(row))rows.set(name,row);
  }
  const {exact,simple}=await resolvedIdentities(features,spec,shapes);
  let hit=false,dirty=false;
  return {
   // The same request may fall back from simplified threads to an exact
   // thread. Never mix the two even when their bounding boxes coincide.
   variant(simplified){
    const id=(name,group)=>JSON.stringify([name,group.map(part=>{
     const useSimple=!!simplified?.has(part.id);
     const proof=useSimple&&shapes?simple.get(part.id):exact.get(part.id);
     if(!proof)throw Error('No resolved projection key');
     return [useSimple,proof,part.bounds];
    })]);
    return {
     read(name,group){
      // A forced redraw bypasses this selection's saved views. It should
      // not evict unrelated parts sharing the same camera and engine.
      if(spec.refreshProjection)return;
      const ref=id(name,group),result=rows.get(ref);
      if(result){hit=true;rows.delete(ref);rows.set(ref,result);}
      return result;
     },
     put(name,group,row){
      const ref=id(name,group);
      if((!spec.refreshProjection&&rows.has(ref))||!validRow(row))return;
      rows.delete(ref);rows.set(ref,row);dirty=true;
      if(rows.size>maxRows)rows.delete(rows.keys().next().value);
     }
    };
   },
   async finish(){
    if(hit)saved.reused?.();
    if(!dirty)return;
    await optionalStore(async()=>{
     const list=[];
     let bytes=512;
     for(const pair of [...rows].reverse()){
      const size=2*JSON.stringify(pair).length+16;
      if(size+bytes>maxBytes)continue;
      list.push(pair);bytes+=size;
     }
     if(list.length){
      list.reverse();
      await store.write(key,revision,{rows:list,check:await digest(key,list)},bytes);
     }
    },1000);
   }
  };
 },1400);
}
