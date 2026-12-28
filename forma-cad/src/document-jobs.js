import {runIdleSteps} from './idle-compression.js';
import {transferDocument,transferSteps,restoreLoadedBuffers} from './document-transfer.js';
import {bindDisplayInputs,takeDisplayInput} from './display-input.js';
import {liveCadOutputs} from './project-display-data.js';
import {displayMemory} from './display-memory.js';
import {createSavePlanner} from './save-fragments.js';
import {readDisplayCheck,queueRepairRecords} from './display-repair-store.js';
import {encodeProjectDocument as encode,decodeProjectDocument as decode,projectText} from './project-codec.js';
import {versionedWorker,jobWorker} from './job-worker.js';
import {displayStore,optionalStore} from './display-store.js';
import {measureWork} from './work-timings.js';

// Keep a large draft compression from delaying a foreground file operation.
const client=()=>jobWorker(()=>versionedWorker('document-worker.js'),{timeout:180000,idle:45000});
const drafts=client(),files=client(),saves=createSavePlanner({roundTrip:true});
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
 const background=supported()&&(typeof Blob!=='undefined'&&text instanceof Blob||
  typeof text==='string'&&(text.length>=131072||text.includes('"brep"')||text.includes('"forma-cad-compressed"')));
 const local=async()=>decode(await projectText(text,options),options);
 return measureWork('ファイルの展開と読込',async()=>{
  const result=await (background?perform(files,{action:'decode',text,options},local):local());
  if(result.chunks){
   await restoreLoadedBuffers(result.chunks);
   delete result.chunks;
   bindDisplayInputs(result.displayInputs);
   delete result.displayInputs;
  }
  return result;
 });
}
function expireSave(){
 clearTimeout(releaseSave);
 releaseSave=setTimeout(()=>saves.clear(),45000);
}

// A speculative compression uses the same versioned fragments as a real
// save. Never fall back to running it synchronously on the UI thread.
export async function prepareLightweightArchive(document,preview,signal){
 if(!supported()||typeof CompressionStream!=='function')return false;
 const data=preview?{...document,preview}:document;
 const plan=await runIdleSteps(saves.prepareSteps(data),signal);
 if(!plan)return false;
 const packet=await runIdleSteps(transferSteps({action:'encode',...plan.job,
  options:{compress:true,download:true,allowBlobOnly:true}}),signal);
 signal.throwIfAborted();
 try{
  const result=await files.run(()=>packet,{signal});
  plan.commit(result);
  expireSave();
  return !!(result.compressed&&result.savedToken&&result.blob);
 }catch{
  // An aborted worker may have discarded its old base. Its next request
  // must either contain all data or go through the full-document retry.
  plan.commit(null);
  return false;
 }
}
export function encodeProjectDocument(document,{draft=false,...options}={}){
 return measureWork(draft?'下書きの自動保存':options.compress?'軽量保存の準備':'ファイル保存の準備',async()=>{
  if(!supported()||options.documentOnly)return encode(document,options);
  const {pendingPreview,...settings}=options;
  const preview=await pendingPreview;
  const data=preview?{...document,preview}:document;
  const full=()=>perform(draft?drafts:files,{action:'encode',document:data,options:settings},()=>encode(data,settings));
  if(draft)return full();
  const plan=saves.prepare(data);
  if(!plan)return full();
  expireSave();
  const result=await perform(files,{action:'encode',...plan.job,options:settings},()=>encode(data,settings));
  plan.commit(result);
  return result.needFull?full():result;
 });
}
export function prepareDraft(document,options){
 const fallback=()=>options?.seed||options?.prepared?{needFull:true}:encode(document,{compress:true});
 return measureWork('下書きの自動保存',()=>supported()
  ?perform(drafts,{action:'draft',document,options},fallback):fallback());
}
export async function restoreDraft(snapshot){
 if(!snapshot?.entry.patch&&!snapshot?.entry.seeded)return snapshot?.text;
 const fallback=async()=>({document:await (await import('./draft-changes.js')).mergeDraftDocument(snapshot)});
 const result=await (supported()?perform(drafts,{action:'restoreDraft',options:snapshot},fallback):fallback());
 // During an upgrade an older worker may still answer in the text format.
 if(typeof result==='string')return result;
 if(result.chunks)await restoreLoadedBuffers(result.chunks);
 return result.document;
}
async function receiveRepairRecords(packed,features,fromStream){
 const chunks=[],records=queueRepairRecords(packed,features,chunks,fromStream);
 if(!records)return;
 // The UI owns this transferred packet, independently of the stored copy.
 packed.meshes=[];
 await restoreLoadedBuffers(chunks);
 return records;
}
// If the same geometry is still resident, show the verified version from
// the start. Preserve the unmodified source for the independent kernel check.
async function residentDisplay(features,ticket){
 const available=displayMemory.parts();
 if(!available.size)return;
 const outputs=liveCadOutputs(features),slots=[],meshes=[],checks=new Map();
 for(const {featureIndex:f,outputIndex:o,output} of outputs){
  const ref=takeDisplayInput(output,ticket,{peek:true});
  const check=ref&&available.get(ref.key);
  const prior=check&&displayMemory.get(check);
  if(!prior)continue;
  slots.push([f,o,meshes.length]);meshes.push(prior);checks.set(output.id,check);
 }
 if(!slots.length)return;
 const records=await receiveRepairRecords({checked:outputs.length,slots,meshes},features);
 if(records)return {records,checks};
}
export async function displayVerification(key,features,progressive=false){
 if(!key)return null;
 const fetchCheck=available=>optionalStore(()=>supported()
  ?perform(files,{action:'checkDisplay',text:key,available},()=>readDisplayCheck(key)):readDisplayCheck(key),3500);
 let read=await fetchCheck(displayMemory.keys());
 if(!displayMemory.restore(read))read=await fetchCheck([]);
 displayMemory.remember(read?.packed);
 if(!read)return null;
 const {verified,packed,ticket}=read;
 const records=packed?await receiveRepairRecords(packed,features):[];
 if(!records)return null;
 const resident=ticket&&progressive?await residentDisplay(features,ticket):null;
 return {verified,records,ticket,resident,residentParts:read.residentParts||0,remember:result=>{
  // Repaired meshes are handled in the kernel. An empty, successful check
  // only needs a small marker. Never suppress warnings on subsequent opens.
  if(ticket&&!result.partCheck&&result.records?.length===0&&result.warnings?.length===0)
   return optionalStore(()=>displayStore.write(key,ticket.revision,{verified:key},512));
 }};
}

export async function restoredDisplay(result,features,fromStream){
 if(!result.packed)return result;
 const records=await receiveRepairRecords(result.packed,features,fromStream);
 if(!records)throw Error('表示の復元に失敗しました。');
 return {...result,records,packed:undefined};
}
