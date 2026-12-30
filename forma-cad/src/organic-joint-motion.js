import {Box3,Matrix4,Vector3} from 'three';
import {sculptTree} from './sculpt-surface.js';
import {printPlacementMatrix} from './print-layout.js';
import {block,button,group,note,range,select,safe} from './organic-fields.js';
import {axisOf} from './organic-articulation-plan.js';

const identity=()=>new Matrix4();
const shift=p=>identity().makeTranslation(...p);
function jointTransform(q,angle){
 const face=new Vector3().setComponent(axisOf(q.facing),q.facing[1]==='+'?1:-1);
 const spin=new Vector3(...q.n).cross(face).normalize();
 return shift(q.center).multiply(identity().makeRotationAxis(spin,angle*Math.PI/180)).multiply(shift(q.center.map(x=>-x)));
}
export function sampleAngles(plan,name){
 return plan.map(q=>{
  const left=q.center[0]>0;
  if(name==='start')return 0;
  switch(q.kind){
   case 'shoulder':return q.facing==='z-'?82:0;
   case 'elbow':return name==='sit'?54:name==='walk'?(left?10:42):7;
   case 'hip':return name==='sit'?86:name==='walk'?(left?22:-13):0;
   case 'knee':return name==='sit'?86:name==='walk'?(left?6:24):0;
   case 'ankle':return name==='walk'?(left?16:-20):0;
   case 'neck':return name==='sit'?10:0;
   default:return 0;
  }
 });
}
export function jointTransforms(data,angles){
 const {outputs,analysis:{organic:info}}=data;
 const plan=info.articulations;
 const joints=new Map(plan.map(q=>[q.order,q]));
 const world=new Map([[0,identity()]]),base=new Map();
 function pose(id,depth=0){
  if(world.has(id))return world.get(id);
  const q=joints.get(id);
  if(!q||depth>plan.length)throw Error('関節のつながりを確認してください。');
  const pos=pose(q.parent??q.index,depth+1).clone().multiply(jointTransform(q,angles[id-1]||0));
  world.set(id,pos);return pos;
 }
 for(const [i,plate] of (info.packing?.plates||[]).entries()){
  for(const p of plate.placements){
   const matrix=printPlacementMatrix(p).invert().multiply(shift([-i*info.packing.pitch,0,0]));
   for(const id of p.members)base.set(id,matrix);
  }
 }
 return outputs.map(o=>{
  const section=info.partNames.find(a=>a.id===o.id).section.charCodeAt(0)-65;
  return pose(section).clone().multiply(base.get(o.id)||identity());
 });
}
// Only view transforms are changed. Never mutate the output topology or
// typed arrays that will be passed back to the feature document.
const trees=new WeakMap();
function treeFor(o){
 if(!trees.has(o)){
  const tree=sculptTree({vertices:Array.from(o.vertices),triangles:Array.from(o.triangles)});
  tree.geometry.boundsTree=tree;trees.set(o,tree);
 }
 return trees.get(o);
}
export function touchingSections(data,mats){
 const info=data.analysis.organic;
 const rows=data.outputs.map((o,i)=>{
  const tree=treeFor(o),box=tree.getBoundingBox(new Box3()).applyMatrix4(mats[i]);
  return {tree,box,mat:mats[i],key:info.partNames.find(a=>a.id===o.id).section};
 });
 const collisions=new Set();
 for(let i=0;i<rows.length;i++)for(let j=0;j<i;j++){
  const a=rows[i],b=rows[j];
  if(a.key===b.key||!a.box.intersectsBox(b.box))continue;
  const transform=a.mat.clone().invert().multiply(b.mat);
  if(a.tree.intersectsGeometry(b.tree.geometry,transform))collisions.add(info.sectionTitles[b.key]+' × '+info.sectionTitles[a.key]);
 }
 return [...collisions];
}
const rig=plan=>JSON.stringify(plan.map(p=>[p.name,p.axis,p.facing,p.parent??p.index]));
export function bendViews(s,plan){
 const key=rig(plan),all=s.bendViews;
 return Array.isArray(all)?all.filter(p=>p?.key===key&&typeof p.name==='string'&&p.name.length<=32&&
  p.angles?.length===plan.length&&Array.isArray(p.angles)&&p.angles.every(n=>Number.isFinite(n)&&Math.abs(n)<=90)).slice(0,16):[];
}
export function keepAngles(s,plan,angles,name){
 const value=String(name||'').trim().slice(0,32);
 if(!value)throw Error('姿勢の名前を入力してください。');
 const bank=bendViews(s,plan);
 if(bank.some(q=>q.name===value))throw Error('同じ名前があります。別名で保存してください。');
 if((s.bendViews?.length||0)>=16)throw Error('角度は16件までです。不要な姿勢を外してください。');
 (s.bendViews??=[]).push({name:value,key:rig(plan),angles:[...angles]});
}
export function motionTools(t,ui){
 let data=null,angles=null,index=0;
 function apply(center=false){
  if(!data)return;
  const matrices=angles?jointTransforms(data,angles):data.outputs.map(identity);
  ui.view.posed(matrices,center);
  const status=ui.el('[data-bend-status]');if(status)status.textContent='';
 }
 function show(proof,reframe=false){
  const area=ui.el('[data-motion]');
  if(!area||!proof?.analysis?.organic?.articulations?.length)return;
  const plan=proof.analysis.organic.articulations;
  if(data!==proof){data=proof;angles=null;index=Math.min(t.ballIndex||0,plan.length-1);}
  const idx=plan[index];
  const examples=ui.shape().figureGuide==='stance';
  const s=ui.shape(),saved=Array.isArray(s.bendViews)?s.bendViews.slice(0,16):[];
  const compatible=new Set(bendViews(s,plan));
  const anglesList=saved.map((p,i)=>group(button('bend-recall-'+i,safe(String(p?.name||'姿勢').slice(0,32)),false,compatible.has(p)?'':'disabled')+
   button('bend-remove-'+i,'外す'))+(compatible.has(p)?'':note('関節の構成が違うため呼び出せません。'))).join('');
  const store=(!angles&&!saved.length)?'':'<details class="og-bend-bank" '+(t.bendOpen?'open':'')+'><summary>角度の保存と呼び出し（'+saved.length+'件）</summary>'+
   (angles?group('<label>姿勢の名前<input type="text" data-opt="bendName" maxlength="32" value="'+safe(t.bendName||'')+'"></label>'+button('bend-save','角度を保存')):'')+
   anglesList+note('モデルの作成・更新後に保存されます。同じ種類・方向・順番の関節で使えます。')+'</details>';
  area.innerHTML=block('組み立てて確認',group(button('bend-start','組んだ形',!!angles&&angles.every(n=>n===0))+
    (proof.analysis.organic.packing?button('bend-bed','印刷配置',!angles):''))+
    (examples?group(button('bend-stand','立つ')+button('bend-sit','座る')+button('bend-walk','歩く')):'')+
    (angles?select('bendSelect','動かす関節',index,plan.map((q,k)=>[k,q.name]))+
     range('bendAngle',safe(idx.name),angles[index],-90,90,1,'°')+
     group(button('bend-test','この姿勢の接触を確認'))+'<p data-bend-status aria-live="polite"></p>':'')+
    store+note('動きの確認用です。表示用の角度は作成時の形や印刷配置に影響しません。'));
  if(reframe&&angles)apply(true);
 }
 function option(k,v){
  if(k==='bendName')t.bendName=v;
  else if(k==='bendSelect'){index=+v;show(data);}
  else if(k==='bendAngle'){
   angles[index]=+v;ui.el('[data-out=bendAngle]').textContent=v+'°';apply();
  }else return false;
  return true;
 }
 function action(k){
  if(!data||!k.startsWith('bend-'))return false;
  const mode=k.slice(5);
  if(mode==='save'||mode.startsWith('recall-')||mode.startsWith('remove-')){
   const plan=data.analysis.organic.articulations;
   const at=+mode.split('-')[1],picked=ui.shape().bendViews?.[at];
   t.bendOpen=true;
   if(mode==='save'){
    ui.metadata(s=>keepAngles(s,plan,angles,t.bendName));t.bendName='';
   }else if(mode.startsWith('recall-')){
    if(!bendViews(ui.shape(),plan).includes(picked))throw Error('関節の構成が違うため呼び出せません。');
    angles=[...picked.angles];apply(true);
   }else if(Number.isInteger(at)&&at>=0&&at<ui.shape().bendViews?.length)ui.metadata(s=>{s.bendViews.splice(at,1);});
   show(data);
  }else if(mode==='test'){
   const hits=touchingSections(data,jointTransforms(data,angles)),host=ui.el('[data-bend-status]');
   host.textContent=hits.length?'接触候補　'+hits.join('、'):'この姿勢の表面に交差は見つかりませんでした。';
   host.dataset.error=String(!!hits.length);
  }else{
   angles=mode==='bed'?null:sampleAngles(data.analysis.organic.articulations,mode);
   apply(true);show(data);
  }
  return true;
 }
 return {action,option,show,reset(){data=null;angles=null;}};
}
