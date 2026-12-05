import * as THREE from 'three';
import {rebuild} from '../src/geometry.js';
import {bodyAppearances} from '../src/body-appearance.js';
import {colorChoiceRgb,isClearColor} from '../src/color-choice.js';
import {bodySizes,disposeBodies} from './dimensions.mjs';
export function modelImage(features,name='current-model',full=false,detailGroups=[]){
 const bodies=rebuild(features);if(!bodies.size)return null;let renderer;const materials=[];
 try{
  const scene=new THREE.Scene();scene.background=new THREE.Color('#edf1f4');scene.add(new THREE.HemisphereLight(0xffffff,0x526675,2.5));const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(2,-3,5);scene.add(light);const box=new THREE.Box3(),appearance=bodyAppearances(features);
  const meshes=new Map();
  for(const [id,b]of bodies){const color=appearance.get(id)?.color||'#8998a5',clear=isClearColor(color),material=new THREE.MeshStandardMaterial({color:colorChoiceRgb(color),transparent:clear,opacity:clear?.35:1,depthWrite:!clear,roughness:.7,side:THREE.DoubleSide});materials.push(material);const mesh=new THREE.Mesh(b.geometry,material);meshes.set(id,mesh);scene.add(mesh);b.geometry.computeBoundingBox();box.union(b.geometry.boundingBox);}
  const size=box.getSize(new THREE.Vector3());
  const views=full?[[1,-1,1],[-1,1,.65],[0,0,1],[0,-1,0],[0,1,0],[-1,0,0]]:[[1,-1,1],[0,-1,0],[0,0,1]];
  const labels=full?['Isometric A','Isometric B','Top +Z','Side -Y','Side +Y','End -X']:['Isometric','Front','Top'];
  const globalViews=views.length,details=full?detailGroups.slice(0,3):[];
  for(const d of details){views.push([1,-1,.8]);labels.push('Detail / '+d.name);}
  const rows=Math.ceil(views.length/3),w=full?500:400,h=full?330:400;
  renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(w*3,h*rows);renderer.setScissorTest(true);
  const canvas=document.createElement('canvas');canvas.width=w*3;canvas.height=(h+26)*rows+25;const ctx=canvas.getContext('2d');
  ctx.fillStyle='#edf1f4';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#243747';ctx.font='16px sans-serif';
  for(const [i,dir]of views.entries()){
   const focus=details[i-globalViews];let target=box;
   if(focus){
    target=new THREE.Box3();const ids=new Set(focus.bodyIds);
    for(const [id,mesh]of meshes){mesh.visible=ids.has(id);if(mesh.visible)target.union(mesh.geometry.boundingBox);}
    if(target.isEmpty())continue;
   }
   const center=target.getCenter(new THREE.Vector3()),viewSize=target.getSize(new THREE.Vector3()),radius=Math.max(viewSize.length()/2,1);
   const n=new THREE.Vector3(...dir).normalize(),up=new THREE.Vector3(...(dir[2]===1&&!dir[0]&&!dir[1]?[0,1,0]:[0,0,1]));
   const right=new THREE.Vector3().crossVectors(n,up).normalize(),vertical=new THREE.Vector3().crossVectors(right,n).normalize();
   const extent=v=>Math.abs(v.x)*viewSize.x+Math.abs(v.y)*viewSize.y+Math.abs(v.z)*viewSize.z;
   const span=1.09*Math.max(extent(vertical),extent(right)*h/w,1),camera=new THREE.OrthographicCamera(-span*w/h/2,span*w/h/2,span/2,-span/2,.001,radius*12);
   camera.up.copy(up);camera.position.copy(center).addScaledVector(n,radius*4);camera.lookAt(center);
   const col=i%3,row=Math.floor(i/3),y=(rows-row-1)*h;
   renderer.setViewport(col*w,y,w,h);renderer.setScissor(col*w,y,w,h);renderer.render(scene,camera);
   ctx.drawImage(renderer.domElement,col*w,row*h,w,h,col*w,row*(h+26)+24,w,h);
   ctx.fillText(labels[i],col*w+9,row*(h+26)+18);
  }
  ctx.fillText('Overall XYZ: '+size.toArray().map(n=>Number(n.toFixed(3))).join(' x ')+' mm',10,canvas.height-7);
  const measurements=bodySizes(bodies,features).map(row=>{const bounds=bodies.get(row.id).geometry.boundingBox;return {...row,bounds:[bounds.min.toArray(),bounds.max.toArray()]};});
  return {name,dataUrl:canvas.toDataURL('image/jpeg',.85),bodies:measurements};
 }finally{disposeBodies(bodies);materials.forEach(m=>m.dispose());renderer?.dispose();renderer?.forceContextLoss();}
}
