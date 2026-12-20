import {dragPosition,nudgePosition} from './split-position.js';
import {worldPoint} from './frames.js';

// Orthographic projection gives a screen vector per mm on each local axis.
// Keep pointer capture on a real button even when the handle crosses a panel.
export function holeHandles({host,project,getStep},placement,onMove){
 const doc=host.ownerDocument,layer=doc.createElement('div');
 layer.className='solid-hole-handles';
 layer.innerHTML='<span class="solid-hole-centre"></span>';
 host.append(layer);
 let uv=[...placement.origin],drag=null,signature='',paused=false;
 const handles=placement.axis.map((axis,i)=>{
  const arm=doc.createElement('div'),knob=doc.createElement('button'),label=i?'V':'U';
  arm.className='solid-hole-arm';arm.dataset.axis=label;
  knob.type='button';knob.dataset.moveAxis=label;
  knob.innerHTML='<b>➜</b><span>'+label+'</span>';
  knob.title=label+'方向にドラッグ　Alt で吸着を一時解除　Shift で細かく移動';
  knob.setAttribute('aria-label','穴を'+label+'方向に移動');
  arm.append(knob);layer.append(arm);
  const entry={axis,arm,knob};
  knob.onpointerdown=e=>{
   if(paused||drag||knob.disabled||e.button!==0)return;
   e.preventDefault();e.stopPropagation();
   drag={i,id:e.pointerId,x:e.clientX,y:e.clientY,start:[...uv],dx:entry.dx,dy:entry.dy};
   knob.setPointerCapture(e.pointerId);knob.dataset.dragging='';
  };
  knob.onpointermove=e=>{
   if(!drag||drag.i!==i||e.pointerId!==drag.id)return;
   const {x,y,dx,dy,start}=drag;
   const delta=((e.clientX-x)*dx+(e.clientY-y)*dy)/(dx*dx+dy*dy);
   const next=[...start];next[i]=dragPosition(start[i]+delta,getStep(),e);
   if(uv[i]!==next[i])onMove(next);
  };
  function finish(e,revert=false){
   if(!drag||drag.i!==i||e.pointerId!==drag.id)return;
   const {start}=drag;
   drag=null;delete knob.dataset.dragging;
   if(knob.hasPointerCapture(e.pointerId))knob.releasePointerCapture(e.pointerId);
   if(revert)onMove(start);
  }
  knob.onpointerup=e=>finish(e);
  knob.onpointercancel=knob.onlostpointercapture=e=>finish(e,true);
  knob.onkeydown=e=>{
   const k=e.key;
   if(!['ArrowLeft','ArrowDown','ArrowRight','ArrowUp'].includes(k)||drag)return;
   e.preventDefault();e.stopPropagation();
   const next=[...uv];
   next[i]=nudgePosition(uv[i],k==='ArrowLeft'||k==='ArrowDown'?-1:1,e.altKey?0:getStep(),e.shiftKey);
   onMove(next);
  };
  return entry;
 });
 function update(){
  if(layer.hidden)return;
  const world=placement.world(worldPoint(placement.face,uv)),p=project(world);
  const v=handles.map(({axis})=>project(world.clone().add(axis)));
  const step=getStep();
  const id=[p.x,p.y,p.z,...v.flatMap(q=>[q.x,q.y]),step,paused].join(',');
  if(id===signature)return;
  signature=id;
  layer.style.left=p.x+'px';layer.style.top=p.y+'px';
  layer.style.visibility=p.z< -1||p.z>1?'hidden':'';
  const angles=[];
  for(const [i,h] of handles.entries()){
   const dx=v[i].x-p.x,dy=v[i].y-p.y,d=Math.hypot(dx,dy);
   h.dx=dx;h.dy=dy;h.knob.disabled=paused||d<.02;
   h.arm.hidden=d<.02;
   let angle=Math.atan2(dy,dx);
   if(i&&Math.cos(angle-angles[0])>.75)angle+=Math.PI;
   angles.push(angle);
   h.arm.style.transform='rotate('+angle+'rad)';
   h.knob.lastElementChild.style.transform='rotate('+(-angle)+'rad)';
  }
 }
 function cancelDrag(){
  if(!drag)return false;
  const {i,id,start}=drag;drag=null;
  const h=handles[i].knob;delete h.dataset.dragging;
  if(h.hasPointerCapture(id))h.releasePointerCapture(id);
  onMove(start);return true;
 }
 return {update,cancelDrag,
  set(next){uv=[...next];update();},
  pause(value){paused=value;update();},
  hide(value){layer.hidden=value;if(!value)update();},
  dispose(){drag=null;layer.remove();}
 };
}
