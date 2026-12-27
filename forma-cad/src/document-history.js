import {sameValue} from './document-values.js';

// Undo steps share only *owned snapshots*, never a mutable array in the
// editor. An independent outer array remains the key for workflow, dimensions
// and formulas, including two successive changes of visibility alone.
function delta(value,prior){
 if(Object.is(value,prior))return prior;
 if(!value||typeof value!=='object')return value;
 if(!prior||typeof prior!=='object'||Object.getPrototypeOf(value)!==Object.getPrototypeOf(prior))return structuredClone(value);
 if(Array.isArray(value)){
  // Mesh arrays dominate history size. Scan once and allocate only on change.
  if(!value.length||typeof value[0]==='number')return sameValue(value,prior)?prior:structuredClone(value);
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
 const byId=new Map(prior?.map(f=>[f.id,f]));
 return features.map(f=>delta(f,byId.get(f.id)));
}
export const captureHistory=(features,previous)=>share(features,previous);
// Reuse unchanged live buffers when restoring. Anything changed comes from
// a fresh copy, so no renderer or editor can write back into the undo stack.
export const restoreHistory=(snapshot,live)=>share(snapshot,live);
