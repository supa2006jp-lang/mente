import * as THREE from 'three';
import {parallelEdges,coplanarFaces} from './solid-selection-info.js';
import {cadPosition,retainCadCoordinates} from './cad-coordinates.js';

function buffers(g){
 const p=g.attributes.position,v=cadPosition(g);
 if(p.isInterleavedBufferAttribute||v.isInterleavedBufferAttribute)throw Error('interleaved');
 return {positions:p.array,native:p===v?null:v.array,indices:g.index?.array};
}
function geometry(record){
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(record.positions,3));
 if(record.native)retainCadCoordinates(g,record.native);
 if(record.indices)g.setIndex(new THREE.BufferAttribute(record.indices,1));
 g.userData=record.metadata;
 return g;
}
// No mesh/material or references to the document cross the worker boundary.
export function relatedSnapshot(ctx,kind){
 if(kind==='parallel'){
  const mesh=ctx.meshes.get(ctx.ids[0]),g=mesh.children[0].geometry,{a,b}=ctx.edges[0];
  mesh.updateMatrixWorld(true);
  const {arcEdges,circularEdges}=g.userData;
  return {kind,edge:{a,b},matrix:mesh.matrixWorld.toArray(),outline:{...buffers(g),metadata:{arcEdges,circularEdges}}};
 }
 const {frame,plane,offset}=ctx.face,objects=[];
 for(const id of ctx.available){
  const object=ctx.meshes.get(id);
  if(!object?.visible)continue;
  const g=object.geometry,{faceGroups,planarFaces,circularWalls}=g.userData;
  objects.push({id,...buffers(g),metadata:{faceGroups,planarFaces,circularWalls}});
 }
 return {kind,face:{frame,plane,offset,outer:true},objects};
}
export function analyzeRelated(job){
 if(job.kind==='parallel'){
  const g=geometry(job.outline);
  const mesh={children:[{geometry:g}],updateMatrixWorld(){},matrixWorld:new THREE.Matrix4().fromArray(job.matrix)};
  try{return parallelEdges(mesh,job.edge).map(({a,b,point})=>({a:a.toArray(),b:b.toArray(),point:point.toArray()}));}
  finally{g.dispose();}
 }
 const meshes=new Map(job.objects.map(o=>[o.id,{id:o.id,visible:true,geometry:geometry(o)}]));
 try{
  return coplanarFaces({face:job.face,meshes,available:meshes.keys()}).map(h=>({
   id:h.object.id,faceIndex:h.faceIndex,point:h.point.toArray(),normal:h.face.normal.toArray()
  }));
 }finally{for(const {geometry} of meshes.values())geometry.dispose();}
}
export function restoreRelated(ctx,kind,rows){
 const vec=values=>new THREE.Vector3().fromArray(values);
 return rows.map(row=>kind==='parallel'
  ?{mesh:ctx.meshes.get(ctx.ids[0]),a:vec(row.a),b:vec(row.b),point:vec(row.point)}
  :{object:ctx.meshes.get(row.id),faceIndex:row.faceIndex,point:vec(row.point),face:{normal:vec(row.normal)}});
}
