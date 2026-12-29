// A head and all its changed documents commit together. One writer id per
// browser page keeps two open windows from overwriting each other's sets.
export const RECOVERY_SETS=5;
export function openTabStore(factory=globalThis.indexedDB){
 return new Promise((resolve,reject)=>{
  if(!factory)return reject(Error('このブラウザーでは設計を記録できません。'));
  const request=factory.open('forma-cad-workspaces',1);
  request.onupgradeneeded=()=>{
   request.result.createObjectStore('heads',{keyPath:'id'});
   request.result.createObjectStore('docs');
  };
  request.onerror=()=>reject(request.error);
  request.onblocked=()=>reject(Error('ほかのウィンドウの更新を待っています。'));
  request.onsuccess=()=>{
   const db=request.result;
   db.onversionchange=()=>db.close();
   function transact(mode,fn){
    return new Promise((ok,fail)=>{
     const tx=db.transaction(['heads','docs'],mode);
     let error,value;
     tx.oncomplete=()=>ok(value);
     tx.onabort=()=>fail(error||tx.error||Error('記録を中止しました。'));
     const abort=e=>{error=e;tx.abort();};
     try{fn(tx.objectStore('heads'),tx.objectStore('docs'),v=>{value=v;},abort);}
     catch(e){abort(e);}
    });
   }
   function drop(heads,docs,head){
    heads.delete(head.id);
    for(const row of head.rows)docs.delete([head.id,row.key]);
   }
   function withHeads(mode,fn){
    return transact(mode,(heads,docs,set,abort)=>{
     const req=heads.getAll();
     req.onsuccess=()=>{
      try{fn(heads,docs,req.result.sort((a,b)=>b.time-a.time),set,abort);}
      catch(e){abort(e);}
     };
    });
   }
   resolve({
    list:()=>withHeads('readonly',(h,d,all,set)=>set(all)),
    load:id=>withHeads('readonly',(h,docs,all,set,abort)=>{
     const head=all.find(t=>t.id===id);
     if(!head)return abort(Error('この記録は既に削除されています。'));
     const data=[];
     head.rows.forEach(({key},i)=>{
      const req=docs.get([id,key]);
      req.onsuccess=()=>{
       if(!req.result)return abort(Error('タブのデータが足りないため復元を中止しました。'));
       data[i]=req.result;
      };
     });
     set({head,data});
    }),
    remove:id=>withHeads('readwrite',(h,docs,all)=>{
     for(const head of all)if(id===head.id||id===null)drop(h,docs,head);
    }),
    save:(head,changes)=>withHeads('readwrite',(heads,docs,all,set)=>{
     const previous=all.find(s=>s.id===head.id);
     // If another window pruned this set, ask for a full resave.
     if(head.rows.some(r=>!changes.has(r.key)&&!previous?.rows.some(o=>o.key===r.key)))return set(false);
     if(previous)for(const r of previous.rows)if(!head.rows.some(o=>r.key===o.key))docs.delete([head.id,r.key]);
     for(const [key,doc] of changes)docs.put(doc,[head.id,key]);
     if(head.rows.length)heads.put(head);else heads.delete(head.id);
     for(const old of all.filter(x=>x.id!==head.id).slice(RECOVERY_SETS-(head.rows.length?1:0)))drop(heads,docs,old);
     set(true);
    }),
    close:()=>db.close()
   });
  };
 });
}

const vec3=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);
export function cameraRecord(view){
 if(!view||!Number.isFinite(view.zoom)||view.zoom<=0)return null;
 const triple=[view.eye,view.up,view.target].map(v=>v?.toArray?.()??v);
 if(!triple.every(vec3))return null;
 const [eye,up,target]=triple;
 if(!up.some(Boolean)||eye.every((v,i)=>v===target[i]))return null;
 return {eye,up,target,zoom:view.zoom};
}

export function tabDocument(s){
 return {format:'forma-cad',version:1,units:'mm',...s.settings,designRevision:s.designRevision,
  features:s.features,namedDimensions:s.dimensions,drawing:s.drawing,measurements:s.measurements};
}

export function recoveryPlan(id,snapshot,last=new Map(),time=Date.now()){
 const {items,active}=snapshot,rows=[],changes=new Map(),fingerprints=new Map();
 for(const {key,state:s} of items){
  if(s.practice)continue;
  rows.push({key,name:s.name,title:s.title,modified:!!s.modified,compressed:!!s.compressed,
   view:cameraRecord(s.view),selected:s.selected||[]});
  const stamp=[s.features,s.dimensions,s.revision,s.sessionStamp,s.sculptDraft,s.modified,
   JSON.stringify([s.drawing,s.measurements,s.designRevision])];
  if(!last.has(key)||stamp.some((v,i)=>v!==last.get(key)[i]))changes.set(key,tabDocument(s));
  fingerprints.set(key,stamp);
 }
 if(!items.some(({state:s})=>!s.practice&&(s.features.length||s.modified||s.sculptDraft||s.loaded||Object.keys(s.dimensions||{}).length))){
  changes.clear();fingerprints.clear();rows.length=0;
 }
 const selected=rows.some(r=>r.key===active)?active:rows[0]?.key;
 return {head:{id,rows,active:selected,time},signature:JSON.stringify([rows,selected]),changes,fingerprints};
}
