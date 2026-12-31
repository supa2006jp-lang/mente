import {Vector3} from 'three';
import {checkForm,formField,mirroredForm,lineWidths} from './organic-clay-forms.js';
import {centerOf,screenSpace,transformForm,snapClay,withMidpoint} from './organic-clay-adjust.js';
import {formCursor} from './organic-clay-input.js';
import {positionHandles,axisVector,sinkBy} from './organic-position-handles.js';
import {availableForms,positionPanel} from './organic-position-panel.js';
import {localSculpt} from './organic-local-sculpt.js';

const round=n=>+n.toFixed(2);
const minus=(a,b)=>a.map((x,i)=>x-b[i]);
const vec=p=>new Vector3().fromArray(p);
const stop=e=>{e.stopImmediatePropagation();e.preventDefault();};
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const label='粘土を選び、中央で移動・四隅で大きさ・紫の輪で回転・オレンジで深さを調整します。';
function nearestForm(s,hit,p,space){
 let best=Infinity,found;
 for(const {f,i} of availableForms(s).reverse()){
  for(const a of f.mirror?[f,mirroredForm(s,f)]:[f]){
   const c=length(p,space.screen(centerOf(a))),field=formField(a);
   const error=hit?Math.abs(field.distance(...hit.point)):Infinity;
   const rank=error*space.scale()<18+field.blend*space.scale()?error*space.scale()+Math.min(8,c*.05):c<18?18+c:Infinity;
   if(rank<best){best=rank;found=i;}
  }
 }
 return found;
}
export function positionEditor(dialog,view,api){
 const {canvas,controls}=view,space=screenSpace(view),t=api.tool;
 const box=dialog.querySelector('.og-adjust'),tools=dialog.querySelector('.og-detail-tools');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.classList.add('og-adjust-svg');svg.setAttribute('hidden','');canvas.after(svg);
 const abort=new AbortController(),on=(el,k,cb,capture=false)=>el.addEventListener(k,cb,{capture,passive:false,signal:abort.signal});
 const local=localSculpt(view,api,box,svg,space,t);
 let mode='',index=-1,point=-1,handles,drag,cursor,signature='',prevWarn;
 const form=()=>api.state().s?.surface?.[index];
 const available=()=>!api.state().busy&&api.state().ready;
 function draw(){
  if(mode!=='position')return;
  const f=drag?.next||form();
  if(!f||f.brush!=='form'||f.hidden||point>=f.path.length)return;
  handles=positionHandles(view,space,svg,f,point,drag);
 }
 function panel(force=false){
  const {s,base,ready}=api.state();
  const list=availableForms(s);
  const enabled=!!s&&api.tools();
  tools.hidden=!enabled;
  if(mode&&(!enabled||mode==='position'&&!list.length))return exit(false);
  for(const btn of tools.querySelectorAll('button')){
   btn.setAttribute('aria-pressed',String(btn.dataset.detailTool===mode));
   btn.disabled=!ready||btn.dataset.detailTool==='position'&&!list.length;
  }
  if(!mode)return;
  if(mode==='position'&&!list.some(q=>q.i===index)){index=list.at(-1).i;point=-1;}
  if(mode==='position'&&point>=form().path.length)point=-1;
  const key=mode==='position'?JSON.stringify([mode,index,point,t.editAxis,t.alignClay,list.map(o=>o.i),form()]):[mode,t.fineRadius,t.fineEdge,t.warnMm,t.brushMirror,t.showLocalMesh,base?.triangles.length].join('|');
  if(force||key!==signature){
   signature=key;
   const y=box.parentElement.scrollTop;
   box.innerHTML=mode==='position'?positionPanel(s,t,index,point):local.panel(mode);
   box.parentElement.scrollTop=y;
  }
  if(mode==='position')draw();else local.sync(mode);
 }
 function choose(i,j=-1){
  index=i;point=j;t.layer='surface'+index;panel(true);
 }
 function rollback(){
  if(!drag)return;
  const id=drag.id;drag=null;controls.enabled=true;
  if(svg.hasPointerCapture(id))svg.releasePointerCapture(id);
  cursor?.hide();draw();
 }
 function exit(refresh=true){
  if(!mode)return;
  rollback();mode='';signature='';t.arranging=false;local.off();
  if(prevWarn!=null){t.warnThin=prevWarn;prevWarn=undefined;}
  svg.replaceChildren();svg.setAttribute('hidden','');box.hidden=true;box.replaceChildren();
  delete dialog.dataset.adjust;
  for(const btn of tools.querySelectorAll('button'))btn.setAttribute('aria-pressed','false');
  if(refresh)api.refresh();
 }
 function start(k){
  if(!available())return;
  const again=mode===k;
  exit(false);if(again)return api.refresh();
  api.begin();t.arranging=true;
  mode=k;box.hidden=false;dialog.dataset.adjust=k;svg.removeAttribute('hidden');
  if(k==='thicken'){prevWarn=t.warnThin;t.warnThin=true;}
  if(k==='position'){
   index=Number(t.layer?.match(/^surface(\d+)$/)?.[1]??-1);point=-1;
  }
  panel(true);box.parentElement.scrollTop=0;
  api.refresh();api.note(mode==='position'?label:mode==='thicken'?'赤い面を押して補強します。白い部分や裏側を確認してから完了してください。':'細かくする部分をクリック、またはなぞってください。');
 }
 function replace(next){
  checkForm(next);
  delete next.pins;delete next.reproject;next.follow=false;
  if(JSON.stringify(next)===JSON.stringify(form()))return panel();
  api.edit(index,next);
 }
 function insert(i){
  const f=form();
  i=Math.min(f.path.length-2,i<0?Math.floor((f.path.length-2)/2):i);
  const next=withMidpoint(f,i);point=i+1;replace(next);
 }
 function valueChange(el){
  const k=el.dataset.arr;
  if(!k||!available())return;
  const number=Number(el.value);
  if(el.type==='number'&&(!el.validity.valid||!el.value.trim()||!Number.isFinite(number))){
   api.note('入力できる範囲は '+el.min+' ～ '+el.max+' です。',true);return panel(true);
  }
  if(mode!=='position')return local.change(k,el,mode);
  if(k==='index')return choose(number);
  if(k==='point')return choose(index,number);
  if(k==='axis'){t.editAxis=number;return;}
  if(k==='snap'){t.alignClay=el.checked;return;}
  const f=form(),q=structuredClone(f);
  if(k.startsWith('xyz')){
   const i=Number(k.slice(3)),p=point<0?centerOf(f):f.path[point],delta=[0,0,0];delta[i]=number-p[i];
   return replace(transformForm(f,{delta,node:point}));
  }
  if(k==='width')return replace(transformForm(f,{width:number,node:point}));
  if(k==='sink')return replace(transformForm(f,{delta:sinkBy(f,number)}));
  if(k==='turn')return replace(transformForm(f,{axis:axisVector(f,space,t.editAxis),angle:number*Math.PI/180}));
  if(k==='size')return replace(transformForm(f,{scale:number/100}));
  if(k==='diameter'){if(q.corner!=null)q.corner*=number/(2*q.radius);q.radius=number/2;}
  else if(k==='span')q.radiusY=number/2;
  else if(k==='depth'||k==='corner')q[k]=number;
  else if(k==='useInk'){if(el.checked)q.ink=t.formInk;else delete q.ink;}
  else if(k==='ink'){q.ink=t.formInk=el.value;}
  else if(k==='mirror')q.mirror=el.checked;
  else return;
  replace(q);
 }
 function protect(fn){
  try{fn();}catch(error){rollback();api.note(error.message,true);panel(true);}
 }
 on(box,'change',e=>{e.stopPropagation();protect(()=>valueChange(e.target));});
 on(box,'input',e=>{e.stopPropagation();if(e.target.type==='range')local.output(e.target);});
 on(box,'click',e=>{
  e.stopPropagation();const k=e.target.closest('button')?.dataset.place;
  if(k==='done')exit();
  if(k==='insert'&&available())protect(()=>insert(point));
 });
 on(tools,'click',e=>{
  e.stopPropagation();const k=e.target.closest('button')?.dataset.detailTool;
  if(k&&available()&&!api.blocked())protect(()=>start(k));
 });
 on(canvas.parentElement,'pointerdown',e=>{
  if(!mode||e.target!==canvas||e.button!==0||!e.isPrimary)return;
  if(!available()){stop(e);return;}
  const p=space.event(e),hit=view.hit(p);
  if(!hit)return;
  stop(e);
  protect(()=>{
   if(mode!=='position')return local.begin(e,mode,p,hit);
   const i=nearestForm(api.state().s,hit,p,space);
   if(i===undefined)return api.note('選びたい粘土の表面を押すか、右の一覧から選んでください。');
   choose(i);
  });
 },true);
 on(svg,'pointerdown',e=>{
  const k=e.target.dataset.grab;
  if(!k||e.button!==0||!available()||drag||mode!=='position')return;
  stop(e);
  protect(()=>{
   if(k.startsWith('insert'))return insert(+k.slice(6));
   if(k.startsWith('point'))choose(index,+k.slice(5));
   const p=space.event(e);
   drag={id:e.pointerId,k,start:p,f:form(),map:handles};
   svg.setPointerCapture(e.pointerId);controls.enabled=false;
  });
 });
 function move(e){
  const d=drag;
  if(!d||d.id!==e.pointerId)return;
  stop(e);
  const p=space.event(e),{k,start,f,map}=d,[x,y]=minus(p,start),n=point;
  if(Math.hypot(x,y)<1&&!d.next)return;
  let opts;
  if(k==='rotate'){
   const ang=p=>Math.atan2(map.p[1]-p[1],p[0]-map.p[0]);
   let a=ang(p)-ang(start);a=Math.atan2(Math.sin(a),Math.cos(a));
   if(e.shiftKey)a=Math.round(a*12/Math.PI)*Math.PI/12;
   opts={angle:a,axis:axisVector(f,space,t.editAxis)};
   d.value=round(a*180/Math.PI)+'°';
  }else if(k==='scale'){
   const scale=Math.min(5,Math.max(.05,length(p,map.p)/Math.max(1,length(start,map.p))));
   opts={scale};d.value=round(scale*100)+' %';
  }else if(k==='sink'){
   const dist=-(x*map.direction[0]+y*map.direction[1])/space.scale();
   opts={delta:sinkBy(f,dist)};d.value='食い込み '+round(dist)+' mm';
  }else if(k==='width'){
   const width=Math.max(.25,Math.min(1000,lineWidths(f)[n]+map.widthDirection*2*x/space.scale()));
   opts={node:n,width};d.value='太さ '+round(width)+' mm';
  }else{
   const node=k.startsWith('point')?n:-1;
   const c=node>=0?f.path[node].slice(0,3):centerOf(f);
   const at=vec(c).add(vec(space.delta(x,y))).toArray();
   const aim=snapClay(api.state().s,at,t.alignClay&&!e.altKey?Math.min(3,8/space.scale()):0,index);
   const delta=minus(aim.point,c);
   opts={delta,node};d.value=round(Math.hypot(...delta))+' mm';
   d.align={...aim,p:space.screen(aim.point),other:aim.anchor&&space.screen(aim.anchor)};
  }
  try{
   d.next=transformForm(f,opts);d.error=null;
   if(!['pillow','line'].includes(f.form)){
    cursor??=formCursor(view);
    cursor.show(api.state().s,d.next,canvas.clientWidth/space.scale()*2);
   }
   draw();
  }catch(error){d.error=error;api.note(error.message,true);}
 }
 on(svg,'pointermove',move);
 on(svg,'pointerup',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  protect(()=>{
   move(e);const d=drag;rollback();
   if(d.error)throw d.error;
   if(d.next)replace(d.next);
  });
 });
 for(const key of ['pointercancel','lostpointercapture'])on(svg,key,rollback);
 return {panel,draw,exit,active:()=>mode,dragging:()=>!!drag||local.dragging(),
  escape(){
   if(!mode)return false;
   if(drag)rollback();else if(local.dragging())local.cancel();else exit();
   return true;
  },
  dispose(){exit(false);abort.abort();svg.remove();cursor?.dispose();local.dispose();}
 };
}
