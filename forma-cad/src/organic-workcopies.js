import {composeFigure} from './organic-mix.js';
import {canDress,canRemodel} from './organic-wardrobe.js';
import {bird,hasEars} from './organic-animals.js';

// Store editable parameters, never kernel output, scene objects or meshes.
// Limit recovery to this document's source IDs and this feature.
export function workKey(editing,before){
 const ids=before.map(f=>f.id);
 return 'forma.organic.draft.v1.'+JSON.stringify([editing?.id||'new',ids]);
}
function openDB(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('forma-organic-drafts',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('drafts');
  request.onerror=request.onblocked=()=>reject(Error('storage'));
  request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>db.close();resolve(db);};
 });
}
export function draftStorage(key,valid){
 const db=openDB().catch(()=>null);
 let queue=Promise.resolve();
 const local=()=>{try{return JSON.parse(localStorage.getItem(key));}catch{return null;}};
 const acceptable=q=>q&&Number.isFinite(q.time)&&q.copy?.s?.type==='organic'&&q.copy.s.mode==='shape'&&
  Array.isArray(q.copy.s.targets)&&q.copy.s.targets.every(k=>valid.includes(k));
 const putLocal=q=>{
  try{
   if(q)localStorage.setItem(key,JSON.stringify(q));else localStorage.removeItem(key);
   return true;
  }catch{return false;}
 };
 async function load(){
  const saved=local(),conn=await db;
  let other;
  try{
   if(conn)other=await new Promise((resolve,reject)=>{
    const req=conn.transaction('drafts').objectStore('drafts').get(key);
    req.onerror=()=>reject(req.error);req.onsuccess=()=>resolve(req.result);
   });
  }catch{}
  return [other,saved].filter(acceptable).sort((a,b)=>b.time-a.time)[0];
 }
 function write(item){
  const run=async()=>{
   const conn=await db;
   if(conn)try{
    await new Promise((resolve,reject)=>{
     const tx=conn.transaction('drafts','readwrite'),store=tx.objectStore('drafts');
     if(item)store.put(item,key);else store.delete(key);
     tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(tx.error);
    });
    if(!item||(local()?.time??0)<=item.time)putLocal(null);
    return true;
   }catch{}
   return putLocal(item);
  };
  return queue=queue.then(run,run);
 }
 return {load,write,putLocal,close:()=>queue.finally(async()=>{(await db)?.close();})};
}

export const workBar='<div class="og-work" hidden><div class="og-recovery" hidden><p></p>'+
 '<button type="button" data-copy="continue">前回の続きから</button><button type="button" data-copy="forget">下書きを消す</button></div>'+
 '<div class="og-work-line"><span data-copy-state></span><button type="button" data-copy="compare">造形案を比較</button></div></div>';
const cmd=(key,text,disabled=false)=>'<button type="button" data-copy="'+key+'" '+(disabled?'disabled':'')+'>'+text+'</button>';
const letter=i=>'ABC'[i];
const time=stamp=>new Date(stamp).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
export function workCopies(d,key,valid,ui){
 const {read,el,message}=ui;
 const db=draftStorage(key,valid);
 const bar=el('.og-work'),label=el('[data-copy-state]'),ribbon=el('.og-recovery'),button=el('[data-copy=compare]');
 const box=document.createElement('dialog');
 box.className='og-comparisons';box.setAttribute('aria-label','造形案を比較');d.append(box);
 let saved=null,touched=false,stopped=false,timer,unsaved=false,writeId=0,slots=[null,null,null],confirm='';
 const available=()=>read().mode==='shape'&&!read().busy&&!ui.unavailable();
 function sync(){
  const {busy,mode,ready}=read();bar.hidden=mode!=='shape';bar.inert=busy;
  button.disabled=!ready&&!slots.some(Boolean);ribbon.hidden=!saved;
  button.textContent='造形案を比較'+(slots.some(Boolean)?'　'+slots.filter(Boolean).length+'/3':'');
 }
 db.load().then(item=>{
  if(!item||stopped||touched)return;
  saved=item;el('.og-recovery p').textContent=time(item.time)+' の下書きがあります。';sync();
 });
 function current(){
  return {copy:ui.snapshot(),step:ui.step(),size:ui.size()};
 }
 function snapshot(){return {time:Date.now(),...current(),slots};}
 function save(){
  clearTimeout(timer);
  if(stopped||!touched)return Promise.resolve(true);
  const id=++writeId,entry=snapshot();
  return db.write(entry).then(ok=>{
   if(id===writeId&&!stopped){
    label.textContent=ok?'この端末に下書き保存済み':'下書きを保存できません。空き容量を確認してください。';
    unsaved=!ok;
   }
   return ok;
  });
 }
 function changed(){
  if(stopped||read().mode!=='shape')return;
  touched=true;unsaved=true;clearTimeout(timer);writeId++;
  label.textContent='下書き保存中…';timer=setTimeout(save,350);
 }
 function pagehide(){
  if(!stopped&&touched){
   const entry=snapshot();
   if(!db.putLocal(entry))save();
  }
 }
 window.addEventListener('pagehide',pagehide);
 function finish(clear=false){
  if(stopped)return;
  window.removeEventListener('pagehide',pagehide);clearTimeout(timer);
  if(clear&&touched)db.write(null);
  if(!clear&&touched&&unsaved)save();
  stopped=true;db.close();if(box.open)box.close();
 }
 function mixOptions(){
  const {s,ready}=read();
  if(!canDress(s)||!canRemodel(s)||!ready)return '';
  const choices=[['face','顔',t=>bird(s)===bird(t)],['body','体',()=>true],['ears','耳',t=>hasEars(s)&&hasEars(t)]];
  const select=choices.map(([k,title,allowed])=>{
   const opts=slots.map((a,i)=>canDress(a?.copy.s)&&allowed(a.copy.s)?
     '<option value="'+i+'">案 '+letter(i)+'</option>':'').join('');
   return opts?'<label>'+title+'<select data-mix="'+k+'"><option value="">今のまま</option>'+opts+'</select></label>':'';
  }).join('');
  return select?'<div class="od-mix"><strong>案のいいとこ取り</strong><p>使いたい部分だけ選びます。全体の寸法設定と配色は今の作品を引き継ぎます。</p><div>'+
    select+'</div>'+cmd('mix','選んだ部分を組み合わせる',true)+'</div>':'';
 }
 box.addEventListener('change',e=>{
  if(e.target.dataset.mix)box.querySelector('[data-copy=mix]').disabled=![...box.querySelectorAll('[data-mix]')].some(q=>q.value!=='');
 });
 function render(){
  const ready=read().ready;
  box.innerHTML='<div class="og-copy-title"><strong>造形案を比較</strong>'+cmd('return','閉じる')+'</div>'+
    '<p>今の形を3つまで残せます。案に戻した後も「元に戻す」で取り消せます。</p>'+
    '<div class="og-triptych">'+slots.map((a,i)=>'<section><b>案 '+letter(i)+'</b>'+
     (a?'<img alt="案 '+letter(i)+' のプレビュー"><small>'+a.dim.map(v=>v.toFixed(1)).join(' × ')+' mm</small>'+
     cmd('use-'+i,'この案に戻す')+'<div>'+cmd('save-'+i,'上書き',!ready)+cmd('drop-'+i,'削除')+'</div>':
     '<span>空き</span>'+cmd('save-'+i,'今の形を保存',!ready))+'</section>').join('')+'</div>'+
    (confirm?'<p role="alert">案 '+letter(+confirm.at(-1))+' を'+(confirm.startsWith('drop')?'削除':'上書き')+'しますか？</p>'+cmd('no','やめる')+cmd('yes','実行'):
     mixOptions()+'<p>作成・更新または破棄すると、仮保存した案も消えます。</p>');
  box.querySelectorAll('section').forEach((e,i)=>{if(slots[i])e.querySelector('img').src=slots[i].image;});
 }
 function resume(record){
  if(!record?.copy||!record.copy.s.targets.every(k=>valid.includes(k)))throw Error('元の部品がありません。使用したデザインを開き直してください。');
  ui.resume(structuredClone(record));
  changed();sync();
 }
 function click(k){
  if(!available())return;
  try{
   if(k==='compare'){confirm='';render();box.showModal();return;}
   if(k==='return'){box.close();return;}
   if(k==='continue'){
    if(!saved)return;
    const record=saved;
    resume(record);
    slots=slots.map((_,i)=>{
     const a=record.slots?.[i];return a?.copy?.s?.type==='organic'&&/^data:image\/png;base64,/.test(a.image)&&
      a.dim?.length===3&&a.dim.every(Number.isFinite)?a:null;
    });
    saved=null;sync();return;
   }
   if(k==='forget'){
    if(!saved)return;
    if(!touched)db.write(null);
    saved=null;sync();return;
   }
   if(!box.open)return;
   if(k==='mix'){
    const sources={};
    for(const q of box.querySelectorAll('[data-mix]'))if(q.value!=='')sources[q.dataset.mix]=slots[+q.value].copy.s;
    box.close();
    ui.operation(s=>composeFigure(s,sources),true);
    return;
   }
   const yes=k==='yes';
   if(yes)k=confirm;
   confirm='';
   const [op,n]=k.split('-'),i=Number(n);
   if(['save','drop','use'].includes(op)&&[0,1,2].includes(i)){
    if(op==='use'){if(slots[i]){box.close();resume(slots[i]);}return;}
    if(slots[i]&&!yes){confirm=k;render();return;}
    if(op==='drop')slots[i]=null;
    if(op==='save'&&read().ready)slots[i]={...current(),image:ui.thumbnail(),dim:ui.dimensions()};
    changed();sync();
   }
   render();
  }catch(e){if(box.open)box.close();message(e.message,true);}
 }
 return {changed,sync,click,save,finish,opened:()=>box.open};
}
