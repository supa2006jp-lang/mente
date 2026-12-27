// A wide scan reserves the matching resident shapes before processing new
// entries. Without this the first misses could evict every upcoming hit.
const entries=new Map(),recent=new Set();
let serial=0,bytes=0,clock=0;
// A few repeated local edits buy time against a stream of one-off bodies.
// Decay on subsequent edits, never on scans of the entire assembly.
function touch(entry){
 const now=++clock;
 const decay=Math.floor((now-(entry.last??now))/32);
 entry.uses=Math.min(6,1+Math.max(0,(entry.uses||0)-decay));
 entry.last=now;
 recent.delete(entry);recent.add(entry);
 if(recent.size<=8)return;
 const rank=e=>e.last+(e.uses-1)*24;
 let victim;
 for(const e of recent)if(!victim||rank(e)<rank(victim))victim=e;
 recent.delete(victim);
}
const memory=globalThis.navigator?.deviceMemory??4;
const maxEntries=memory<=2?32:memory>=8?96:48;
const maxBytes=(memory<=2?12:memory>=8?36:24)*1024*1024;
export const bodyCacheStats={hits:0,misses:0};
const projectionKeys=new WeakMap(),projectionSources=new WeakMap();
export const bodyProjectionSource=shape=>projectionSources.get(shape);
export const bodyProjectionKey=shape=>projectionKeys.get(shape);
export function bodyScan(features){
 if(features.length<10&&!features.some(f=>(f.cadResult||f).outputs?.length>=10))return null;
 const reserved=new Set([...recent].filter(e=>e.uses>1));
 if(entries.size)for(const f of features){
  for(const o of (f.cadResult||f).outputs||[]){
   if(!o.brep)continue;
   const entry=entries.get('brep:'+o.brep);
   if(entry)reserved.add(entry);
  }
 }
 return reserved;
}
function admit(key,entry,reserved){
 const size=key.length*2;
 if(size>maxBytes)return false;
 // Plan the eviction before changing anything. A one-off, unusually large
 // part cannot displace a protected working set on an unsuccessful insertion.
 const victims=[];
 let free=maxBytes-bytes;
 if(entries.size>=maxEntries||free<size){
  for(const [k,v] of entries){
   if(reserved?reserved.has(v):recent.has(v))continue;
   victims.push(k);free+=k.length*2;
   if(free>=size)break;
  }
  if(!reserved&&(!victims.length||free<size))for(const [k,v] of entries){
   if(!recent.has(v))continue;
   victims.push(k);free+=k.length*2;
   if(free>=size)break;
  }
  if(!victims.length||free<size)return false;
 }
 for(const k of victims){
  const old=entries.get(k);entries.delete(k);recent.delete(old);
  bytes-=k.length*2;old.shape.delete();
 }
 entries.set(key,entry);bytes+=size;
 return true;
}
export function cachedBody(key,build,reserved=null){
 let entry=entries.get(key),retained=true;
 if(entry){
  bodyCacheStats.hits++;entries.delete(key);entries.set(key,entry);
 }else{
  bodyCacheStats.misses++;
  entry={shape:build(),token:++serial};
  retained=admit(key,entry,reserved);
 }
 if(retained&&!reserved)touch(entry);
 const result={shape:retained?entry.shape.clone():entry.shape,token:entry.token};
 projectionKeys.set(result.shape,key.length<=65536?key:entry.token);
 if(key.startsWith('brep:'))projectionSources.set(result.shape,key.slice(5));
 return result;
}
export function rememberBody(brep,shape){const result=cachedBody('brep:'+brep,()=>shape.clone());result.shape.delete();return result.token;}
export function clearBodyCache(){for(const entry of entries.values())entry.shape.delete();entries.clear();recent.clear();bytes=clock=0;bodyCacheStats.hits=bodyCacheStats.misses=0;}
