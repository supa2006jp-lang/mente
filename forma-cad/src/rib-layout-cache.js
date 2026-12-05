import * as R from 'replicad';
const cache=new Map(),LIMIT=64*1024*1024;let bytes=0;
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().filter(k=>v[k]!==undefined).map(k=>[k,canonical(v[k])])):v;
export function clearLayoutGroupCache(){cache.clear();bytes=0;}
export function cachedLayoutGroup(bodies,spec,compute,{enabled=true,onCheckpoint}={}){
 const parameters={...spec};delete parameters.id;delete parameters.cacheAid;delete parameters.previewRib;
 const key='manual-contact-v3\n'+JSON.stringify(canonical(parameters))+'\n'+[...bodies].sort(([a],[b])=>a.localeCompare(b)).map(([id,s])=>id+'\n'+s.serialize()).join('\n');const old=enabled?cache.get(key):null;
 if(old){cache.delete(key);cache.set(key,old);return {...structuredClone(old.payload),shape:R.deserializeShape(old.brep).asShape3D(),cacheHit:true};}
 const result=compute(),{shape,...payload}=result;
 if(enabled){const brep=shape.serialize(),copy=structuredClone(payload),size=(key.length+brep.length+JSON.stringify(copy).length)*2;if(size<=LIMIT){const entry={key,brep,payload:copy,size};cache.set(key,entry);bytes+=size;onCheckpoint?.(entry);while(bytes>LIMIT||cache.size>48){const first=cache.keys().next().value;bytes-=cache.get(first).size;cache.delete(first);}}}
 return {...result,cacheHit:false};
}

export function restoreLayoutGroupCache(entries=[]){for(const entry of entries){if(!entry||typeof entry.key!=='string'||typeof entry.brep!=='string'||!entry.payload)continue;const size=(entry.key.length+entry.brep.length+JSON.stringify(entry.payload).length)*2;if(size>LIMIT)continue;const old=cache.get(entry.key);if(old)bytes-=old.size;cache.delete(entry.key);cache.set(entry.key,{...entry,size});bytes+=size;while(bytes>LIMIT||cache.size>48){const key=cache.keys().next().value;bytes-=cache.get(key).size;cache.delete(key);}}}
