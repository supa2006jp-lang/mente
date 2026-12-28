import * as R from 'replicad';
import {withCadMesh,cadMesh} from './cad-mesh.js';
import {cadSubshapes} from './cad-topology.js';
import {MODEL_PRECISION} from './model-precision.js';
import {indexMeshVertices,pairedMeshEdges} from './mesh-audit-buffers.js';
import {solidMeshComplete} from './solid-mesh.js';
import {transformMeshArrays} from './placement-mesh.js';

// Tessellate independent local solids as soon as each side is ready. Face
// hashes are engine-local, so transport only ordinals in native BREP order.
export function earlyCoilMesh(source,lid=false){
 try{
  const brep=typeof source==='string'?source:source.serialize();
  if(brep.length>4*1024*1024)return null;
  const mesh=meshCoilLid(brep,lid);
  return mesh&&mesh.vertices.length+mesh.triangles.length<750000?mesh:null;
 }catch(e){if(e instanceof WebAssembly.RuntimeError)throw e;return null;}
}
// A coarse chord can span the thin, flat land at the end of a groove.
const lidTolerances=[{tolerance:.015,angularTolerance:.15},{tolerance:.012,angularTolerance:.115},{tolerance:.008,angularTolerance:.10}];
const bodyTolerances=[{tolerance:.08,angularTolerance:.15},...lidTolerances];
function closedSurface({vertices,triangles}){
 const indices=new Uint32Array(triangles.length);
 const check=ids=>{
  if(!ids)return false;
  for(let i=0;i<triangles.length;i++)indices[i]=ids.map[triangles[i]];
  return pairedMeshEdges(indices);
 };
 if(check(indexMeshVertices(vertices,true)))return true;
 // The same point transformed on adjoining faces can land a few ulps
 // either side of zero (e.g. an inverted, filleted lid). Compare once
 // at native topology precision without changing ANY mesh coordinate.
 const scale=1/MODEL_PRECISION.topology;
 const keys=Float64Array.from(vertices,v=>Math.round(v*scale));
 return check(indexMeshVertices(keys));
}
// OCC can omit the narrow shelf at the end of a long entry groove.
// Always retry from a detached, clean BREP, never the same triangulation.
export function meshCoilLid(brep,lid=true){
 const coilTolerances=lid?lidTolerances:bodyTolerances;
 for(const [i,options] of coilTolerances.entries()){
  try{
   const mesh=localMesh(brep,options,i>0);
   if(mesh&&closedSurface(mesh))return mesh;
  }catch(error){if(error instanceof WebAssembly.RuntimeError)throw error;}
 }
 return null;
}
function localMesh(brep,options,clean){
 const shape=R.deserializeShape(brep).asShape3D();
 try{
  if(clean)R.getOC().BRepTools.Clean(shape.wrapped,true);
  return withCadMesh(shape,options,(mesh,faces)=>{
   const indexes=new Map(faces.map((f,i)=>[f.hashCode,i]));
   if(indexes.size!==faces.length||!mesh.triangles.length)return null;
   const faceGroups=mesh.faceGroups.map(({start,count,faceId})=>({start,count,ordinal:indexes.get(faceId)}));
   if(faceGroups.some(g=>g.ordinal===undefined||!g.count)||new Set(faceGroups.map(g=>g.ordinal)).size!==faces.length)return null;
   const {vertices,normals,triangles}=mesh;
   return {vertices,normals,triangles,faceGroups,types:faces.map(f=>f.geomType)};
  },true);
 }finally{shape.delete();}
}

export function checkedCoilMesh(shape,lid=false){
 const coilTolerances=lid?lidTolerances:bodyTolerances;
 try{
  const mesh=cadMesh(shape,coilTolerances[0]);
  if(solidMeshComplete(shape,mesh)&&closedSurface(mesh))return mesh;
 }catch(error){if(error instanceof WebAssembly.RuntimeError)throw error;}
 const brep=shape.serialize();
 for(const options of coilTolerances.slice(1)){
  try{
   const fine=acceptCoilMesh(shape,localMesh(brep,options,true));
   if(fine&&closedSurface(fine))return fine;
  }catch(error){if(error instanceof WebAssembly.RuntimeError)throw error;}
 }
 throw Error('コイル接合の表示用の面を作れませんでした。ピッチやすき間を調整してください');
}

// Keep an immutable local-space template even on the serial path and for
// filleted parts. Always transform from the original, never the last pose.
export function rememberCoilMesh(shape,mesh,matrix){
 if(!mesh||mesh.vertices.length+mesh.triangles.length>=750000)return null;
 const faces=cadSubshapes(shape,'face');
 try{
  const indexes=new Map(faces.map((f,i)=>[f.hashCode,i]));
  if(indexes.size!==faces.length)return null;
  const faceGroups=mesh.faceGroups.map(({start,count,faceId})=>({start,count,ordinal:indexes.get(faceId)}));
  if(faceGroups.some(g=>g.ordinal===undefined))return null;
  const local=transformMeshArrays(mesh,matrix.clone().invert());
  return {vertices:new Float64Array(local.vertices),normals:new Float32Array(local.normals),
   triangles:new Uint32Array(local.triangles),faceGroups,types:faces.map(f=>f.geomType)};
 }finally{faces.forEach(f=>f.delete());}
}
export function placeCoilMesh(shape,source,matrix){
 if(!source||!matrix?.elements.every(Number.isFinite)||Math.abs(matrix.determinant()-1)>1e-9)return null;
 try{return acceptCoilMesh(shape,{...source,...transformMeshArrays(source,matrix)});}
 catch(e){if(e instanceof WebAssembly.RuntimeError)throw e;return null;}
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
