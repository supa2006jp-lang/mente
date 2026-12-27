import {separateMeshBuffers} from './document-history.js';
import {fingerprint} from './display-store.js';
import {decodeProjectDocument,encodeProjectDocument,readBytes} from './project-codec.js';
import {PROJECT_MAX_BYTES} from './project-limits.js';

const fields=['vertices','triangles','normals'];
const outputs=f=>f?.cadResult?.outputs??f?.outputs;
const cap=128*1024*1024;
const digest=async blob=>fingerprint(await blob.arrayBuffer());

// Record exact payload hashes while the decoder already owns the typed
// packets. Keep the file's bytes, not a File handle to a mutable disk path.
// Nothing is persisted until an edit. All of this is an optional shortcut.
export async function describeDraftSource(decoded,chunks){
 const seed=decoded.draftSource;
 if(!seed||!chunks)return;
 const plans=new Map(),rows=[];
 for(const [i,f] of decoded.document.features.entries()){
  for(const [j,o] of (outputs(f)||[]).entries()){
   if(!o?.brep||typeof o.brep!=='string')continue;
   const row={i,j,id:o.id};
   plans.set(o,row);rows.push(row);
  }
 }
 if(!rows.length||rows.length>2048)return;
 for(let start=0;start<chunks.length;start+=12){
  await Promise.all(chunks.slice(start,start+12).map(async([o,k,data])=>{
   const row=plans.get(o);
   if(row&&fields.includes(k))row[k]=[data.length,await fingerprint(data)];
  }));
 }
 return {...seed,rows};
}
export function draftSource(seed,features){
 if(!seed?.rows?.length)return;
 const index=new Map();
 for(const row of seed.rows){
  const o=outputs(features[row.i])?.[row.j];
  if(o?.id!==row.id||!o?.brep)return;
  index.set(row.id,{...row,brep:o.brep});
 }
 return {index,file:seed.file,hash:seed.hash,sourceBytes:seed.sourceBytes};
}

// Store only references to unchanged file fields. Repaired and newly edited
// coordinates are stored losslessly in a separate bounded binary stream.
// No dependence on the file, online service or the optional display cache.
export async function planSeededDraft(source,index,token){
 if(!source||!index||typeof CompressionStream!=='function')return;
 const features=[],refs=[],pieces=[];
 // Reuse the decoder's size bound, not another main-thread JSON encoding
 // of potentially tens of MB of BREP. Count each referenced string once.
 const referenced=new Set();
 let offset=0,budget=source.sourceBytes||0;
 for(const [i,f] of index.document.features.entries()){
  const list=outputs(f);
  if(!list){features.push(f);continue;}
  const copies=list.map(o=>({...o}));
  features.push(f.cadResult?{...f,cadResult:{...f.cadResult,outputs:copies}}:{...f,outputs:copies});
  for(const [j,o] of copies.entries()){
   const old=source.index.get(o.id);
   const take=[];
   if(old&&old.brep===o.brep&&!referenced.has(old)){
    if(!source.sourceBytes)budget+=old.brep.length*6+2;
    take.push('brep');delete o.brep;referenced.add(old);
   }
   for(const k of fields){
    const v=o[k];
    if(!ArrayBuffer.isView(v))continue;
    const integers=v instanceof Uint32Array;
    if(!(integers||v instanceof Float64Array)||integers!==(k==='triangles'))return;
    // CAD validation caps each output at one million vertices.
    budget+=v.length*(integers?7:26)+2;
    if(budget>PROJECT_MAX_BYTES)return;
    if(old?.[k]?.[0]===v.length&&await fingerprint(v)===old[k][1])take.push(k);
    else{
     refs.push([i,j,k,offset,v.length]);
     pieces.push(v);offset+=v.byteLength;
    }
    delete o[k];
   }
   if(take.length)refs.push([i,j,'source',old.i,old.j,take]);
  }
 }
 if(!referenced.size||budget>PROJECT_MAX_BYTES||offset>cap)return;
 // Any typed fields nested in unsupported records are handled by full save.
 if(separateMeshBuffers(features).buffers.some(([,key,v])=>ArrayBuffer.isView(v)))return;
 const template={...index.document,features};
 return {template,seed:{file:source.file,hash:source.hash,delta:new Blob(pieces),raw:offset,token,refs,budget}};
}
export async function encodeSeededDraft(template,seed){
 const {file,hash,delta,raw,token,refs,budget}=seed;
 const compressed=raw?await new Response(delta.stream().pipeThrough(new CompressionStream('gzip'))).blob():delta;
 const body={...template,draftSource:{version:1,token,hash,raw,refs,check:await digest(compressed)}};
 const encoded=await encodeProjectDocument(body,{compress:true});
 if(encoded.originalBytes+budget>PROJECT_MAX_BYTES||file.size+compressed.size+encoded.bytes>PROJECT_MAX_BYTES)
  return {needFull:true};
 return {...encoded,seed:{file,compressed},bytes:file.size+compressed.size+encoded.bytes,
  originalBytes:encoded.originalBytes+budget};
}
export async function unpackSeededDraft(base,seed,entry){
 const fail=()=>{throw Error('下書きの元データまたは形状の記録を確認できません。');};
 const {draftSource:plan,...document}=base;
 const {file,compressed}=seed||{};
 if(plan?.version!==1||!entry.base||plan.token!==entry.base||!(file instanceof Blob)||!(compressed instanceof Blob)||
    file.size>cap||compressed.size>PROJECT_MAX_BYTES||!Number.isSafeInteger(plan.raw)||plan.raw<0||plan.raw>cap||
    !Array.isArray(plan.refs)||plan.hash!==await digest(file)||plan.check!==await digest(compressed))fail();
 const {document:source}=await decodeProjectDocument(await file.text());
 const bytes=plan.raw?await readBytes(compressed.stream().pipeThrough(new DecompressionStream('gzip')),plan.raw):new Uint8Array();
 if(bytes.length!==plan.raw)fail();
 let cursor=0;
 for(const [i,j,k,a,b,keys] of plan.refs){
  const target=outputs(document.features[i])?.[j];
  if(!Number.isSafeInteger(i)||!Number.isSafeInteger(j)||!target||!Number.isSafeInteger(a)||!Number.isSafeInteger(b))fail();
  if(k==='source'){
   const o=outputs(source.features[a])?.[b];
   if(!o||o.id!==target.id||!Array.isArray(keys))fail();
   for(const name of keys){
    if(![...fields,'brep'].includes(name)||Object.hasOwn(target,name)||!Object.hasOwn(o,name))fail();
    target[name]=o[name];
   }
  }else{
   if(!fields.includes(k)||Object.hasOwn(target,k)||a!==cursor||b<=0)fail();
   const Type=k==='triangles'?Uint32Array:Float64Array;
   cursor+=b*Type.BYTES_PER_ELEMENT;
   if(cursor>bytes.length)fail();
   // A double field may follow an odd number of 32-bit indices.
   const values=a%Type.BYTES_PER_ELEMENT?new Type(bytes.slice(a,cursor).buffer):new Type(bytes.buffer,a,b);
   const array=new Array(b);
   for(let n=0;n<b;n++)array[n]=values[n];
   target[k]=array;
  }
 }
 if(cursor!==bytes.length)fail();
 return document;
}
