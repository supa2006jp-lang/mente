import {meshPacket,restoreDocumentBuffers,restoreLoadedBuffers} from './document-transfer.js';

// Prepare independent, transferable buffers at dispatch time. A timeout,
// cancellation or fallback must never detach a mesh in the editor or cache.
function packet(){
 const transfer=[],chunks=[],coordinates=new Map(),faces=new Map(),colors=[];
 function copy(source,indices){
  const copies=indices?faces:coordinates;
  if(copies.has(source))return copies.get(source);
  const data=Array.isArray(source)?meshPacket(source,indices):
   (source instanceof Float32Array||source instanceof Float64Array||
    source instanceof Uint32Array||source instanceof Uint16Array||source instanceof Uint8Array)?
    new source.constructor(source):null;
  if(data){copies.set(source,data);transfer.push(data.buffer);}
  return data;
 }
 function pack(mesh,plain){
  if(!mesh)return mesh;
  const part={...mesh};
  for(const key of ['vertices','triangles']){
   const source=mesh[key];
   if(!(source?.length>=512))continue;
   const data=copy(source,key==='triangles');
   if(!data)continue;
   // Validation hashes distinguish typed arrays from normal arrays. Also
   // preserve the normal error path for fractional or malformed indices.
   if(Array.isArray(source)&&(plain||key==='triangles'&&!(data instanceof Uint32Array))){
    delete part[key];chunks.push([part,key,data]);
   }else part[key]=data;
  }
  if(Array.isArray(mesh.colors)&&mesh.colors.length>=512){
   const palette=new Map(),indices=new Uint8Array(mesh.colors.length);
   for(let i=0;i<indices.length;i++){
    const color=mesh.colors[i];
    if(typeof color!=='string')return part;
    if(!palette.has(color)){
     if(palette.size>=256)return part;
     palette.set(color,palette.size);
    }
    indices[i]=palette.get(color);
   }
   delete part.colors;colors.push([part,indices,[...palette.keys()]]);transfer.push(indices.buffer);
  }
  return part;
 }
 return {pack,transfer,chunks,colors};
}
function unpackColors(colors){
 for(const [part,indices,palette] of colors){
  const list=new Array(indices.length);
  for(let i=0;i<list.length;i++)list[i]=palette[indices[i]];
  part.colors=list;
 }
}
export function exportPacket(payload){
 const {parts,action}=payload;
 if(!['keys','stl','index','3mf'].includes(action)||!Array.isArray(parts))return {payload};
 const {pack,transfer,chunks,colors}=packet();
 const items=parts.map(part=>pack(part,action==='keys'));
 return transfer.length?{payload:{...payload,parts:items,wire:{chunks,colors}},transfer}:{payload};
}
export function readExportPacket(payload){
 if(payload.wire){
  restoreDocumentBuffers(payload.wire.chunks);
  unpackColors(payload.wire.colors);delete payload.wire;
 }
 return payload;
}
export function inspectionPacket(result){
 const {pack,transfer,chunks,colors}=packet();
 const results=result.results.map(row=>row.mesh?{...row,mesh:pack(row.mesh,true)}:row);
 return transfer.length?{result:{...result,results,wire:{chunks,colors}},transfer}:{result,transfer};
}
export async function readInspectionPacket(result){
 if(result?.wire){
  await restoreLoadedBuffers(result.wire.chunks);
  unpackColors(result.wire.colors);delete result.wire;
 }
 return result;
}
