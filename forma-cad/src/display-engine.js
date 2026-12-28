import {fingerprint,optionalStore} from './display-store.js';
// Only a dedicated verification worker can be shared between files. The
// decoder, the receipt inbox and the active shape queue are per request.
export const displayEngineIdleMs=20000;
export function canKeepDisplayEngine(packet,device=globalThis.navigator,hidden=globalThis.document?.hidden){
 return !!packet&&!packet.warnings?.length&&!packet.fallbacks&&!hidden&&
  (device?.deviceMemory??4)>=4&&(device?.hardwareConcurrency??2)>=4&&
  (packet.engineBytes||0)<=(device?.deviceMemory>=16?768:device?.deviceMemory>=8?384:128)*1024*1024;
}
export function cancelDisplayVerification(client){
 // An in-flight native call must be terminated, even during the brief
 // interval before the first progress message. Idle workers keep their timer.
 if(client.active!==null||client.pending.size)client.reset();
}

// File size is only a scheduling hint. The decoded file and its verified
// receipts still determine whether we actually run the geometry checks.
function eligible(file,device,hidden){
 return !hidden&&file?.size>=4*1024*1024&&!device?.connection?.saveData&&
  (device?.hardwareConcurrency||1)>=4&&(device?.deviceMemory??4)>=4;
}
export function prewarmDisplayEngine(client,file,device=globalThis.navigator,hidden=globalThis.document?.hidden){
 return eligible(file,device,hidden)&&client.primeDisplayEngine();
}

// An inexpensive hint for scheduling only. An edit between these samples
// can at most delay startup until the *full* file and BREP checks miss.
// No path, filename, modification date or file contents are kept.
async function sample(file){
 const n=1024,size=file.size;
 const data=new Uint8Array(n*3+8);
 new DataView(data.buffer).setFloat64(n*3,size);
 await Promise.all([0,Math.floor(size/2),size-n].map(async(offset,i)=>{
  data.set(new Uint8Array(await file.slice(offset,offset+n).arrayBuffer()),n*i);
 }));
 return fingerprint(data);
}
const storageKey='forma.display.openings.v1';
export function displayOpeningHints(storage=()=>globalThis.localStorage,now=Date.now){
 const pending=new WeakMap();
 function entries(){
  try{
   const text=storage()?.getItem(storageKey);
   if(text&&text.length<=4096)return JSON.parse(text).filter(([id,expires])=>
    typeof id==='string'&&id.length===64&&Number.isFinite(expires)&&expires>now()).slice(0,24);
  }catch{/* Storage unavailable. */}
  return [];
 }
 function key(file){
  if(!pending.has(file))pending.set(file,optionalStore(()=>sample(file),150));
  return pending.get(file);
 }
 return {
  async prime(client,file,current,device=globalThis.navigator){
   if(!eligible(file,device,globalThis.document?.hidden)||client.worker)return false;
   const prior=entries();
   if(prior.length){
    const id=await key(file);
    if(id&&prior.some(row=>row[0]===id))return false;
   }
   return current()&&prewarmDisplayEngine(client,file,device);
  },
  async remember(file){
   if(!(file?.size>=4*1024*1024)||!file.slice)return;
   const id=await key(file);
   if(!id)return;
   const list=entries().filter(row=>row[0]!==id).slice(0,23);
   list.unshift([id,now()+7*24*3600*1000]);
   try{storage()?.setItem(storageKey,JSON.stringify(list));}catch{/* Optional. */}
  }
 };
}
