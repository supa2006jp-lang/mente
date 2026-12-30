import {traceChange,traceOutline} from './organic-contour-line.js';
import {organicProfile} from './organic-profile.js';
import {attachLayers} from './organic-follow.js';
import {trackInks} from './organic-ink-motion.js';
import {readGuards,guardWeight} from './organic-brush.js';

// Both orthographic images are captured with the same WebGL context. Drag
// uses the original mesh for every frame; only pointerup commits one edit.
export function pairedView(ui,prefs){
 const pair=document.createElement('div');
 pair.className='og-pair';pair.hidden=true;ui.host.append(pair);
 pair.innerHTML='<div class="pair-top"><span role="status">外周に沿って線を描きます</span><button type="button">立体へ戻る</button></div>'+
  ['正面','右面'].map((label,i)=>'<div class="pair-window"><strong>'+label+'</strong><canvas data-pair="'+(i?'side':'front')+'" width="512" height="512" aria-label="'+label+'の輪郭を編集"></canvas></div>').join('');
 const note=pair.querySelector('span'),images=[...pair.querySelectorAll('canvas')];
 const hint='どちらの外周にも線を描けます。離すと確定、Escで取り消し。';
 const data=()=>ui.read();
 let model,shape,drag,frame,last;
 function show(mesh){
  if(!mesh||pair.hidden)return;
  for(const canvas of images)ui.picture(canvas,mesh,shape,canvas.dataset.pair,data().info?.inkMotion);
 }
 function reset(){
  if(frame)cancelAnimationFrame(frame);
  frame=null;drag=null;last=null;
 }
 function toggle(active){
  pair.hidden=!active;
  const opener=ui.el('[data-design=dual]');
  opener?.setAttribute('aria-pressed',String(active));
  if(!active){reset();model=null;shape=null;return;}
  note.textContent=hint;sync();
 }
 function sync(){
  if(pair.hidden)return;
  const {mesh,ready,s,busy}=data();
  pair.classList.toggle('pending',!ready||busy);
  if(ready&&mesh&&(s!==shape||mesh!==model)){
   reset();shape=s;model=mesh;show(model);
  }
 }
 const pos=(canvas,e)=>{
  const b=canvas.getBoundingClientRect();
  return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height].map(v=>Math.max(0,Math.min(512,512*v)));
 };
 function calc(){
  const {points,side}=drag;
  return traceOutline(model,side,points,prefs.radius,prefs.power,prefs.mirror&&side==='front');
 }
 function paint(){
  frame=null;
  if(!drag)return;
  try{
   const stroke=calc(),surface=traceChange(model,stroke,readGuards(shape.guards),guardWeight,shape.floorZ);
   show(surface);last=true;
  }catch{if(last){show(model);last=false;}}
  const {points,canvas}=drag,c=canvas.getContext('2d');
  c.lineWidth=5;c.strokeStyle='#ed7a22';c.lineCap='round';c.lineJoin='round';
  c.beginPath();points.forEach(p=>c.lineTo(...p));c.stroke();
 }
 function cancel(){
  reset();note.textContent=hint;show(model);
 }
 function escape(e){
  if(e.key!=='Escape'||pair.hidden)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(drag)cancel();else toggle(false);
 }
 pair.querySelector('button').onclick=e=>{e.stopPropagation();toggle(false);};
 for(const canvas of images){
  canvas.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||!model||!data().ready||ui.unavailable())return;
   e.preventDefault();e.stopPropagation();canvas.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,canvas,side:canvas.dataset.pair,points:[pos(canvas,e)]};
   note.textContent='反対の画面でも変化を確認できます。';
  };
  canvas.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   const p=pos(canvas,e),a=drag.points;
   if(Math.hypot(p[0]-a.at(-1)[0],p[1]-a.at(-1)[1])<1.2)return;
   a.push(p);if(a.length>640)drag.points=a.filter((_,i)=>!(i%2));
   if(!frame)frame=requestAnimationFrame(paint);
  };
  canvas.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return;
   try{
    drag.points.push(pos(canvas,e));
    const stroke=calc();reset();
    if(data().mesh!==model||!data().ready||ui.unavailable())return cancel();
    const done=ui.operation(s=>{
     trackInks(s,{},stroke);(s.surface??=[]).push(stroke);attachLayers(s,organicProfile(s));
    });
    if(!done)return cancel();
    note.textContent=hint;
   }catch(err){cancel();note.textContent=err.message;}
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)cancel();};
 }
 window.addEventListener('keydown',escape,true);
 return {toggle,sync,active:()=>!pair.hidden,dispose(){window.removeEventListener('keydown',escape,true);reset();pair.remove();}};
}
