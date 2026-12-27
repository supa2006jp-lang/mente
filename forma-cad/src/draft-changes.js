import {PROJECT_MAX_BYTES} from './project-limits.js';
import {encodeProjectDocument,decodeProjectDocument} from './project-codec.js';

// Runs in the document worker. The base is the worker's own structured clone,
// never the mutable editor data. No hash collisions, even for edited meshes.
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
export function draftChanges(previous,document,base){
 const byId=new Map(previous.features.map((f,i)=>[f.id,i]));
 const changes=[],order=[],retained=[];
 if(byId.size!==previous.features.length)return null;
 for(const f of document.features){
  const i=byId.get(f.id);
  if(i!==undefined&&sameValue(previous.features[i],f))order.push(i);
  else{
   const old=previous.features[i];
   // Renaming a STEP body should not serialize its untouched BREP/mesh.
   const fields=old?['outputs','cadResult','spec'].filter(key=>f[key]&&sameValue(old[key],f[key])):[];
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
export function createDraftEncoder(){
 let cached;
 return async(document,{base,token,count=0})=>{
  const options={compress:true};
  if(base&&cached?.token===base&&count<8){
   const changes=draftChanges(cached.document,document,base);
   if(changes){
    const encoded=await encodeProjectDocument(changes,options);
    if(encoded.originalBytes+cached.bytes<PROJECT_MAX_BYTES&&encoded.bytes<cached.size*.8){
     return {...encoded,delta:true};
    }
   }
  }
  cached=null;
  const encoded=await encodeProjectDocument(document,options);
  // The cache is optional. Worker expiry or memory-heavy models simply
  // result in a conventional full snapshot.
  if(encoded.originalBytes<=96*1024*1024)cached={token,bytes:encoded.originalBytes,size:encoded.bytes,document};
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
