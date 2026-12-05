import * as THREE from 'three';

// Use private material copies. Never change the body's saved color, opacity or
// visibility, and never overwrite a material installed by a later render.
export function ribContactFocus(scene,canvas){
 let materials=[],marks=null;
 function clear(){
  for(const {object,before,temporary,clones} of materials){if(object.material===temporary)object.material=before;for(const m of clones)m.dispose();}materials=[];
  marks?.removeFromParent();marks?.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});marks=null;delete canvas.dataset.ribFocusActive;delete canvas.dataset.ribFocusCount;
 }
 function show(objects,contacts){
  clear();const seen=new Set();
  for(const root of objects)root.traverseVisible(object=>{
   if(seen.has(object)||!object.material||object.userData.ribContextMark)return;seen.add(object);
   const before=object.material,clones=(Array.isArray(before)?before:[before]).map(m=>{const clone=m.clone();clone.transparent=true;clone.opacity=Math.min(m.opacity,.16);clone.depthWrite=false;return clone;}),temporary=Array.isArray(before)?clones:clones[0];
   object.material=temporary;materials.push({object,before,temporary,clones});
  });
  marks=new THREE.Group();marks.userData.ribContextMark=true;
  for(const c of contacts){
   const b=c.bridge;if(!b)continue;const angle=Math.atan2(b.direction[1],b.direction[0]),start=Math.max(.05,b.start),length=Math.max(.01,b.end-start);
   const bridge=new THREE.Mesh(new THREE.BoxGeometry(length,b.halfWidth*2,b.height),new THREE.MeshBasicMaterial({color:0x37dcf0,transparent:true,opacity:.85,depthTest:false,depthWrite:false}));bridge.rotation.z=angle;bridge.position.set(b.origin[0]+b.direction[0]*(start+b.end)/2,b.origin[1]+b.direction[1]*(start+b.end)/2,b.origin[2]+b.height/2);bridge.renderOrder=1200;marks.add(bridge);
   const joint=new THREE.Mesh(new THREE.BoxGeometry(.16,c.dimensions?.contactWidth??b.halfWidth*2,b.height),new THREE.MeshBasicMaterial({color:0xffd166,depthTest:false,depthWrite:false}));joint.rotation.z=angle;joint.position.set(...b.origin);joint.position.z+=b.height/2;joint.renderOrder=1201;marks.add(joint);
  }
  scene.add(marks);canvas.dataset.ribFocusActive='true';canvas.dataset.ribFocusCount=String(contacts.length);
 }
 return {show,clear};
}
