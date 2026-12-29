import {openTabStore,recoveryPlan,RECOVERY_SETS} from './tab-recovery-store.js';

const preference='forma.tabs.record';
const timeLabel=time=>new Date(time).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
function element(type,label,action){
 const node=document.createElement(type);node.textContent=label;
 if(action){node.type='button';node.onclick=action;}
 return node;
}
export function installTabRecovery({anchor,read,restore,ready,notify,watch}){
 const id=globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random();
 let db,enabled=true,timer,queuedAt=0,again=false,busy=null,last=new Map(),signature,warning='';
 try{enabled=localStorage.getItem(preference)!=='off';}catch{}
 const trigger=element('button','タブの復元',open);trigger.id='project-tab-recovery';anchor.after(trigger);
 const quick=element('button','',open);quick.id='project-restore-previous';quick.hidden=true;
 document.querySelector('.project-file-info')?.append(quick);
 const dialog=document.createElement('dialog');dialog.id='tab-recovery-dialog';
 dialog.setAttribute('aria-labelledby','tab-recovery-title');
 dialog.innerHTML=`<div><header><strong id="tab-recovery-title">タブの保存と復元</strong><button type="button" aria-label="閉じる">×</button></header>
 <label><input type="checkbox"> 開いているタブをこのブラウザーに自動保存</label>
 <p>確定した設計とタブの並び、視点をまとめて記録します。練習用タブ、操作中のプレビュー、元に戻す履歴、上書き先は含みません。</p>
 <div data-actions></div><p role="status"></p><section></section>
 <small>最新 ${RECOVERY_SETS} 組まで保存します。サイトのデータを消すと記録も消えます。大切な設計はファイルにも保存してください。</small></div>`;
 const style=document.createElement('style');
 style.textContent=`
 #project-restore-previous:not([hidden]){display:inline-flex;font-size:12px;min-height:24px;height:auto;padding:3px 6px;background:#095d75;color:white;white-space:nowrap}
 #tab-recovery-dialog{width:min(540px,94vw);max-height:88dvh;max-width:94vw;margin:auto;padding:0;border:1px solid #598397;border-radius:14px;background:#f5fafc;color:#19394b;font:14px/1.6 system-ui;box-shadow:0 18px 56px #00162744}
 #tab-recovery-dialog::backdrop{background:#011b2a77}
 #tab-recovery-dialog>div{padding:18px;display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
 #tab-recovery-dialog :is(header,[data-actions],footer,label){display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0;padding:0;color:inherit;background:none;border:0;height:auto;min-height:0}
 #tab-recovery-dialog header{justify-content:space-between;font-size:18px}
 #tab-recovery-dialog input{width:18px;height:18px;accent-color:#026a7a}
 #tab-recovery-dialog :is(p,small){margin:0;color:#426178;font-size:13px}
 #tab-recovery-dialog article{border:1px solid #b5d4df;background:#fff;border-radius:9px;padding:12px;margin:0 0 9px;display:grid;gap:8px;overflow-wrap:anywhere}
 #tab-recovery-dialog button{color:#1a5068;background:#fff;border:1px solid #8eb8c9;border-radius:6px;min-height:34px;font:inherit;padding:4px 10px;cursor:pointer}
 #tab-recovery-dialog button[data-restore]{background:#046b7e;color:white;border-color:#046b7e}
 #tab-recovery-dialog button:hover{box-shadow:inset 0 0 0 1px #0ea3b2}
 #tab-recovery-dialog button:disabled{opacity:.5;cursor:default}
 #tab-recovery-dialog [role=status]{color:#9d4615}
 #tab-recovery-dialog [role=status]:empty{display:none}`;
 document.head.append(style);document.body.append(dialog);
 const check=dialog.querySelector('input'),status=dialog.querySelector('[role=status]'),list=dialog.querySelector('section');
 dialog.querySelector('header button').onclick=()=>dialog.close();
 const now=element('button','今すぐ記録',()=>flush(true)),remove=element('button','記録をすべて削除',()=>erase(null));
 dialog.querySelector('[data-actions]').append(now,remove);check.checked=enabled;now.disabled=!enabled;
 const connect=()=>db??=(openTabStore().catch(e=>{db=null;throw e;}));
 function error(e){
  const message=e.name==='QuotaExceededError'?'記録用の空き容量が足りません。古い記録を削除してください。':'タブの記録を利用できません。'+e.message;
  status.textContent=message;
  if(!dialog.open&&message!==warning)notify(message);
  warning=message;
 }
 async function refresh(){
  const heads=await (await connect()).list(),previous=heads.find(h=>h.id!==id);
  quick.hidden=!previous||!enabled||previous.rows.length<2||!!last.size;
  quick.textContent=previous?'前回のタブを復元（'+previous.rows.length+'）':'';
  trigger.title=previous?'前回のタブを復元できます':'タブの保存と復元';
  if(!dialog.open)return;
  list.replaceChildren();remove.disabled=!heads.length;
  if(!heads.length)list.append(element('p','復元できる記録はありません。'));
  for(const head of heads){
   const row=document.createElement('article'),footer=document.createElement('footer');
   row.append(element('strong',timeLabel(head.time)+'　'+head.rows.length+' タブ'+(id===head.id?'（作業中）':'')),
    element('p',head.rows.map(r=>(r.key===head.active?'▶ ':'')+(r.title||r.name||'無題')+(r.modified?' *':'')).join(' ／ ')));
   if(id!==head.id){
    const load=element('button','まとめて復元',()=>resume(head.id));load.dataset.restore=head.id;footer.append(load);
   }
   footer.append(element('button','削除',()=>erase(head.id)));row.append(footer);list.append(row);
  }
 }
 async function open(){
  if(!dialog.open)dialog.showModal();
  status.textContent=warning;await refresh().catch(error);
 }
 async function resume(key){
  if(busy)await busy;
  dialog.close();
  if(!ready())return notify('編集中の操作を終了してから、タブを復元してください。');
  try{
   const data=await (await connect()).load(key);
   await restore(data);
   quick.hidden=true;notify(data.head.rows.length+' タブを復元しました。保存先は「名前を付けて保存」で選び直せます。');
   schedule();
  }catch(e){notify('タブの復元を中止しました。'+e.message);}
 }
 async function erase(key){
  if(!confirm(key?'このタブの記録を削除しますか？':'このブラウザーにあるタブの記録をすべて削除しますか？'))return;
  try{
   clearTimeout(timer);if(busy)await busy;
   await (await connect()).remove(key);
   if(!key||key===id){last=new Map();signature=undefined;}
   status.textContent=enabled?'削除しました。次の編集や視点変更で新しい記録を作ります。':'削除しました。';
   await refresh();
  }catch(e){error(e);}
 }
 async function save(manual){
  const snapshot=read();
  if(!snapshot){if(manual)status.textContent='編集を確定してから記録してください。';else schedule();return;}
  let plan=recoveryPlan(id,snapshot,last);
  if(plan.signature!==signature||plan.changes.size||manual){
   if(plan.head.rows.length||last.size){
    const store=await connect();
    if(!await store.save(plan.head,plan.changes)){
     plan=recoveryPlan(id,snapshot);
     if(!await store.save(plan.head,plan.changes))throw Error('もう一度記録してください。');
    }
   }
   last=plan.fingerprints;signature=plan.signature;warning='';
   if(last.size)quick.hidden=true;
   if(manual)status.textContent=last.size?last.size+' タブを記録しました。':'記録する設計がありません。';
   if(dialog.open||!last.size)await refresh();
  }
 }
 async function flush(manual=false){
  clearTimeout(timer);queuedAt=0;if(!enabled)return;
  if(busy){again=true;await busy;if(manual)return flush(true);return;}
  busy=save(manual).catch(error);
  try{await busy;}finally{busy=null;if(again){again=false;schedule();}}
 }
 function schedule(){
  if(!enabled)return;
  // Keep capturing confirmed geometry during a long orbit or sketch.
  if(!queuedAt)queuedAt=Date.now();
  clearTimeout(timer);timer=setTimeout(()=>flush(),Math.max(0,Math.min(850,5000+queuedAt-Date.now())));
 }
 check.onchange=()=>{
  enabled=check.checked;now.disabled=!enabled;
  try{localStorage.setItem(preference,enabled?'on':'off');}catch{}
  status.textContent=enabled?'自動保存をオンにしました。':'自動保存を停止しました。既存の記録は残ります。';
  if(enabled)schedule();else clearTimeout(timer);
  refresh().catch(error);
 };
 watch(schedule);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});
 window.addEventListener('pagehide',()=>flush());
 if(enabled){refresh().catch(e=>{status.textContent=e.message;});schedule();}
 return {schedule};
}
