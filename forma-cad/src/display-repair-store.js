import {restoreDocumentBuffers} from './document-transfer.js';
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
export function displayPacket(records){
 const meshes=[],slots=[],seen=new Map();
 for(const {featureIndex,outputIndex,mesh} of records){
  if(!seen.has(mesh)){
   const {vertices,triangles,normals,planarFaces,faceGroups}=mesh;
   if(!indicesValid(triangles,vertices.length/3))return;
   const item=vertices instanceof Float64Array&&triangles instanceof Uint32Array&&ArrayBuffer.isView(normals)?mesh:
    {vertices:new Float64Array(vertices),triangles:new Uint32Array(triangles),normals:exactNormals(normals),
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

// Part keys contain no project/body names. Geometry, tessellation settings
// and the *original* saved triangles independently participate in identity.
// Bound the number of simultaneous WebCrypto copies on big assemblies.
// JSON writes -0 as 0. Only the lookup for the saved result needs that
// normalisation. Never modify the in-memory positions or the output mesh.
function savedPositions(values){
 for(let i=0;i<values.length;i++)if(Object.is(values[i],-0)){
  const copy=values.slice();
  for(let j=i;j<copy.length;j++)if(copy[j]===0)copy[j]=0;
  return copy;
 }
 return values;
}
async function meshKey(native,v,t,digests){
 const [vertices,triangles]=digests||await Promise.all([
  fingerprint(v instanceof Float64Array?v:new Float64Array(v)),
  fingerprint(t instanceof Uint32Array?t:new Uint32Array(t))
 ]);
 return 'part:'+await fingerprint(JSON.stringify([native,vertices,triangles]));
}
async function nativeKey(version,output){
 return fingerprint(JSON.stringify([version,await fingerprint(output.brep),output.displayMesh||null]));
}
async function bodyKeys(entries,ticket,current=()=>true){
 const version=ticket.key.slice(0,ticket.key.lastIndexOf(':'));
 const keys=[],shapes=new Map();
 const group=entries[0]?.digests?6:4;
 for(let i=0;i<entries.length;i+=group){
  if(!current())return;
  const items=await Promise.all(entries.slice(i,i+group).map(async({output:o,reference,digests})=>{
   if(reference){
    shapes.set(reference.key,reference.native);
    return reference.key;
   }
   const native=await nativeKey(version,o);
   const key=await meshKey(native,o.vertices,o.triangles,digests);
   shapes.set(key,native);
   return key;
  }));
  keys.push(...items);
 }
 return {keys,shapes};
}
// The document worker owns the exact input packets before they are sent
// to the editor. Reuse draft digests, when present, from those same packets.
// A matching hint saves a send buffer. The kernel still verifies the row.
export async function prepareDisplayInputs({document,chunks,draftSource},ticket,hints,seed){
 if(!hints?.size||!chunks||!ticket)return;
 const entries=liveCadOutputs(document.features);
 if(entries.length<2||entries.length>2048)return;
 const items=new Map(entries.map(e=>[e.output,{...e,output:{...e.output}}]));
 for(const [o,k,data] of chunks){
  if((k==='vertices'||k==='triangles')&&items.has(o))items.get(o).output[k]=data;
 }
 if(seed)draftSource=await seed;
 for(const r of draftSource?.rows||[]){
  const f=document.features[r.i],item=items.get((f.cadResult||f).outputs[r.j]);
  if(item&&r.vertices&&r.triangles)item.digests=[r.vertices[1],r.triangles[1]];
 }
 // Small fields stayed in the JSON descriptor graph. Convert them here
 // as well, so mixed-size models keep one consistent verification plan.
 for(const {output:o} of items.values()){
  if(Array.isArray(o.vertices))o.vertices=new Float64Array(o.vertices);
  if(Array.isArray(o.triangles))o.triangles=new Uint32Array(o.triangles);
 }
 const pairs=[...items].filter(([,e])=>e.output.vertices instanceof Float64Array&&e.output.triangles instanceof Uint32Array);
 // All data digests must finish before transfer. The second pass uses
 // those digests only, never a buffer that postMessage may have detached.
 const missing=pairs.map(([,e])=>e).filter(e=>!e.digests);
 for(let i=0;i<missing.length;i+=6){
  await Promise.all(missing.slice(i,i+6).map(async e=>{
   e.digests=await Promise.all([fingerprint(e.output.vertices),fingerprint(e.output.triangles)]);
  }));
 }
 const rows=pairs.map(([output,{output:{vertices,triangles}}],index)=>
  ({output,vertices,triangles,index,file:ticket.key,revision:ticket.revision}));
 // Only immutable strings and the finished digests are used from here.
 // Start after posting the file so hashing cannot stall the draft or UI.
 const inputKeys=()=>optionalStore(async()=>{
  const {keys,shapes}=await bodyKeys(pairs.map(([,e])=>e),ticket);
  return keys.map(key=>hints.has(key)?{key,native:shapes.get(key)}:null);
 },1000);
 return {rows,inputKeys};
}
// The UI has just made independent wire buffers. Hash that exact snapshot,
// never live editor arrays. No mesh rows enter the UI just to check a hint.
// Async digests are bounded; cancellation or eviction can always use wire.
export async function compactDisplayRequest(wire,ticket,{store=displayStore,current=()=>true}={}){
 if(!ticket||!store.partHints||wire.entries.length<2||wire.entries.length>2048)return wire;
 let pending=true;
 const result=await optionalStore(async()=>{
  const hints=await store.partHints(ticket.revision);
  if(!hints?.size||!pending||!current())return;
  const ids=await bodyKeys(wire.entries,ticket,()=>pending&&current());
  if(!ids||!pending||!current())return;
  const transfer=[],entries=wire.entries.map((entry,i)=>{
   const key=ids.keys[i];
   if(!hints.has(key)){
    transfer.push(entry.output.vertices.buffer,entry.output.triangles.buffer);
    return entry;
   }
   const {featureIndex,outputIndex,output}=entry;
   return {featureIndex,outputIndex,output:{id:output.id},reference:{key,native:ids.shapes.get(key)}};
  });
  return {entries,transfer};
 },1500);
 pending=false;
 return result||wire;
}
async function partCheck(key,mesh){
 if(!mesh)return fingerprint(key+'|unchanged');
 return (await signature(key,{meshes:[mesh],checked:1,slots:[[0,0,0]]})).check;
}
async function loadParts(keys,revision,store){
 const data=await store.readMany(keys,revision);
 if(!data)return;
 const valid=new Map();
 await Promise.all([...data].map(async([key,row])=>{
  try{
   if(!row.check||row.mesh!==null&&!validMesh(row.mesh))return;
   if(await partCheck(key,row.mesh)===row.check)valid.set(key,row);
  }catch{/* Discard just this one part. */}
 }));
 return valid;
}

// Return only trusted matches, indexed by the current live output order.
// Missing/corrupt entries are verified by the CAD engine in the same job.
export async function matchDisplayParts(entries,ticket,store=displayStore){
 if(!ticket||!store.readMany||!entries.length||entries.length>2048)return;
 return optionalStore(async()=>{
  const {keys,shapes}=await bodyKeys(entries,ticket);
  const hits=await loadParts(keys,ticket.revision,store);
  if(hits)return {keys,hits,shapes,entries:entries.map(({featureIndex,outputIndex})=>[featureIndex,outputIndex])};
 },3000);
}
async function writeParts(plan,ticket,packed,store,current){
 const {key,revision}=ticket,{keys,hits,shapes}=plan;
 const indices=new Map(packed.slots.map(([f,o,i])=>[f+':'+o,packed.meshes[i]]));
 const byKey=new Map();
 const parts=plan.entries.map(([f,o],i)=>{
  const mesh=indices.get(f+':'+o);
  byKey.set(keys[i],mesh);
  return [f,o,mesh?keys[i]:null];
 });
 // One short, verified receipt per clean part. A repaired mesh also earns
 // a receipt for its exact saved form, so a later Save As does not force a
 // second native repair of every body. Only the original needs a mesh row.
 const rows=[],clean=[],items=[...byKey];
 for(let i=0;i<items.length;i+=6){
  if(!current())return false;
  await Promise.all(items.slice(i,i+6).map(async([key,mesh])=>{
   let saved=key;
   if(mesh){
    const cached=hits.get(key);
    const bytes=repairBuffers({meshes:[mesh]}).reduce((s,b)=>s+b.byteLength,1024)+
     2*JSON.stringify([mesh.faceGroups,mesh.planarFaces]).length;
    const check=cached?.check||await partCheck(key,mesh);
    rows.push({key,bytes,data:{mesh,check},reused:!!cached});
    if(!current())return;
    saved=await meshKey(shapes.get(key),savedPositions(mesh.vertices),mesh.triangles);
   }
   clean.push([saved,await partCheck(saved,null)]);
  }));
 }
 if(!current()||rows.some(row=>!row.data.check))return false;
 const info=JSON.stringify([key,parts]);
 const data=rows.length?{parts,check:await fingerprint(info)}:{verified:key};
 rows.push({key,bytes:2*(info.length+JSON.stringify(clean).length)+512,data,clean});
 if(!current())return false;
 const saved=await store.writeMany(rows,revision,current);
 if(saved&&current()&&packed.meshes.length){
  const source=new Map(rows.filter(r=>r.data?.mesh).map(r=>[r.data.mesh,r]));
  packed.checks=packed.meshes.map(m=>source.get(m)?.data.check);
  packed.partKeys=packed.meshes.map(m=>source.get(m)?.key);
 }
 return saved;
}
async function restoreParts(key,data,revision,store){
 const {parts,check}=data;
 if(!check||!Array.isArray(parts)||!parts.length||parts.length>2048||
    check!==await fingerprint(JSON.stringify([key,parts])))return;
 const keys=parts.map(row=>row[2]).filter(k=>k!==null),hits=await loadParts(keys,revision,store);
 if(!hits||keys.some(k=>!hits.has(k)))return;
 const meshes=[],slots=[],checks=[],seen=new Map();
 for(const [f,o,k] of parts){
  if(k===null)continue;
  const {mesh}=hits.get(k);
  if(!mesh)continue;
  if(!seen.has(k)){seen.set(k,meshes.length);meshes.push(mesh);checks.push(hits.get(k).check);}
  slots.push([f,o,seen.get(k)]);
 }
 store.promoteMany?.([key,...keys],revision);
 return {verified:true,...(slots.length?{packed:{checked:parts.length,slots,meshes,checks,partKeys:[...seen.keys()]}}:{})};
}

// Pack and validate in the kernel worker. The same buffers go to IndexedDB
// and, by transfer, to the live model. A failed write cannot block opening.
export async function prepareRepairTransfer(result,ticket,store=displayStore,plan){
 if(!result.records?.length&&!plan)return result;
 let packed;
 try{packed=displayPacket(result.records);}catch{return result;}
 if(!packed)return result;
 packed.checked=result.checked;
 if(ticket&&result.warnings?.length===0){
  const {key,revision}=ticket;
  await optionalStore(async current=>{
   if(plan&&store.writeMany&&await writeParts(plan,ticket,packed,store,current))return;
   if(!current()||!packed.slots.length)return;
   const {check,bytes}=await signature(key,packed);
   if(check&&current())await store.write(key,revision,{packed,check},bytes,current);
  },2500);
 }
 if(!packed.slots.length)return {...result,partCheck:!!plan};
 return {...result,records:undefined,packed};
}

// Verify in the document worker, before transferring anything to the UI.
// A broken or partial record always falls back to the original CAD check.
export async function readDisplayCheck(key,store=displayStore){
 const read=await optionalStore(()=>store.read(key),2000);
 if(!read)return null;
 const {data,revision}=read;
 const miss={ticket:{key,revision}};
 if(data?.parts){
  const restored=await optionalStore(()=>restoreParts(key,data,revision,store),2500);
  return restored?{...restored,revision}:miss;
 }
 if(data?.verified===key&&!data.packed){read.reused?.();return {verified:true,revision};}
 if(!data?.packed||!data.check)return miss;
 try{
  const {packed}=data;
  if(!packed.slots.length||!packed.meshes.length||!packed.meshes.every(validMesh)||
     (await signature(key,packed)).check!==data.check)return miss;
   // Older whole-file packets did not sign per-part cache metadata.
   const {checked,slots,meshes}=packed;
   read.reused?.();return {verified:true,packed:{checked,slots,meshes},revision};
 }catch{return miss;}
}

export function expandRepairRecords(packed,features){
 const chunks=[],records=queueRepairRecords(packed,features,chunks);
 if(records)restoreDocumentBuffers(chunks);
 return records;
}
export function queueRepairRecords(packed,features,chunks,fromStream){
 const {slots,meshes,checked}=packed;
 const outputs=liveCadOutputs(features);
 const live=new Set(outputs.map(o=>o.featureIndex+':'+o.outputIndex));
 if(outputs.length!==checked||slots.length>checked||
    !slots.every(([f,o,i])=>Number.isInteger(f)&&Number.isInteger(o)&&live.delete(f+':'+o)&&Number.isInteger(i)&&meshes[i]))return;
 const expanded=meshes.map(mesh=>{
  const ready=fromStream?.(mesh);
  if(ready)return ready;
  const {vertices,triangles,normals,faceGroups,planarFaces}=mesh;
  const result={faceGroups,planarFaces};
  chunks.push([result,'vertices',vertices],[result,'triangles',triangles],[result,'normals',normals]);
  return result;
 });
 return slots.map(([featureIndex,outputIndex,i])=>({featureIndex,outputIndex,mesh:expanded[i]}));
}
