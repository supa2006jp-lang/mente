import {calculationVersion} from './calculation-version.js';
import {restoreDocumentBuffers,transferDocument} from './document-transfer.js';
import {createSaveFragments} from './save-fragments.js';
import {readDisplayCheck,repairBuffers} from './display-repair-store.js';
import {encodeProjectDocument,encodeProjectParts,decodeProjectDocument,projectText} from './project-codec.js';
import {fingerprint,optionalStore} from './display-store.js';
import {createDraftEncoder,mergeDraftDocument} from './draft-changes.js';
import {describeDraftSource,encodeSeededDraft} from './draft-seed.js';
const draftEncoder=createDraftEncoder(),assemble=createSaveFragments();

export async function processDocument({action,text,document,options,parts,chunks},version){
 if(chunks)restoreDocumentBuffers(chunks);
 if(action==='encode'&&parts){
  const result=assemble(document,parts,{split:true});
  if(!result)return {needFull:true};
  const {pieces,...stats}=result;
  return {...await encodeProjectParts(pieces,options),...stats};
 }
 if(action==='checkDisplay')return readDisplayCheck(text);
 if(action==='draft'&&options?.seed)return encodeSeededDraft(document,options.seed);
 if(action==='draft'&&options?.prepared){
  const encoded=await encodeProjectDocument(document,{compress:true});
  return {...encoded,delta:true};
 }
 if(action==='draft')return draftEncoder(document,options);
 if(action==='restoreDraft')return {document:await mergeDraftDocument(options)};
 if(action==='encode')return encodeProjectDocument(document,options);
 text=await projectText(text,options);
 const decoded=await decodeProjectDocument(text,options);
 if(version&&Array.isArray(decoded.document?.features)&&decoded.document.features.some(f=>
  (f?.cadResult?.outputs||f?.outputs)?.some?.(o=>o?.brep))){
  // This is an identity for the complete file, before any display repair.
  // A changed byte, including a changed BREP or mesh, triggers verification.
  const hash=await optionalStore(()=>fingerprint(text));
  if(hash){
   decoded.displayKey='verified:'+version+':'+hash;
   if(options?.draftSource&&text.length>=512*1024&&text.length<=96*1024*1024&&!decoded.document.failure){
    const file=new Blob([text],{type:'application/json'});
    if(file.size<=128*1024*1024)decoded.draftSource={file,hash,sourceBytes:decoded.sourceBytes};
   }
  }
 }
 return decoded;
}
if(typeof self!=='undefined'&&typeof document==='undefined')self.onmessage=async({data:{id,payload}})=>{
 try{
  const result=await processDocument(payload,calculationVersion);
  if(payload.action==='decode'||payload.action==='restoreDraft'){
   const wire=transferDocument(result);
   if(result.draftSource){
    const seed=await optionalStore(()=>describeDraftSource(wire.payload,wire.payload.chunks),1000);
    if(seed)wire.payload.draftSource=seed;
    else delete wire.payload.draftSource;
   }
   self.postMessage({id,result:wire.payload},wire.transfer||[]);
   return;
  }
  self.postMessage({id,result},payload.action==='checkDisplay'?repairBuffers(result?.packed):[]);
 }
 catch(e){self.postMessage({id,error:e.message||String(e),code:e.code});}
};
