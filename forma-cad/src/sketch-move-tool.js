import * as THREE from 'three';
import {createSketchRotationRing} from './sketch-rotation-ring.js';
import {sketchRotationDragDelta,snapSketchRotationAngle} from './sketch-angle-snap.js';
import {sketchPlaneTransform} from './sketch-plane-transform.js';
import {basisFor} from './frames.js';
import {planeCoordinates} from './regions.js';
import {makeSketchGeometry} from './geometry.js';
import {sketchLine} from './sketch-line.js';
import {sketchMoveComponents,sketchMoveReferences,sketchMoveCenter,transformConnectedSketch,snapSketchMove} from './connected-sketch-move.js';
import {createMoveAxisPicker,moveAxisCandidates} from './move-axis-picker.js';
import {sketchMovePickSources,rebaseSketchMovePivot,alignedSketchMoveAngle,alignSketchHolePairs} from './sketch-move-picking.js';
import {draggablePanel} from './draggable-panel.js';

export function createSketchMoveTool({scene,camera,canvas,host,getFeatures,getControls,getSketchObjects,getOverlays,getMeshes=()=>[],getSnap,getAngleSnap,onStart,onApply,onClose,onCancelWork=()=>{}}){
 const panel=document.createElement('form');panel.id='sketch-move-panel';panel.className='workspace-panel';panel.hidden=true;
 panel.innerHTML=`<p id="sketch-move-info"></p>
  <details id="sketch-move-contours"><summary>一緒に動かす輪郭</summary><div id="sketch-move-contour-list"></div></details>
  <label>基準点（移動・回転の中心）<select id="sketch-move-anchor"></select></label>
  <button type="button" id="sketch-move-pick-pivot" aria-pressed="false">図面で基準点を指定</button>
  <div class="workspace-actions"><label>作図面の横移動（mm）<input id="sketch-move-u" type="number" step="any" min="-10000" max="10000" value="0" required></label><label>作図面の縦移動（mm）<input id="sketch-move-v" type="number" step="any" min="-10000" max="10000" value="0" required></label></div>
  <label>回転角度（°）<input id="sketch-move-angle" type="number" step="any" min="-360" max="360" value="0" required></label>
  <div class="workspace-actions"><button type="button" id="sketch-move-pick-edges" aria-pressed="false">2辺を選んで向きを合わせる</button><select id="sketch-move-alignment" aria-label="2辺の関係"><option value="parallel">平行</option><option value="perpendicular">直角</option></select><button type="button" id="sketch-move-opposite" aria-pressed="false" disabled>反対向き</button></div>
  <div class="workspace-actions"><button type="button" id="sketch-move-holes" aria-pressed="false">穴の中心を合わせる</button><button type="button" id="sketch-move-second-hole" aria-pressed="false" disabled>2組目で向きを合わせる</button></div>
  <output id="sketch-move-gap" aria-live="polite"></output>
  <p class="hint">青い矢印で移動、橙色のリングで回転。回転中はAltで吸着解除、Shiftで微調整。ドラッグ中のEscでその操作を取り消せます。</p>
  <p id="sketch-move-status" role="status"></p><p id="sketch-move-error" role="alert"></p>
  <div class="workspace-actions"><button type="button" id="sketch-move-cancel">キャンセル</button><button type="submit" id="sketch-move-apply">確定</button></div>`;
 host.parentElement.append(panel);draggablePanel(panel,'スケッチの移動');
 const handle=document.createElement('button');handle.id='sketch-move-handle';handle.type='button';handle.hidden=true;handle.innerHTML='↔<strong>＋決定</strong>';handle.title='ドラッグで移動・クリックで確定';host.parentElement.append(handle);
 const ring=createSketchRotationRing(host,'sketch-move-rotation-handle',{caption:'回転',action:'ドラッグで回転・クリックで角度を入力'});
 const marker=document.createElement('div');marker.id='sketch-move-snap';marker.hidden=true;host.parentElement.append(marker);
 const style=document.createElement('style');style.textContent='#sketch-move-panel{right:16px;bottom:20px;max-height:calc(100% - 40px);overflow:auto}#sketch-move-panel button[aria-pressed=true]{background:#e0f4f3;color:#075e62}#sketch-move-panel #sketch-move-alignment{width:auto}#sketch-move-panel select{width:100%;padding:7px;background:white;color:#173b50}#sketch-move-panel .workspace-actions label{flex:1;min-width:100px}#sketch-move-apply{background:#087e9e;color:white}#sketch-move-handle{position:absolute;z-index:95;transform:translate(-50%,-50%);width:62px;height:70px;border:2px solid #ffffffe6;border-radius:12px;background:#087e9e26;color:#06485e;text-shadow:0 1px 2px #fffe;box-shadow:0 2px 8px #1232;font-size:27px;touch-action:none;padding:0}#sketch-move-handle strong{display:block;font-size:12px}#sketch-move-handle:hover{background:#087e9e38}#sketch-move-handle[data-snapped=true]{background:#07865f2e;color:#065f46;box-shadow:0 0 0 5px #6ee7b755}#sketch-move-handle[data-snapped=true]:hover{background:#07865f40}#sketch-move-snap{position:absolute;width:13px;height:13px;border:3px solid #00ad78;background:#e0fff5;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none;z-index:94}#sketch-move-panel[hidden],#sketch-move-handle[hidden],#sketch-move-snap[hidden]{display:none}';document.head.append(style);
 style.append('#sketch-move-contours summary{cursor:pointer}#sketch-move-contour-list{max-height:8em;overflow:auto}#sketch-move-contour-list label{display:flex;align-items:center;gap:.4em}#sketch-move-contour-list input{width:auto}#sketch-move-gap:empty{display:none}#sketch-move-gap{color:#075b69}');
 const q=name=>panel.querySelector('#sketch-move-'+name),ray=new THREE.Raycaster();let session=null,revision=0,busy=false,drag=null,suppress=false;
 const angleInput=q('angle'),viewDirection=new THREE.Vector3();
 let suppressRingClick=false,consumedPointer=null;
 const pickLabels={pivot:'基準点にする穴の中心・中点・端点、または作図面上の位置をクリック',source:'動かすスケッチの直線の辺をクリック',target:'向きを合わせる相手側の直線の辺をクリック'};
 Object.assign(pickLabels,{holeSource:'動かす側の穴の中心をクリック',holeTarget:'1組目の相手側の穴の中心をクリック',secondSource:'動かす側の別の穴の中心をクリック',secondTarget:'2組目の相手側の穴の中心をクリック'});
 const picker=createMoveAxisPicker({host,canvas,camera,id:'sketch-move-picks',dataset:'sketchMovePick',
  getSources:()=>session.pickSources,onPick:selectReference,nearestPointer:true,
  getCandidates:options=>moveAxisCandidates({...options,pointSpacing:1,pointLabel:ref=>ref.name,
   lineLabel:name=>(session.pickMode==='source'?'動かす辺：':'相手の辺：')+name}),
  onHover:c=>{if(session?.pickMode)q('status').textContent=c?.label||pickLabels[session.pickMode];}
 });
 const project=point=>{const p=point.clone().project(camera);return {x:(p.x+1)*host.clientWidth/2,y:(1-p.y)*host.clientHeight/2,z:p.z};};
 function pointAt(e){const rect=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);return ray.ray.intersectPlane(new THREE.Plane(session.basis.n,-session.offset),new THREE.Vector3());}
 function endDrag(){if(!drag)return;const previous=drag;drag=null;getControls().enabled=previous.controls;if(previous.owner.hasPointerCapture(previous.id))previous.owner.releasePointerCapture(previous.id);}
 function close(applied=false){if(!session)return;revision++;onCancelWork();endDrag();stopPick(false);const s=session;session=null;busy=false;for(const [object,visible]of s.hidden)object.visible=visible;s.preview.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});s.preview.removeFromParent();panel.hidden=handle.hidden=marker.hidden=ring.element.hidden=true;delete host.dataset.sketchMove;delete host.dataset.sketchMoveSnap;onClose?.({applied,original:s.original,sources:s.sources});}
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
   session.valid=true;q('apply').disabled=!!session.pickMode;
  }catch(error){
   session.valid=false;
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
  handle.hidden=!!session.pickMode||p.z< -1||p.z>1;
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
 function clearMatches(){
  session.alignment=session.firstHole=null;q('gap').textContent='';
  q('opposite').disabled=q('second-hole').disabled=true;q('opposite').setAttribute('aria-pressed','false');
 }
 function setSelection(sources,refs,pivot){
  const s=session,ids=new Set(sources.map(f=>f.id)),fixed=s.original.filter(f=>f.kind==='sketch'&&!f.groupHidden&&!ids.has(f.id));
  for(const [object,visible] of s.hidden)object.visible=visible;s.hidden=[];
  for(const child of [...s.preview.children]){child.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});child.removeFromParent();}
  const moving=new THREE.Group();moving.matrixAutoUpdate=false;s.preview.add(moving);
  for(const f of sources){
   moving.add(sketchLine(makeSketchGeometry(f),{color:0x078eac,order:10,depthTest:false,construction:!!f.construction}));
   const ghost=sketchLine(makeSketchGeometry(f),{color:0x9caeb8,order:5,construction:!!f.construction});
   ghost.traverse(o=>{if(o.material){o.material.transparent=true;o.material.opacity*=.45;}});s.preview.add(ghost);
  }
  for(const object of new Set([...getSketchObjects().filter(o=>ids.has(o.userData.featureId)),...getOverlays().filter(Boolean)])){s.hidden.push([object,object.visible]);object.visible=false;}
  const center=sketchMoveCenter(sources,s.basis,s.offset);
  if(center&&!refs.some(r=>r.point.distanceToSquared(center)<1e-12))refs.push({name:'選択全体の中心',point:center});
  let index=refs.findIndex(r=>r.point.distanceToSquared(pivot.point)<1e-12);
  if(index<0){index=refs.length;refs.push({name:pivot.custom?pivot.name:'指定した基準点',point:pivot.point.clone(),custom:true});}
  Object.assign(s,{sources,ids,moving,refs,targets:sketchMoveReferences(fixed.filter(f=>f.profile!=='point')).concat(fixed.filter(f=>f.profile==='point').map(f=>({point:new THREE.Vector3(f.x,f.y,f.z),name:'スケッチ点'})))});
  q('anchor').replaceChildren(...refs.map((r,i)=>new Option(r.name,i)));q('anchor').value=String(index);
  q('info').textContent='移動する線・曲線 '+sources.length+' 要素';
  q('pick-edges').disabled=!sources.some(f=>!f.arc&&['line','rect','polyline'].includes(f.profile));
  q('holes').disabled=!sources.some(f=>f.profile==='circle'&&!f.construction);
  q('holes').title=q('holes').disabled?'「一緒に動かす輪郭」で円を選んでください':'動かす側、相手側の順で円の中心を選びます';
 }
 function showContours(components){
  const s=session,list=q('contour-list');list.replaceChildren();q('contours').open=false;q('contours').hidden=components.length<2;
  for(const component of components.slice(1)){
   const check=document.createElement('input'),label=document.createElement('label'),center=sketchMoveCenter(component,s.basis,s.offset);
   check.type='checkbox';check.value=component[0].id;
   const name=component[0].name||'輪郭',position=center?' ('+[s.basis.u,s.basis.v].map(axis=>Number(center.dot(axis).toFixed(2))).join(', ')+' mm)':'';
   label.append(check,' '+name+(component.length>1?'・'+component.length+'要素':'')+position);list.append(label);
  }
  list.onchange=()=>{
   if(!session||busy)return;stopPick();const pivot=s.refs[Number(q('anchor').value)];
   const ids=new Set(components[0].map(f=>f.id));
   for(const [i,check] of [...list.querySelectorAll('input')].entries())if(check.checked)for(const f of components[i+1])ids.add(f.id);
   const sources=s.original.filter(f=>ids.has(f.id));setSelection(sources,sketchMoveReferences(sources),pivot);clearMatches();mark();
  };
 }
 function start(reference){
  close();const original=getFeatures(),components=sketchMoveComponents(original,reference),sources=components[0],refs=sketchMoveReferences(sources);
  if(!refs.length)throw Error('移動の基準点を取得できません');
  const source=sources.find(f=>f.id===reference.featureId),basis=basisFor(source),offset=planeCoordinates(source).offset;
  const hit=reference.point&&new THREE.Vector3(...reference.point),pivot=hit?refs.reduce((a,b)=>a.point.distanceToSquared(hit)<=b.point.distanceToSquared(hit)?a:b):refs[0];
  onStart?.();const preview=new THREE.Group();scene.add(preview);
  session={original,basis,offset,preview,hidden:[],anchor:pivot.point.clone(),delta:new THREE.Vector3(),angle:0,snap:null,reference:{...source,offset},
   constrained:original.some(f=>f.sketchConstraints?.length||f.sketchMirrorLink?.enabled),pickMode:null};
  for(const field of [q('u'),q('v'),angleInput])field.value='0';
  for(const field of panel.querySelectorAll('input,select'))field.disabled=false;
  setSelection(sources,refs,pivot);showContours(components);clearMatches();
  q('alignment').value='parallel';q('pick-pivot').disabled=false;handle.disabled=false;suppressRingClick=false;consumedPointer=null;panel.hidden=false;mark();
 }
 function stopPick(redraw=true){
  if(!session?.pickMode)return;
  const s=session;
  s.pickMode=null;picker.close();canvas.style.cursor=s.previousCursor;
  if(s.sourceGuide){s.sourceGuide.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});s.sourceGuide.removeFromParent();s.sourceGuide=null;}
  s.pickSources=s.sourceDirection=s.pendingCenter=null;
  for(const field of [q('anchor'),q('u'),q('v'),angleInput])field.disabled=false;
  for(const name of ['pick-pivot','pick-edges','holes','second-hole'])q(name).setAttribute('aria-pressed','false');
  q('apply').disabled=!s.valid;
  q('status').textContent=s.snap?'吸着：'+s.snap.name:'プレビュー中';
  if(redraw)update();
 }
 function pickButton(mode){
  if(mode==='pivot')return 'pick-pivot';
  if(mode.startsWith('hole'))return 'holes';
  if(mode.startsWith('second'))return 'second-hole';
  return 'pick-edges';
 }
 function showPick(mode){
  const s=session,button=pickButton(mode),centersOnly=button==='holes'||button==='second-hole',pointsOnly=mode==='pivot'||centersOnly,meshes=getMeshes().filter(m=>m.visible);
  // Build the geometry once per selection step; camera changes only reproject candidates.
  const target=mode==='target'||mode.endsWith('Target');
  const options={basis:s.basis,offset:s.offset,pointsOnly,centersOnly};
  const sources=target?{lines:[],points:[]}:sketchMovePickSources({...options,features:s.sources,meshes:[],matrix:s.transform.matrix});
  if(target||mode==='pivot'){
   const fixed=sketchMovePickSources({...options,features:s.original.filter(f=>!s.ids.has(f.id)),meshes});
   sources.lines=sources.lines.concat(fixed.lines);sources.points=sources.points.concat(fixed.points);
  }
  s.pickSources={...sources,meshes:[],occluders:meshes};s.pickMode=mode;
  for(const name of ['pick-pivot','pick-edges','holes','second-hole'])q(name).setAttribute('aria-pressed',String(name===button));
  q('apply').disabled=true;
  for(const field of [q('anchor'),q('u'),q('v'),angleInput])field.disabled=true;
  canvas.style.cursor='crosshair';q('error').textContent='';
  picker.open();update();q('status').textContent=centersOnly&&!sources.points.length?'同じ作図面に選べる円がありません。Escで戻ります':pickLabels[mode];
 }
 function startPick(mode){
  if(!session||busy||drag)return;
  const same=session.pickMode&&pickButton(mode)===pickButton(session.pickMode);
  if(session.pickMode)stopPick();
  if(same||!session.valid)return;
  session.previousCursor=canvas.style.cursor;showPick(mode);
 }
 function selectPivot(point,name){
  const {pivot,delta}=rebaseSketchMovePivot(session.transform.matrix,point);
  if(setPivotPose(pivot,delta,name,session.angle,session.angleSnapped))clearMatches();
 }
 function setPivotPose(pivot,delta,name,angle,snapped=false){
  const u=delta.dot(session.basis.u),v=delta.dot(session.basis.v);
  if(Math.abs(u)>10000||Math.abs(v)>10000){q('error').textContent='この基準点では移動量が範囲を超えます。別の点を選んでください';return;}
  stopPick();
  let index=session.refs.findIndex(r=>!r.custom&&r.point.distanceToSquared(pivot)<1e-12);
  if(index<0){
   index=session.refs.findIndex(r=>r.custom);
   if(index<0)index=session.refs.length;
   session.refs[index]={name:'画面指定：'+name,point:pivot,custom:true};
   const option=new Option(session.refs[index].name,String(index)),select=q('anchor');
   if(select.options[index])select.options[index].replaceWith(option);else select.add(option);
  }
  q('anchor').value=String(index);q('u').value=String(Number(u.toFixed(10)));q('v').value=String(Number(v.toFixed(10)));
  angleInput.value=String(Number(angle.toFixed(10)));mark(null,snapped);return session.valid;
 }
 function alignEdges(){
  const pair=session?.alignment;if(!pair||busy||session.pickMode)return;
  const relation=q('alignment').value;
  const angle=alignedSketchMoveAngle(pair.source,pair.target,session.basis.n,pair.initial,relation,pair.opposite);
  angleInput.value=String(Number(angle.toFixed(10)));
  mark(session.snap);
  if(session.valid)q('status').textContent=relation==='parallel'?'2辺が平行になる角度':'2辺が直角になる角度';
 }
 function selectHole(candidate){
  const s=session,mode=s.pickMode,second=mode.startsWith('second'),point=candidate.point;
  if(mode.endsWith('Source')){
   const source=point.clone().applyMatrix4(s.transform.matrix.clone().invert());
   if(second&&source.distanceTo(s.firstHole.source)<1e-6){q('error').textContent='1組目と異なる穴の中心を選んでください';return;}
   s.pendingCenter=source;showPick(second?'secondTarget':'holeTarget');return;
  }
  const pair={source:s.pendingCenter,target:point.clone()},first=second?s.firstHole:pair;
  let angle=s.angle,gap=null;
  if(second){
   try{const result=alignSketchHolePairs(first,pair,s.basis.n);angle=result.angle;gap=result.gap;}
   catch(error){q('error').textContent=error.message;return;}
  }
  if(!setPivotPose(first.source,first.target.clone().sub(first.source),'1組目の穴の中心',angle))return;
  clearMatches();s.firstHole=first;
  q('second-hole').disabled=!s.sources.some(f=>f.profile==='circle'&&!f.construction&&new THREE.Vector3(f.x,f.y,f.z).distanceTo(first.source)>1e-6);
  q('gap').textContent=second?'2組目の中心のずれ '+Number(gap.toFixed(4))+' mm':'1組目の穴の中心が一致';
 }
 function selectReference(candidate){
  const s=session;if(!s?.pickMode||busy)return;
  if(s.pickMode==='pivot'){selectPivot(candidate.point,candidate.ref?.name||'作図面上の点');return;}
  if(pickButton(s.pickMode)!=='pick-edges'){selectHole(candidate);return;}
  const direction=candidate.b.clone().sub(candidate.a).normalize();
  if(s.pickMode==='source'){
   s.sourceDirection=direction.applyAxisAngle(s.basis.n,-THREE.MathUtils.degToRad(s.angle));
   s.sourceGuide=sketchLine(new THREE.BufferGeometry().setFromPoints([candidate.a,candidate.b]),{color:0xbc5608,order:15,depthTest:false});
   s.preview.add(s.sourceGuide);showPick('target');return;
  }
  clearMatches();s.alignment={source:s.sourceDirection,target:direction,initial:s.angle,opposite:false};q('opposite').disabled=false;
  stopPick();alignEdges();
 }
 q('pick-pivot').onclick=()=>startPick('pivot');q('pick-edges').onclick=()=>startPick('source');
 q('holes').onclick=()=>startPick('holeSource');q('second-hole').onclick=()=>{if(session?.firstHole)startPick('secondSource');};
 q('opposite').onclick=()=>{const pair=session?.alignment;if(!pair||busy||session.pickMode)return;pair.opposite=!pair.opposite;q('opposite').setAttribute('aria-pressed',String(pair.opposite));alignEdges();};
 q('alignment').onchange=alignEdges;
 q('anchor').onchange=()=>{clearMatches();mark();};
 for(const name of ['u','v','angle'])q(name).addEventListener('input',()=>{clearMatches();mark();});
 async function apply(){
  if(!session||busy||session.pickMode||q('apply').disabled)return;const s=session,request=++revision;if(s.delta.length()<1e-9&&!s.transform.angle){close();return;}endDrag();busy=true;ring.element.hidden=true;q('apply').disabled=true;for(const field of panel.querySelectorAll('input,select'))field.disabled=true;handle.disabled=true;q('error').textContent='後続の形状を更新しています…';
  try{const next=s.next||transformConnectedSketch(s.original,s.sources,s.transform);await onApply(s.original,next,s.sources.map(f=>f.id),()=>session===s&&request===revision);if(session===s)close(true);}
  catch(error){if(session===s&&request===revision)q('error').textContent=error.message;}
  finally{if(session===s){busy=false;q('apply').disabled=false;for(const field of panel.querySelectorAll('input,select'))field.disabled=false;}handle.disabled=false;}
 }
 panel.onsubmit=e=>{e.preventDefault();apply();};q('cancel').onclick=()=>close();handle.onclick=e=>{e.preventDefault();if(!suppress&&!session?.pickMode)apply();suppress=false;};
 function snapshotDrag(){return {u:q('u').value,v:q('v').value,angle:angleInput.value,snap:session.snap,snapped:session.angleSnapped};}
 function cancelDrag(){
  if(!drag)return false;
  const d=drag;consumedPointer=d.id;endDrag();suppress=true;suppressRingClick=true;
  q('u').value=d.u;q('v').value=d.v;angleInput.value=d.angle;mark(d.snap,d.snapped);return true;
 }
 function escape(){if(cancelDrag())return;if(session?.pickMode)stopPick();else close();}
 function finishMoveDrag(){if(drag?.moved)clearMatches();endDrag();}
 function down(e,owner){if(!session||busy||e.button!==0)return;if(drag){e.preventDefault();e.stopImmediatePropagation();return;}const point=pointAt(e);if(!point)return;e.preventDefault();e.stopImmediatePropagation();document.activeElement?.blur();suppress=false;drag={...snapshotDrag(),mode:'move',id:e.pointerId,owner,start:point,delta:session.delta.clone(),x:e.clientX,y:e.clientY,moved:false,controls:getControls().enabled};getControls().enabled=false;owner.setPointerCapture(e.pointerId);}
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
   drag={...snapshotDrag(),mode:'rotate',id:e.pointerId,owner,x:e.clientX,y:e.clientY,moved:false,last:ring.cursorAngle(e),
    raw:Number.isFinite(value)&&Math.abs(value)<=360?value:session.angle,controls:getControls().enabled};
   getControls().enabled=false;owner.setPointerCapture(e.pointerId);
  });
  owner.addEventListener('pointermove',e=>{
   if(drag?.owner!==owner||e.pointerId!==drag.id)return;
   e.preventDefault();e.stopPropagation();dragRotation(e);
  });
  owner.addEventListener('pointerup',e=>{
   if(drag?.owner!==owner||e.pointerId!==drag.id)return;
   e.preventDefault();e.stopPropagation();dragRotation(e);
   suppressRingClick=drag.moved;if(drag.moved)clearMatches();endDrag();update();
  });
  for(const name of ['pointercancel','lostpointercapture'])owner.addEventListener(name,e=>{
   if(drag?.owner!==owner||e.pointerId!==drag.id)return;
   cancelDrag();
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
 handle.addEventListener('pointerdown',e=>down(e,handle));handle.addEventListener('pointermove',move);for(const name of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(name,e=>{if(drag?.owner===handle&&drag.id===e.pointerId){e.stopPropagation();if(name==='pointerup')finishMoveDrag();else cancelDrag();}});
 document.addEventListener('pointerdown',e=>{
  if(consumedPointer===e.pointerId)consumedPointer=null;
  if(!session||e.button!==0)return;
  if(session.pickMode&&e.target.closest('#sketch-move-picks')){consumedPointer=e.pointerId;return;}
  if(e.target!==canvas)return;
  if(!session.pickMode){down(e,canvas);return;}
  e.preventDefault();e.stopImmediatePropagation();consumedPointer=e.pointerId;
  const hit=picker.pick(e);
  if(hit)selectReference(hit);
  else if(session.pickMode==='pivot'){
   const point=pointAt(e);if(point)selectPivot(point,'作図面上の点');
  }else q('status').textContent=pickLabels[session.pickMode];
 },true);
 document.addEventListener('pointermove',e=>{if(session&&e.target===canvas)move(e);},true);
 for(const name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,e=>{
  if(!session)return;
  if(consumedPointer===e.pointerId&&name==='pointerup'){e.preventDefault();e.stopImmediatePropagation();return;}
  if(e.target===canvas&&(e.button===0||drag?.id===e.pointerId)){
   e.stopImmediatePropagation();
   if(drag?.owner===canvas&&drag.id===e.pointerId){if(name==='pointerup')finishMoveDrag();else cancelDrag();}
  }
 },true);
 document.addEventListener('keydown',e=>{
  if(!session||e.isComposing)return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)escape();return;}
  if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){close();return;}
  if(e.target.closest('input,textarea,select,button,#sketch-move-picks'))return;
  if(e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();apply();}
  else if(!e.ctrlKey&&!e.metaKey)e.stopImmediatePropagation();
 },true);
 document.addEventListener('click',e=>{
  if(!session)return;
  // Moving a handle under the pointer or releasing capture on Esc can retarget the pending click.
  if(consumedPointer!==null&&e.detail>0&&(e.pointerId===undefined||consumedPointer===e.pointerId)){
   consumedPointer=null;e.preventDefault();e.stopImmediatePropagation();return;
  }
  if(panel.contains(e.target)||ring.element.contains(e.target)||e.target.closest('#sketch-move-picks')||e.target===host||handle.contains(e.target)||e.target===canvas||e.target.closest('.view-cube,#fit,#fit-selection,#snap-controls,#grid-toggle,#edges-toggle,#save,#save-overwrite,#dimension-expression-editor'))return;
  close();
 },true);
 return {start,cancel:()=>close(),escape,update,get active(){return !!session;},get reference(){return session?.reference||null;}};
}
