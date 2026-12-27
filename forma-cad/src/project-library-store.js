export const projectLibraryDatabase='forma-cad-project-library-v1';
// Large UTF-16 strings can exceed the browser's per-record limit well before
// reaching the project file limit. Keep their UTF-8 bytes out of the inline
// record. Small projects and pre-existing string records need no conversion.
const inlineLimit=4*1024*1024;
function storedContent(text,blob){
 if(text===undefined&&blob instanceof Blob)return blob;
 return typeof text==='string'&&text.length>=inlineLimit ? (blob??new Blob([text],{type:'application/json'})) : text;
}
function readContent(value){
 return value instanceof Blob?value.text():value;
}

export function createProjectLibraryStore({indexedDB=globalThis.indexedDB,databaseName=projectLibraryDatabase,drafts=false}={}){
 let pending=null;
 function database(){
  if(!pending)pending=new Promise((resolve,reject)=>{
   if(!indexedDB){reject(Error('ブラウザーの保存領域を使用できません'));return;}
   const request=indexedDB.open(databaseName,1);
   request.onupgradeneeded=()=>{const db=request.result;db.createObjectStore('entries',{keyPath:'id'});db.createObjectStore('projects',{keyPath:'id'});};
   request.onerror=()=>reject(request.error||Error('保存領域を開けません'));
   request.onblocked=()=>reject(Error('別のタブを閉じてから再度開いてください'));
   request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>{db.close();pending=null;};resolve(db);};
  }).catch(error=>{pending=null;throw error;});
  return pending;
 }
 async function transaction(names,mode,operation){
  const db=await database(),tx=db.transaction(names,mode);
  const complete=new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('一覧の保存に失敗しました'));tx.onerror=()=>{};});
  let request;try{request=operation(tx);}catch(error){tx.abort();await complete.catch(()=>{});throw error;}
  const result=request?new Promise((resolve,reject)=>{request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);}):Promise.resolve();
  const [value]=await Promise.all([result,complete]);return value;
 }
 const patchKey=id=>[id,'changes'];
 function remove(tx,id){
  tx.objectStore('entries').delete(id);
  tx.objectStore('projects').delete(id);
  if(drafts)tx.objectStore('projects').delete(patchKey(id));
 }
 return {
  list:()=>transaction(['entries'],'readonly',tx=>tx.objectStore('entries').getAll()),
  read:(id,{raw=false}={})=>transaction(['projects'],'readonly',tx=>tx.objectStore('projects').get(id)).then(item=>raw?(item?.text??null):readContent(item?.text??null)),
  write:(entry,text,{replaceId,blob,seed}={})=>transaction(['entries','projects'],'readwrite',tx=>{
   const projects=tx.objectStore('projects');
   projects.put({id:entry.id,text:storedContent(text,blob),...(drafts?{base:entry.base,...(seed?{seed}:{})}:{})});
   if(drafts)projects.delete(patchKey(entry.id));
   tx.objectStore('entries').put(entry);
   if(replaceId&&replaceId!==entry.id)remove(tx,replaceId);
  }),
  remove:id=>transaction(['entries','projects'],'readwrite',tx=>remove(tx,id)),
  ...(drafts?{
   // Use the existing database without an upgrade. A complete autosave and
   // at most one cumulative patch are read in one consistent transaction.
   async readDraft(id){
    let base,changes;
    const entry=await transaction(['entries','projects'],'readonly',tx=>{
     const projects=tx.objectStore('projects');
     base=projects.get(id);changes=projects.get(patchKey(id));
     return tx.objectStore('entries').get(id);
    });
    if(!entry||!base.result)return null;
    if(entry.base!==base.result.base||entry.patch!==changes.result?.patch||
       (entry.patch&&entry.base!==changes.result.base))throw Error('下書きの変更記録を確認できません');
    // Finish the snapshot transaction before starting asynchronous Blob reads.
    const [text,patch]=await Promise.all([readContent(base.result.text),readContent(changes.result?.text)]);
    return {entry,text,changes:patch,...(base.result.seed?{seed:base.result.seed}:{})};
   },
   async writeChanges(entry,text){
    let applied=false;
    await transaction(['entries','projects'],'readwrite',tx=>{
     const entries=tx.objectStore('entries'),read=entries.get(entry.id);
     read.onsuccess=()=>{
      if(!entry.base||read.result?.base!==entry.base)return;
      tx.objectStore('projects').put({id:patchKey(entry.id),base:entry.base,patch:entry.patch,text:storedContent(text)});
      entries.put(entry);applied=true;
     };
    });
    return applied;
   }
  }:{})
 };
}
export async function projectLibraryEntry({name,text,blob=new Blob([text]),preview,featureCount,savedAt=Date.now(),relativePath=''}){
 const bytes=await new Blob([name+'\0',blob]).arrayBuffer(),hash=await crypto.subtle.digest('SHA-256',bytes);
 const id=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
 return {id,name,preview,featureCount,savedAt,relativePath,bytes:blob.size};
}
