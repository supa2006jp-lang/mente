const encoder=new TextEncoder();
export async function exportGeometryKey(body,options={}){
 const bytes=encoder.encode(JSON.stringify({engine:2,...options,id:body.id,brep:body.brep||null,vertices:body.vertices,triangles:body.triangles,colors:body.colors,color:body.color}));
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
}
export class ExportRepairCache{
 constructor(maxBytes=64*1024*1024){this.maxBytes=maxBytes;this.entries=new Map();this.bytes=0;}
 get(key){const e=this.entries.get(key);if(!e)return null;this.entries.delete(key);this.entries.set(key,e);return structuredClone(e.value);}
 set(key,value){const bytes=JSON.stringify(value).length*2;if(bytes>this.maxBytes)return;this.delete(key);while(this.bytes+bytes>this.maxBytes||this.entries.size>=96)this.delete(this.entries.keys().next().value);this.entries.set(key,{value:structuredClone(value),bytes});this.bytes+=bytes;}
 delete(key){const old=this.entries.get(key);if(old){this.bytes-=old.bytes;this.entries.delete(key);}}
 clear(){this.entries.clear();this.bytes=0;}
}
export const exportRepairCache=new ExportRepairCache();
