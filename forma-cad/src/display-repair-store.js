import {displayStore,optionalStore,fingerprint} from './display-store.js';
import {liveCadOutputs} from './project-display-data.js';

// Never store the input model, BREP, identifiers, project name or undo stack.
// The containing key includes the complete file digest and the engine build.
// Keep doubles for CAD positions, even when the screen uses float positions.
function exactNormals(values){
 for(let i=0;i<values.length;i++)if(Math.fround(values[i])!==values[i])return new Float64Array(values);
 return new Float32Array(values);
}
function indicesValid(a,size){
 for(let i=0;i<a.length;i++)if(!Number.isSafeInteger(a[i])||a[i]<0||a[i]>=size)return false;
 return true;
}
const finite=a=>{
 for(let i=0;i<a.length;i++)if(!Number.isFinite(a[i]))return false;
 return true;
};
function validMesh({vertices:v,triangles:t,normals:n,planarFaces:p,faceGroups:g}){
 return v instanceof Float64Array&&v.length>0&&v.length%3===0&&finite(v)&&
  t instanceof Uint32Array&&t.length>0&&t.length%3===0&&indicesValid(t,v.length/3)&&
  (n instanceof Float32Array||n instanceof Float64Array)&&n.length===v.length&&finite(n)&&
  Array.isArray(p)&&p.every(Number.isSafeInteger)&&Array.isArray(g)&&g.every(({faceId,start,count})=>
   Number.isSafeInteger(faceId)&&Number.isSafeInteger(start)&&Number.isSafeInteger(count)&&
   start>=0&&count>=0&&start%3===0&&count%3===0&&start+count<=t.length);
}
function pack(records){
 const meshes=[],slots=[],seen=new Map();
 for(const {featureIndex,outputIndex,mesh} of records){
  if(!seen.has(mesh)){
   const {vertices,triangles,normals,planarFaces,faceGroups}=mesh;
   if(!indicesValid(triangles,vertices.length/3))return;
   const item={vertices:new Float64Array(vertices),triangles:new Uint32Array(triangles),normals:exactNormals(normals),
    planarFaces:[...planarFaces],faceGroups:faceGroups.map(({start,count,faceId})=>({start,count,faceId}))};
   if(!validMesh(item))return;
   seen.set(mesh,meshes.length);meshes.push(item);
  }
  slots.push([featureIndex,outputIndex,seen.get(mesh)]);
 }
 return {meshes,slots};
}

export function repairBuffers(packed){
 return packed?packed.meshes.flatMap(m=>[m.vertices.buffer,m.triangles.buffer,m.normals.buffer]):[];
}
async function signature(key,packed){
 const {slots,meshes,checked}=packed;
 const meta=JSON.stringify([key,checked,slots,meshes.map(m=>[m.normals.constructor.name,m.faceGroups,m.planarFaces])]);
 const buffers=repairBuffers(packed);
 const bytes=buffers.reduce((sum,b)=>sum+b.byteLength,meta.length*2+1024);
 if(bytes>128*1024*1024)return {};
 const hashes=await Promise.all(buffers.map(fingerprint));
 return {bytes,check:await fingerprint(JSON.stringify([meta,hashes]))};
}

// Pack and validate in the kernel worker. The same buffers go to IndexedDB
// and, by transfer, to the live model. A failed write cannot block opening.
export async function prepareRepairTransfer(result,ticket,store=displayStore){
 if(!result.records?.length)return result;
 let packed;
 try{packed=pack(result.records);}catch{return result;}
 if(!packed)return result;
 packed.checked=result.checked;
 if(ticket&&result.warnings?.length===0){
  const {key,revision}=ticket;
  await optionalStore(async()=>{
   const {check,bytes}=await signature(key,packed);
   if(check)await store.write(key,revision,{packed,check},bytes);
  },2500);
 }
 return {...result,records:undefined,packed};
}

// Verify in the document worker, before transferring anything to the UI.
// A broken or partial record always falls back to the original CAD check.
export async function readDisplayCheck(key,store=displayStore){
 const read=await optionalStore(()=>store.read(key),2000);
 if(!read)return null;
 const {data,revision}=read;
 const miss={ticket:{key,revision}};
 if(data?.verified===key&&!data.packed){read.reused?.();return {verified:true};}
 if(!data?.packed||!data.check)return miss;
 try{
  const {packed}=data;
  if(!packed.slots.length||!packed.meshes.length||!packed.meshes.every(validMesh)||
     (await signature(key,packed)).check!==data.check)return miss;
  read.reused?.();return {verified:true,packed};
 }catch{return miss;}
}

function array(buffer){
 const a=new Array(buffer.length);
 for(let i=0;i<a.length;i++)a[i]=buffer[i];
 return a;
}
export function expandRepairRecords(packed,features){
 const {slots,meshes,checked}=packed;
 const outputs=liveCadOutputs(features);
 const live=new Set(outputs.map(o=>o.featureIndex+':'+o.outputIndex));
 if(outputs.length!==checked||slots.length>checked||
    !slots.every(([f,o,i])=>Number.isInteger(f)&&Number.isInteger(o)&&live.delete(f+':'+o)&&Number.isInteger(i)&&meshes[i]))return;
 const expanded=meshes.map(({vertices,triangles,normals,faceGroups,planarFaces})=>
  ({vertices:array(vertices),triangles:array(triangles),normals:array(normals),faceGroups,planarFaces}));
 return slots.map(([featureIndex,outputIndex,i])=>({featureIndex,outputIndex,mesh:expanded[i]}));
}
