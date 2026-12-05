import * as THREE from 'three';
import {rebuild} from './geometry.js';
import {layoutSourceFeatures} from './rib-layout-inheritance.js';
import {originalLayoutReference} from './rib-layout-body-overlay.js';
import {visibleRibHit} from './rib-contact-picking.js';
import {addRibAtReference} from './rib-direct-add.js';
import {reinforcementRibSettings} from './reinforcement-rib-settings.js';
import {manualContactAt} from './rib-manual-contact.js';
import {ribHeightRows} from './rib-review-data.js';

export function ribAddCandidate(args){const hit=pickRibAdd(args);if(!hit)return null;try{const {contact}=addRibAtReference(args.input,args.analysis,hit.target,hit.ref);return {contact:{...contact,addReference:hit.ref,point:contact.point.map((v,i)=>v+hit.offset[i]),bridge:{...contact.bridge,origin:contact.bridge.origin.map((v,i)=>v+hit.offset[i])}}};}catch(e){
 // A nearby existing connection may block the picked height. Keep the picked
 // column available so the user can enter a different height in the same menu.
 try{const {input,analysis}=args,layout=input.type==='reinforcementRibLayout',placement=analysis.placements?.find(p=>p.id===hit.target),part=analysis.parts?.find(p=>p.target===hit.target)?.analysis||analysis,p=reinforcementRibSettings({...layout?input.rib:input,...layout?input.partSettings?.[hit.target]:input.overrides?.[hit.target],target:hit.target,direction:layout?placement.sourceDirection:part.direction??input.direction});if(layout)p.sides=analysis.reserved.find(g=>g.targets.includes(hit.target)).targets.length>1?1:2;const template=ribHeightRows(analysis,input,{layout}).flatMap(r=>r.contacts).find(c=>c.target===hit.target),anchor=layout?[placement.pivot[0],placement.pivot[1],placement.pivot[2]-placement.position[2]]:template.anchor,manual=manualContactAt(p,hit.ref,anchor);return {error:e.message,contact:{...template,side:manual.side,tangent:manual.tangent,localHeight:manual.height,addReference:hit.ref}};}catch{return {error:e.message};}
}}

// Hit the original part, but require that its surface is also the first visible
// surface in the viewport. A wall, bridge or nearer part must not be bypassed.
export function pickRibAdd({history,input,analysis,objects,camera,rect,x,y,targets}){
 camera.updateMatrixWorld(true);const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2),camera);
 const front=ray.intersectObjects(objects,true).find(visibleRibHit);if(!front)return null;
 const layout=input.type==='reinforcementRibLayout',built=rebuild(layout?layoutSourceFeatures(history,input.sourceRibs):history),candidates=[];
 try{
  for(const [target,mesh]of built){if(!targets.includes(target))continue;const placement=analysis.placements?.find(p=>p.id===target);if(layout&&!placement?.supported)continue;
   const offset=layout?analysis.plates.find(p=>p.index===(placement.plate||0))?.offset||[0,0,0]:[0,0,0];
   mesh.visible=true;mesh.updateMatrix();mesh.geometry.applyMatrix4(mesh.matrix);mesh.position.set(0,0,0);mesh.rotation.set(0,0,0);mesh.scale.set(1,1,1);
   if(layout){mesh.geometry.translate(...placement.pivot.map(v=>-v));mesh.geometry.rotateZ(placement.rotation*Math.PI/180);mesh.geometry.translate(...placement.position.map((v,i)=>v+offset[i]));}
   mesh.updateMatrixWorld(true);const hit=ray.intersectObject(mesh,false)[0];if(!hit||Math.abs(hit.distance-front.distance)>.3)continue;
   const point=hit.point.toArray(),normal=hit.face.normal.clone().normalize().toArray(),ref=layout?originalLayoutReference(placement,point.map((v,i)=>v-offset[i]),normal):{point,normal};
   candidates.push({target,plate:placement?.plate||0,ref,offset,distance:hit.distance});
  }
  return candidates.sort((a,b)=>a.distance-b.distance)[0]||null;
 }finally{for(const mesh of built.values()){mesh.geometry.dispose();for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material])m?.dispose();}}
}
