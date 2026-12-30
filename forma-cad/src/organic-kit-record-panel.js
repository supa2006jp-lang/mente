import {maskChoices} from './organic-mask-bank.js';
import {progressPanel} from './organic-kit-progress.js';
import {animalNames} from './organic-animals.js';
import {masks} from './organic-mounts.js';
import {parseRecord,readPrintRecord,recalledFits,kitRecord,differences} from './organic-kit-record.js';
import {download} from './organic-proof.js';

const storeKey='forma.organic.prints.v1';
export const recordFields='<details class="od-fits" data-print-record><summary>印刷済みの本体・取付寸法</summary>'+
 '<small>以前の記録か、印刷用ZIPを展開した中の Fit.json を選ぶと、同じ軸径とすき間を使えます。過去の着せ替えセットの .forma.json も使えます。</small>'+
 '<label class="od-inline">比較する記録<select data-prior-print></select></label>'+
 '<label>記録を読み込む<input type="file" accept=".json,.forma" data-read-print></label>'+
 '<div class="od-choices"><button type="button" data-apply-print>取付寸法を呼び戻す</button><button type="button" data-forget-print>一覧から外す</button></div>'+
 '<small data-print-message role="status"></small></details>';
function library(){
 try{
  const saved=JSON.parse(localStorage.getItem(storeKey));
  if(Array.isArray(saved))return saved.slice(0,8).flatMap(item=>{try{return [parseRecord(item)];}catch{return [];}});
 }catch{}
 return [];
}
const fitText=f=>'軸径 '+f.pin+'、長さ '+f.depth+'、片側 '+f.gap+' mm';
const nameOf=r=>r.label+' ・ '+r.parts.length+'部品 ・ '+new Date(r.date).toLocaleString('ja-JP',{dateStyle:'short',timeStyle:'short'});
export function recordPanel(body,prefs,ui){
 const el=sel=>body.querySelector(sel);
 const panel=el('[data-print-record]'),prior=el('[data-prior-print]'),read=el('[data-read-print]'),status=el('[data-print-message]');
 const adopt=el('[data-apply-print]'),forget=el('[data-forget-print]');
 const entries=prefs.printHistory??=library();
 let listener,serial=0;
 const current=()=>entries[+prior.value];
 function select(i){
  prior.replaceChildren(new Option('比較しない','-1'));
  for(const [j,item] of entries.entries())prior.add(new Option(nameOf(item),String(j)));
  prior.value=String(entries[i]?i:-1);
  const v=current();
  prefs.printIndex=+prior.value;adopt.disabled=forget.disabled=!v;
  status.textContent=v?fitText(v.common)+'。個別設定 '+Object.keys(recalledFits(v).fits).length+'件。':'分割した部品を確認した後で、この端末に記録できます。';
  listener?.();
 }
 function persist(){
  select(0);
  try{localStorage.setItem(storeKey,JSON.stringify(entries));return true;}
  catch{status.textContent+=' この端末に保存できません。Fit.json を保管してください。';return false;}
 }
 function remember(v){
  const item=parseRecord(v);
  // Repeated downloads of the same revision should not evict an older
  // printed size. Keep distinct labels for intentionally separate copies.
  const sameSet=r=>JSON.stringify([r.common,r.moving,r.adjust,r.parts]);
  const key=sameSet(item);
  const i=entries.findIndex(r=>r.label===item.label&&sameSet(r)===key);
  if(i>=0)entries.splice(i,1);
  entries.unshift(item);entries.length=Math.min(entries.length,8);
  return persist();
 }
 panel.oninput=e=>e.stopPropagation();
 panel.onchange=e=>e.stopPropagation();
 prior.onchange=()=>{serial++;select(+prior.value);};
 read.onchange=async()=>{
  const file=read.files?.[0],ticket=++serial;read.value='';if(!file)return;
  status.textContent='記録を確認しています…';
  try{
   if(file.size>96*1024*1024)throw Error('96 MB以下の記録か Fit.json を選んでください。');
   const v=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
   const record=await readPrintRecord(v,file.name.replace(/(?:\.forma)?\.json$/i,''));
   if(panel.isConnected&&ticket===serial)remember(record);
  }catch(e){if(ticket===serial)status.textContent=e instanceof SyntaxError?'記録を開けません。Fit.json を選び直してください。':e.message;}
 };
 forget.onclick=e=>{
  e.stopPropagation();if(!current())return;
  serial++;entries.splice(+prior.value,1);persist();
 };
 adopt.onclick=e=>{
  e.stopPropagation();if(!current()||ui.unavailable())return;
  const f=recalledFits(current()),val=k=>el('[data-val="'+k+'"]');
  val('kitPin').value=f.pin;val('kitDepth').value=f.depth;val('kitGap').value=f.gap;
  for(const row of body.querySelectorAll('[data-fit-id]')){
   const id=row.dataset.fitId,own=f.fits[id];
   row.querySelector('[data-own-fit]').checked=!!own;
   if(own)for(const [key,value] of Object.entries(own))val(id+'-'+key).value=value;
  }
  const tune=el('[data-kit-tune]');
  if(tune&&Number.isFinite(f.adjust)){
   tune.value=f.adjust;
   if(current().moving===el('[data-kit-moving]').value)tune.dispatchEvent(new CustomEvent('joint-settings',{detail:f.tuning}));
   else tune.dispatchEvent(new Event('change'));
  }
  val('kitPin').dispatchEvent(new Event('input',{bubbles:true}));
  status.textContent='寸法を入力しました。'+fitText(f)+'。分割設定を更新して、形状と取付部の一致を確認してください。';
 };
 select(prefs.printIndex??0);
 return {current,remember,listen(fn){listener=fn;},open(){panel.open=true;panel.scrollIntoView({block:'nearest'});prior.focus();}};
}
function button(host,key,label){
 const node=document.createElement('button');node.type='button';node.dataset[key]='';node.textContent=label;host.append(node);return node;
}
export async function printControls({target,records,action,s,data,ui,current,signal,progress,getScene}){
 if(!records)throw Error('印刷の記録を開き直してください。');
 const root=document.createElement('section');
 root.className='od-print-ledger';root.dataset.ledger='';
 root.innerHTML='<h4>印刷記録と変更部品</h4><label class="od-inline">記録の名前<input type="text" maxlength="64" data-print-name></label>'+
  '<div class="od-choices" data-record-actions></div><small>本体固定では選択した比較元と照合します。「比較しない」では今の本体を固定します。印刷済みとして記録すると全部品が完了になります。ZIP保存時は寸法記録だけを直近8件まで残します。</small>'+
  '<div data-delta-summary role="status"></div><div class="od-choices" data-export-actions></div>';
 const el=sel=>root.querySelector(sel),name=el('[data-print-name]'),status=el('[data-delta-summary]');
 const stamp=await kitRecord(s,data,'着せ替えセット',current);
 if(!current())return;
 name.value=[animalNames[s.animal]||'こぐま',s.quad?'四足':'',s.kit.moving?'可動':'',maskChoices(s,masks)[s.kit.mood],stamp.parts.length+'部品'].filter(Boolean).join(' ・ ');
 const record=()=>({...stamp,date:Date.now(),label:name.value.trim()||stamp.label});
 const buttons=el('[data-record-actions]');
 const lock=button(buttons,'lockBody','本体を固定して交換パーツを作る');
 const save=button(buttons,'rememberPrint','印刷済みとして記録');
 const get=button(buttons,'downloadPrint','Fit.json を保存');
 const choose=button(el('[data-export-actions]'),'pickPrint','比較元を選ぶ');
 const delta=button(el('[data-export-actions]'),'deltaPrint','変更分だけ保存（ZIP）');
 const show=()=>{
  if(!current())return;
  const ref=records.current();
  status.replaceChildren();
  const line=(text,type='p')=>{const node=document.createElement(type);node.textContent=text;status.append(node);};
  delta.hidden=true;status.dataset.warn='false';
  if(!ref){line('比較元を選ぶと、変更した部品だけを色別のプレートに並べて保存できます。');return;}
  const d=differences(ref,stamp);
  line('比較元　'+nameOf(ref),'small');
  line('変更・追加 '+d.changed.length+'部品 ／ 再利用 '+d.same.length+'部品','strong');
  for(const p of d.changed)line(p.name+'　'+p.why.join('・'),'small');
  if(d.removed.length)line('取り外しのみ　'+d.removed.map(p=>p.name).join('、'),'small');
  const warn=!d.bodySame||!!d.mounts.length;
  status.dataset.warn=String(warn);
  if(!d.bodySame)line('本体形状が変わりました。本体も再印刷の対象です。');
  if(d.mounts.length)line('取付部または取付先を要確認　'+d.mounts.map(p=>p.name).join('、'));
  if(!warn&&d.changed.length)line('本体形状と取付条件は記録と一致。実物のはめ合いは試し刷りで確認してください。');
  if(!d.changed.length)line('新しく印刷する部品はありません。');
  delta.hidden=!d.changed.length;
 };
 choose.onclick=e=>{e.stopPropagation();records.open();};
 action(lock,async()=>{
  const {lockedEditor}=await import('./organic-kit-lock.js');
  if(current())lockedEditor({s,data,ui,record,reference:records.current(),current,signal});
 });
 action(save,async()=>{tracker.markAll();progress(records.remember(record())?'全ての部品を印刷済みにしました。':'端末に保存できません。Fit.json と進捗を保存してください。');});
 action(get,async()=>download(JSON.stringify(record(),null,2),'Fit.json','application/json'));
 action(delta,async()=>{
  const reference=records.current(),next=record(),same=()=>current()&&reference===records.current();
  const {deltaKit}=await import('./organic-kit-reprint.js');
  const out=await deltaKit({ui,data,reference,record:next,current:same,signal,progress,scene:getScene()});
  if(!same())return;
  download(out.zip,'FORMA-変更分-'+out.parts+'部品-'+out.plates+'枚'+(out.review||out.warnings?'-要確認':'')+'.zip','application/zip');
  const ok=records.remember(next);
  progress('変更分 '+out.parts+'部品、'+out.plates+'枚を保存しました。'+(out.warnings?'干渉の候補があります。':'')+(out.review?'取付部を確認してください。':'')+(ok?'':'ZIP内の Fit.json を保管してください。'));
 });
 target.append(root);records.listen(show);show();
 const tracker=progressPanel({target,data,ui,record,action,signal,current,progress,getScene});
 return record;
}
