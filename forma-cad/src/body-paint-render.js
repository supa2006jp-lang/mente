import * as THREE from 'three';
import {sameValue} from './document-values.js';
import {bodyAppearances,faceColorsByBody} from './body-appearance.js';
import {bodyPaint,planFacePaint} from './body-face-paint.js';

const passes=new WeakMap();

export function syncBodyPaintRender(mesh){
 const paint=bodyPaint(mesh.geometry);
 const mixed=paint?.transparent&&paint.hasOpaqueFaces;
 let pass=passes.get(mesh);
 if(!mixed){if(pass)pass.visible=false;return;}
 if(!pass){
  pass=new THREE.Mesh(mesh.geometry,new THREE.MeshStandardMaterial());
  pass.userData.sharedGeometry=true;
  pass.raycast=()=>{};
  // Tool previews clone the body with their own appearance.
  pass.clone=()=>new THREE.Object3D();
  const enabled=()=>pass.visible&&pass.material.visible&&mesh.material.visible&&mesh.material.transparent&&
   mesh.material.opacity===1&&mesh.material.depthTest;
  pass.onBeforeRender=()=>{
   const source=mesh.material,material=pass.material;
   const active=enabled();
   material.depthWrite=active;
   material.colorWrite=active&&source.colorWrite;
   if(material.side!==source.side){material.side=source.side;material.needsUpdate=true;}
   material.clippingPlanes=source.clippingPlanes;
   material.clipIntersection=source.clipIntersection;
  };
  let previousDepthFunc;
  mesh.onBeforeRender=(_renderer,_scene,_camera,_geometry,material)=>{
   previousDepthFunc=material.depthFunc;
   // The opaque pass has already shaded these same fragments. Strict depth
   // testing skips them here while still allowing closer translucent faces.
   if(enabled())material.depthFunc=THREE.LessDepth;
  };
  mesh.onAfterRender=(_renderer,_scene,_camera,_geometry,material)=>{material.depthFunc=previousDepthFunc;};
  mesh.add(pass);passes.set(mesh,pass);
 }
 pass.geometry=mesh.geometry;
 pass.visible=true;
 const material=pass.material;
 material.copy(mesh.material);
 material.setValues({opacity:1,transparent:false,alphaTest:.999,depthWrite:true,depthFunc:THREE.LessEqualDepth});
 material.needsUpdate=true;
 return material;
}

const paintFields=new Set(['bodyFaceColors','bodyColors','automaticBodyColors']);
// Build a transaction first. A single geometric brush edit, hidden QR
// override or invalid face sends the entire operation through normal replay.
export function planPaintEdit(before,after,meshes){
 if(after.length!==before.length)return;
 for(const [i,f] of after.entries()){
  const old=before[i];
  if(f===old)continue;
  for(const k of new Set([...Object.keys(f),...Object.keys(old)])){
   if(!paintFields.has(k)&&(!Object.hasOwn(old,k)||!Object.hasOwn(f,k)||!Object.is(old[k],f[k])))return;
  }
 }
 const prev=faceColorsByBody(before),next=faceColorsByBody(after);
 const oldStyle=bodyAppearances(before),style=bodyAppearances(after),changes=[];
 let valid=false;
 try{
  for(const [id,mesh] of meshes){
   const faces=next.get(id),appearance=style.get(id),repaint=!sameValue(faces,prev.get(id));
   if(!repaint&&sameValue(oldStyle.get(id),appearance))continue;
   if(!mesh.userData.renderDetailReady||mesh.userData.qrColors||mesh.geometry.userData.brushBaseColors||
    mesh.children.some(c=>c.userData.volumeColor)||prev.get(id)?.some(face=>face?.brushSubdivision))return;
   const plan=repaint?planFacePaint(mesh.geometry,faces):null;
   if(repaint&&!plan)return;
   changes.push({id,mesh,appearance,plan});
  }
  if(!changes.length)return;
  valid=true;
  return changes;
 }finally{
  if(!valid)for(const change of changes)change.plan?.discard?.();
 }
}
