import {displayStore,DISPLAY_BYTES,optionalStore,fingerprint} from './display-store.js';

// Binary payloads stay as typed arrays in IndexedDB. Include map entries,
// shared arc centres, double precision positions and tessellation metadata in
// the checksum. Snapshots contain geometry only, never a project or filename.
async function digest(value){
 const chunks=[],seen=new Map();
 let bytes=0;
 const meta=JSON.stringify(value,(_,item)=>{
  // One fitted circle is shared by all of its segments. Match the reference
  // identity preserved by structured cloning instead of expanding it N times.
  if(item&&typeof item==='object'){
   if(seen.has(item))return {viewportReference:seen.get(item)};
   seen.set(item,seen.size);
  }
  if(ArrayBuffer.isView(item)){
   bytes+=item.byteLength;
   if(bytes>DISPLAY_BYTES)throw Error('Large viewport buffer');
   const slot=chunks.length;chunks.push(item);
   return {buffer:slot,type:item.constructor.name,count:item.length};
  }
  if(item instanceof Map)return {map:[...item]};
  if(item instanceof Set)return {set:[...item]};
  if(typeof item==='number'&&!Number.isFinite(item))throw Error('Invalid viewport data');
  return item;
 });
 bytes+=2*meta.length;
 const keys=await Promise.all(chunks.map(fingerprint));
 return {bytes,key:await fingerprint(JSON.stringify([meta,keys]))};
}
function compatible(result,warm){
 return warm?Array.isArray(result?.rims)&&Array.isArray(result?.patches):
  result?.positions instanceof Float32Array&&result.positions.length%6===0&&
  (!result.native||result.native instanceof Float64Array&&result.native.length===result.positions.length)&&
  Array.isArray(result.refs);
}
export async function cachedViewport(payload,version,analyze,store=displayStore){
 const compute=()=>analyze(payload);
 if(!payload.positions||payload.positions.byteLength>DISPLAY_BYTES/2)return compute();
 const state=await optionalStore(async()=>{
  const key='viewport:'+version+':'+(await digest(payload)).key;
  const item=await store.read(key);
  if(!item)return;
  const {data,revision}=item;
  if(data&&compatible(data.value,payload.warmOnly)&&data.check===(await digest([key,data.value])).key){
   item.reused?.();return {value:data.value};
  }
  return {key,revision};
 });
 if(state?.value)return {...state.value,reused:true};
 const value=await compute();
 if(state&&compatible(value,payload.warmOnly)){
  await optionalStore(async()=>{
   const {key,bytes}=await digest([state.key,value]);
   if(bytes<DISPLAY_BYTES/4)await store.write(state.key,state.revision,{check:key,value},bytes);
  });
 }
 return value;
}
