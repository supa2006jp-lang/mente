import * as THREE from 'three';
import {openHoleEdit,editableHole} from './hole-edit.js';
import {editableThread} from './thread-edit.js';
import {drillName,planHoles} from './hole-plan.js';
import {partnerOperations} from './hole-fastener.js';
import {edgeReferences,localPoint,mm} from './hole-layout.js';
import {basisFor} from './frames.js';
import {laterPose} from './solid-source.js';
import {machiningSuppressed} from './machining-suppression.js';
import {affectedBodies,checkSpacing,diameterEditor,savedHoleOptions,threadForStock} from './solid-quick-edit.js';

function children(ctx,f){
 if(!f.holeBatch?.group)return [];
 return ctx.history.filter(g=>g!==f&&g.holeBatch?.owner===f.id&&g.holeBatch.group===f.holeBatch.group&&
  ['bore','thread'].includes(g.holeBatch.role));
}
function active(ctx,f){
 return !!f&&ctx.history.includes(f)&&!f.suppressed&&!machiningSuppressed(f)&&
  affectedBodies(f).every(id=>ctx.available.includes(id));
}
const position=f=>new THREE.Vector3(f.x,f.y,f.z);
function editableCut(ctx,f){
 return editableHole(f)&&active(ctx,f)&&!f.holeNut&&children(ctx,f).every(g=>active(ctx,g));
}
export function copySettings(ctx,f){
 if(!active(ctx,f))return null;
 if(editableCut(ctx,f)){
  // A copied clearance hole is independent of its original mating body.
  return {type:'hole',copy:true,sourceId:f.id,label:drillName(f),options:savedHoleOptions(f)};
 }
 const s=f.spec;
 if(!s)return null;
 if(['fillet','chamfer'].includes(s.type)){
  const value=s.type==='fillet'?s.radius:s.distance;
  return value>0?{type:s.type,copy:true,sourceId:f.id,value}:null;
 }
 const t=editableThread(f);
 if(t?.surface.radius>0&&typeof t.surface.internal==='boolean'){
  // Copy thread parameters only, never body, location or previous results.
  const keys=['type','profile','threadVersion','modeled','pitch','designation','length','offset','leftHand','fullLength',
   'pipeSize','diameter','stockDiameter','threadCylinderOffset','threadFaceOffsets','tipChamfer'];
  const spec=structuredClone(Object.fromEntries(keys.filter(k=>k in s).map(k=>[k,s[k]])));
  return {type:'thread',copy:true,sourceId:f.id,spec,internal:t.surface.internal,diameter:2*t.surface.radius};
 }
 return null;
}
function removalGroup(ctx,f){
 if(!active(ctx,f))return [];
 if(editableCut(ctx,f)){
  const tap=threadForStock(ctx.history,f);
  return [f,...children(ctx,f),...(tap?[tap]:[])];
 }
 return editableThread(f)||['fillet','chamfer'].includes(f.spec?.type)?[f]:[];
}
export function featureTools(ctx,f){
 if(!active(ctx,f))return {};
 const cut=editableCut(ctx,f),remove=removalGroup(ctx,f),copy=copySettings(ctx,f);
 const move=cut&&!['x','y','z'].some(k=>f.dimensionLinks?.[k]!==undefined);
 const byDiameter=cut?diameterEditor(ctx,f):null;
 const label=cut?remove.length>1?'関連する穴も削除':'この穴を削除':
  f.spec?.type==='fillet'?'フィレットを解除':f.spec?.type==='chamfer'?'面取りを解除':'ねじだけ解除';
 const name=cut?drillName(f):f.spec?.type==='fillet'?'フィレット'+(f.spec.radius>0?' R'+mm(f.spec.radius):''):
  f.spec?.type==='chamfer'?'面取り'+(f.spec.distance>0?' '+mm(f.spec.distance)+' mm':''):'ねじ '+(f.spec?.designation||'');
 const extra=f.holeMate?'相手部品の穴と付随する加工も削除します。':
  cut&&remove.length>1?'この穴のめねじも削除します。':!cut&&f.spec?.type==='thread'?'下穴や元の円柱は残ります。':
  f.spec?.edges?.length>1?'この工程の '+f.spec.edges.length+' 本の辺すべてが対象です。':'';
 const removeInfo=remove.length?{label,message:name+' の加工を取り除きますか？'+(extra?'\n'+extra:'')+
  (affectedBodies(f).length>1?'\n対象は '+affectedBodies(f).length+' 部品です。':'')+'\n部品は残ります。「元に戻す」で復元できます。'}:null;
 return {move,copy,byDiameter,remove:removeInfo};
}
export function removeFeature(ctx,f){
 const group=removalGroup(ctx,f);
 if(!group.length||!group.every(g=>active(ctx,g)))throw Error('削除できる加工を選んでください。');
 const start=ctx.history.indexOf(f);
 return {before:ctx.history,features:ctx.history.filter(g=>!group.includes(g)),start};
}

// All numeric placement stays in the original machining plane. Only the
// on-canvas handles are transformed into the current view of the part.
export function prepareHoleMove(ctx,f){
 if(!editableCut(ctx,f)||['x','y','z'].some(k=>f.dimensionLinks?.[k]!==undefined))
  throw Error('位置を編集できる穴を選び直してください。');
 const edit=openHoleEdit(ctx.history,f.id,false,()=>false,id=>ctx.available.includes(id));
 try{
  const placement=edit.points[0],{face,point}=placement;
  const matrix=laterPose(ctx.history,ctx.history.indexOf(f),f.target)||new THREE.Matrix4();
  const refs=edgeReferences(face),origin=localPoint(placement),basis=basisFor(face);
  const axis=[basis.u,basis.v].map(v=>v.clone().transformDirection(matrix));
  const world=p=>p.clone().applyMatrix4(matrix);
  const records=[...ctx.history],index=records.indexOf(f);
  const tap=threadForStock(records,f);
  const options=savedHoleOptions(f,placement.legacyThrough);
  if(f.holeMate){
   options.partner=f.holeMate;options.size=f.holeMate.size;
   if(!edit.children.get(f.id)?.bore)throw Error('相手部品の穴の履歴を確認してください。');
  }
  function change(center){
   const delta=center.clone().sub(point);
   if(delta.length()<1e-6)throw Error('穴の中心を動かしてから確認してください。');
   const [plan]=planHoles([{...placement,point:center}],options,edit.meshes);
   if(plan.report.wall<-.0001)throw Error('穴が端または別の穴にかかります。中心位置を調整してください。');
   const next=[...records],q=plan.feature;
   const changed={...f,x:center.x,y:center.y,z:center.z,depth:Math.sign(f.depth)*Math.abs(q.depth)};
   if(q.holeChamfer)changed.holeChamfer=q.holeChamfer;
   if(q.holeThrough)changed.holeThrough=true;
   next[index]=changed;
   const ids=new Set([f.id]);
   if(tap){
    const surfacePoint=new THREE.Vector3(...tap.spec.surfacePoint).add(delta).toArray();
    next[records.indexOf(tap)]={...tap,spec:{...tap.spec,surfacePoint}};
   }
   if(plan.mate){
    const {bore,thread}=edit.children.get(f.id);
    const pair=partnerOperations(changed,plan.bolt,plan.mate);
    if(!!thread!==!!pair.spec)throw Error('相手のねじ加工の履歴を確認してください。');
    next[records.indexOf(bore)]={...bore,...pair.bore,id:bore.id};
    if(thread)next[records.indexOf(thread)]={...thread,spec:{...thread.spec,...pair.spec,id:thread.id}};
    ids.add(bore.id);
   }
   checkSpacing(next,ids);
  return {features:next,before:ctx.history,start:edit.start,targets:[f.target,f.holeMate?.body].filter(Boolean),
   changed:next.filter((g,i)=>g!==records[i]).map(g=>g.id)};
  }
  return {face,origin,refs,axis,world,point:position(f),change,dispose:edit.dispose,includesThread:!!tap};
 }catch(error){edit.dispose();throw error;}
}
