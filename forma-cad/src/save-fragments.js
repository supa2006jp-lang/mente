import {separateMeshBuffers} from './document-history.js';
import {meshPacket} from './document-transfer.js';
import {fingerprint} from './display-store.js';
import {projectByteLimit} from './project-limits.js';

// A bounded comparison snapshot in the editor plus serialized fragments in
// the worker. Never trust just a feature ID or object identity: coordinates
// and nested settings can be changed in place between saves.
const heavy=['outputs','cadResult','spec'];
// Typed packets belong to the save, never the editor. A returned packet
// represents an ordinary JSON array even though its storage is compact.
class MeshValues {
 constructor(values){this.values=values;}
}
function same(a,b){
 if(b instanceof MeshValues){
  const values=b.values;
  if(!Array.isArray(a)||a.length!==values.length)return false;
  for(let i=0;i<values.length;i++)if(!Object.is(a[i],values[i]))return false;
  return true;
 }
 if(Object.is(a,b))return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Object.getPrototypeOf(a)!==Object.getPrototypeOf(b))return false;
 if(Array.isArray(a)||ArrayBuffer.isView(a)){
  if(!Number.isInteger(a.length)||a.length!==b.length)return false;
  for(let j=0;j<a.length;j++)if(!Object.is(a[j],b[j])&&!same(a[j],b[j]))return false;
  return true;
 }
 const keys=Object.keys(a),old=Object.keys(b);
 return keys.length===old.length&&keys.every((k,i)=>old[i]===k&&same(a[k],b[k]));
}
function snapshot(item,budget,packets){
 if(!item||typeof item!=='object'){
  if(typeof item==='string')budget.left-=item.length*2;
  return item;
 }
 if(budget.left<0)throw Error('budget');
 if(Array.isArray(item)){
  budget.left-=item.length*8;
  if(budget.left<0)throw Error('budget');
  const copy=item.slice();
  for(let i=0;i<item.length;i++){
   const value=item[i];
   if(typeof value==='object'||typeof value==='string')copy[i]=snapshot(value,budget,packets);
  }
  return copy;
 }
 if(ArrayBuffer.isView(item)&&item.slice){
  budget.left-=item.byteLength;
  if(budget.left<0)throw Error('budget');
  return item.slice();
 }
 if(Object.getPrototypeOf(item)!==Object.prototype)throw Error('not plain');
 const copy={...item};
 for(const k of Object.keys(copy)){
  budget.left-=32+k.length*2;
  if(copy[k] instanceof MeshValues){
   const values=copy[k].values;
   if(budget.left<values.length*4)throw Error('budget');
   const data=meshPacket(values,k==='triangles');
   if(data){
    budget.left-=data.byteLength;
    if(budget.left<0)throw Error('budget');
    packets.push({copy,k,data,length:data.length});
    copy[k]=data;
    continue;
   }
   copy[k]=values;
  }
  copy[k]=snapshot(copy[k],budget,packets);
 }
 return copy;
}
function prepareMeshFields(feature){
 const {features,buffers}=separateMeshBuffers([feature]);
 for(const [owner,key,values] of buffers)owner[key]=Array.isArray(values)?new MeshValues(values):values;
 return features[0];
}
export function createSavePlanner({capacity=128*1024*1024,roundTrip=false}={}){
 let previous,serial=0;
 function* steps(document,sliced){
  const source=document?.features,prior=previous;
  if(!Array.isArray(source)||!source.length||!source.every(f=>typeof f?.id==='string')||
     new Set(source.map(f=>f.id)).size!==source.length)return;
  const next=new Map(),budget={left:capacity},token=++serial,rows=[],ids=source.map(f=>f.id);
  const features=[],packets=[];
  function prepareRow(feature,i){
   const old=prior?.items.get(feature.id);
   const whole=old&&same(feature,old.value);
   const keep=whole?null:old?heavy.filter(k=>Object.hasOwn(feature,k)&&feature[k]!==undefined&&same(feature[k],old.value[k])):[];
   let item;
   if(whole&&budget.left>=old.size){
    budget.left-=old.size;item={...old,index:i};
   }else if(budget.left>0){
    const start=budget.left,mark=packets.length;
    try{
     const source=roundTrip&&!keep.length?prepareMeshFields(feature):feature;
     const value=snapshot(source,budget,packets);
     if(budget.left>=0)item={index:i,size:start-budget.left,value};
    }catch{/* An unusual or oversized row must not evict later rows. */}
    if(!item){budget.left=start;packets.length=mark;}
   }
   if(item)next.set(feature.id,item);
   rows.push({before:whole||keep.length?old.index:-1,keep,cache:!!item});
   if(whole)return null;
   if(!keep.length)return item?.value??feature;
   const wire={...(item?.value??feature)};
   for(const k of keep)wire[k]=undefined; // preserve property order
   return wire;
  }
  for(let i=0;i<source.length;i++){
   features.push(prepareRow(source[i],i));
   if(sliced)yield;
  }
  const job={document:{...document,features},parts:{base:prior?.token,token,rows}};
  if(packets.length)job.parts.buffers=packets.map(p=>p.data);
  function commit(response){
   if(token!==serial)return;
   // A worker that restarted, dropped a packet or failed to save cannot
   // become the basis for a later delta. Never compare a detached array.
   if(packets.length){
    const bounced=response?.snapshotBuffers;
    if(!bounced||bounced.length!==packets.length||
       packets.some(({length,data},i)=>bounced[i]?.length!==length||bounced[i]?.constructor!==data.constructor)){
     previous=null;return;
    }
    for(const [i,{copy,k}] of packets.entries())copy[k]=new MeshValues(bounced[i]);
    delete response.snapshotBuffers;
   }
   for(const index of response?.uncached||[])next.delete(ids[index]);
   previous=response?.savedToken===token?{items:next,token}:null;
  }
  return {job,commit};
 }
 return {prepare:document=>steps(document,false).next().value,prepareSteps:document=>steps(document,true),clear(){previous=null;serial++;}};
}

// Keep the individual strings until we know how the result will be used.
// For a very large file the download, the library and the file writer can
// all share one Blob. Joining every feature here would duplicate the whole
// project, sometimes as a two-byte string just for a few Japanese labels.
function objectParts(object,encode){
 const result=['{'];
 for(const key of Object.keys(object)){
  const raw=encode(key,object[key]);
  if(raw===undefined)continue;
  if(result.length>1)result.push(',');
  result.push(JSON.stringify(key)+':');
  if(Array.isArray(raw)){
   for(const part of raw)result.push(part);
  }else result.push(raw);
 }
 result.push('}');
 return result;
}

// Yield the same JSON as JSON.stringify for a version-1 project. Only walk
// the mesh-bearing paths used by separateMeshBuffers. Other values retain
// JSON's normal escaping, key order and undefined / null behaviour.
function meshFields(chunks){
 const fields=new WeakMap();
 for(const [owner,key,values] of chunks||[]){
  if(!fields.has(owner))fields.set(owner,new Map());
  fields.get(owner).set(key,values);
 }
 return fields;
}
export function* projectJsonPieces(document,chunks){
 const fields=chunks instanceof WeakMap?chunks:meshFields(chunks),path=new Set();
 function* numbers(values,transferred){
  yield '[';
  const batch=16384;
  for(let i=0;i<values.length;i+=batch){
   if(i)yield ',';
   let row;
   if(transferred){
    // A wire array originally was ordinary JSON. Avoid restoring millions
    // of numbers just to serialize the document and discard the arrays.
    row=new Array(Math.min(batch,values.length-i));
    for(let j=0;j<row.length;j++)row[j]=values[i+j];
   }else row=values.slice(i,i+batch);
   yield JSON.stringify(row).slice(1,-1);
  }
  yield ']';
 }
 function* record(obj){
  if(!obj||typeof obj!=='object'||Array.isArray(obj)||typeof obj.toJSON==='function'){
   yield JSON.stringify(obj)??'null';return;
  }
  if(path.has(obj))throw TypeError('Converting circular structure to JSON');
  path.add(obj);
  yield '{';
  let first=true;
  for(const key of Object.keys(obj)){
   const wire=fields.get(obj)?.get(key),value=wire??obj[key];
   const list=(key==='features'||key==='outputs')&&Array.isArray(value);
   const nested=(key==='cadResult'||key==='threadSource')&&value&&typeof value==='object';
   const numeric=wire||(['vertices','normals','triangles'].includes(key)&&Array.isArray(value)&&value.length>=16384);
   const literal=list||nested||numeric?null:JSON.stringify(value);
   if(literal===undefined)continue;
   if(!first)yield ',';
   first=false;
   yield JSON.stringify(key)+':';
   if(list){
    yield '[';
    for(let i=0;i<value.length;i++){
     if(i)yield ',';
     yield* record(value[i]);
    }
    yield ']';
   }else if(nested)yield* record(value);
   else if(numeric)yield* numbers(value,wire);
   else yield literal;
  }
  yield '}';
  path.delete(obj);
 }
 if(Array.isArray(document)){
  yield '[';
  for(let i=0;i<document.length;i++){
   if(i)yield ',';
   yield* record(document[i]);
  }
  yield ']';
 }else yield* record(document);
}

// Worker lifetime is independent of the editor. A missing base must always
// ask the caller for a complete document, never write an incomplete file.
export function createSaveFragments({maxChars=160*1024*1024}={}){
 let current;
 return function assemble(document,{base,token,rows},{split=false,stream=false,chunks}={}){
  const prior=current;
  if(rows.some(row=>row.before>=0&&(!prior||prior.token!==base||!prior.items[row.before])))return;
  const index=(stream||!!chunks?.length)&&meshFields(chunks);
  const marker=Symbol('features');
  const shell=objectParts(document,(k,v)=>k==='features'?marker:JSON.stringify(v));
  let completed,sign=false;
  function makePart(i,keep,old){
   const fields={};
   const pieces=objectParts(document.features[i],(k,value)=>{
    if(!heavy.includes(k))return JSON.stringify(value);
    if(keep.includes(k))return fields[k]=old.fields[k];
    if(index&&value!=null&&(k==='outputs'||k==='cadResult')){
     return fields[k]=[...projectJsonPieces(value,index)];
    }
    return fields[k]=JSON.stringify(value);
   });
   return {fields,pieces};
  }
  // Uncached rows get no retained JSON or model snapshot. For a repeat
  // download compare their exact serialized contents, in order. Limit
  // temporary allocations. Missing WebCrypto falls through to normal saving.
  async function signature(pieces){
   // A single curved part can exceed 30 MB. Bound each digest allocation
   // and avoid splitting the surrogate pair of a non-BMP character.
   const block=1024*1024,keys=[];
   let text='';
   try{
    for(const piece of pieces){
     for(let i=0;i<piece.length;){
      const end=Math.min(piece.length,i+block-text.length);
      text+=piece.slice(i,end);i=end;
      if(text.length<block)continue;
      const last=text.charCodeAt(block-1),keep=last>=0xd800&&last<=0xdbff;
      keys.push(await fingerprint(keep?text.slice(0,-1):text));
      text=keep?text.slice(-1):'';
     }
    }
    if(text)keys.push(await fingerprint(text));
    return keys.join('.');
   }catch{return undefined;}
  }
  // Keep only one changed feature in flight during gzip. A plain save
  // and a lightweight save can both consume the same immutable fragments.
  function* generate(){
   let reused=0,retained=0,chars=0;
   const next=[],uncached=[],proofs=new Map();
   for(const item of shell){
    if(item!==marker){yield item;continue;}
    yield '[';
    for(let i=0;i<document.features.length;i++){
     if(i)yield ',';
     const {before,keep,cache}=rows[i],old=before>=0?prior.items[before]:null;
     const part=keep===null?old:makePart(i,keep,old);
     if(keep===null)reused++;
     else retained+=keep.length;
     if(cache){
      const size=part.pieces.reduce((sum,p)=>sum+p.length,0);
      if(size+chars<=maxChars){next[i]=part;chars+=size;}
      else uncached.push(i);
     }
     if(sign&&!next[i]&&proofs.size<4096)proofs.set(i,signature(part.pieces));
     yield* part.pieces;
    }
    yield ']';
   }
   completed={items:next,token,count:rows.length,uncached,proofs,reusedFeatures:reused,reusedFields:retained};
  }
  function commit(){
   const {uncached,reusedFeatures,reusedFields}=completed;
   current=uncached.length&&!completed.items.length&&!completed.archive?null:completed;
   return {savedToken:current?.token,reusedFeatures,reusedFields,...(uncached.length?{uncached}:{})};
  }
  if(stream){
   // A whole compressed Blob is safe only for the same ordered feature
   // list AND byte-identical metadata, preview and output options.
   const envelope=JSON.stringify(shell);
   async function identical(mode){
    if(!prior?.archive||prior.token!==base||prior.mode!==mode||
       prior.count!==rows.length||prior.envelope!==envelope)return false;
    for(const [i,row] of rows.entries()){
     if(row.before===i&&row.keep===null)continue;
     // Only a full fresh row can be compared to a previously uncached one.
     if(row.before!==-1||row.keep?.length)return false;
     const old=await prior.proofs.get(i);
     if(!old||old!==await signature(makePart(i,[],null).pieces))return false;
    }
    return true;
   }
   return {pieces:{[Symbol.iterator]:generate},async encode(options,write){
    const mode=JSON.stringify([projectByteLimit(options.maxBytes),!!options.allowBlobOnly,!!options.download]);
    if(await identical(mode)){
     const uncached=rows.flatMap((row,i)=>row.cache&&!prior.items[i]?[i]:[]);
     completed={...prior,token,uncached,reusedFeatures:rows.length,reusedFields:0};
     return {...prior.archive,...commit(),reusedArchive:true};
    }
    sign=options.allowBlobOnly&&envelope.length<=1024*1024&&!!globalThis.crypto?.subtle;
    const result=await write(this.pieces);
    if(result.compressed&&result.blob&&result.bytes<=96*1024*1024&&envelope.length<=1024*1024){
     Object.assign(completed,{mode,envelope,archive:result});
    }
    return {...result,...commit()};
   }};
  }
  const pieces=[...generate()];
  // A normal save replaces the base token, not necessarily the prepared
  // archive. Keep exactly one Blob without pinning an old feature snapshot.
  // Uncached rows stay uncached and must prove their original bytes again
  // on the next gzip request. A row becoming cached requires a fresh gzip.
  if(prior?.archive&&prior.token===base&&prior.count===rows.length&&rows.every((row,i)=>
   row.before===i&&row.keep===null&&completed.items[i]===prior.items[i]||
   !completed.items[i]&&!prior.items[i]&&prior.proofs.has(i))){
   const {archive,mode,envelope,proofs}=prior;
   Object.assign(completed,{archive,mode,envelope,proofs});
  }
  return {...(split?{pieces}:{text:pieces.join('')}),...commit()};
 };
}
