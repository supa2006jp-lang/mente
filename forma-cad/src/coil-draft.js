import * as THREE from 'three';
import {coilSplitPlacement} from './coil-split-view.js';

// Only the preview overlay uses these meshes. No approximate shape can be
// picked, saved, used as a cutting tool, or sent to a motion check.
export function coilDraft(q,spec){
 const pair=new THREE.Group(),body=new THREE.Group(),lid=new THREE.Group();
 const frame=coilSplitPlacement(q,spec.jointPose);
 pair.add(body,lid);
 const section=(parent,profile,radius,bore,z,height)=>{
  const path=new THREE.Shape();
  if(profile){
   path.moveTo(...profile[0]);
   for(const p of profile.slice(1))path.lineTo(...p);
   path.closePath();
  }else path.absarc(0,0,radius,0,2*Math.PI,false);
  if(bore){
   const hole=new THREE.Path();
   hole.absarc(0,0,bore,0,2*Math.PI,true);path.holes.push(hole);
  }
  const geometry=new THREE.ExtrudeGeometry(path,{depth:height,bevelEnabled:false,curveSegments:20});
  const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({
   color:parent===body?0x4297b7:0xe4a34d,roughness:.78,transparent:true,
   opacity:.63,depthWrite:false,side:THREE.DoubleSide
  }));
  mesh.position.z=z;parent.add(mesh);
 };
 const {profile,radius,wall,innerRadius,split,height,maleRadius,neckLength,seam}=q;
 section(body,profile,radius,0,0,wall);
 section(body,profile,radius,innerRadius,wall,split-wall);
 section(body,null,maleRadius,innerRadius,split,neckLength);
 section(lid,profile,radius,q.boreRadius,split+seam,height-wall-split-seam);
 section(lid,profile,radius,0,height-wall,wall);
 const sign=q.leftHand?-1:1;
 class Thread extends THREE.Curve {
  getPoint(t,target=new THREE.Vector3()){
   const z=split+q.lead+q.wire/2+q.threadLength*t,angle=sign*2*Math.PI*z/q.pitch;
   return target.set(maleRadius*Math.cos(angle),maleRadius*Math.sin(angle),z);
  }
 }
 body.add(new THREE.Mesh(new THREE.TubeGeometry(new Thread(),32*q.turns,q.wire/2,8,false),
  new THREE.MeshStandardMaterial({color:0x297c9c,roughness:.8})));
 lid.rotation.z=q.closeAngle*Math.PI/180;
 // In flip-only mode the body keeps its own world axis. Place the lid on
 // world XY just like the final, independent print placement.
 if(spec.flipLidToGrid){
  body.position.copy(frame.origin);body.quaternion.copy(frame.quaternion);
 }else{
  pair.position.copy(frame.origin);pair.quaternion.copy(frame.quaternion);
 }
 if(spec.jointPose==='分けて並べる'||spec.flipLidToGrid){
  lid.rotateOnWorldAxis(new THREE.Vector3(1,0,0),Math.PI);
  const bounds=new THREE.Box3().setFromObject(lid,true),base=new THREE.Box3().setFromObject(body,true);
  lid.position.set(base.max.x+5-bounds.min.x,(base.min.y+base.max.y-bounds.min.y-bounds.max.y)/2,-bounds.min.z);
 }else{
  const turns=spec.jointPose==='1回転開く'?1:spec.jointPose==='開閉スライダー'?spec.jointOpenTurns||0:0;
  lid.rotation.z+=sign*turns*2*Math.PI;lid.position.z=turns*q.pitch;
 }
 pair.traverse(object=>{object.raycast=()=>{};});
 return pair;
}
