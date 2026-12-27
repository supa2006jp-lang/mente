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

export function encodePreview(worker,id,payload){
 const previous=sources.get(worker),next=[],entries=[];
 let bytes=0,reused=0;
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
    const index=entries.length,old=previous?.values[index],same=equal(value,old);
    if(!same&&!valid(value))continue;
    if(same){
     if(row===output)row={...output};
     row[field]=null;changed=true;reused+=amount;
    }
    next.push(same?old:copy(value));
    entries.push([i,j,field,same]);
    bytes+=amount;
   }
   return row;
  });
  if(!changed)return feature;
  return feature.cadResult?{...feature,cadResult:{...cad,outputs}}:{...feature,outputs};
 });
 if(!entries.length)return payload;
 sources.set(worker,{id,values:next,entries,history:new WeakRef(payload.features),
  operation:payload.spec?.operation?.type??payload.spec?.type,accepted:false});
 return {...payload,features,previewTransfer:{base:reused?previous.id:null,entries,reused}};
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
 const refs=[],changed=new Map();
 // Editing a feature in place or reordering outputs is safe. Each field must
 // still match its immutable copy exactly, including numeric representation.
 for(const [index,[i,j,field]] of previous.entries.entries()){
  const feature=payload.features[i],cad=feature?.cadResult??feature,output=cad?.outputs?.[j];
  const value=output?.[field];
  if(value==null||!equal(value,previous.values[index]))continue;
  let outputs=changed.get(i);
  if(!outputs){outputs=cad.outputs.slice();changed.set(i,outputs);}
  if(outputs[j]===output)outputs[j]={...output};
  outputs[j][field]=null;
  refs.push([i,j,field,index]);reused+=size(value);
 }
 if(!refs.length)return payload;
 const features=payload.features.slice();
 for(const [i,outputs] of changed){
  const feature=features[i];
  features[i]=feature.cadResult?{...feature,cadResult:{...feature.cadResult,outputs}}:{...feature,outputs};
 }
 return {...payload,features,commitInputs:{base:previous.id,refs,reused}};
}

function missingInputs(){
 return Object.assign(Error('プレビューの入力を再送してください'),{code:'missing-preview-inputs'});
}

// Called in the worker's FIFO, before initializing the kernel. Each operation
// owns its arrays even if a third-party kernel mutates them during a failed job.
export function restorePreview(worker,message){
 if(message.commitInputs){
  const previous=sources.get(worker),{base,refs}=message.commitInputs;
  if(!previous||previous.id!==base)throw missingInputs();
  for(const [i,j,field,index] of refs){
   const feature=message.features[i],output=(feature?.cadResult??feature)?.outputs?.[j];
   const entry=previous.entries[index];
   if(!entry||entry[0]!==i||entry[1]!==j||entry[2]!==field||output?.[field]!==null)throw missingInputs();
   output[field]=copy(previous.values[index]);
  }
  return;
 }
 const transfer=message.previewTransfer;
 if(!transfer)return;
 const previous=sources.get(worker);
 if(transfer.base!=null&&previous?.id!==transfer.base)throw missingInputs();
 const next=[];
 for(const [i,j,field,same] of transfer.entries){
  const feature=message.features[i],output=(feature.cadResult??feature).outputs[j];
  if(same){
   const old=previous.values[next.length];
   next.push(old);output[field]=copy(old);
  }else next.push(copy(output[field]));
 }
 sources.set(worker,{id:message.id,values:next,entries:transfer.entries});
}
