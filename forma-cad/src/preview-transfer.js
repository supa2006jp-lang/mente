// Retain one bounded set of large, immutable inputs per live CAD worker.
// Only explicit CAD output fields go on this channel. Commands, topology,
// references, transforms, feature order and the full commit take their normal path.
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
 sources.set(worker,{id,values:next});
 return {...payload,features,previewTransfer:{base:reused?previous.id:null,entries,reused}};
}

// Called in the worker's FIFO, before initializing the kernel. Each operation
// owns its arrays even if a third-party kernel mutates them during a failed job.
export function restorePreview(worker,message){
 const transfer=message.previewTransfer;
 if(!transfer)return;
 const previous=sources.get(worker);
 if(transfer.base!=null&&previous?.id!==transfer.base)throw Error('プレビューの入力を再送してください');
 const next=[];
 for(const [i,j,field,same] of transfer.entries){
  const feature=message.features[i],output=(feature.cadResult??feature).outputs[j];
  if(same){
   const old=previous.values[next.length];
   next.push(old);output[field]=copy(old);
  }else next.push(copy(output[field]));
 }
 sources.set(worker,{id:message.id,values:next});
}
