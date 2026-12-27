import {sameValue} from './document-values.js';

// Undo steps share only *owned snapshots*, never a mutable array in the
// editor. An independent outer array remains the key for workflow, dimensions
// and formulas, including two successive changes of visibility alone.
function delta(value,prior){
 if(Object.is(value,prior))return prior;
 if(!value||typeof value!=='object')return value;
 if(!prior||typeof prior!=='object'||Object.getPrototypeOf(value)!==Object.getPrototypeOf(prior)){
  if(value.cadResult||Array.isArray(value.outputs))return ownedProjectCopy([value])[0];
  return value.length>=512&&numericMeshArray(value)?value.slice():structuredClone(value);
 }
 if(Array.isArray(value)){
  // Mesh arrays dominate history size. Scan once and allocate only on change.
  if(!value.length||typeof value[0]==='number'){
   if(sameValue(value,prior))return prior;
   return value.length>=512&&numericMeshArray(value)?value.slice():structuredClone(value);
  }
  let changed=value.length!==prior.length;
  const result=new Array(value.length);
  for(let i=0;i<value.length;i++){
   if(!(i in value)){if(i in prior)changed=true;continue;}
   const child=delta(value[i],prior[i]);
   if(!(i in prior)||!Object.is(child,prior[i]))changed=true;
   result[i]=child;
  }
  return changed?result:prior;
 }
 if(Object.getPrototypeOf(value)!==Object.prototype)return sameValue(value,prior)?prior:structuredClone(value);
 const keys=Object.keys(value);
 let changed=keys.length!==Object.keys(prior).length;
 const result={};
 for(const key of keys){
  if(key==='__proto__')return structuredClone(value);
  const child=delta(value[key],prior[key]);
  result[key]=child;
  if(!Object.hasOwn(prior,key)||!Object.is(child,prior[key]))changed=true;
 }
 return changed?result:prior;
}
function share(features,prior){
 // Restoring into a blank editor (or taking its first history snapshot)
 // has no common records to compare. Keep all copied data privately owned.
 if(!prior?.length)return ownedProjectCopy(features);
 const byId=new Map(prior?.map(f=>[f.id,f]));
 return features.map(f=>delta(f,byId.get(f.id)));
}
export const captureHistory=(features,previous)=>share(features,previous);
// Reuse unchanged live buffers when restoring. Anything changed comes from
// a fresh copy, so no renderer or editor can write back into the undo stack.
export const restoreHistory=(snapshot,live)=>share(snapshot,live);

// Editing a dimension or a command replaces complete result meshes. Those
// paths never edit vertex data in place or transfer ownership to a worker.
// Keep their large numeric arrays and BREP strings, but give the plan its own output records,
// parameters, sketch points and face metadata. Do not use for snapshots,
// export, mesh editing or any API that hands mutable data to callers.
const meshFields=['vertices','normals','triangles','brep'];
export function separateMeshBuffers(features){
 const stripped=new Map(),buffers=[];
 function record(source){
  if(!source||typeof source!=='object')return source;
  if(stripped.has(source))return stripped.get(source);
  const item={...source};stripped.set(source,item);
  if(source.cadResult)item.cadResult=record(source.cadResult);
  if(Array.isArray(source.outputs))item.outputs=source.outputs.map(output);
  return item;
 }
 function output(source){
  if(!source||typeof source!=='object')return source;
  const item={...source};
  for(const field of meshFields){
   const data=source[field];
   if(data?.length>=512&&(typeof data==='string'||Array.isArray(data)||ArrayBuffer.isView(data))){
    item[field]=undefined;
    buffers.push([item,field,data]);
   }
  }
  if(Array.isArray(source.threadSource?.features)){
   item.threadSource={...source.threadSource,features:source.threadSource.features.map(record)};
  }
  return item;
 }
 return {features:features.map(record),buffers};
}

export function copyHistoryForEdit(features){
 const {features:plan,buffers}=separateMeshBuffers(features);
 if(!buffers.length)return structuredClone(plan);
 // Clone the owner references in the same pass, including nested thread
 // sources. This keeps aliases intact without placeholder keys in the model.
 const [next,owners]=structuredClone([plan,buffers.map(([owner])=>owner)]);
 for(let i=0;i<buffers.length;i++)owners[i][buffers[i][1]]=buffers[i][2];
 return next;
}

// A numeric loop also detects missing slots that Array.every would skip.
function numericMeshArray(values){
 if(!Array.isArray(values))return false;
 for(let i=0;i<values.length;i++)if(typeof values[i]!=='number')return false;
 return true;
}

// File loads and drafts need their own mutable data. Slice dense numeric
// arrays directly instead of sending millions of numbers through the generic
// structured clone algorithm. Duplicate body references stay aliases.
export function ownedProjectCopy(input,{adopt}={}){
 const list=Array.isArray(input),source=list?input:input.features;
 if(!Array.isArray(source))return structuredClone(input);
 const {features,buffers}=separateMeshBuffers(source);
 const plan=list?features:{...input,features};
 if(!buffers.length)return structuredClone(plan);
 const [copy,owners]=structuredClone([plan,buffers.map(([owner])=>owner)]);
 const seen=new Map();
 for(const [i,[,field,value]] of buffers.entries()){
  // A verified, unshared opening buffer can change owners exactly once.
  // Drafts, history, and ordinary copies always use the independent path.
  if(!seen.has(value)&&adopt?.delete(value))seen.set(value,value);
  if(!seen.has(value)){
   const simple=numericMeshArray(value);
   seen.set(value,typeof value==='string'?value:simple?value.slice():structuredClone(value));
  }
  owners[i][field]=seen.get(value);
 }
 return copy;
}
