import * as THREE from 'three';
import {createSketchRotationRing} from './sketch-rotation-ring.js';
import {sketchRotationDragDelta,snapSketchRotationAngle} from './sketch-angle-snap.js';
import {sketchPlaneTransform} from './sketch-plane-transform.js';
import {basisFor} from './frames.js';
import {planeCoordinates} from './regions.js';
import {makeSketchGeometry} from './geometry.js';
import {sketchLine} from './sketch-line.js';
import {connectedMoveSources,sketchMoveReferences,sketchMoveCenter,transformConnectedSketch,snapSketchMove} from './connected-sketch-move.js';
import {draggablePanel} from './draggable-panel.js';

export function createSketchMoveTool({scene,camera,canvas,host,getFeatures,getControls,getSketchObjects,getOverlays,getSnap,getAngleSnap,onStart,onApply,onClose,onCancelWork=()=>{}}){
 const panel=document.createElement('form');panel.id='sketch-move-panel';panel.className='workspace-panel';panel.hidden=true;panel.innerHTML='<p id="sketch-move-info"></p><label>基準点（移動・回転の中心）<select id="sketch-move-anchor"></select></label><div class="workspace-actions"><label>作図面の横移動（mm）<input id="sketch-move-u" type="number" step="any" min="-10000" max="10000" value="0" required></label><label>作図面の縦移動（mm）<input id="sketch-move-v" type="number" step="any" min="-10000" max="10000" value="0" required></label></div><label>回転角度（°）<input id="sketch-move-angle" type="number" step="any" min="-360" max="360" value="0" required></label><p class="hint">青い矢印をドラッグして移動、橙色のリングをドラッグして回転します。回転中はAltで角度吸着を解除、Shiftで微調整できます。</p><p id="sketch-move-status" role="status"></p><p id="sketch-move-error" role="alert"></p><div class="workspace-actions"><button type="button" id="sketch-move-cancel">キャンセル</button><button type="submit" id="sketch-move-apply">確定</button></div>';
 host.parentElement.append(panel);draggablePanel(panel,'スケッチの移動');
 const handle=document.createElement('button');handle.id='sketch-move-handle';handle.type='button';handle.hidden=true;handle.innerHTML='↔<strong>＋決定</strong>';handle.title='ドラッグで移動・クリックで確定';host.parentElement.append(handle);
 const ring=createSketchRotationRing(host,'sketch-move-rotation-handle',{caption:'回転',action:'ドラッグで回転・クリックで角度を入力'});
 const marker=document.createElement('div');marker.id='sketch-move-snap';marker.hidden=true;host.parentElement.append(marker);
 const style=document.createElement('style');style.textContent='#sketch-move-panel{right:16px;bottom:20px}#sketch-move-panel select{width:100%;padding:7px;background:white;color:#173b50}#sketch-move-panel .workspace-actions label{flex:1;min-width:100px}#sketch-move-apply{background:#087e9e;color:white}#sketch-move-handle{position:absolute;z-index:95;transform:translate(-50%,-50%);width:62px;height:70px;border:2px solid #ffffffe6;border-radius:12px;background:#087e9e26;color:#06485e;text-shadow:0 1px 2px #fffe;box-shadow:0 2px 8px #1232;font-size:27px;touch-action:none;padding:0}#sketch-move-handle strong{display:block;font-size:12px}#sketch-move-handle:hover{background:#087e9e38}#sketch-move-handle[data-snapped=true]{background:#07865f2e;color:#065f46;box-shadow:0 0 0 5px #6ee7b755}#sketch-move-handle[data-snapped=true]:hover{background:#07865f40}#sketch-move-snap{position:absolute;width:13px;height:13px;border:3px solid #00ad78;background:#e0fff5;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none;z-index:94}#sketch-move-panel[hidden],#sketch-move-handle[hidden],#sketch-move-snap[hidden]{display:none}';document.head.append(style);
 const q=name=>panel.querySelector('#sketch-move-'+name),ray=new THREE.Raycaster();let session=null,revision=0,busy=false,drag=null,suppress=false;
 const angleInput=q('angle'),viewDirection=new THREE.Vector3();
 let suppressRingClick=false;
 const project=point=>{const p=point.clone().project(camera);return {x:(p.x+1)*host.clientWidth/2,y:(1-p.y)*host.clientHeight/2,z:p.z};};
 function pointAt(e){const rect=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);return ray.ray.intersectPlane(new THREE.Plane(session.basis.n,-session.offset),new THREE.Vector3());}
 function endDrag(){if(!drag)return;const previous=drag;drag=null;getControls().enabled=previous.controls;if(previous.owner.hasPointerCapture(previous.id))previous.owner.releasePointerCapture(previous.id);}
 function close(applied=false){if(!session)return;revision++;onCancelWork();endDrag();const s=session;session=null;busy=false;for(const [object,visible]of s.hidden)object.visible=visible;s.preview.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});s.preview.removeFromParent();panel.hidden=handle.hidden=marker.hidden=ring.element.hidden=true;delete host.dataset.sketchMove;delete host.dataset.sketchMoveSnap;onClose?.({applied,original:s.original,sources:s.sources});}
 function mark(snap=null,angleSnapped=false){
  if(!session||busy)return;
  const u=q('u').valueAsNumber,v=q('v').valueAsNumber,angle=q('angle').valueAsNumber;
  const anchor=session.refs[Number(q('anchor').value)].point;
  const delta=session.basis.u.clone().multiplyScalar(u).addScaledVector(session.basis.v,v);
  try{
   if(!Number.isFinite(u)||!Number.isFinite(v)||Math.abs(u)>10000||Math.abs(v)>10000)throw Error('移動量は−10000〜10000 mmで入力してください');
   const transform=sketchPlaneTransform(delta,anchor,session.basis.n,angle);
   const changed=!!transform.angle||delta.length()>=1e-9;
   session.next=changed&&session.constrained?transformConnectedSketch(session.original,session.sources,transform):null;
   session.transform=transform;
   session.moving.matrix.copy(transform.matrix);
   session.moving.matrixWorldNeedsUpdate=true;
   session.anchor.copy(anchor);
   session.delta.copy(delta);
   session.angle=angle;
   session.angleSnapped=angleSnapped;
   q('error').textContent='';
   q('apply').disabled=false;
  }catch(error){
   q('error').textContent=error.message;
   q('apply').disabled=true;
   q('status').textContent='入力または拘束を確認してください';
   session.snap=null;
   session.angleSnapped=false;
   handle.dataset.snapped='false';
   host.dataset.sketchMoveSnap='';
   update();
   return;
  }
  session.snap=snap;
  handle.dataset.snapped=String(!!snap);q('status').textContent=snap?'吸着：'+snap.name:'プレビュー中';host.dataset.sketchMoveSnap=snap?.kind||'';
  session.moving.traverse(o=>{if(o.material?.color&&o.material.color.getHex()!==0xffffff)o.material.color.setHex(snap?0x079568:0x078eac);});update();
 }
 function update(){
  if(!session)return;
  if(getFeatures()!==session.original){close();return;}
  const point=session.anchor.clone().add(session.delta),p=project(point);
  handle.hidden=p.z< -1||p.z>1;
  handle.style.left=Math.max(35,Math.min(host.clientWidth-35,p.x))+'px';
  handle.style.top=Math.max(40,Math.min(host.clientHeight-40,p.y))+'px';
  marker.hidden=!session.snap||handle.hidden;marker.style.left=p.x+'px';marker.style.top=p.y+'px';
  if(busy||handle.hidden||p.x<0||p.y<0||p.x>host.clientWidth||p.y>host.clientHeight)ring.element.hidden=true;
  else{
   const direction=camera.getWorldDirection(viewDirection).dot(session.basis.n)>0?-1:1;
   const angle=drag?.mode==='rotate'&&drag.moved?angleInput.valueAsNumber:session.angle;
   ring.show(p,direction,angle,session.angleSnapped);
  }
  host.dataset.sketchMove=JSON.stringify({ids:session.sources.map(f=>f.id),anchor:point.toArray(),delta:session.delta.toArray(),angle:session.angle,snapped:session.snap?.kind||null});
 }
 function start(reference){
  close();const original=getFeatures(),sources=connectedMoveSources(original,reference),refs=sketchMoveReferences(sources);if(!refs.length)throw Error('移動の基準点を取得できません');onStart?.();
  const source=sources.find(f=>f.id===reference.featureId)||sources[0],basis=basisFor(source),offset=planeCoordinates(source).offset,ids=new Set(sources.map(f=>f.id)),preview=new THREE.Group(),moving=new THREE.Group(),hidden=[];
  moving.matrixAutoUpdate=false;
  for(const f of sources){moving.add(sketchLine(makeSketchGeometry(f),{color:0x078eac,order:10,depthTest:false}));const ghost=sketchLine(makeSketchGeometry(f),{color:0x9caeb8,order:5});ghost.traverse(o=>{if(o.material){o.material.transparent=true;o.material.opacity*=.45;}});preview.add(ghost);}preview.add(moving);scene.add(preview);
  for(const object of [...getSketchObjects().filter(o=>ids.has(o.userData.featureId)),...getOverlays().filter(Boolean)]){hidden.push([object,object.visible]);object.visible=false;}
  const targets=sketchMoveReferences(original.filter(f=>f.kind==='sketch'&&!f.groupHidden&&!ids.has(f.id)&&f.profile!=='point')).concat(original.filter(f=>f.kind==='sketch'&&!f.groupHidden&&f.profile==='point').map(f=>({point:new THREE.Vector3(f.x,f.y,f.z),name:'スケッチ点'})));
  let anchorIndex=0;if(reference.point){const hit=new THREE.Vector3(...reference.point);anchorIndex=refs.reduce((best,r,i)=>r.point.distanceToSquared(hit)<refs[best].point.distanceToSquared(hit)?i:best,0);}
  const center=sketchMoveCenter(sources,basis,offset);
  if(center&&!refs.some(r=>r.point.distanceToSquared(center)<1e-12))refs.push({name:'選択全体の中心',point:center});
  const constrained=original.some(f=>f.sketchConstraints?.length||f.sketchMirrorLink?.enabled);
  session={original,sources,basis,offset,preview,moving,hidden,refs,targets,anchor:refs[anchorIndex].point.clone(),delta:new THREE.Vector3(),angle:0,snap:null,reference:{...source,offset},constrained};
  q('anchor').replaceChildren(...refs.map((r,i)=>new Option(r.name,i)));q('anchor').value=anchorIndex;
  q('info').textContent='つながる線・曲線 '+sources.length+' 要素';
  for(const field of panel.querySelectorAll('input'))field.value='0';
  for(const field of panel.querySelectorAll('input,select'))field.disabled=false;
  handle.disabled=false;suppressRingClick=false;panel.hidden=false;mark();
 }
 q('anchor').onchange=()=>mark();
 for(const name of ['u','v','angle'])q(name).addEventListener('input',()=>mark());
 async function apply(){
  if(!session||busy||q('apply').disabled)return;const s=session,request=++revision;if(s.delta.length()<1e-9&&!s.transform.angle){close();return;}endDrag();busy=true;ring.element.hidden=true;q('apply').disabled=true;for(const field of panel.querySelectorAll('input,select'))field.disabled=true;handle.disabled=true;q('error').textContent='後続の形状を更新しています…';
  try{const next=s.next||transformConnectedSketch(s.original,s.sources,s.transform);await onApply(s.original,next,s.sources.map(f=>f.id),()=>session===s&&request===revision);if(session===s)close(true);}
  catch(error){if(session===s&&request===revision)q('error').textContent=error.message;}
  finally{if(session===s){busy=false;q('apply').disabled=false;for(const field of panel.querySelectorAll('input,select'))field.disabled=false;}handle.disabled=false;}
 }
 panel.onsubmit=e=>{e.preventDefault();apply();};q('cancel').onclick=()=>close();handle.onclick=e=>{e.preventDefault();if(!suppress)apply();suppress=false;};
 function down(e,owner){if(!session||busy||e.button!==0)return;if(drag){e.preventDefault();e.stopImmediatePropagation();return;}const point=pointAt(e);if(!point)return;e.preventDefault();e.stopImmediatePropagation();document.activeElement?.blur();suppress=false;drag={mode:'move',id:e.pointerId,owner,start:point,delta:session.delta.clone(),x:e.clientX,y:e.clientY,moved:false,controls:getControls().enabled};getControls().enabled=false;owner.setPointerCapture(e.pointerId);}
 function move(e){if(!session||drag?.mode!=='move'||e.pointerId!==drag.id)return;e.preventDefault();e.stopImmediatePropagation();if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return;const point=pointAt(e);if(!point)return;drag.moved=true;suppress=true;const delta=drag.delta.clone().add(point.sub(drag.start)),raw=session.anchor.clone().add(delta),snap=snapSketchMove({point:raw,basis:session.basis,offset:session.offset,...getSnap(),enabled:getSnap().enabled&&!e.shiftKey,targets:session.targets,project});const corrected=snap.point.sub(session.anchor);if(Math.abs(corrected.dot(session.basis.u))>10000||Math.abs(corrected.dot(session.basis.v))>10000)return;q('u').value=Number(corrected.dot(session.basis.u).toFixed(8));q('v').value=Number(corrected.dot(session.basis.v).toFixed(8));mark(snap.kind?snap:null);}
 function dragRotation(e){
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return;
  drag.moved=true;
  const current=ring.cursorAngle(e),delta=sketchRotationDragDelta(drag.last,current);
  drag.last=current;
  drag.raw=Math.max(-360,Math.min(360,drag.raw+delta*ring.direction*(e.shiftKey ? .1 : 1)));
  previewRotation(e);
 }
 function previewRotation(e){
  const options=getAngleSnap();
  const result=snapSketchRotationAngle(drag.raw,{step:options.step,disabled:!options.enabled||e.altKey||e.shiftKey});
  angleInput.value=String(Number(result.angle.toFixed(6)));
  mark(drag.snap,result.snapped);
 }
 for(const owner of [ring.button,ring.hit]){
  owner.addEventListener('pointerdown',e=>{
   if(!session||busy||e.button!==0)return;
   e.preventDefault();e.stopPropagation();
   if(drag)return;
   document.activeElement?.blur();
   suppressRingClick=false;
   const value=angleInput.valueAsNumber;
   drag={mode:'rotate',id:e.pointerId,owner,x:e.clientX,y:e.clientY,moved:false,last:ring.cursorAngle(e),
    raw:Number.isFinite(value)&&Math.abs(value)<=360?value:session.angle,before:angleInput.value,
    snap:session.snap,snapped:session.angleSnapped,controls:getControls().enabled};
   getControls().enabled=false;owner.setPointerCapture(e.pointerId);
  });
  owner.addEventListener('pointermove',e=>{
   if(drag?.owner!==owner||e.pointerId!==drag.id)return;
   e.preventDefault();e.stopPropagation();dragRotation(e);
  });
  owner.addEventListener('pointerup',e=>{
   if(drag?.owner!==owner||e.pointerId!==drag.id)return;
   e.preventDefault();e.stopPropagation();dragRotation(e);
   suppressRingClick=drag.moved;endDrag();update();
  });
  for(const name of ['pointercancel','lostpointercapture'])owner.addEventListener(name,e=>{
   if(drag?.owner!==owner||e.pointerId!==drag.id)return;
   const {before,snap,snapped}=drag;
   suppressRingClick=true;endDrag();angleInput.value=before;mark(snap,snapped);
  });
 }
 ring.button.onclick=e=>{
  e.preventDefault();
  if(!suppressRingClick||e.detail===0){angleInput.focus();angleInput.select();}
  suppressRingClick=false;
 };
 for(const name of ['keydown','keyup'])document.addEventListener(name,e=>{
  if(drag?.mode==='rotate'&&drag.moved&&(e.key==='Alt'||e.key==='Shift')){
   e.preventDefault();previewRotation(e);
  }
 },true);
 handle.addEventListener('pointerdown',e=>down(e,handle));handle.addEventListener('pointermove',move);for(const name of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(name,e=>{if(drag?.owner===handle&&drag.id===e.pointerId){e.stopPropagation();endDrag();}});
 document.addEventListener('pointerdown',e=>{if(session&&e.target===canvas&&e.button===0)down(e,canvas);},true);
 document.addEventListener('pointermove',e=>{if(session&&e.target===canvas)move(e);},true);
 for(const name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,e=>{if(session&&e.target===canvas&&(e.button===0||drag?.id===e.pointerId)){e.stopImmediatePropagation();if(drag?.owner===canvas&&drag.id===e.pointerId)endDrag();}},true);
 document.addEventListener('keydown',e=>{if(!session||e.isComposing)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}else if(e.key==='Enter'&&e.target!==ring.button&&!e.target.closest('input,textarea,select')){e.preventDefault();e.stopImmediatePropagation();apply();}else if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase()))close();else if(!e.target.closest('input,textarea,select')&&!e.ctrlKey&&!e.metaKey)e.stopImmediatePropagation();},true);
 document.addEventListener('click',e=>{if(!session||panel.contains(e.target)||ring.element.contains(e.target)||e.target===handle||handle.contains(e.target)||e.target===canvas||e.target.closest('.view-cube,#fit,#fit-selection,#snap-controls,#grid-toggle,#edges-toggle,#save,#save-overwrite,#dimension-expression-editor'))return;close();},true);
 return {start,cancel:()=>close(),update,get active(){return !!session;},get reference(){return session?.reference||null;}};
}
