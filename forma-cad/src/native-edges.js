import * as THREE from 'three';

// Manifold native tessellations carry the owning face for every triangle.
// Weld display vertices once at the same precision as EdgesGeometry. Compare
// integer vertex pairs without producing multiple strings for each edge.
// Non-manifold, incomplete or degenerate inputs use the general path.
export function nativeOutline(geometry,angle){
 const pos=geometry.attributes.position,idx=geometry.index,groups=geometry.userData.faceGroups;
 if(!groups?.length||!(pos.array instanceof Float32Array)||pos.itemSize!==3||pos.isInterleavedBufferAttribute||
    pos.normalized||idx?.isInterleavedBufferAttribute||idx?.normalized||idx&&idx.itemSize!==1)return;
 const n=pos.count,len=idx?.count??n,xyz=pos.array,ix=idx?.array;
 if(!n||!len||len%3||n>3000000||len>6000000)return;
 let cursor=0;
 for(const {start,count} of groups){
  if(start!==cursor||count%3||count<0)return;
  cursor+=count;
 }
 if(cursor!==len)return;
 // Hash collisions are checked using all three rounded coordinates. One
 // duplicate links to the original id, never to a newly rounded position.
 const ids=new Uint32Array(n),next=new Uint32Array(n);
 const size=2**Math.ceil(Math.log2(n)),buckets=new Uint32Array(size);
 for(let i=0;i<n;i++){
  const j=i*3,x=Math.round(xyz[j]*1e4),y=Math.round(xyz[j+1]*1e4),z=Math.round(xyz[j+2]*1e4);
  const hash=Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791);
  const h=(hash^(hash>>>16))&(size-1);
  let link=buckets[h],visited=0;
  while(link){
   if(++visited>32)return;
   const p=(link-1)*3;
   if(x===Math.round(xyz[p]*1e4)&&y===Math.round(xyz[p+1]*1e4)&&z===Math.round(xyz[p+2]*1e4))break;
   link=next[link-1];
  }
  if(link)ids[i]=link-1;
  else{next[i]=buckets[h];buckets[h]=i+1;ids[i]=i;}
 }
 const open=new Map(),vertices=[],limit=Math.cos(THREE.MathUtils.DEG2RAD*angle);
 const tri=new THREE.Triangle(),aNormal=new THREE.Vector3(),bNormal=new THREE.Vector3();
 const vertex=i=>ix?ix[i]:i;
 function normal(i,out){
  return tri.setFromAttributeAndIndices(pos,vertex(i),vertex(i+1),vertex(i+2)).getNormal(out);
 }
 function add(i,j){
  const a=vertex(i)*3,b=vertex(j)*3;
  vertices.push(xyz[a],xyz[a+1],xyz[a+2],xyz[b],xyz[b+1],xyz[b+2]);
 }
 for(const group of groups){
  const end=group.start+group.count;
  for(let t=group.start;t<end;t+=3){
   for(let i=t;i<t+3;i++){
    const j=i===t+2?t:i+1,a=ids[vertex(i)],b=ids[vertex(j)];
    if(a===b||a===undefined||b===undefined)return;
    const key=Math.min(a,b)*n+Math.max(a,b);
    const edge=open.get(key);
    if(edge===undefined){open.set(key,{i,j,t,face:group.faceId,from:a});continue;}
    if(!edge||edge.from===a)return;
    if(edge.face!==group.faceId&&normal(t,aNormal).dot(normal(edge.t,bNormal))<=limit)add(i,j);
    open.set(key,null);
   }
  }
 }
 // Preserve segment order, including the unmatched edges of open shells.
 for(const edge of open.values())if(edge)add(edge.i,edge.j);
 return new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
}
