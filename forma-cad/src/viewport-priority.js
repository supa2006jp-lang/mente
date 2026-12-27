import * as THREE from 'three';

// Reorder only optional detail work. The model tree, body IDs and hit order
// stay in the original feature order, including for equal projected distances.
export function priorityAt(camera,selected=[]){
 camera.updateMatrixWorld(true);
 const ids=new Set(selected),position=new THREE.Vector3();
 return mesh=>{
  if(!mesh.visible)return 100;
  if(ids.has(mesh.userData.bodyId))return -1;
  mesh.updateWorldMatrix(true,false);
  const g=mesh.geometry;
  if(!g.boundingBox)g.computeBoundingBox();
  g.boundingBox.getCenter(position).applyMatrix4(mesh.matrixWorld).project(camera);
  if(![position.x,position.y,position.z].every(Number.isFinite))return 90;
  const d=Math.hypot(position.x,position.y);
  const inView=Math.abs(position.x)<=1&&Math.abs(position.y)<=1&&Math.abs(position.z)<=1;
  const depth=THREE.MathUtils.clamp((position.z+1)/2,0,1);
  return (inView?0:5)+Math.min(8,d)+.4*depth;
 };
}
// This is a scheduling hint, not a hit test. The real picker still sees
// every body. Reuse bounds computed by fit/priority; do not raycast all
// triangles or trigger a full mesh scan for an unrelated click.
export function pointedDetail(event,canvas,camera,meshes){
 const row=event.target?.closest?.('#bodies [data-body-id]');
 if(row)return row.dataset.bodyId;
 if(event.target!==canvas||event.button!==0||event.shiftKey)return;
 const box=canvas.getBoundingClientRect();
 if(!box.width||!box.height)return;
 const pointer=new THREE.Vector2(2*(event.clientX-box.left)/box.width-1,1-2*(event.clientY-box.top)/box.height);
 const ray=new THREE.Raycaster();
 camera.updateMatrixWorld(true);
 ray.setFromCamera(pointer,camera);
 let distance=Infinity,nearest;
 const bounds=new THREE.Box3(),point=new THREE.Vector3();
 for(const [id,mesh] of meshes){
  if(!mesh.visible||!mesh.geometry?.boundingBox)continue;
  mesh.updateWorldMatrix(true,false);
  bounds.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
  if(!ray.ray.intersectBox(bounds,point))continue;
  const d=point.distanceToSquared(ray.ray.origin);
  if(d<distance){nearest=id;distance=d;}
 }
 return nearest;
}
export function prioritizeDetails(queue,first,camera,selected){
 if(first+1>=queue.length)return;
 const cost=priorityAt(camera,selected);
 const rest=queue.slice(first);
 for(const job of rest)job.priority=cost(job.mesh);
 rest.sort((a,b)=>a.priority-b.priority);
 for(let i=0;i<rest.length;i++)queue[first+i]=rest[i];
}
// Test the entire world box: a large face can fill the screen even when its
// centre lies outside. Visibility changes only the order of verification.
export function displayView(camera,meshes,selected=[],hiddenBodies=new Set()){
 camera.updateMatrixWorld(true);
 const matrix=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 const frustum=new THREE.Frustum().setFromProjectionMatrix(matrix);
 const bounds=new THREE.Box3(),outside=[],hidden=[];
 for(const [id,mesh] of meshes){
  if(hiddenBodies.has(id)||!mesh.visible){hidden.push(id);continue;}
  const g=mesh.geometry;
  if(!g?.boundingBox)continue;
  mesh.updateWorldMatrix(true,false);
  bounds.copy(g.boundingBox).applyMatrix4(mesh.matrixWorld);
  if(!bounds.isEmpty()&&!frustum.intersectsBox(bounds))outside.push(id);
 }
 return {selected:[...selected],outside,hidden};
}

export function watchDisplayView(controls,read,send,events=globalThis){
 const initial=read();
 let signature=JSON.stringify(initial),timer;
 function update(){
  timer=null;
  const view=read(),key=JSON.stringify(view);
  if(key!==signature){signature=key;send(view);}
 }
 function change(){timer??=setTimeout(update,90);}
 controls.addEventListener('change',change);
 for(const type of ['click','change','keyup'])events.addEventListener(type,change,true);
 return {initial,close(){
  controls.removeEventListener('change',change);
  for(const type of ['click','change','keyup'])events.removeEventListener(type,change,true);
  clearTimeout(timer);
 }};
}

export function detailOrder(camera,selected){
 return [...camera.position.toArray(),...camera.quaternion.toArray(),...camera.projectionMatrix.elements,...selected].join('|');
}
