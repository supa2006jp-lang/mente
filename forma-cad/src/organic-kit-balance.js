import {masses,surfaceArea,weightControls} from './organic-part-mass.js';
import {massProperties} from './organic-analysis.js';
import {balanceReport} from './balance.js';
import {assemblyParts,inspectMotion} from './organic-kit-motion.js';
import {canWiden,widenFeet} from './organic-kit-stance.js';

export function kitBalance(data,settings){
 return weighAssembly(assemblyBodies(data),settings);
}
function assemblyBodies(data){
 // Always use finished solids in their fitted pose, never plate positions,
 // equal weights per part, or the bounding-box centre of a prop.
 return assemblyParts(data,Float64Array).map(p=>({
  id:p.id,name:p.name,...massProperties(p),area:surfaceArea(p),vertices:p.vertices
 }));
}
function weighAssembly(parts,settings){
 const custom=settings?masses(parts,settings):null;
 const check=balanceReport(parts,custom||undefined);
 const goals=parts.filter(p=>check.contacts.includes(p.id));
 return {...check,custom:!!custom,measured:custom?.measured,count:parts.length,feet:goals.map(p=>p.hull),names:goals.map(p=>p.name)};
}
export function saferFooting(before,after){
 return Number.isFinite(after.margin)&&after.margin>0&&after.margin>(before.margin??0)+.05&&after.angle>(before.angle??0);
}
const mm=x=>Number.isFinite(x)?x.toFixed(2)+' mm':'不明';
function show(host,r,prior){
 host.replaceChildren();
 const say=(t,tag='p')=>{const el=document.createElement(tag);el.textContent=t;host.append(el);};
 const state=!r.stable?'転倒の恐れあり':r.angle<6?'余裕が小さめ':'重心は接地範囲内';
 const pts=[...r.polygon,r.center],bounds=[0,1].map(j=>[Math.min(...pts.map(p=>p[j])),Math.max(...pts.map(p=>p[j]))]);
 const k=Math.min(225/Math.max(1,bounds[0][1]-bounds[0][0]),111/Math.max(1,bounds[1][1]-bounds[1][0]));
 const map=(p,j)=>[130,70][j]+(p[j]-(bounds[j][0]+bounds[j][1])/2)*k*(j?-1:1);
 const poly=(a,c)=>'<polygon fill="'+c+'" stroke="#176c68" stroke-width="1.4" points="'+a.map(p=>map(p,0)+','+map(p,1)).join(' ')+'"/>';
 const canvas=document.createElement('div');
 canvas.innerHTML='<svg viewBox="0 0 260 150" role="img" aria-label="上から見た接地範囲と重心。下が正面" style="display:block;background:#f4fbfc;border-radius:8px;max-width:100%;height:150px;margin:auto">'+
  poly(r.polygon,'#d6ecea')+r.feet.map(f=>poly(f,'#79beb5')).join('')+
  '<circle cx="'+map(r.center,0)+'" cy="'+map(r.center,1)+'" r="5" fill="#c34119" stroke="white" stroke-width="2"/>'+
  '<text x="130" y="145" font-size="11" text-anchor="middle" fill="#185764">正面</text></svg>';
 say(state+' ・ '+r.count+'部品で計算','strong');host.append(canvas);
 say('● 赤は重心、緑は支えられる範囲。接地は'+r.names.join('、')+'です。','small');
 if(prior)say('調整前 '+mm(prior.margin)+' → 調整後 '+mm(r.margin),'strong');
 say(r.margin==null?r.reason:'端までの余裕 '+mm(r.margin)+' ／ 傾きの目安 '+r.angle.toFixed(1)+'°');
 say('重心 XYZ　'+r.center.map(x=>x.toFixed(2)).join('、')+' mm','small');
 say((r.custom?'重量設定を反映　合計 '+r.total.toFixed(2)+' g ・ 実測 '+r.measured+' 部品。':'組み立てた基本姿勢を同じ密度で計算します。')+'マイナスは範囲の外です。傾きは静止時の概算で、充填率や関節の緩みで変わります。','small');
}
export function balancePanel({target,action,ui,s,data,current,signal,revise,resume}){
 const box=document.createElement('details');box.className='od-fits';box.dataset.kitBalance='';
 box.innerHTML='<summary>着せ替え後の転倒チェック</summary><div data-stability></div><p role="status"></p>'+
  '<details data-weights><summary>充填率・実測重量</summary><div></div></details><button type="button" data-fit-feet>足の位置と大きさを自動調整</button>';
 target.append(box);
 const chart=box.querySelector('[data-stability]'),fit=box.querySelector('button'),note=box.querySelector('p');
 // Only the weights change as a number is typed. Avoid rebuilding the
 // fitted meshes, volumes, surface areas and centroids on each keystroke.
 let report,prior,local,items;
 const bodies=()=>items??=assemblyBodies(data);
 const mass=box.querySelector('[data-weights]');
 const check=()=>{
  if(report&&prior===s.partWeights)return;
  prior=s.partWeights;local=prior;
  report=weighAssembly(bodies(),prior);
  show(chart,report,resume?.balance);
  if(!canWiden(s)){
   fit.hidden=true;
   note.textContent='自動調整は二足・四足で立つ動物で使えます。台座と手動関節を外してお試しください。';
  }else note.textContent='足裏を広げ、最も倒れやすい側へ寄せます。再計算で余裕が増えた場合だけ反映します。';
 };
 const weightChange=()=>{
  report=null;check();mass.open=false;
 };
 ui.host.addEventListener('organic-weight-change',weightChange,{signal});
 mass.ontoggle=()=>{
  if(!mass.open){local=prior;if(report)show(chart,report,resume?.balance);return;}
  try{
   check();
   weightControls(mass.querySelector('div'),bodies(),s.partWeights,w=>{
    ui.poseMetadata(o=>{if(w)o.partWeights=w;else delete o.partWeights;});
    report=null;check();
   },w=>{local=w;show(chart,weighAssembly(bodies(),w),resume?.balance);});
  }catch(e){note.textContent=e.message;}
 };
 box.ontoggle=()=>{if(box.open)try{check();}catch(e){note.textContent=e.message;fit.hidden=true;}};
 if(resume?.balance){box.open=true;box.scrollIntoView({block:'nearest'});}
 action(fit,async()=>{
  try{
   check();
   if(mass.open&&JSON.stringify(local??null)!==JSON.stringify(prior??null))throw Error('「重さを反映」を押してから足裏を調整してください。');
   const next=structuredClone(s);
   next.kit.stance=widenFeet(s,report);
   if(JSON.stringify(next.kit.stance)===JSON.stringify(s.kit.stance))throw Error('足裏の調整は上限です。台座もご検討ください。');
   note.textContent='接地範囲を広げ、全パーツを再計算しています…';
   const out=await ui.assemble(next,signal,p=>{if(current()&&p.stage)note.textContent=p.stage;});
   if(!current())return;
   const after=kitBalance(out,s.partWeights);
   if(!saferFooting(report,after))throw Error('安定性を改善できなかったので元の形を維持しました。台座もご検討ください。');
   const scene=await inspectMotion(assemblyParts(out),{current});
   if(!current())return;
   if(scene.alerts.length)throw Error('調整後に差し込み時の干渉候補があるため、足は変更していません。');
   revise(next.kit,{balance:{margin:report.margin}});
  }catch(e){if(current())note.textContent=e.message||'足の調整を中止しました。';}
 });
}
