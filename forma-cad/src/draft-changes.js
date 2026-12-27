import {fingerprint} from './display-store.js';
import {PROJECT_MAX_BYTES} from './project-limits.js';
import {encodeProjectDocument,decodeProjectDocument} from './project-codec.js';

// Runs in the document worker. The base is the worker's own structured clone,
// never the mutable editor data. Small models use exact comparisons.
function sameValue(a,b){
 if(Object.is(a,b))return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||a.constructor!==b.constructor)return false;
 if(Array.isArray(a)||ArrayBuffer.isView(a)){
  if(!Number.isInteger(a.length)||a.length!==b.length)return false;
  for(let i=0;i<a.length;i++)if(!Object.is(a[i],b[i])&&!sameValue(a[i],b[i]))return false;
  return true;
 }
 if(Object.getPrototypeOf(a)!==Object.prototype)return false;
 const keys=Object.keys(a);
 return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&sameValue(a[k],b[k]));
}
export function draftChanges(previous,document,base,current=document){
 const byId=new Map(previous.features.map((f,i)=>[f.id,i]));
 const changes=[],order=[],retained=[];
 if(byId.size!==previous.features.length)return null;
 for(const [position,f] of document.features.entries()){
  const now=current.features[position];
  const i=byId.get(f.id);
  if(i!==undefined&&sameValue(previous.features[i],now))order.push(i);
  else{
   const old=previous.features[i];
   // Renaming a STEP body should not serialize its untouched BREP/mesh.
   const fields=old?['outputs','cadResult','spec'].filter(key=>f[key]&&sameValue(old[key],now[key])):[];
   if(fields.length){
    const changed={...f};
    for(const key of fields)delete changed[key];
    retained.push([changes.length,i,fields]);
    order.push(-changes.push(changed));
   }else order.push(-changes.push(f));
  }
 }
 if(!order.length||!retained.length&&changes.length===order.length)return null;
 // Keep all current top-level fields (including removals), and encode changed
 // features only. Nonnegative indices refer to the last full draft.
 return {...document,features:changes,draftChanges:{version:1,base,order,retained}};
}
// Never pin a second full document for a large model. Hash one output field
// at a time. Numeric mesh arrays use bounded chunks of exact doubles so even
// a single very large imported part needs no second giant JSON string.
async function fieldStamp(value){
 if(Array.isArray(value)&&value.length>=512&&typeof value[0]==='number'){
  const hashes=[];
  for(let at=0;at<value.length;at+=131072){
   const values=new Float64Array(Math.min(131072,value.length-at));
   for(let j=0;j<values.length;j++){
    if(!Number.isFinite(value[at+j]))throw Error('invalid mesh');
    values[j]=value[at+j];
   }
   hashes.push(await fingerprint(values));
  }
  return ['numbers',value.length,hashes];
 }
 if(typeof value==='string'&&value.length>=1048576){
  const hashes=[];
  for(let at=0;at<value.length;at+=1048576)
   hashes.push(await fingerprint(JSON.stringify(value.slice(at,at+1048576))));
  return ['string',value.length,hashes];
 }
 return ['json',await fingerprint(JSON.stringify([value]))];
}
async function resultStamp(result){
 if(!Array.isArray(result?.outputs))return fieldStamp(result);
 const {outputs,...rest}=result;
 const rows=[await fieldStamp(rest)];
 for(const output of outputs){
  const {vertices,triangles,normals,brep,...info}=output;
  const fields=[await fieldStamp(info)];
  for(const v of [vertices,triangles,normals,brep])fields.push(await fieldStamp(v));
  rows.push(fields);
 }
 return ['outputs',await fingerprint(JSON.stringify(rows))];
}
async function manifest(document){
 const features=[];
 for(const f of document.features){
  const {outputs,cadResult,spec,...meta}=f;
  const row={id:f.id,meta:await fieldStamp(meta)};
  if(outputs!==undefined)row.outputs=await resultStamp({outputs});
  if(cadResult!==undefined)row.cadResult=await resultStamp(cadResult);
  if(spec!==undefined)row.spec=await fieldStamp(spec);
  features.push(row);
 }
 return {features};
}
export function createDraftEncoder({maxResidentBytes=96*1024*1024}={}){
 let cached;
 return async(document,{base,token,count=0,receipt})=>{
  const options={compress:true};
  // A compact receipt can outlive the worker's idle timeout. It is private
  // to the last successful full write, and never goes in the project file.
  const prior=cached?.token===base?cached:receipt?.token===base?receipt:null;
  let current;
  if(base&&prior&&count<8){
   let changes;
   if(prior.document)changes=draftChanges(prior.document,document,base);
   else if(prior.manifest){
    try{
     current=await manifest(document);
     changes=draftChanges(prior.manifest,document,base,current);
    }catch{/* Optional comparison failed. Use a full recovery point. */}
   }
   if(changes){
    const encoded=await encodeProjectDocument(changes,options);
    if(encoded.originalBytes+prior.bytes<PROJECT_MAX_BYTES&&encoded.bytes<prior.size*.8)
     return {...encoded,delta:true};
   }
  }
  cached=null;
  const encoded=await encodeProjectDocument(document,options);
  const stats={token,bytes:encoded.originalBytes,size:encoded.bytes};
  if(encoded.originalBytes<=maxResidentBytes)cached={...stats,document};
  else if(globalThis.crypto?.subtle){
   try{
    cached={...stats,manifest:current||await manifest(document)};
    return {...encoded,receipt:cached};
   }catch{/* Full snapshots remain available even without a digest. */}
  }
  return encoded;
 };
}
export async function mergeDraft({text,changes,entry}){
 if(!entry.patch)return text;
 const fail=()=>{throw Error('下書きの差分が壊れています。現在のモデルは変更していません。');};
 if(!changes||!entry.base)fail();
 const {document:source}=await decodeProjectDocument(text);
 const {document:patch}=await decodeProjectDocument(changes);
 const {draftChanges:delta,features:updates,...metadata}=patch;
 if(delta?.version!==1||delta.base!==entry.base||!Array.isArray(delta.order)||
    delta.order.length!==entry.featureCount||!Array.isArray(source.features)||!Array.isArray(updates))fail();
 const used=new Set();
 const inherited=new Set();
 if(!Array.isArray(delta.retained))fail();
 for(const [target,origin,keys] of delta.retained){
  const dest=updates[target],original=source.features[origin];
  if(!Number.isSafeInteger(origin)||!Number.isSafeInteger(target)||!dest||!original||
     inherited.has(target)||original.id!==dest.id||!Array.isArray(keys))fail();
  inherited.add(target);
  for(const key of keys){
   if(!['outputs','cadResult','spec'].includes(key)||!Object.hasOwn(original,key)||Object.hasOwn(dest,key))fail();
   dest[key]=original[key];
  }
 }
 let changed=0;
 const features=delta.order.map(index=>{
  if(!Number.isSafeInteger(index)||used.has(index))fail();
  used.add(index);
  if(index<0)changed++;
  const f=index<0?updates[-index-1]:source.features[index];
  if(!f)fail();
  return f;
 });
 if(changed!==updates.length)fail();
 return (await encodeProjectDocument({...metadata,features})).text;
}
