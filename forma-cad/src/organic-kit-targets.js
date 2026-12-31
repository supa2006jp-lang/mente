import {Vector3} from 'three';
import {reachTargets,reachPose} from './organic-kit-reach.js';

export function bindReach(layer,viewer,parts,angles,{joint,axis,refresh,display,busy,change,planted,isLocked,limits}){
 const host=viewer.canvas.parentElement,pick=layer.querySelector('[data-hands]'),targets=reachTargets(parts);
 if(!targets.length){pick.hidden=true;return;}
 const {camera,controls}=viewer,stop=new AbortController(),handles=[];
 let matrices,inDrag,frame=0,enabled=true;
 const project=()=>{
  if(!matrices||!enabled)return;
  for(const [t,button] of handles){
   const p=t.tip.clone().applyMatrix4(matrices[t.index]).project(camera);
   button.hidden=!!isLocked?.(t.part.key)||Math.abs(p.x)>1||Math.abs(p.y)>1;
   button.style.left=(p.x+1)*50+'%';button.style.top=(1-p.y)*50+'%';
  }
 };
 viewer.watch(()=>{project();planted?.draw(matrices);});
 const prep=t=>{
  const index=parts.findIndex(p=>p.key===t.chain[0].joint.parent);
  camera.updateMatrixWorld();
  joint.value=(t.chain[1]||t.part).key;axis.value='0';refresh();
  const unit=i=>new Vector3().setFromMatrixColumn(camera.matrixWorld,i).normalize();
  return {t,angles:structuredClone(angles),matrix:matrices[index],right:unit(0),up:unit(1),
   pitch:(camera.top-camera.bottom)/camera.zoom/Math.max(1,host.clientHeight)};
 };
 const apply=(a,x,y,drag)=>{
  const q=reachPose(a.t,a.angles,a.matrix,a.right,a.up,x,y,limits);
  if(change)change({...angles,...q.angles},drag);
  else{Object.assign(angles,q.angles);refresh();display(drag);}
 };
 for(const t of targets){
  const b=document.createElement('button');
  b.type='button';b.dataset.reach=t.part.key;
  b.title=t.part.name+'をドラッグして動かす（矢印キーで1 mm）';
  b.setAttribute('aria-label',b.title);
  b.onkeydown=e=>{
   const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
   if(!step||!enabled||!matrices||busy()||inDrag||isLocked?.(t.part.key))return;
   e.preventDefault();e.stopPropagation();apply(prep(t),...step,false);
  };
  handles.push([t,b]);host.append(b);
 }
 pick.onclick=()=>{
  if(inDrag||busy())return;
  enabled=!enabled;pick.setAttribute('aria-pressed',String(enabled));
  for(const [,b] of handles)b.hidden=!enabled;
  project();
 };
 function start(e){
  if(e.button!==0||!e.isPrimary||!enabled||busy()||inDrag||!matrices)return;
  let pair=handles.find(([,b])=>b===e.target);
  if(!pair&&e.target===viewer.canvas){
   const box=host.getBoundingClientRect(),hit=viewer.hit([e.clientX-box.left,e.clientY-box.top]);
   pair=handles.find(([t])=>t.index===hit?.index||t.part.group?.includes(hit?.index));
  }
  if(!pair||isLocked?.(pair[0].part.key))return;
  e.stopPropagation();e.preventDefault();
  const [t,b]=pair;
  host.setPointerCapture(e.pointerId);
  inDrag={...prep(t),x:e.clientX,y:e.clientY,pointer:e.pointerId,b,orbit:controls.enabled};
  b.dataset.active='true';controls.enabled=false;
 }
 function update(e,final=false){
  const a=inDrag;
  if(!a||e.pointerId!==a.pointer)return;
  e.stopPropagation();
  a.dx=(e.clientX-a.x)*a.pitch;a.dy=(a.y-e.clientY)*a.pitch;
  if(final){apply(a,a.dx,a.dy,false);return;}
  if(!frame)frame=requestAnimationFrame(()=>{
   frame=0;if(a===inDrag)apply(a,a.dx,a.dy,true);
  });
 }
 function finish(e){
  const a=inDrag;
  if(!a||a.pointer!==e.pointerId)return;
  cancelAnimationFrame(frame);frame=0;
  if(e.type==='pointerup')update(e,true);
  else{
   for(const p of a.t.chain)angles[p.key]=a.angles[p.key]||[0,0,0];
   if(change)change(angles,false,true);else{refresh();display();}
  }
  inDrag=null;delete a.b.dataset.active;controls.enabled=a.orbit;
  if(host.hasPointerCapture(e.pointerId))host.releasePointerCapture(e.pointerId);
 }
 const listen=(name,f)=>host.addEventListener(name,f,{capture:true,signal:stop.signal});
 listen('pointerdown',start);listen('pointermove',update);
 for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(name,finish);
 return {set(v){matrices=v;project();planted?.draw(v);},dispose(){
  stop.abort();cancelAnimationFrame(frame);viewer.watch(null);
  if(inDrag)controls.enabled=inDrag.orbit;
 }};
}
