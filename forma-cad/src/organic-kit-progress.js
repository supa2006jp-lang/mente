import {assemblyParts} from './organic-kit-motion.js';
import {download} from './organic-proof.js';

const storage='forma.organic.piece-state.v1';
export const states={todo:'未印刷',printed:'印刷済み',failed:'失敗'};
const stamp=p=>[p.key,p.geometry,p.seat||'',p.color.toLowerCase()].join('/');
const signature=r=>r.parts.find(p=>p.key==='main').geometry;
const token=(record,p)=>signature(record)+'/'+stamp(p);
function getState(){
 try{
  const a=JSON.parse(localStorage.getItem(storage)||'[]');
  if(Array.isArray(a))return new Map(a.filter(v=>Array.isArray(v)&&typeof v[0]==='string'&&Object.hasOwn(states,v[1])).slice(-1500));
 }catch{}
 return new Map();
}
export function progressRecord(record,values){
 return {format:'forma-organic-progress',version:1,body:signature(record),label:record.label,
  parts:record.parts.map(p=>({key:p.key,name:p.name,stamp:stamp(p),status:values.get(p.key)||'todo'}))};
}
export function restoreProgress(record,v){
 if(v?.format!=='forma-organic-progress'||v.version!==1||signature(record)!==v.body||!Array.isArray(v.parts)||v.parts.length>100)
  throw Error('同じ本体の Progress.json を選んでください。');
 const allowed=new Map(record.parts.map(p=>[p.key,stamp(p)])),res=new Map(),seen=new Set();
 for(const row of v.parts){
  if(!row||seen.has(row.key)||typeof row.status!=='string'||!Object.hasOwn(states,row.status))throw Error('部品の進捗を読み込めません。');
  seen.add(row.key);
  if(allowed.has(row.key)&&allowed.get(row.key)===row.stamp)res.set(row.key,row.status);
 }
 if(!res.size)throw Error('形と色が一致する部品がありません。');
 return res;
}
export function progressPanel({target,data,ui,record,action,signal,current,progress,getScene}){
 const box=document.createElement('details');box.className='od-fits od-piece-list';box.dataset.progressKit='';
 box.innerHTML='<summary>印刷進捗と再出力　<span></span></summary>'+
  '<small>同じ本体・取付部・形・色の部品は、この端末で進捗を引き継ぎます。ZIPを保存しても印刷済みにはなりません。</small>'+
  '<div class="od-choices"><button type="button" data-pick="todo">未印刷</button><button type="button" data-pick="failed">失敗だけ</button><button type="button" data-pick="pending">未印刷と失敗</button><button type="button" data-pick="clear">選択解除</button></div>'+
  '<div data-piece-list></div><div class="od-choices"><select data-select-plate aria-label="プレートで選択"></select>'+
  '<button type="button" data-mark-done>選択分を印刷済みに</button></div>'+
  '<button type="button" data-retry-print></button>'+
  '<div class="od-choices"><button type="button" data-save-state>進捗を保存</button><label class="od-tick">進捗を開く<input type="file" accept=".json" data-load-state></label></div><small role="status"></small>';
 target.append(box);
 const q=sel=>box.querySelector(sel),note=q('[role=status]'),list=q('[data-piece-list]'),exportBtn=q('[data-retry-print]'),plate=q('[data-select-plate]');
 const r=record(),all=assemblyParts(data),stored=getState(),values=new Map(),rows=[];
 for(const p of r.parts){
  const item=document.createElement('div'),label=document.createElement('label'),check=document.createElement('input'),select=document.createElement('select');
  const n=all.find(a=>a.key===p.key).plate;
  check.type='checkbox';check.dataset.pickPart=p.key;
  label.append(check,(n?'P'+n+'　':'')+p.name);select.setAttribute('aria-label',p.name+'の印刷状況');select.dataset.progressPart=p.key;
  for(const [key,v] of Object.entries(states))select.add(new Option(v,key));
  const key=token(r,p),state=stored.get(key)||'todo';
  check.checked=state!=='printed';values.set(p.key,state);
  rows.push({p,key,n,item,check,select});
  item.append(label,select);list.append(item);
  check.onchange=()=>render();
  select.onchange=()=>set(new Map([[p.key,select.value]]));
 }
 plate.add(new Option('プレートで選択',''));
 for(const n of [...new Set(rows.map(a=>a.n))].sort((a,b)=>a-b))if(n)plate.add(new Option('P'+n,String(n)));
 plate.hidden=plate.length<2;
 const selection=()=>rows.filter(a=>a.check.checked);
 function render(){
  let done=0,failed=0;
  for(const {p,item,select} of rows){
   const v=values.get(p.key);select.value=v;item.dataset.state=v;
   done+=Number(v==='printed');failed+=Number(v==='failed');
  }
  q('summary span').textContent=done+' / '+rows.length+' 完了 ・ 失敗 '+failed;
  const n=selection().length;
  q('[data-mark-done]').disabled=exportBtn.disabled=!n;
  exportBtn.textContent='選択した'+n+'部品を再配置・保存（ZIP）';
 }
 function set(v){
  const saved=getState();
  for(const {p,key,check} of rows)if(v.has(p.key)){
   const val=v.get(p.key);values.set(p.key,val);check.checked=val!=='printed';
   saved.delete(key);if(val!=='todo')saved.set(key,val);
  }
  render();note.textContent='';
  try{localStorage.setItem(storage,JSON.stringify([...saved].slice(-1500)));}
  catch{note.textContent='端末への記録に失敗しました。「進捗を保存」でファイルを保管してください。';}
 }
 for(const b of box.querySelectorAll('[data-pick]'))b.onclick=()=>{
  for(const {check,p} of rows)check.checked=b.dataset.pick==='pending'?values.get(p.key)!=='printed':values.get(p.key)===b.dataset.pick;
  render();
 };
 plate.onchange=()=>{if(plate.value)for(const a of rows)a.check.checked=a.n===+plate.value;plate.value='';render();};
 q('[data-mark-done]').onclick=()=>set(new Map(selection().map(a=>[a.p.key,'printed'])));
 const snapshot=()=>progressRecord(record(),values);
 q('[data-save-state]').onclick=()=>download(JSON.stringify(snapshot(),null,2),'Progress.json','application/json');
 q('[data-load-state]').onchange=async e=>{
  const file=e.target.files?.[0];e.target.value='';if(!file)return;
  try{
   if(file.size>250000)throw Error('Progress.json を選んでください。');
   const restored=restoreProgress(r,JSON.parse(await file.text()));
   if(!current())return;
   set(restored);note.textContent+=' 一致する'+restored.size+'部品の進捗を復元しました。';
  }catch(err){note.textContent=err.message||'進捗ファイルを確認してください。';}
 };
 action(exportBtn,async()=>{
  const chosen=selection().map(({p})=>({key:p.key,status:states[values.get(p.key)]}));
  if(!chosen.length)return;
  box.inert=true;
  try{
   const {deltaKit}=await import('./organic-kit-reprint.js');
   const out=await deltaKit({ui,data,record:record(),current,signal,progress:t=>{note.textContent=t;progress(t);},scene:getScene(),selection:chosen,tracking:snapshot()});
   if(!current())return;
   download(out.zip,'FORMA-再印刷-'+out.parts+'部品-'+out.plates+'枚.zip','application/zip');
   note.textContent=out.parts+'部品を'+out.plates+'枚に再配置して保存しました。'+(out.warnings?' 差し込み時の干渉候補を確認してください。':'');
   progress(note.textContent);
  }catch(e){note.textContent=e.message;throw e;}
  finally{box.inert=false;}
 });
 render();
 return {markAll(){set(new Map(rows.map(a=>[a.p.key,'printed'])));}};
}
