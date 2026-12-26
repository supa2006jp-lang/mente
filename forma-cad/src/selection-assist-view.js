import * as THREE from 'three';
import {cadFaceGroup,cadFaceGeometry} from './face-selection.js';
import {cylindricalSelection} from './cylindrical-selection.js';
import {planarFace} from './frames.js';
import {regionFaceGeometry} from './regions.js';
import {roundPointMaterial} from './round-point-material.js';
import {waitingForSelection} from './viewport-details.js';

const vec=p=>p.isVector3?p:new THREE.Vector3(...p);
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export const lensZoom=5;
export function lensPoint(anchor,pointer,rect,diameter){
 const r=diameter/2,ax=anchor.clientX-rect.left,ay=anchor.clientY-rect.top;
 // Keep the entire lens in the canvas near a viewport corner. Its centre
 // need not be at the press point, but the point under the cursor stays put.
 const x=clamp(ax,r,rect.width-r),y=clamp(ay,r,rect.height-r);
 function limit(dx,dy){
  const k=Math.min(1,(r-7)/Math.max(.001,Math.hypot(dx,dy)));
  return [dx*k,dy*k];
 }
 const [ox,oy]=limit(ax-x,ay-y);
 const [u,v]=limit(ox+(pointer.clientX-anchor.clientX),oy+(pointer.clientY-anchor.clientY));
 const sourceX=ax-ox/lensZoom,sourceY=ay-oy/lensZoom;
 return {x,y,u:u+r,v:v+r,sourceX,sourceY,
  clientX:anchor.clientX+(u-ox)/lensZoom,clientY:anchor.clientY+(v-oy)/lensZoom};
}

export function createSelectionView({scene,host,canvas,renderer,camera,meshes,getFeatures,render,renderHighlight=render}){
 let mark=null,ref=null,ghost=false,lens=null;
 const ghosts=new Map();
 function remove(){
  if(mark){scene.remove(mark);mark.geometry.dispose();mark.material.dispose();mark=null;renderHighlight();}
  ref=null;delete host.dataset.pickPreview;
 }
 function show(c,behind=false){
  const hit=c?.hit,mesh=hit?.mesh||hit?.object;
  if(!mesh||c.kind==='body'&&!behind){remove();return;}
  // A hover must not repeat a pending polygon union or cylinder fit on the UI
  // thread. Keep a single moving indicator until the exact contour is ready.
  const waiting=c.kind==='face'&&!behind&&!lens&&hit.point&&waitingForSelection(mesh.geometry);
  if(waiting&&!waiting.signal.aborted){
   if(ref?.waiting!==waiting||ref.mesh!==mesh){
    remove();
    const g=new THREE.BufferGeometry().setFromPoints([hit.point]);
    mark=new THREE.Points(g,roundPointMaterial({color:0x24c9f2,size:9,sizeAttenuation:false,depthTest:false,depthWrite:false}));
    mark.renderOrder=115;mark.raycast=()=>{};mark.userData.viewportHighlight=true;
    scene.add(mark);host.dataset.pickPreview='pending-face';
    const ticket=ref={waiting,mesh,current:c};
    waiting.done.then(()=>{
     if(ref!==ticket)return;
     remove();
     if(!waiting.signal.aborted&&mesh.visible&&meshes.get(mesh.userData.bodyId)===mesh)show(ticket.current);
    });
   }else{
    ref.current=c;
    const p=mark.geometry.attributes.position;
    p.setXYZ(0,hit.point.x,hit.point.y,hit.point.z);p.needsUpdate=true;
    mark.frustumCulled=false;
   }
   renderHighlight();return;
  }
  if(ref&&ref.kind===c.kind&&ref.mesh===mesh&&ref.geometry===mesh.geometry&&ref.behind===behind){
   if(c.kind==='body')return;
   if(c.kind==='face'&&(ref.faceIndex===hit.faceIndex||ref.ranges?.some(r=>hit.faceIndex*3>=r.start&&hit.faceIndex*3<r.start+r.count)))return;
   if(c.kind==='edge'&&ref.a.equals(hit.a)&&ref.b.equals(hit.b))return;
   if(c.kind==='point'&&ref.point.equals(hit.point))return;
  }
  remove();
  const common={depthWrite:false,depthTest:!behind,transparent:true};
  let ranges;
  try{
   if(c.kind==='point'){
    const g=new THREE.BufferGeometry().setFromPoints([hit.point]);
    mark=new THREE.Points(g,roundPointMaterial({color:0x00af64,size:13,sizeAttenuation:false,depthTest:false,depthWrite:false}));
   }else if(c.kind==='edge'){
    const points=(hit.curve||hit.arc||hit.circle)?.points?.map(vec)||[hit.a,hit.b];
    mark=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),
     new THREE.LineBasicMaterial({color:0xff8000,depthTest:false,depthWrite:false}));
   }else{
    let g;
    if(c.kind==='body')g=mesh.geometry.clone();
    else{
     const group=cadFaceGroup(mesh.geometry,hit.faceIndex);
     if(group){g=cadFaceGeometry(mesh.geometry,group);ranges=group.parts||[group];}
     else{
      const cyl=cylindricalSelection(getFeatures(),c.bodyId,mesh.geometry,hit.faceIndex,hit.point);
      if(cyl?.geometry)g=cyl.geometry;
      else{
       const face=planarFace(mesh.geometry,hit.faceIndex,{includeTriangles:true});
       ranges=face.triangleRanges;
       g=regionFaceGeometry(face);
      }
     }
    }
    mark=new THREE.Mesh(g,new THREE.MeshBasicMaterial({...common,color:0x24c9f2,
     opacity:behind?.63:.36,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
    mark.matrixAutoUpdate=false;mark.matrix.copy(mesh.matrixWorld);
   }
  }catch{return;}
  mark.renderOrder=115;mark.raycast=()=>{};
  mark.userData.viewportHighlight=true;
  scene.add(mark);
  host.dataset.pickPreview=c.kind;
  ref={kind:c.kind,mesh,geometry:mesh.geometry,behind,faceIndex:hit.faceIndex,ranges,a:hit.a,b:hit.b,point:hit.point};
  renderHighlight();
 }
 function transparent(material){
  if(!ghosts.has(material)){
   const copy=material.clone();
   copy.transparent=true;copy.opacity=material.isLineBasicMaterial?.12:.16;copy.depthWrite=false;
   ghosts.set(material,copy);
  }
  return ghosts.get(material);
 }
 // Substitute display materials only for the render pass. The scene, saved
 // colours, visibility and the ray used to enumerate depths are untouched.
 function withDepth(callback){
  if(!ghost)return callback();
  const restore=[];
  try{
   for(const mesh of meshes.values()){
    if(!mesh.visible)continue;
    for(const object of [mesh,mesh.children[0]]){
     if(!object?.material)continue;
     const material=object.material;restore.push([object,material]);
     object.material=Array.isArray(material)?material.map(transparent):transparent(material);
    }
   }
   return callback();
  }finally{for(const [object,material] of restore)object.material=material;}
 }
 function through(enabled){
  if(enabled===ghost)return;
  ghost=enabled;host.toggleAttribute('data-pick-through',ghost);
  if(!enabled){for(const m of ghosts.values())m.dispose();ghosts.clear();}
  render();
 }
 function openLens(anchor){
  closeLens();
  const rect=canvas.getBoundingClientRect(),diameter=Math.min(232,Math.floor(Math.min(rect.width,rect.height)-4));
  if(diameter<32)return false;
  const node=document.createElement('div');node.id='selection-lens';
  const image=document.createElement('canvas'),cross=document.createElement('i');
  const pixels=Math.round(diameter*Math.min(2,devicePixelRatio||1));
  image.width=image.height=pixels;node.style.width=node.style.height=diameter+'px';
  node.append(image,cross);host.append(node);
  const target=new THREE.WebGLRenderTarget(pixels,pixels);
  target.texture.colorSpace=renderer.outputColorSpace;
  const ctx=image.getContext('2d'),data=ctx.createImageData(pixels,pixels);
  lens={anchor,node,diameter,cross,target,ctx,data,pixels,view:camera.clone()};
  host.dataset.selectionLens=String(lensZoom);
  return true;
 }
 function lensPosition(pointer){
  if(!lens)return pointer;
  return lensPoint(lens.anchor,pointer,canvas.getBoundingClientRect(),lens.diameter);
 }
 function drawLens(p){
  if(!lens)return;
  const {node,diameter,cross,target,ctx,data,pixels,view}=lens;
  const rect=canvas.getBoundingClientRect(),side=diameter/lensZoom;
  node.style.left=p.x+'px';node.style.top=p.y+'px';
  cross.style.left=p.u+'px';cross.style.top=p.v+'px';
  view.copy(camera);
  view.setViewOffset(rect.width,rect.height,p.sourceX-side/2,p.sourceY-side/2,side,side);
  view.updateProjectionMatrix();view.updateMatrixWorld(true);
  const previous=renderer.getRenderTarget();
  try{
   renderer.setRenderTarget(target);
   withDepth(()=>renderer.render(scene,view));
   renderer.readRenderTargetPixels(target,0,0,pixels,pixels,new Uint8Array(data.data.buffer));
   ctx.putImageData(data,0,0);
  }finally{renderer.setRenderTarget(previous);}
 }
 function closeLens(){
  if(!lens)return;
  lens.node.remove();lens.target.dispose();lens=null;
  delete host.dataset.selectionLens;
  render();
 }
 return {show,remove,through,withDepth,openLens,lensPosition,drawLens,closeLens};
}
