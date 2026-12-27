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
function compatible(result,warm,draw){
 if(draw)return !!result?.picking||!!result?.level;
 return warm?Array.isArray(result?.rims)&&Array.isArray(result?.patches):
  result?.positions instanceof Float32Array&&result.positions.length%6===0&&
  (!result.native||result.native instanceof Float64Array&&result.native.length===result.positions.length)&&
  Array.isArray(result.refs);
}
// A normal may contain -0 when generated in CAD. JSON saves it as 0.
// Canonicalize normal zeros only in the input identity: neither the renderer
// nor the signed result checksum nor any CAD position is changed.
function viewportKeyInput(payload){
 const a=payload.normals;
 if(a instanceof Float32Array||a instanceof Float64Array){
  for(let i=0;i<a.length;i++)if(Object.is(a[i],-0)){
   const normals=a.slice();
   for(let j=i;j<a.length;j++)if(normals[j]===0)normals[j]=0;
   return {...payload,normals};
  }
 }
 return payload;
}
function splitRequest(payload){
 let detail;
 if(payload.drawOnly&&payload.indexFromDetail){
  // Keep the existing draw-only key. Reconstruct the full request in its
  // original order, sharing the same input buffers in both lookups.
  const {drawOnly,indexFromDetail,...original}=payload;
  detail=original;
  const {picking,positions,indices,normals}=original;
  payload={drawOnly,picking,positions,indices,normals};
 }
 return {payload,detail};
}
const viewportStamp=async input=>(await digest(viewportKeyInput(input))).key;
const hints=new WeakMap();

// Only the input digest crosses the worker boundary on a warm hit. A
// missing, corrupt, evicted or expired row falls back to a real snapshot.
export async function viewportQuery(request,signal,store=displayStore){
 if(!signal||signal.aborted||!request.positions||request.positions.byteLength>DISPLAY_BYTES/2)return;
 if(!hints.has(signal))hints.set(signal,optionalStore(()=>store.viewportHints()));
 const known=await hints.get(signal);
 if(!known?.size||signal.aborted)return;
 return optionalStore(async()=>{
  const {payload,detail}=splitRequest(request);
  const [direct,full]=await Promise.all([viewportStamp(payload),detail&&viewportStamp(detail)]);
  if(!known.has(direct)&&!known.has(full))return;
  return {direct,full,warm:!!payload.warmOnly,draw:!!payload.drawOnly};
 });
}
async function readKey(stamp,version,warm,draw,store){
 const key='viewport:'+version+':'+stamp;
 const item=await store.read(key);
 if(!item)return;
 const {data,revision}=item;
 if(data&&compatible(data.value,warm,draw)&&data.check===(await digest([key,data.value])).key){
  item.reused?.();return {value:data.value};
 }
 return {key,revision};
}
async function readResult({direct,full,warm,draw},version,store){
 const state=await readKey(direct,version,warm,draw,store);
 if(state?.value||!full||!draw)return state;
 const hit=await readKey(full,version,false,false,store);
 if(!hit?.value||!compatible(hit.value,false,true))return state;
 const {picking,level}=hit.value;
 return {value:{picking,level}};
}
export async function cachedViewport(request,version,analyze,store=displayStore){
 if(request.viewportQuery){
  const found=await optionalStore(()=>readResult(request.viewportQuery,version,store));
  return found?.value?{...found.value,reused:true,fromKey:true}:{needGeometry:true};
 }
 const {payload,detail}=splitRequest(request);
 const compute=()=>analyze(payload);
 if(!payload.positions||payload.positions.byteLength>DISPLAY_BYTES/2)return compute();
 const state=await optionalStore(async()=>readResult({direct:await viewportStamp(payload),
  full:detail&&await viewportStamp(detail),warm:payload.warmOnly,draw:payload.drawOnly},version,store));
 if(state?.value)return {...state.value,reused:true};
 const value=await compute();
 if(state&&compatible(value,payload.warmOnly,payload.drawOnly)){
  await optionalStore(async()=>{
   const {key,bytes}=await digest([state.key,value]);
   if(bytes<DISPLAY_BYTES/4)await store.write(state.key,state.revision,{check:key,value},bytes);
  });
 }
 return value;
}
