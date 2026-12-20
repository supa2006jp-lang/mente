const encoder=new TextEncoder();
export async function exportGeometryKey(body,options={}){
 const bytes=encoder.encode(JSON.stringify({engine:2,...options,id:body.id,brep:body.brep||null,vertices:body.vertices,triangles:body.triangles,colors:body.colors,color:body.color}));
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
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
 constructor(maxBytes=64*1024*1024){this.maxBytes=maxBytes;this.entries=new Map();this.bytes=0;}
 get(key){const e=this.entries.get(key);if(!e)return null;this.entries.delete(key);this.entries.set(key,e);return structuredClone(e.value);}
 set(key,value){const bytes=estimatedBytes(value,this.maxBytes);if(bytes>this.maxBytes)return;this.delete(key);while(this.bytes+bytes>this.maxBytes||this.entries.size>=96)this.delete(this.entries.keys().next().value);this.entries.set(key,{value:structuredClone(value),bytes});this.bytes+=bytes;}
 delete(key){const old=this.entries.get(key);if(old){this.bytes-=old.bytes;this.entries.delete(key);}}
 clear(){this.entries.clear();this.bytes=0;}
}
export const exportRepairCache=new ExportRepairCache();
