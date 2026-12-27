import {displayStore,fingerprint,optionalStore} from './display-store.js';

// Only the raw visible/hidden paths are persisted. New dimensions, hole and
// thread labels, section cuts and silhouettes are still derived from the CAD.
const maxBytes=12*1024*1024,maxRows=512;
const rendererFields=new Set(['vertices','triangles','normals','faceGroups','planarFaces','colors','vertexColors']);
function drawingInput(key,item){
 if(rendererFields.has(key)&&this?.brep)return undefined;
 return item;
}
async function identity(features,spec,version){
 // Avoid one large string containing every BREP. Hash in bounded batches,
 // preserving the full history order, including references and transforms.
 const hashes=[];
 for(let i=0;i<features.length;i+=6){
  const group=features.slice(i,i+6);
  hashes.push(...await Promise.all(group.map(f=>fingerprint(JSON.stringify(f,drawingInput)))));
 }
 const {targets,frontFrame,threadDisplay,simplifyPipeThreads,simplifyMetricThreads}=spec;
 return 'drawing:'+version+':'+await fingerprint(JSON.stringify([
  hashes,targets,frontFrame,threadDisplay,simplifyPipeThreads,simplifyMetricThreads
 ]));
}
const validPath=p=>typeof p==='string'&&/^[0-9aAcChHlLmMqQsStTvVzZeE.,+ \t\r\n-]+$/.test(p);
function validRow(row){
 return Array.isArray(row?.viewBox)&&row.viewBox.length===4&&row.viewBox.every(Number.isFinite)&&
  row.viewBox[2]>=0&&row.viewBox[3]>=0&&Array.isArray(row.visible)&&Array.isArray(row.hidden)&&
  row.visible.every(validPath)&&row.hidden.every(validPath);
}
const digest=(key,rows)=>fingerprint(JSON.stringify([key,rows]));

export async function startDrawingSession(features,spec,version,store=displayStore){
 if(!version||!Array.isArray(features)||!spec.targets?.length||spec.type!=='orthographic')return;
 return optionalStore(async()=>{
  const key=await identity(features,spec,version),saved=await store.read(key);
  if(!saved)return;
  const {revision,data}=saved,rows=new Map();
  if(!spec.refreshProjection&&Array.isArray(data?.rows)&&data.rows.length<=maxRows&&
     data.check===await digest(key,data.rows)){
   for(const [name,row] of data.rows)if(typeof name==='string'&&validRow(row))rows.set(name,row);
  }
  const indices=new Map(spec.targets.map((id,i)=>[id,i]));
  let hit=false,dirty=false;
  return {
   // The same request may fall back from simplified threads to an exact
   // thread. Never mix the two even when their bounding boxes coincide.
   variant(simplified){
    const mode=spec.targets.flatMap((id,i)=>simplified?.has(id)?[i]:[]);
    const id=(name,group)=>JSON.stringify([name,mode,group.map(part=>[indices.get(part.id),part.bounds])]);
    return {
     read(name,group){
      const result=rows.get(id(name,group));
      if(result)hit=true;
      return result;
     },
     put(name,group,row){
      const ref=id(name,group);
      if(rows.has(ref)||!validRow(row))return;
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
