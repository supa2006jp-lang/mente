import {separateMeshBuffers} from './document-history.js';

// Transfer only new temporary buffers. The active model, comparison snapshot,
// draft fallback and undo history retain their arrays even if the job fails.
export function transferDocument(payload){
 if(!Array.isArray(payload.document?.features))return {payload};
 const {features,buffers}=separateMeshBuffers(payload.document.features);
 const transfer=[],chunks=[],copies=new Map();
 for(const [owner,key,value] of buffers){
  if(!Array.isArray(value)){owner[key]=value;continue;}
  let data=copies.get(value);
  if(!data){
   let integers=key==='triangles',dense=true;
   for(let i=0;i<value.length;i++){
    const v=value[i];
    if(typeof v!=='number'){dense=false;break;}
    if(integers&&v!==(v>>>0))integers=false;
   }
   if(!dense){owner[key]=value;continue;}
   data=integers?new Uint32Array(value):new Float64Array(value);
   copies.set(value,data);transfer.push(data.buffer);
  }
  chunks.push([owner,key,data]);
 }
 if(!chunks.length)return {payload};
 return {payload:{...payload,document:{...payload.document,features},chunks},transfer};
}

export function restoreDocumentBuffers(chunks){
 const arrays=new Map();
 for(const [owner,key,data] of chunks){
  if(!arrays.has(data)){
   const values=new Array(data.length);
   for(let i=0;i<data.length;i++)values[i]=data[i];
   arrays.set(data,values);
  }
  owner[key]=arrays.get(data);
 }
}
