// Closed local solids, optional fillet variants and display arrays. No model, file name, colours,
// placement, inspection results, or user history are stored here.
const limit=6,maxChars=2*1024*1024,storeName='pairs';
export const coilArchiveName='forma-cad-coil-pairs-v1';
const revision='coil-pair:1';
// The same closed pair is used by motion workers and storage. Remove
// cached triangulations on independent copies only. Never mutate the CAD
// solids that are being displayed, and never sample a mesh as a substitute.
export function packCoilPair(first,second,compactBrep){
 let body=first.serialize(),lid=second.serialize(),size=body.length+lid.length;
 if(size>16*1024*1024)return;
 if(compactBrep&&size>1024*1024){
  try{body=compactBrep(body);lid=compactBrep(lid);}
  catch{return;}
  size=body.length+lid.length;
  if(size>16*1024*1024)return;
 }
 return {body,lid,size};
}
export function hasCoilArchive(){
 try{return !!(globalThis.indexedDB&&globalThis.crypto?.subtle);}catch{return false;}
}
async function fingerprint(text){
 const bytes=await crypto.subtle.digest('SHA-256',typeof text==='string'?new TextEncoder().encode(text):text);
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
function access(mode,run){
 // Blocked, private, full or disabled storage must not hold up a CAD job.
 return new Promise(resolve=>{
  let done=false,db,tx,value=null;
  const finish=ok=>{
   if(done)return;
   done=true;clearTimeout(timer);
   if(!ok)try{tx?.abort();}catch{}
   db?.close();resolve(ok?value:null);
  };
  const timer=setTimeout(()=>finish(false),mode==='readonly'?250:600);
  try{
   const r=indexedDB.open(coilArchiveName,1);
   r.onblocked=r.onerror=()=>finish(false);
   r.onupgradeneeded=()=>{
    const store=r.result.createObjectStore(storeName,{keyPath:'key'});
    store.createIndex('time','saved');
   };
   r.onsuccess=()=>{
    db=r.result;
    if(done){db.close();return;}
    db.onversionchange=()=>db.close();
    try{
     tx=db.transaction(storeName,mode);
     tx.oncomplete=()=>finish(true);
     tx.onabort=tx.onerror=()=>finish(false);
     run(tx.objectStore(storeName),result=>{value=result;});
    }catch{finish(false);}
   };
  }catch{finish(false);}
 });
}
const pairKey=signature=>fingerprint(revision+'|'+signature);
function acceptable(parts){
 return Array.isArray(parts)&&parts.length===2&&parts.every(s=>typeof s==='string'&&s.length>32)&&
  parts[0].length+parts[1].length<=maxChars;
}
// Keep separate keys for body and lid in the existing store. Older pair
// records remain readable and count against both limits. Clear, quota and
// private-mode handling are shared, with no blocking IndexedDB upgrade.
async function sideKeys(signature){
 const ids=JSON.parse(signature);
 if(!Array.isArray(ids)||ids.length!==2||ids.some(s=>typeof s!=='string'||!s.length))throw Error('invalid coil keys');
 return Promise.all(ids.map(async(s,i)=>(i?'lid:':'body:')+await fingerprint('coil-side:1|'+s)));
}
function putRecords(store,set,rows){
 const saved=Date.now();
 for(const row of rows)store.put({...row,saved});
 const scan=store.index('time').openKeyCursor(null,'prev');
 let bodies=0,lids=0;
 scan.onsuccess=()=>{
  const cursor=scan.result;
  if(!cursor){set(true);return;}
  const key=String(cursor.primaryKey),body=!key.startsWith('lid:'),lid=!key.startsWith('body:');
  if(body&&bodies>=limit||lid&&lids>=limit)store.delete(cursor.primaryKey);
  else{if(body)bodies++;if(lid)lids++;}
  cursor.continue();
 };
}
// This checksum binds immutable display data to the exact side BREP from
// the same row. Failure or a future mesh revision invalidates only the mesh.
// Face ordinals are remapped and checked against native topology on placement.
const meshVersion='coil-display:2:paired-edges';
async function displaySum(sum,mesh){
 if(!mesh)return null;
 const {vertices:v,normals:n,triangles:t,types,faceGroups}=mesh;
 if(!(v instanceof Float64Array&&n instanceof Float32Array&&t instanceof Uint32Array&&
  v.length&&t.length&&v.length%3===0&&n.length===v.length&&t.length%3===0&&
  v.length+t.length<750000&&[v,n,t].every(a=>a.byteOffset===0&&a.byteLength===a.buffer.byteLength)&&
  Array.isArray(types)&&types.length>0&&types.length<4096&&Array.isArray(faceGroups)&&
  faceGroups.length>0&&faceGroups.length<=8192))return null;
 const hashes=await Promise.all([v,n,t].map(fingerprint));
 return fingerprint(JSON.stringify([meshVersion,sum,types,faceGroups,...hashes]));
}
// One optional rounded variant per side. Tie the applied radii, native
// shape and edge counts to the base solid, and validate the mesh separately.
async function roundedRecord(sum,finish,read=false){
 if(!finish)return null;
 const {key,part,verticalEdges,capEdges,mesh}=finish;
 if(typeof key!=='string'||key.length>160||typeof part!=='string'||part.length<=32||part.length>maxChars||
   ![verticalEdges,capEdges].every(n=>Number.isInteger(n)&&n>=0&&n<=4096))return null;
 const digest=await fingerprint(JSON.stringify(['coil-rounded:1',sum,key,part,verticalEdges,capEdges]));
 if(read&&finish.digest!==digest)return null;
 const meshSum=await displaySum(digest,mesh).catch(()=>null);
 return {key,part,verticalEdges,capEdges,digest,...(meshSum&&(!read||meshSum===finish.meshSum)?{mesh,meshSum}:{})};
}
export async function saveCoilSides(signature,parts,meshes,finishes){
 if(!hasCoilArchive()||!acceptable(parts))return false;
 try{
  const keys=await sideKeys(signature);
  const rows=await Promise.all(keys.map(async(key,i)=>{
   const part=parts[i],sum=await fingerprint(JSON.stringify([key,part]));
   const mesh=meshes?.[i],meshSum=await displaySum(sum,mesh).catch(()=>null);
   const finish=await roundedRecord(sum,finishes?.[i]).catch(()=>null);
   return {key,part,sum,...(meshSum?{mesh,meshSum}:{}),...(finish?{finish}:{})};
  }));
  if(await access('readwrite',(store,set)=>putRecords(store,set,rows)))return true;
  if(!rows.some(r=>r.mesh||r.finish))return false;
  // Even when quota cannot accommodate tessellations keep the native pair.
  return !!await access('readwrite',(store,set)=>putRecords(store,set,rows.map(({key,part,sum})=>({key,part,sum}))));
 }catch{return false;}
}
export async function loadCoilSides(signature,wanted=[true,true],withMeshes=false){
 if(!hasCoilArchive()||!wanted.some(Boolean))return null;
 try{
  const [keys,legacy]=await Promise.all([sideKeys(signature),pairKey(signature)]);
  const found=await access('readonly',(store,set)=>{
   const data=[null,null,null];set(data);
   [...keys,legacy].forEach((key,i)=>{
    if(i<2&&!wanted[i])return;
    const request=store.get(key);
    request.onsuccess=()=>{data[i]=request.result;};
   });
  });
  if(!found)return null;
  const parts=await Promise.all(keys.map(async(key,i)=>{
   const entry=found[i],part=entry?.part;
   if(!wanted[i]||entry?.key!==key||typeof part!=='string'||part.length<=32||part.length>maxChars)return null;
   return entry.sum===await fingerprint(JSON.stringify([key,part]))?part:null;
  }));
  // A legacy solid may recover a damaged row, but never its display.
  const trusted=parts.map(Boolean);
  const old=found[2];
  if(old?.key===legacy&&acceptable(old.parts)&&old.sum===await fingerprint(JSON.stringify([legacy,...old.parts])))
   for(let i=0;i<2;i++)if(wanted[i]&&!parts[i])parts[i]=old.parts[i];
  if(!parts.some(Boolean))return null;
  if(!withMeshes)return parts;
  const meshes=await Promise.all(parts.map(async(part,i)=>{
   const entry=found[i];
   if(!trusted[i]||!part||entry?.part!==part||!entry.meshSum||!entry.mesh||entry.key!==keys[i])return null;
   const check=await displaySum(entry.sum,entry.mesh).catch(()=>null);
   return check&&check===entry.meshSum?entry.mesh:null;
  }));
  const finishes=await Promise.all(parts.map((_,i)=>trusted[i]?
   roundedRecord(found[i].sum,found[i].finish,true).catch(()=>null):null));
  return {parts,meshes,finishes};
 }catch{return null;}
}

export async function loadCoilPair(signature){
 if(!hasCoilArchive())return null;
 try{
  const key=await pairKey(signature);
  const record=await access('readonly',(store,set)=>{
   const request=store.get(key);
   request.onsuccess=()=>set(request.result);
  });
  if(record?.key!==key||!acceptable(record.parts))return null;
  if(record.sum!==await fingerprint(JSON.stringify([key,...record.parts])))return null;
  return record.parts;
 }catch{return null;}
}
export async function saveCoilPair(signature,parts){
 if(!hasCoilArchive()||!acceptable(parts))return false;
 try{
  const key=await pairKey(signature),sum=await fingerprint(JSON.stringify([key,...parts]));
  return !!await access('readwrite',(store,set)=>putRecords(store,set,[{key,parts,sum}]));
 }catch{return false;}
}
export async function clearCoilArchive(){
 if(!hasCoilArchive())return false;
 return !!await access('readwrite',(store,set)=>{store.clear();set(true);});
}
