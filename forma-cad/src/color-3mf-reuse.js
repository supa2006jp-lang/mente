import {fingerprint} from './display-store.js';
import {xmlChunks} from './pack-3mf.js';

// This cache only sees worker-owned inputs. It is bounded, process-local,
// and disappears when the idle export worker is released. Geometry has no
// colour; triangle attributes depend on the resolved slots, not RGB labels.
async function stamp(values,indices=false){
 if(Array.isArray(values)){
  const copy=indices?new Uint32Array(values.length):new Float64Array(values.length);
  for(let i=0;i<values.length;i++){
   const n=values[i];
   if(!Number.isFinite(n)||indices&&n!==(n>>>0))throw Error('unavailable mesh key');
   copy[i]=n;
  }
  values=copy;
 }
 if(!ArrayBuffer.isView(values)||!values.length)throw Error('unavailable mesh key');
 return values.constructor.name+':'+await fingerprint(values);
}
export function create3mfReuse({limit=48*1024*1024,archiveLimit=16*1024*1024}={}){
 const saved=new Map();
 let used=0,last;
 return async function prepare(parts,materials,bambu,headers,config,asBlob){
  const keys=[],stats={vertices:0,triangles:0,archive:false};
  try{
   for(const [i,part] of parts.entries()){
    const {faces,defaultIndex}=materials[i];
    const [vertices,triangles,colors]=await Promise.all([
     stamp(part.vertices),stamp(part.triangles,true),faces?stamp(faces):null
    ]);
    keys.push({vertices:'v:'+vertices,triangles:['t',bambu,triangles,defaultIndex,colors].join(':')});
   }
   const signature=await fingerprint(JSON.stringify([keys,headers,config,!!asBlob]));
   if(last?.signature===signature){
    stats.archive=true;stats.vertices=stats.triangles=parts.length;
    return {stats,archive:last.data instanceof Blob?last.data:last.data.slice()};
   }
   function* block(i,kind,generate){
    const key=keys[i][kind],found=saved.get(key);
    if(found){
     saved.delete(key);saved.set(key,found);stats[kind]++;
     yield* found.chunks;
     return;
    }
    // The generator and encoder reuse their output buffers. Only remember
    // owned chunks after the whole block has been emitted successfully.
    const chunks=[];
    let bytes=0;
    for(const chunk of xmlChunks(generate)){
     bytes+=chunk.length;
     if(bytes<=limit)chunks.push(chunk.slice());
     else chunks.length=0;
     yield chunk;
    }
    if(!chunks.length||saved.has(key))return;
    while(used+bytes>limit&&saved.size){
     const oldest=saved.keys().next().value;
     used-=saved.get(oldest).bytes;saved.delete(oldest);
    }
    saved.set(key,{chunks,bytes});used+=bytes;
   }
   function remember(data){
    // The ArrayBuffer in the reply is transferred (and therefore detached).
    const blob=data instanceof Blob;
    last=(blob?data.size:data.byteLength)<=archiveLimit?{signature,data:blob?data:data.slice()}:null;
   }
   return {stats,block,remember};
  }catch{return null;}
 };
}
