import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {drawingProjections,drawingSectionPlane} from './drawing-view-preferences.js';
import {cutAxes,cutOffset,dot2} from './drawing-cut-path.js';
import {dimensionLabel} from './drawing-dimensions.js';
import {drawingCurves} from './drawing-curves.js';
import {wrap,polar} from './drawing-vectors.js';

const dot=(p,q)=>p.reduce((sum,n,i)=>sum+n*q[i],0);
const mid=(p,q)=>p.map((x,i)=>(x+q[i])/2);

// Transform the displayed points back through the view basis. A true
// section has a known depth, including at a step. An orthographic point
// may identify several edges; prefer the foremost ray hit.
export function modelLocator(d,{sections=[],details=[],data},surface){
 if(d.view==='iso')return {paths:[[d.modelA,d.modelB]],markers:[d.modelA,d.modelB]};
 const name=details.find(v=>v.id===d.view)?.view??d.view;
 const section=sections.find(s=>s.id===name),view=section?drawingSectionPlane(section):drawingProjections[name];
 if(!view)return;
 const {horizontal:h,vertical:v}=view,n=view.direction??view.normal;
 const center=mid(...data.bounds),fallback=dot(n,center);
 const cast=p=>{
  const flat=h.map((x,i)=>x*p[0]+v[i]*p[1]);
  if(section){
   const parent=drawingProjections[section.view];
   const station=dot2([dot(flat,parent.horizontal),dot(flat,parent.vertical)],cutAxes(section).along);
   return (section.reverse?1:-1)*(section.coordinate+cutOffset(section,station));
  }
  return surface?.(flat,n)??fallback;
 };
 const xyz=(p,depth=cast(p))=>h.map((x,i)=>x*p[0]+v[i]*p[1]+n[i]*depth);
 if(d.center){
  const paths=[],markers=[];
  for(const center of d.centers??[d.center]){
   let start=0,delta=2*Math.PI;
   if(d.kind==='radius'){
    const arc=drawingCurves(data.views[name]?.visible??[]).arcs.find(a=>Math.abs(a.radius-d.radius)<.001&&Math.hypot(a.center[0]-center[0],a.center[1]-center[1])<.001);
    if(arc){
     const angle=p=>Math.atan2(p[1]-center[1],p[0]-center[0]);
     start=angle(arc.a);delta=arc.sweep?wrap(angle(arc.b)-start):-wrap(start-angle(arc.b));
    }
   }
   const at=u=>polar(center,d.radius,start+delta*u);
   const depth=Math.max(...[.12,.38,.61,.87].map(u=>cast(at(u))));
   const loop=Array.from({length:65},(_,i)=>xyz(at(i/64),depth));
   paths.push(loop);markers.push(loop[32]);
   if(d.kind==='radius')paths.push([xyz(center,depth),loop[32]]);
  }
  return {paths,markers};
 }
 const markers=[d.a,...(d.vertex?[d.vertex]:[]),d.b].map(p=>xyz(p));
 return {markers,paths:[markers]};
}

export function installDrawingModelLink(dialog,read){
 const frame=dialog.querySelector('.drawing-paper-frame');
 const box=document.createElement('div');
 box.id='drawing-model-link';box.hidden=true;
 box.innerHTML='<header><strong>3Dで位置を確認</strong><button type="button" title="最初の視点に戻す">全体</button><button type="button" aria-label="3D小窓を閉じる">×</button></header>'+
  '<canvas width="320" height="218" aria-label="寸法の位置を示す立体。ドラッグで回転、ホイールで拡大縮小"></canvas><small></small>';
 frame.append(box);
 const canvas=box.querySelector('canvas'),hint=box.querySelector('small');
 const trigger=dialog.querySelector('#drawing-link-model');
 let graphics=null,last,subject,projection;
 function display(){
  if(graphics&&!box.hidden)graphics.renderer.render(graphics.scene,graphics.camera);
 }
 function home(){
  if(!graphics)return;
  const {camera,center,span,orbit}=graphics;
  camera.up.set(0,0,1);camera.zoom=1;
  camera.position.copy(center).addScaledVector(new T.Vector3(1,-1.8,1).normalize(),span*3);
  orbit.target.copy(center);camera.updateProjectionMatrix();orbit.update();display();
 }
 function dispose(){
  if(!graphics)return;
  const {renderer,orbit,highlight,material}=graphics;
  highlight.children.forEach(o=>{o.geometry.dispose();o.material.dispose();});
  orbit.dispose();material.dispose();renderer.dispose();
  graphics=null;last=null;subject=null;projection=null;
 }
 function build(state){
  const {data,targets,frontFrame,getMesh}=state;
  const scene=new T.Scene(),center=new T.Vector3(...mid(...data.bounds));
  const span=Math.max(.01,new T.Vector3(...data.bounds[0]).distanceTo(new T.Vector3(...data.bounds[1])));
  const camera=new T.OrthographicCamera(-.76*span,.76*span,.52*span,-.52*span,span*.001,span*12);
  const matrix=new T.Matrix4();
  if(frontFrame)matrix.makeBasis(...[frontFrame.u,frontFrame.v,frontFrame.n].map(p=>new T.Vector3(...p))).transpose();
  const solid=new T.Group(),highlight=new T.Group();
  const material=new T.MeshStandardMaterial({color:0x8dbcc8,roughness:.64,metalness:.12,side:T.DoubleSide,
   transparent:true,opacity:.84,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
  for(const id of targets){
   const source=getMesh(id);if(!source?.geometry)continue;
   // Borrow only the geometry, never change visibility, paint or selection
   // on the main canvas. Its buffers are owned by the model editor.
   const obj=new T.Mesh(source.geometry,material);
   obj.matrixAutoUpdate=false;obj.matrix.multiplyMatrices(matrix,source.matrix);solid.add(obj);
  }
  if(!solid.children.length){material.dispose();throw Error('立体を表示してから三面図を開いてください。');}
  const light=new T.DirectionalLight(0xfff5de,2.1);light.position.set(3,-5,7);
  const rim=new T.DirectionalLight(0xd0ecff,1.6);rim.position.set(-2,5,2);
  scene.add(solid,highlight,new T.HemisphereLight(0xe8faff,0x8fb0c0,1.7),light,rim);
  scene.updateMatrixWorld(true);
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,canvas});
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
  renderer.setSize(320,218,false);renderer.setClearColor(0x102837);
  const orbit=new OrbitControls(camera,canvas);orbit.enablePan=true;orbit.minZoom=.35;orbit.maxZoom=80;
  orbit.addEventListener('change',display);
  graphics={scene,solid,highlight,material,camera,renderer,orbit,span,center};
  projection=data;home();
 }
 function show(d){
  if(box.hidden)return;
  const state=read();if(!state?.data)return;
  try{
   if(!graphics||projection!==state.data){dispose();build(state);}
   const {highlight,solid,span,center}=graphics;
   if(last===d&&subject===state.sections)return;
   last=d;subject=state.sections;
   for(const obj of [...highlight.children]){highlight.remove(obj);obj.geometry.dispose();obj.material.dispose();}
   if(!d||d.review){hint.textContent=d?'この寸法の参照先を確認してください。':'図面の寸法をクリック。小窓はドラッグで回転できます。';display();return;}
   const ray=new T.Raycaster();
   const mark=modelLocator(d,state,(p,n)=>{
    const direction=new T.Vector3(...n),origin=new T.Vector3(...p).addScaledVector(direction,center.dot(direction)+span*2);
    ray.set(origin,direction.clone().negate());
    const hit=ray.intersectObjects(solid.children,false)[0];
    return hit?.point.dot(direction);
   });
   if(!mark){hint.textContent='この向きの参照先を確認できません。';display();return;}
   const orange=()=>new T.MeshBasicMaterial({depthTest:false,depthWrite:false,transparent:true,color:0xff7826});
   const add=geometry=>{const mesh=new T.Mesh(geometry,orange());mesh.renderOrder=3;highlight.add(mesh);return mesh;};
   for(const path of mark.paths){
    const pts=path.map(p=>new T.Vector3(...p));
    const curve=new T.CurvePath();
    for(let i=1;i<pts.length;i++)if(pts[i-1].distanceTo(pts[i])>1e-7)curve.add(new T.LineCurve3(pts[i-1],pts[i]));
    if(curve.curves.length)add(new T.TubeGeometry(curve,Math.max(2,pts.length-1),span*.005,7,false));
   }
   for(const p of mark.markers)add(new T.SphereGeometry(span*.013,12,8)).position.set(...p);
   hint.textContent=dimensionLabel(d)+'　橙は測定位置の目安。ドラッグで回転。';
   display();
  }catch(error){hint.textContent='3D表示を準備できません。'+error.message;}
 }
 function close(){box.hidden=true;trigger.setAttribute('aria-pressed','false');dispose();}
 const [fit,exit]=box.querySelectorAll('button');
 fit.onclick=home;exit.onclick=close;
 trigger.onclick=()=>{
  if(!box.hidden){close();return;}
  box.hidden=false;trigger.setAttribute('aria-pressed','true');show(read().selected);
 };
 dialog.addEventListener('close',close);
 return {show,close};
}
