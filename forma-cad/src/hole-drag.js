import * as THREE from 'three';
import {basisFor,worldPoint} from './frames.js';
import {containsPoint} from './hole-layout.js';
import {pickExistingHole} from './hole-edit.js';

export function holeRay(event,canvas,camera){
 const r=canvas.getBoundingClientRect();
 const pointer=new THREE.Vector2((event.clientX-r.left)*2/r.width-1,1-(event.clientY-r.top)*2/r.height);
 const caster=new THREE.Raycaster();caster.setFromCamera(pointer,camera);
 return caster.ray;
}
export function pickPrevious(event,canvas,camera,history,visible){
 const px=(camera.right-camera.left)/camera.zoom/canvas.getBoundingClientRect().width;
 return pickExistingHole(history,holeRay(event,canvas,camera),px,visible);
}
export function dragOnFace(ray,face,step=0,delta=[0,0],adjust){
 const b=basisFor(face);
 const hit=ray.intersectPlane(new THREE.Plane(b.n,-face.offset),new THREE.Vector3());
 if(!hit||Math.abs(ray.direction.dot(b.n))<.0001)return null;
 const local=[hit.dot(b.u)+delta[0],hit.dot(b.v)+delta[1]];
 let rounded=step>0?local.map(x=>Math.round(x/step)*step):local;
 if(step&&adjust)rounded=adjust(local,rounded)??rounded;
 if(!containsPoint(face,rounded))return null;
 return worldPoint(face,rounded);
}

// Capture only a primary press on a visible centre marker. The rest of
// the canvas retains its usual picking, orbit and pan behaviour.
export function installHoleDrag({canvas,camera,points,active,snap,choose,move,adjust}){
 let drag=null;
 const stop=e=>{e.preventDefault();e.stopImmediatePropagation();};
 function cancel(){
  const id=drag?.id;drag=null;
  if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
  delete canvas.dataset.holeDragging;
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!active()||drag||e.button!==0||e.shiftKey||e.ctrlKey||e.metaKey)return;
  const r=canvas.getBoundingClientRect();
  let nearest=12,index=-1;
  for(const [i,p] of points().entries()){
   const q=p.point.clone().project(camera);
   const d=Math.hypot((q.x+1)*r.width/2+r.left-e.clientX,(1-q.y)*r.height/2+r.top-e.clientY);
   if(d<nearest){index=i;nearest=d;}
  }
  if(index<0)return;
  const {face,point}=points()[index];
  const b=basisFor(face),ray=holeRay(e,canvas,camera);
  if(Math.abs(ray.direction.dot(b.n))<.0001)return;
  const hit=ray.intersectPlane(new THREE.Plane(b.n,-face.offset),new THREE.Vector3());
  if(!hit)return;
  const offset=point.clone().sub(hit);
  stop(e);choose(index);
  drag={face,id:e.pointerId,dx:e.clientX,dy:e.clientY,delta:[offset.dot(b.u),offset.dot(b.v)],moved:false};
  canvas.setPointerCapture(e.pointerId);
  canvas.dataset.holeDragging='true';
 },true);
 function update(e){
  if(!drag.moved&&Math.hypot(e.clientX-drag.dx,e.clientY-drag.dy)<3)return;
  drag.moved=true;
  const step=e.altKey?0:snap();
  let target;
  const p=dragOnFace(holeRay(e,canvas,camera),drag.face,step,drag.delta,(raw,base)=>{
   target=adjust?.(raw,base);
   return target?.uv;
  });
  if(p)move(p,step?'grid':'free',target);
 }
 canvas.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  stop(e);update(e);
 },true);
 canvas.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  stop(e);try{update(e);}finally{cancel();}
 },true);
 for(const type of ['lostpointercapture','pointercancel'])canvas.addEventListener(type,e=>{if(e.pointerId===drag?.id)cancel();},true);
 return cancel;
}
