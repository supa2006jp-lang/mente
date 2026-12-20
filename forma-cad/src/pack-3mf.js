import {zipSync,strToU8} from 'three/addons/libs/fflate.module.js';

const contentTypes='<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/><Default Extension="config" ContentType="application/xml"/></Types>';
const relationships='<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>';

// Keep only a small run of whole XML tags as JS strings. The palette can
// depend on the last triangle, so prepend it after the mesh is encoded.
export function modelXmlWriter(){
 const chunks=[];
 let pending='',length=0;
 function flush(){
  if(!pending)return;
  const bytes=strToU8(pending);
  chunks.push(bytes);length+=bytes.length;pending='';
 }
 return {
  write(tag){
   pending+=tag;
   if(pending.length>=65536)flush();
  },
  finish(header,footer){
   flush();
   const start=strToU8(header),end=strToU8(footer);
   const model=new Uint8Array(start.length+length+end.length);
   model.set(start);
   let offset=start.length;
   for(const bytes of chunks){model.set(bytes,offset);offset+=bytes.length;}
   model.set(end,offset);
   chunks.length=0;length=0;
   return model;
  }
 };
}

export function pack3mf(model,metadata={}){
 const files={'[Content_Types].xml':contentTypes,'_rels/.rels':relationships,'3D/3dmodel.model':model,...metadata};
 return zipSync(Object.fromEntries(Object.entries(files).map(([path,text])=>[path,text instanceof Uint8Array?text:strToU8(text)])),{level:6});
}

export const xmlAttribute=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[char]));
