import {beginWork} from './work-timings.js';
import {bindSculptCommand} from './sculpt-command.js';
import {readSculptDraft,sculptDocumentKey} from '../chat/sculpt-draft.mjs';

export function readPublicSculptDraft(document) {
 return readSculptDraft(Object.hasOwn(document,'sculptDraft')?document.sculptDraft:document.chatWorkspace?.sculptDraft);
}

// Storage compaction may change the exact representation of a native body.
// Rebind only a draft that matched the unmodified source document.
export async function portableSculptDraft(draft,before,after) {
 if(!draft||before.features===after.features)return draft;
 if(draft.documentKey!==await sculptDocumentKey(before))return draft;
 return {...draft,documentKey:await sculptDocumentKey(after)};
}

async function draftStorage(key,value,write=false) {
 const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('forma-public-sculpt-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('drafts');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
 try{return await new Promise((resolve,reject)=>{const tx=db.transaction('drafts',write?'readwrite':'readonly'),store=tx.objectStore('drafts');let result;const r=write?store.put(value,key):store.get(key);r.onsuccess=()=>result=r.result;tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{db.close();}
}

export function installPublicSculpt(api) {
 let draft=null,revision=0,opened=false,restored=false,pending;
 const button=document.createElement('button');button.id='forma-sculpt-toggle';button.type='button';button.textContent='スカルプト';button.title='表面をなぞって変形・対称編集・マスク・レイヤー';button.setAttribute('aria-haspopup','dialog');api.anchor.append(button);
 bindSculptCommand(button,async initialTarget=>{
  if(opened)return;const snapshot=api.capture();
  if(!snapshot.ready||!snapshot.context.bodies.length){api.notify('スケッチを終了し、編集するソリッドを選んでください。');return;}
  opened=true;button.disabled=true;
  const owner=pending=new AbortController(),{signal}=owner;
  const current=()=>!signal.aborted&&api.isCurrent(snapshot);
  document.addEventListener('click',e=>{
   if(e.target.closest?.('.toolbar button,.command-toolbar button,#solid-actions [data-command]'))owner.abort();
  },{capture:true,signal});
  try{
   const loading=beginWork('スカルプトの読込');
   const [{showSculpt},key]=await Promise.all([import('../chat/sculpt-editor.mjs'),sculptDocumentKey(snapshot.document)])
    .then(result=>{loading();return result;},error=>{loading('error');throw error;});
   if(!current())return;
   if(!restored){
    try{
     const value=await draftStorage(key);
     if(!current())return;
     draft=readSculptDraft(value);
    }catch{
     if(!current())return;
     api.notify('ブラウザー内のスカルプト下書きを読み込めませんでした。');
    }
    restored=true;
   }
   owner.abort();pending=null;
   await showSculpt({snapshot,initialTarget,draft,run:api.run,cancel:api.cancel,isCurrent:()=>api.isCurrent(snapshot),
    onDraft:async value=>{if(!api.isCurrent(snapshot))return;draft=readSculptDraft(value);revision++;api.modified();await draftStorage(key,draft,true);},
    onCommit:async(next,source,isActive)=>{if(!api.isCurrent(source)||!isActive())throw Error('モデルが変更されたため確定を中止しました。');await api.commit(next,source,isActive);draft=null;revision++;try{await draftStorage(key,null,true);}catch{api.notify('確定しました。下書きの削除を保存できなかったため、モデルをファイルへ保存してください。');}}
   });
  }catch(error){if(!pending||current())api.notify(error.message);}
  finally{owner.abort();pending=null;opened=false;button.disabled=false;}
 });
 return {
  cancelOpen(){if(!pending||pending.signal.aborted)return false;pending.abort();return true;},
  restore(value){pending?.abort();draft=readSculptDraft(value);revision++;restored=true;},
  capture(){return {draft:structuredClone(draft),revision};},
  isSnapshotCurrent(snapshot){return snapshot?.revision===revision;},
  get draft(){return draft;}
 };
}
