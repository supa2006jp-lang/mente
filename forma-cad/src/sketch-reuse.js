import {cadPosition} from './cad-coordinates.js';

// Replacing an attribute/array can reset its version to zero. Include both
// identity and version, the precise position source and the world transform.
const identities=new WeakMap();
let serial=0;
function identity(item){
 if(!item)return null;
 if(!identities.has(item))identities.set(item,++serial);
 return identities.get(item);
}
function stamp(attr){
 return attr&&[identity(attr),identity(attr.array),attr.count,attr.version??attr.data?.version];
}
export function sketchMeshStamp(mesh,id=mesh.userData.bodyId){
 const g=mesh.geometry;
 return JSON.stringify([id,identity(g),stamp(cadPosition(g)),stamp(g.index),mesh.matrixWorld.elements]);
}

// Keep independent planes, regions and section triangles in a bounded LRU.
// Only owned results are returned to interactive tools. The worker already
// gets an independent copy at the postMessage boundary.
export function createSketchReuse({budget=16*1024*1024,limit=384,isolated=false}={}){
 const entries=new Map(),hits={},misses={};
 let bytes=0;
 function memo(kind,key,create,estimate,mutable=false){
  const k=kind+'|'+key;
  let row=entries.get(k);
  if(row){
   hits[kind]=(hits[kind]||0)+1;
   entries.delete(k);entries.set(k,row);
  }else{
   misses[kind]=(misses[kind]||0)+1;
   const value=create();
   const size=256+2*k.length+estimate(value);
   if(size>budget||!Number.isFinite(size)||!limit)return value;
   row={value,size};entries.set(k,row);bytes+=size;
   while(bytes>budget||entries.size>limit){
    const first=entries.keys().next().value;
    bytes-=entries.get(first).size;entries.delete(first);
   }
  }
  return mutable&&!isolated?structuredClone(row.value):row.value;
 }
 return {memo,stats:()=>({hits:{...hits},misses:{...misses},bytes,count:entries.size}),clear(){entries.clear();bytes=0;}};
}

// Split only at empty X intervals. A nested hole or a crossing/dangling line
// stays with its neighbours, and left-to-right traversal is unchanged.
export function separateSketchBands(segments,epsilon){
 const bounds=new Map();
 let gap=.0002;
 for(const {a,b,sourceId} of segments){
  const box=bounds.get(sourceId)||{min:Infinity,max:-Infinity};
  box.min=Math.min(box.min,a[0],b[0]);box.max=Math.max(box.max,a[0],b[0]);
  gap=Math.max(gap,epsilon*(Math.abs(a[0]-b[0])+2));
  bounds.set(sourceId,box);
 }
 const bands=[];
 let end=-Infinity;
 for(const box of [...bounds.values()].sort((a,b)=>a.min-b.min)){
  if(box.min>end+gap)bands.push([]);
  end=Math.max(end,box.max);
  box.band=bands.at(-1);
 }
 for(const s of segments)bounds.get(s.sourceId).band.push(s);
 return bands;
}
