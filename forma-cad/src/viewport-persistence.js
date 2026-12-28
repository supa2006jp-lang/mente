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

function queryHints(signal,store){
 if(!hints.has(signal))hints.set(signal,optionalStore(()=>store.viewportHints()));
 return hints.get(signal);
}
export async function hasSavedViewport(signal,store=displayStore){
 if(!signal||signal.aborted)return false;
 const known=await queryHints(signal,store);
 return !signal.aborted&&known?.size>=4;
}

// Only the input digest crosses the worker boundary on a warm hit. A
// missing, corrupt, evicted or expired row falls back to a real snapshot.
export async function viewportQuery(request,signal,store=displayStore){
 if(!signal||signal.aborted||!request.positions||request.positions.byteLength>DISPLAY_BYTES/2)return;
 const known=await queryHints(signal,store);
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
// Read a small group of exact keys in one transaction. Validate each row
// independently so one damaged body cannot invalidate a neighbour.
export async function cachedViewportBatch(queries,version,store=displayStore){
 const prefix='viewport:'+version+':';
 const keys=new Set();
 for(const q of queries){
  keys.add(prefix+q.direct);
  if(q.draw&&q.full)keys.add(prefix+q.full);
 }
 const batch=await optionalStore(()=>store.readViewportMany(keys),600);
 const used=new Set(),checked=new Map();
 async function load(stamp,warm,draw){
  const key=prefix+stamp,data=batch?.contents.get(key);
  if(!data||!compatible(data.value,warm,draw))return;
  if(!checked.has(key))checked.set(key,optionalStore(async()=>data.check===(await digest([key,data.value])).key,600));
  if(!await checked.get(key))return;
  // Identical instances must own independent editable attributes and indices.
  if(used.has(key))return structuredClone(data.value);
  used.add(key);
  return data.value;
 }
 const replies=await Promise.all(queries.map(async({direct,full,warm,draw})=>{
  try{
   let value=await load(direct,warm,draw);
   if(!value&&draw&&full){
    const detail=await load(full,false,false);
    if(compatible(detail,false,true))value={picking:detail.picking,level:detail.level};
   }
   if(value)return {...value,reused:true,fromKey:true};
  }catch{/* A missed slot can be rebuilt from the original geometry. */}
  return {needGeometry:true};
 }));
 if(used.size)store.promoteMany?.([...used],batch.revision);
 return replies;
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
  await optionalStore(async current=>{
   const {key,bytes}=await digest([state.key,value]);
   if(current()&&bytes<DISPLAY_BYTES/4)await store.write(state.key,state.revision,{check:key,value},bytes,current);
  });
 }
 return value;
}
