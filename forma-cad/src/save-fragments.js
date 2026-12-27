// A bounded comparison snapshot in the editor plus serialized fragments in
// the worker. Never trust just a feature ID or object identity: coordinates
// and nested settings can be changed in place between saves.
const heavy=['outputs','cadResult','spec'];
function same(a,b){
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
function snapshot(item,budget){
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
   if(typeof value==='object'||typeof value==='string')copy[i]=snapshot(value,budget);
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
  copy[k]=snapshot(copy[k],budget);
 }
 return copy;
}
export function createSavePlanner({capacity=128*1024*1024}={}){
 let previous,serial=0;
 function prepare(document){
  const source=document?.features;
  if(!Array.isArray(source)||!source.length||!source.every(f=>typeof f?.id==='string')||
     new Set(source.map(f=>f.id)).size!==source.length)return;
  const next=new Map(),budget={left:capacity},token=++serial,rows=[];
  const features=source.map((feature,i)=>{
   const old=previous?.items.get(feature.id);
   const whole=old&&same(feature,old.value);
   const keep=whole?null:old?heavy.filter(k=>Object.hasOwn(feature,k)&&feature[k]!==undefined&&same(feature[k],old.value[k])):[];
   let item;
   if(whole&&budget.left>=old.size){
    budget.left-=old.size;item={...old,index:i};
   }else if(budget.left>0){
    const start=budget.left;
    try{
     const value=snapshot(feature,budget);
     if(budget.left>=0)item={index:i,size:start-budget.left,value};
    }catch{budget.left=-1;}
   }
   if(item)next.set(feature.id,item);
   rows.push({before:whole||keep.length?old.index:-1,keep,cache:!!item});
   if(whole)return null;
   if(!keep.length)return item?.value??feature;
   const wire={...(item?.value??feature)};
   for(const k of keep)wire[k]=undefined; // preserve property order
   return wire;
  });
  const job={document:{...document,features},parts:{base:previous?.token,token,rows}};
  function commit(response){
   if(token===serial)previous=response?.savedToken===token?{items:next,token}:null;
  }
  return {job,commit};
 }
 return {prepare,clear(){previous=null;serial++;}};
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
export function* projectJsonPieces(document,chunks){
 const fields=new WeakMap(),path=new Set();
 for(const [owner,key,values] of chunks||[]){
  if(!fields.has(owner))fields.set(owner,new Map());
  fields.get(owner).set(key,values);
 }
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
 yield* record(document);
}

// Worker lifetime is independent of the editor. A missing base must always
// ask the caller for a complete document, never write an incomplete file.
export function createSaveFragments({maxChars=160*1024*1024}={}){
 let current;
 return function assemble(document,{base,token,rows},{split=false}={}){
  if(rows.some(row=>row.before>=0)&&(!current||current.token!==base))return;
  let reused=0,retained=0,chars=0;
  const next=[],features=['['];
  for(let i=0;i<document.features.length;i++){
   const {before,keep,cache}=rows[i],old=before>=0?current.items[before]:null;
   let part;
   if(keep===null){
    part=old;reused++;
   }else{
    const fields={};
    const pieces=objectParts(document.features[i],(k,value)=>{
     if(!heavy.includes(k))return JSON.stringify(value);
     if(keep.includes(k)){retained++;return fields[k]=old.fields[k];}
     return fields[k]=JSON.stringify(value);
    });
    part={fields,pieces};
   }
   if(cache)next[i]=part;
   if(i)features.push(',');
   for(const piece of part.pieces){
    if(cache)chars+=piece.length;
    features.push(piece);
   }
  }
  features.push(']');
  const pieces=objectParts(document,(key,value)=>key==='features'?features:JSON.stringify(value));
  // Only rows also retained by the editor count against the worker budget.
  // Field references point at the same serialized strings in part.pieces.
  current=chars<=maxChars?{items:next,token}:null;
  return {...(split?{pieces}:{text:pieces.join('')}),savedToken:current?.token,reusedFeatures:reused,reusedFields:retained};
 };
}
