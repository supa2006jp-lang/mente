import * as THREE from 'three';
import {basisFor,worldPoint} from './frames.js';
import {planeCoordinates,sketchPoints} from './regions.js';
import {cadPosition} from './cad-coordinates.js';
import {solidVertexPoints} from './vertex-points.js';

const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const key=p=>p.map(v=>Math.round(v*1e6)).join(',');
const same=(a,b)=>gap(a,b)<1e-6;
const midpoint=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];

// Pair neighbouring references along either axis and in drawing order.
// Keep the number of possible repetitions linear even for a large drawing.
function patterns(sources){
 const result=[],rows=[],seen=new Set();
 for(const group of sources.values()){
  if(group.length<2)continue;
  const order=(i)=>(a,b)=>a.p[i]-b.p[i]||a.p[1-i]-b.p[1-i];
  for(const items of [group,[...group].sort(order(0)),[...group].sort(order(1))]){
   for(let i=1;i<items.length;i++){
    const a=items[i-1],b=items[i];
    if(gap(a.p,b.p)<.1)continue;
    const id=(a.edge?'line:':'point:')+[key(a.p),key(b.p)].sort().join('/');
    if(seen.has(id))continue;
    seen.add(id);
    result.push([a.p,b.p]);
    if(a.edge&&b.edge){
     const [p,q]=a.edge,[r,s]=b.edge;
     const aligned=(q[0]-p[0])*(s[0]-r[0])+(q[1]-p[1])*(s[1]-r[1])>0;
     result.push([p,aligned?r:s],[q,aligned?s:r]);
     // Unequal or staggered lines still have a common normal distance.
     // Restrict the guide to the span covered by both finite segments.
     const size=gap(p,q),unit=[(q[0]-p[0])/size,(q[1]-p[1])/size],n=[-unit[1],unit[0]];
     const along=(t,d)=>d[0]*(t[0]-p[0])+d[1]*(t[1]-p[1]);
     const lo=Math.max(0,along(aligned?r:s,unit)),hi=Math.min(size,along(aligned?s:r,unit));
     const offset=along(r,n);
     if(hi-lo>.1&&Math.abs(offset)>=.1&&Math.abs(along(s,n)-offset)<1e-6)rows.push({p,unit,n,lo,hi,offset});
    }
   }
  }
 }
 return {patterns:result,rows};
}

export function buildSnapReferences(features,bodies,basis,offset){
 const anchors=[],lines=[],circles=[],points=[],solids=[],sources=new Map();
 const matches={length:[],diameter:[],width:[],height:[]},seenCircles=new Set(),seenPoints=new Set();
 const uv=p=>[p.dot(basis.u),p.dot(basis.v)];
 const onPlane=p=>Math.abs(p.dot(basis.n)-offset)<1e-5;
 const addPoint=(p,kind)=>{
  const coords=uv(p),id=kind+key(coords);
  if(seenPoints.has(id))return;
  seenPoints.add(id);points.push({point:p,kind});
  if(kind!=='midpoint')anchors.push({p:coords,kind});
 };
 const source=(group,p,edge=null)=>{
  if(!sources.has(group))sources.set(group,[]);
  sources.get(group).push({p,edge});
 };
 const addCircle=(center,radius)=>{
  const id=key([...center,radius]);if(seenCircles.has(id)||!(radius>0))return;
  seenCircles.add(id);circles.push({center,radius});
  source('circle',center);
  const [x,y]=center;
  matches.diameter.push({size:2*radius,edge:[[x-radius,y],[x+radius,y]],label:'同じ直径'});
 };
 const line=(a,b,solid=false)=>{
  const length=gap(a,b);if(length<.00001)return;
  const unit=[(b[0]-a[0])/length,(b[1]-a[1])/length];
  const edge={a,b,length,unit,kind:solid?'solid':'sketch'};
  lines.push(edge);
  if(!solid)matches.length.push({size:length,edge:[a,b],label:'同じ長さ'});
  return edge;
 };
 for(const f of features){
  if(f.kind!=='sketch'||f.groupHidden)continue;
  const origin=new THREE.Vector3(f.x,f.y,f.z);
  if(Math.abs(Math.abs(basisFor(f).n.dot(basis.n))-1)>1e-7||!onPlane(origin))continue;
  if(['circle','ellipse','rect'].includes(f.profile))addPoint(origin,'center');
  if(f.profile==='circle'){addCircle(uv(origin),f.diameter/2);continue;}
  if(f.profile==='point'){addPoint(origin,'endpoint');source('point',uv(origin));continue;}
  const local=sketchPoints(f),frame={...f,offset:planeCoordinates(f).offset};
  const at=i=>worldPoint(frame,local[i]);
  if(f.profile==='ellipse'){
   for(let i=0;i<4;i++)addPoint(at(i*(local.length-1)/4),'endpoint');
   continue;
  }
  if(!local.length)continue;
  if(f.profile==='spline'||f.arc){
   addPoint(at(0),'endpoint');addPoint(at(local.length-1),'endpoint');continue;
  }
  let previous;
  for(let i=0;i<local.length;i++){
   const p=at(i);addPoint(p,'endpoint');
   if(previous){
    const a=uv(previous),b=uv(p);
    addPoint(previous.clone().lerp(p,.5),'midpoint');
    const edge=line(a,b);
    if(edge&&f.profile==='line'){
     const angle=Math.atan2(edge.unit[1],edge.unit[0]);
     source('line'+Math.round(Math.sin(2*angle)*1e5)+','+Math.round(Math.cos(2*angle)*1e5),midpoint(a,b),[a,b]);
    }
    if(f.profile==='rect'&&i<=2){
     const width=i===1;
     matches[width?'width':'height'].push({size:width?f.width:f.height,edge:[a,b],label:width?'同じ幅':'同じ高さ'});
    }
   }
   previous=p;
  }
  if(f.profile==='rect')source('rect',uv(origin));
 }

 for(const {mesh,segments} of bodies){
  const g=mesh.children[0]?.geometry,position=cadPosition(g);
  const transform=p=>new THREE.Vector3(...p).applyMatrix4(mesh.matrixWorld);
  for(const ref of mesh.userData.references||[]){
   const p=transform(ref.point);
   if(onPlane(p))addPoint(p,ref.kind==='midpoint'?'midpoint':'center');
  }
  const rims=[];
  if(position){
   for(const vertex of solidVertexPoints(g)){
    const p=transform(vertex);if(onPlane(p))addPoint(p,'endpoint');
   }
   for(let i=0;i<position.count;i+=2){
    if(g.userData.circularEdges?.has(i)||g.userData.arcEdges?.has(i))continue;
    const at=j=>new THREE.Vector3().fromBufferAttribute(position,j).applyMatrix4(mesh.matrixWorld);
    const a=at(i),b=at(i+1);if(onPlane(a)&&onPlane(b))addPoint(a.lerp(b,.5),'midpoint');
   }
   // Full, coplanar rims only. Facets and partial arcs are not circles.
   for(const c of new Set(g.userData.circularEdges?.values()||[])){
    if(!c.points?.length)continue;
    const origin=transform(c.center);if(!onPlane(origin)||!c.points.every(p=>onPlane(transform(p))))continue;
    const center=uv(origin),radius=origin.distanceTo(transform(c.points[0]));
    addPoint(origin,'center');addCircle(center,radius);rims.push({center,radius});
   }
  }
  // Clipper returns contiguous rings, with holes wound opposite to the
  // exterior. Keep holes for the material test, never as outer margins.
  const outline=[],rings=[];
  let ring=[];
  for(const [x,y] of segments){
   const a=uv(x),b=uv(y);
   ring.push([a,b]);
   if(!same(ring[0][0],b))continue;
   rings.push(ring);
   const area=ring.reduce((s,[p,q])=>s+p[0]*q[1]-p[1]*q[0],0);
   for(const [p,q] of ring){
    const rim=rims.find(r=>Math.abs(gap(p,r.center)-r.radius)<1e-4&&Math.abs(gap(q,r.center)-r.radius)<1e-4);
    if(rim){
     if(area>0&&!outline.includes(rim))outline.push(rim);
    }else{
     const edge=line(p,q,true);
     if(area>0&&edge)outline.push(edge);
    }
   }
   ring=[];
  }
  if(outline.length)solids.push({bodyId:mesh.userData.bodyId,outline,rings});
 }
 return {points,anchors,lines,circles,solids,matches,...patterns(sources)};
}

// Geometry is immutable between project changes. Zoom, hover and drawing a
// preview only reproject the cached references, never mutate source sketches.
export function createSnapReferenceCache(){
 let saved;
 return function references(features,meshes,basis,offset,boundarySnap){
  const visible=[...meshes].filter(m=>m.visible);
  for(const mesh of visible)mesh.updateWorldMatrix(true,false);
  const key=[offset,...basis.u.toArray(),...basis.v.toArray(),...basis.n.toArray(),
   ...features.filter(f=>f.kind==='sketch'&&f.groupHidden).map(f=>f.id),
   ...visible.flatMap(m=>[m.uuid,m.geometry.uuid,m.geometry.attributes.position.version,m.geometry.index?.version,m.children[0]?.geometry?.uuid,...m.matrixWorld.elements])].join('|');
  if(saved?.features===features&&saved.key===key)return saved.data;
  const bodies=visible.map(mesh=>({mesh,segments:boundarySnap.segments([mesh],basis,offset)}));
  const data=buildSnapReferences(features,bodies,basis,offset);
  saved={features,key,data};return data;
 };
}
