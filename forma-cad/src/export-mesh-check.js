import {ExportRepairCache,exportLookup} from './export-repair-cache.js';
import {inspectIndexed3mfMesh} from './print-support-3mf-mesh.js';
const verified=new ExportRepairCache(16*1024*1024);

// Only a fully closed, unmodified input is a reusable 3MF inspection.
// Repairs remain subject to the existing per-body and whole-assembly checks.
export async function checkColorParts(parts,reuse,checks){
 let reused=0,sharedBodies=0;
 const results=[],proofs=[];
 for(const part of parts){
  try{
   const {vertices,triangles,colors}=part;
   const {key,shared}=reuse&&globalThis.crypto?.subtle?await exportLookup({vertices,triangles,colors},{format:'indexed-3mf'}):{};
   const hit=key&&verified.get(key);
   if(hit){
    reused++;results.push(hit.check);
    if(hit.volume&&shared)proofs.push([shared,hit.volume]);
    continue;
   }
   let volume;
   const check=inspectIndexed3mfMesh(part,{verifiedVolume:shared&&checks?.get(shared),confirmed(value,used){
    if(shared){volume=value;proofs.push([shared,value]);if(used)sharedBodies++;}
   }});
   if(check.error)check.error={message:check.error.message,code:check.error.code};
   else if(key)verified.set(key,{check,volume});
   results.push(check);
  }catch(error){results.push({error:{message:error.message,code:error.code}});}
 }
 return {results,reused,sharedBodies,proofs};
}
