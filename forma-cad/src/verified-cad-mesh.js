import * as R from 'replicad';
import {measurePhase} from './phase-timings.js';
import {withCadMesh} from './cad-mesh.js';
import {solidMeshComplete} from './solid-mesh.js';
import {repairStraightPlanarMesh} from './planar-mesh-repair.js';

// Boolean results can retain incomplete triangulations on valid exact faces.
// Retry only the display mesh, on independent topology: shallow clones share
// input faces and must not be cleaned in place.
export function verifiedCadMesh(shape,options,{summary,sourceBrep,packed=false}={}){
 function extract(source,retry){
  return withCadMesh(source,options,(raw,faces)=>measurePhase('inspection',()=>{
   const info=summary??(retry?{}:undefined);
   let mesh=raw;
   if(!solidMeshComplete(source,mesh,{faces,summary:info})){
    if(!retry)return null;
    mesh=repairStraightPlanarMesh(source,raw);
    if(!solidMeshComplete(source,mesh,{faces,summary:info}))throw Error('押し出し後の面を正常に表示できませんでした。元のボディは変更していません');
   }
   return info&&!mesh.planarFaces?{...mesh,planarFaces:info.planarFaces}:mesh;
  }),packed);
 }
 const mesh=extract(shape,false);
 if(mesh)return mesh;
 // Only an unmodified, just-deserialized opening can supply its source.
 // Other callers still serialize their current edited topology for a retry.
 const fresh=measurePhase('geometry',()=>R.deserializeShape(sourceBrep??shape.serialize()).asShape3D());
 try{
  R.getOC().BRepTools.Clean(fresh.wrapped,true);
  return extract(fresh,true);
 }finally{fresh.delete();}
}
