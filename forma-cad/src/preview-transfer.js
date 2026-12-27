// Retain one bounded set of large, immutable inputs per live CAD worker.
// Only explicit CAD output fields go on this channel. Commands, topology,
// references, transforms and feature order always take their normal path.
const fields=['brep','vertices','triangles','normals','vertexColors','planarFaces'];
const limit=24*1024*1024;
const sources=new WeakMap();
const copy=value=>typeof value==='string'?value:value.slice();
function size(value){
 if(typeof value==='string')return 2*value.length;
 if(Array.isArray(value))return value.length*8;
 if(ArrayBuffer.isView(value)&&typeof value.slice==='function'&&value.constructor.name!=='Buffer')return value.byteLength;
 return 0;
}
function equal(a,b){
 if(typeof a==='string')return a===b;
 if(!b||a.constructor!==b.constructor||a.length!==b.length)return false;
 for(let i=0;i<a.length;i++)if(!Object.is(a[i],b[i]))return false;
 return true;
}
function valid(a){
 if(!Array.isArray(a))return true;
 for(let i=0;i<a.length;i++)if(typeof a[i]!=='number')return false;
 return true;
}

// Indices move when the history is narrowed, a body is added, or a pattern
// changes count. Match by identity, then compare the actual immutable values.
function identity(feature,output,i,j,field){
 return JSON.stringify([feature.id??i,output.id??j,field]);
}
function difference(value,old,bytes){
 if(!old||value.constructor!==old.constructor||bytes<4096)return;
 if(typeof value==='string'){
  let start=0,tail=0;
  const length=Math.min(value.length,old.length);
  while(start<length&&value[start]===old[start])start++;
  while(start+tail<length&&value[value.length-1-tail]===old[old.length-1-tail])tail++;
  const saved=2*(start+tail)-32;
  if(saved>bytes/2)return {patch:[start,tail,value.slice(start,value.length-tail)],saved};
  return;
 }
 if(value.length!==old.length)return;
 let saved=bytes;
 const patch=[];
 for(let i=0;i<value.length;){
  if(Object.is(value[i],old[i])){i++;continue;}
  const start=i;
  do{i++;}while(i<value.length&&!Object.is(value[i],old[i]));
  saved-=32+(i-start)*(value.BYTES_PER_ELEMENT||8);
  if(saved<bytes/2||patch.length>=256)return;
  patch.push([start,value.slice(start,i)]);
 }
 return {patch,saved};
}
function applyDifference(old,patch){
 if(!Array.isArray(patch)||!patch.length)throw missingInputs();
 if(typeof old==='string'){
  const [start,tail,region]=patch;
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(tail)||start<0||tail<0||
     start+tail>old.length||typeof region!=='string')throw missingInputs();
  return old.slice(0,start)+region+old.slice(old.length-tail);
 }
 const value=copy(old);
 let end=0;
 for(const [start,chunk] of patch){
  if(!Number.isSafeInteger(start)||start<end||chunk?.constructor!==value.constructor||
     !chunk.length||start+chunk.length>value.length||!valid(chunk))throw missingInputs();
  for(let i=0;i<chunk.length;i++)value[start+i]=chunk[i];
  end=start+chunk.length;
 }
 return value;
}

export function encodePreview(worker,id,payload,history=payload.features){
 const previous=sources.get(worker),next=[],entries=[],indices=new Map();
 let bytes=0,reused=0,deltaBytesSaved=0;
 if(!Array.isArray(payload.features))return payload;
 const features=payload.features.map((feature,i)=>{
  const cad=feature.cadResult??feature;
  if(!Array.isArray(cad.outputs))return feature;
  let changed=false;
  const outputs=cad.outputs.map((output,j)=>{
   let row=output;
   for(const field of fields){
    const value=output[field],amount=size(value);
    if(amount<2048||bytes+amount>limit)continue;
    const key=identity(feature,output,i,j,field),index=previous?.indices.get(key);
    const old=previous?.values[index],same=equal(value,old);
    if(!same&&!valid(value))continue;
    const diff=!same&&old?difference(value,old,amount):null;
    if(same||diff){
     if(row===output)row={...output};
     row[field]=null;changed=true;
     if(same)reused+=amount;
     else deltaBytesSaved+=diff.saved;
    }
    indices.set(key,next.length);
    next.push(same?old:copy(value));
    entries.push([i,j,field,same||!!diff?index:null,diff?.patch]);
    bytes+=amount;
   }
   return row;
  });
  if(!changed)return feature;
  return feature.cadResult?{...feature,cadResult:{...cad,outputs}}:{...feature,outputs};
 });
 if(!entries.length)return payload;
 // Never keep a second copy of the patches after dispatch.
 sources.set(worker,{id,values:next,indices,history:new WeakRef(history),
  operation:payload.spec?.operation?.type??payload.spec?.type,accepted:false});
 return {...payload,features,previewTransfer:{base:reused||deltaBytesSaved?previous.id:null,entries,reused,deltaBytesSaved}};
}

// A postMessage alone does not prove the worker has accepted the inputs.
// Only reuse a completed preview, and never transfer any result as an input.
export function acknowledgePreview(worker,id){
 const source=sources.get(worker);
 if(source?.id===id)source.accepted=true;
}
export function forgetPreview(worker){sources.delete(worker);}
export function ownsPreview(worker,features,spec){
 const source=sources.get(worker);
 return !!source?.accepted&&source.operation===spec?.type&&source.history?.deref()===features;
}
export function encodeCommit(worker,payload){
 const previous=sources.get(worker);
 if(!previous?.accepted||!payload.features?.length)return payload;
 let reused=0;
 const refs=[];
 const features=payload.features.map((feature,i)=>{
  const cad=feature.cadResult??feature;
  if(!Array.isArray(cad.outputs))return feature;
  let changed=false;
  const outputs=cad.outputs.map((output,j)=>{
   let row=output;
   for(const field of fields){
    const value=output[field];
    if(size(value)<2048)continue;
    const index=previous.indices.get(identity(feature,output,i,j,field));
    if(index===undefined||!equal(value,previous.values[index]))continue;
    if(row===output)row={...output};
    row[field]=null;changed=true;
    refs.push([i,j,field,index]);reused+=size(value);
   }
   return row;
  });
  if(!changed)return feature;
  return feature.cadResult?{...feature,cadResult:{...cad,outputs}}:{...feature,outputs};
 });
 if(!refs.length)return payload;
 return {...payload,features,commitInputs:{base:previous.id,refs,reused}};
}

function missingInputs(){
 return Object.assign(Error('プレビューの入力を再送してください'),{code:'missing-preview-inputs'});
}

// Called in the worker's FIFO, before initializing the kernel. Each operation
// owns its arrays even if a third-party kernel mutates them during a failed job.
export function restorePreview(worker,message){
 const transfer=message.commitInputs||message.previewTransfer;
 if(!transfer)return;
 const previous=sources.get(worker);
 if(transfer.base!=null&&previous?.id!==transfer.base)throw missingInputs();
 const values=[],indices=new Map();
 let bytes=0;
 for(const [i,j,field,index,patch] of transfer.refs||transfer.entries){
  const feature=message.features[i],output=(feature?.cadResult??feature)?.outputs?.[j];
  if(!output||!fields.includes(field))throw missingInputs();
  const key=identity(feature,output,i,j,field);
  let value;
  if(index!=null){
   if(transfer.base==null||previous?.indices.get(key)!==index||output[field]!==null)throw missingInputs();
   const old=previous.values[index];
   value=patch?applyDifference(old,patch):old;
   output[field]=copy(value);
  }else{
   if(message.commitInputs||!size(output[field]))throw missingInputs();
   value=copy(output[field]);
  }
  bytes+=size(value);
  if(bytes>limit)throw missingInputs();
  indices.set(key,values.length);values.push(value);
 }
 if(!message.commitInputs)sources.set(worker,{id:message.id,values,indices});
}
