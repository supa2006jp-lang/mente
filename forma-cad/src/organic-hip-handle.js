import {Vector3} from 'three';

export function hipHandle(host,view,feet,state,request){
 const b=document.createElement('button');b.type='button';b.dataset.hips='';b.hidden=true;b.textContent='↕ 腰';
 b.title='腰を上下にドラッグ。上下キーで0.1 mmずつ移動します';host.append(b);
 const {camera}=view;
 let grip;
 function draw(matrices){
  b.hidden=!state().lock;
  if(!matrices||b.hidden)return;
  const p=feet.center.clone();p.z-=state().lower;p.project(camera);
  b.style.left=(p.x+1)*50+'%';b.style.top=(1-p.y)*50+'%';
 }
 const move=n=>request(Math.round(Math.min(feet.max,Math.max(0,n))*10)/10);
 b.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown'].includes(e.key)||state().busy)return;
  e.stopPropagation();e.preventDefault();move(state().lower+(e.key==='ArrowDown'?.1:-.1));
 };
 b.onpointerdown=e=>{
  if(grip||e.button!==0||!e.isPrimary||state().busy)return;
  e.stopPropagation();e.preventDefault();b.setPointerCapture(e.pointerId);
  const scale=(camera.top-camera.bottom)/camera.zoom/Math.max(1,host.clientHeight);
  const z=new Vector3().setFromMatrixColumn(camera.matrixWorld,1).z;
  grip={id:e.pointerId,y:e.clientY,start:state().lower,rate:scale/Math.max(.35,z)};b.dataset.active='';
 };
 b.onpointermove=e=>{
  if(e.pointerId===grip?.id)move(grip.start+(e.clientY-grip.y)*grip.rate);
 };
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
  if(e.pointerId!==grip?.id)return;
  if(e.type==='pointerup')b.onpointermove(e);else move(grip.start);
  grip=null;delete b.dataset.active;
 };
 return {draw};
}
