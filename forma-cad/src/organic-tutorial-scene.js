import {Vector3} from 'three';
import {organicView} from './organic-view.js';
import {paintInput} from './organic-paint-input.js';
import {initialize} from './organic-studio.js';
import {organicProfile} from './organic-profile.js';
import {draftMesh} from './organic-lattice.js';
import {hitTarget,changeTarget} from './organic-target-controls.js';
import {practiceModel,courseBrush} from './organic-tutorial-plan.js';
import {previewSize} from './organic-beginner.js';
import {fitPreview} from './organic-size-lock.js';
import {preflight} from './organic-preflight.js';

// Preview computations always use an empty feature list. No document,
// undo history or normal draft store is exposed to the practice worker.
export function practiceEngine(kernel,profile){
 const cache=new Map(),id=crypto.randomUUID();
 const keyFor=s=>JSON.stringify(s);
 async function load(s,signal){
  signal.throwIfAborted();
  const key=keyFor(s);
  if(cache.has(key))return cache.get(key);
  const data=await kernel.run([],{...s,id,type:'organicPreview'},{foreground:true,signal,timeout:120000});
  signal.throwIfAborted();
  if(!previewSize(data.outputs))throw Error('練習用の立体を表示できません。もう一度試してください。');
  if(cache.size>=7)cache.delete(cache.keys().next().value);
  cache.set(key,data);
  return data;
 }
 async function model(c,cursor,values,signal){
  const preview=s=>load(s,signal);
  const s=await practiceModel(c,cursor,values,preview);
  return inspect(s,signal);
 }
 async function inspect(s,signal){
  const preview=p=>load(p,signal);
  const fit=await fitPreview(s,await preview(s),preview,()=>!signal.aborted);
  signal.throwIfAborted();
  if(fit.error>.05)throw Error('指定した高さを確認できません。もう一度試してください。');
  return {s:fit.s,mesh:fit.data.outputs[0],info:fit.data.info||{},dims:previewSize(fit.data.outputs)};
 }
 async function solid(s,signal){
  const data=await kernel.run([],{...s,id,type:'organic'},{foreground:true,signal,timeout:120000});
  signal.throwIfAborted();
  const dims=previewSize(data.outputs);
  if(data.outputs?.length!==1||!data.outputs[0]?.brep||!dims||Math.abs(dims[2]-80)>.05)
   throw Error('高さ80 mmの立体を確認できません。もう一度試してください。');
  return {s,mesh:data.outputs[0],dims,info:data.info||{}};
 }
 const diagnose=(m,signal,update)=>preflight(m.s,m.mesh,m.info,
  {checkNozzle:profile?.nozzleDiameter??.6,checkLayer:profile?.layerHeight??.24},()=>!signal.aborted,update);
 return {model,inspect,solid,diagnose,reset:()=>cache.clear()};
}

export function practiceScene(host,api){
 const view=organicView(host),{canvas,camera}=view,tool=initialize();
 const pins=host.querySelector('.ot-marks'),dots=[...pins.children];
 const views=host.closest('.ot-stage').querySelectorAll('[data-frame]');
 let orientation;
 canvas.setAttribute('aria-label','練習用の立体。ドラッグで回転、ホイールで拡大・縮小');
 const events=new AbortController();
 let data=null,task='',down=null,raf=0,targets=[];
 function setAngle(angle){
  cancelAnimationFrame(raf);
  raf=requestAnimationFrame(()=>{
   if(!data||task!=='angle')return;
   try{
    const copy=structuredClone(data.s);
    changeTarget(copy,null,'ears','ear-angle',angle);
    const temp=draftMesh(organicProfile(copy));
    if(temp){view.show([temp]);view.painted(copy);}
   }catch{/* Releasing the slider validates the final surface. */}
  });
 }
 function pixels(point){
  const p=new Vector3(...point.slice(0,3)).project(camera);
  return [(p.x+1)*canvas.clientWidth/2,(1-p.y)*canvas.clientHeight/2];
 }
 function markers(){
  const side=view.orientation();
  if(orientation!==side){
   orientation=side;
   for(const b of views)b.setAttribute('aria-pressed',String(b.dataset.frame===side));
  }
  dots.forEach((dot,i)=>{
   const at=targets[i]&&pixels(targets[i]);
   dot.hidden=!at||at[0]<4||at[1]<4||at[0]>canvas.clientWidth-4||at[1]>canvas.clientHeight-4;
   if(!dot.hidden){dot.style.left=at[0]+'px';dot.style.top=at[1]+'px';}
  });
 }
 view.after(markers);
 const on=(type,fn)=>canvas.addEventListener(type,fn,{capture:true,signal:events.signal});
 on('pointerdown',e=>{
  down=e.isPrimary&&e.button===0&&task==='ears'&&!api.busy()?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
 });
 on('pointermove',e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)down=null;});
 on('pointercancel',()=>{down=null;});
 on('pointerup',e=>{
  const start=down;down=null;
  if(api.busy()||!start||start.id!==e.pointerId||task!=='ears'||Math.hypot(e.clientX-start.x,e.clientY-start.y)>5)return;
  const r=canvas.getBoundingClientRect();
  const h=view.hit([e.clientX-r.left,e.clientY-r.top]);
  if(hitTarget(data.s,h,data.info?.inkMotion)==='ears')api.answer('ears');
  else api.note('耳の内側にある丸い印を押してみましょう。');
 });
 const belly=p=>p[1]<-5&&Math.hypot(p[0],p[2]-29.7)<14;
 function stroke(path){
  if(!path?.length||!belly(path[0])){
   api.note('こぐまを「正面」にして、おなかの丸い印から始めます。');return false;
  }
  if(!path.every(p=>Math.hypot(p[0],p[2]-29.7)<23)){
   api.note('おなかの中だけで、短くなぞってみましょう。');return false;
  }
  api.answer(task,path);return true;
 }
 const paint=paintInput(view,{
  state:()=>({s:data?.s,base:data?.mesh,motion:data?.info?.inkMotion,ready:!!data,busy:api.busy(),easy:true,tool}),
  note:api.note,commit:s=>stroke(s.path)
 });
 function example(){
  fit('front');
  const path=[-3,-1.5,0,1.5,3].map(x=>{
   const h=view.hit(pixels([x,-15,29.7]));
   if(!h||!belly(h.point))throw Error('視点を正面に戻してください。');
   return [...h.point,...h.normal].map(v=>Math.round(v*1e5)/1e5);
  });
  return path;
 }
 function select(id){
  paint.cancel();paint.hide();task=id;tool.brush=courseBrush(id);
  targets=data&&id==='ears'?data.s.blobs.slice(3,5):
    data&&tool.brush?[[0,-15,29.7]]:[];
  pins.toggleAttribute('data-stroke',!!tool.brush);
  canvas.style.cursor=tool.brush?'crosshair':task==='ears'?'pointer':'grab';
  markers();
 }
 function fit(orientation){
  if(!data?.mesh)return;
  view.frame(orientation);
  // Fit the visible silhouette, including the extra room taken by wings,
  // instead of leaving most of a short phone viewport empty.
  const p=new Vector3(),v=data.mesh.vertices;
  let radius=0;
  for(let i=0;i<v.length;i+=3){
   p.fromArray(v,i).project(camera);
   radius=Math.max(radius,Math.abs(p.x),Math.abs(p.y));
  }
  if(!data.info?.pedestal&&radius>0&&Number.isFinite(radius)){
   camera.zoom=Math.min(3,.8/radius);
   camera.updateProjectionMatrix();view.controls.dispatchEvent({type:'change'});
  }
 }
 function show(next,orientation){
  cancelAnimationFrame(raf);data=next;
  targets=next?.marks||[];
  if(!data?.mesh){view.show([]);return;}
  view.show([data.mesh,...data.extra||[]],false,null,data.info?.pedestal);if(orientation)fit(orientation);
  if(!data.s.monochrome)view.painted(data.s,data.info?.inkMotion);
  if(data.balance)view.review(data.mesh,'balance',{});
 }
 function dispose(){
  events.abort();cancelAnimationFrame(raf);paint.dispose();view.dispose();
 }
 return {show,setAngle,select,frame:fit,example,dragging:paint.dragging,dispose};
}
