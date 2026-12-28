import * as R from 'replicad';
import {withCadMesh} from './cad-mesh.js';
import {cadSubshapes} from './cad-topology.js';
import {solidMeshComplete} from './solid-mesh.js';

// Transfer the lid's placed BREP to its existing engine while the parent
// triangulates the body. OCCT hash codes are process-local: only transfer
// face ordinals in the BREP's traversal order, never foreign picking IDs.
export function meshCoilLid(brep){
 const shape=R.deserializeShape(brep).asShape3D();
 try{
  return withCadMesh(shape,{tolerance:.08,angularTolerance:.15},(mesh,faces)=>{
   const indexes=new Map(faces.map((f,i)=>[f.hashCode,i]));
   if(indexes.size!==faces.length||!mesh.triangles.length)return null;
   const faceGroups=mesh.faceGroups.map(({start,count,faceId})=>({start,count,ordinal:indexes.get(faceId)}));
   if(faceGroups.some(g=>g.ordinal===undefined))return null;
   const {vertices,normals,triangles}=mesh;
   return {vertices,normals,triangles,faceGroups,types:faces.map(f=>f.geomType)};
  },true);
 }finally{shape.delete();}
}

export function acceptCoilMesh(shape,remote){
 if(!remote)return null;
 const faces=cadSubshapes(shape,'face');
 try{
  const {vertices,triangles,normals,types,faceGroups}=remote;
  if(!vertices?.length||!triangles?.length||vertices.length%3||normals?.length!==vertices.length||
     !Array.isArray(types)||faces.length!==types.length||faces.some((f,i)=>f.geomType!==types[i])||
     !Array.isArray(faceGroups)||new Set(faces.map(f=>f.hashCode)).size!==faces.length)return null;
  if(!vertices.every(Number.isFinite)||!normals.every(Number.isFinite)||
     !triangles.every(v=>Number.isInteger(v)&&v>=0&&v<vertices.length/3))return null;
  const groups=[];let next=0;
  for(const {start,count,ordinal} of faceGroups){
   if(start!==next||!Number.isInteger(count)||count<=0||count%3||!Number.isInteger(ordinal)||!faces[ordinal])return null;
   groups.push({start,count,faceId:faces[ordinal].hashCode});next+=count;
  }
  if(next!==triangles.length)return null;
  const mesh={vertices,triangles,normals,faceGroups:groups};
  if(!solidMeshComplete(shape,mesh,{faces}))return null;
  return {...mesh,vertices:Array.from(vertices),triangles:Array.from(triangles),normals:Array.from(normals),
   planarFaces:faces.filter((_,i)=>types[i]==='PLANE').map(f=>f.hashCode)};
 }finally{faces.forEach(f=>f.delete());}
}
