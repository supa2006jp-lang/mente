import {ExportRepairCache,exportGeometryKey} from './export-repair-cache.js';
import {inspectIndexed3mfMesh} from './print-support-3mf-mesh.js';
const verified=new ExportRepairCache(16*1024*1024);

// Only a fully closed, unmodified input is a reusable 3MF inspection.
// Repairs remain subject to the existing per-body and whole-assembly checks.
export async function checkColorParts(parts,reuse){
 let reused=0;
 const results=[];
 for(const part of parts){
  try{
   const {vertices,triangles,colors}=part;
   const key=reuse&&globalThis.crypto?.subtle?await exportGeometryKey({vertices,triangles,colors},{format:'indexed-3mf'}):null;
   const hit=key&&verified.get(key);
   if(hit){reused++;results.push(hit);continue;}
   const check=inspectIndexed3mfMesh(part);
   if(check.error)check.error={message:check.error.message,code:check.error.code};
   else if(key)verified.set(key,check);
   results.push(check);
  }catch(error){results.push({error:{message:error.message,code:error.code}});}
 }
 return {results,reused};
}
