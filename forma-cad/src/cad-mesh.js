// Replicad's renderer extractor converts native doubles to Float32 before
// returning them. Read just the positions from those cached triangulations;
// the extractor already supplies the render normals and triangle topology.
import * as R from 'replicad';
import {measurePhase} from './phase-timings.js';
import {cadSubshapes} from './cad-topology.js';
export function cadMesh(shape,options){
 return withCadMesh(shape,options,mesh=>mesh);
}
// Face wrappers belong to this synchronous extraction, including when the
// inspection rejects the mesh or throws. Never retain them on a result.
export function withCadMesh(shape,options={tolerance:.08,angularTolerance:.15},inspect){
 let faces;
 try{
  const mesh=measurePhase('display',()=>{
   const data=shape.mesh(options);
   faces=cadSubshapes(shape,'face');
   return {...data,vertices:cadMeshPositions(faces,data.vertices)};
  });
  return inspect(mesh,faces);
 }finally{faces?.forEach(face=>face.delete());}
}

export function cadMeshPositions(faces,rounded){
 const vertices=[],oc=R.getOC();
 for(const face of faces){
  const location=new oc.TopLoc_Location();let triangulation,transform;
  try{
   triangulation=oc.BRep_Tool.Triangulation(face.wrapped,location,0);if(!triangulation||triangulation.isNull())continue;
   if(!location.IsIdentity())transform=location.Transformation();
   const count=triangulation.NbNodes();
   for(let i=1;i<=count;i++){
    const node=triangulation.Node(i);let point;
    try{
     point=transform?node.Transformed(transform):node;
     vertices.push(point.X(),point.Y(),point.Z());
    }finally{if(point&&point!==node)point.delete();node.delete();}
   }
  }finally{transform?.delete();triangulation?.delete();location.delete();}
 }
 if(vertices.length!==rounded.length||vertices.some((value,i)=>Math.fround(value)!==rounded[i]))throw Error('作図用の精密な座標を取得できませんでした');
 return vertices;
}
