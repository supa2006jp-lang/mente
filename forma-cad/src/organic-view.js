import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

const colors=[0x398987,0xe3a05a,0x5483b3,0x9a82bb,0xc5785a,0x64985c];
export function organicView(host){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
 const canvas=renderer.domElement;
 host.prepend(canvas);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,1000);
 camera.up.set(0,0,1);
 const controls=new OrbitControls(camera,canvas);
 controls.zoomToCursor=true;
 const solids=new T.Group(),overlay=new T.Group();
 scene.add(solids,overlay,new T.HemisphereLight(0xffffff,0xb0bcc9,1.8));
 for(const [pos,power] of [[[4,-5,9],2.25],[[-5,2,1],1.1]]){
  const light=new T.DirectionalLight(0xfff8f1,power);light.position.set(...pos);scene.add(light);
 }
 let onRedraw;
 const draw=()=>{renderer.render(scene,camera);onRedraw?.();};
 controls.addEventListener('change',draw);
 let range=90,direction=[.78,-1.45,1.3],first=true;
 function resize(){
  const w=Math.max(host.clientWidth,1),h=Math.max(host.clientHeight,1),r=range/2;
  renderer.setSize(w,h,false);
  camera.top=r*Math.max(1,h/w);camera.bottom=-camera.top;
  camera.right=r*Math.max(1,w/h);camera.left=-camera.right;
  camera.updateProjectionMatrix();draw();
 }
 const observer=new ResizeObserver(resize);observer.observe(host);
 function frame(orient=null){
  const box=new T.Box3().setFromObject(solids);
  if(box.isEmpty())box.set(new T.Vector3(-32,-24,0),new T.Vector3(32,24,16));
  const mid=box.getCenter(new T.Vector3());
  range=Math.max(.1,box.getSize(new T.Vector3()).length())*(host.clientHeight<330?1.5:1.24);
  const dir=orient==='top'?[0,-.00001,1]:orient==='front'?[0,-1,0]:orient==='side'?[1,0,0]:direction;
  controls.target.copy(mid);
  camera.position.copy(mid).addScaledVector(new T.Vector3(...dir).normalize(),range*3);
  camera.zoom=1;camera.near=range/1000;camera.far=range*30;
  controls.update();resize();first=false;
 }
 function clear(group){
  for(const item of group.children){item.geometry.dispose();item.material.dispose();}
  group.clear();
 }
 function add(group,geo,color,opacity=1){
  const mat=new T.MeshStandardMaterial({color,roughness:.65,metalness:.06,transparent:opacity<1,opacity,side:T.DoubleSide});
  const mesh=new T.Mesh(geo,mat);group.add(mesh);return mesh;
 }
 function mark(point,r,color){
  const dot=add(overlay,new T.SphereGeometry(r,16,12),color);
  dot.material.depthTest=false;dot.renderOrder=5;dot.material.transparent=true;
  dot.position.fromArray(point);
 }
 function show(outputs,reset=false){
  clear(solids);clear(overlay);
  for(const [i,o] of outputs.entries()){
   const geometry=o.geometry?.clone()||new T.BufferGeometry();
   if(!o.geometry){
    geometry.setAttribute('position',new T.Float32BufferAttribute(o.vertices,3));
    geometry.setIndex(Array.from(o.triangles));
    geometry.computeVertexNormals();
   }
   add(solids,geometry,colors[i%colors.length]);
  }
  if(first||reset)frame();
  draw();
 }
 function probe(s,row){
  clear(overlay);
  if(row&&!row.miss){
   const k=s.square?Math.SQRT2/2:.5;
   const geo=new T.CylinderGeometry(row.diameter*k,(s.tipDiameter||row.diameter)*k,s.length,s.square?4:56,1,false,s.square?Math.PI/4:0);
   const rod=add(overlay,geo,0xe88030,.65);
   if(s.axis==='X'){rod.rotation.z=-Math.PI/2;rod.position.set(s.center,s.offset,row.height);}
   else rod.position.set(s.offset,s.center,row.height);
   for(const p of row.sides)if(p&&p.gap<.01)mark(p.point,range*.011,0xffb437);
  }
  draw();
 }
 function highlight(row){
  clear(overlay);
  for(const p of row?.points||[])if(Array.isArray(p))mark(p,range*.012,0xff5035);
  draw();
 }
 function dispose(){
  observer.disconnect();controls.dispose();clear(solids);clear(overlay);
  renderer.dispose();renderer.forceContextLoss();canvas.remove();
 }
 return {show,frame,probe,highlight,dispose,canvas,camera,controls,watch:fn=>{onRedraw=fn;}};
}
