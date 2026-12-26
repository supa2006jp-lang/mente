import * as THREE from 'three';
import {afterPaint} from './after-paint.js';
import {highlightMaterials} from './highlight-materials.js';

// Use the existing "操作中は簡易表示" switch. The renderer's logical size,
// camera, grid and pointer coordinates are always in CSS pixels.
export function adaptiveViewport(renderer,{enabled=()=>true,request=()=>{},now=()=>performance.now(),wait=150}={}){
 const canvas=renderer.domElement,normal=renderer.getPixelRatio();
 let moving=false,timer,previous,average=0,level=0,frames=0;
 const apply=next=>{
  if(next===level)return;
  level=next;
  const scale=[1,.8,.62][level];
  renderer.setPixelRatio(normal*scale);
  if(level)canvas.dataset.motionResolution=String(scale);
  else delete canvas.dataset.motionResolution;
 };
 function restore(){
  clearTimeout(timer);previous=undefined;average=frames=0;moving=false;
  if(level){apply(0);request();}
 }
 function motion(){
  if(!enabled()){restore();return;}
  moving=true;
  clearTimeout(timer);
  timer=setTimeout(restore,wait);
 }
 function frame(){
  if(!moving)return;
  if(!enabled()){restore();return;}
  const time=now(),delta=previous===undefined?0:time-previous;
  previous=time;
  if(delta>0&&delta<150){average=average?average*.72+delta*.28:delta;frames++;}
  const {triangles,calls}=renderer.info.render;
  const heavy=triangles>=65000||calls>=130||canvas.width*canvas.height>=3000000;
  // Do not reallocate a drawing buffer for an isolated wheel notch.
  if(frames>=2&&(heavy||average>21)&&level===0)apply(1);
  if(frames>=5&&average>30&&level===1)apply(2);
 }
 return {frame,motion,restore,get moving(){return moving;},get level(){return level;}};
}
export function installMotionQuality({renderer,controls,request,enabled}){
 const q=adaptiveViewport(renderer,{enabled,request});
 const canvas=renderer.domElement;
 let active=false;
 controls.addEventListener('start',()=>{active=true;});
 controls.addEventListener('end',()=>{active=false;});
 controls.addEventListener('change',()=>{if(active||q.moving)q.motion();});
 canvas.addEventListener('wheel',q.motion,{passive:true});
 canvas.addEventListener('pointermove',event=>{
  if(event.shiftKey&&event.buttons||event.buttons&6||event.pointerType==='touch'&&event.buttons)q.motion();
 },{passive:true,capture:true});
 window.addEventListener('blur',q.restore);
 window.addEventListener('pagehide',q.restore);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)q.restore();});
 document.addEventListener('change',e=>{if(e.target.id==='interaction-detail-enabled'&&!e.target.checked)q.restore();});
 canvas.addEventListener('webglcontextlost',q.restore);
 return q;
}

// Prepare the shader variants used by the first opaque solid, repeated mesh
// and selection highlights. Never attach the samples to the editable scene.
export function prepareViewportShaders({renderer,scene,camera,schedule=afterPaint}){
 if(!renderer.compileAsync)return;
 const canvas=renderer.domElement;
 let generation=0,stop,cleanup,timer;
 function discard(){
  generation++;stop?.();clearTimeout(timer);
  cleanup?.();cleanup=null;delete canvas.dataset.shaderWarm;
 }
 function warm(){
  discard();
  const token=generation;
  stop=schedule(async()=>{
   if(token!==generation||document.hidden||renderer.getContext().isContextLost())return;
   if(navigator.scheduling?.isInputPending?.()){stop=schedule(warm);return;}
   const probe=new THREE.Scene(),shape=new THREE.BoxGeometry(1,1,1);
   const standard=new THREE.MeshStandardMaterial({roughness:.8});
   const highlights=highlightMaterials();
   const copies=new THREE.InstancedMesh(shape,standard,2);
   probe.add(new THREE.Mesh(shape,standard),copies,new THREE.Mesh(shape,highlights.get('face')),
    new THREE.Line(shape,highlights.get('edge')),new THREE.Points(shape,highlights.get('point')));
   const dispose=()=>{copies.dispose();shape.dispose();standard.dispose();highlights.dispose();probe.clear();};
   cleanup=dispose;
   try{
    await renderer.compileAsync(probe,camera,scene);
    if(token!==generation)return;
    canvas.dataset.shaderWarm='ready';
    // Keep programs referenced until real meshes have had time to use them.
    timer=setTimeout(discard,60000);
   }catch{if(token===generation)discard();}
  },globalThis,1200);
 }
 canvas.addEventListener('webglcontextlost',discard);
 canvas.addEventListener('webglcontextrestored',warm);
 window.addEventListener('pagehide',discard);
 window.addEventListener('pageshow',e=>{if(e.persisted)warm();});
 warm();return discard;
}
