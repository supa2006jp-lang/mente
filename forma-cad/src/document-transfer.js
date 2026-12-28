import {separateMeshBuffers} from './document-history.js';
import {offerMeshBuffer} from './received-mesh.js';

// Fill the packet while checking its contents. Converting a large ordinary
// array with a typed-array constructor can walk millions of boxed values
// a second time. Keep invalid indices exact for the usual file validation.
export function meshPacket(values,indices){
 let data=indices?new Uint32Array(values.length):new Float64Array(values.length);
 for(let i=0;i<values.length;i++){
  const v=values[i];
  if(typeof v!=='number')return null;
  if(indices&&!Object.is(v,v>>>0)){
   const exact=new Float64Array(values.length);
   exact.set(data.subarray(0,i));
   data=exact;
   indices=false;
  }
  data[i]=v;
 }
 return data;
}

// Transfer only new temporary buffers. The active model, comparison snapshot,
// draft fallback and undo history retain their arrays even if the job fails.
export function transferDocument(payload){return transferSteps(payload,false).next().value;}
export function* transferSteps(payload,sliced=true){
 if(!Array.isArray(payload.document?.features))return {payload};
 const {features,buffers}=separateMeshBuffers(payload.document.features);
 const transfer=[],chunks=[],copies=new Map();
 const owned=payload.parts?.buffers&&new Set(payload.parts.buffers);
 for(const [owner,key,value] of buffers){
  if(owned?.has(value)){
   if(!copies.has(value)){copies.set(value,value);transfer.push(value.buffer);}
   chunks.push([owner,key,value]);continue;
  }
  if(!Array.isArray(value)){owner[key]=value;continue;}
  let data=copies.get(value);
  if(!data){
   data=meshPacket(value,key==='triangles');
   if(!data){owner[key]=value;continue;}
   copies.set(value,data);transfer.push(data.buffer);
  }
  chunks.push([owner,key,data]);
  if(sliced)yield;
 }
 if(!chunks.length)return {payload};
 return {payload:{...payload,document:{...payload.document,features},chunks},transfer};
}

// Keep hot loops specialized. Interleaving double coordinates, integer
// indices and float normals at the same array access slows down large files.
function copyDouble(data,values,start,end){
 for(let i=start;i<end;i++)values[i]=data[i];
}
function copyIndex(data,values,start,end){
 for(let i=start;i<end;i++)values[i]=data[i];
}
function copyNormal(data,values,start,end){
 for(let i=start;i<end;i++)values[i]=data[i];
}
function* restoreChunks(chunks,consume){
 const arrays=new WeakMap();
 for(let k=0;k<chunks.length;k++){
  const [owner,key,data]=chunks[k];
  // A received chunk is owned by this job. Drop finished references as we go
  // so a very large project need not retain both representations to the end.
  if(consume)chunks[k]=null;
  let values=arrays.get(data);
  if(!values){
   values=new Array(data.length);
   const copy=data instanceof Uint32Array?copyIndex:data instanceof Float32Array?copyNormal:copyDouble;
   for(let start=0;start<data.length;start+=262144){
    const end=Math.min(start+262144,data.length);
    copy(data,values,start,end);
    if(consume)yield;
   }
   arrays.set(data,values);
   if(consume)offerMeshBuffer(values,data);
  }
  owner[key]=values;
 }
}
export function restoreDocumentBuffers(chunks){
 // Workers can drain the same procedure without yielding.
 restoreChunks(chunks,false).next();
}
export async function restoreLoadedBuffers(chunks){
 let last=performance.now();
 for(const _ of restoreChunks(chunks,true)){
  if(performance.now()-last<10)continue;
  await (globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0)));
  last=performance.now();
 }
}
