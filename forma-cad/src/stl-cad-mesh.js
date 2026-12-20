import * as R from 'replicad';
import {cadSubshapes} from './cad-topology.js';
import {cadMeshPositions} from './cad-mesh.js';

// Meshing many trimmed faces together keeps all their native workspaces alive.
// Use the original faces of the export-only copy, in exploration order. The
// per-face coordinates and both deflections are identical to the full pass.
const batchSize=4;
const analytic=new Set(['PLANE','CYLINDRE','CONE','SPHERE','TORUS']);

function appendFaces(oc,builder,faces,options,out){
 const group=new oc.TopoDS_Compound();
 let raw,rounded;
 try{
  builder.MakeCompound(group);
  for(const face of faces)builder.Add(group,face.wrapped);
  // STL writes facet normals from the final triangle, never display normals.
  raw=oc.ReplicadMeshExtractor.extract(group,options.tolerance,options.angularTolerance,true);
  const buffer=oc.wasmMemory.buffer;
  const indices=new Uint32Array(buffer,raw.getTrianglesPtr(),raw.getTrianglesSize());
  const groups=new Int32Array(buffer,raw.getFaceGroupsPtr(),raw.getFaceGroupsSize());
  const base=out.vertices.length/3,start=out.triangles.length;
  if(groups.length!==faces.length*3||indices.length%3)throw Error('Incomplete STL face batch');
  for(let i=0;i<groups.length;i+=3){
   out.faceGroups.push({start:start+groups[i],count:groups[i+1],faceId:groups[i+2]});
  }
  for(let i=0;i<indices.length;i++)out.triangles.push(base+indices[i]);
  // The native buffer can move while reading exact CAD nodes.
  rounded=new Float32Array(buffer,raw.getVerticesPtr(),raw.getVerticesSize()).slice();
 }finally{raw?.delete();group.delete();}
 const vertices=cadMeshPositions(faces,rounded);
 for(const value of vertices)out.vertices.push(value);
}

export function batchedStlMesh(shape,options){
 const oc=R.getOC(),faces=cadSubshapes(shape,'face');
 let builder;
 try{
  if(faces.length<128||faces.some(face=>!analytic.has(face.geomType)))return null;
  builder=new oc.TopoDS_Builder();
  const out={vertices:[],triangles:[],faceGroups:[]};
  for(let i=0;i<faces.length;i+=batchSize){
   appendFaces(oc,builder,faces.slice(i,i+batchSize),options,out);
  }
  if(out.faceGroups.some((g,i)=>g.faceId!==faces[i].hashCode))throw Error('Unexpected STL face order');
  return out;
 }finally{
  builder?.delete();
  for(const face of faces)face.delete();
 }
}
