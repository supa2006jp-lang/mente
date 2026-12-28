// Only closed, local, unfilleted solids. No model, file name, colours,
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
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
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
  return !!await access('readwrite',(store,set)=>{
   store.put({key,parts,sum,saved:Date.now()});
   // Evict by key in the same transaction. Do not load all stored BREP text.
   const r=store.index('time').openKeyCursor(null,'prev');
   let count=0;
   r.onsuccess=()=>{
    const cursor=r.result;
    if(!cursor){set(true);return;}
    if(++count>limit)store.delete(cursor.primaryKey);
    cursor.continue();
   };
  });
 }catch{return false;}
}
export async function clearCoilArchive(){
 if(!hasCoilArchive())return false;
 return !!await access('readwrite',(store,set)=>{store.clear();set(true);});
}
