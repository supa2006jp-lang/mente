import {fingerprint} from './display-store.js';
import {PROJECT_MAX_BYTES,assertProjectBytes,utf8ByteLength} from './project-limits.js';
import {encodeProjectDocument,decodeProjectDocument} from './project-codec.js';
import {unpackSeededDraft} from './draft-seed.js';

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
 const changes=[],order=[],retained=[],parts=[];
 if(byId.size!==previous.features.length)return null;
 for(const [position,f] of document.features.entries()){
  const now=current.features[position];
  const i=byId.get(f.id);
  if(i!==undefined&&sameValue(previous.features[i],now))order.push(i);
  else{
   const old=previous.features[i];
   // Renaming a STEP body should not serialize its untouched BREP/mesh.
   const fields=old?['outputs','cadResult','spec'].filter(key=>f[key]&&sameValue(old[key],now[key])):[];
   let changed;
   // A single operation may contain hundreds of bodies. A change to just
   // one output should not resend every sibling's mesh and BREP.
   if(old&&current===document){
    for(const key of ['outputs','cadResult']){
     if(fields.includes(key))continue;
     const direct=key==='outputs',list=direct?f.outputs:f.cadResult?.outputs;
     const prior=direct?old.outputs:old.cadResult?.outputs;
     if(!Array.isArray(list)||!Array.isArray(prior)||!prior.length)continue;
     const byBody=new Map(prior.map((o,j)=>[o?.id,j]));
     const outputs=list.slice();
     let any=false;
     for(const [j,body] of list.entries()){
      const k=byBody.get(body?.id);
      if(k===undefined||!body?.id)continue;
      const keep=['vertices','triangles','normals','brep'].filter(name=>
       body[name]?.length>=512&&sameValue(body[name],prior[k][name]));
      if(!keep.length)continue;
      const next={...body};
      for(const name of keep)delete next[name];
      outputs[j]=next;parts.push([changes.length,i,key,j,k,keep]);any=true;
     }
     if(any){
      changed??={...f};
      changed[key]=direct?outputs:{...f.cadResult,outputs};
     }
    }
   }
   if(fields.length||changed){
    changed??={...f};
    for(const key of fields)delete changed[key];
    retained.push([changes.length,i,fields]);
    order.push(-changes.push(changed));
   }else order.push(-changes.push(f));
  }
 }
 if(!order.length||!retained.length&&changes.length===order.length)return null;
 // Keep all current top-level fields (including removals), and encode changed
 // features only. Nonnegative indices refer to the last full draft.
 return {...document,features:changes,draftChanges:{version:1,base,order,retained,...(parts.length?{parts}:{})}};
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
// The template and change set have separate input limits. Enforce the
// combined limit too, without building the entire restored file as text.
// A numeric JSON token, including its separator, fits in 27 bytes. Near
// the limit count its actual bytes in small pieces instead of rejecting it.
export function checkDraftSize(document,limit=PROJECT_MAX_BYTES){
 const arrays=[];
 let strings=0,upper=0;
 const check=bytes=>assertProjectBytes(bytes,'復元後の作業データ',limit);
 const metadata=JSON.stringify(document,(key,item)=>{
  if(typeof item==='string'&&item.length>=4096){
   for(let i=0;i<item.length;){
    let end=Math.min(item.length,i+65536);
    const c=item.charCodeAt(end-1);
    if(c>=0xd800&&c<=0xdbff){
     const next=item.charCodeAt(end);
     if(next>=0xdc00&&next<=0xdfff)end++;
    }
    strings+=utf8ByteLength(JSON.stringify(item.slice(i,end)))-2;
    check(strings);i=end;
   }
   return '';
  }
  if(Array.isArray(item)&&item.length>=512&&(key==='vertices'||key==='triangles'||key==='normals')){
   const digits=key==='triangles'?7:27;
   let small=true;
   for(const v of item)if(!Number.isFinite(v)||digits===7&&(!Number.isInteger(v)||v<0||v>999999)){small=false;break;}
   if(!small)return item;
   upper+=digits*item.length;arrays.push(item);
   return [];
  }
  return item;
 });
 let bytes=utf8ByteLength(metadata,limit)+strings;
 check(bytes);
 if(bytes+upper<=limit)return;
 for(const values of arrays)for(let i=0;i<values.length;i+=32768){
  bytes+=JSON.stringify(values.slice(i,i+32768)).length-2+(i?1:0);
  check(bytes);
 }
}

// Return owned objects to the editor through the same transferable-buffer
// path as a file load. The string API remains available for portable recovery.
export async function mergeDraftDocument({text,changes,entry,seed}){
 if(!entry.patch&&!entry.seeded)return (await decodeProjectDocument(text)).document;
 const fail=()=>{throw Error('下書きの差分が壊れています。現在のモデルは変更していません。');};
 if(!entry.base||entry.patch&&!changes)fail();
 const {document:base}=await decodeProjectDocument(text);
 const source=entry.seeded?await unpackSeededDraft(base,seed,entry):base;
 if(!entry.patch){
  if(source.features?.length!==entry.featureCount)fail();
  checkDraftSize(source);
  return source;
 }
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
 if(delta.parts!==undefined){
  if(!Array.isArray(delta.parts))fail();
  for(const [target,origin,key,j,k,keys] of delta.parts){
   if(![target,origin,j,k].every(n=>Number.isSafeInteger(n)&&n>=0)||!inherited.has(target)||
      !['outputs','cadResult'].includes(key)||!Array.isArray(keys))fail();
   const dest=updates[target],prior=source.features[origin];
   const body=(key==='outputs'?dest.outputs:dest.cadResult?.outputs)?.[j];
   const before=(key==='outputs'?prior?.outputs:prior?.cadResult?.outputs)?.[k];
   if(!prior||dest.id!==prior.id||!body||!before||body.id!==before.id)fail();
   for(const name of keys){
    if(!['vertices','triangles','normals','brep'].includes(name)||!Object.hasOwn(before,name)||Object.hasOwn(body,name))fail();
    body[name]=before[name];
   }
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
 const document={...metadata,features};
 checkDraftSize(document);
 return document;
}

export async function mergeDraft(snapshot){
 if(!snapshot.entry.patch&&!snapshot.entry.seeded)return snapshot.text;
 return (await encodeProjectDocument(await mergeDraftDocument(snapshot))).text;
}
