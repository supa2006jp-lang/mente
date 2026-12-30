import {Vector3} from 'three';
import {partAnchor,hasPair,differs} from './organic-part-tools.js';
import {changeTarget,hitTarget} from './organic-target-controls.js';

const button=(k,text,attrs='')=>'<button type="button" data-beginner="'+k+'" '+attrs+'>'+text+'</button>';
export function partPanel(s,part,which,focus,auto,resettable){
 if(!part)return '';
 const pair=hasPair(s,part);
 const unequal=pair&&differs(s,part);
 const face=['eyes','nose','mouth'].includes(part);
 return '<div class="og-part-tools">'+
 (pair?'<div class="og-choices" role="group" aria-label="正面から見た左右">'+
 [['both','両方'],['left','正面で左'],['right','正面で右']].map(([k,name])=>button('side-'+k,name,'aria-pressed="'+(k===which)+'"')).join('')+'</div>':'')+
 (unequal?(which==='both'?'<p>左右の値が違います。表示は正面で右の値です。動かした項目だけ左右に反映します。</p>':
 button('match-part','この側に左右をそろえる','class="og-wide" data-preview-required')):'')+
 '<div class="og-part-actions">'+button('part-focus',focus?'元の視点へ':'ここを拡大','data-preview-required')+
 (resettable?button('reset-part',pair&&which!=='both'?'この側だけ戻す':'この部分だけ戻す','data-preview-required'):'')+'</div>'+
 (face?'<label class="og-setting"><input type="checkbox" data-beginner-setting="zoom" '+(auto?'checked':'')+'>目・鼻・口を自動拡大</label>':'')+'</div>';
}

const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export function dragAmount(row,px){
 const [,,v,min,max,step]=row;
 const units=(max-min)/174;
 return +clamp(v+Math.round(px*units/step)*step,min,max).toFixed(3);
}
export function directPart(ui){
 const {view,read}=ui,host=ui.el('.og-view'),grip=document.createElement('button');
 grip.type='button';grip.hidden=true;grip.dataset.partGrip='';
 grip.innerHTML='<span aria-hidden="true">↔</span><output></output>';
 host.append(grip);
 const label=grip.lastElementChild;
 let key='',part='',which='',anchor,stored=null,auto=true,axis=[1,0],moving,raf;
 function back(){
  const last=stored;stored=null;
  if(last)view.restoreCamera(last);
 }
 function zoom(){
  if(!anchor)return;
  if(!stored)stored=view.saveCamera();
  view.focusPoint(anchor.pivot,anchor.span,['eyes','nose','mouth'].includes(part));
 }
 const focus=()=>stored?back():zoom();
 function projected(p){
  const v=new Vector3(...p).project(view.camera);
  return [(v.x+1)*view.canvas.clientWidth/2,(1-v.y)*view.canvas.clientHeight/2];
 }
 function align(){
  if(!anchor||moving)return;
  const [x,y]=projected(anchor.edge),[cx,cy]=projected(anchor.pivot);
  const d=Math.hypot(x-cx,y-cy);
  axis=d<7?[1,0]:[(x-cx)/d,(y-cy)/d];
  const w=host.clientWidth,h=host.clientHeight;
  grip.hidden=x<0||y<0||x>w||y>h;
  grip.style.left=clamp(x,18,w-18)+'px';grip.style.top=clamp(y,18,h-18)+'px';
  grip.firstElementChild.style.transform='rotate('+Math.atan2(axis[1],axis[0])+'rad)';
  label.style.left=x>w-132?'-98px':'33px';
 }
 function sync(id,side){
  const {s,ready,busy}=read();
  if(!id){
   key=part='';anchor=null;grip.hidden=true;back();return;
  }
  grip.disabled=busy||!ready;
  if(!ready||busy||moving)return;
  const next=id+'/'+side;
  try{anchor=partAnchor(s,id,side);}catch{anchor=null;}
  if(!anchor?.control){grip.hidden=true;back();return;}
  part=id;which=side;
  if(key!==next){
   key=next;
   if(auto&&['eyes','nose','mouth'].includes(id))zoom();
   else back();
  }
  const [,name,v,,,,unit]=anchor.control;
  grip.title=name+'をドラッグで調整（矢印キーでも変更）';
  grip.setAttribute('aria-label',name+'をドラッグして調整');
  label.textContent=v+' '+unit;
  align();
 }
 function apply(s,row,v){changeTarget(s,read().outputs?.[0],part,row[0],v,which);}
 // Intercept the selected patch before OrbitControls. Dragging everything
 // else (or holding Shift) still rotates the camera, including on touch.
 function start(e,direction){
  e.preventDefault();e.stopPropagation();
  const row=anchor.control;
  moving={id:e.pointerId,row,x:e.clientX,y:e.clientY,v:row[2],direction};
  grip.setPointerCapture(e.pointerId);grip.classList.add('og-held');grip.focus({preventScroll:true});
 }
 const available=e=>e.isPrimary&&e.button===0&&anchor&&!grip.hidden&&!grip.disabled&&!ui.unavailable();
 grip.addEventListener('pointerdown',e=>{if(available(e))start(e,axis);});
 host.addEventListener('pointerdown',e=>{
  if(e.target!==view.canvas||!available(e)||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey)return;
  const {s,info}=read(),r=view.canvas.getBoundingClientRect();
  const px=[e.clientX-r.left,e.clientY-r.top];
  try{
   const hit=view.hit(px);
   if(!hit||hitTarget(s,hit,info?.inkMotion)!==part)return;
   const side=hit.point[0]<0?'left':'right';
   if(which!=='both'&&side!==which)return;
   const a=hasPair(s,part)?partAnchor(s,part,side):anchor;
   const [x,y]=projected(a.pivot),[u,v]=['ears','arms','legs','eyes'].includes(part)?projected(a.edge):px;
   const length=Math.hypot(u-x,v-y);
   const direction=part==='mouth'?[0,-1]:length>6?[(u-x)/length,(v-y)/length]:axis;
   start(e,direction);
  }catch(err){ui.message(err.message,true);}
 },true);
 function move(e){
  if(!moving||moving.id!==e.pointerId)return;
  const m=moving;
  const n=dragAmount(m.row,(e.clientX-m.x)*m.direction[0]+(e.clientY-m.y)*m.direction[1]);
  if(n===m.v)return;
  m.v=n;label.textContent=n+' '+m.row[6];
  ui.message(m.row[1]+'　'+label.textContent+'　離すと確定 ・ Esc で元に戻す');
  if(!raf)raf=requestAnimationFrame(()=>{
   raf=0;if(!moving)return;
   try{
    const draft=structuredClone(read().s);apply(draft,m.row,m.v);ui.draft(draft);
   }catch(err){ui.message(err.message,true);}
  });
 }
 function finish(commit,e){
  const m=moving;if(!m||e&&e.pointerId!==m.id)return;
  if(commit&&e)move(e);
  moving=null;cancelAnimationFrame(raf);raf=0;
  grip.classList.remove('og-held');if(grip.hasPointerCapture(m.id))grip.releasePointerCapture(m.id);
  if(commit&&m.v!==m.row[2]&&ui.operation(s=>apply(s,m.row,m.v)))return;
  ui.refresh();sync(part,which);
  if(!commit)ui.message('ドラッグ前の形に戻しました。');
 }
 grip.addEventListener('pointermove',move);
 grip.addEventListener('pointerup',e=>finish(true,e));
 for(const event of ['pointercancel','lostpointercapture'])grip.addEventListener(event,e=>finish(false,e));
 grip.addEventListener('keydown',e=>{
  const k={ArrowUp:1,ArrowDown:-1,ArrowLeft:-1,ArrowRight:1}[e.key];
  if(!k||!anchor||ui.unavailable())return;
  e.preventDefault();e.stopPropagation();
  const row=anchor.control,v=+clamp(row[2]+k*row[5]*(e.shiftKey?10:1),row[3],row[4]).toFixed(3);
  if(v!==row[2])ui.operation(s=>apply(s,row,v));
 });
 return {sync,align,focus,auto:()=>auto,focused:()=>!!stored,setAuto(on){auto=on;if(on)zoom();else back();},
  cancel:()=>finish(false),dragging:()=>!!moving,dispose:()=>{cancelAnimationFrame(raf);moving=null;grip.remove();}};
}
