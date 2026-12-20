import * as THREE from 'three';
import {rebuild} from './geometry.js';
import {basisFor,planarFace} from './frames.js';
import {drillName,holeSpan} from './hole-plan.js';

export const editableHole=f=>f?.hole&&f.operation==='cut'&&f.profile==='circle'&&f.kind==='extrusion'&&
 !f.holeNut&&(!f.holeBatch||f.holeBatch.role==='main')&&!f.suppressed;
export const groupOf=(history,f)=>f.holeBatch?.group?history.filter(p=>editableHole(p)&&p.holeBatch?.group===f.holeBatch.group):[f];

function originalFace(source,mesh){
 const point=new THREE.Vector3(source.x,source.y,source.z);
 const n=basisFor(source).n.multiplyScalar(-Math.sign(source.depth));
 const ray=new THREE.Raycaster(point.clone().addScaledVector(n,.02),n.clone().negate(),0,.04);
 const hit=ray.intersectObject(mesh,false).find(h=>h.face.normal.dot(n)>.99999&&h.point.distanceTo(point)<.002);
 if(!hit)throw Error('元の入口面を確認できません。履歴からこの穴の工程を選んでください');
 const face=planarFace(mesh.geometry,hit.faceIndex);
 // Preserve the original local orientation (in particular, the slot angle).
 if(source.frame&&source.depth<0){
  const a=basisFor(face),b=basisFor(source);
  const convert=ring=>ring.map(([x,y])=>{
   const p=a.u.clone().multiplyScalar(x).addScaledVector(a.v,y).addScaledVector(a.n,face.offset);
   return [p.dot(b.u),p.dot(b.v)];
  });
  face.outer=convert(face.outer);face.holes=(face.holes||[]).map(convert);face.frame=source.frame;
  face.offset=point.dot(b.n);
 }
 const placement={point,face,source,bodyId:source.target,kind:'center',keepName:source.name!==drillName(source)};
 // Older plain through bores used the part's extent plus a 0.01 mm overrun.
 if(!source.holeThrough&&!source.throughAll&&!source.holeBatch&&!source.holeInsert&&source.holeFloor===undefined)
  placement.legacyThrough=Math.abs(Math.abs(source.depth)-holeSpan(placement,mesh)-.01)<.0001;
 return placement;
}
export function openHoleEdit(history,id,all=false,locked=()=>false,visible=()=>true){
 const selected=history.find(f=>f.id===id);
 if(!editableHole(selected))throw Error('「穴あけ」で作成した穴を選んでください');
 const members=groupOf(history,selected),targets=all?members:[selected];
 const replace=new Set(targets.map(f=>f.id)),children=new Map();
 for(const f of history){
  const b=f.holeBatch;
  if(b&&['bore','thread'].includes(b.role)&&targets.some(p=>p.id===b.owner&&p.holeBatch?.group===b.group)){
   const current=children.get(b.owner)||{};
   if(current[b.role]||b.role==='thread'&&f.spec?.type!=='thread'||b.role==='bore'&&!f.hole)
    throw Error('相手部品の履歴を確認してください');
   current[b.role]=f;children.set(b.owner,current);replace.add(f.id);
  }
 }
 for(const p of targets){
  const ids=[p.target,p.holeMate?.body,children.get(p.id)?.bore?.target].filter(Boolean);
  if(ids.some(locked))throw Error('加工対象の選択ロックを解除してください');
  if(ids.some(id=>!visible(id)))throw Error('対象部品を表示してから穴を変更してください');
 }
 const start=history.findIndex(f=>replace.has(f.id));
 const meshes=rebuild(history.slice(0,start));
 const dispose=()=>{for(const mesh of meshes.values())mesh.geometry.dispose();meshes.clear();};
 try{
  for(const [id,m] of meshes)m.visible=visible(id);
  const points=targets.map(f=>{
   const mesh=meshes.get(f.target);
   if(!mesh)throw Error('穴を作成する前の部品が見つかりません');
   return originalFace(f,mesh);
  });
  return {start,points,meshes,selected,history,replace,children,all,
   count:members.length,index:targets.indexOf(selected),group:selected.holeBatch?.group,dispose};
 }catch(error){dispose();throw error;}
}

// Use the circular mouth or the long axis of a slot as the clickable
// area. Prefer the nearest camera-facing rim when both faces project here.
export function pickExistingHole(history,ray,pixels,visible=()=>true,{accept=editableHole,maxDistance=Infinity}={}){
 let best;
 for(const f of history){
  if(!accept(f)||!visible(f.target))continue;
  const {u,v,n}=basisFor(f),entry=new THREE.Vector3(f.x,f.y,f.z);
  const angle=(f.holeSlot?.angle||0)*Math.PI/180,half=(f.holeSlot?.travel||0)/2;
  const along=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v,Math.sin(angle));
  const radius=(f.counterbore?f.counterboreDiameter:f.countersink?f.countersinkDiameter:f.diameter)/2+(f.holeChamfer?.entry||0);
  const axis=n.clone().multiplyScalar(Math.sign(f.depth));
  const capDepth=f.holeChamfer?.at??Math.abs(f.depth);
  for(const depth of f.throughAll||f.holeThrough?[0,capDepth]:[0]){
   const center=entry.clone().addScaledVector(axis,depth);
   const hit=ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n,center),new THREE.Vector3());
   if(!hit)continue;
   const delta=hit.clone().sub(center),d=delta.addScaledVector(along,-Math.max(-half,Math.min(half,delta.dot(along)))).length();
   const r=depth?f.diameter/2+(f.holeChamfer?.exit||0):radius;
   if(d>r+pixels*5)continue;
   const distance=hit.distanceTo(ray.origin);
   if(distance>maxDistance)continue;
   if(!best||distance<best.distance-.005||Math.abs(distance-best.distance)<.005&&d<best.d)best={f,d,distance};
  }
 }
 return best?.f;
}
