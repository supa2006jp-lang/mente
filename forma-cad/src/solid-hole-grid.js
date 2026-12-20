import * as THREE from 'three';
import {basisFor,worldPoint} from './frames.js';
import {regionContains} from './regions.js';
import {scopedFaceGrid} from './face-grid.js';
import {displayedHole} from './solid-source.js';
import {edgeWall,entryDiameter,mm} from './hole-layout.js';
import {applyAllowances,insertDimensions} from './hole-fastener.js';

// Always quantize in the destination plane. Picking through a perspective or
// oblique view must not change the spacing or attract a point to another face.
export function repeatHolePoint(face,point,step,shape){
 const {u,v}=basisFor(face);
 const raw=[point.dot(u),point.dot(v)];
 const uv=step?raw.map(d=>Math.round(d/step)*step||0):raw;
 const valid=regionContains(face,uv)&&(!shape||edgeWall(face,{...shape,frame:face.frame,plane:face.plane},uv)>=-.0001);
 return {face,point:worldPoint(face,uv),uv,step,kind:valid?(step?'grid':'free'):'blocked'};
}

export const blockedGridMessage='穴が面の端や別の穴にかかります。位置を変えるか、Alt で自由配置してください。';

// The source opening itself has no supporting triangle. Probe the lip on
// the current body (including any later rigid moves), not the bottom of the bore.
export function faceAroundHole(mesh,hole,faceForHit){
 if(!mesh?.visible||!hole?.hole)return null;
 const {u,v,n}=basisFor(hole),center=new THREE.Vector3(hole.x,hole.y,hole.z);
 const out=n.multiplyScalar(-Math.sign(hole.depth));
 const radius=entryDiameter(hole)/2+(hole.holeChamfer?.entry||0)+.05;
 const angle=(hole.holeSlot?.angle||0)*Math.PI/180;
 mesh.updateMatrixWorld(true);
 for(const side of [1,-1,0,2]){
  const a=angle+side*Math.PI/2;
  const p=center.clone().addScaledVector(u,Math.cos(a)*radius).addScaledVector(v,Math.sin(a)*radius);
  const ray=new THREE.Raycaster(p.clone().addScaledVector(out,.06),out.clone().negate(),0,.12);
  for(const hit of ray.intersectObject(mesh,false)){
   if(hit.point.distanceTo(p)>.001)continue;
   try{
    const face=faceForHit(hit);
    if(basisFor(face).n.dot(out)>.99999)return face;
   }catch{ /* Try the other lip if the rim is a curved or bevelled surface. */ }
  }
 }
 return null;
}

export function createSolidHoleGrid({host,scene,render,history,meshes,faceForHit,project,getStep,enabled}){
 const marker=host.ownerDocument.createElement('div');
 marker.className='solid-grid-marker';marker.hidden=true;marker.setAttribute('aria-hidden','true');
 host.append(marker);
 let face=null,lines=null,step=0,bodyId=null,current=null,shape=null;
 let lastX,lastY;
 function unpoint(){
  if(!current)return;
  marker.hidden=true;current=null;delete host.dataset.solidSnap;
 }
 function clear(){
  unpoint();
  if(lines){
   lines.removeFromParent();lines.geometry.dispose();lines.material.dispose();
   lines=null;render();
  }
  face=null;bodyId=null;step=0;
  delete host.dataset.solidGridStep;delete host.dataset.solidGridBody;
 }
 function display(target,id){
  if(face===target&&step===getStep()&&bodyId===id)return;
  clear();
  if(!target?.outer)return;
  const next=scopedFaceGrid(target,'face',getStep());
  const {u,v,n}=basisFor(target);
  face=target;bodyId=id;step=getStep();lines=next.grid;
  lines.name='solid-hole-grid';lines.raycast=()=>{};
  lines.applyMatrix4(new THREE.Matrix4().makeBasis(u,n.clone().negate(),v));
  lines.position.copy(n).multiplyScalar(face.offset+.024);
  // Keep the grid visible on the picked face, with other solids occluding it.
  lines.renderOrder=3;
  lines.material.color.set(0xb15af7);
  lines.material.transparent=true;lines.material.opacity=.94;
  lines.material.depthWrite=false;
  scene.add(lines);
  host.dataset.solidGridBody=id;host.dataset.solidGridStep=String(next.step);render();
 }
 function prime(id,options){
  clear();
  if(options){
   const diameter=options.insert?insertDimensions(options.insert).diameter:options.diameter;
   shape=applyAllowances({diameter,...options.seat,...options.modifiers,holeChamfer:options.chamfer},options.shaft||0,options.rim||0);
  }
  if(!id)return;
  const records=history(),source=records.find(f=>f.id===id);
  if(!source?.hole)return;
  const f=displayedHole(records,source);
  // A legacy or very narrow rim may have no accessible triangle. The
  // first actual pointer hit can still supply its own destination plane.
  const initial=faceAroundHole(meshes.get(f.target),f,faceForHit);
  if(initial)display(initial,f.target);
 }
 function position(){
  if(!current)return;
  const p=project(current.point);
  if(lastX!==p.x){lastX=p.x;marker.style.left=p.x+'px';}
  if(lastY!==p.y){lastY=p.y;marker.style.top=p.y+'px';}
  const hidden=p.z< -1||p.z>1;
  if(marker.hidden!==hidden)marker.hidden=hidden;
 }
 function resolve(hit,alt){
  if(!hit)return null;
  const target=faceForHit(hit),id=hit.object.userData.bodyId;
  const placement=repeatHolePoint(target,hit.point,enabled()&&!alt?getStep():0,shape);
  return {...placement,bodyId:id,meshes};
 }
 function show(t){
  display(t.face,t.bodyId);
  if(current&&current.kind===t.kind&&current.step===t.step&&current.point.distanceToSquared(t.point)<1e-14)return false;
  current=t;marker.dataset.kind=t.kind;
  marker.textContent=t.kind==='blocked'?'×':t.kind==='grid'?'+':'○';
  host.dataset.solidSnap=JSON.stringify({body:t.bodyId,kind:t.kind,uv:t.uv,point:t.point.toArray(),step:t.step});
  position();
  const label=t.step?'グリッド吸着 '+mm(t.step)+' mm':'自由位置';
  t.snapLabel=t.kind==='blocked'?blockedGridMessage:label+'　U '+mm(t.uv[0])+'　V '+mm(t.uv[1])+' mm';
  return true;
 }
 function refresh(){
  unpoint();if(face)display(face,bodyId);
 }
 function hint(){
  if(!enabled())return '自由配置　平面上で穴の中心をクリック。グリッド吸着は画面上部でオンにできます。';
  const scale=lines&&Number(host.dataset.solidGridStep)!==step?'（表示 '+host.dataset.solidGridStep+' mm）':'';
  return '平面上の交点に吸着　'+mm(getStep())+' mm'+scale+'　Alt で自由配置';
 }
 return {prime,resolve,show,clear,unpoint,refresh,position,hint};
}
