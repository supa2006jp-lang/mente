// This store is disposable. Never put project files, paths or undo history in it.
export const DISPLAY_BYTES=64*1024*1024;
const MiB=1024*1024;
const fallback={bytes:DISPLAY_BYTES,entries:48};

// Use a small fraction of free origin space. These are ceilings, not
// reservations. The value is shared across writes in a burst, never across
// transactions that check the user's enable/clear revision.
export function displayBudget(estimate,memory){
 const {usage,quota}=estimate||{};
 if(!Number.isFinite(usage)||!Number.isFinite(quota)||usage<0||quota<0)return fallback;
 const free=Math.max(0,quota-usage);
 const ceiling=memory<=2?64:memory<=4?128:256;
 const mib=[256,192,128,96,64,32,16,8].find(n=>n<=ceiling&&n*MiB*16<=free)||0;
 return {bytes:mib*MiB,entries:Math.min(320,Math.ceil(mib/16)*24)};
}
let budget,validUntil=0;
async function currentBudget(refresh=false){
 const now=Date.now();
 if(refresh||!budget||now>=validUntil){
  validUntil=now+30000;
  budget=optionalStore(()=>globalThis.navigator?.storage?.estimate?.(),150)
   .then(estimate=>displayBudget(estimate,globalThis.navigator?.deviceMemory));
 }
 return budget;
}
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
export function retainedDisplayRows(items,key,bytes,now,limits=fallback){
 let capacity=limits.bytes-bytes;
 const priority=row=>row.time+hour*hitsAt(row,now);
 const keep=new Set();
 for(const row of items.filter(r=>r.id!==key).sort((a,b)=>priority(b)-priority(a)||b.time-a.time)){
  if(row.bytes<=capacity&&keep.size<limits.entries-1){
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
// Read an arbitrary subset of part keys in one transaction. Iterate the small
// usage table first so huge assemblies cannot enqueue unbounded IDB requests.
function readMany(keys,revision){
 const wanted=new Set(keys);
 return transact('readonly',({rows,usage,settings,done})=>{
  if(!settings.enabled||settings.revision!==revision)return;
  const contents=new Map(),all=usage.getAll();
  all.onsuccess=()=>{
   for(const {clean} of all.result)if(Array.isArray(clean)){
    for(const pair of clean)if(Array.isArray(pair)&&wanted.has(pair[0]))
     contents.set(pair[0],{mesh:null,check:pair[1]});
   }
   for(const {id:key} of all.result)if(wanted.has(key)){
    const item=rows.get(key);
    item.onsuccess=()=>{if(item.result)contents.set(key,item.result);};
   }
   done(contents);
  };
 });
}

// Reserve a complete file lookup and its constituent meshes as a unit. If
// there isn't room, the caller can still save the ordinary packed file.
async function writeMany(items,revision,current){
 const limits=await currentBudget(),batch=new Map(items.map(row=>[row.key,row]));
 const bytes=[...batch.values()].reduce((n,row)=>n+row.bytes,0);
 if(!(bytes>0&&bytes<=limits.bytes/2)||batch.size>limits.entries)return false;
 return transact('readwrite',({rows,usage,settings,done})=>{
  if(!settings.enabled||settings.revision!==revision||(current&&!current()))return;
  const all=usage.getAll();
  all.onsuccess=()=>{
   // After the worker replies, its typed arrays may already be detached.
   // Check before *any* eviction, usage update or synchronous structured clone.
   if(current&&!current())return;
   const now=Date.now(),old=new Map(all.result.map(row=>[row.id,row]));
   const others=all.result.filter(row=>!batch.has(row.id));
   const keep=retainedDisplayRows(others,null,bytes,now,{...limits,entries:limits.entries-batch.size+1});
   for(const row of others)if(!keep.has(row.id)){usage.delete(row.id);rows.delete(row.id);}
   for(const {key,data,bytes,reused,clean} of batch.values()){
    const prior=old.get(key);
    // Only omit a write when this job actually verified the same immutable
    // contents. Never promote an entry based solely on finding its key.
    const hit=reused&&prior&&data.check===prior.check;
    usage.put({id:key,bytes,time:now,check:data.check,clean,hits:hit?Math.min(8,hitsAt(prior,now)+1):0},key);
    if(!hit)rows.put(data,key);
   }
   done(true);
  };
 });
}
function promoteMany(keys,revision){
 void optionalStore(()=>transact('readwrite',({usage,settings})=>{
  if(!settings.enabled||revision!==settings.revision)return;
  const now=Date.now(),wanted=new Set(keys),all=usage.getAll();
  all.onsuccess=()=>{
   for(const row of all.result)if(wanted.has(row.id))
    usage.put({...row,time:now,hits:Math.min(8,hitsAt(row,now)+1)},row.id);
  };
 }));
}
export const displayStore={
 readMany,writeMany,promoteMany,
 revision:()=>transact('readonly',({settings,done})=>done(settings.enabled?settings.revision:null)),
 // At most 512 native shape digests (including engine and precision) and
 // elapsed milliseconds. Settings and clearing apply to these samples too.
 readCosts:revision=>transact('readonly',({options,settings,done})=>{
  if(!settings.enabled||settings.revision!==revision)return;
  const get=options.get('display-costs');
  get.onsuccess=()=>done(get.result);
 }),
 updateCosts:(revision,samples)=>transact('readwrite',({options,settings})=>{
  if(!settings.enabled||settings.revision!==revision)return;
  const get=options.get('display-costs');
  get.onsuccess=()=>{
   const prior=Array.isArray(get.result)?get.result.filter(v=>Array.isArray(v)&&v.length===2):[];
   const values=new Map(prior);
   for(const [k,ms] of samples){
    if(!Number.isFinite(ms)||ms<=0||typeof k!=='string'||k.length!==64)continue;
    const old=values.get(k);
    values.delete(k);
    values.set(k,old>0&&Number.isFinite(old)?old*.35+ms*.65:ms);
   }
   options.put([...values].slice(-512),'display-costs');
  };
 }),
 readViewportMany:keys=>transact('readonly',({rows,settings,done})=>{
  if(!settings.enabled)return;
  const contents=new Map();
  for(const key of new Set(keys)){
   const request=rows.get(key);
   request.onsuccess=()=>{if(request.result)contents.set(key,request.result);};
  }
  done({contents,revision:settings.revision});
 }),
 partHints:revision=>transact('readonly',({usage,settings,done})=>{
  if(!settings.enabled||settings.revision!==revision)return;
  const all=usage.getAll();
  all.onsuccess=()=>{
   const keys=new Set();
   for(const {id,clean} of all.result){
    if(typeof id==='string'&&id.startsWith('part:'))keys.add(id);
    if(Array.isArray(clean))for(const pair of clean)if(Array.isArray(pair)&&typeof pair[0]==='string')keys.add(pair[0]);
   }
   done(keys);
  };
 }),
 // A hint only. Never deserialize mesh rows in the editor or trust a key
 // without the worker checking its own version and the complete result.
 viewportHints:()=>transact('readonly',({usage,settings,done})=>{
  if(!settings.enabled)return;
  const keys=usage.getAllKeys(IDBKeyRange.bound('viewport:','viewport;'));
  keys.onsuccess=()=>done(new Set(keys.result.map(k=>k.slice(k.lastIndexOf(':')+1))));
 }),
 status:async()=>{
  const limits=await currentBudget(true);
  return transact('readonly',({usage,settings,done})=>{
   const all=usage.getAll();
   all.onsuccess=()=>done({...settings,limits,bytes:all.result.reduce((sum,row)=>sum+row.bytes,0),count:all.result.length});
  });
 },
 // Invalidate pending saves in this tab, other tabs and background workers.
 change:({enabled,clear=false})=>transact('readwrite',({rows,usage,options,settings,done})=>{
  if(clear){rows.clear();usage.clear();options.delete('display-costs');}
  const next={revision:settings.revision+1,enabled:enabled??settings.enabled};
  options.put(next,'settings');done(next);
 }),
 read:key=>transact('readonly',({rows,settings,done})=>{
  if(!settings.enabled)return;
  const get=rows.get(key);
  get.onsuccess=()=>done({revision:settings.revision,data:get.result,reused:()=>reused(key,settings.revision)});
 }),
 write:async(key,revision,data,bytes,current)=>{
  const limits=await currentBudget();
  if(!(bytes>0&&bytes<=limits.bytes/2))return;
  return transact('readwrite',({rows,usage,settings,done})=>{
   if(!settings.enabled||settings.revision!==revision||(current&&!current()))return;
   const all=usage.getAll();
   all.onsuccess=()=>{
    if(current&&!current())return;
    const time=Date.now(),keep=retainedDisplayRows(all.result,key,bytes,time,limits);
    for(const old of all.result){
     if(old.id!==key&&!keep.has(old.id)){usage.delete(old.id);rows.delete(old.id);}
    }
    usage.put({id:key,bytes,time,hits:0},key);
    rows.put(data,key);done(true);
   };
  });
 }
};
export async function optionalStore(work,ms=300){
 // A timeout does not cancel an in-flight IndexedDB request. Let writers
 // check ownership again from inside the transaction, without copying buffers.
 let timer,active=true;
 try{return await Promise.race([work(()=>active),new Promise(resolve=>{timer=setTimeout(resolve,ms);})]);}
 catch{return undefined;}
 finally{active=false;clearTimeout(timer);}
}
export async function fingerprint(value){
 const input=typeof value==='string'?new TextEncoder().encode(value):value;
 const hash=await globalThis.crypto.subtle.digest('SHA-256',input);
 return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
}
