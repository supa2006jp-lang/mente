import {colorRuns} from './paint-ranges.js';
// One topology per body. Weld duplicated display vertices at CAD seams, then
// connect triangles across a shared edge. A vertex contact alone is insufficient.
function bodyTopology(parts){
 const offsets=new Map(),chunks=[],vertices=new Map();
 let total=0;
 for(const part of parts){offsets.set(part.paintIndex,total);chunks.push({part,start:total});total+=part.triangles.length/3;}
 const owners=new Uint32Array(total),neighbors=new Int32Array(3*total).fill(-1),forward=new Uint8Array(3*total);
 const firstEdge=new Map(),stride=3*total+1;
 for(const [chunk,{part,start}] of chunks.entries()){
  const {vertices:v,triangles:t}=part,local=new Map();
  function vertex(i){
   if(local.has(i))return local.get(i);
   const at=i*3,key=Math.round(v[at]*1e6)+','+Math.round(v[at+1]*1e6)+','+Math.round(v[at+2]*1e6);
   if(!vertices.has(key))vertices.set(key,vertices.size);
   const id=vertices.get(key);local.set(i,id);return id;
  }
  for(let i=0;i<t.length;i+=3){
   const f=start+i/3;owners[f]=chunk;
   let a=vertex(t[i]);
   for(let edge=0;edge<3;edge++){
    const b=vertex(t[i+(edge+1)%3]),at=3*f+edge;
    if(a!==b){
     forward[at]=a<b?1:0;
     const key=Math.min(a,b)*stride+Math.max(a,b),first=firstEdge.get(key);
     if(first===undefined)firstEdge.set(key,at);
     else{neighbors[at]=neighbors[first]===-1?first:neighbors[first];neighbors[first]=at;}
    }
    a=b;
   }
  }
 }
 const sourceRegions=Array(total);
 let cachedAngle,foldRegions,normals;
 function faceNormals(){
  const result=new Float32Array(3*total);
  for(const {part,start} of chunks){
   const v=part.vertices,t=part.triangles;
   for(let i=0;i<t.length;i+=3){
    const a=3*t[i],b=3*t[i+1],c=3*t[i+2];
    const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],u=v[c]-v[a],q=v[c+1]-v[a+1],w=v[c+2]-v[a+2];
    const nx=y*w-z*q,ny=z*u-x*w,nz=x*q-y*u,length=Math.hypot(nx,ny,nz);
    if(length>0)result.set([nx/length,ny/length,nz/length],3*start+i);
   }
  }
  return result;
 }
 function sourceColor(f){
  const {part,start}=chunks[owners[f]];
  return (part.faceColors?.[f-start]??part.color).toLowerCase();
 }
 function walk(seed,mark,seen,match){
  const faces=[seed];seen[seed]=mark;
  for(let i=0;i<faces.length;i++)for(let e=0;e<3;e++){
   const edge=faces[i]*3+e;
   for(let other=neighbors[edge];other>=0&&other!==edge;other=neighbors[other]){
    const f=Math.floor(other/3);
    if(!seen[f]&&match(f,faces[i],edge,other)){seen[f]=mark;faces.push(f);}
   }
  }
  return faces;
 }
 function faceRuns(faces){
  const runs=[];
  faces.sort((a,b)=>a-b);
  for(const f of faces){
   const {part,start}=chunks[owners[f]],local=f-start,prev=runs.at(-1);
   if(prev?.index===part.paintIndex&&prev.start+prev.count===local)prev.count++;
   else runs.push({index:part.paintIndex,start:local,count:1});
  }
  return runs;
 }
 function regionAt(index,face,angle){
  const start=offsets.get(index),seed=start+face;
  if(!Number.isInteger(face)||face<0||start===undefined||chunks[owners[seed]]?.part.paintIndex!==index)return null;
  const limited=Number.isFinite(angle);
  if(limited&&angle!==cachedAngle){cachedAngle=angle;foldRegions=Array(total);normals??=faceNormals();}
  const cache=limited?foldRegions:sourceRegions;
  if(cache[seed])return cache[seed];
  const region={id:parts[0].id,color:sourceColor(seed),runs:[]};
  const threshold=limited?Math.cos(angle*Math.PI/180):0;
  const faces=walk(seed,region,cache,(f,from,e,n)=>{
   if(sourceColor(f)!==region.color)return false;
   if(!limited)return true;
   const i=3*f,j=3*from,sign=forward[e]===forward[n]?-1:1;
   const dot=sign*(normals[i]*normals[j]+normals[i+1]*normals[j+1]+normals[i+2]*normals[j+2]);
   if(angle===0){
    const k=3*seed;
    return dot>=1-1e-7&&Math.abs(normals[i]*normals[k]+normals[i+1]*normals[k+1]+normals[i+2]*normals[k+2])>=1-1e-7;
   }
   return dot>threshold+1e-7;
  });
  region.runs=faceRuns(faces);
  return region;
 }
 function measure(faces,slots){
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  let area=0,perimeter=0;
  const normal=[0,0,0],borders=new Map();
  for(const f of faces){
   const {part,start}=chunks[owners[f]],i=(f-start)*3,t=part.triangles,v=part.vertices;
   const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;
   const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],u=v[c]-v[a],q=v[c+1]-v[a+1],w=v[c+2]-v[a+2];
   const nx=y*w-z*q,ny=z*u-x*w,nz=x*q-y*u;
   area+=Math.hypot(nx,ny,nz)/2;normal[0]+=nx;normal[1]+=ny;normal[2]+=nz;
   for(let e=0;e<3;e++){
    const j=3*t[i+e],edge=3*f+e;
    for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[j+k]);hi[k]=Math.max(hi[k],v[j+k]);}
    let shared=false,otherMask=0;
    for(let n=neighbors[edge];n>=0&&n!==edge;n=neighbors[n]){
     const other=slots[Math.floor(n/3)];if(other===slots[f])shared=true;else otherMask|=1<<other;
    }
    if(shared&&!otherMask)continue;
    const k=3*t[i+(e+1)%3],length=Math.hypot(v[j]-v[k],v[j+1]-v[k+1],v[j+2]-v[k+2]);
    if(!shared)perimeter+=length;
    for(let slot=0;otherMask;slot++,otherMask>>>=1)if(otherMask&1)borders.set(slot,(borders.get(slot)??0)+length);
   }
  }
  // Equivalent rectangle's narrow dimension. The circular limit is its
  // diameter. A closed single-colour shell has no colour boundary.
  const half=perimeter/2,span=hi.map((n,i)=>n-lo[i]).sort((a,b)=>a-b);
  const width=half>0?2*area/(half+Math.sqrt(Math.max(0,half*half-4*area))):span[1];
  const length=Math.hypot(...normal);
  return {lo,hi,width,neighbors:[...borders.keys()].sort((a,b)=>borders.get(b)-borders.get(a)||a-b),direction:length>area*.05?normal.map(n=>n/length):null};
 }
 function details(paint){
  const slots=new Int8Array(total),seen=new Uint8Array(total),found=[];
  for(const {part,start} of chunks){
   const overrides=paint.faceSlots.get(part.paintIndex),body=paint.bodySlots.get(part.id);
   for(let i=0;i<part.triangles.length/3;i++){
    const value=overrides?.[i];slots[start+i]=value>=0?value:body??paint.sourceSlots.get(sourceColor(start+i));
   }
  }
  for(let f=0;f<total;f++)if(!seen[f]){
   const slot=slots[f],faces=walk(f,1,seen,i=>slots[i]===slot);
   const measured=measure(faces,slots);
   if(measured.width>0)found.push({id:parts[0].id,slot,runs:faceRuns(faces),revision:paint.revision,...measured});
  }
  return found;
 }
 return {regionAt,details};
}

export function createColorRegions(parts){
 const groups=new Map(),cache=new Map();
 for(const part of parts){
  if(!groups.has(part.id))groups.set(part.id,[]);
  groups.get(part.id).push(part);
 }
 function topology(id){if(!cache.has(id))cache.set(id,bodyTopology(groups.get(id)));return cache.get(id);}
 return {ids:groups.keys.bind(groups),regionAt:(id,index,face,angle)=>groups.has(id)?topology(id).regionAt(index,face,angle):null,
  details:(id,paint)=>topology(id).details(paint)};
}

export function paintedRegionFaces(parts,regions,limit,lowerSlot=()=>-1,track){
 const faceSlots=new Map(),partPaint=new Map(),paintedBodies=new Set(),under=new Map(),brushMasks=new Map();
 const prior=track?.previous;
 let order=0;
 for(const [region,rawSlot] of regions){
  const shared=order++<track?.shared;
  paintedBodies.add(region.id);
  const slot=Math.min(rawSlot,limit-1);
  const targets=new Map();
  for(const run of region.runs){if(!targets.has(run.index))targets.set(run.index,[]);targets.get(run.index).push(run);}
  for(const [index,runs] of targets){
   const part=parts[index],ranges=track?.ranges.get(index),before=prior?.faceSlots.get(index);
   if(before&&ranges&&(!ranges.length||track.append)){
    if(!faceSlots.has(index)){
     const copy=a=>ranges.length?a.slice():a;
     faceSlots.set(index,copy(before));
     under.set(index,copy(prior.under.get(index)));
     brushMasks.set(index,copy(prior.brushMasks.get(index)));
    }
    if(!ranges.length||shared)continue;
   }
   if(!faceSlots.has(index))faceSlots.set(index,new Int8Array(part.triangles.length/3).fill(-1));
   const values=faceSlots.get(index);
   if(!under.has(index)){
    const lower=new Int8Array(values.length).fill(-1),mask=new Uint8Array(values.length);
    part.brushUnderlay?.forEach((color,i)=>{if(color){const value=lowerSlot(part,color);if(value>=0){mask[i]=1;lower[i]=value;}}});
    under.set(index,lower);brushMasks.set(index,mask);
   }
   const lower=under.get(index),mask=brushMasks.get(index),limit=runs[0].limit??part.brushBaseCount??values.length;
   function fill(start,end){
    if(region.tool==='erase'){values.set(lower.subarray(start,end),start);mask.fill(0,start,end);}
    else{values.fill(slot,start,end);mask.fill(region.tool==='brush'?1:0,start,end);if(region.tool!=='brush')lower.fill(slot,start,end);}
   }
   for(const {start,count} of runs)fill(start,start+count);
   if(limit<values.length&&part.brushParents){
    const marked=new Uint8Array(values.length);
    for(const {start,count} of runs)marked.fill(1,start,start+count);
    for(let i=limit;i<values.length;i++)if(marked[part.brushParents[i-part.brushBaseCount]]){marked[i]=1;fill(i,i+1);}
   }
  }
 }
 // Different crease angles and output-colour islands can overlap. Persist
 // exactly the last stroke on each face in both the native and 3MF paths.
 const offsets=new Map(),totals=new Map(),refined=new Set(parts.filter(p=>p.brushSteps?.length).map(p=>p.sourcePart??p.paintIndex));
 for(const [i,p] of parts.entries()){const src=p.sourcePart??i;if(!refined.has(src))continue;const start=totals.get(src)??0;offsets.set(i,start);totals.set(src,start+p.triangles.length/3);}
 const encoded=new Map();
 for(const [index,slots] of faceSlots){
  const part=parts[index],source=part.sourcePart??index;
  if(!partPaint.has(source))partPaint.set(source,[]);
  const runs=partPaint.get(source),base=offsets.get(index)??part.faceStart??0;
  const segments=colorRuns(slots.length,i=>slots[i],prior?.encoded.get(index)??[],track?.ranges.get(index));
  encoded.set(index,segments);
  for(const {start,count,value} of segments)runs.push({start:base+start,count,slot:value});
 }
 const layers={faceSlots,partPaint,paintedBodies,brushMasks,under};
 if(track){
  const faceChanges=new Map();
  for(const [index,ranges] of track.ranges){
   faceChanges.set(index,{from:prior.faceSlots.get(index),to:faceSlots.get(index),ranges});
  }
  layers.faceChanges=faceChanges;
  track.commit({...layers,encoded});
 }
 return layers;
}
