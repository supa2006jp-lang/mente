import {linkedCandidateView} from './rib-linked-viewer.js';
import * as THREE from 'three';
const angles={iso:[1,-1,1],front:[0,-1,.001],top:[0,.001,1],side:[1,0,.001]};
// Register before app-level shortcuts so Escape closes only the topmost preview.
let closeActive=null,escapeHeld=false;
for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{if(!['Escape','Esc'].includes(e.key)||!closeActive&&!escapeHeld)return;e.preventDefault();e.stopImmediatePropagation();if(type==='keydown'){escapeHeld=true;closeActive?.();}else escapeHeld=false;},true);
export function candidateViewer(){
 let renderer=null,modal=null,linked=null;const cache=new Map();
 function sceneFor(c){const scene=new THREE.Scene();scene.background=new THREE.Color('#10212d');scene.add(new THREE.HemisphereLight(0xffffff,0x496276,2.6));const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(1,-2,3);scene.add(light);const root=new THREE.Group();scene.add(root);
  for(const [row,aid]of [...(c.result?.outputs||[]).map(r=>[r,false]),...(c.result?.analysis.ribPreviews||[]).map(r=>[r,true])]){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(row.vertices,3));g.setIndex(row.triangles);g.computeVertexNormals();root.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:aid?0xe2ad51:0x75adb9,roughness:.75,polygonOffset:aid,polygonOffsetFactor:-2,polygonOffsetUnits:-2})));}
  if(!root.children.length)throw Error('実形状の再検査が必要です。');const box=new THREE.Box3().setFromObject(root);return {scene,root,box,dispose(){root.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});}};
 }
 function radius(c){const s=sceneFor(c);try{return s.box.getSize(new THREE.Vector3()).length()/2;}finally{s.dispose();}}
 function image(c,angle='iso',size=320,sharedRadius=null){if(!c.result)throw Error('再検査すると3D画像を表示できます。');const key=c.id+':'+angle+':'+size+':'+sharedRadius;if(cache.has(key))return cache.get(key);
  renderer??=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(1);renderer.setSize(size,Math.round(size*.75),false);const s=sceneFor(c);try{const center=s.box.getCenter(new THREE.Vector3()),r=Math.max(1,sharedRadius??s.box.getSize(new THREE.Vector3()).length()/2),height=r*1.18,aspect=4/3,camera=new THREE.OrthographicCamera(-height*aspect,height*aspect,height,-height,.01,r*12);camera.up.set(0,0,1);camera.position.copy(center).add(new THREE.Vector3(...angles[angle]).normalize().multiplyScalar(r*5));camera.lookAt(center);renderer.render(s.scene,camera);const url=renderer.domElement.toDataURL('image/png');cache.set(key,url);if(cache.size>48)cache.delete(cache.keys().next().value);return url;}finally{s.dispose();}
 }
 function close(){linked?.close();linked=null;modal?.close();modal?.remove();modal=null;if(closeActive===close)closeActive=null;}
 function open(candidates,options={}){close();linked=linkedCandidateView(candidates.slice(0,2),close,options);modal=linked.dialog;closeActive=close;}

 return {image,open,close,clear(){close();cache.clear();},dispose(){close();cache.clear();renderer?.dispose();renderer?.forceContextLoss();renderer=null;}};
}
