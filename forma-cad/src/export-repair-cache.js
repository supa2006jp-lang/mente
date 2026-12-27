import {sharedMeshKey} from './shared-mesh-checks.js';
import {fingerprint} from './display-store.js';
async function numericKey(data){
 if(!data)return null;
 // Keep exact doubles for ordinary coordinates. Never coerce invalid or
 // non-numeric arrays into valid mesh indices while looking for a hit.
 if(Array.isArray(data)){
  if(data.length<256||!data.every(Number.isFinite))return ['array',data];
  data=Float64Array.from(data);
 }
 if(ArrayBuffer.isView(data))return [data.constructor.name,data.byteLength,await fingerprint(data)];
 return ['other',data];
}
export async function exportLookup(body,options={}){
 const shared=!body.brep&&(options.binaryStl||options.format==='indexed-3mf')?await sharedMeshKey(body):null;
 const key=shared?await fingerprint(JSON.stringify({engine:4,...options,id:body.id,shared,colors:body.colors,color:body.color})):await exportGeometryKey(body,options);
 return {key,shared};
}
export async function exportGeometryKey(body,options={}){
 const vertices=await numericKey(body.vertices),triangles=await numericKey(body.triangles);
 const brep=body.brep?await fingerprint(body.brep):null;
 return fingerprint(JSON.stringify({engine:3,...options,id:body.id,brep,vertices,triangles,colors:body.colors,color:body.color}));
}
// Estimate the structured clone directly, without serialising large arrays of
// coordinates to a second, often much larger, JSON string.
function estimatedBytes(value,limit){
 const seen=new Set();
 let bytes=0;
 function visit(item){
  if(typeof item==='string'){bytes+=16+item.length*2;return;}
  if(item===null||typeof item!=='object')return;
  if(seen.has(item))return;
  seen.add(item);
  bytes+=64;
  if(ArrayBuffer.isView(item)){visit(item.buffer);return;}
  if(item instanceof ArrayBuffer){bytes+=item.byteLength;return;}
  if(Array.isArray(item)){
   bytes+=item.length*8;
   for(let i=0;i<item.length&&bytes<=limit;i++){
    if(typeof item[i]!=='number')visit(item[i]);
   }
  }else{
   for(const key of Object.keys(item)){
    bytes+=16+key.length*2;
    if(bytes>limit)return;
    visit(item[key]);
   }
  }
 }
 visit(value);
 return bytes;
}
export class ExportRepairCache{
 constructor(maxBytes=64*1024*1024,maxEntries=96){this.maxEntries=Math.max(1,maxEntries);this.maxBytes=maxBytes;this.entries=new Map();this.bytes=0;this.checks=maxBytes>=1024*1024?new Map():null;}
 get(key){const e=this.entries.get(key);if(!e)return null;this.entries.delete(key);this.entries.set(key,e);return structuredClone(e.value);}
 set(key,value){const bytes=estimatedBytes(value,this.maxBytes);if(bytes>this.maxBytes)return;this.delete(key);while(this.bytes+bytes>this.maxBytes||this.entries.size>=this.maxEntries)this.delete(this.entries.keys().next().value);this.entries.set(key,{value:structuredClone(value),bytes});this.bytes+=bytes;}
 delete(key){const old=this.entries.get(key);if(old){this.bytes-=old.bytes;this.entries.delete(key);}}
 clear(){this.entries.clear();this.bytes=0;this.checks?.clear();}
}
export const exportRepairCache=new ExportRepairCache();
