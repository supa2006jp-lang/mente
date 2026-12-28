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
export function withCadMesh(shape,options={tolerance:.08,angularTolerance:.15},inspect,packed=false){
 let faces;
 try{
  const mesh=measurePhase('display',()=>{
   const data=packed?displayArrays(shape,options):shape.mesh(options);
   faces=cadSubshapes(shape,'face');
   return {...data,vertices:cadMeshPositions(faces,data.vertices,packed)};
  });
  return inspect(mesh,faces);
 }finally{faces?.forEach(face=>face.delete());}
}

// For verification the consumer already needs transferable arrays. Copy
// the same Replicad extractor outputs once, before releasing its WASM memory.
// Never keep live heap views across meshing, inspection or worker messages.
function displayArrays(shape,{tolerance=.001,angularTolerance=.1}){
 const oc=R.getOC();
 if(!oc.ReplicadMeshExtractor?.extract||!oc.wasmMemory)return shape.mesh({tolerance,angularTolerance});
 const raw=oc.ReplicadMeshExtractor.extract(shape.wrapped,tolerance,angularTolerance,false);
 try{
  const copy=(Type,ptr,n)=>new Type(oc.wasmMemory.buffer,ptr>>>0,n).slice();
  const vertices=copy(Float32Array,raw.getVerticesPtr(),raw.getVerticesSize());
  const triangles=copy(Uint32Array,raw.getTrianglesPtr(),raw.getTrianglesSize());
  const normals=copy(Float32Array,raw.getNormalsPtr(),raw.getNormalsSize());
  const groups=copy(Int32Array,raw.getFaceGroupsPtr(),raw.getFaceGroupsSize()),faceGroups=[];
  for(let i=0;i<groups.length;i+=3)faceGroups.push({start:groups[i],count:groups[i+1],faceId:groups[i+2]});
  return {vertices,triangles,normals,faceGroups};
 }finally{raw.delete();}
}

export function cadMeshPositions(faces,rounded,packed=false){
 const vertices=packed?new Float64Array(rounded.length):[],oc=R.getOC();
 let cursor=0;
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
     const x=point.X(),y=point.Y(),z=point.Z();
     if(Math.fround(x)!==rounded[cursor]||Math.fround(y)!==rounded[cursor+1]||Math.fround(z)!==rounded[cursor+2])
      throw Error('作図用の精密な座標を取得できませんでした');
     vertices[cursor++]=x;vertices[cursor++]=y;vertices[cursor++]=z;
    }finally{if(point&&point!==node)point.delete();node.delete();}
   }
  }finally{transform?.delete();triangulation?.delete();location.delete();}
 }
 if(cursor!==rounded.length)throw Error('作図用の精密な座標を取得できませんでした');
 return vertices;
}
