// Mesh audit tables use numeric buffers. The hash only picks a bucket: every
// match is checked against the actual coordinates or vertex indices.
const buckets=n=>new Uint32Array(2**Math.ceil(Math.log2(Math.max(4,n*1.5))));
function hash(a,b,c=0){
 const h=Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791);
 return h^(h>>>16);
}

export function indexMeshVertices(input,roundToStl=false){
 const count=input.length/3,slots=buckets(count),map=new Uint32Array(count);
 const points=roundToStl?new Float32Array(input.length):[];
 const values=new Float64Array(3),words=new Uint32Array(values.buffer);
 let size=0;
 for(let i=0;i<input.length;i+=3){
  let x=input[i],y=input[i+1],z=input[i+2];
  if(roundToStl){x=Math.fround(x);y=Math.fround(y);z=Math.fround(z);}
  if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z)||
    !roundToStl&&(!Number.isFinite(Math.fround(x))||!Number.isFinite(Math.fround(y))||!Number.isFinite(Math.fround(z))))return null;
  // As with the old coordinate strings, -0 and 0 are the same location.
  values[0]=x||0;values[1]=y||0;values[2]=z||0;
  let slot=hash(words[0]^words[1],words[2]^words[3],words[4]^words[5])&(slots.length-1);
  while(slots[slot]){
   const j=(slots[slot]-1)*3;
   if(points[j]===x&&points[j+1]===y&&points[j+2]===z)break;
   slot=(slot+1)&(slots.length-1);
  }
  if(!slots[slot]){
   const j=size*3;
   points[j]=x;points[j+1]=y;points[j+2]=z;
   slots[slot]=++size;
  }
  map[i/3]=slots[slot]-1;
 }
 return {points,map};
}
export function validMeshIndex(i,count){return Number.isInteger(i)&&i>=0&&i<count;}
export function zeroArea(p,a,b,c){
 a*=3;b*=3;c*=3;
 const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2];
 const vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2];
 return uy*vz-uz*vy===0&&uz*vx-ux*vz===0&&ux*vy-uy*vx===0;
}

// For an already indexed mesh, keep just the offset of the first directed
// edge in each bucket. A negative offset marks an opposite pair. Matching
// third vertices would mean the two faces are duplicates with reversed winding.
const nextEdge=i=>i%3===2?i-2:i+1;
export function pairedMeshEdges(indices){
 const pairs=indices.length/2;
 if(!Number.isInteger(pairs)||!pairs)return false;
 const slots=new Int32Array(buckets(pairs).buffer),mask=slots.length-1;
 let size=0;
 for(let i=0;i<indices.length;i++){
  const a=indices[i],b=indices[nextEdge(i)];
  let slot=hash(Math.min(a,b),Math.max(a,b))&mask;
  while(slots[slot]){
   const j=Math.abs(slots[slot])-1,x=indices[j],y=indices[nextEdge(j)];
   if(a===x&&b===y)return false;
   if(a===y&&b===x){
    if(slots[slot]<0||indices[nextEdge(nextEdge(i))]===indices[nextEdge(nextEdge(j))])return false;
    slots[slot]=-slots[slot];
    break;
   }
   slot=(slot+1)&mask;
  }
  if(!slots[slot]){
   if(++size>pairs)return false;
   slots[slot]=i+1;
  }
 }
 // With at most two visits per edge, this also rules out any open edges.
 return size===pairs;
}

// Preserve first-seen order for the highlighted edges and component walk.
export class MeshEdges{
 constructor(indexCount,components=false){
  this.size=0;
  this.slots=buckets(indexCount);
  this.a=new Uint32Array(indexCount);
  this.b=new Uint32Array(indexCount);
  this.count=new Uint32Array(indexCount);
  this.sign=new Int32Array(indexCount);
  if(components){
   this.first=new Uint32Array(indexCount);
   this.second=new Uint32Array(indexCount);
  }
 }
 // The 3MF precision check visits at most the same number of indices
 // as the native check. Rebuild the edges after rounding using its storage.
 reset(){
  this.slots.fill(0);
  this.count.fill(0,0,this.size);
  this.sign.fill(0,0,this.size);
  this.size=0;
  return this;
 }
 add(x,y,face){
  const a=Math.min(x,y),b=Math.max(x,y),slots=this.slots;
  let slot=hash(a,b)&(slots.length-1);
  while(slots[slot]){
   const i=slots[slot]-1;
   if(this.a[i]===a&&this.b[i]===b)break;
   slot=(slot+1)&(slots.length-1);
  }
  if(!slots[slot]){
   this.a[this.size]=a;this.b[this.size]=b;
   slots[slot]=++this.size;
  }
  const i=slots[slot]-1;
  if(this.first){
   if(this.count[i]===0)this.first[i]=face;
   else if(this.count[i]===1)this.second[i]=face;
  }
  this.count[i]++;this.sign[i]+=x<y?1:-1;
 }
}

// Store an index into the original triangle array instead of a string or a
// second copy of each face. Reversed windings still count as duplicates.
export function duplicateFaces(indices,map){
 const slots=buckets(indices.length/3);
 return (offset,x,y,z)=>{
  const a=Math.min(x,y,z),c=Math.max(x,y,z),b=x+y+z-a-c;
  let slot=hash(a,b,c)&(slots.length-1);
  while(slots[slot]){
   const i=slots[slot]-1,u=map[indices[i]],v=map[indices[i+1]],w=map[indices[i+2]];
   if(Math.min(u,v,w)===a&&Math.max(u,v,w)===c&&u+v+w===x+y+z)return true;
   slot=(slot+1)&(slots.length-1);
  }
  slots[slot]=offset+1;
  return false;
 };
}