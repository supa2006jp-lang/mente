import {el,button,row,stack,card,select,field,note,heading,input,table} from './design-controls.js';

import {fitContext,gradeFit,contextLabel,orientations,featureConditions,commandConditions} from './trial-fit-profile.js';
const preferences=new Map();
export const ratingStorage='forma.design-print-ratings.v1';
const storage=ratingStorage;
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
 return rows.filter(r=>r&&r.key===key&&r.kind===kind&&Object.hasOwn(ratingNames,r.rating)&&Number.isFinite(r.value)&&r.value>=shape[2]&&r.value<=shape[3]);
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
 try{const rows=JSON.parse(localStorage.getItem(storage)||'[]');return Array.isArray(rows)?rows:[];}
 catch{return [];}
}
function write(rows){
 try{localStorage.setItem(storage,JSON.stringify(rows));return true;}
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
  const context=commandConditions(dialog,kind,profile,preferences.get(kind));
  const {records:samples,match}=gradeFit(fitSamples(rows,profile,kind),context),advice=suggestion(samples,kind);
  if(!advice||advice.value===null)continue;
  const value=toField(kind,advice.value),orientation=samples.at(-1)?.context?.orientation;
  if(prior?.dataset.fitTip===kind+value&&prior.input===ctrl&&prior.dataset.conditions===JSON.stringify(context))return;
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
  const tip=el('div',null,'design-rescue');tip.dataset.fitTip=kind+value;tip.input=ctrl;tip.dataset.conditions=JSON.stringify(context);tip.title='参照した記録　'+contextLabel(samples.at(-1).context)+'（mm）';
  tip.append(el('span',name+' ・ 印刷記録 '+samples.length+' 件からの候補'+(match==='similar'?'（近い条件）':'')+(orientation?'・'+orientations[orientation]:'')),use);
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
  type.setAttribute('aria-label','加工');
  const label=el('span'),hint=el('small'),info=stack();
  const contextual=el('details'),shapeSummary=el('summary','球径・軸径・壁厚・印刷方向');
  const ball=input('number','',{min:.001,max:1000,step:'any',placeholder:'任意'});
  const shaft=input('number','',{min:.001,max:1000,step:'any',placeholder:'任意'});
  const wall=input('number','',{min:.001,max:500,step:'any',placeholder:'任意'});
  const direction=row();
  const radios=Object.entries(orientations).map(([id,text])=>{
   const c=input('radio',id,{name:'dd-fit-direction',checked:id==='unknown'});
   direction.append(field(text,c));return c;
  });
  const ballField=field('球径 mm',ball);
  const shaftField=field('軸径 mm',shaft);
  const hintCondition=el('small');
  contextual.append(shapeSummary,stack(row(ballField,shaftField,field('壁厚 mm',wall)),el('b','軸・差し込み方向とプレートの関係'),direction,el('small','縦向きはプレートに垂直です。積層ピッチは印刷条件を使います。寸法を空欄にすると未指定になります。')));
  const conditions=()=>fitContext({ball:ball.valueAsNumber,shaft:shaft.valueAsNumber,wall:wall.valueAsNumber,
   orientation:radios.find(c=>c.checked)?.value,layer:p.layerHeight});
  contextual.append(row(button('この条件で加工の候補を表示',()=>{
   if([ball,shaft,wall].some(c=>!c.reportValidity()))return;
   preferences.set(type.value,conditions());show();status('この設計での候補を更新しました。加工時は画面上の寸法を優先します。');
  })));
  const show=(initial=false)=>{
   const kind=type.value,[,caption,min,max,start]=fitTypes[kind];
   const rows=fitSamples(read(),p,kind);
   if(initial){
    const latest=api.features().slice().reverse().find(f=>f.spec?.type===kind&&f.spec.pinStyle!=='b4');
    const seed=featureConditions(kind,latest?.spec,p);
    const pref=preferences.get(kind)||{};
    ballField.hidden=kind!=='ballJoint';ball.value=kind==='ballJoint'?seed.ball??pref.ball??'':'';
    shaft.value=seed.shaft??pref.shaft??'';wall.value=seed.wall??pref.wall??'';
    const dir=pref.orientation||'unknown';
    radios.forEach(c=>{c.checked=c.value===dir;});
   }
   const context=conditions(),{records,match}=gradeFit(rows,context),candidate=suggestion(records,kind);
   hintCondition.textContent='条件（mm）　'+contextLabel(context);
   const from=printedValue(api,kind);
   amount.min=kind==='thread'?-max:min;amount.max=kind==='thread'?-min:max;
   if(initial)amount.value=String(toField(kind,from??records.at(-1)?.value??start));
   label.textContent=caption+' (mm)';
   hint.textContent=(from==null?'前回の記録または参考値です。':'モデル内の最後の該当寸法です。')+'実際に印刷した数値を入力してください。';
   info.replaceChildren();
   if(!candidate)info.append(note(rows.length?'近い条件の記録がありません。今回の結果を記録してください。':'ここに次回の寸法候補が表示されます。'));
   else{
    const proposal=candidate.value==null?candidate.why:'次回の候補　'+toField(kind,candidate.value)+' mm　'+candidate.why;
    info.append(note(proposal+'\n'+(match==='exact'?'一致した条件':'近い条件・一部未指定を含む')+'　'+records.length+' 件を使用'+(match==='similar'?'　参照条件　'+contextLabel(records.at(-1).context):''),candidate.value==null));
   }
   if(rows.length)info.append(el('h4','最近の記録'),
    table(['条件（mm）','印刷した寸法','結果',''],rows.slice(-6).reverse().map(r=>[
     stack(el('small',new Date(r.time).toLocaleString('ja-JP')),el('span',contextLabel(r.context))),toField(kind,r.value)+' mm',ratingNames[r.rating],button('記録を削除',()=>{
      if(!write(read().filter(entry=>entry?.id!==r.id))){status('記録を削除できませんでした。',true);return;}
      show();status('選択した記録を削除しました。');
     })
    ])));
  };
  type.onchange=()=>show(true);
  for(const c of [ball,shaft,wall,...radios])c.oninput=()=>show();
  const controls=Object.entries(ratingNames).map(([rating,text])=>button(text,()=>{
   if(!amount.reportValidity()||[ball,shaft,wall].some(c=>!c.reportValidity()))return;
   const value=toField(type.value,amount.valueAsNumber);
   const entry={id:crypto.randomUUID(),time:Date.now(),kind:type.value,key,rating,value,context:conditions()};
   if(!write([...read(),entry])){status('このブラウザーに保存できません。',true);return;}
   preferences.set(type.value,entry.context);show();status('「'+text+'」を記録しました。次にこの加工を開くと寸法候補が出ます。');
  },rating==='ok'?'primary':''));
  view.append(heading('印刷した部品のはめ合い',profile),
   card(row(field('加工',type)),row(label,amount),hint,contextual,hintCondition,row(...controls)),info,
   el('small','同じプリンター・材料・ノズルの記録から、次の試作値を提案します。記録はこのブラウザーに保存し、適用するまでモデルの寸法は変えません。'));
  amount.setAttribute('aria-label','印刷した寸法 (mm)');show(true);
 });
 window.addEventListener('forma-design-replaced',()=>preferences.clear());
 const observe=dialog=>{
  if(!dialog.matches('dialog')||dialog.id==='design-desk')return;
  const refresh=()=>{if(dialog.open)attachTip(dialog,api.profile());};
  new MutationObserver(refresh).observe(dialog,{attributes:true,attributeFilter:['open','data-workshop']});
  dialog.addEventListener('change',()=>queueMicrotask(refresh));
  dialog.addEventListener('close',()=>dialog.querySelector('[data-fit-tip]')?.remove());
 };
 document.querySelectorAll('dialog').forEach(observe);
 new MutationObserver(records=>{for(const r of records)for(const d of r.addedNodes)if(d instanceof HTMLDialogElement){observe(d);if(d.open)attachTip(d,api.profile());}}).observe(document.body,{childList:true});
}
