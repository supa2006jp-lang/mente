import {el,button,row,stack,card,select,field,note,heading,input,table} from './design-controls.js';

const storage='forma.design-print-ratings.v1';
// Store positive clearance magnitudes. The thread command alone uses a
// signed normal offset, converted at the input boundary.
export const fitTypes={
 ballJoint:['ボール接合','球と受けの片側すき間',.05,.8,.2,'#ball-joint-clearance'],
 offsetHinge:['ヒンジ接合','回転すき間',.2,.65,.3,'#part-workshop-dialog[data-workshop=offsetHinge] [data-key=clearance]'],
 cylinderHinge:['円柱ヒンジ蓋','軸の片側すき間',.25,1.5,.4,'#cylinder-hinge-radialGap'],
 snapLid:['被せ蓋','差し込みのすき間',.05,1,.25,'#snap-lid-clearance'],
 slideLid:['スライド蓋','蓋と溝の共通すき間',.05,1,.25,'#slide-lid-clearance'],
 dovetail:['蟻継ぎ','片側のすき間',.02,2,.3,'#part-workshop-dialog[data-workshop=dovetail] [data-key=clearance]'],
 bossJoint:['ボス接合','片側のすき間',.05,1,.2,'#boss-joint-clearance'],
 coilJoint:['コイル接合','かみ合わせのすき間',.05,2,.4,'#cad-jointGap'],
 thread:['ねじ','自動プル距離（マイナス値）',.001,1,.1,'#thread-pull-distance']
};
const ratingNames={tight:'きつい',ok:'ちょうどいい',loose:'緩い'};
const mm=x=>Number(x.toFixed(3));
const toField=(kind,n)=>kind==='thread'?-n:n;
function profileId(p){return JSON.stringify([p.printer.trim(),p.material.trim(),p.nozzleDiameter]);}
export function fitSamples(rows,profile,kind){
 const key=profileId(profile),shape=fitTypes[kind];
 return rows.filter(r=>r&&r.key===key&&r.kind===kind&&Object.hasOwn(ratingNames,r.rating)&&Number.isFinite(r.value)&&r.value>=shape[2]&&r.value<=shape[3]).slice(-30);
}
export function suggestion(entries,kind){
 const last=entries.at(-1);
 if(!last)return null;
 const [,,min,max]=fitTypes[kind],{value,rating}=last;
 if(rating==='ok')return {value,why:'直近の印刷でちょうどいい寸法'};
 const sign=rating==='tight'?1:-1;
 const side=entries.filter(r=>(r.value-value)*sign>0).reverse();
 const ok=side.find(r=>r.rating==='ok');
 const other=side.filter(r=>r.rating!=='ok'&&r.rating!==rating).sort((a,b)=>sign*(a.value-b.value))[0];
 let proposed=value+sign*(kind==='thread'?.02:.05),why=sign>0?'きつかったため、すき間を広げます':'緩かったため、すき間を狭めます';
 if(other){proposed=(value+other.value)/2;why='きつい値と緩い値の中間を提案します';}
 if(ok&&(!other||(other.value-ok.value)*sign>0)){proposed=ok.value;why='同じ印刷条件でちょうどよかった寸法';}
 proposed=mm(Math.max(min,Math.min(max,proposed)));
 if(proposed===value)return {value:null,why:'調整範囲の端です。材料や印刷条件を確認してください。'};
 return {value:proposed,why};
}
function read(){
 try{const rows=JSON.parse(localStorage.getItem(storage)||'[]');return Array.isArray(rows)?rows.slice(-400):[];}
 catch{return [];}
}
function write(rows){
 try{localStorage.setItem(storage,JSON.stringify(rows.slice(-400)));return true;}
 catch{return false;}
}
const keyFor={coilJoint:'jointGap',thread:'threadCylinderOffset',cylinderHinge:'radialGap'};
function printedValue(api,kind){
 for(let i=api.features().length-1;i>=0;i--){
  const s=api.features()[i].spec;
  if(s?.type!==kind||kind==='bossJoint'&&s.pinStyle==='b4')continue;
  const n=toField(kind,s[keyFor[kind]||'clearance']);
  if(Number.isFinite(n)&&n>=fitTypes[kind][2]&&n<=fitTypes[kind][3])return n;
 }
}
function attachTip(dialog,profile){
 const prior=dialog.querySelector('[data-fit-tip]');
 if(!dialog.open){prior?.remove();return;}
 const rows=read();
 for(const [kind,[name,,,,,selector]] of Object.entries(fitTypes)){
  const ctrl=dialog.querySelector(selector);
  if(!ctrl||kind==='bossJoint'&&dialog.querySelector('#boss-joint-pinStyle')?.value==='b4')continue;
  const samples=fitSamples(rows,profile,kind),advice=suggestion(samples,kind);
  if(!advice||advice.value===null)continue;
  const value=toField(kind,advice.value);
  if(prior?.dataset.fitTip===kind+value&&prior.input===ctrl)return;
  prior?.remove();
  const use=button(value+' mm を使う',()=>{
   if(!dialog.open||!ctrl.isConnected)return;
   if(kind==='thread'){
    const auto=dialog.querySelector('#thread-auto-pull');
    if(!auto.checked)auto.click();
   }
   if(ctrl.disabled){tip.firstChild.textContent='対象部品の選択とすき間設定を確認し、計算が終わってからもう一度押してください。';return;}
   const old=ctrl.value;ctrl.value=String(value);
   if(!ctrl.validity.valid){ctrl.value=old;tip.firstChild.textContent='この条件では使用できません。寸法範囲を確認してください。';return;}
   ctrl.dispatchEvent(new Event('input',{bubbles:true}));
   ctrl.dispatchEvent(new Event('change',{bubbles:true}));
   tip.firstChild.textContent='候補を入力しました。形状を確認してください。';use.hidden=true;
  });
  const tip=el('div',null,'design-rescue');tip.dataset.fitTip=kind+value;tip.input=ctrl;
  tip.append(el('span',name+' ・ 印刷記録 '+samples.length+' 件からの候補'),use);
  const entry=dialog.querySelector('.dialog-heading,h2,[data-role=title]');
  if(entry)entry.after(tip);else ctrl.closest('label')?.after(tip);
  return;
 }
 prior?.remove();
}
export function installLearning({api,register}){
 register('learning','印刷結果を記録',({view,status})=>{
  const p=api.profile(),key=profileId(p),profile=p.printer+' ／ '+p.material+' ／ ノズル '+p.nozzleDiameter+' mm';
  const available=Object.entries(fitTypes).map(([k,v])=>[k,v[0]]);
  const recent=api.features().slice().reverse().find(f=>Object.hasOwn(fitTypes,f.spec?.type)&&f.spec.pinStyle!=='b4');
  const type=select(available,recent?.spec.type),amount=input('number','',{step:'any',required:true});
  const label=el('span'),hint=el('small'),info=stack();
  const show=()=>{
   const kind=type.value,[,caption,min,max,start]=fitTypes[kind];
   const rows=fitSamples(read(),p,kind),candidate=suggestion(rows,kind);
   const from=printedValue(api,kind);
   amount.min=kind==='thread'?-max:min;amount.max=kind==='thread'?-min:max;
   amount.value=String(toField(kind,from??rows.at(-1)?.value??start));
   label.textContent=caption+' (mm)';
   hint.textContent=(from==null?'前回の記録または参考値です。':'モデル内の最後の該当寸法です。')+'実際に印刷した数値を入力してください。';
   info.replaceChildren();
   if(!candidate){info.append(note('ここに次回の寸法候補が表示されます。'));return;}
   const proposal=candidate.value==null?candidate.why:'次回の候補　'+toField(kind,candidate.value)+' mm　'+candidate.why;
   info.append(note(proposal,candidate.value==null),el('h4','最近の記録'),
    table(['日時','印刷した寸法','結果',''],rows.slice(-6).reverse().map(r=>[
     new Date(r.time).toLocaleString('ja-JP'),toField(kind,r.value)+' mm',ratingNames[r.rating],button('記録を削除',()=>{
      if(!write(read().filter(entry=>entry?.id!==r.id))){status('記録を削除できませんでした。',true);return;}
      show();status('選択した記録を削除しました。');
     })
    ])));
  };
  type.onchange=show;
  const controls=Object.entries(ratingNames).map(([rating,text])=>button(text,()=>{
   if(!amount.reportValidity())return;
   const value=toField(type.value,amount.valueAsNumber);
   const entry={id:crypto.randomUUID(),time:Date.now(),kind:type.value,key,rating,value};
   if(!write([...read(),entry])){status('このブラウザーに保存できません。',true);return;}
   show();status('「'+text+'」を記録しました。次にこの加工を開くと寸法候補が出ます。');
  },rating==='ok'?'primary':''));
  view.append(heading('印刷した部品のはめ合い',profile),
   card(row(field('加工',type)),row(label,amount),hint,row(...controls)),info,
   el('small','同じプリンター・材料・ノズルの記録から、次の試作値を提案します。記録はこのブラウザーに保存し、適用するまでモデルの寸法は変えません。'));
  amount.setAttribute('aria-label','印刷した寸法 (mm)');show();
 });
 const observe=dialog=>{
  if(!dialog.matches('dialog')||dialog.id==='design-desk')return;
  const refresh=()=>{if(dialog.open)attachTip(dialog,api.profile());};
  new MutationObserver(refresh).observe(dialog,{attributes:true,attributeFilter:['open','data-workshop']});
  dialog.addEventListener('change',event=>{
   if(['cad-command','boss-joint-pinStyle'].includes(event.target?.id))queueMicrotask(refresh);
  });
  dialog.addEventListener('close',()=>dialog.querySelector('[data-fit-tip]')?.remove());
 };
 document.querySelectorAll('dialog').forEach(observe);
 new MutationObserver(records=>{for(const r of records)for(const d of r.addedNodes)if(d instanceof HTMLDialogElement){observe(d);if(d.open)attachTip(d,api.profile());}}).observe(document.body,{childList:true});
}
