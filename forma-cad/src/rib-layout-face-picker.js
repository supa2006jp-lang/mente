import * as THREE from 'three';
import {rebuild} from './geometry.js';
import {cadFaceGroup,cadFaceGeometry} from './face-selection.js';
const disposeMaterial=m=>(Array.isArray(m)?m:[m]).forEach(v=>v?.dispose());
export function createLayoutFacePicker({scene,meshes,canvas,camera,dialog,fitPreview,unchanged}){
 let stop=null;
 return {cancel(){stop?.(false);},pick(history,target,existing){
  stop?.(false);
  return new Promise((resolve,reject)=>{
   const built=rebuild(history),mesh=built.get(target),hidden=[],patches=new THREE.Group(),refs=structuredClone(existing),bar=document.createElement('div');
   for(const [id,m]of built)if(id!==target){m.geometry.dispose();disposeMaterial(m.material);}
   if(!mesh){reject(Error('選択する部品が見つかりません。'));return;}
   bar.id='rib-layout-face-picker';bar.style.cssText='position:fixed;top:85px;left:15px;z-index:1000;padding:12px;background:#142531;color:white;border:1px solid #63849b;border-radius:8px;max-width:75vw';
   const text=document.createElement('span'),done=document.createElement('button'),cancel=document.createElement('button');done.textContent='面選択を完了';cancel.textContent='キャンセル';bar.append(text,done,cancel);document.body.append(bar);
   for(const m of meshes.values()){hidden.push([m,m.visible]);m.visible=false;}
   mesh.visible=true;scene.add(mesh,patches);mesh.updateMatrixWorld(true);dialog.style.display='none';fitPreview(new THREE.Box3().setFromObject(mesh));
   const hitRef=ref=>new THREE.Raycaster(new THREE.Vector3(...ref.point).addScaledVector(new THREE.Vector3(...ref.normal),.5),new THREE.Vector3(...ref.normal).negate()).intersectObject(mesh,false)[0];
   const key=hit=>cadFaceGroup(mesh.geometry,hit.faceIndex)?.faceId??hit.faceIndex;
   function paint(){for(const m of [...patches.children]){m.removeFromParent();m.geometry.dispose();m.material.dispose();}for(const ref of refs){const hit=hitRef(ref);if(!hit||hit.distance>1)continue;const group=cadFaceGroup(mesh.geometry,hit.faceIndex);let geometry;if(group)geometry=cadFaceGeometry(mesh.geometry,group);else{const p=mesh.geometry.attributes.position,ix=mesh.geometry.index;geometry=new THREE.BufferGeometry().setFromPoints([0,1,2].map(j=>new THREE.Vector3().fromBufferAttribute(p,ix?ix.getX(hit.faceIndex*3+j):hit.faceIndex*3+j)));}const patch=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:0xff5479,transparent:true,opacity:.65,side:THREE.DoubleSide,depthTest:false}));patch.applyMatrix4(mesh.matrixWorld);patches.add(patch);}text.textContent='接続禁止面をクリック（再クリックで解除）／ '+refs.length+'面　右ドラッグで回転　';}
   function pointer(e){if(e.target!==canvas||e.button!==0)return;e.preventDefault();e.stopImmediatePropagation();if(!unchanged()){stop(false);return;}const rect=canvas.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);const hit=ray.intersectObject(mesh,false)[0];if(!hit)return;const index=refs.findIndex(r=>{const h=hitRef(r);return h&&key(h)===key(hit);});if(index>=0)refs.splice(index,1);else if(refs.length<32)refs.push({point:hit.point.toArray(),normal:hit.face.normal.clone().applyMatrix3(new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld)).normalize().toArray()});paint();}
   function suppress(e){if(e.target===canvas&&e.button===0){e.preventDefault();e.stopImmediatePropagation();}}
   function esc(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();stop(false);}}
   stop=accept=>{window.removeEventListener('pointerdown',pointer,true);window.removeEventListener('pointerup',suppress,true);window.removeEventListener('click',suppress,true);window.removeEventListener('keydown',esc,true);bar.remove();mesh.removeFromParent();patches.removeFromParent();mesh.geometry.dispose();disposeMaterial(mesh.material);patches.traverse(o=>{o.geometry?.dispose();disposeMaterial(o.material);});for(const [m,v]of hidden)m.visible=v;dialog.style.display='';stop=null;resolve(accept?refs:null);};
   done.onclick=()=>stop(true);cancel.onclick=()=>stop(false);window.addEventListener('pointerdown',pointer,true);window.addEventListener('pointerup',suppress,true);window.addEventListener('click',suppress,true);window.addEventListener('keydown',esc,true);paint();
  });
 }};
}
