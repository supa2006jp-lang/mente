// During a load the public document must keep ordinary, mutable JSON arrays.
// A freshly transferred typed buffer can be moved once into the renderer.
// Weak references avoid pinning superseded or hidden geometry until a rebuild.
const incoming=new WeakMap(),reserved=new WeakSet();
// A verifier or a short-lived reuse entry may still own this exact snapshot.
// Do not hand it to the renderer where tools can modify its contents.
export function reserveMeshBuffer(buffer){reserved.add(buffer);}
export function offerMeshBuffer(values,buffer){
 if(typeof WeakRef==='function'&&values.length>=128&&buffer.byteLength===buffer.buffer.byteLength)
  incoming.set(values,new WeakRef(buffer));
}
export function takeMeshBuffer(values){
 const ref=incoming.get(values);
 if(!ref)return;
 incoming.delete(values);
 const array=ref.deref();
 if(!array||array.length!==values.length)return;
 // An input might have been edited between decoding and mounting.
 for(let i=0;i<array.length;i++)if(!Object.is(values[i],array[i]))return;
 return reserved.has(array)?array.slice():array;
}
