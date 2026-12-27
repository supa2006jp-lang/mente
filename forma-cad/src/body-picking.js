import {Box3,Matrix4} from 'three';

// Reject only rays which cannot hit this solid. The exact BVH still decides
// the hit triangle, normal, depth order, sidedness and the active layer.
const bounds=new WeakMap();
export function mightHitBody(ray,mesh){
 const g=mesh.geometry,p=g?.attributes?.position;
 if(!p||!p.count||!mesh.isMesh||mesh.isInstancedMesh||mesh.isSkinnedMesh||g.morphAttributes?.position?.length||
    (mesh.userData.displayRaycast&&mesh.userData.displayMoved?.()!==false))return true;
 let entry=bounds.get(mesh);
 const version=p.version??p.data?.version;
 if(!entry||entry.position!==p||entry.version!==version||entry.array!==p.array||entry.count!==p.count){
  const local=new Box3().setFromBufferAttribute(p);
  if(local.isEmpty()||!Number.isFinite(local.min.lengthSq()+local.max.lengthSq()))return true;
  entry={local,position:p,array:p.array,version,count:p.count,world:new Box3(),matrix:new Matrix4()};
  bounds.set(mesh,entry);
 }
 if(entry.world.isEmpty()||!entry.matrix.equals(mesh.matrixWorld)){
  entry.matrix.copy(mesh.matrixWorld);
  entry.world.copy(entry.local).applyMatrix4(entry.matrix).expandByScalar(.00001);
 }
 return ray.intersectsBox(entry.world);
}

// Order is important for coincident surfaces. Moved display proxies must go
// through their own custom raycast, including in an exploded view.
export function pickBodies(raycaster,bodies){
 const candidates=[],small=(bodies.size??bodies.length)<8;
 for(const mesh of bodies.values()){
  if(mesh.visible&&(small||mightHitBody(raycaster.ray,mesh)))candidates.push(mesh);
 }
 return raycaster.intersectObjects(candidates,false);
}
