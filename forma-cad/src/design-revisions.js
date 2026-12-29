import {encodeProjectDocument} from './document-jobs.js';
import {previewImageSource} from './project-preview.js';

let current=null;
const validId=v=>typeof v==='string'&&/^[a-z0-9-]{8,72}$/i.test(v);
export function readDesignRevision(value){
 return value?.version===1&&validId(value.project)&&validId(value.id)
  ?{version:1,project:value.project,id:value.id}:null;
}
export const activeRevision=()=>current;
export const revisionFields=()=>current?{designRevision:current}:{};
export function activateRevision(ref){current=readDesignRevision(ref);}
export const revisionLabel=n=>'R'+String(n).padStart(2,'0');
export function revisionName(name,n){return (name.replace(/[-_]R\d+$/i,'')||'design')+'_'+revisionLabel(n);}
export const designId=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);

// Use a separate database. Manual checkpoints are never evicted by recent
// files, autosave retention or reopening a file with the same name.
export function revisionStore(indexed=globalThis.indexedDB){
 let pending;
 function database(){
  if(!pending)pending=new Promise((resolve,reject)=>{
   if(!indexed)throw Error('このブラウザーでは版を保存できません。');
   const request=indexed.open('forma-design-revisions-v1',1);
   request.onupgradeneeded=()=>{
    const db=request.result;
    db.createObjectStore('records',{keyPath:'id'}).createIndex('sequence',['project','number'],{unique:true});
    db.createObjectStore('files');
   };
   request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>{db.close();pending=null;};resolve(db);};
   request.onerror=()=>reject(request.error);
   request.onblocked=()=>reject(Error('ほかのタブを閉じてから、もう一度お試しください。'));
  }).catch(error=>{pending=null;throw error;});
  return pending;
 }
 async function transact(mode,fn){
  const db=await database();
  return new Promise((resolve,reject)=>{
   const tx=db.transaction(['records','files'],mode);
   let result;
   tx.oncomplete=()=>resolve(result);
   tx.onerror=()=>{};
   tx.onabort=()=>reject(tx.error?.name==='QuotaExceededError'?Error('保存領域が足りません。通常のファイル保存をご利用ください。'):tx.error||Error('版の保存を中止しました。'));
   try{fn(tx.objectStore('records'),tx.objectStore('files'),value=>{result=value;});}catch(error){tx.abort();reject(error);}
  });
 }
 return {
  list:()=>transact('readonly',(records,_,finish)=>{
   const req=records.getAll();req.onsuccess=()=>finish(req.result.sort((a,b)=>b.time-a.time||b.number-a.number));
  }),
  read:id=>transact('readonly',(_,files,finish)=>{
   const req=files.get(id);req.onsuccess=()=>finish(req.result);
  }),
  importMany(items){
   // Detect conflicts and allocate branch numbers in the very same
   // transaction. Existing revision IDs and files are never overwritten.
   return transact('readwrite',(records,files,finish)=>{
    const all=records.getAll();
    all.onsuccess=()=>{
     const existing=new Set(all.result.map(r=>r.id)),used=new Map(),top=new Map();
     for(const r of all.result){
      if(!used.has(r.project))used.set(r.project,new Set());
      used.get(r.project).add(r.number);
      top.set(r.project,Math.max(top.get(r.project)||0,r.number));
     }
     const stats={added:0,skipped:0,renumbered:0};
     for(const {record:r} of items)top.set(r.project,Math.max(top.get(r.project)||0,r.number));
     for(const {record:r,blob} of items){
      if(existing.has(r.id)){stats.skipped++;continue;}
      existing.add(r.id);
      if(!used.has(r.project))used.set(r.project,new Set());
      let number=r.number;
      if(used.get(r.project).has(number)){number=top.get(r.project)+1;top.set(r.project,number);stats.renumbered++;}
      used.get(r.project).add(number);
      files.add(blob,r.id);records.add({...r,number,bytes:blob.size});stats.added++;
     }
     finish(stats);
    };
   });
  },
  add(entry,blob){return transact('readwrite',(records,files,finish)=>{
   // The sequence read and both inserts share a transaction, including
   // when another tab is saving a branch of this design at the same time.
   const req=records.index('sequence').openKeyCursor(IDBKeyRange.bound([entry.project,0],[entry.project,Number.MAX_SAFE_INTEGER]),'prev');
   req.onsuccess=()=>{
    const number=(req.result?.key[1]||0)+1;
    const item={...entry,number,time:Date.now(),bytes:blob.size};
    files.add(blob,entry.id);records.add(item);finish(item);
   };
  });}
 };
}
export const versions=revisionStore();

// Do not decode entire project files or read CAD payloads to render the list.
async function thumbnail(preview){
 const url=previewImageSource(preview);
 if(!url||!globalThis.document)return null;
 try{
  const img=new Image();img.src=url;await img.decode();
  const c=document.createElement('canvas');c.width=192;c.height=144;
  const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);
  const scale=Math.min(c.width/img.naturalWidth,c.height/img.naturalHeight);
  const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
  ctx.drawImage(img,(c.width-w)/2,(c.height-h)/2,w,h);
  return c.toDataURL('image/jpeg',.82);
 }catch{return null;}
}

export async function recordRevision(api,comment,alive=()=>true){
 const source=api.features(),parent=activeRevision(),token=api.documentId();
 if(!source.length)throw Error('部品やスケッチを作成してから版を保存してください。');
 const snapshot=await api.snapshot();
 const valid=()=>alive()&&source===api.features()&&parent===activeRevision()&&token===api.documentId()&&snapshot&&api.current(snapshot);
 if(!valid())throw Error('保存前に編集内容が変わりました。もう一度保存してください。');
 const ref={version:1,project:parent?.project||designId(),id:designId()};
 const data={...snapshot.document,designRevision:ref};
 const [file,image]=await Promise.all([encodeProjectDocument(data,{allowBlobOnly:true}),thumbnail(snapshot.data?.preview)]);
 const blob=file.blob||new Blob([file.text],{type:'application/json'});
 if(!valid())throw Error('編集中のため版の保存を中止しました。');
 const item=await versions.add({...ref,image,name:api.name(),parent:parent?.id||null,comment:comment.trim().slice(0,180),count:source.length},blob);
 if(valid()){
  activateRevision(ref);
  globalThis.window?.dispatchEvent(new Event('forma-revision-recorded'));
 }
 return item;
}
