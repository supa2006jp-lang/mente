import {rememberChecks} from './shared-mesh-checks.js';
import {cadPosition} from './cad-coordinates.js';
import * as THREE from 'three';
import {binaryTriangles,binaryWithChecks} from './stl-binary.js';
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
 // A native BREP still needs its own kernel checks. Only its actual final
 // tessellation may match a later colour export, never the BREP ID alone.
 const native=verifiedKey&&cache?.checks?bodies.flatMap(({brep,id},i)=>
  brep&&result.inspection.rows[i]?.id===id?[[i,result.inspection.rows[i].volume]]:[]):[];
 const reply=await exportWork('STLの変換','stl',{parts,native},()=>native.length?binaryWithChecks(parts,native):binaryTriangles(parts),options.isCurrent);
 const bytes=reply.data??reply;
 if(native.length)rememberChecks(cache,reply.proofs);
 if(verifiedKey&&bytes.byteLength<=8*1024*1024)cache.set(verifiedKey,bytes);
 return bytes;
}
