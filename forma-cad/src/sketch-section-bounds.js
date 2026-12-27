import * as THREE from 'three';
import {cadPosition} from './cad-coordinates.js';

// A conservative reject only. The exact section and coplanar triangle
// tests are still performed on the native coordinates of every candidate.
const bounds=new WeakMap();
export function sketchSectionBounds(mesh){
 mesh.updateWorldMatrix(true,false);
 const position=cadPosition(mesh.geometry);
 if(!position?.count)return null;
 let prior=bounds.get(position);
 if(!prior||prior.version!==position.version||prior.array!==position.array){
  prior={version:position.version,array:position.array,box:new THREE.Box3().setFromBufferAttribute(position)};
  bounds.set(position,prior);
 }
 return prior.box.clone().applyMatrix4(mesh.matrixWorld);
}
export function touchesSketchPlane(box,n,offset){
 if(!box||box.isEmpty())return true;
 const {min:a,max:b}=box;
 const lo=n.x*(n.x>=0?a.x:b.x)+n.y*(n.y>=0?a.y:b.y)+n.z*(n.z>=0?a.z:b.z);
 const hi=n.x*(n.x>=0?b.x:a.x)+n.y*(n.y>=0?b.y:a.y)+n.z*(n.z>=0?b.z:a.z);
 // Include the overlap solver's 0.0001 mm band plus rounding after a
 // Float32 transformation, even for models far from the world origin.
 const slack=1e-4+3e-7*Math.max(1,Math.abs(a.x),Math.abs(a.y),Math.abs(a.z),Math.abs(b.x),Math.abs(b.y),Math.abs(b.z));
 return !(lo>offset+slack||hi<offset-slack);
}
