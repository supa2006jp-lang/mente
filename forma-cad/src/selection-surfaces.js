import {Box3,Triangle,Vector3} from 'three';
import {cadPosition} from './cad-coordinates.js';
import {cadFaceGroup} from './face-selection.js';

const cache=new WeakMap();
const pointKey=p=>p.toArray().map(n=>Math.round(n*1e5)).join(',');
const rounded=n=>Math.round(n*1e5);
const vec=p=>p.isVector3?p:new Vector3(...p);

// Area-weighted second moments distinguish faces with the same bounds,
// area and centre but holes in different places. Integrating each triangle
// rather than counting its vertices also survives a different triangulation.
function addMoment(out,x,y,z,weight){
 out[0]+=weight*x*x;out[1]+=weight*y*y;out[2]+=weight*z*z;
 out[3]+=weight*x*y;out[4]+=weight*y*z;out[5]+=weight*z*x;
}

// Boolean cuts can split an edge on only one of the adjacent triangles.
// Match opposite, collinear spans among the unmatched edges on this plane.
// A point of contact alone has no overlap and cannot join two faces.
function joinSeams(edges,owners,join){
 if(!edges.size)return;
 const first=owners[edges.values().next().value.i];
 if(![...edges.values()].some(e=>owners[e.i]!==first))return;
 const bins=[[],[],[]],eps=1e-5;
 for(const edge of edges.values()){
  const {a,b}=edge,d=b.clone().sub(a);
  const spans=[Math.abs(d.x),Math.abs(d.y),Math.abs(d.z)],len=Math.max(...spans);
  if(len<=eps)continue;
  const axis=spans.indexOf(len),v=a.getComponent(axis),w=b.getComponent(axis);
  edge.lo=Math.min(v,w);edge.hi=Math.max(v,w);edge.dir=d.normalize();
  bins[axis].push(edge);
 }
 for(const group of bins){
  group.sort((a,b)=>a.lo-b.lo);
  for(let i=0;i<group.length;i++){
   const a=group[i];
   for(let j=i+1;j<group.length;j++){
    const b=group[j];
    if(b.lo>=a.hi-eps)break;
    const f=owners[a.i],g=owners[b.i];
    if(f===g||a.dir.dot(b.dir)>-.999999)continue;
    if(b.a.clone().sub(a.a).cross(a.dir).length()>eps||b.b.clone().sub(a.a).cross(a.dir).length()>eps)continue;
    join(f,g);
   }
  }
 }
}

// Index triangle ownership once per geometry. A connected coplanar patch or a
// continuous cylinder is a single selectable surface. Keep disjoint islands apart.
function buildTable(g){
 const p=cadPosition(g),ix=g.index,count=(ix||p).count/3;
 const faceByTriangle=new Array(count),faces=[],raw=new Map(),cad=new Map();
 const at=i=>new Vector3().fromBufferAttribute(p,ix?ix.getX(i):i);
 const triangle=i=>new Triangle(at(3*i),at(3*i+1),at(3*i+2));
 const create=()=>({indices:[]});
 const assign=(f,i)=>{faceByTriangle[i]=f;f.indices.push(i);};
 const join=(a,b)=>{
  if(a===b)return a;
  if(a.indices.length<b.indices.length)[a,b]=[b,a];
  for(const i of b.indices)assign(a,i);
  b.indices.length=0;
  return a;
 };
 const parts=g.userData.faceGroups,planar=new Set(g.userData.planarFaces);
 for(let i=0;i<count;i++){
  if(faceByTriangle[i])continue;
  const group=cadFaceGroup(g,i);
  if(group){
   const id=group.faceId;
   let f=cad.get(id);
   if(!f){
    f=create();f.curved=!!group.cylinder||!!(parts?.length&&planar.size&&!planar.has(id));
    cad.set(id,f);faces.push(f);
   }
   for(const part of group.parts||[group]){
    for(let j=part.start/3;j<(part.start+part.count)/3;j++)if(!faceByTriangle[j])assign(f,j);
   }
   if(!faceByTriangle[i])assign(f,i);
   continue;
  }
  const t=triangle(i),normal=t.getNormal(new Vector3());
  if(!normal.lengthSq()||t.getArea()<1e-10)continue;
  const key=pointKey(normal)+'/'+rounded(normal.dot(t.a));
  let nodes=raw.get(key);
  if(!nodes){nodes=new Map();raw.set(key,nodes);}
  const points=[t.a,t.b,t.c],vertices=points.map(pointKey);
  // Faces that touch only at one vertex are independently selectable.
  const keys=vertices.map((v,j)=>[v,vertices[(j+1)%3]].sort().join('|'));
  let f;
  for(const [j,k] of keys.entries()){
   const ref=nodes.get(k);
   if(ref?.i===i||vertices[j]===vertices[(j+1)%3])continue;
   if(ref){
    f=f?join(f,faceByTriangle[ref.i]):faceByTriangle[ref.i];
    nodes.delete(k);
   }else nodes.set(k,{i,a:points[j],b:points[(j+1)%3]});
  }
  if(!f){f=create();faces.push(f);}
  assign(f,i);
 }
 for(const edges of raw.values())joinSeams(edges,faceByTriangle,join);
 const unique=faces.filter(f=>f.indices.length);
 for(const f of unique){
  let total=0,best=0;
  const bounds=new Box3(),centroid=new Vector3(),normal=new Vector3(),moments=[0,0,0,0,0,0];
  for(const i of f.indices){
   const tri=triangle(i),area=tri.getArea();
   if(!area)continue;
   const p=tri.getMidpoint(new Vector3()),n=tri.getNormal(new Vector3());
   if(total&&normal.dot(n)<1-1e-7)f.curved=true;
   if(area>best){best=area;f.index=i;f.point=p;normal.copy(n);}
   for(const v of [tri.a,tri.b,tri.c]){
    bounds.expandByPoint(v);
    addMoment(moments,v.x-p.x,v.y-p.y,v.z-p.z,area/12);
   }
   const fraction=area/(total+area);
   addMoment(moments,p.x-centroid.x,p.y-centroid.y,p.z-centroid.z,total*fraction);
   centroid.lerp(p,fraction);total+=area;
  }
  if(!total)continue;
  f.normal=normal;f.bounds=bounds;f.area=total;
  f.shape={type:f.curved?'surface':'plane',measure:total,points:[bounds.getCenter(new Vector3()).toArray(),centroid.toArray()],
   moments:moments.map(v=>v/total),
   size:bounds.getSize(new Vector3()).toArray(),direction:f.curved?[0,0,0]:normal.toArray()};
 }
 return {faces:unique.filter(f=>f.area),faceByTriangle,triangle,position:p,version:p.version,
  ix,indexVersion:ix?.version,parts,planar:g.userData.planarFaces};
}
export function surfaceTable(mesh){
 const g=mesh.geometry,position=cadPosition(g);
 let data=cache.get(g);
 if(!data||data.position!==position||data.version!==position.version||data.ix!==g.index||
  data.indexVersion!==g.index?.version||data.parts!==g.userData.faceGroups||data.planar!==g.userData.planarFaces){
  data=buildTable(g);cache.set(g,data);
 }
 return data;
}
export function faceHit(object,f){
 return {object,faceIndex:f.index,point:f.point.clone(),face:{normal:f.normal.clone()}};
}
export function surfaceOf(hit){
 return surfaceTable(hit.object).faceByTriangle[hit.faceIndex];
}
export function orientedFaces(hit,relation){
 const mesh=hit.object,seed=surfaceOf(hit);
 if(!seed?.area||seed.curved||!mesh.visible)return [];
 return surfaceTable(mesh).faces.filter(f=>{
  if(f===seed||f.curved)return false;
  const d=seed.normal.dot(f.normal);
  if(relation==='parallel')return Math.abs(d)>1-1e-7;
  if(relation==='perpendicular')return Math.abs(d)<1e-6;
  if(relation==='opposite')return d< -1+1e-7;
  return false;
 }).map(f=>faceHit(mesh,f));
}

// An edge must be on a common connected face, not just at the same height.
export function facesOfEdge(hit){
 const {faces,triangle}=surfaceTable(hit.mesh);
 const path=hit.curve||hit.arc||hit.circle;
 const points=path?.points;
 const samples=points?[0,.25,.5,.75,1].map(t=>vec(points[Math.round(t*(points.length-1))])):
  [vec(hit.a),vec(hit.b),vec(hit.a).clone().lerp(vec(hit.b),.5)];
 const temp=new Vector3();
 return faces.filter(f=>samples.every(pt=>{
  if(f.bounds.distanceToPoint(pt)>.002)return false;
  return f.indices.some(i=>triangle(i).closestPointToPoint(pt,temp).distanceToSquared(pt)<.002**2);
 }));
}
