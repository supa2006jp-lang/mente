import {reserveMeshBuffer} from './received-mesh.js';

// A match is a checksum of the full repaired packet AND its versioned part
// key. A body id, filename, or the presence of a hint is never sufficient.
// The worker has to validate the persistent row before asking for a token.
export function omitResidentMeshes(result,available){
 const packed=result?.packed;
 if(!available?.length||!packed?.checks||packed.early||packed.checks.length!==packed.meshes.length)return result;
 const held=new Set(available),resident=[],meshes=[];
 for(const [i,mesh] of packed.meshes.entries()){
  const key=packed.checks[i];
  if(key&&held.has(key))resident.push([i,key]);
  else meshes.push(mesh);
 }
 if(!resident.length)return result;
 return {...result,packed:{...packed,meshes,resident},residentParts:resident.length};
}

const MiB=1024*1024;
const capacity=memory=>memory<=2?8:memory<=4?40:96;
const copyMeta=m=>({...m,faceGroups:m.faceGroups.map(g=>({...g})),planarFaces:m.planarFaces.slice()});
const bytes=m=>m.vertices.byteLength+m.normals.byteLength+m.triangles.byteLength+
 m.faceGroups.length*96+m.planarFaces.length*8+256;
export function createDisplayMemory({limit=capacity(globalThis.navigator?.deviceMemory??4)*MiB,
 ttl=90000,maxCount=320,clock=Date.now}={}){
 const items=new Map(),scheduled=new WeakMap(),inFlight=new WeakMap();
 let size=0,timer;
 function remove(key){
  if(items.has(key)){size-=items.get(key).size;items.delete(key);}
 }
 function expire(){
  const now=clock();
  for(const [key,item] of items){
   if(now<item.expires)break;
   remove(key);
  }
 }
 function schedule(){
  if(timer||!items.size)return;
  timer=setTimeout(()=>{
   timer=null;expire();schedule();
  },Math.max(1,items.values().next().value.expires-clock()));
  timer.unref?.();
 }
 function hold(mesh){
  // The installer consumes the packet. Retain just its typed arrays, with
  // independent metadata. Reserved arrays never become renderer attributes.
  if(!mesh?.vertices?.byteLength||!mesh.triangles?.byteLength||!mesh.normals?.byteLength||
     !Array.isArray(mesh.faceGroups)||!Array.isArray(mesh.planarFaces)||bytes(mesh)>limit)return;
  for(const field of ['vertices','triangles','normals'])reserveMeshBuffer(mesh[field]);
  return copyMeta(mesh);
 }
 function capture(mesh,request){
  if(!mesh||scheduled.has(mesh))return;
  const used=request&&inFlight.get(request)||0;
  if(used>=limit)return;
  const snapshot=hold(mesh);
  if(!snapshot||used+bytes(snapshot)>limit)return;
  if(request)inFlight.set(request,used+bytes(snapshot));
  scheduled.set(mesh,snapshot);
 }
 function remember(packed){
  if(!packed?.checks||packed.checks.length!==packed.meshes.length)return;
  for(const [i,key] of packed.checks.entries()){
   if(typeof key!=='string'||key.length!==64)continue;
   const source=packed.meshes[i];
   const mesh=scheduled.get(source)||hold(source);
   if(!mesh)continue;
   remove(key);
   const n=bytes(mesh);
   items.set(key,{mesh,part:packed.partKeys?.[i],size:n,expires:clock()+ttl});size+=n;
   while(size>limit||items.size>maxCount)remove(items.keys().next().value);
  }
  schedule();
 }
 function get(key){
  const item=items.get(key);
  if(!item||item.expires<=clock()||bytes(item.mesh)!==item.size)return;
  const mesh=copyMeta(item.mesh);
  scheduled.set(mesh,item.mesh);
  return mesh;
 }
 function restore(result){
  const packed=result?.packed;
  if(!packed?.resident)return true;
  const {resident,meshes,checks}=packed,n=resident.length+meshes.length;
  if(!checks||n!==checks.length||n>packed.slots.length)return false;
  const full=new Array(n);
  for(const [i,key] of resident){
   if(!Number.isInteger(i)||i<0||i>=n||full[i]||checks[i]!==key)return false;
   if(!(full[i]=get(key)))return false;
  }
  for(let i=0,j=0;i<n;i++)if(!full[i])full[i]=meshes[j++];
  packed.meshes=full;delete packed.resident;
  return true;
 }
 function clear(){items.clear();size=0;clearTimeout(timer);timer=null;}
 function parts(){
  expire();
  const result=new Map();
  for(const [key,item] of items)if(item.part)result.set(item.part,key);
  return result;
 }
 return {capture,get,remember,restore,clear,parts,keys(){expire();return [...items.keys()];},bytes:()=>size};
}

export const displayMemory=createDisplayMemory();
