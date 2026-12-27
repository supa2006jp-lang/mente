// This store is disposable. Never put project files, paths or undo history in it.
export const DISPLAY_BYTES=64*1024*1024;
let connection;
function open(){
 if(!globalThis.indexedDB)throw Error('この環境ではブラウザーに保存できません');
 return connection??=new Promise((resolve,reject)=>{
  const req=globalThis.indexedDB.open('forma-display-results',1);
  req.onupgradeneeded=()=>{
   for(const name of ['rows','usage','options'])req.result.createObjectStore(name);
  };
  req.onsuccess=()=>{
   const db=req.result;
   db.onversionchange=()=>{db.close();connection=null;};
   resolve(db);
  };
  req.onerror=()=>reject(req.error);
  req.onblocked=()=>reject(Error('保存領域はほかの画面が使用中です'));
 }).catch(e=>{connection=null;throw e;});
}
async function transact(mode,work){
 const db=await open();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(['rows','usage','options'],mode);
  const rows=tx.objectStore('rows'),usage=tx.objectStore('usage'),options=tx.objectStore('options');
  let result;
  const read=options.get('settings');
  read.onsuccess=()=>{
   const settings=read.result||{enabled:true,revision:0};
   work({rows,usage,options,settings,done:value=>{result=value;}});
  };
  tx.oncomplete=()=>resolve(result);
  tx.onabort=()=>reject(tx.error||Error('保存領域にアクセスできませんでした'));
 });
}
// Prefer recently reused entries over one-off reads. Each hit buys up to
// one hour of protection, with at most eight hours of credit and decay so
// yesterday's heavy project cannot keep today's files out indefinitely.
const hour=3600000;
const hitsAt=(row,now)=>Math.max(0,Math.min(8,row.hits||0)-Math.floor(Math.max(0,now-row.time)/hour));
export function retainedDisplayRows(items,key,bytes,now){
 let capacity=DISPLAY_BYTES-bytes;
 const priority=row=>row.time+hour*hitsAt(row,now);
 const keep=new Set();
 for(const row of items.filter(r=>r.id!==key).sort((a,b)=>priority(b)-priority(a)||b.time-a.time)){
  if(row.bytes<=capacity&&keep.size<47){
   capacity-=row.bytes;keep.add(row.id);
  }
 }
 return keep;
}
function reused(key,revision){
 // Never put old data back after a clear, and never promote an unverified hit.
 void optionalStore(()=>transact('readwrite',({usage,settings})=>{
  if(!settings.enabled||revision!==settings.revision)return;
  const request=usage.get(key);
  request.onsuccess=()=>{
   const row=request.result;
   if(!row)return;
   const now=Date.now();
   usage.put({...row,time:now,hits:Math.min(8,hitsAt(row,now)+1)},key);
  };
 }));
}
export const displayStore={
 status:()=>transact('readonly',({usage,settings,done})=>{
  const all=usage.getAll();
  all.onsuccess=()=>done({...settings,bytes:all.result.reduce((sum,row)=>sum+row.bytes,0),count:all.result.length});
 }),
 // Invalidate pending saves in this tab, other tabs and background workers.
 change:({enabled,clear=false})=>transact('readwrite',({rows,usage,options,settings,done})=>{
  if(clear){rows.clear();usage.clear();}
  const next={revision:settings.revision+1,enabled:enabled??settings.enabled};
  options.put(next,'settings');done(next);
 }),
 read:key=>transact('readonly',({rows,settings,done})=>{
  if(!settings.enabled)return;
  const get=rows.get(key);
  get.onsuccess=()=>done({revision:settings.revision,data:get.result,reused:()=>reused(key,settings.revision)});
 }),
 write:(key,revision,data,bytes)=>transact('readwrite',({rows,usage,settings,done})=>{
  if(!settings.enabled||settings.revision!==revision||!(bytes>0&&bytes<=DISPLAY_BYTES/2))return;
  const all=usage.getAll();
  all.onsuccess=()=>{
   const time=Date.now(),keep=retainedDisplayRows(all.result,key,bytes,time);
   for(const old of all.result){
    if(old.id!==key&&!keep.has(old.id)){usage.delete(old.id);rows.delete(old.id);}
   }
   usage.put({id:key,bytes,time,hits:0},key);
   rows.put(data,key);done(true);
  };
 })
};
export async function optionalStore(work,ms=300){
 let timer;
 try{return await Promise.race([work(),new Promise(resolve=>{timer=setTimeout(resolve,ms);})]);}
 catch{return undefined;}
 finally{clearTimeout(timer);}
}
export async function fingerprint(value){
 const input=typeof value==='string'?new TextEncoder().encode(value):value;
 const hash=await globalThis.crypto.subtle.digest('SHA-256',input);
 return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
}
