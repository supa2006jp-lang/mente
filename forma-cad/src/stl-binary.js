import {sharedMeshKey} from './shared-mesh-checks.js';
import {Vector3} from 'three';

// Coordinates are already in world millimetres. Round at the same Float32
// boundary as the display exporter, including before calculating normals.
export function binaryTriangles(outputs){
 const count=outputs.reduce((n,o)=>n+o.triangles.length/3,0);
 const data=new DataView(new ArrayBuffer(84+count*50));
 data.setUint32(80,count,true);
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),normal=new Vector3(),ab=new Vector3();
 let offset=84;
 function write(p){
  data.setFloat32(offset,p.x,true);data.setFloat32(offset+4,p.y,true);data.setFloat32(offset+8,p.z,true);
  offset+=12;
 }
 function read(p,array,i){
  const j=i*3;
  return p.set(Math.fround(array[j])+0,Math.fround(array[j+1])+0,Math.fround(array[j+2])+0);
 }
 for(const {vertices,triangles} of outputs){
  for(let i=0;i<triangles.length;i+=3){
   read(a,vertices,triangles[i]);read(b,vertices,triangles[i+1]);read(c,vertices,triangles[i+2]);
   normal.subVectors(c,b).cross(ab.subVectors(a,b)).normalize().normalize();
   write(normal);write(a);write(b);write(c);
   offset+=2; // The zero-filled attribute field is unused.
  }
 }
 return data;
}

export async function binaryWithChecks(parts,native){
 const proofs=[];
 for(const [i,volume] of native){
  const key=await sharedMeshKey(parts[i]);
  if(key)proofs.push([key,volume]);
 }
 return {data:binaryTriangles(parts),proofs};
}
