import {ownedProjectCopy} from './document-history.js';
import {createProjectLibraryStore} from './project-library-store.js';
import {encodeProjectDocument,prepareDraft,restoreDraft} from './document-jobs.js';
import {captureDraft,plainDraft,snapshotChanges} from './draft-index.js';
import {draftSource,planSeededDraft} from './draft-seed.js';
import {PROJECT_MAX_BYTES} from './project-limits.js';

export function installProjectDrafts({anchor,getSnapshot,restore,notify,inOtherTab=()=>false}){
 const store=createProjectLibraryStore({databaseName:'forma-cad-project-drafts-v1',drafts:true});
 let base=null,source=null;
 const button=document.createElement('button');
 button.id='project-draft-open';button.type='button';button.textContent='前回の作業を復元';button.hidden=true;
 const indicator=document.createElement('small');
 indicator.id='project-draft-status';indicator.hidden=true;
 anchor.after(indicator,button);
 const dialog=document.createElement('dialog');
 dialog.id='project-draft-dialog';
 dialog.style.cssText='width:min(510px,90vw);max-height:80vh;overflow:auto';
 dialog.innerHTML='<h3>前回の作業を復元</h3><p>このブラウザーに自動保存した下書きです。</p><p data-status role="status"></p><div data-list></div><button type="button" data-close>閉じる</button>';
 document.body.append(dialog);
 const list=dialog.querySelector('[data-list]'),status=dialog.querySelector('[data-status]');
 let id=crypto.randomUUID(),replaceId=null,latest=null,last=null,timer=null,queue=Promise.resolve(),restoring=null;

 async function refresh(){
  const rows=(await store.list()).filter(row=>row.id!==id&&row.id!==replaceId&&!inOtherTab(row.id)).sort((a,b)=>b.savedAt-a.savedAt);
  button.hidden=!rows.length;
  list.replaceChildren();
  for(const entry of rows){
   const item=document.createElement('article');
   const title=document.createElement('p');
   title.textContent=entry.name+' ／ '+entry.featureCount+'工程 ／ '+new Date(entry.savedAt).toLocaleString('ja-JP');
   const load=document.createElement('button'),remove=document.createElement('button');
   load.type=remove.type='button';load.textContent='この作業を復元';remove.textContent='破棄';
   load.onclick=async()=>{
    if(restoring)return;
    restoring=entry.id;load.disabled=remove.disabled=true;
    try{
     const snapshot=await store.readDraft(entry.id);
     const text=await restoreDraft(snapshot);
     if(!text)throw Error('下書きが見つかりません');
     await restore(snapshot.entry,text,()=>dialog.open);
     if(replaceId===snapshot.entry.id)rememberRestored(snapshot.entry);
     dialog.close();notify('下書きから作業を復元しました');
    }catch(error){status.textContent=error.message;}
    finally{restoring=null;load.disabled=remove.disabled=false;}
   };
   remove.onclick=async()=>{
    if(restoring||!window.confirm('この下書きを破棄しますか？'))return;
    try{await store.remove(entry.id);await refresh();}catch(error){status.textContent=error.message;}
   };
   item.append(title,load,remove);list.append(item);
  }
  if(!rows.length)list.textContent='復元できる下書きはありません。';
 }

 function enqueue(work){queue=queue.catch(()=>{}).then(work);return queue;}
 function flush(){
  clearTimeout(timer);timer=null;
  if(!latest)return;
  let index;
  try{index=captureDraft(latest.document,base?.id===latest.id?base.index:null);}catch{/* Normal owned copy below. */}
  const generation=last,snapshot={...latest,source,index,document:index?.document||ownedProjectCopy(latest.document)};
  latest=null;
  enqueue(async()=>{
   const {document,name,compressed,id:entryId,index}=snapshot;
   const token=crypto.randomUUID(),prior=base?.id===entryId?base:null;
   let encoded,plain;
   const full=()=>plain??=index?plainDraft(document):document;
   try{
    const changes=snapshotChanges(prior,index);
    if(changes){
     const part=await prepareDraft(changes,{prepared:true,token});
     if(part.delta&&part.originalBytes+prior.expanded<PROJECT_MAX_BYTES&&part.bytes<prior.bytes*.8)encoded=part;
    }
    if(!encoded&&snapshot.source&&index){
     const plan=await planSeededDraft(snapshot.source,index,token);
     if(plan){
      const result=await prepareDraft(plan.template,{seed:plan.seed,token});
      if(result.seed)encoded=result;
     }
    }
   }catch{/* Source or comparison unavailable. Always retain a complete recovery path. */}
   if(!encoded)encoded=await prepareDraft(full(),{base:prior?.token,count:prior?.count,receipt:prior?.receipt,token});
   const entry={id:entryId,name,compressed,savedAt:snapshot.savedAt,featureCount:document.features.length};
   let written=false;
   if(encoded.delta&&prior){
    written=await store.writeChanges({...entry,base:prior.token,seeded:prior.seeded,patch:token,bytes:prior.bytes+encoded.bytes},encoded.text);
    if(written&&id===entryId)base={...prior,count:prior.count+1};
   }
   if(!written){
    if(encoded.delta)encoded=await encodeProjectDocument(full(),{compress:true,draft:true});
    const save=()=>store.write({...entry,base:token,seeded:!!encoded.seed,bytes:encoded.bytes},encoded.text,{replaceId:snapshot.replaceId,seed:encoded.seed});
    try{await save();}catch(error){
     if(!encoded.seed)throw error;
     encoded=await encodeProjectDocument(full(),{compress:true,draft:true});await save();
    }
    if(id===entryId)base={id:entryId,token,count:0,bytes:encoded.bytes,expanded:encoded.originalBytes,
     receipt:encoded.receipt,seeded:!!encoded.seed,index};
   }
   if(last===generation){
    indicator.dataset.saveRevision=token;
    indicator.dataset.saveMode=written?'changes':'full';
    indicator.dataset.writtenBytes=String(encoded.bytes);
    indicator.dataset.sourceReuse=String(!!base?.seeded);
    indicator.hidden=false;
    indicator.textContent='下書き保存済み';
    indicator.title=new Date(snapshot.savedAt).toLocaleString('ja-JP');
   }
   const older=(await store.list()).sort((a,b)=>b.savedAt-a.savedAt).slice(5);
   // A previous save may finish while the oldest draft is being opened.
   for(const row of older)if(row.id!==replaceId&&row.id!==restoring&&row.id!==id&&!inOtherTab(row.id))await store.remove(row.id);
  }).catch(error=>{
   status.textContent='下書きを保存できません：'+error.message;
   if(last===generation){last=null;indicator.hidden=false;indicator.textContent='下書き保存失敗';indicator.title=error.message;}
  });
 }
 function observe(){
  const next=getSnapshot();
  if(!next){
   clearTimeout(timer);timer=null;latest=null;last=null;
   indicator.hidden=true;
   return;
  }
  const key=JSON.stringify([next.document.drawing,next.document.measurements,next.document.printProfile,next.document.recoveryRevision,next.name]);
  if(last?.id===id&&last.features===next.document.features&&last.values===next.document.namedDimensions&&last.sculpt===next.document.sculptDraft&&last.workspace===next.document.chatWorkspace&&last.key===key)return;
  latest={...next,id,replaceId,savedAt:Date.now()};
  last={id,features:next.document.features,values:next.document.namedDimensions,sculpt:next.document.sculptDraft,workspace:next.document.chatWorkspace,key};
  indicator.hidden=false;
  indicator.textContent='下書き保存中…';
  indicator.removeAttribute('title');
  clearTimeout(timer);
  timer=setTimeout(flush,700);
 }
 // The successful restore is already persisted. Keep that row until a
 // real edit atomically replaces it or an explicit file save removes it.
 // Capture only the ordinary observation key, never another geometry copy.
 function rememberRestored(entry){
  observe();
  if(!last||last.id!==id)return;
  clearTimeout(timer);timer=null;latest=null;
  indicator.dataset.saveRevision=entry.patch||entry.base||entry.id;
  indicator.dataset.saveMode='restored';
  indicator.dataset.writtenBytes='0';
  indicator.dataset.sourceReuse=String(!!entry.seeded);
  indicator.hidden=false;
  indicator.textContent='下書き保存済み';
  indicator.title=new Date(entry.savedAt).toLocaleString('ja-JP');
 }
 function leave(previousId=null){
  flush();
  base=null;source=null;last=null;
  id=crypto.randomUUID();replaceId=previousId;indicator.hidden=true;
  queue.then(refresh).catch(()=>{});
 }
 function saved(){
  base=null;source=null;
  clearTimeout(timer);timer=null;latest=null;last=null;
  indicator.hidden=true;
  const current=id,previous=replaceId;
  replaceId=null;
  enqueue(async()=>{
   await store.remove(current);
   if(previous)await store.remove(previous);
   await refresh();
  }).catch(()=>{});
 }
 button.onclick=async()=>{
  try{await refresh();status.textContent='';dialog.showModal();}
  catch(error){notify(error.message);}
 };
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});
 window.addEventListener('pagehide',flush);
 refresh().catch(()=>{});
 return {observe,leave,saved,checkpoint:()=>({id,replaceId,source}),resume(state){
  if(!state)return;
  clearTimeout(timer);timer=null;last=null;latest=null;base=null;
  ({id,replaceId,source}=state);queue.then(refresh).catch(()=>{});
 },begin(seed,features){source=draftSource(seed,features);}};
}
