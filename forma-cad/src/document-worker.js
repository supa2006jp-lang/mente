import {decodedFileCache} from './decoded-file.js';
import {calculationVersion} from './calculation-version.js';
import {omitResidentMeshes} from './display-memory.js';
import {restoreDocumentBuffers,transferDocument} from './document-transfer.js';
import {createSaveFragments,projectJsonPieces} from './save-fragments.js';
import {readDisplayCheck,repairBuffers,prepareDisplayInputs} from './display-repair-store.js';
import {encodeWorkerProject,encodeProjectDocument,encodeProjectParts,decodeProjectDocument,projectText,compactProjectData,hasCompactHeader,decodePackedProject} from './project-codec.js';
import {projectByteLimit,assertProjectBytes} from './project-limits.js';
import {displayStore,fingerprint,optionalStore} from './display-store.js';
import {createDraftEncoder,mergeDraftDocument} from './draft-changes.js';
import {describeDraftSource,encodeSeededDraft} from './draft-seed.js';
const draftEncoder=createDraftEncoder(),assemble=createSaveFragments();

// A speculative read belongs to one exact file and one cache generation.
// Do not transfer a packet until the editor has validated and chosen it.
export function displayPrefetch(store=displayStore,read=readDisplayCheck){
 let last,timer;
 function start(key){
  const entry={key,result:optionalStore(()=>read(key,store),3500)};
  last=entry;
  entry.hints=entry.result.then(r=>r?.ticket?optionalStore(()=>store.partHints(r.ticket.revision)):null);
  clearTimeout(timer);
  timer=setTimeout(()=>{last=null;},15000);
  timer.unref?.();
  return entry;
 }
 async function take(key){
  const entry=last;
  clearTimeout(timer);last=null;
  if(entry?.key===key){
   const result=await entry.result;
   const revision=result?.ticket?.revision??result?.revision;
   const inputKeys=entry.inputKeys&&await optionalStore(()=>entry.inputKeys,200);
   if(revision!=null&&revision===await optionalStore(()=>store.revision())){
    return inputKeys&&result.ticket?{...result,ticket:{...result.ticket,inputKeys}}:result;
   }
  }
  return read(key,store);
 }
 return {start,take};
}
const prefetch=displayPrefetch(),files=decodedFileCache();

// Use one exact UTF-8 snapshot for the lookup and draft. Keep the previous
// decoder's BOM and invalid-byte behaviour and avoid pinning very large files.
async function openingSource(input,options){
 if(typeof Blob!=='undefined'&&input instanceof Blob&&input.size>=512*1024&&
    (options?.draftSource&&input.size<=96*1024*1024||await hasCompactHeader(input))){
  assertProjectBytes(input.size,'ファイル',projectByteLimit(options.maxBytes));
  const data=new Uint8Array(await input.arrayBuffer());
  try{
   const bytes=data[0]===239&&data[1]===187&&data[2]===191?data.subarray(3):data;
   const archive=compactProjectData(bytes);
   if(archive)return {archive,bytes};
   const text=new TextDecoder('utf-8',{fatal:true}).decode(data);
   return {text,bytes:options?.draftSource?bytes:undefined};
  }catch{return {text:new TextDecoder().decode(data)};}
 }
 return {text:await projectText(input,options)};
}

export async function processDocument({action,text,document,options,parts,chunks},version,lookup){
 if(action==='encode'&&options?.compress&&!options.documentOnly&&!options.pendingPreview){
  if(!parts)return encodeWorkerProject(document,options,chunks);
  const plan=assemble(document,parts,{stream:true,chunks});
  return plan?plan.encode(options,pieces=>encodeWorkerProject(document,options,chunks,pieces)):{needFull:true};
 }
 // Ordinary saves can read the exact same wire numbers as gzip. Avoid a
 // second, project-sized set of boxed arrays in the worker.
 if(action==='encode'&&!options?.compress&&!options?.documentOnly&&!options?.pendingPreview&&chunks?.length&&!parts){
  return encodeProjectParts([...projectJsonPieces(document,chunks)],options);
 }
 if(action==='encode'&&parts){
  const result=assemble(document,parts,{split:true,chunks});
  if(!result)return {needFull:true};
  const {pieces,...stats}=result;
  return {...await encodeProjectParts(pieces,options),...stats};
 }
 if(chunks)restoreDocumentBuffers(chunks);
 if(action==='checkDisplay')return lookup?lookup.take(text):readDisplayCheck(text);
 if(action==='draft'&&options?.seed)return encodeSeededDraft(document,options.seed);
 if(action==='draft'&&options?.prepared){
  const encoded=await encodeProjectDocument(document,{compress:true});
  return {...encoded,delta:true};
 }
 if(action==='draft')return draftEncoder(document,options);
 if(action==='restoreDraft')return {document:await mergeDraftDocument(options)};
 if(action==='encode')return encodeProjectDocument(document,options);
 const source=await openingSource(text,options);
 text=source.text;
 // Start the exact file digest before JSON parsing / gzip expansion. The
 // calculation and the store lookup overlap decoding and packet preparation.
 const sourceLength=source.bytes?.byteLength??text?.length;
 const identity=version&&sourceLength<=projectByteLimit(options?.maxBytes)&&
  (source.archive||typeof text==='string'&&(text.includes('"brep"')||text.includes('"forma-cad-compressed"')))
  ?optionalStore(()=>fingerprint(source.bytes||text),3000).then(hash=>{
   if(hash&&options?.draftSource)lookup?.start('verified:'+version+':'+hash,!!source.bytes);
   return hash;
  }):null;
 // Only a well-formed, complete UTF-8 snapshot from a real file is
 // eligible. Filename, modification time and file size alone prove nothing.
 if(source.bytes&&identity&&lookup?.files?.possible(source.bytes.byteLength)){
  const hash=await identity;
  const hit=hash&&lookup.files.get('verified:'+version+':'+hash,source.bytes.byteLength,options.maxBytes);
  if(hit){
   hit.draftSource={...hit.draftSource,file:new Blob([source.bytes],{type:'application/json'})};
   return hit;
  }
 }
 const decoded=source.archive?await decodePackedProject(source.archive,options):await decodeProjectDocument(text,options);
 if(version&&Array.isArray(decoded.document?.features)&&decoded.document.features.some(f=>
  (f?.cadResult?.outputs||f?.outputs)?.some?.(o=>o?.brep))){
  // This is an identity for the complete file, before any display repair.
  // A changed byte, including a changed BREP or mesh, triggers verification.
  const hash=await (identity||optionalStore(()=>fingerprint(text)));
  if(hash){
   decoded.displayKey='verified:'+version+':'+hash;
   if(options?.draftSource&&sourceLength>=512*1024&&sourceLength<=96*1024*1024&&!decoded.document.failure){
    const file=new Blob([source.bytes||text],{type:'application/json'});
    if(file.size<=128*1024*1024)decoded.draftSource={file,hash,sourceBytes:decoded.sourceBytes};
   }
  }
 }
 return decoded;
}
if(typeof self!=='undefined'&&typeof document==='undefined')self.onmessage=async({data:{id,payload}})=>{
 try{
  let opening,cacheable=false;
  const result=await processDocument(payload,calculationVersion,{
   start:(key,validBytes)=>{opening=prefetch.start(key);cacheable=validBytes;},take:prefetch.take,files
  });
  if(payload.action==='decode'||payload.action==='restoreDraft'){
   const wire=result.decodedReuse?{payload:result,
    transfer:[...new Set(result.chunks.map(([,,a])=>a.buffer))]}:transferDocument(result);
   const draft=result.decodedReuse?Promise.resolve(result.draftSource):result.draftSource&&optionalStore(()=>describeDraftSource(wire.payload,wire.payload.chunks),1000);
   // Draft field digests must finish before transfer anyway. Give the
   // concurrent part lookup that time before starting its extra deadline.
   const seed=await draft;
   let prepareKeys;
   if(opening&&wire.payload.chunks&&opening.key===result.displayKey){
    // Never hold the first view for an IndexedDB miss or a slow disk.
    const hints=await optionalStore(()=>opening.hints,30);
    if(hints?.size){
     const check=await opening.result;
     const refs=await optionalStore(()=>prepareDisplayInputs(wire.payload,check?.ticket,hints,seed),900);
     if(refs?.rows.length){
      wire.payload.displayInputs=refs.rows;
      prepareKeys=refs.inputKeys;
     }
    }
   }
   if(draft){
    if(seed)wire.payload.draftSource=seed;
    else delete wire.payload.draftSource;
   }
   if(!result.decodedReuse&&cacheable&&payload.action==='decode')files.remember(wire.payload);
   self.postMessage({id,result:wire.payload},wire.transfer||[]);
   if(prepareKeys)opening.inputKeys=prepareKeys();
   return;
  }
  if(result?.savedToken&&payload.parts?.buffers?.length){
   // The editor can compare these exact immutable coordinates on the next
   // save. Move ownership back without a structured clone of the numbers.
   const snapshotBuffers=payload.parts.buffers;
   self.postMessage({id,result:{...result,snapshotBuffers}},snapshotBuffers.map(b=>b.buffer));
   return;
  }
  const reply=payload.action==='checkDisplay'?omitResidentMeshes(result,payload.available):result;
  self.postMessage({id,result:reply},payload.action==='checkDisplay'?repairBuffers(reply?.packed):[]);
 }
 catch(e){self.postMessage({id,error:e.message||String(e),code:e.code});}
};
