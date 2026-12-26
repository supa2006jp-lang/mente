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
export function prioritizeDetails(queue,first,camera,selected){
 if(first+1>=queue.length)return;
 const cost=priorityAt(camera,selected);
 const rest=queue.slice(first);
 for(const job of rest)job.priority=cost(job.mesh);
 rest.sort((a,b)=>a.priority-b.priority);
 for(let i=0;i<rest.length;i++)queue[first+i]=rest[i];
}
export function detailOrder(camera,selected){
 return [...camera.position.toArray(),...camera.quaternion.toArray(),...camera.projectionMatrix.elements,...selected].join('|');
}
