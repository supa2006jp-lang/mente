import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {fitSelectionBox} from './selection-view.js';
import {colorChoiceRgb} from './color-choice.js';
import {mappedColor} from './filament-palette.js';
import {meshBounds} from './export-repair-comparison.js';

const directions={
 iso:new THREE.Vector3(1,-1,.85).normalize(),front:new THREE.Vector3(0,-1,0),back:new THREE.Vector3(0,1,0),
 left:new THREE.Vector3(-1,0,0),right:new THREE.Vector3(1,0,0),
 // The slight tilt keeps the X axis pointing right at both poles of the Z-up orbit.
 top:new THREE.Vector3(0,-.0001,1).normalize(),bottom:new THREE.Vector3(0,-.0001,-1).normalize()
};

function fillFaceColors(attribute,shades,palette,base,override,slots,filaments){
 const values=new Map();
 for(let i=0;i<attribute.count/3;i++){
  const source=shades?.[i]??base,slot=slots?.[i];
  const shade=slot>=0?filaments[slot]:override??(palette?mappedColor(source,palette):source);
  let paint=values.get(shade);
  if(!paint){paint=new THREE.Color(colorChoiceRgb(shade));values.set(shade,paint);}
  for(let j=0;j<3;j++)paint.toArray(attribute.array,i*9+j*3);
 }
 attribute.needsUpdate=true;
}

export function createExport3mfPreview(viewport,onPick=()=>{},onDirectionChange){
 const scene=new THREE.Scene(),objects=new THREE.Group(),bounds=new THREE.Box3(),target=new THREE.Vector3();
 const originals=new THREE.Group();originals.visible=false;scene.add(originals);
 const highlights=new THREE.Group(),paintMeshes=new Map();scene.add(highlights);
 const highlightMaterial=new THREE.MeshBasicMaterial({color:0x40d9f5,transparent:true,opacity:.45,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 let regionPicker=null,selectedRegion=null,highlighted=null,hoverFrame=0;
 let surfaceInput=null,stroke=null;
 const cursors=new THREE.Group(),trail=new THREE.Group();scene.add(cursors,trail);
 const circle=Array.from({length:64},(_,i)=>new THREE.Vector3(Math.cos(i*Math.PI/32),Math.sin(i*Math.PI/32),0));
 const ringGeometry=new THREE.BufferGeometry().setFromPoints(circle),dotGeometry=new THREE.CircleGeometry(1,28),up=new THREE.Vector3(0,0,1);
 const inkMaterial=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,transparent:true,opacity:.48,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
 const rimMaterial=new THREE.LineBasicMaterial({color:0x12c9f0,depthTest:false});
 function drawDabs(info,track=false){
  cursors.clear();
  if(info?.rings){
   inkMaterial.color.set(info.erase?'#f4d599':info.color);
   for(const {point,normal,radius} of info.rings){
    const ring=new THREE.LineLoop(ringGeometry,rimMaterial);
    ring.position.copy(point);ring.quaternion.setFromUnitVectors(up,normal);ring.scale.setScalar(radius);ring.renderOrder=7;cursors.add(ring);
    const dot=new THREE.Mesh(dotGeometry,inkMaterial);dot.position.copy(point);dot.quaternion.copy(ring.quaternion);dot.scale.copy(ring.scale);dot.renderOrder=6;(track?trail:cursors).add(dot);
   }
  }
  if(info?.runs)highlight(info);
  schedule();
 }
 const accents=new THREE.Group(),accentMaterial=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.77,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const camera=new THREE.OrthographicCamera(-100,100,100,-100,.1,100000);
 camera.up.set(0,0,1);
 scene.background=new THREE.Color(0xeef4f8);
 scene.add(objects,accents,new THREE.HemisphereLight(0xffffff,0x718ba1,2.3));
 const light=new THREE.DirectionalLight(0xffffff,1.8);
 light.position.set(-2,-3,5);scene.add(light);
 let renderer,controls,grid,frame=0,focusId=null,pointerDown,pendingFit=null,reportedView;
 let width=0,height=0,framedId=null,regionBox=null,split=null;
 const partBounds=new Map(),originalColors=new Map();
 let pickBodies=false,previousPalette=null,previousInspect=null,activeInspection=null;
 const marker=new THREE.Box3Helper(new THREE.Box3(),0x06778f);
 marker.visible=false;scene.add(marker);
 const ids=new Set();
 const ray=new THREE.Raycaster();
 function highlight(region){
  if(highlighted===region)return;
  for(const mesh of [...highlights.children]){
   mesh.removeFromParent();mesh.geometry.deleteAttribute('position');mesh.geometry.dispose();
  }
  highlighted=region;
  const indices=new Map();
  for(const {index,start,count} of region?.runs??[]){
   const source=paintMeshes.get(index)?.geometry;if(!source)continue;
   if(!indices.has(index))indices.set(index,[]);
   const buffer=indices.get(index);
   for(let k=start*3;k<(start+count)*3;k++)buffer.push(source.index?source.index.getX(k):k);
  }
  for(const [index,faces] of indices){
   const source=paintMeshes.get(index).geometry,geometry=new THREE.BufferGeometry().setAttribute('position',source.getAttribute('position'));
   geometry.setIndex(faces);geometry.boundingSphere=source.boundingBox.getBoundingSphere(new THREE.Sphere());
   const mesh=new THREE.Mesh(geometry,highlightMaterial);mesh.renderOrder=4;highlights.add(mesh);
  }
  schedule();
 }
 function stopHover(){cancelAnimationFrame(hoverFrame);hoverFrame=0;cursors.clear();highlight(split===null?selectedRegion:null);schedule();}
 function regionPreview(picker,selected){
  regionPicker=picker;selectedRegion=picker?selected:null;stopHover();
 }
 function hitsAt(x,y){
  const rect=renderer.domElement.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((x-rect.left)*2/rect.width-1,1-(y-rect.top)*2/rect.height),camera);
  return ray.intersectObjects(objects.children.filter(({visible,userData:d})=>visible&&(pickBodies?!d.ghost&&!d.overlay&&!d.autoFace:d.autoFace)),false);
 }
 function surfaceHit(hit){
  if(!hit)return null;const d=hit.object.userData;
  return {id:d.id,index:d.paintIndex,face:hit.faceIndex,point:hit.point.clone(),normal:hit.face.normal.clone()};
 }
 function strokeSample(x,y){
  const hit=surfaceHit(hitsAt(x,y)[0]);
  if(!hit){stroke.last=null;return;}
  const info=surfaceInput.hover(hit),radius=info?.rings?.[0]?.radius;
  if(!radius)return;
  const last=stroke.last;
  if(last&&last.id===hit.id&&last.point.distanceToSquared(hit.point)<(radius*.2)**2)return;
  stroke.hits.push(hit);stroke.last=hit;
  stroke.spacing=Math.max(.5,Math.min(8,radius*height*camera.zoom/200*.42));drawDabs(info,true);
 }
 function advanceStroke(e){
  const start=stroke.screen,dx=e.clientX-start.x,dy=e.clientY-start.y;
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/(stroke.spacing||3)));
  for(let i=1;i<=steps;i++)strokeSample(start.x+dx*i/steps,start.y+dy*i/steps);
  stroke.screen={x:e.clientX,y:e.clientY};
 }
 function finishStroke(commit){
  if(!stroke)return;const active=stroke;stroke=null;trail.clear();stopHover();
  if(renderer.domElement.hasPointerCapture(active.id))renderer.domElement.releasePointerCapture(active.id);
  if(commit)surfaceInput?.stroke(active.hits);
 }

 function draw(){
  frame=0;
  if(!ids.size||!viewport.clientWidth||!viewport.clientHeight)return;
  if(split===null)renderer.render(scene,camera);
  else{
   const x=Math.round(width*split),showMarker=marker.visible;
   renderer.setScissorTest(true);
   if(x>0){
    objects.visible=false;accents.visible=false;originals.visible=true;marker.visible=false;
    renderer.setScissor(0,0,x,height);renderer.render(scene,camera);
   }
   originals.visible=false;objects.visible=true;accents.visible=true;marker.visible=showMarker;
   if(x<width){renderer.setScissor(x,0,width-x,height);renderer.render(scene,camera);}
   renderer.setScissorTest(false);
  }
  if(onDirectionChange){
   const direction=camera.getWorldDirection(target).negate();
   const name=Object.keys(directions).find(key=>direction.dot(directions[key])>1-1e-8)??'';
   if(name!==reportedView){reportedView=name;onDirectionChange(name);}
  }
 }
 function schedule(){if(!frame&&ids.size)frame=requestAnimationFrame(draw);}
 function sizeCanvas(){
  const w=viewport.clientWidth,h=viewport.clientHeight;
  if(!ids.size||!w||!h)return false;
  if(w!==width||h!==height){
   width=w;height=h;renderer.setSize(w,h,false);
   camera.left=-100*w/h;camera.right=-camera.left;camera.updateProjectionMatrix();
  }
  return true;
 }
 function fit(direction=camera.getWorldDirection(new THREE.Vector3()).negate()){
  if(!ids.size)return;
  if(!sizeCanvas()){pendingFit=direction;return;}
  pendingFit=null;
  const box=regionBox??partBounds.get(framedId)??bounds;
  box.getCenter(target);
  camera.position.copy(target).add(direction);
  camera.lookAt(target);
  controls.target.copy(fitSelectionBox(camera,box,width,height,framedId===null&&!regionBox?1:.0001));
  controls.update();schedule();
 }
 function resize(){
  if(!sizeCanvas())return;
  if(pendingFit)fit(pendingFit);else schedule();
 }
 function cameraState(){
  if(!ids.size||pendingFit)return null;
  return {bounds:bounds.clone(),framedId,regionBox:regionBox?.clone(),framedBounds:partBounds.get(framedId)?.clone(),position:camera.position.clone(),target:controls.target.clone(),zoom:camera.zoom};
 }
 function init(){
  if(renderer)return;
  renderer=new THREE.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.domElement.setAttribute('aria-label','保存する形状と除外する部品の3Dプレビュー');
  viewport.append(renderer.domElement);
  controls=new OrbitControls(camera,renderer.domElement);
  controls.enableDamping=false;controls.minZoom=.002;controls.maxZoom=10000;
  controls.mouseButtons.MIDDLE=THREE.MOUSE.PAN;
  controls.zoomToCursor=true;
  controls.addEventListener('change',schedule);
  renderer.domElement.addEventListener('webglcontextrestored',schedule);
  renderer.domElement.addEventListener('pointerdown',event=>{
   stopHover();
   // OrbitControls swaps PAN and ROTATE on Shift. Both plain and CAD Shift-left should orbit.
   if(event.button===0)controls.mouseButtons.LEFT=event.shiftKey?THREE.MOUSE.PAN:THREE.MOUSE.ROTATE;
   pointerDown=event.button===0&&event.isPrimary&&!event.shiftKey&&!event.ctrlKey&&!event.metaKey&&!event.altKey?
    {id:event.pointerId,x:event.clientX,y:event.clientY}:null;
   if(stroke&&event.pointerId!==stroke.id){finishStroke(false);pointerDown=null;}
   if(pointerDown&&split===null&&surfaceInput?.draw){
    stroke={id:event.pointerId,hits:[],screen:{x:event.clientX,y:event.clientY}};pointerDown=null;
    renderer.domElement.setPointerCapture(event.pointerId);strokeSample(event.clientX,event.clientY);
    event.preventDefault();event.stopImmediatePropagation();
   }
  },{capture:true});
  renderer.domElement.addEventListener('pointercancel',()=>{finishStroke(false);pointerDown=null;});
  renderer.domElement.addEventListener('lostpointercapture',e=>{if(stroke?.id===e.pointerId)finishStroke(false);});
  renderer.domElement.addEventListener('pointermove',e=>{if(stroke?.id===e.pointerId){advanceStroke(e);e.stopImmediatePropagation();}},{capture:true});
  renderer.domElement.addEventListener('pointerup',e=>{if(stroke?.id===e.pointerId){advanceStroke(e);finishStroke(true);e.stopImmediatePropagation();}},{capture:true});
  const moved=event=>Math.hypot(event.clientX-pointerDown.x,event.clientY-pointerDown.y)>(event.pointerType==='touch'?8:4);
  renderer.domElement.addEventListener('pointermove',event=>{
   if((regionPicker||surfaceInput)&&split===null&&!event.buttons&&event.pointerType!=='touch'){
    cancelAnimationFrame(hoverFrame);
    hoverFrame=requestAnimationFrame(()=>{
     hoverFrame=0;if(split!==null)return;
     const hit=hitsAt(event.clientX,event.clientY)[0],d=hit?.object.userData;
     if(surfaceInput&&hit)drawDabs(surfaceInput.hover(surfaceHit(hit)));
     else{cursors.clear();highlight(d?regionPicker?.(d.id,d.paintIndex,hit.faceIndex):selectedRegion);schedule();}
    });
   }
   if(pointerDown?.id!==event.pointerId)return;
   if(moved(event))pointerDown=null;
   else if(pickBodies)event.stopPropagation(); // Hold the orbit still within the tap tolerance.
  });
  renderer.domElement.addEventListener('pointerleave',stopHover);
  renderer.domElement.addEventListener('pointerup',event=>{
   if(!pointerDown||pointerDown.id!==event.pointerId)return;
   const click=event.button===0&&!moved(event);
   pointerDown=null;
   if(!click||split!==null)return;
   const hits=hitsAt(event.clientX,event.clientY);
   const hit=activeInspection?hits.find(({object,faceIndex})=>{
    const {id,shades,base,paintIndex}=object.userData,value=activeInspection.faceSlots?.get(paintIndex)?.[faceIndex];
    const slot=value>=0?value:activeInspection.bodySlots.get(id)??activeInspection.sourceSlots.get((shades?.[faceIndex]??base).toLowerCase());
    return slot===activeInspection.inspectSlot;
   }):hits[0];
   if(hit){
    const {id,shades,base,paintIndex}=hit.object.userData;
    onPick(id,shades?.[hit.faceIndex]??base,paintIndex,hit.faceIndex,surfaceHit(hit));
   }
   else if(pickBodies)onPick(null);
  });
  new ResizeObserver(resize).observe(viewport);
 }
 function clear(){
  finishStroke(false);surfaceInput=null;trail.clear();cursors.clear();
  regionPreview(null,null);paintMeshes.clear();
  cancelAnimationFrame(frame);frame=0;
  ids.clear();partBounds.clear();bounds.makeEmpty();focusId=null;framedId=null;regionBox=null;pointerDown=null;split=null;
  pickBodies=false;previousPalette=null;previousInspect=null;activeInspection=null;marker.visible=false;pendingFit=null;reportedView=undefined;
  delete viewport.dataset.selectedPart;
  for(const mesh of [...originals.children]){
   mesh.removeFromParent();mesh.geometry.deleteAttribute('position');mesh.geometry.deleteAttribute('normal');
   mesh.geometry.setIndex(null);mesh.geometry.dispose();mesh.material.dispose();
  }
  for(const mesh of [...objects.children]){
   removeAccent(mesh);mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();
  }
  if(grid){grid.removeFromParent();grid.geometry.dispose();grid.material.dispose();grid=null;}
  // Disposed geometries can still be retained by the last WebGL render list.
  // The next show() will size the drawing buffer to the visible dialog.
  if(renderer){
   renderer.renderLists.dispose();
   if(width||height){renderer.setSize(1,1,false);width=height=0;}
  }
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
   if(pickBodies&&!ghost&&!overlay){
    if(selected)marker.box.union(mesh.geometry.boundingBox);
    continue;
   }
   mesh.visible=!overlay||selected;
   const opacity=ghost ? .16 : overlay ? .27 : (!pickBodies&&id!==null&&!selected ? .2 : 1);
   const material=mesh.material;
   const transparent=opacity<1;
   if(material.transparent!==transparent){material.transparent=transparent;material.needsUpdate=true;}
   material.opacity=opacity;material.depthWrite=!transparent;
   material.emissive.setHex(!pickBodies&&selected&&!overlay?0x24415a:0x000000);
   mesh.renderOrder=overlay?2:0;
  }
  marker.visible=!marker.box.isEmpty();
  if(id===null)delete viewport.dataset.selectedPart;
  else viewport.dataset.selectedPart=String(id);
  schedule();
 }
 function view(name='iso'){fit(directions[name===true?'top':name]??directions.iso);}
 function compare(value){
  split=typeof value==='number'?Math.max(0,Math.min(1,value)):null;
  stopHover();
  if(split!==null&&!originals.children.length)for(const mesh of objects.children){
   const {ghost,autoFace,overlay,shades,base}=mesh.userData;if(autoFace||overlay)continue;
   const source=mesh.geometry,geometry=new THREE.BufferGeometry();
   for(const key of ['position','normal'])geometry.setAttribute(key,source.getAttribute(key));
   geometry.setIndex(source.index);geometry.boundingBox=source.boundingBox;
   if(shades){
    const buffer=new THREE.BufferAttribute(new Float32Array(shades.length*9),3);
    fillFaceColors(buffer,shades);geometry.setAttribute('color',buffer);
   }
   const material=mesh.material.clone();
   material.vertexColors=!!shades;material.color.set(shades?0xffffff:colorChoiceRgb(base));
   material.opacity=ghost ? .16 : 1;material.transparent=!!ghost;material.depthWrite=!ghost;
   originals.add(new THREE.Mesh(geometry,material));
  }
  schedule();
 }
 function removeAccent(mesh){
  const accent=mesh.userData.accent;if(!accent)return;
  // The opaque overlay owns its index. Its position and normal buffers belong to the original mesh.
  accent.removeFromParent();accent.geometry.deleteAttribute('position');accent.geometry.deleteAttribute('normal');accent.geometry.dispose();
  mesh.userData.accent=null;
 }
 function markFaces(mesh,inspection,override,faceSlots){
  const {shades,base}=mesh.userData,{sourceSlots,inspectSlot}=inspection;
  if(!faceSlots&&(override!==undefined||!shades))return (override??sourceSlots.get(base.toLowerCase()))===inspectSlot;
  const indices=[];
  const count=faceSlots?.length??shades.length;
  for(let i=0;i<count;i++){
   const value=faceSlots?.[i],slot=value>=0?value:override??sourceSlots.get((shades?.[i]??base).toLowerCase());
   if(slot===inspectSlot)indices.push(3*i,3*i+1,3*i+2);
  }
  if(!indices.length)return false;
  if(indices.length===count*3)return true;
  const geometry=new THREE.BufferGeometry();
  for(const key of ['position','normal'])geometry.setAttribute(key,mesh.geometry.getAttribute(key));
  geometry.setIndex(indices);geometry.boundingSphere=mesh.geometry.boundingBox.getBoundingSphere(new THREE.Sphere());
  const accent=new THREE.Mesh(geometry,accentMaterial);mesh.userData.accent=accent;accents.add(accent);
  return false;
 }
 function recolor(palette,bodyColors,showOriginal=false,inspection=null,paint=null){
  activeInspection=inspection;
  if(showOriginal){palette=originalColors;bodyColors=originalColors;}
  const slot=inspection?.inspectSlot??null;
  const ink=inspection&&colorChoiceRgb(inspection.filaments[slot]);
  if(inspection)accentMaterial.color.set(ink);
  for(const mesh of objects.children){
   const d=mesh.userData;
   if(d.ghost||d.overlay||d.autoFace)continue;
   const override=bodyColors.get(d.id),bodySlot=inspection?.bodySlots.get(d.id);
   const faceSlots=showOriginal?undefined:paint?.faceSlots.get(d.paintIndex);
   if(previousPalette===palette&&previousInspect===slot&&d.override===override&&d.inspectedOverride===bodySlot&&d.faceSlots===faceSlots)continue;
   removeAccent(mesh);
   if(faceSlots&&!mesh.geometry.getAttribute('color')){
    const indexed=mesh.geometry;
    if(indexed.index){mesh.geometry=indexed.toNonIndexed();mesh.geometry.boundingBox=indexed.boundingBox;indexed.dispose();}
    mesh.geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(faceSlots.length*9),3));
   }
   const material=mesh.material,vertexColors=!inspection&&(!!faceSlots||(!override&&!!d.shades));
   if(vertexColors)fillFaceColors(mesh.geometry.getAttribute('color'),d.shades,palette,d.base,override,faceSlots,paint?.filaments);
   if(material.vertexColors!==vertexColors){material.vertexColors=vertexColors;material.needsUpdate=true;}
   const faded=!!inspection&&!markFaces(mesh,inspection,bodySlot,faceSlots);
   if(material.transparent!==faded){material.transparent=faded;material.needsUpdate=true;}
   material.opacity=faded ? .17 : 1;material.depthWrite=!faded;
   material.color.set(faded?0x8996a3:inspection?ink:vertexColors?0xffffff:colorChoiceRgb(override??mappedColor(d.base,palette)));
   d.override=override;d.inspectedOverride=bodySlot;d.faceSlots=faceSlots;
  }
  previousPalette=palette;previousInspect=slot;schedule();
 }
 function show(parts,plateSize,{paint=false,cameraState:previous}={}){
  clear();
  try{
   init();
   pickBodies=paint;
   renderer.domElement.setAttribute('aria-label',paint?'部品をクリックして着色する3Dプレビュー':'保存する形状と除外する部品の3Dプレビュー');
   for(const {id,vertices,triangles,color,faceColors,paintIndex,overlay=false,autoFace=false,ghost=false} of parts){
    if(!vertices?.length||!triangles?.length)continue;
    // The scope preview only reads these attributes. Share typed display
    // arrays without converting them to large temporary JS arrays first.
    const position=vertices instanceof Float32Array?new THREE.BufferAttribute(vertices,3):new THREE.Float32BufferAttribute(vertices,3);
    const index=ArrayBuffer.isView(triangles)?new THREE.BufferAttribute(triangles,1):triangles;
    let geometry=new THREE.BufferGeometry().setAttribute('position',position).setIndex(index);
    geometry.computeVertexNormals();
    if(faceColors){
     const indexed=geometry;geometry=indexed.toNonIndexed();indexed.dispose();
     const colors=new THREE.BufferAttribute(new Float32Array(triangles.length*3),3);
     fillFaceColors(colors,faceColors);geometry.setAttribute('color',colors);
    }
    if(paint&&!ghost&&!overlay&&!autoFace){
     // A repaired 3MF can give several body ranges the same vertex buffer.
     const {lo,hi}=meshBounds({vertices,triangles});
     geometry.boundingBox=new THREE.Box3(new THREE.Vector3(...lo),new THREE.Vector3(...hi));
     if(!partBounds.has(id))partBounds.set(id,new THREE.Box3());
     partBounds.get(id).union(geometry.boundingBox);
    }else geometry.computeBoundingBox();
    const material=autoFace?new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,depthWrite:false,depthTest:false}):
     new THREE.MeshStandardMaterial({color:faceColors?0xffffff:colorChoiceRgb(color),vertexColors:!!faceColors,roughness:.77,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(geometry,material);mesh.userData={id,overlay,autoFace,ghost,paintIndex,base:color,shades:paint?faceColors:null};objects.add(mesh);
    if(paint&&paintIndex!==undefined&&!ghost&&!overlay&&!autoFace)paintMeshes.set(paintIndex,mesh);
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
   camera.far=Math.max(2000,bounds.getSize(target).length()*6);
   if(partBounds.has(previous?.framedId))framedId=previous.framedId;
   const sameFrame=previous?.framedId==null||(framedId!==null&&previous.framedBounds?.equals(partBounds.get(framedId)));
   if(previous&&previous.bounds.equals(bounds)&&sameFrame){
    regionBox=previous.regionBox?.clone()??null;
    sizeCanvas();camera.position.copy(previous.position);controls.target.copy(previous.target);
    camera.zoom=previous.zoom;camera.updateProjectionMatrix();controls.update();
   }else if(previous)fit(previous.position.clone().sub(previous.target).normalize());
   else view();
   focus(null);return true;
  }catch{
   clear();return false;
  }
 }
 function refine(parts,placement){
  for(const p of parts??[]){
   const mesh=paintMeshes.get(p.paintIndex);if(!mesh||!p.brushSteps?.length||mesh.userData.surface===p)continue;
   const d=mesh.userData;stopHover();removeAccent(mesh);
   const coords=placement?p.vertices.map((v,i)=>v*placement.scale+placement.offset[i%3]):p.vertices;
   const indexed=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(coords,3)).setIndex(p.triangles);
   indexed.computeVertexNormals();const g=indexed.toNonIndexed();indexed.dispose();
   g.boundingBox=mesh.geometry.boundingBox;g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(p.triangles.length*3),3));
   mesh.geometry.dispose();mesh.geometry=g;d.surface=p;d.shades=p.faceColors;d.faceSlots=null;previousPalette=null;
  }
 }
 return {show,clear,focus,view,cameraState,recolor,compare,regionPreview,refine,surfaceInput(input){if(surfaceInput!==input){finishStroke(false);surfaceInput=input;stopHover();}viewport.dataset.paintMode=input?.draw?'brush':'select';},has:id=>ids.has(id),get focused(){return focusId;},
  fit(){framedId=null;regionBox=null;fit();},
  fitRegion({lo,hi,direction}){
   regionBox=new THREE.Box3(new THREE.Vector3(...lo),new THREE.Vector3(...hi));framedId=focusId;marker.box.copy(regionBox);marker.visible=true;
   const normal=direction&&new THREE.Vector3(...direction);
   if(normal&&Math.abs(normal.z)>.999999)normal.copy(normal.z>0?directions.top:directions.bottom);
   fit(normal??undefined);
  },
  fitSelected(){if(partBounds.has(focusId)){regionBox=null;framedId=focusId;focus(focusId);fit();}}
 };
}
