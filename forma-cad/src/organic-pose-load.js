import {payloadControls} from './organic-pose-payload.js';
import {Vector3} from 'three';
import {dimensions} from './organic-articulation-plan.js';

const gravity=.00980665; // newtons per gram
export function trialTorque(grams,arm){
 if(![grams,arm].every(x=>Number.isFinite(x)&&x>0&&x<=1e6))throw Error('重りの質量と、関節の中心からの水平距離を入力してください。');
 return grams*arm*gravity;
}

// Approximate static, vertical reactions. Mean value coordinates on the
// support polygon are positive and reproduce the projected centre of mass:
// both total force and both in-plane moments then balance. The split between
// several feet is not unique. Do not guess it for an unstable pose.
export function floorReactions(bodies,r){
 if(!r.stable||r.polygon.length<3)return [];
 const [cx,cy]=r.center,n=r.polygon.length;
 const v=r.polygon.map(([x,y])=>{
  const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy);return [dx/d,dy/d,d];
 });
 const tan=v.map(([x,y],i)=>{
  const [a,b]=v[(i+1)%n],s=x*b-y*a,c=x*a+y*b;
  return c<0?(1-c)/Math.max(1e-15,s):s/(1+c);
 });
 const w=v.map((p,i)=>(tan[(i+n-1)%n]+tan[i])/p[2]),sum=w.reduce((a,b)=>a+b,0);
 const at=new Map(r.polygon.map(([x,y],i)=>[[x,y].join(),i]));
 const indices=Array.from({length:n},()=>new Set());
 for(const [i,p] of bodies.entries()){
  const a=p.vertices;
  for(let j=0;j<a.length;j+=3){
   const t=at.get([a[j],a[j+1]].join());if(t!=null)indices[t].add(i);
  }
 }
 if(indices.some(h=>!h.size)||!(sum>0))return [];
 return indices.flatMap((set,t)=>[...set].map(i=>({i,point:r.polygon[t],grams:r.total*w[t]/sum/set.size})));
}

export function loadLevel(torque,hold){
 if(!Number.isFinite(hold)||hold<=0)return 'unknown';
 return torque>hold?'over':torque>=.7*hold?'near':'ok';
}
export function loadSignature(parts){
 return JSON.stringify(parts.filter(p=>p.joint).map(p=>{
  const j=dimensions(p.joint.spec);
  return [p.key,p.joint.parent,j.kind,j.axis,j.facing,j.center,j.diameter,j.mouth,j.seat,j.depth,j.wall,j.stem,j.window,j.slits];
 }));
}
const colors={unknown:'#939ca5',ok:'#159362',near:'#e9ab20',over:'#d94a3d'};
const labels={unknown:'未測定',ok:'余裕あり',near:'余裕小',over:'保持を超過'};

export function jointLoads(parts,matrices,bodies,r,limits={}){
 const byKey=new Map(parts.map((p,i)=>[p.key,i]));
 const rows=new Map();
 for(const [i,p] of parts.entries())if(p.joint){
  const pivot=new Vector3(...p.joint.spec.center).applyMatrix4(matrices[i]);
  rows.set(i,{key:p.key,name:p.name,i,pivot,mx:0,my:0,grams:0,support:0});
 }
 function add(i,[x,y],m){
  for(let k=0;k<parts.length;k++){
   const p=parts[i];if(!p||p.key==='main')return;
   const row=rows.get(i);
   if(row){
    if(m>=0)row.grams+=m;else row.support-=m;
    row.mx-=(y-row.pivot.y)*m*gravity;
    row.my+=(x-row.pivot.x)*m*gravity;
   }
   i=byKey.get(p.joint?.parent||p.owner||'main');
  }
  throw Error('関節の取り付け先を確認してください。');
 }
 for(const [i,b] of bodies.entries())add(i,b.center,r.summary[i].mass);
 for(const q of r.payload||[])add(q.index,q.point,q.grams);
 const reactions=floorReactions(bodies,r);
 for(const {i,point,grams} of reactions)add(i,point,-grams);
 const palette=parts.map(()=>'#cbd5d8');
 for(const row of rows.values()){
  const torque=Math.hypot(row.mx,row.my),hold=limits[row.key],level=loadLevel(torque,hold);
  Object.assign(row,{torque,hold,level});palette[row.i]=colors[level];
 }
 return {rows:[...rows.values()],palette,reactions};
}

const fmt=v=>Number(v.toPrecision(3)).toString();
export function loadPanel(node,parts,bodies,spec,metadata,viewer,select,reset,payload){
 const signature=loadSignature(parts),stored=spec.holdingTorques;
 const limits=Object.create(null);
 if(signature===stored?.signature)for(const p of parts){
  const v=stored.values?.[p.key];
  if(p.joint&&Number.isFinite(v)&&v>0&&v<=1e7)limits[p.key]=v;
 }
 node.innerHTML='<strong>関節の負荷</strong><details data-props></details><p data-prop-compare hidden></p><p data-load-summary></p><small>回そうとする力（N·mm）を表示。緑は保持力の70%未満、黄は70〜100%、赤は超過、灰は未測定です。</small>'+
  '<div data-load-rows></div><div class="om-meter"><b data-load-for></b><small data-load-info></small>'+
  '<label>実測した保持トルク（N·mm）<input type="number" min="0" max="10000000" step="any" data-limit placeholder="空欄は未測定"></label>'+
  '<details><summary>重りと長さから換算</summary><small>試験片が滑り始めたときの重りと、関節の中心から重りまでの水平距離を入れます。棒の重さを除いた概算です。</small>'+
  '<div class="om-options"><label>重り g<input type="number" min="0" step="any" data-test-grams></label><label>水平距離 mm<input type="number" min="0" step="any" data-test-mm></label></div>'+
  '<button type="button" data-convert>換算して入力</button></details>'+
  '<button type="button" data-load-set>この関節に反映</button><small data-load-note role="status"></small></div>'+
  '<small>静止時の目安です。重さは「重さ」で実測値に変更できます。動きの勢い・摩擦・外からの支え・材質の強度は含みません。形状や印刷条件を変えたら再測定してください。</small>';
 const el=s=>node.querySelector(s),input=el('[data-limit]'),note=el('[data-load-note]'),buttons=[];
 let active=false,current,shown,pose,report;
 if(payload)payloadControls(el('[data-props]'),parts,payload.read,payload.write);
 else el('[data-props]').hidden=true;
 for(const p of parts.filter(p=>p.joint)){
  const b=document.createElement('button');b.type='button';b.dataset.load=p.key;
  b.innerHTML='<span></span><b></b><small></small>';b.firstElementChild.textContent=p.name;
  b.onclick=()=>{select.value=p.key;select.dispatchEvent(new Event('change'));};
  el('[data-load-rows]').append(b);buttons.push(b);
 }
 function render(){
  if(!active||!pose)return;
  const {palette,rows,reactions}=jointLoads(parts,pose,bodies,report,limits);
  viewer.shade(palette);
  const high=rows.filter(q=>q.level==='over').length;
  el('[data-load-summary]').textContent='合計 '+fmt(report.total)+' g'+(report.custom?' ・ 実測 '+report.measured+'部品':' ・ 密度 1.24 g/cm³ で概算')+
   (reactions.length?'。接地面から床の反力を推定。':'。支えが不安定なため、重力分のみ。')+(high?'　超過 '+high+'関節':'');
  current=rows.find(r=>r.key===select.value)||rows[0];
  const compare=el('[data-prop-compare]');compare.hidden=!report.load;
  if(report.load){
   const before=jointLoads(parts,pose,bodies,report.unloaded,limits).rows;
   const pairs=rows.map((row,k)=>({name:row.name,a:before[k].torque,b:row.torque}));
   const top=pairs.sort((a,b)=>Math.abs(b.b-b.a)-Math.abs(a.b-a.a))[0];
   const stability=r=>r.margin==null?'点・線の接地':(r.stable?'余裕 ':'転倒の恐れ ')+Number(r.margin.toFixed(2))+' mm';
   compare.textContent='持ち物 '+fmt(report.load)+' g を加えた変化　'+stability(report.unloaded)+' → '+stability(report)+
    '。負荷の変化が最大　'+top.name+' '+fmt(top.a)+' → '+fmt(top.b)+' N·mm';
  }
  for(const [i,b] of buttons.entries()){
   const r=rows[i],state=labels[r.level];
   b.setAttribute('aria-pressed',String(r===current));b.style.borderLeft='7px solid '+palette[r.i];
   b.children[1].textContent=fmt(r.torque);
   b.children[2].textContent=state+(r.hold?' '+Math.round(100*r.torque/r.hold)+'%':'');
  }
  if(shown!==current.key){
   input.value=current.hold??'';shown=current.key;note.textContent='';
   el('[data-test-grams]').value=el('[data-test-mm]').value='';
  }
  el('[data-load-for]').textContent=current.name+'　'+fmt(current.torque)+' N·mm';
  el('[data-load-info]').textContent='関節の先 '+fmt(current.grams)+' g'+(current.support>0?' ・ 床の反力 '+fmt(current.support*gravity)+' N':'');
 }
 el('[data-convert]').onclick=()=>{
  try{input.value=Number(trialTorque(el('[data-test-grams]').valueAsNumber,el('[data-test-mm]').valueAsNumber).toPrecision(7));note.textContent='「この関節に反映」で記録します。';}
  catch(e){note.textContent=e.message;}
 };
 el('[data-load-set]').onclick=()=>{
  if(!current)return;
  const v=input.valueAsNumber;
  if(input.validity.badInput||input.value!==''&&!(v>0&&v<=1e7)){note.textContent='0より大きい保持トルクを入力してください。';return;}
  if(!input.value)delete limits[current.key];else limits[current.key]=v;
  metadata(s=>{if(Object.keys(limits).length)s.holdingTorques={signature,values:{...limits}};else delete s.holdingTorques;});
  render();note.textContent='反映しました。モデルの作成・更新後に保存すると、開き直しても使えます。';
 };
 return {open(){active=true;shown=null;render();},close(){active=false;reset();},update(m,r){pose=m;report=r;render();}};
}
