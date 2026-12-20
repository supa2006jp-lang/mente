import {cadPosition} from './cad-coordinates.js';
import * as THREE from 'three';
import {STLExporter} from 'three/addons/exporters/STLExporter.js';
import {currentBodyMeshRecords} from './mesh-quality.js';
import {prepareCheckedExport} from './export-repair-workflow.js';

export function stlMeshSnapshot(features,meshes,ids){
 const records=currentBodyMeshRecords(features),bodies=[];
 for(const [id,mesh] of meshes){
  if(ids?!ids.has(id):!mesh.visible)continue;const output=records.get(id)?.output;
  if(output?.brep){bodies.push({id,brep:output.brep});continue;}
  const p=cadPosition(mesh.geometry),v=new THREE.Vector3(),vertices=[];mesh.updateMatrixWorld(true);
  for(let i=0;i<p.count;i++)vertices.push(...v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld).toArray());
  bodies.push({id,vertices,triangles:mesh.geometry.index?Array.from(mesh.geometry.index.array):Array.from({length:p.count},(_,i)=>i)});
 }
 if(!bodies.length)throw Error('表示中のソリッドがありません');return bodies;
}
export async function createPreciseStl(bodies,run,options={}){
 const result=await prepareCheckedExport(bodies,run,{...options,binaryStl:true});
 const group=new THREE.Group();
 try{
  for(const {vertices,triangles} of result.outputs){
   const geometry=new THREE.BufferGeometry();
   geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
   geometry.setIndex(triangles instanceof Uint32Array?new THREE.BufferAttribute(triangles,1):triangles);
   group.add(new THREE.Mesh(geometry));
  }
  group.updateMatrixWorld(true);return new STLExporter().parse(group,{binary:true});
 }finally{group.traverse(object=>{object.geometry?.dispose();object.material?.dispose();});}
}
