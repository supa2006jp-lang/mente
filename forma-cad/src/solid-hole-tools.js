import {Matrix4,Vector3} from 'three';
import {basisFor,worldPoint} from './frames.js';
import {editableHole,openHoleEdit} from './hole-edit.js';
import {drillName,planHoles} from './hole-plan.js';
import {localPoint,mm} from './hole-layout.js';
import {displayedHole,laterPose} from './solid-source.js';
import {machiningSuppressed} from './machining-suppression.js';
import {checkSpacing,savedHoleOptions,threadForStock} from './solid-quick-edit.js';
import {orientSlot} from './solid-hole-pattern.js';

export const holePoint=f=>new Vector3(f.x,f.y,f.z);
const axis=f=>basisFor(f).n.multiplyScalar(-Math.sign(f.depth));
export function independentHole(history,f){
 return !!(editableHole(f)&&!f.holeMate&&!machiningSuppressed(f)&&!threadForStock(history,f)&&
  !history.some(g=>g!==f&&g.holeBatch?.owner===f.id&&['bore','thread'].includes(g.holeBatch.role)));
}
export function transferReady(history,f){
 return independentHole(history,f)&&Object.keys(f.dimensionLinks||{}).every(k=>['x','y','z'].includes(k));
}

// Replace only the machining parameters. In particular a new seat must not
// leave behind flags or dimensions from the old seat. Never transplant IDs,
// links, body references or cached results from the sampled hole.
export function holeWithPlan(f,plan){
 const q={...plan.feature};
 if(!f)return q;
 for(const key of ['id','historyGroup','holeBatch','solidLayout','dimensionLinks','color','description']){
  if(f[key]!==undefined)q[key]=f[key];
 }
 if(f.name&&f.name!==drillName(f))q.name=f.name;
 return q;
}

export function transferChange(history,settings,f){
 if(!history.includes(f)||!transferReady(history,f)||f.id===settings.sourceId)throw Error('転写できる別の穴を選んでください。');
 const edit=openHoleEdit(history,f.id);
 try{
  const [plan]=planHoles(edit.points,settings.options,edit.meshes);
  if(plan.report.wall<=.0001)throw Error('転写後の穴が端か別の穴にかかります。');
  const updated=holeWithPlan(f,plan);
  const features=history.map(g=>g===f?updated:g);
  checkSpacing(features,new Set([f.id]));
  return {before:history,features,start:edit.start,targets:[f.target],updated};
 }finally{edit.dispose();}
}

// Measure in the selected face's U,V plane, regardless of a later move.
// Each returned mouth has its current world centre and its own inverse pose.
export function samePlaneHoles(ctx,f,{movable=false}={}){
 const {history}=ctx;
 if(!editableHole(f)||!history.includes(f))return [];
 const base=displayedHole(history,f),normal=axis(base),origin=holePoint(base);
 const rows=[];
 for(const [index,g] of history.entries()){
  if(g.target!==f.target||!editableHole(g)||machiningSuppressed(g))continue;
  if(movable&&(!independentHole(history,g)||['x','y','z'].some(k=>g.dimensionLinks?.[k]!==undefined)))continue;
  const mouth=displayedHole(history,g),point=holePoint(mouth);
  if(axis(mouth).dot(normal)<.999999||Math.abs(point.clone().sub(origin).dot(normal))>.001)continue;
  const uv=localPoint({face:base,point});
  const pose=laterPose(history,index,g.target)||new Matrix4();
  rows.push({id:g.id,f:g,point,uv,index,pose,label:(index+1)+'．'+drillName(g)+'　U '+mm(uv[0])+' / V '+mm(uv[1])});
 }
 return rows;
}

export const alignModes=[['horizontal','横一列'],['vertical','縦一列'],['evenU','横に等間隔'],['evenV','縦に等間隔']];
export function alignedUV(rows,sourceId,mode){
 const base=rows.find(r=>r.id===sourceId);
 if(!base||!alignModes.some(([k])=>k===mode))throw Error('基準の穴を選び直してください。');
 const spacing=mode.startsWith('even'),i=mode==='horizontal'||mode==='evenV'?1:0;
 const n=rows.length;
 if(n<(spacing?3:2))throw Error(spacing?'等間隔にする穴を3個以上選んでください。':'基準にそろえる穴を選んでください。');
 const sorted=[...rows].sort((a,b)=>a.uv[i]-b.uv[i]||a.index-b.index);
 const first=sorted[0].uv[i],step=(sorted.at(-1).uv[i]-first)/(n-1);
 if(spacing&&step<1e-6)throw Error('両端の位置が同じです。間隔をそろえる向きを変更してください。');
 return new Map(sorted.map(({id,uv},j)=>{
  const moved=[...uv];
  moved[i]=spacing?first+step*j:base.uv[i];
  return [id,moved];
 }));
}

export function alignChange(ctx,f,rows,mode){
 const {history}=ctx;
 const next=alignedUV(rows,f.id,mode),base=displayedHole(history,f);
 const offset=holePoint(base).dot(basisFor(base).n);
 const moved=new Map(),changed=new Set();
 const first=rows.reduce((a,b)=>a.index<b.index?a:b);
 const edit=openHoleEdit(history,first.id);
 try{
  const support=edit.points[0],inv=first.pose.clone().invert();
  for(const row of rows){
   const g=row.f;
   if(g!==history[row.index]||g.target!==f.target||!independentHole(history,g))throw Error('変更できる穴を選び直してください。');
   const world=worldPoint({...base,offset},next.get(row.id));
   if(world.distanceTo(row.point)<1e-6)continue;
   const center=world.clone().applyMatrix4(row.pose.clone().invert());
   const referencePoint=world.applyMatrix4(inv);
   const frame=Object.fromEntries(Object.entries(basisFor(g)).map(([key,v])=>
    [key,v.transformDirection(row.pose).transformDirection(inv).toArray()]));
   const options=orientSlot(savedHoleOptions(g),{frame},support.face);
   const [plan]=planHoles([{...support,point:referencePoint}],options,edit.meshes);
   if(plan.report.wall<=.0001)throw Error('変更後の穴が端か別の加工にかかります。');
   const result={...g,x:center.x,y:center.y,z:center.z};
   if(g.holeFloor!==undefined||g.holeThrough||g.throughAll)result.depth=Math.sign(g.depth)*Math.abs(plan.feature.depth);
   if(plan.feature.holeChamfer)result.holeChamfer=plan.feature.holeChamfer;
   moved.set(g,result);changed.add(g.id);
  }
  if(!changed.size)throw Error('選択した穴はすでにそろっています。');
  const features=history.map(g=>moved.get(g)||g);
  checkSpacing(features,changed);
  return {before:history,features,start:Math.min(...[...moved.keys()].map(g=>history.indexOf(g))),targets:[f.target],
   message:changed.size+' 個の穴を移動しました。',changed:[...changed]};
 }finally{edit.dispose();}
}
