import * as THREE from 'three';
import * as R from 'replicad';
import {cadSubshapes} from './cad-topology.js';
import {solidMeshComplete} from './solid-mesh.js';
import {verifiedCadMesh} from './verified-cad-mesh.js';
import {bodyProjectionSource} from './body-cache.js';
import {serializeWithoutMesh} from './cad-serialization.js';

// Native meshing clears the transient Checked flag on each face.
// A rigid display copy skips that pass. Clear it on the same private
// serialization copy used for removing triangulations, never on a live face.
// This does not mark a shape valid or change its surfaces or topology.
export function compactPlacementBrep(brep){
 const copy=R.deserializeShape(brep).asShape3D();
 try{
  const faces=cadSubshapes(copy,'face');
  try{for(const f of faces)f.wrapped.Checked(false);}
  finally{faces.forEach(f=>f.delete());}
  return serializeWithoutMesh(copy);
 }finally{copy.delete();}
}

const v=xyz=>new THREE.Vector3(...xyz);
const translation=p=>new THREE.Matrix4().makeTranslation(...p);
export function rigidRotation(angle,origin,axis){
 return translation(origin).multiply(new THREE.Matrix4().makeRotationAxis(v(axis).normalize(),angle*Math.PI/180))
  .multiply(translation(origin.map(x=>-x)));
}
export function rigidReflection(n,origin){
 const normal=v(n).normalize(),{x,y,z}=normal,d=2*normal.dot(v(origin));
 return new THREE.Matrix4().set(
  1-2*x*x,-2*x*y,-2*x*z,d*x,
  -2*y*x,1-2*y*y,-2*y*z,d*y,
  -2*z*x,-2*z*y,1-2*z*z,d*z,0,0,0,1);
}
export function rigidMove(p,axis,normal){
 const m=new THREE.Matrix4();
 if(p.rotation){
  for(const [i,a] of [[1,0,0],[0,1,0],[0,0,1]].entries())
   if(p.rotation[i])m.premultiply(rigidRotation(p.rotation[i],p.pivot||[0,0,0],a));
 }else if(p.angle)m.premultiply(rigidRotation(p.angle,[0,0,0],axis));
 if(normal)m.premultiply(rigidReflection(normal.toArray(),p.pivot||[0,0,0]));
 return m.premultiply(translation([p.x,p.y,p.z]));
}

// A prototype belongs to a native kernel token, not a file's body ID, an
// operation label or user-supplied triangles. Only rigid transform sites
// inside the kernel can supply a placement. Never share mutable output data.
const templates=new Map();
const limit=((globalThis.navigator?.deviceMemory??4)>=8?32:16)*1024*1024;
let used=0;
export const placementStats={hits:0,builds:0,misses:0};
export function clearPlacementMeshes(){
 templates.clear();used=0;
 placementStats.hits=placementStats.builds=placementStats.misses=0;
}
export function capturePlacementMesh(shape,mesh){
 const {vertices,triangles,normals,faceGroups}=mesh;
 if(!faceGroups?.length||faceGroups.length>4096||!triangles.length||normals?.length!==vertices.length)return;
 const size=vertices.length*12+triangles.length*4+faceGroups.length*128;
 if(size>limit)return;
 const faces=cadSubshapes(shape,'face');
 try{
  // OpenCascade rigid copies keep face traversal order but get fresh IDs.
  // Reject merged, fragmented, duplicated or reordered face partitions.
  if(faces.length!==faceGroups.length||new Set(faceGroups.map(g=>g.faceId)).size!==faces.length)return;
  let cursor=0;
  const groups=[];
  for(const [i,f] of faces.entries()){
   const {start,count,faceId}=faceGroups[i];
   if(f.hashCode!==faceId||start!==cursor||!count||count%3)return;
   groups.push({start,count,type:f.geomType});cursor+=count;
  }
  if(cursor!==triangles.length)return;
  return {vertices:new Float64Array(vertices),triangles:new Uint32Array(triangles),
   normals:new Float32Array(normals),groups,size};
 }finally{faces.forEach(f=>f.delete());}
}
function admit(token,item){
 if(!item||!token||templates.has(token))return;
 while(used+item.size>limit||templates.size>=64){
  const first=templates.keys().next().value;
  used-=templates.get(first).size;templates.delete(first);
 }
 templates.set(token,item);used+=item.size;
}
export function rememberPlacementMesh(token,shape,mesh){
 if(!token||templates.has(token))return;
 try{admit(token,capturePlacementMesh(shape,mesh));}
 catch(error){if(error instanceof WebAssembly.RuntimeError)throw error;}
}
function templateFor(token,source){
 let item=templates.get(token);
 if(item){templates.delete(token);templates.set(token,item);return item;}
 // Existing files may have a coarse display or a paint-specific face order.
 // Rebuild from the exact BREP once. Never remesh or clean cached inputs.
 const brep=bodyProjectionSource(source)||source.serialize();
 const shape=R.deserializeShape(brep).asShape3D();
 try{
  R.getOC().BRepTools.Clean(shape.wrapped,false);
  item=capturePlacementMesh(shape,verifiedCadMesh(shape));
  admit(token,item);
  placementStats.builds++;
  return item;
 }finally{shape.delete();}
}
export function transformMeshArrays(item,matrix){
 const e=matrix.elements,a=item.vertices,n=item.normals,t=item.triangles;
 const vertices=new Array(a.length),normals=new Array(n.length),triangles=new Array(t.length);
 for(let i=0;i<a.length;i+=3){
  const x=a[i],y=a[i+1],z=a[i+2],u=n[i],v=n[i+1],w=n[i+2];
  for(let j=0;j<3;j++){
   vertices[i+j]=e[j]*x+e[4+j]*y+e[8+j]*z+e[12+j];
   normals[i+j]=Math.fround(e[j]*u+e[4+j]*v+e[8+j]*w);
  }
 }
 const flip=matrix.determinant()<0;
 for(let i=0;i<t.length;i+=3){
  triangles[i]=t[i];triangles[i+1]=t[flip?i+2:i+1];triangles[i+2]=t[flip?i+1:i+2];
 }
 return {vertices,normals,triangles};
}
export function placedCadMesh(token,source,destination,matrix){
 if(!token||!source||!matrix?.elements.every(Number.isFinite)||Math.abs(Math.abs(matrix.determinant())-1)>1e-9)return;
 try{return applyPlacementMesh(templateFor(token,source),destination,matrix);}
 catch(e){
  if(e instanceof WebAssembly.RuntimeError)throw e;
  placementStats.misses++;
  return;
 }
}
export function applyPlacementMesh(prior,destination,matrix,summary={}){
 if(!prior||!matrix?.elements.every(Number.isFinite)||Math.abs(Math.abs(matrix.determinant())-1)>1e-9)return;
 const faces=cadSubshapes(destination,'face');
 try{
  if(faces.length!==prior.groups.length||new Set(faces.map(f=>f.hashCode)).size!==faces.length)return;
  const faceGroups=[];
  for(const [i,{start,count,type}] of prior.groups.entries()){
   if(type!==faces[i].geomType)return;
   faceGroups.push({start,count,faceId:faces[i].hashCode});
  }
  const mesh={...transformMeshArrays(prior,matrix),faceGroups};
  if(!solidMeshComplete(destination,mesh,{faces,summary}))return;
  placementStats.hits++;
  return {...mesh,planarFaces:summary.planarFaces};
 }finally{faces.forEach(f=>f.delete());}
}
