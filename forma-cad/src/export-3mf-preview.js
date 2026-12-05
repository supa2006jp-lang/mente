import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {fitSelectionBox} from './selection-view.js';
import {colorChoiceRgb} from './color-choice.js';
import {mappedColor} from './filament-palette.js';

function fillFaceColors(attribute,shades,palette){
 const values=new Map();
 for(let i=0;i<shades.length;i++){
  const shade=palette?mappedColor(shades[i],palette):shades[i];
  let paint=values.get(shade);
  if(!paint){paint=new THREE.Color(colorChoiceRgb(shade));values.set(shade,paint);}
  for(let j=0;j<3;j++)paint.toArray(attribute.array,i*9+j*3);
 }
 attribute.needsUpdate=true;
}

export function createExport3mfPreview(viewport,onPick=()=>{}){
 const scene=new THREE.Scene(),objects=new THREE.Group(),bounds=new THREE.Box3(),target=new THREE.Vector3();
 const camera=new THREE.OrthographicCamera(-100,100,100,-100,.1,100000);
 camera.up.set(0,0,1);
 scene.background=new THREE.Color(0xeef4f8);
 scene.add(objects,new THREE.HemisphereLight(0xffffff,0x718ba1,2.3));
 const light=new THREE.DirectionalLight(0xffffff,1.8);
 light.position.set(-2,-3,5);scene.add(light);
 let renderer,controls,grid,frame=0,focusId=null,pointerDown,viewDirection=new THREE.Vector3(1,-1,.85);
 let pickBodies=false,previousPalette=null;
 const marker=new THREE.Box3Helper(new THREE.Box3(),0x06778f);
 marker.visible=false;scene.add(marker);
 const ids=new Set();
 const ray=new THREE.Raycaster();

 function draw(){
  frame=0;
  if(ids.size&&viewport.clientWidth&&viewport.clientHeight)renderer.render(scene,camera);
 }
 function schedule(){if(!frame&&ids.size)frame=requestAnimationFrame(draw);}
 function fit(){
  const width=viewport.clientWidth,height=viewport.clientHeight;
  if(!ids.size||!width||!height)return;
  renderer.setSize(width,height,false);
  camera.left=-100*width/height;camera.right=-camera.left;
  camera.far=Math.max(2000,bounds.getSize(target).length()*6);
  bounds.getCenter(target);
  camera.position.copy(target).add(viewDirection);
  camera.lookAt(target);
  controls.target.copy(fitSelectionBox(camera,bounds,width,height));
  controls.update();schedule();
 }
 function init(){
  if(renderer)return;
  renderer=new THREE.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.domElement.setAttribute('aria-label','保存する形状と除外する部品の3Dプレビュー');
  viewport.append(renderer.domElement);
  controls=new OrbitControls(camera,renderer.domElement);
  controls.enableDamping=false;controls.minZoom=.002;controls.maxZoom=10000;
  controls.zoomToCursor=true;
  controls.addEventListener('change',schedule);
  renderer.domElement.addEventListener('webglcontextrestored',schedule);
  renderer.domElement.addEventListener('pointerdown',event=>{
   pointerDown=event.button===0&&event.isPrimary&&!event.shiftKey&&!event.ctrlKey&&!event.metaKey?
    {id:event.pointerId,x:event.clientX,y:event.clientY}:null;
  });
  renderer.domElement.addEventListener('pointercancel',()=>{pointerDown=null;});
  const moved=event=>Math.hypot(event.clientX-pointerDown.x,event.clientY-pointerDown.y)>(event.pointerType==='touch'?8:4);
  renderer.domElement.addEventListener('pointermove',event=>{if(pointerDown&&moved(event))pointerDown=null;});
  renderer.domElement.addEventListener('pointerup',event=>{
   if(!pointerDown||pointerDown.id!==event.pointerId)return;
   const click=event.button===0&&!moved(event);
   pointerDown=null;
   if(!click)return;
   const rect=renderer.domElement.getBoundingClientRect();
   ray.setFromCamera(new THREE.Vector2((event.clientX-rect.left)*2/rect.width-1,1-(event.clientY-rect.top)*2/rect.height),camera);
   const hit=ray.intersectObjects(objects.children.filter(({visible,userData:d})=>
    visible&&(pickBodies?!d.ghost&&!d.overlay&&!d.autoFace:d.autoFace)),false)[0];
   if(hit)onPick(hit.object.userData.id);
   else if(pickBodies)onPick(null);
  });
  new ResizeObserver(fit).observe(viewport);
 }
 function clear(){
  cancelAnimationFrame(frame);frame=0;
  ids.clear();bounds.makeEmpty();focusId=null;pointerDown=null;
  pickBodies=false;previousPalette=null;marker.visible=false;
  delete viewport.dataset.selectedPart;
  for(const mesh of [...objects.children]){
   mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();
  }
  if(grid){grid.removeFromParent();grid.geometry.dispose();grid.material.dispose();grid=null;}
  renderer?.clear();
 }
 function focus(id){
  focusId=id;
  marker.box.makeEmpty();
  for(const mesh of objects.children){
   const selected=mesh.userData.id===id,{overlay,autoFace,ghost}=mesh.userData;
   if(autoFace){
    mesh.visible=id===null||selected;
    mesh.material.opacity=selected ? .95 : .8;
    continue;
   }
   mesh.visible=!overlay||selected;
   const opacity=ghost ? .16 : overlay ? .27 : (!pickBodies&&id!==null&&!selected ? .2 : 1);
   const material=mesh.material;
   const transparent=opacity<1;
   if(material.transparent!==transparent){material.transparent=transparent;material.needsUpdate=true;}
   material.opacity=opacity;material.depthWrite=!transparent;
   material.emissive.setHex(!pickBodies&&selected&&!overlay?0x24415a:0x000000);
   if(pickBodies&&selected&&!ghost)marker.box.union(mesh.geometry.boundingBox);
   mesh.renderOrder=overlay?2:0;
  }
  marker.visible=!marker.box.isEmpty();
  if(id===null)delete viewport.dataset.selectedPart;
  else viewport.dataset.selectedPart=String(id);
  schedule();
 }
 function view(top=false){viewDirection.set(top?0:1,top?-.0001:-1,top?1:.85);fit();}
 function recolor(palette,bodyColors){
  for(const mesh of objects.children){
   const d=mesh.userData;
   if(d.ghost||d.overlay||d.autoFace)continue;
   const override=bodyColors.get(d.id);
   if(previousPalette===palette&&d.override===override)continue;
   const material=mesh.material,vertexColors=!override&&!!d.shades;
   if(vertexColors)fillFaceColors(mesh.geometry.getAttribute('color'),d.shades,palette);
   if(material.vertexColors!==vertexColors){material.vertexColors=vertexColors;material.needsUpdate=true;}
   material.color.set(vertexColors?0xffffff:colorChoiceRgb(override??mappedColor(d.base,palette)));
   d.override=override;
  }
  previousPalette=palette;schedule();
 }
 function show(parts,plateSize,{paint=false}={}){
  clear();
  try{
   init();
   pickBodies=paint;
   renderer.domElement.setAttribute('aria-label',paint?'部品をクリックして着色する3Dプレビュー':'保存する形状と除外する部品の3Dプレビュー');
   for(const {id,vertices,triangles,color,faceColors,overlay=false,autoFace=false,ghost=false} of parts){
    if(!vertices?.length||!triangles?.length)continue;
    let geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(vertices,3)).setIndex(triangles);
    geometry.computeVertexNormals();
    if(faceColors){
     const indexed=geometry;geometry=indexed.toNonIndexed();indexed.dispose();
     const colors=new THREE.BufferAttribute(new Float32Array(triangles.length*3),3);
     fillFaceColors(colors,faceColors);geometry.setAttribute('color',colors);
    }
    geometry.computeBoundingBox();
    const material=autoFace?new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,depthWrite:false,depthTest:false}):
     new THREE.MeshStandardMaterial({color:faceColors?0xffffff:colorChoiceRgb(color),vertexColors:!!faceColors,roughness:.77,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(geometry,material);mesh.userData={id,overlay,autoFace,ghost,base:color,shades:paint?faceColors:null};objects.add(mesh);
    if(autoFace)mesh.renderOrder=3;
    if(!overlay&&!autoFace)bounds.union(geometry.boundingBox);
    ids.add(id);
   }
   if(bounds.isEmpty())throw Error('出力する形状がありません');
   const center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());
   const span=Math.max(size.x,size.y,size.z,1);
   const step=10**Math.floor(Math.log10(span/6));
   const gridSize=plateSize||step*Math.ceil(span*1.3/step);
   grid=new THREE.GridHelper(gridSize,plateSize?18:Math.round(gridSize/step),0x839aaa,0xbbcdd8);
   grid.rotation.x=Math.PI/2;
   grid.position.set(plateSize?plateSize/2:Math.round(center.x/step)*step,plateSize?plateSize/2:Math.round(center.y/step)*step,0);
   scene.add(grid);
   bounds.expandByPoint(new THREE.Vector3(center.x,center.y,0));
   if(plateSize){
    bounds.expandByPoint(new THREE.Vector3(0,0,0));bounds.expandByPoint(new THREE.Vector3(plateSize,plateSize,0));
   }
   focus(null);view();return true;
  }catch{
   clear();return false;
  }
 }
 return {show,clear,focus,view,recolor,has:id=>ids.has(id),get focused(){return focusId;}};
}
