import * as THREE from 'three';
import {rebuild} from './geometry.js';
import {layoutSourceFeatures} from './rib-layout-inheritance.js';

// Sample the original part at the requested height, not the already fused rib.
export function ribSurfaceSampler(history,input){
 const bodies=rebuild(input.type==='reinforcementRibLayout'?layoutSourceFeatures(history,input.sourceRibs):history);
 return {
  bounds(target){const mesh=bodies.get(target);if(!mesh)throw Error('元の部品がありません。');mesh.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(mesh);return [b.min.toArray(),b.max.toArray()];},
  at(target,direction,side,tangent,height,thickness){
   const mesh=bodies.get(target);if(!mesh)throw Error('元の部品がありません。');mesh.updateMatrixWorld(true);
   const box=new THREE.Box3().setFromObject(mesh),anchor=[(box.min.x+box.max.x)/2,(box.min.y+box.max.y)/2,box.min.z],a=(direction+side*90)*Math.PI/180,n=new THREE.Vector3(Math.cos(a),Math.sin(a),0),t=new THREE.Vector3(-n.y,n.x,0),point=new THREE.Vector3(...anchor).addScaledVector(t,tangent);point.z+=height+thickness/2;
   const reach=box.getSize(new THREE.Vector3()).length()+20,ray=new THREE.Raycaster(point.clone().addScaledVector(n,reach),n.clone().negate(),0,reach*2),hit=ray.intersectObject(mesh,false)[0];
   if(!hit)throw Error('この高さには接続できる面がありません。');
   const normal=hit.face.normal.clone().applyMatrix3(new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld)).normalize();
   if(normal.dot(n)<.5)throw Error('この位置の面はリブに向いていません。');
   return {point:hit.point.toArray(),normal:normal.toArray()};
  },
  dispose(){for(const mesh of bodies.values()){mesh.geometry.dispose();for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material])m?.dispose();}}
 };
}
