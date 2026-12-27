import {ExportRepairCache,exportLookup} from './export-repair-cache.js';
import {inspectIndexed3mfMesh} from './print-support-3mf-mesh.js';
// Keep only closed indexed geometry, plus the source face numbers dropped
// by exact zero-area filtering. No painted arrays or repair decisions are
// shared. Recolouring always uses the current triangle order and palette.
const memory=globalThis.navigator?.deviceMemory??4;
const verified=new ExportRepairCache((memory>=8?64:memory>=4?32:8)*1024*1024,384);
function numbers(buffer){
 const a=new Array(buffer.length);
 for(let i=0;i<a.length;i++)a[i]=buffer[i];
 return a;
}
function recolor({vertices,triangles,removed},paint){
 const mesh={vertices:numbers(vertices),triangles:numbers(triangles)};
 if(paint){
  const colors=mesh.colors=new Array(triangles.length/3);
  for(let i=0,skip=0;i<colors.length;i++){
   while(skip<removed.length&&removed[skip]===i+skip)skip++;
   colors[i]=paint[i+skip];
  }
 }
 return {mesh};
}
export async function checkColorParts(parts,reuse,checks){
 let reused=0,sharedBodies=0,geometryReused=0;
 const results=[],proofs=[];
 for(const part of parts){
  try{
   const {vertices,triangles,colors}=part;
   const {key,shared}=reuse&&globalThis.crypto?.subtle?await exportLookup({vertices,triangles,colors},{format:'indexed-3mf'}):{};
   const hit=shared&&verified.get(shared);
   if(hit){
    geometryReused++;
    if(hit.paint===key)reused++;
    else if(hit.volume&&checks?.get(shared)===hit.volume)sharedBodies++;
    results.push(recolor(hit,colors));
    if(hit.volume)proofs.push([shared,hit.volume]);
    continue;
   }
   let volume;
   const removed=[];
   const check=inspectIndexed3mfMesh(part,{verifiedVolume:shared&&checks?.get(shared),
    removedFace:shared?index=>removed.push(index):undefined,confirmed(value,used){
    if(shared){volume=value;proofs.push([shared,value]);if(used)sharedBodies++;}
   }});
   if(check.error)check.error={message:check.error.message,code:check.error.code};
   else if(shared){
    const {vertices,triangles}=check.mesh;
    verified.set(shared,{vertices:new Float64Array(vertices),triangles:new Uint32Array(triangles),
     removed:new Uint32Array(removed),volume,paint:key});
   }
   results.push(check);
  }catch(error){results.push({error:{message:error.message,code:error.code}});}
 }
 return {results,reused,sharedBodies,geometryReused,proofs};
}
