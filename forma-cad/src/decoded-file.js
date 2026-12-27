import {assertProjectBytes,projectByteLimit} from './project-limits.js';

const MiB=1024*1024;
// Keep just the last wire image inside the decoder worker. It contains
// no File handle, live model, viewer state, undo stack or verification.
// Only copy the buffers that must leave the worker. Keep the descriptor
// graph intact so that each chunk still points at the correct output.
function copyChunks(chunks){
 const copies=new Map();
 return chunks.map(([owner,field,array])=>{
  if(!copies.has(array))copies.set(array,array.slice());
  return [owner,field,copies.get(array)];
 });
}
export function decodedFileCache({memory=globalThis.navigator?.deviceMemory??4,
 limit=memory<4?0:(memory>=8?160:80)*MiB,lifetime=30000}={}){
 let entry,timer;
 function clear(){clearTimeout(timer);entry=null;}
 function expire(){
  clearTimeout(timer);
  timer=setTimeout(clear,lifetime);
  timer.unref?.();
 }
 function get(key,bytes,maxBytes){
  if(!entry||!key||key!==entry.key||bytes!==entry.bytes)return;
  const limit=projectByteLimit(maxBytes);
  assertProjectBytes(bytes,'ファイル',limit);
  assertProjectBytes(entry.packet.sourceBytes,'展開後の作業データ',limit);
  expire();
  try{return {...entry.packet,chunks:copyChunks(entry.packet.chunks),decodedReuse:true};}
  catch{clear();}
 }
 function remember(payload){
  const {displayKey,document,chunks,draftSource,compressed,sourceBytes}=payload;
  if(!limit||!displayKey||!chunks?.length||!draftSource?.file||!draftSource.rows||
     document?.format!=='forma-cad'||document.version!==1||document.failure)return false;
  // Count the descriptor as well as binary chunks. Bound traversal of
  // pathological metadata; typed geometry needs just one visit per buffer.
  let budget=limit,visits=250000;
  function charge(value,depth){
   if(--visits<0||depth>48)return false;
   budget-=16;
   if(typeof value==='string')budget-=value.length*2;
   if(budget<0)return false;
   if(!value||typeof value!=='object')return true;
   if(ArrayBuffer.isView(value))return (budget-=value.byteLength)>=0;
   for(const key in value)if(Object.hasOwn(value,key)){
    budget-=key.length*2+16;
    if(!charge(value[key],depth+1))return false;
   }
   return true;
  }
  clear();
  for(const [,,data] of chunks)if((budget-=data.byteLength+128)<0)return false;
  if(!charge(document,0)||!charge(draftSource.rows,0))return false;
  // Keep only the draft field digests. Recreate the Blob from the new
  // file's verified bytes and make new display hints for its current revision.
  let snapshot;
  try{snapshot=copyChunks(chunks);}catch{return false;}
  const packet={displayKey,document,chunks:snapshot,compressed,sourceBytes,
   draftSource:{hash:draftSource.hash,rows:draftSource.rows,sourceBytes}};
  entry={key:displayKey,bytes:draftSource.file.size,packet};
  expire();
  return true;
 }
 return {get,remember,clear,possible:bytes=>!!entry&&entry.bytes===bytes};
}
