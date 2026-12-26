import {Vector3,Box3} from 'three';
import {cadPosition} from './cad-coordinates.js';
import {edgeWire,matchesWireEdge} from './solid-edge-loop.js';
import {selectableEdges,matchingEdges} from './selection-edge-groups.js';
import {surfaceTable,surfaceOf,facesOfEdge,faceHit} from './selection-surfaces.js';
import {edgeCandidateKey} from './selection-candidates.js';

const vec=p=>p.isVector3?p.clone():new Vector3(...p);
const other=(edge,node)=>edge.a===node?edge.b:edge.a;
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const axisOf=points=>{
 const v=vec(points[0]),a=vec(points[Math.floor(points.length/3)]).sub(v),b=vec(points[Math.floor(2*points.length/3)]).sub(v);
 return a.cross(b).normalize();
};
function direction(edge,end){
 const pts=edge.points;
 const [a,b]=end===edge.a?[pts[0],pts[1]]:[pts.at(-1),pts.at(-2)];
 const d=b.clone().sub(a);
 if(edge.hit.arc?.center){
  const radius=a.clone().sub(vec(edge.hit.arc.center)).normalize();
  d.addScaledVector(radius,-radius.dot(d));
 }
 return d.normalize();
}
// Follow the single smooth continuation. At forks, never guess which branch
// the user meant. A real corner or a gap is a stopping point.
export function tangentChain(mesh,seed){
 if(!mesh?.visible||seed.circle||seed.curve?.closed)return [];
 const graph=edgeWire(mesh),first=graph.find(e=>matchesWireEdge(e,seed));
 if(!first)return [];
 const used=new Set([first]);
 const walk=at=>{
  const out=[];
  let edge=first;
  while(true){
   const dir=direction(edge,at);
   const next=at.edges.filter(e=>e!==edge&&dir.dot(direction(e,at))<=-Math.cos(Math.PI/180));
   if(next.length!==1||used.has(next[0]))break;
   edge=next[0];used.add(edge);out.push(edge.hit);at=other(edge,at);
  }
  return out;
 };
 const before=walk(first.a),after=walk(first.b);
 return [...before.reverse(),first.hit,...after];
}
export function edgeShape(e){
 const path=e.circle||e.arc||e.curve;
 if(!path){
  const a=vec(e.a),b=vec(e.b);
  return {type:'line',points:[a.toArray(),b.toArray()],measure:a.distanceTo(b),direction:b.sub(a).normalize().toArray()};
 }
 const pts=path.points;
 if(e.circle)return {type:'circle',points:[path.center],measure:path.radius,direction:axisOf(pts).toArray()};
 const ends=[pts[0],pts.at(-1)].map(p=>vec(p).toArray());
 if(e.arc){
  const center=vec(path.center);
  const mid=vec(pts[Math.floor((pts.length-1)/2)]).lerp(vec(pts[Math.ceil((pts.length-1)/2)]),.5);
  mid.sub(center).normalize().multiplyScalar(path.radius).add(center);
  return {type:'arc',points:[...ends,path.center,mid.toArray()],measure:path.radius,direction:axisOf(pts).toArray()};
 }
 let length=0;
 for(let i=1;i<pts.length;i++)length+=vec(pts[i]).distanceTo(vec(pts[i-1]));
 return {type:'curve',points:[0,.25,.5,.75,1].map(v=>vec(pts[Math.round((pts.length-1)*v)]).toArray()),measure:length,direction:[0,0,0]};
}
export function hitShape(kind,hit){
 return kind==='edge'?edgeShape(hit):surfaceOf(hit)?.shape;
}
export function itemKey(kind,hit){
 if(kind==='edge')return edgeCandidateKey(hit);
 return hit.object.userData.bodyId+':face:'+surfaceOf(hit)?.index;
}
export function filterMatchingEdges(seed,options={}){
 const mesh=seed.mesh,s=edgeShape(seed);
 const level=e=>e.circle?e.circle.center[2]:e.arc?e.arc.center[2]:(vec(e.a).z+vec(e.b).z)/2;
 const common=options.face?new Set(facesOfEdge(seed)):null;
 return matchingEdges(mesh,seed).filter(h=>{
  if(options.height&&Math.abs(level(h)-level(seed))>1e-4)return false;
  if(options.direction&&Math.abs(vec(s.direction).dot(vec(edgeShape(h).direction)))<1-1e-7)return false;
  return !common||facesOfEdge(h).some(f=>common.has(f));
 });
}
export function centreFor(mesh,axis){
 const p=cadPosition(mesh.geometry),bounds=new Box3().setFromBufferAttribute(p);
 return bounds.getCenter(new Vector3()).getComponent(axis);
}
export function reflected(shape,axis,position){
 const mirror=(p,k)=>p.map((n,i)=>i===axis?k-n:n);
 const result={...shape,points:shape.points.map(p=>mirror(p,position*2)),direction:mirror(shape.direction,0)};
 // Of xy, yz and zx, the two products that include the reflected axis flip.
 if(shape.moments)result.moments=shape.moments.map((n,i)=>i>=3&&(i-3===axis||(i-2)%3===axis)?-n:n);
 return result;
}
const close=(a,b)=>dist(a,b)<=.0005;
export function sameShape(a,b){
 if(!a||!b||a.type!==b.type||a.points.length!==b.points.length||
  Math.abs(a.measure-b.measure)>Math.max(.0002,Math.abs(a.measure)*1e-5))return false;
 if(a.size&&(!b.size||!close(a.size,b.size)))return false;
 if(a.moments){
  const eps=Math.max(1e-6,Math.hypot(...a.size)**2*1e-7);
  if(!b.moments||a.moments.some((v,i)=>Math.abs(b.moments[i]-v)>eps))return false;
 }
 if(a.type==='plane'&&!close(a.direction,b.direction))return false;
 if(['circle','arc'].includes(a.type)&&Math.abs(vec(a.direction).dot(vec(b.direction)))<1-1e-5)return false;
 const equal=ps=>ps.every((p,i)=>close(p,b.points[i]));
 if(equal(a.points))return true;
 if(a.type==='line'||a.type==='curve')return equal([...a.points].reverse());
 return a.type==='arc'&&equal([a.points[1],a.points[0],...a.points.slice(2)]);
}
export function matchingTable(mesh,kind){
 const hits=kind==='edge'?selectableEdges(mesh):surfaceTable(mesh).faces.map(f=>faceHit(mesh,f));
 const index=new Map(),bucket=p=>Math.floor(p[0]*1000);
 for(const hit of hits){
  const shape=hitShape(kind,hit);
  const keys=new Set([bucket(shape.points[0])]);
  if(['line','arc','curve'].includes(shape.type))keys.add(bucket(shape.points[shape.type==='arc'?1:shape.points.length-1]));
  for(const key of keys){
   if(!index.has(key))index.set(key,[]);
   index.get(key).push({shape,hit});
  }
 }
 return shape=>{
  const key=bucket(shape.points[0]),matches=new Set();
  for(let i=key-1;i<=key+1;i++){
   for(const entry of index.get(i)||[])if(sameShape(shape,entry.shape))matches.add(entry.hit);
  }
  // A saved selection should never guess which indistinguishable edge to use.
  return matches.size===1?[...matches][0]:null;
 };
}
export function mirrorSelection(kind,hits,axis,position){
 const tables=new Map(),keyed=new Map(hits.map(h=>[itemKey(kind,h),h]));
 let missing=0;
 for(const h of hits){
  const mesh=h.mesh||h.object;
  if(!tables.has(mesh))tables.set(mesh,matchingTable(mesh,kind));
  const plane=position??centreFor(mesh,axis);
  const found=tables.get(mesh)(reflected(hitShape(kind,h),axis,plane));
  if(!found){missing++;continue;}
  const key=itemKey(kind,found);
  if(!keyed.has(key))keyed.set(key,found);
 }
 return {hits:[...keyed.values()],missing};
}
