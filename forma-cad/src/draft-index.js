import {separateMeshBuffers} from './document-history.js';
import {meshPacket} from './document-transfer.js';
import {draftChanges} from './draft-changes.js';

// The comparison point belongs to the last *committed* full draft. Compare
// scalars even for identical array references: editing code can mutate them.
const MAX=128*1024*1024;
export function captureDraft(document,previous,{limit=MAX,minimum=256*1024}={}){
 const {features,buffers}=separateMeshBuffers(document.features);
 let bytes=0;
 for(const [,key,value] of buffers){
  if(typeof value==='string')continue;
  if(!Array.isArray(value))return;
  bytes+=value.length*(key==='triangles'?4:8);
  if(bytes>limit)return;
 }
 if(bytes<minimum)return;
 const [copy,owners]=structuredClone([{...document,features},buffers.map(([o])=>o)]);
 const rows=new Map();
 for(const [i,[,key,values]] of buffers.entries()){
  const target=owners[i];
  if(typeof values==='string'){target[key]=values;continue;}
  const old=previous?.rows.get(target.id)?.[key];
  let equal=!!old&&old.length===values.length;
  if(equal)for(let j=0;j<values.length;j++)if(!Object.is(values[j],old[j])){equal=false;break;}
  const packed=equal?old:meshPacket(values,key==='triangles');
  if(!packed||key==='triangles'&&!(packed instanceof Uint32Array))return;
  if(!equal)for(let j=0;j<packed.length;j++){
   if(!Number.isFinite(packed[j])||key==='triangles'&&packed[j]>=1000000)return;
  }
  target[key]=packed;
  rows.set(target.id,target);
 }
 return {document:copy,rows,bytes};
}

// Only changed fields or the fallback full writer need ordinary JSON arrays.
// The isolated snapshot remains valid across a queued write or file switch.
export function plainDraft(document){
 const {features,buffers}=separateMeshBuffers(document.features);
 for(const [owner,k,value] of buffers){
  if(!ArrayBuffer.isView(value)){owner[k]=value;continue;}
  const result=new Array(value.length);
  for(let i=0;i<value.length;i++)result[i]=value[i];
  owner[k]=result;
 }
 return {...document,features};
}
export function snapshotChanges(prior,current){
 if(!prior?.index||prior.count>=8||!current)return;
 const changes=draftChanges(prior.index.document,current.document,prior.token);
 return changes&&plainDraft(changes);
}
