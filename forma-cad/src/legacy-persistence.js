import {legacyBodyStates} from './legacy-rebuild.js';
import {displayStore,DISPLAY_BYTES,fingerprint} from './display-store.js';

// Persist only geometry buffers. Rebuild cache keys from validated input,
// never from previously stored project metadata.
export async function persistedJob(features,version,store=displayStore){
 if(!features.length||features.some(f=>f.cadResult||f.kind&&f.kind!=='extrusion'))return;
 const states=[...legacyBodyStates(features).entries()].filter(([,s])=>s.legacy);
 if(!states.length)return;
 const key='body:'+await fingerprint(JSON.stringify([2,version,states.map(([,s])=>s.key)]));
 const read=await store.read(key);
 if(!read)return;
 const prefix=(i,n)=>{
  const [id,state]=states[i];
  return n===state.steps.length?state.key:JSON.stringify([id,state.steps.slice(0,n)]);
 };
 async function signature(items){
  const hashes=[];
  for(const {slot,length,vertices,triangles,normals,precise,roundPlate} of items){
   if(!Number.isInteger(slot)||!states[slot]||!Number.isInteger(length)||length<2||length>states[slot][1].steps.length||
    !(vertices instanceof Float32Array||vertices instanceof Float64Array)||vertices.length%3||
    !(triangles instanceof Uint16Array||triangles instanceof Uint32Array)||triangles.length%3||
    normals&&(!(normals instanceof Float32Array||normals instanceof Float64Array)||normals.length!==vertices.length))
    throw Error('Invalid display record');
   const fields=[slot,length,precise,!!roundPlate];
   for(const a of [vertices,triangles,normals])if(a)fields.push(a.constructor.name,await fingerprint(a));
   hashes.push(fields);
  }
  return fingerprint(JSON.stringify([key,hashes]));
 }
 async function restore(){
  const data=read.data;
  if(!data?.items?.length||data.items.length>features.length)return;
  if(await signature(data.items)!==data.check)return;
  const missing=new Set(states.map(([,s])=>s.key));
  const records=data.items.map(({slot,length,vertices,triangles,normals,precise,roundPlate})=>{
   const [id]=states[slot],key=prefix(slot,length);
   missing.delete(key);
   return {key,stepCount:length,output:{id,vertices,triangles,...(normals?{normals}:{}),...(roundPlate?{roundPlate:true}:{}),cadCoordinatePrecision:precise}};
  });
  if(!missing.size){read.reused?.();return records;}
 }
 async function save(records,active){
  const items=[];
  let bytes=0;
  const current=new Set(states.map(([,s])=>s.key));
  // Keep all currently displayed bodies ahead of optional intermediate states.
  for(const record of [...records].reverse()){
   const {output,stepCount:length}=record;
   const {id,vertices,triangles,normals}=output;
   const size=vertices.byteLength+triangles.byteLength+(normals?.byteLength||0)+256;
   const slot=states.findIndex(([bodyId])=>bodyId===id);
   if(slot<0||!Number.isFinite(size)||bytes+size>DISPLAY_BYTES/2||output.faceGroups||output.planarFaces||
      prefix(slot,length)!==record.key)continue;
   items.unshift({slot,length,vertices,triangles,normals,precise:!!output.cadCoordinatePrecision,roundPlate:!!output.roundPlate});
   current.delete(record.key);bytes+=size;
  }
  if(current.size||!items.length)return;
  const check=await signature(items);
  if(!active||active())return store.write(key,read.revision,{items,check},bytes,active);
 }
 return {restore,save};
}
