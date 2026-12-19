import {requestOverlayFrame,cancelOverlayFrame} from './viewport-frames.js';
import * as THREE from 'three';
// Pick the original parts rather than the merged rib output. Left clicks select;
// Shift/right-button orbiting continues to use the main viewport controls.
export function ribTargetPicker({scene,canvas,camera,active,selected,choose}){
 let root=null,rows=[],frame=0,down=null;const ray=new THREE.Raycaster();
 function clear(){cancelOverlayFrame(frame);frame=0;down=null;root?.removeFromParent();for(const m of rows){m.geometry.dispose();m.material.dispose();}root=null;rows=[];}
 function tick(){frame=requestOverlayFrame(tick);if(!root)return;const enabled=active();root.visible=enabled!==false&&enabled!=null;const ids=new Set(selected()||[]);for(const m of rows){m.material.opacity=ids.has(m.userData.target)?.28:0;m.visible=enabled===true||typeof enabled==='number'&&m.userData.plate===enabled;}}
 function hit(e){if(!root||!active()&&active()!==0)return null;const rect=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);root.updateMatrixWorld(true);return ray.intersectObjects(rows.filter(m=>m.visible),false)[0]?.object.userData.target||null;}
 window.addEventListener('pointerdown',e=>{if(e.target!==canvas||e.button!==0||e.shiftKey||e.ctrlKey||e.metaKey)return;const id=hit(e);if(!id)return;e.preventDefault();e.stopImmediatePropagation();down={id,x:e.clientX,y:e.clientY,pointer:e.pointerId};},true);
 window.addEventListener('pointerup',e=>{if(!down||e.pointerId!==down.pointer)return;const p=down;down=null;e.preventDefault();e.stopImmediatePropagation();if(Math.hypot(e.clientX-p.x,e.clientY-p.y)<6&&active()!==false)choose(p.id);},true);
 window.addEventListener('click',e=>{if(e.target===canvas&&e.button===0&&!e.shiftKey&&hit(e)){e.preventDefault();e.stopImmediatePropagation();}},true);
 window.addEventListener('pointercancel',()=>{down=null;},true);
 return {clear,load(entries){clear();root=new THREE.Group();root.visible=false;for(const {id,mesh,placement}of entries){const g=mesh.geometry.clone();mesh.updateMatrixWorld(true);g.applyMatrix4(mesh.matrixWorld);if(placement){g.translate(...placement.pivot.map(n=>-n));g.rotateZ(placement.rotation*Math.PI/180);g.translate(...placement.position);}const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffa638,transparent:true,opacity:0,depthTest:false,depthWrite:false,side:THREE.DoubleSide}));m.userData={target:id,plate:placement?.plate||0};m.renderOrder=8;root.add(m);rows.push(m);}scene.add(root);root.updateMatrixWorld(true);frame=requestOverlayFrame(tick);}};
}
