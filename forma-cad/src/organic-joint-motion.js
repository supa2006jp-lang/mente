import {moveFigure} from './organic-figure-reach.js';
import {poseScale,poseIndicator} from './organic-kit-pose-balance.js';
import {Box3,Matrix4,Vector3,Line3} from 'three';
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
function sides(plan,index){
 const moving=new Set([plan[index].order]);
 for(let n=0;n<plan.length;n++){
  const size=moving.size;
  for(const j of plan)if(moving.has(j.parent??j.index))moving.add(j.order);
  if(moving.size===size)break;
 }
 return moving;
}
// A moving child and everything carried by it are one rigid group. Contacts
// within that group, or within the fixed half, cannot limit this joint.
export function contactPoints(data,mats,index=null,first=false){
 const info=data.analysis.organic,moving=index==null?null:sides(info.articulations,index);
 const rows=data.outputs.map((o,i)=>{
  const tree=treeFor(o),key=info.partNames.find(a=>a.id===o.id).section;
  const group=key.charCodeAt(0)-65;
  return {mat:mats[i],tree,key,moves:moving?.has(group),bounds:tree.getBoundingBox(new Box3()).applyMatrix4(mats[i])};
 });
 const hits=[],seg=new Line3(),pos=new Vector3();
 for(let i=0;i<rows.length;i++)for(let k=0;k<i;k++){
  const a=rows[i],b=rows[k];
  if(a.key===b.key||moving&&a.moves===b.moves||!a.bounds.intersectsBox(b.bounds))continue;
  const rel=a.mat.clone().invert().multiply(b.mat);
  let count=0;
  a.tree.bvhcast(b.tree,rel,{intersectsTriangles(t,u){
   if(!t.intersectsTriangle(u,seg,true))return false;
   seg.getCenter(pos);
   if(seg.start.lengthSq()+seg.end.lengthSq()<1e-16){
    // Coplanar faces have no unique intersection segment.
    t.closestPointToPoint(u.a,pos);
    for(const p of [t.a,t.b,t.c])if(u.containsPoint(p)){pos.copy(p);break;}
   }
   const label=(info.sectionTitles?.[a.key]||a.key)+' × '+(info.sectionTitles?.[b.key]||b.key);
   const point=pos.applyMatrix4(a.mat).toArray();
   hits.push({label,point});
   count++;
   return first||count>=12;
  }});
  if(first&&hits.length)return hits;
 }
 return hits;
}
export async function scanMotion(data,angles,index,{active=()=>true,progress=()=>{},yieldUI=()=>new Promise(r=>setTimeout(r,1))}={}){
 const plan=data?.analysis?.organic?.articulations;
 if(!plan?.[index]||!Number.isInteger(index)||angles?.length!==plan.length||angles.some(a=>!Number.isFinite(a)||Math.abs(a)>90))
  throw Error('確認する関節と姿勢を選んでください。');
 const values=[...angles],test=(angle,first=true)=>{
  values[index]=angle;
  return contactPoints(data,jointTransforms(data,values),index,first);
 };
 const both=[];let last=performance.now();
 if(!active())return null;
 const zero=test(0,false);
 if(zero.length)return [-1,1].map(sign=>({sign,limit:0,at:0,hits:zero}));
 for(const sign of [-1,1]){
  let row={sign,limit:sign*90,at:null,hits:[]};
  for(let angle=1;angle<=90;angle++){
   if(!active())return null;
   if(performance.now()-last>20){
    progress(sign*angle);await yieldUI();last=performance.now();if(!active())return null;
   }
   if(test(sign*angle).length){
    // Decimal bracket: retain last clear angle as well as first crossing.
    let lo=(angle-1)*10,hi=angle*10;
    while(hi-lo>1){
     const mid=(lo+hi)>>1;
     if(test(sign*mid/10).length)hi=mid;else lo=mid;
    }
    const at=sign*hi/10;
    row={sign,at,limit:sign*lo/10,hits:test(at,false)};
    break;
   }
  }
  both.push(row);
 }
 return active()?both:null;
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
 let data=null,angles=null,index=0,job=0,limits=null,frame=0;
 let closeReach,calc,indicate;
 function hide(){closeReach?.();closeReach=null;indicate=null;}
 function stop(forget=true){
  job++;if(frame)cancelAnimationFrame(frame);frame=0;
  if(forget)limits=null;
 }
 function mark(hits){
  const host=ui.el('[data-bend-status]');if(!host)return;
  const names=[...new Set(hits.map(h=>h.label))];
  host.textContent=hits.length?'赤 ・ 接触候補　'+names.join('、'):'この姿勢の表面に交差は見つかりませんでした。';
  host.dataset.error=String(!!hits.length);
  ui.view.contact(hits.map(h=>h.point));
 }
 function results(){
  const host=ui.el('[data-bend-range]');if(!host)return;
  host.innerHTML=limits?note('接触しない範囲の目安　'+limits[0].limit+'° 〜 '+limits[1].limit+'°')+
   limits.map((a,i)=>a.at==null?note(a.limit+'° まで接触なし'):group(button('bend-limit-'+i,a.at+'° で接触 ・ '+safe(a.hits[0]?.label||'位置を確認'))+button('bend-clear-'+i,'直前 '+a.limit+'°'))).join('')+
   note('ほかの関節は現在の姿勢で固定。0°から両方向を1°ずつ調べ、最初の接触付近を0.1°刻みで確認しています。'):'';
 }
 function setAngle(value){
  angles[index]=value;
  const input=ui.el('[data-opt=bendAngle]');input.value=value;
  ui.el('[data-out=bendAngle]').textContent=value+'°';apply();
 }
 async function scan(){
  stop();const id=job,area=ui.el('[data-bend-range]'),proof=data;
  if(!area||!angles)return;
  const active=()=>id===job&&data===proof&&ui.el('[data-bend-range]')===area&&['figure','assembly'].includes(t.panel);
  area.innerHTML=note('可動域を測定中…')+button('bend-stop','測定を中止');
  try{
   const found=await scanMotion(data,angles,index,{active,progress:a=>{if(active())area.querySelector('p').textContent=a+'° を確認中…';}});
   if(!active()||!found)return;
   limits=found;results();
   const hit=found[1].hits.length?found[1]:found[0];
   setAngle(hit.at??0);mark(hit.hits);
   // The measurement button is often at the bottom of the scrollable form.
   area.scrollIntoView?.({block:'nearest',inline:'nearest'});
  }catch(e){if(active()){area.textContent='';ui.note(e.message,true);}}
 }

 function apply(center=false){
  if(!data)return;
  const matrices=angles?jointTransforms(data,angles):data.outputs.map(identity);
  ui.view.posed(matrices,center);
  if(angles)indicate?.(matrices);
  const status=ui.el('[data-bend-status]');if(status)status.textContent='';
 }
 function show(proof,reframe=false){
  const area=ui.el('[data-motion]');
  if(!area||!proof?.analysis?.organic?.articulations?.length)return;
  const plan=proof.analysis.organic.articulations;
  hide();
  if(data!==proof){stop();calc=null;data=proof;angles=null;index=Math.min(t.ballIndex||0,plan.length-1);}
  const idx=plan[index];
  // The saved-pose list can be opened before there are solids to measure.
  const measurable=!!proof.outputs?.length&&proof.outputs.every(p=>p.vertices?.length&&p.triangles?.length);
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
     range('bendAngle',safe(idx.name),angles[index],-90,90,.1,'°')+
     (measurable?
      group(button('bend-hands','手足をつかんで動かす'))+
      note('手足の先や3軸を動かせます。部位の固定・左右反転・ポーズ保存・連続再生・関節の負荷・部分可動と色付き出力もこちらです。'):'')+
     (measurable?'<details class="og-live-balance"><summary>重心図　<span data-current-summary></span></summary><div data-current-balance></div></details>':'')+
     group(button('bend-test','この姿勢の接触を確認')+button('bend-scan','可動域を自動測定'))+'<p data-bend-status aria-live="polite"></p><div data-bend-range aria-live="polite"></div>':'')+
    store+note('動きの確認用です。表示用の角度は作成時の形や印刷配置に影響しません。'))+
   '<aside class="og-hand-help"><b>手足を動かして確認中</b>'+
   note('緑の点をドラッグすると、ひじや膝も曲がります。点にフォーカスすると矢印キーでも動かせます。')+
   note('「重心図」の赤い点が緑の範囲に入るよう、手足の位置を調整します。確認が終わったら「元の姿勢に戻る」か Esc で閉じます。')+
   note('「ポーズ保存」で3軸の角度を記録できます。固定用STLは別に保存します。')+'</aside>';
  if(angles&&measurable){
   const touch=data.outputs.map(p=>({...p,name:data.analysis.organic.partNames?.find(v=>v.id===p.id)?.name||'本体'}));
   calc??=poseScale(touch,()=>ui.shape().partWeights);indicate=poseIndicator(area,touch,calc);
   if(!reframe)indicate(jointTransforms(data,angles));
  }
  if(limits)results();if(reframe&&angles)apply(true);
 }
 function option(k,v){
  if(k==='bendName')t.bendName=v;
  else if(k==='bendSelect'){stop();index=+v;show(data);apply();}
  else if(k==='bendAngle'){
   stop(false);results();setAngle(+v);
   frame=requestAnimationFrame(()=>{frame=0;if(angles&&ui.el('[data-bend-status]'))mark(contactPoints(data,jointTransforms(data,angles),index));});
  }else return false;
  return true;
 }
 function action(k){
  if(!data||!k.startsWith('bend-'))return false;
  const mode=k.slice(5);
  if(mode==='hands'&&angles){
   stop();results();closeReach?.();
   closeReach=moveFigure(ui.view,data,jointTransforms(data,[]),ui.shape().articulations,angles,index,{
    spec:ui.shape(),references:ui.poseReferences,printProfile:ui.printProfile,metadata:ui.poseMetadata,onClose:()=>{if(angles&&data)indicate?.(jointTransforms(data,angles));}
   });
   return true;
  }
  if(mode==='scan'){scan();return true;}
  if(mode==='stop'){stop();results();return true;}
  if(mode.startsWith('limit-')||mode.startsWith('clear-')){
   const entry=limits?.[Number(mode.split('-')[1])];
   if(entry){stop(false);setAngle(mode.startsWith('clear-')?entry.limit:entry.at);mark(contactPoints(data,jointTransforms(data,angles),index));}
   return true;
  }
  stop();results();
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
   mark(contactPoints(data,jointTransforms(data,angles)));
  }else{
   angles=mode==='bed'?null:sampleAngles(data.analysis.organic.articulations,mode);
   apply(true);show(data);
  }
  return true;
 }
 return {action,option,show,hide,reset(){hide();stop();calc=null;data=null;angles=null;}};
}
