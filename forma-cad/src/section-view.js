import {cadPosition} from './cad-coordinates.js';
import {sectionCap} from './section-cap.js';
export {sectionCap} from './section-cap.js';
import {sectionSplitSpec,sectionCenter,sectionColors,sectionBasis,sectionFaceOrientation} from './section-split.js';
import {draggablePanel} from './draggable-panel.js';
import {sectionOverlayClipping} from './section-overlays.js';
import {sectionInitialView} from './section-initial-view.js';
import {sectionFaceView} from './section-face-view.js';
import {sectionBodyColors,sectionSelectionVisibility} from './section-body-colors.js';
import {sectionBodyLabels,sectionBodyAnchor,sectionRetainedAnchor} from './section-body-labels.js';
import {sectionSketchPlane} from './section-sketch-plane.js';
import {sketchSectionReverse} from './sketch-section-side.js';
import * as THREE from 'three';
import {volumeDisplayMeshes} from './volume-color-view.js';
import {colorChoiceRgb} from './color-choice.js';

export function sectionSegments(geometry,plane){
 const p=cadPosition(geometry),ix=geometry.index,out=[];const count=ix?ix.count:p.count;
 for(let i=0;i<count;i+=3){const vs=[0,1,2].map(j=>new THREE.Vector3().fromBufferAttribute(p,ix?ix.getX(i+j):i+j)),ds=vs.map(v=>{const d=plane.distanceToPoint(v);return Math.abs(d)<1e-7?0:d;}),hits=[];
  if(ds.every(d=>d===0))continue;
  for(let j=0;j<3;j++){const k=(j+1)%3;if(ds[j]===0)hits.push(vs[j]);else if(ds[j]*ds[k]<0)hits.push(vs[j].clone().lerp(vs[k],ds[j]/(ds[j]-ds[k])));}
  const unique=hits.filter((v,j)=>!hits.slice(0,j).some(w=>w.distanceToSquared(v)<1e-12));if(unique.length===2)out.push(...unique[0].toArray(),...unique[1].toArray());
 }return out;
}
export function sectionView({renderer,scene,meshes,raycaster,host,camera,getControls,getSelectedBody=()=>null,getSelectedFace=()=>null,getSketchPlane=()=>null,getOverlays=()=>[],getSelectionOverlays=()=>[],getBodyName=id=>id,canSplit=()=>true,canSketch=()=>false,onSketch,onFaceView=()=>{},onSplit,onClose=()=>{}}){
 renderer.localClippingEnabled=true;const plane=new THREE.Plane(),group=new THREE.Group();scene.add(group);let active=false,splitBusy=false,splitError='',editing=false,usingSketch=false;const suppressedMaterials=new Map();let automaticSketch=null,dismissedSketch=null;
 const panel=document.createElement('div');panel.id='section-panel';panel.hidden=true;panel.innerHTML='<label>分離するボディ<select id="section-target"></select></label><label>平面<select id="section-plane"><option>XY</option><option>XZ</option><option>YZ</option></select></label><label>位置 (mm)<input id="section-offset" type="number" step="0.1" value="0"></label><button id="section-center" type="button">ボディの中央に合わせる</button><label><input id="section-preview" type="checkbox"> 色付き分離プレビュー</label><label><input id="section-reverse" type="checkbox" checked> 反対側を表示</label><label>残す側<select id="section-keep"><option value="both">両側を残す</option><option value="positive">＋側を残す</option><option value="negative" selected>−側を残す</option></select></label><div id="section-color-legend"><span class="section-negative">● −側</span><span class="section-positive">● ＋側</span></div><button id="section-split" type="button">この位置で分離</button><p id="section-split-error" role="status" aria-live="polite"></p><small>赤は取り除く側です。片側の断面を見るには色付きプレビューをオフ。履歴から再編集できます。</small><button id="section-close" type="button">断面表示を終了</button>';host.parentElement.append(panel);draggablePanel(panel,'断面表示');
 const button=document.createElement('button');button.id='section-toggle';button.textContent='◩ 断面表示';button.setAttribute('aria-pressed','false');document.querySelector('.navigation').append(button);
 const input=id=>panel.querySelector('#'+id);
 const sketchButton=document.createElement('button');sketchButton.id='section-sketch';sketchButton.type='button';sketchButton.textContent='この断面でスケッチ';sketchButton.title='断面の位置・向きを基準に、ボディを分割せずに作図します';input('section-split').before(sketchButton);
 const clipOverlays=sectionOverlayClipping();
 const identifyLabel=document.createElement('label');identifyLabel.innerHTML='<input id="section-body-identify" type="checkbox" checked> ボディ名・色分け';
 const bodyLegend=document.createElement('div');bodyLegend.id='section-body-legend';bodyLegend.hidden=true;input('section-target').parentElement.after(identifyLabel,bodyLegend);
 const colorBodies=sectionBodyColors(),selectionVisibility=sectionSelectionVisibility(),bodyLabels=sectionBodyLabels({host,camera,legend:bodyLegend});
 let customFrame=null;const faceOption=new Option('選択した面に平行','CUSTOM');faceOption.hidden=true;input('section-plane').add(faceOption);
 const inspection=document.createElement('details');inspection.className='solid-section-info';inspection.hidden=true;
 input('section-target').parentElement.before(inspection);
 let centerSection=null;
 function dropInspection(){
  if(!centerSection)return;
  centerSection=null;inspection.hidden=true;inspection.replaceChildren();faceOption.textContent='選択した面に平行';
 }
 function updateTargets(preferred){
  const target=input('section-target'),value=preferred||target.value,items=[...meshes].filter(([,mesh])=>mesh.visible).map(([id])=>[id,getBodyName(id)]);
  const key=JSON.stringify(items);
  if(key!==target.dataset.items){target.replaceChildren(...items.map(([id,name])=>new Option(name,id)));target.dataset.items=key;}
  if(items.some(([id])=>id===value))target.value=value;
 }
 function splitSpec(){const target=input('section-target').value;return sectionSplitSpec({target,plane:input('section-plane').value,frame:customFrame,offset:input('section-offset').value,keep:input('section-keep').value},meshes.get(target));}
 function updateSplitState(){
  input('section-target').disabled=splitBusy||editing||usingSketch;
  input('section-center').disabled=splitBusy||usingSketch||!meshes.get(input('section-target').value)?.visible;
  for(const id of ['section-plane','section-offset','section-preview','section-keep'])input(id).disabled=splitBusy||usingSketch;
  input('section-reverse').disabled=splitBusy||usingSketch||input('section-preview').checked;
  sketchButton.disabled=splitBusy||usingSketch||editing||!onSketch||!canSketch()||!meshes.get(input('section-target').value)?.visible;
  sketchButton.textContent=usingSketch?'この断面で作図中':'この断面でスケッチ';
  let hint='';try{splitSpec();if(!canSplit())hint='先に現在の編集や操作を終了してください。';}catch(error){hint=error.message;}
  const action=input('section-split'),label=splitBusy?'分離を計算中…':editing?'変更を適用':'この位置で分離';action.disabled=splitBusy||usingSketch||!!hint;if(action.textContent!==label)action.textContent=label;
  const message=splitBusy?'分離を計算中…':splitError||(usingSketch?'断面の位置を固定して作図中です。通常表示に戻すには「断面表示を終了」を押してください。':hint),status=input('section-split-error');if(status.textContent!==message)status.textContent=message;
 }
 function setBusy(value){splitBusy=value;for(const control of panel.querySelectorAll('input,select,button'))control.disabled=value;button.disabled=value;handle.disabled=value;updateSplitState();}
 input('section-center').onclick=()=>{
  if(splitBusy||usingSketch||!active)return;
  try{input('section-offset').value=sectionCenter(meshes.get(input('section-target').value),input('section-plane').value,customFrame);splitError='';refresh();}catch(error){splitError=error.message;updateSplitState();}
 };
 input('section-split').onclick=async()=>{
  if(splitBusy||usingSketch||!active)return;
  try{const spec=splitSpec();if(!canSplit())throw Error('先に現在の編集や操作を終了してください。');splitError='';setBusy(true);await onSplit(spec);setActive(false,{applied:true});}
  catch(error){splitError=error.message;}
  finally{setBusy(false);}
 };
 sketchButton.onclick=()=>{
  if(!active||splitBusy||usingSketch||editing||!onSketch||!canSketch())return;
  const previous={preview:input('section-preview').checked,reverse:input('section-reverse').checked};
  try{
   const offset=Number(input('section-offset').value),reverse=previous.preview?camera.position.dot(normal())>=offset:previous.reverse;
   const face=sectionSketchPlane({plane:input('section-plane').value,frame:customFrame,offset:input('section-offset').value,reverse,anchor:getControls().target.toArray()});
   input('section-preview').checked=false;input('section-reverse').checked=reverse;usingSketch=true;splitError='';refresh();
   if(onSketch(face)===false)throw Error('断面でのスケッチを開始できませんでした');
   update();
  }catch(error){usingSketch=false;input('section-preview').checked=previous.preview;input('section-reverse').checked=previous.reverse;splitError=error.message;refresh();}
 };

 const handle=document.createElement('button');handle.id='section-drag';handle.type='button';handle.textContent='↕';handle.title='ドラッグして断面を移動';handle.setAttribute('aria-label',handle.title);handle.hidden=true;host.parentElement.append(handle);
 const guide=new THREE.LineLoop(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0x078db5,transparent:true,opacity:.65,depthTest:false}));guide.renderOrder=6;scene.add(guide);let anchor=new THREE.Vector3(),drag=null;
 function normal(){return sectionBasis(input('section-plane').value,customFrame).n;}

 function sketchSnapshot(){return {active,editing,usingSketch,customFrame:customFrame?structuredClone(customFrame):null,values:Object.fromEntries(['section-plane','section-offset','section-target','section-keep'].map(id=>[id,input(id).value])),checks:Object.fromEntries(['section-preview','section-reverse','section-body-identify'].map(id=>[id,input(id).checked]))};}
 function restoreSketchSection(){const saved=automaticSketch?.previous;automaticSketch=null;if(!saved)return;({active,editing,usingSketch,customFrame}=saved);faceOption.hidden=!customFrame;for(const [id,value]of Object.entries(saved.values))input(id).value=value;for(const [id,value]of Object.entries(saved.checks))input(id).checked=value;panel.hidden=!active;button.setAttribute('aria-pressed',String(active));refresh();}
 function syncSketchSection(){
  const face=getSketchPlane();if(!face){dismissedSketch=null;if(automaticSketch){restoreSketchSection();return true;}return false;}
  if(face===dismissedSketch)return false;
  const reverse=sketchSectionReverse(face,camera,automaticSketch?input('section-reverse').checked:false),key=JSON.stringify([face.frame,face.offset,reverse]);
  if(automaticSketch?.key===key)return false;
  // Store state before refresh(), which calls update() again after rebuilding caps.
  const previous=automaticSketch?.previous||sketchSnapshot();automaticSketch={previous,key};customFrame=structuredClone(face.frame);faceOption.hidden=false;input('section-plane').value='CUSTOM';input('section-offset').value=face.offset;input('section-preview').checked=false;input('section-reverse').checked=reverse;input('section-keep').value=reverse?'negative':'positive';input('section-body-identify').checked=false;active=true;usingSketch=true;editing=false;splitError='';panel.hidden=true;button.setAttribute('aria-pressed','true');refresh();return true;
 }

 function update(){
  if(syncSketchSection())return;
  const label=automaticSketch?'◩ 作図断面':'◩ 断面表示';
  const title=automaticSketch?'作図面の手前側を非表示中。クリックで通常表示に戻す':'断面表示';
  if(button.textContent!==label)button.textContent=label;
  if(button.title!==title)button.title=title;
  if(host.dataset.sectionAutoSketch!==String(!!automaticSketch))host.dataset.sectionAutoSketch=String(!!automaticSketch);
  clipOverlays(getOverlays(),active?plane:null);selectionVisibility(getSelectionOverlays(),active&&input('section-body-identify').checked);bodyLabels.update();if(active)updateSplitState();const sketch=String(active&&usingSketch);
  if(host.dataset.sectionSketch!==sketch)host.dataset.sectionSketch=sketch;
  guide.visible=active&&!automaticSketch;
  if(!active){if(!handle.hidden)handle.hidden=true;return;}
  const r=renderer.domElement.getBoundingClientRect(),parent=host.parentElement.getBoundingClientRect(),p=anchor.clone().project(camera);const hidden=!!usingSketch||p.z< -1||p.z>1;
  if(handle.hidden!==hidden)handle.hidden=hidden;
  handle.style.left=(r.left-parent.left+Math.max(25,Math.min(r.width-25,(p.x+1)*r.width/2)))+'px';handle.style.top=(r.top-parent.top+Math.max(25,Math.min(r.height-25,(1-p.y)*r.height/2)))+'px';}
 handle.onpointerdown=e=>{if(e.button!==0||splitBusy||usingSketch)return;e.preventDefault();e.stopPropagation();const r=renderer.domElement.getBoundingClientRect(),a=anchor.clone().project(camera),b=anchor.clone().add(normal()).project(camera);let dx=(b.x-a.x)*r.width/2,dy=-(b.y-a.y)*r.height/2;if(Math.hypot(dx,dy)<.2){dx=0;dy=-r.height*camera.zoom/(camera.top-camera.bottom);}drag={id:e.pointerId,x:e.clientX,y:e.clientY,offset:Number(input('section-offset').value),dx,dy,enabled:getControls().enabled};getControls().enabled=false;handle.setPointerCapture(e.pointerId);};
 handle.onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;e.preventDefault();const d=((e.clientX-drag.x)*drag.dx+(e.clientY-drag.y)*drag.dy)/(drag.dx*drag.dx+drag.dy*drag.dy);input('section-offset').value=Number((drag.offset+d).toFixed(2));refresh();};
 function endDrag(e){if(!drag||e.pointerId!==drag.id)return;const enabled=drag.enabled;drag=null;getControls().enabled=enabled;if(handle.hasPointerCapture(e.pointerId))handle.releasePointerCapture(e.pointerId);}
 handle.onpointerup=endDrag;handle.onpointercancel=endDrag;handle.onlostpointercapture=endDrag;

 function previewHalf(mesh,side,cutPlane,discarded,bodyColor){
  const color=discarded?0xdf6262:bodyColor??sectionColors[side],material=new THREE.MeshStandardMaterial({color,metalness:0,roughness:.8,side:THREE.DoubleSide,clippingPlanes:[cutPlane],transparent:discarded,opacity:discarded ? .25 : 1,depthWrite:!discarded});
  const half=new THREE.Mesh(mesh.geometry,material);half.userData.sharedGeometry=true;half.matrixAutoUpdate=false;half.matrix.copy(mesh.matrixWorld);group.add(half);
  for(const child of mesh.children)if(child.isLineSegments){const edges=new THREE.LineSegments(child.geometry,new THREE.LineBasicMaterial({color:discarded?0xa63a3a:0x33332f,clippingPlanes:[cutPlane],transparent:true,opacity:discarded ? .4 : .85}));edges.userData.sharedGeometry=true;edges.visible=child.visible;edges.matrixAutoUpdate=false;edges.matrix.copy(child.matrixWorld);group.add(edges);}
 }
 // A closing section still needs one pass to restore materials, caps and
 // overlays. Ordinary model updates after that must not touch other meshes.
 let applied=false;
 Object.assign(host.dataset,{sectionActive:'false',sectionPreview:'false',sectionSegments:'0'});
 function refresh(){
  if(!active&&!applied)return;
  applied=active;
  if(centerSection&&(!active||centerSection.frame!==customFrame||input('section-plane').value!=='CUSTOM'||
   centerSection.target!==input('section-target').value||centerSection.geometry!==meshes.get(centerSection.target)?.geometry||
   Math.abs(Number(input('section-offset').value)-centerSection.offset)>1e-6||input('section-preview').checked))dropInspection();
  if(active&&!automaticSketch)updateTargets();
  if(!active){
   // Remember the selected body across open/close without keeping the full list.
   const choices=input('section-target'),keep=choices.selectedOptions[0];
   if(choices.length>1){choices.replaceChildren(...(keep?[keep]:[]));delete choices.dataset.items;}
  }
  const axis={XY:'Z',XZ:'Y',YZ:'X'}[input('section-plane').value]||'法線';
  input('section-keep').options[1].textContent='＋'+axis+'側を残す';input('section-keep').options[2].textContent='−'+axis+'側を残す';
  const colorPreview=active&&input('section-preview').checked,target=meshes.get(input('section-target').value),keep=input('section-keep').value,identify=active&&input('section-body-identify').checked;
  input('section-color-legend').hidden=identify;
  for(const side of ['negative','positive']){const removed=keep!=='both'&&keep!==side,legend=panel.querySelector('.section-'+side);legend.classList.toggle('section-discard',removed);legend.textContent='● '+(side==='positive'?'＋':'−')+axis+'側（'+(removed?'取り除く':'残す')+'）';}
  input('section-reverse').parentElement.title=input('section-preview').checked?'色付き分離プレビューをオフにすると、片側の断面を表示できます。':'';
  for(const [material,visible] of suppressedMaterials)material.visible=visible;suppressedMaterials.clear();
  const colors=colorBodies(meshes,identify),bodyEntries=[];
  panel.querySelector('.panel-drag-handle').textContent=editing?'断面で分離を再編集':'断面表示';input('section-close').textContent=editing?'キャンセル':'断面表示を終了';
  for(const c of [...group.children]){if(!c.userData.sharedGeometry)c.geometry.dispose();c.material.dispose();group.remove(c);}
  const direction=normal(),sign=input('section-reverse').checked?-1:1;plane.set(direction.multiplyScalar(sign),-sign*Number(input('section-offset').value||0));
  const positivePlane=new THREE.Plane(normal(),-Number(input('section-offset').value||0)),negativePlane=positivePlane.clone().negate();
  for(const [id,mesh] of meshes){
   const previewTarget=colorPreview&&mesh===target&&mesh.visible;
   const bodyColor=identify?colors.get(id):undefined;let labelPoint=null;
   mesh.updateWorldMatrix(true,true);
   mesh.traverse(o=>{if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material]){m.clippingPlanes=active?[plane]:null;if(o.isMesh)m.side=active?THREE.DoubleSide:THREE.FrontSide;m.needsUpdate=true;if(previewTarget){suppressedMaterials.set(m,m.visible);m.visible=false;}}}});
   if(previewTarget){previewHalf(mesh,'negative',negativePlane,keep==='positive',bodyColor);previewHalf(mesh,'positive',positivePlane,keep==='negative',bodyColor);}
   if(active&&mesh.visible){const localPlane=plane.clone().applyMatrix4(mesh.matrixWorld.clone().invert()),segments=sectionSegments(mesh.geometry,localPlane);
    if(segments.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(segments,3));const lines=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:identify?new THREE.Color(bodyColor).multiplyScalar(.65):0xe98322,depthTest:true}));lines.userData.sectionContour=true;lines.renderOrder=4;lines.matrixAutoUpdate=false;lines.matrix.copy(mesh.matrixWorld);group.add(lines);
     labelPoint=new THREE.Vector3(...segments.slice(0,3)).lerp(new THREE.Vector3(...segments.slice(3,6)),.5).applyMatrix4(mesh.matrixWorld);
     const cap=sectionCap(segments,localPlane);if(cap.attributes.position.count){labelPoint=sectionBodyAnchor(cap,mesh.matrixWorld)||labelPoint;const color=bodyColor??(previewTarget?(keep==='positive'?sectionColors.positive:sectionColors.negative):0xeab777);
      const addFill=(geometry,color)=>{const fill=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));fill.matrixAutoUpdate=false;fill.matrix.copy(mesh.matrixWorld);group.add(fill);};
      const volumes=!previewTarget?volumeDisplayMeshes(mesh):[];
      if(volumes.length){cap.dispose();for(const volume of volumes){const part=sectionCap(sectionSegments(volume.geometry,localPlane),localPlane);if(part.attributes.position.count)addFill(part,colorChoiceRgb(volume.userData.volumeColor));else part.dispose();}}
      else addFill(cap,color);
     }else cap.dispose();
    }
    if(identify)bodyEntries.push({id,name:getBodyName(id),color:bodyColor,point:labelPoint||sectionRetainedAnchor(mesh,plane)});
   }
  }
  bodyLabels.set(bodyEntries);
  const box=new THREE.Box3();if(colorPreview&&target?.visible)box.expandByObject(target);else for(const mesh of meshes.values())if(mesh.visible)box.expandByObject(mesh);if(box.isEmpty())box.set(new THREE.Vector3(-20,-20,-20),new THREE.Vector3(20,20,20));
  const {n,u,v}=sectionBasis(input('section-plane').value,customFrame),center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());center.addScaledVector(n,Number(input('section-offset').value||0)-center.dot(n));const span=axis=>Math.abs(axis.x)*size.x+Math.abs(axis.y)*size.y+Math.abs(axis.z)*size.z,a=Math.max(10,span(u)/2+5),b=Math.max(10,span(v)/2+5);anchor.copy(center).addScaledVector(u,a);guide.geometry.dispose();guide.geometry=new THREE.BufferGeometry().setFromPoints([[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>center.clone().addScaledVector(u,x*a).addScaledVector(v,y*b)));update();
  host.dataset.sectionNormal=JSON.stringify(n.toArray());
  host.dataset.sectionPreview=String(colorPreview&&!!target?.visible);host.dataset.sectionPreviewKeep=keep;host.dataset.sectionActive=String(active);host.dataset.sectionSegments=String(group.children.reduce((n,c)=>n+(c.userData.sectionContour?c.geometry.attributes.position.count/2:0),0));
 }
 function setActive(value,{applied=false}={}){if(automaticSketch){dismissedSketch=getSketchPlane();automaticSketch=null;}const wasEditing=editing;active=value;if(!active){editing=false;usingSketch=false;}panel.hidden=!active;button.setAttribute('aria-pressed',String(active));refresh();if(!active&&wasEditing)onClose({applied});}
 button.onclick=()=>{
  if(splitBusy)return;
  if(!active){
   splitError='';input('section-preview').checked=false;input('section-body-identify').checked=true;const face=getSelectedFace(),orientation=sectionFaceOrientation(face);
   if(orientation){customFrame=orientation.frame||null;faceOption.hidden=!customFrame;input('section-plane').value=orientation.plane;}
   input('section-reverse').checked=normal().dot(camera.getWorldDirection(new THREE.Vector3()))<0;
   updateTargets(face?.bodyId||face?.cadFace?.bodyId||getSelectedBody());
   const target=meshes.get(input('section-target').value),box=new THREE.Box3();
   if(orientation&&target?.visible)box.expandByObject(target);else for(const m of meshes.values())if(m.visible)box.expandByObject(m);
   if(!box.isEmpty())input('section-offset').value=Number(box.getCenter(new THREE.Vector3()).dot(normal()).toFixed(2));
   const inspection=sectionInitialView(meshes,input('section-target').value,normal(),Number(input('section-offset').value),camera);
   if(inspection){input('section-preview').checked=false;input('section-reverse').checked=inspection.reverse;input('section-offset').value=Number(inspection.offset.toFixed(2));}
   if(orientation&&!box.isEmpty()){
    const view=sectionFaceView(face,normal(),Number(input('section-offset').value),camera,box.getCenter(new THREE.Vector3()),camera.position.distanceTo(getControls().target));
    if(view){input('section-reverse').checked=view.reverse;onFaceView(view);}
   }
   input('section-keep').value=input('section-reverse').checked?'negative':'positive';
  }
  setActive(!active);
 };input('section-close').onclick=()=>setActive(false);
 panel.addEventListener('input',event=>{splitError='';if(event.target.id==='section-keep'&&event.target.value!=='both')input('section-reverse').checked=event.target.value==='negative';if(event.target.id==='section-reverse'&&input('section-keep').value!=='both')input('section-keep').value=event.target.checked?'negative':'positive';refresh();});const intersect=raycaster.intersectObjects.bind(raycaster);raycaster.intersectObjects=(...args)=>intersect(...args).filter(hit=>!active||!hit.object.userData.bodyId||(input('section-preview').checked&&hit.object.userData.bodyId===input('section-target').value)||plane.distanceToPoint(hit.point)>=-1e-6);
 function reset(){
  if(drag)endDrag({pointerId:drag.id});
  // A different project must never inherit a clipping plane or a saved
  // automatic-sketch section from the document it replaces.
  automaticSketch=null;dismissedSketch=getSketchPlane();active=false;editing=false;usingSketch=false;splitError='';customFrame=null;
  faceOption.hidden=true;input('section-plane').value='XY';input('section-offset').value='0';input('section-preview').checked=false;input('section-keep').value='negative';input('section-reverse').checked=true;
  panel.hidden=true;button.setAttribute('aria-pressed','false');
  const target=input('section-target');target.replaceChildren();delete target.dataset.items;
  setBusy(false);refresh();
 }
 return {refresh,update,reset,
 inspectHole(mouth,data){
  this.restoreView(data.view);
  centerSection={target:mouth.target,frame:customFrame,geometry:meshes.get(mouth.target).geometry,offset:data.view.offset};
  faceOption.textContent='穴の中心断面';
  inspection.innerHTML='<summary>穴の中心断面</summary><div>'+data.html+'</div><button type="button">断面表示を終了</button>';
  inspection.querySelector('summary').title=data.summary;
  if(!data.report.bottom&&!mouth.holeThrough&&!mouth.throughAll)inspection.querySelector('small').textContent=data.summary;
  inspection.querySelector('button').onclick=()=>setActive(false);
  inspection.open=true;inspection.hidden=false;panel.scrollTop=0;
 },
 captureView(){return {active,plane:input('section-plane').value,offset:Number(input('section-offset').value),frame:customFrame?structuredClone(customFrame):null,target:input('section-target').value,keep:input('section-keep').value,preview:input('section-preview').checked,reverse:input('section-reverse').checked,identify:input('section-body-identify').checked};},
 restoreView(state){if(splitBusy||editing||usingSketch)throw Error('断面の編集を終了してください。');reset();if(!state?.active)return;customFrame=state.plane==='CUSTOM'?structuredClone(state.frame):null;faceOption.hidden=!customFrame;input('section-plane').value=state.plane;input('section-offset').value=state.offset;updateTargets(state.target);input('section-keep').value=state.keep;input('section-preview').checked=state.preview;input('section-reverse').checked=state.reverse;input('section-body-identify').checked=state.identify;setActive(true);},
 get sketching(){return active&&usingSketch;},beforeModelChange(){if(!applied)return;for(const [material,visible] of suppressedMaterials)material.visible=visible;suppressedMaterials.clear();colorBodies(meshes,false);selectionVisibility([],false);bodyLabels.set([]);},edit(spec){automaticSketch=null;dismissedSketch=getSketchPlane();editing=true;usingSketch=false;splitError='';customFrame=spec.plane==='CUSTOM'?structuredClone(spec.splitFrame):null;faceOption.hidden=!customFrame;input('section-plane').value=spec.plane;input('section-offset').value=spec.offset;input('section-keep').value=spec.keep||'both';input('section-reverse').checked=spec.keep==='negative';updateTargets(spec.target);setActive(true);input('section-offset').focus();input('section-offset').select();},cancel(){if(drag)endDrag({pointerId:drag.id});if(active)setActive(false);}};
}
