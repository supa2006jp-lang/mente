import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {rebuild} from './geometry.js';
import {bodyAppearances,faceColorsByBody,applyBodyMeshPaint} from './body-appearance.js';
import {prepareBodyPaint} from './body-face-paint.js';
import {copyCadCoordinates} from './cad-coordinates.js';

function groupFor(bodies,features){
 const group=new T.Group(),styles=bodyAppearances(features),paint=faceColorsByBody(features);
 for(const [id,b]of bodies){let geometry=b.geometry.clone();copyCadCoordinates(b.geometry,geometry);const painted=prepareBodyPaint(geometry,paint.get(id));if(painted!==geometry)geometry.dispose();geometry=painted;
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({...applyBodyMeshPaint(geometry,styles.get(id)),side:T.DoubleSide}));b.updateMatrixWorld(true);mesh.applyMatrix4(b.matrixWorld);mesh.userData.bodyId=id;group.add(mesh);
 }return group;
}
function dispose(group){group?.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});group?.removeFromParent();}
function sceneFor(){const scene=new T.Scene();scene.background=new T.Color('#eaf1f5');scene.add(new T.HemisphereLight(0xffffff,0x4a6274,2.4));const light=new T.DirectionalLight(0xffffff,2);light.position.set(2,-4,6);scene.add(light);return scene;}
function positionCamera(camera,box,aspect,direction){const center=box.getCenter(new T.Vector3()),radius=Math.max(box.getSize(new T.Vector3()).length()/2,.5),angle=T.MathUtils.degToRad(camera.fov/2),distance=radius/Math.sin(Math.atan(Math.tan(angle)*Math.min(1,aspect)))*1.12;camera.position.copy(center).addScaledVector(direction.normalize(),distance);camera.near=Math.max(.00001,radius/10000);camera.far=Math.max(100,distance+radius*20);camera.aspect=aspect;camera.updateProjectionMatrix();camera.lookAt(center);return center;}
export function modelThumbnail(bodies,features,{width=320,height=220}={}){
 if(!bodies.size)return null;const scene=sceneFor(),group=groupFor(bodies,features),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 try{scene.add(group);const box=new T.Box3().setFromObject(group),camera=new T.PerspectiveCamera(38,width/height,.001,1e7);camera.up.set(0,0,1);positionCamera(camera,box,width/height,new T.Vector3(1,-1,1));renderer.setSize(width,height);renderer.render(scene,camera);return renderer.domElement.toDataURL('image/jpeg',.8);}finally{dispose(group);renderer.dispose();renderer.forceContextLoss();}
}
export function createModelPreview(host,{state,onChange=()=>{}}={}){
 const renderer=new T.WebGLRenderer({antialias:true}),scene=sceneFor(),camera=new T.PerspectiveCamera(38,1,.001,1e8);renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none';renderer.domElement.setAttribute('aria-label','モデルの3Dプレビュー');host.append(renderer.domElement);camera.up.set(0,0,1);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;let group=null,box=new T.Box3(),ready=false,disposed=false;
 const viewState=()=>({position:camera.position.toArray(),target:controls.target.toArray(),up:camera.up.toArray(),zoom:camera.zoom});
 function render(){if(disposed)return;renderer.render(scene,camera);const view=viewState();host.dataset.cameraState=JSON.stringify(view);onChange(view);}
 controls.addEventListener('change',render);
 function resize(){if(disposed||!host.clientWidth||!host.clientHeight)return;renderer.setSize(host.clientWidth,host.clientHeight,false);camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();render();}
 const observer=new ResizeObserver(resize);observer.observe(host);
 function fit(direction){if(!group)return;camera.zoom=1;const dir=direction?new T.Vector3(...direction):ready?camera.position.clone().sub(controls.target):new T.Vector3(1,-1,1);camera.up.set(...(Math.abs(dir.z)>.999*dir.length()?[0,1,0]:[0,0,1]));controls.target.copy(positionCamera(camera,box,Math.max(.1,host.clientWidth/Math.max(1,host.clientHeight)),dir));controls.update();render();}
 return {
  setFeatures(features){const bodies=rebuild(features);let next;try{next=groupFor(bodies,features);}finally{bodies.forEach(b=>b.geometry.dispose());}dispose(group);group=next;scene.add(group);box=new T.Box3().setFromObject(group);if(box.isEmpty()){render();return;}const old=ready?viewState():state;resize();if(old){camera.position.fromArray(old.position);camera.up.fromArray(old.up);camera.zoom=old.zoom;controls.target.fromArray(old.target);camera.far=Math.max(100,box.getSize(new T.Vector3()).length()*20+camera.position.length());camera.updateProjectionMatrix();controls.update();render();}else fit();ready=true;host.dataset.bodyCount=String(bodies.size);host.dataset.modelRevision=String(Number(host.dataset.modelRevision||0)+1);},
  fit,zoom(factor){camera.zoom=Math.max(.05,Math.min(30,camera.zoom*factor));camera.updateProjectionMatrix();render();return camera.zoom;},get state(){return viewState();},dispose(){if(disposed)return;disposed=true;observer.disconnect();controls.dispose();dispose(group);renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();}
 };
}
