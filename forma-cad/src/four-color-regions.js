// One topology per body. Weld duplicated display vertices at CAD seams, then
// connect triangles across a shared edge. A vertex contact alone is insufficient.
function bodyTopology(parts){
 const offsets=new Map(),chunks=[],vertices=new Map();
 let total=0;
 for(const part of parts){offsets.set(part.paintIndex,total);chunks.push({part,start:total});total+=part.triangles.length/3;}
 const owners=new Uint32Array(total),neighbors=new Int32Array(3*total).fill(-1);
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
     const key=Math.min(a,b)*stride+Math.max(a,b),first=firstEdge.get(key);
     if(first===undefined)firstEdge.set(key,at);
     else{neighbors[at]=neighbors[first]===-1?first:neighbors[first];neighbors[first]=at;}
    }
    a=b;
   }
  }
 }
 const sourceRegions=Array(total);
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
    if(!seen[f]&&match(f)){seen[f]=mark;faces.push(f);}
   }
  }
  return faces;
 }
 function regionAt(index,face){
  const start=offsets.get(index),seed=start+face;
  if(!Number.isInteger(face)||face<0||start===undefined||chunks[owners[seed]]?.part.paintIndex!==index)return null;
  if(sourceRegions[seed])return sourceRegions[seed];
  const region={id:parts[0].id,color:sourceColor(seed),runs:[]};
  const faces=walk(seed,region,sourceRegions,f=>sourceColor(f)===region.color);
  faces.sort((a,b)=>a-b);
  for(const f of faces){
   const {part,start}=chunks[owners[f]],local=f-start,prev=region.runs.at(-1);
   if(prev?.index===part.paintIndex&&prev.start+prev.count===local)prev.count++;
   else region.runs.push({index:part.paintIndex,start:local,count:1});
  }
  return region;
 }
 function measure(faces,slots){
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  let area=0,perimeter=0;
  const normal=[0,0,0];
  for(const f of faces){
   const {part,start}=chunks[owners[f]],i=(f-start)*3,t=part.triangles,v=part.vertices;
   const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;
   const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],u=v[c]-v[a],q=v[c+1]-v[a+1],w=v[c+2]-v[a+2];
   const nx=y*w-z*q,ny=z*u-x*w,nz=x*q-y*u;
   area+=Math.hypot(nx,ny,nz)/2;normal[0]+=nx;normal[1]+=ny;normal[2]+=nz;
   for(let e=0;e<3;e++){
    const j=3*t[i+e],edge=3*f+e;
    for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[j+k]);hi[k]=Math.max(hi[k],v[j+k]);}
    let shared=false;
    for(let n=neighbors[edge];n>=0&&n!==edge;n=neighbors[n])if(slots[Math.floor(n/3)]===slots[f]){shared=true;break;}
    if(shared)continue;
    const k=3*t[i+(e+1)%3];perimeter+=Math.hypot(v[j]-v[k],v[j+1]-v[k+1],v[j+2]-v[k+2]);
   }
  }
  // Equivalent rectangle's narrow dimension. The circular limit is its
  // diameter. A closed single-colour shell has no colour boundary.
  const half=perimeter/2,span=hi.map((n,i)=>n-lo[i]).sort((a,b)=>a-b);
  const width=half>0?2*area/(half+Math.sqrt(Math.max(0,half*half-4*area))):span[1];
  const length=Math.hypot(...normal);
  return {lo,hi,width,direction:length>area*.05?normal.map(n=>n/length):null};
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
   if(measured.width>0)found.push({id:parts[0].id,slot,...measured});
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
 return {ids:groups.keys.bind(groups),regionAt:(id,index,face)=>groups.has(id)?topology(id).regionAt(index,face):null,
  details:(id,paint)=>topology(id).details(paint)};
}

export function paintedRegionFaces(parts,regions,limit){
 const faceSlots=new Map(),partPaint=new Map(),paintedBodies=new Set();
 for(const [region,rawSlot] of regions){
  paintedBodies.add(region.id);
  const slot=Math.min(rawSlot,limit-1);
  for(const {index,start,count} of region.runs){
   const part=parts[index],source=part.sourcePart??index;
   if(!faceSlots.has(index))faceSlots.set(index,new Int8Array(part.triangles.length/3).fill(-1));
   faceSlots.get(index).fill(slot,start,start+count);
   if(!partPaint.has(source))partPaint.set(source,[]);
   partPaint.get(source).push({start:(part.faceStart??0)+start,count,slot});
  }
 }
 return {faceSlots,partPaint,paintedBodies};
}
