import {Vector3} from 'three';
import {paintSurface,readGuards,surfaceData} from './organic-brush.js';
import {padPoints} from './organic-panels.js';
import {limit,rounded} from './organic-edit.js';

function consume(e){e.stopImmediatePropagation();e.preventDefault();}
const dist=(a,b)=>Math.hypot(...a.slice(0,3).map((v,i)=>v-b[i]));
const sample=h=>[...h.point,...h.normal].map(v=>Math.round(v*1e5)/1e5);
const svgNS='http://www.w3.org/2000/svg';
export function paintInput(view,api){
 const {canvas,camera,controls}=view;
 const signals=new AbortController(),on=(name,fn)=>canvas.addEventListener(name,fn,{capture:true,passive:false,signal:signals.signal});
 const layer=document.createElementNS(svgNS,'svg');
 layer.classList.add('og-paint');layer.setAttribute('aria-hidden','true');
 const outline=document.createElementNS(svgNS,'circle'),track=document.createElementNS(svgNS,'polyline');
 layer.append(track,outline);canvas.after(layer);
 let drag=null,frame=0;
 function scale(){return canvas.clientWidth*camera.zoom/(camera.right-camera.left);}
 function pos(e){const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top];}
 function hide(){
  outline.style.display='none';track.setAttribute('points','');
 }
 function ring(p,t){
  if(!t.brush)return hide();
  const r=t.brush==='cut'?t.cut[0]/2:t.brush==='guard'?t.guardRadius:t.brush==='bridge'?t.diameter/2:t.radius;
  outline.style.display='';outline.setAttribute('cx',p[0]);outline.setAttribute('cy',p[1]);
  outline.setAttribute('r',Math.max(3,scale()*r));layer.dataset.mode=t.brush;
 }
 function proposal(){
  if(!drag||frame||drag.stroke.brush==='refine')return;
  frame=requestAnimationFrame(()=>{
   frame=0;if(!drag)return;
   const {base,stroke,guards,normals,floor}=drag;
   view.live(paintSurface(base,stroke,guards,normals,floor).vertices);
  });
 }
 function update(p){
  const {start,stroke,picker,mode}=drag;
  const dx=p[0]-start[0],dy=p[1]-start[1];
  if(stroke.brush==='grab'){
   const delta=mode==='screen'?new Vector3(dx,-dy,0).applyQuaternion(camera.quaternion):
    mode==='normal'?new Vector3(...stroke.path[0].slice(3)).multiplyScalar(-dy):
    new Vector3().setComponent('XYZ'.indexOf(mode),Math.abs(dx)>Math.abs(dy)?dx:-dy);
   stroke.delta=delta.divideScalar(scale()).clampLength(0,stroke.radius*2).toArray().map(rounded);
   track.setAttribute('points',[start,p].join(' '));
   api.note('伸ばす距離　'+(Math.hypot(...stroke.delta)*stroke.strength).toFixed(2)+' mm');
  }else{
   const last=drag.pixels.at(-1),length=Math.hypot(last[0]-p[0],last[1]-p[1]);
   if(length<1.5)return;
   // Interpolate sparse events in screen space and raycast every sample, so
   // a fast stroke still follows a curved surface instead of cutting across.
   const count=Math.min(32,Math.ceil(length/Math.max(2,stroke.radius*scale()*.28)));
   for(let i=1;i<=count;i++){
    const q=[last[0]+(p[0]-last[0])*i/count,last[1]+(p[1]-last[1])*i/count];
    const hit=picker.hit(q);if(!hit)continue;
    if(dist(stroke.path.at(-1),hit.point)<stroke.radius*.09)continue;
    drag.pixels.push(q);stroke.path.push(sample(hit));
    if(stroke.path.length>192){
     stroke.path=stroke.path.filter((_,i)=>i%2===0);
     drag.pixels=drag.pixels.filter((_,i)=>i%2===0);
    }
   }
   track.setAttribute('points',drag.pixels.join(' '));
  }
  proposal();
 }
 function finish(e,abort=false){
  if(!drag||e&&e.pointerId!==drag.id)return;
  if(e){consume(e);if(!abort)update(pos(e));}
  const {stroke,base,picker,id}=drag;
  drag=null;cancelAnimationFrame(frame);frame=0;
  picker.dispose();controls.enabled=true;
  if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
  hide();
  if(abort){view.live(base.vertices);api.note('表面の操作を中止しました。');return;}
  if(stroke.brush==='grab'&&Math.hypot(...stroke.delta)<.001){
   view.live(base.vertices);api.note('表面を押したまま、動かしたい方向にドラッグしてください。');return;
  }
  // Keep the visible dab until the worker returns its verified mesh.
  if(stroke.brush!=='refine')view.live(paintSurface(base,stroke,readGuards(api.state().s.guards),undefined,api.state().s.floorZ).vertices);
  if(!api.commit(stroke))view.live(base.vertices);
 }
 on('pointerdown',e=>{
  if(drag){consume(e);return;}
  const {s,tool:t,ready,base,busy}=api.state(),brush=t.brush;
  if(!s||!brush||e.button!==0||!e.isPrimary||busy)return;
  if(!ready||!base){consume(e);api.note('プレビューができてから表面を選んでください。');return;}
  const p=pos(e),hit=view.hit(p);
  if(!hit)return;
  consume(e);hide();
  if(['cut','guard','bridge'].includes(brush)){api.pick(hit);return;}
  const stroke={brush,path:[sample(hit)],radius:t.radius,strength:t.power/100};
  if(brush==='grab')stroke.delta=[0,0,0];
  if(brush==='refine')stroke.edge=t.edge;
  else if(t.autoDetail&&brush!=='smooth')stroke.detail=true;
  drag={id:e.pointerId,base,stroke,mode:t.pullMode,start:p,pixels:[p],picker:view.captureSurface(),
    normals:surfaceData(base),guards:readGuards(s.guards),floor:s.floorZ};
  controls.enabled=false;canvas.setPointerCapture(e.pointerId);
  ring(p,t);proposal();
 });
 on('pointermove',e=>{
  const {s,tool:t}=api.state();
  if(!s||!t.brush)return;
  if(drag&&drag.id!==e.pointerId)return;
  const p=pos(e);ring(p,t);
  if(drag){consume(e);update(p);}
 });
 on('pointerleave',()=>{if(!drag)hide();});
 on('pointerup',e=>finish(e));on('pointercancel',e=>finish(e,true));on('lostpointercapture',e=>finish(e,true));
 on('wheel',e=>{if(drag)consume(e);});
 return {hide,cancel:()=>finish(null,true),dragging:()=>!!drag,dispose(){finish(null,true);signals.abort();layer.remove();}};
}

export function bindOutlinePads(d,t,note){
 let current=null;
 function draw(e){
  const {pad,points}=current;
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(pad.getScreenCTM().inverse());
  const x=rounded(limit(p.x,0,200)),y=rounded(limit(232-p.y,0,232)),last=points.at(-1);
  if(last&&Math.hypot(x-last[0],y-last[1])<1.25)return;
  points.push([x,y]);
  if(points.length>512)current.points=points.filter((_,i)=>i%2===0);
  pad.querySelector('polygon').setAttribute('points',padPoints(current.points));
 }
 function finish(e,abort){
  if(!current||e&&e.pointerId!==current.id)return;
  const {pad,id,points}=current,key=pad.dataset.outline;
  if(e&&!abort)draw(e);
  if(abort||points.length<3){
   pad.querySelector('polygon').setAttribute('points',padPoints(t.pads[key]));
   if(!abort)note('枠の中で輪郭をひと筆で囲んでください。');
  }else{
   t.pads[key]=current.points;
   note('輪郭を記録しました。寸法を確認して下のボタンで反映します。');
  }
  current=null;if(pad.hasPointerCapture(id))pad.releasePointerCapture(id);
 }
 d.addEventListener('pointerdown',e=>{
  const pad=e.target.closest('[data-outline]');
  if(!pad||current||e.button!==0||!e.isPrimary||!t.pads)return;
  consume(e);current={pad,id:e.pointerId,points:[]};pad.setPointerCapture(e.pointerId);draw(e);
 });
 d.addEventListener('pointermove',e=>{if(current?.id===e.pointerId){consume(e);draw(e);}});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])d.addEventListener(event,e=>finish(e,event!=='pointerup'));
 return {dragging:()=>!!current,cancel:()=>finish(null,true)};
}
