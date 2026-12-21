import * as THREE from 'three';
import {basisFor,worldPoint} from './frames.js';
import {regionContains} from './regions.js';
import {scopedFaceGrid} from './face-grid.js';
import {displayedHole} from './solid-source.js';
import {edgeWall,entryDiameter,mm} from './hole-layout.js';
import {copyFootprint,orientSlot,planeCoords} from './solid-hole-pattern.js';
import {holeReferences,snapHolePosition,holeSnapLabels} from './hole-position-snap.js';
import {holeSnapGuide} from './hole-snap-guide.js';

// Always quantize in the destination plane. Picking through a perspective or
// oblique view must not change the spacing or attract a point to another face.
export function repeatHolePoint(face,point,step,shape,origin=[0,0]){
 const raw=planeCoords(face,point);
 const uv=step?raw.map((d,i)=>origin[i]+Math.round((d-origin[i])/step)*step||0):raw;
 const valid=regionContains(face,uv)&&(!shape||edgeWall(face,{...shape,frame:face.frame,plane:face.plane},uv)>=-.0001);
 return {face,point:worldPoint(face,uv),uv,step,kind:valid?(step?'grid':'free'):'blocked'};
}

// Clip in the translated coordinate system so that both the ink and the
// geometry use the same origin, including on a non-axis-aligned face.
export function shiftedFaceGrid(face,interval,origin=[0,0]){
 const shift=ring=>ring.map(([x,y])=>[x-origin[0],y-origin[1]]);
 const local=origin[0]||origin[1]?{outer:shift(face.outer),holes:face.holes.map(shift)}:face;
 const next=scopedFaceGrid(local,'face',interval);
 const {u,v,n}=basisFor(face);
 next.grid.applyMatrix4(new THREE.Matrix4().makeBasis(u,n.clone().negate(),v));
 next.grid.position.copy(worldPoint(face,origin)).addScaledVector(n,.024);
 return next;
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
 const guide=holeSnapGuide(host,project);
 const marker=host.ownerDocument.createElement('div');
 marker.className='solid-grid-marker';marker.hidden=true;marker.setAttribute('aria-hidden','true');
 host.append(marker);
 let face=null,lines=null,step=0,bodyId=null,current=null,settings=null,source=null,relative=false;
 const originFor=target=>relative&&source?planeCoords(target,source.point):[0,0];
 let lastX,lastY;
 function unpoint(){
  guide.clear();
  if(!current)return;
  marker.hidden=true;current=null;delete host.dataset.solidSnap;
 }
 function erase(){
  unpoint();
  if(lines){
   lines.removeFromParent();lines.geometry.dispose();lines.material.dispose();
   lines=null;render();
  }
  face=null;bodyId=null;step=0;
  delete host.dataset.solidGridStep;delete host.dataset.solidGridBody;delete host.dataset.solidGridOrigin;
 }
 function clear(){erase();source=null;relative=false;settings=null;}
 function display(target,id){
  if(face===target&&step===getStep()&&bodyId===id)return;
  erase();
  if(!target?.outer)return;
  const origin=originFor(target),next=shiftedFaceGrid(target,getStep(),origin);
  host.dataset.solidGridOrigin=JSON.stringify(origin);
  face=target;bodyId=id;step=getStep();lines=next.grid;
  lines.name='solid-hole-grid';lines.raycast=()=>{};
  // Keep the grid visible on the picked face, with other solids occluding it.
  lines.renderOrder=3;
  lines.material.color.set(0xb15af7);
  lines.material.transparent=true;lines.material.opacity=.94;
  lines.material.depthWrite=false;
  scene.add(lines);
  host.dataset.solidGridBody=id;host.dataset.solidGridStep=String(next.step);render();
 }
 function prime(id,options,lastId=id){
  erase();settings=options;source=null;
  const records=history();
  function find(key){
   const f=key&&records.find(v=>v.id===key);
   if(!f?.hole)return null;
   const hole=displayedHole(records,f),point=new THREE.Vector3(hole.x,hole.y,hole.z);
   const target=faceAroundHole(meshes.get(hole.target),hole,faceForHit);
   return {hole,point,face:target,bodyId:hole.target,uv:target&&planeCoords(target,point)};
  }
  source=find(id);
  if(!source)relative=false;
  const last=lastId===id?source:find(lastId);
  const initial=last?.face?last:source;
  if(initial?.face)display(initial.face,initial.bodyId);
 }
 function setRelative(value){
  relative=!!value&&!!source;
  if(face){step=0;display(face,bodyId);}
 }
 function position(){
  if(!current)return;
  guide.update();
  const p=project(current.point);
  if(lastX!==p.x){lastX=p.x;marker.style.left=p.x+'px';}
  if(lastY!==p.y){lastY=p.y;marker.style.top=p.y+'px';}
  const hidden=p.z< -1||p.z>1;
  if(marker.hidden!==hidden)marker.hidden=hidden;
 }
 function resolve(hit,alt){
  if(!hit)return null;
  const target=faceForHit(hit),id=hit.object.userData.bodyId;
  const options=orientSlot(settings,source?.hole,target),origin=originFor(target);
  const shape=copyFootprint(options);
  const placement=repeatHolePoint(target,hit.point,enabled()&&!alt?getStep():0,shape,origin);
  if(placement.step){
   const refs=holeReferences({face:target,bodyId:id,history:history()});
   const snapped=snapHolePosition(refs,planeCoords(target,hit.point),placement.uv,
    uv=>project(worldPoint(target,uv)),{shape});
   if(snapped){
    placement.snap=snapped;placement.kind=snapped.kind;placement.uv=snapped.uv;
    placement.point=worldPoint(target,snapped.uv);
   }
  }
  return {...placement,bodyId:id,meshes,options,delta:relative?placement.uv.map((d,i)=>d-origin[i]):null};
 }
 function show(t){
  display(t.face,t.bodyId);
  if(current&&current.kind===t.kind&&current.step===t.step&&current.point.distanceToSquared(t.point)<1e-14)return false;
  current=t;marker.dataset.kind=t.kind;guide.show(t.snap,t.face);
  marker.textContent=t.kind==='blocked'?'×':t.kind==='grid'||t.snap?'+':'○';
  host.dataset.solidSnap=JSON.stringify({body:t.bodyId,kind:t.kind,uv:t.uv,point:t.point.toArray(),step:t.step});
  position();
  const label=t.snap?holeSnapLabels[t.kind]:t.step?'グリッド吸着 '+mm(t.step)+' mm':'自由位置';
  const [u,v]=t.delta||t.uv;
  t.snapLabel=t.kind==='blocked'?blockedGridMessage:label+(t.delta?'　元穴から':'')+'　U '+mm(u)+'　V '+mm(v)+' mm';
  return true;
 }
 function refresh(){
  unpoint();if(face)display(face,bodyId);
 }
 function hint(){
  if(!enabled())return '自由配置　平面上で穴の中心をクリック。グリッド吸着は画面上部でオンにできます。';
  const scale=lines&&Number(host.dataset.solidGridStep)!==step?'（表示 '+host.dataset.solidGridStep+' mm）':'';
  return '中央・中点・穴の中心線とグリッドに吸着　'+mm(getStep())+' mm'+scale+'　Alt で自由配置';
 }
 return {prime,resolve,show,clear,unpoint,refresh,position,hint,setRelative,getStep,
  get source(){return source;},get relative(){return relative;},
  showSource(){if(source?.face)display(source.face,source.bodyId);}};
}
