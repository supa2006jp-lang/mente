import {encodeProjectDocument as encode,decodeProjectDocument as decode} from './project-codec.js';
import {versionedWorker,jobWorker} from './job-worker.js';
import {displayStore,optionalStore} from './display-store.js';
import {measureWork} from './work-timings.js';

// Keep a large draft compression from delaying a foreground file operation.
const client=()=>jobWorker(()=>versionedWorker('document-worker.js'),{timeout:180000,idle:45000});
const drafts=client(),files=client();
const supported=()=>typeof window!=='undefined'&&typeof Worker==='function';
async function perform(worker,payload,local){
 try{return await worker.run(()=>({payload}));}
 catch(e){
  if(e.workerResponse)throw e; // Do not retry invalid or over-limit files.
  return local();
 }
}
export function decodeProjectDocument(text,options){
 const background=supported()&&typeof text==='string'&&(text.length>=131072||text.includes('"brep"')||text.includes('"forma-cad-compressed"'));
 return measureWork('ファイルの展開と読込',()=>background
  ?perform(files,{action:'decode',text,options},()=>decode(text,options)):decode(text,options));
}
export function encodeProjectDocument(document,{draft=false,...options}={}){
 return measureWork(draft?'下書きの自動保存':options.compress?'軽量保存の準備':'ファイル保存の準備',async()=>{
  if(!supported()||options.documentOnly)return encode(document,options);
  const {pendingPreview,...settings}=options;
  const preview=await pendingPreview;
  const data=preview?{...document,preview}:document;
  return perform(draft?drafts:files,{action:'encode',document:data,options:settings},()=>encode(data,settings));
 });
}
export function prepareDraft(document,options){
 const fallback=()=>encode(document,{compress:true});
 return measureWork('下書きの自動保存',()=>supported()
  ?perform(drafts,{action:'draft',document,options},fallback):fallback());
}
export async function restoreDraft(snapshot){
 if(!snapshot?.entry.patch)return snapshot?.text;
 const fallback=async()=>(await import('./draft-changes.js')).mergeDraft(snapshot);
 return supported()?perform(drafts,{action:'restoreDraft',options:snapshot},fallback):fallback();
}
export async function displayVerification(key){
 if(!key)return null;
 const read=await optionalStore(()=>displayStore.read(key));
 if(!read)return null;
 const verified=read.data?.verified===key;
 if(verified)read.reused?.();
 return {verified,remember:result=>{
  // Never elide a warning or assume a repaired mesh was already saved.
  if(!verified&&result.records?.length===0&&result.warnings?.length===0)
   return optionalStore(()=>displayStore.write(key,read.revision,{verified:key},512));
 }};
}
