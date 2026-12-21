import {dragPosition,nudgePosition} from './split-position.js';
import {worldPoint} from './frames.js';
import {holeReferences,snapHolePosition} from './hole-position-snap.js';
import {holeSnapGuide} from './hole-snap-guide.js';

// Orthographic projection gives a screen vector per mm on each local axis.
// Keep pointer capture on a real button even when the handle crosses a panel.
export function holeHandles({host,project,getStep},placement,onMove,ctx,f){
 const doc=host.ownerDocument,layer=doc.createElement('div');
 layer.className='solid-hole-handles';
 layer.innerHTML='<button type="button" class="solid-hole-centre" title="中心をドラッグして移動　Alt で吸着を解除" aria-label="穴の中心を面上で移動">✛</button>';
 const center=layer.firstElementChild,guide=holeSnapGuide(host,project);
 const refs=holeReferences({face:placement.face,bodyId:f.target,history:ctx.history,source:f});
 const screen=pos=>project(placement.world(worldPoint(placement.face,pos)));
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
  return entry;
 });
 for(const [i,knob] of [...handles.map(h=>h.knob),center].entries()){
  knob.onpointerdown=e=>{
   if(paused||drag||knob.disabled||e.button!==0)return;
   e.preventDefault();e.stopPropagation();
   drag={knob,id:e.pointerId,x:e.clientX,y:e.clientY,start:[...uv],vectors:handles.map(({dx,dy})=>[dx,dy])};
   knob.setPointerCapture(e.pointerId);knob.dataset.dragging='';
  };
  knob.onpointermove=e=>{
   if(!drag||drag.knob!==knob||e.pointerId!==drag.id)return;
   const {x,y,vectors,start}=drag,raw=[...start],step=getStep();
   const mx=e.clientX-x,my=e.clientY-y;
   if(i===2){
    const [[a,b],[c,d]]=vectors,det=a*d-b*c;
    if(Math.abs(det)<1e-6)return;
    raw[0]+=(d*mx-c*my)/det;raw[1]+=(a*my-b*mx)/det;
   }else{
    const [dx,dy]=vectors[i];
    raw[i]+=(mx*dx+my*dy)/(dx*dx+dy*dy);
   }
   const base=raw.map((x,k)=>i===2||k===i?dragPosition(x,step,e):x);
   const target=step&&!e.altKey&&!e.shiftKey?snapHolePosition(refs,raw,base,screen,{axis:i===2?null:i,shape:f}):null;
   const next=target?.uv||base;
   if(uv[0]!==next[0]||uv[1]!==next[1])onMove(next);
   guide.show(target,placement.face,placement.world,i!==2&&vectors[i][1]<0);
  };
  function finish(e,revert=false){
   if(!drag||drag.knob!==knob||e.pointerId!==drag.id)return;
   const {start}=drag;
   drag=null;guide.clear();delete knob.dataset.dragging;
   if(knob.hasPointerCapture(e.pointerId))knob.releasePointerCapture(e.pointerId);
   if(revert)onMove(start);
  }
  knob.onpointerup=e=>finish(e);
  knob.onpointercancel=knob.onlostpointercapture=e=>finish(e,true);
  knob.onkeydown=e=>{
   const k=e.key;
   if(!['ArrowLeft','ArrowDown','ArrowRight','ArrowUp'].includes(k)||drag)return;
   e.preventDefault();e.stopPropagation();
   const next=[...uv],axis=i===2?Number(k==='ArrowUp'||k==='ArrowDown'):i;
   next[axis]=nudgePosition(uv[axis],k==='ArrowLeft'||k==='ArrowDown'?-1:1,e.altKey?0:getStep(),e.shiftKey);
   onMove(next);
  };
 }
 function update(){
  if(layer.hidden)return;
  guide.update();
  const world=placement.world(worldPoint(placement.face,uv)),p=project(world);
  const v=handles.map(({axis})=>project(world.clone().add(axis)));
  const step=getStep();
  const id=[p.x,p.y,p.z,...v.flatMap(q=>[q.x,q.y]),step,paused].join(',');
  if(id===signature)return;
  signature=id;
  layer.style.left=p.x+'px';layer.style.top=p.y+'px';
  layer.style.visibility=p.z< -1||p.z>1?'hidden':'';
  const angles=[];
  center.disabled=paused||Math.abs((v[0].x-p.x)*(v[1].y-p.y)-(v[1].x-p.x)*(v[0].y-p.y))<1e-6;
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
  const {knob:h,id,start}=drag;drag=null;guide.clear();
  delete h.dataset.dragging;
  if(h.hasPointerCapture(id))h.releasePointerCapture(id);
  onMove(start);return true;
 }
 return {update,cancelDrag,
  set(next){uv=[...next];update();},
  pause(value){paused=value;update();},
  hide(value){layer.hidden=value;if(!value)update();else guide.clear();},
  dispose(){drag=null;guide.clear();layer.remove();}
 };
}
