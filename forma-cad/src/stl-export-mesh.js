import {cadPosition} from './cad-coordinates.js';
import * as THREE from 'three';
import {binaryTriangles} from './stl-binary.js';
import {exportWork} from './export-jobs.js';
import {currentBodyMeshRecords} from './mesh-quality.js';
import {prepareCheckedExport} from './export-repair-workflow.js';

export function stlMeshSnapshot(features,meshes,ids){
 const records=currentBodyMeshRecords(features),bodies=[];
 for(const [id,mesh] of meshes){
  if(ids?!ids.has(id):!mesh.visible)continue;const output=records.get(id)?.output;
  if(output?.brep){bodies.push({id,brep:output.brep});continue;}
  const p=cadPosition(mesh.geometry),v=new THREE.Vector3(),vertices=[];mesh.updateMatrixWorld(true);
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);
   vertices.push(v.x,v.y,v.z);
  }
  bodies.push({id,vertices,triangles:mesh.geometry.index?Array.from(mesh.geometry.index.array):Array.from({length:p.count},(_,i)=>i)});
 }
 if(!bodies.length)throw Error('表示中のソリッドがありません');return bodies;
}
export async function createPreciseStl(bodies,run,options={}){
 let verifiedKey;
 const result=await prepareCheckedExport(bodies,run,{...options,binaryStl:true,onVerifiedKeys:keys=>{verifiedKey='stl:'+keys.join('.');}});
 const cache=options.cache;
 if(verifiedKey){
  const cached=cache.get(verifiedKey);
  if(cached)return cached;
 }
 const parts=result.outputs.map(({vertices,triangles})=>({vertices,triangles}));
 const bytes=await exportWork('STLの変換','stl',{parts},()=>binaryTriangles(parts),options.isCurrent);
 if(verifiedKey&&bytes.byteLength<=8*1024*1024)cache.set(verifiedKey,bytes);
 return bytes;
}
