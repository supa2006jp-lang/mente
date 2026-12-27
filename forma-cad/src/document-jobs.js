import {transferDocument} from './document-transfer.js';
import {createSavePlanner} from './save-fragments.js';
import {readDisplayCheck,expandRepairRecords} from './display-repair-store.js';
import {encodeProjectDocument as encode,decodeProjectDocument as decode} from './project-codec.js';
import {versionedWorker,jobWorker} from './job-worker.js';
import {displayStore,optionalStore} from './display-store.js';
import {measureWork} from './work-timings.js';

// Keep a large draft compression from delaying a foreground file operation.
const client=()=>jobWorker(()=>versionedWorker('document-worker.js'),{timeout:180000,idle:45000});
const drafts=client(),files=client(),saves=createSavePlanner();
let releaseSave;
const supported=()=>typeof window!=='undefined'&&typeof Worker==='function';
async function perform(worker,payload,local){
 try{return await worker.run(()=>transferDocument(payload));}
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
  const full=()=>perform(draft?drafts:files,{action:'encode',document:data,options:settings},()=>encode(data,settings));
  if(draft||settings.compress)return full();
  const plan=saves.prepare(data);
  if(!plan)return full();
  clearTimeout(releaseSave);
  releaseSave=setTimeout(()=>saves.clear(),45000);
  const result=await perform(files,{action:'encode',...plan.job,options:settings},()=>encode(data,settings));
  plan.commit(result);
  return result.needFull?full():result;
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
export async function displayVerification(key,features){
 if(!key)return null;
 const read=await optionalStore(()=>supported()
  ?perform(files,{action:'checkDisplay',text:key},()=>readDisplayCheck(key)):readDisplayCheck(key),3500);
 if(!read)return null;
 const {verified,packed,ticket}=read;
 const records=packed?expandRepairRecords(packed,features):[];
 if(!records)return null;
 return {verified,records,ticket,remember:result=>{
  // Repaired meshes are handled in the kernel. An empty, successful check
  // only needs a small marker. Never suppress warnings on subsequent opens.
  if(ticket&&result.records?.length===0&&result.warnings?.length===0)
   return optionalStore(()=>displayStore.write(key,ticket.revision,{verified:key},512));
 }};
}

export function restoredDisplay(result,features){
 if(!result.packed)return result;
 const records=expandRepairRecords(result.packed,features);
 if(!records)throw Error('表示の復元に失敗しました。');
 return {...result,records,packed:undefined};
}
