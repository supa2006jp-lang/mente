// Both ends own independent comparison data. IDs are only handles on this
// worker connection. Never accept one until its buffer was acknowledged.
function budget(){
 const memory=globalThis.navigator?.deviceMemory??4;
 return (memory>=8?32:memory>=4?16:4)*1024**2;
}
const bytes=data=>typeof data==='string'?data.length*2:data.byteLength;
const clone=data=>typeof data==='string'?data:data.slice();
function signature(key,a){
 if(key==='brep')return typeof a==='string'&&a.length>=4096?'b:'+a.length+':'+a.slice(-24):null;
 if(!(a?.length>=512))return null;
 const type=Array.isArray(a)?(key==='vertices'?'Float64Array':'Uint32Array'):a.constructor?.name;
 if(!['Float64Array','Float32Array','Uint32Array','Uint16Array','Uint8Array'].includes(type))return null;
 const first=a[0],mid=a[a.length>>1],last=a[a.length-1];
 return [first,mid,last].every(Number.isFinite)?[key,type,a.length,first,mid,last].join(':'):null;
}
function equal(a,b){
 if(typeof a==='string')return a===b;
 if(a.length!==b.length||!Array.isArray(a)&&a.constructor!==b.constructor)return false;
 for(let i=0;i<b.length;i++)if(!Object.is(a[i],b[i]))return false;
 return true;
}

export function exportGeometrySender({capacity=budget(),limit=384,idle=90000}={}){
 let serial=0,timer;
 const acknowledged=new Map();
 function clear(){clearTimeout(timer);acknowledged.clear();}
 function begin(){
  const known=new Map(),planned=new Map(),seen=new Set();
  for(const [token,row] of acknowledged){
   if(!known.has(row.key))known.set(row.key,[]);
   known.get(row.key).push([token,row.value]);
  }
  const references=[],store=[];
  let remaining=capacity,savedBytes=0;
  function lookup(part,field,source,plain){
   const key=signature(field,source);
   if(!key)return false;
   // Bound worst-case scans of similarly sized, different arrays.
   const candidates=known.get(key);
   if(!candidates)return false;
   for(let i=candidates.length-1;i>=Math.max(0,candidates.length-8);i--){
    const [token,prior]=candidates[i];
    if(!equal(source,prior))continue;
    delete part[field];
    references.push([part,field,token,plain&&Array.isArray(source)]);
    savedBytes+=bytes(prior);return true;
   }
   return false;
  }
  function remember(field,data){
   if(!data||seen.has(data)||planned.size>=limit||bytes(data)>remaining)return;
   const key=signature(field,data);
   if(!key)return;
   const token=++serial;
   seen.add(data);remaining-=bytes(data);
   planned.set(token,{key,value:clone(data)});
   store.push([token,data]);
  }
  function acknowledge(tokens){
   // Keep only data that was confirmed to still be resident after eviction.
   if(!Array.isArray(tokens)){clear();return;}
   const prior=new Map(acknowledged);
   clear();
   let left=capacity;
   for(const token of tokens){
    const item=planned.get(token)||prior.get(token);
    if(!item||bytes(item.value)>left||acknowledged.size>=limit)continue;
    left-=bytes(item.value);
    acknowledged.set(token,item);
   }
   if(acknowledged.size){timer=setTimeout(clear,idle);timer.unref?.();}
  }
  return {lookup,remember,acknowledge,wire:{references,store},get savedBytes(){return savedBytes;}};
 }
 return {begin,clear};
}

export function exportGeometryReceiver({capacity=budget(),limit=384}={}){
 const values=new Map();
 let size=0;
 function restore({wire}){
  const {references,store}=wire.geometry;
  // Restore all references before admitting any new data: a newly cached
  // entry can displace an old one which is still needed in this packet.
  for(const [part,key,token,plain] of references){
   const value=values.get(token);
   if(value===undefined)return false;
   values.delete(token);values.set(token,value);
   if(plain)wire.chunks.push([part,key,value]);
   else part[key]=clone(value);
  }
  for(const [token,value] of store){
   const n=bytes(value);
   if(!n||n>capacity||limit<1||values.has(token))continue;
   while(values.size>=limit||size+n>capacity){
    const id=values.keys().next().value;
    size-=bytes(values.get(id));values.delete(id);
   }
   values.set(token,clone(value));size+=n;
  }
  delete wire.geometry;
  return true;
 }
 return {restore,acknowledge:()=>[...values.keys()]};
}
