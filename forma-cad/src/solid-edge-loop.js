import {Box3,Vector3} from 'three';
import {cadPosition} from './cad-coordinates.js';
import {smoothEdgeChains} from './smooth-edge-chains.js';

const tol=.0001;
const key=v=>v.toArray().map(c=>Math.round(c/tol)).join(',');
const vector=p=>p.isVector3?p.clone():new Vector3(...p);
const other=(record,end)=>record.a===end?record.b:record.a;

// Build a graph of the same selectable edges used by the viewport. A fitted
// arc is one edge, not a string of independent short machining references.
export function edgeWire(mesh){
 const g=mesh.children[0]?.geometry,p=g&&cadPosition(g);
 if(!p)return [];
 mesh.updateMatrixWorld(true);
 const chains=smoothEdgeChains(g),seen=new Set(),nodes=new Map(),edges=[];
 const vertex=v=>{
  const id=key(v);
  if(!nodes.has(id))nodes.set(id,{v,edges:[]});
  return nodes.get(id);
 };
 const world=v=>v.applyMatrix4(mesh.matrixWorld);
 for(let i=0;i<p.count;i+=2){
  if(g.userData.circularEdges?.has(i))continue;
  const curve=chains.get(i),arc=curve?null:g.userData.arcEdges?.get(i),path=curve||arc;
  if(path&&(path.closed||seen.has(path)))continue;
  const points=path?path.points.map(q=>world(vector(q))):[i,i+1].map(j=>world(new Vector3().fromBufferAttribute(p,j)));
  const first=points[0],last=points.at(-1),id=path||[key(first),key(last)].sort().join('/');
  if(seen.has(id)||first.distanceToSquared(last)<tol*tol)continue;
  seen.add(id);
  const a=vertex(first),b=vertex(last);
  const mid=Math.floor((points.length-1)/2),point=points[mid].clone().lerp(points[mid+1],.5);
  const hit={mesh,a:first,b:last,point,arc:arc||undefined,curve};
  const edge={a,b,points,hit};
  a.edges.push(edge);b.edges.push(edge);edges.push(edge);
 }
 return edges;
}
export function matchesWireEdge(edge,picked){
 const path=picked.arc||picked.curve;
 if(path)return (edge.hit.arc||edge.hit.curve)?.key===path.key;
 if(edge.hit.arc||edge.hit.curve)return false;
 const a=vector(picked.a),b=vector(picked.b),p=edge.a.v,q=edge.b.v;
 return p.distanceTo(a)<tol&&q.distanceTo(b)<tol||p.distanceTo(b)<tol&&q.distanceTo(a)<tol;
}
function planeLabel(normal,origin,bounds){
 const names=[['左側面','右側面'],['手前','奥側'],['下面','上面']];
 for(const [i,key] of ['x','y','z'].entries()){
  if(Math.abs(normal[key])<.9999999)continue;
  if(Math.abs(origin[key]-bounds.min[key])<tol)return names[i][0];
  if(Math.abs(origin[key]-bounds.max[key])<tol)return names[i][1];
  return ['YZ面','XZ面','水平面'][i];
 }
 return '傾斜面';
}

export function closedEdgeLoops(mesh,picked){
 if(!mesh?.visible||!picked||picked.circle||picked.curve?.closed)return [];
 const edges=edgeWire(mesh),first=edges.find(e=>matchesWireEdge(e,picked));
 if(!first)return [];
 const origin=first.a.v,base=first.b.v.clone().sub(origin).normalize();
 const normals=[];
 const candidate=v=>{
  const n=base.clone().cross(v.clone().sub(origin));
  if(n.length()<tol)return;
  n.normalize();
  if(normals.some(d=>Math.abs(d.dot(n))>1-1e-9))return;
  normals.push(n);
 };
 if(first.points.length>2)candidate(first.points[Math.floor(first.points.length/2)]);
 else for(const end of [first.a,first.b])for(const edge of end.edges){
  if(edge!==first)candidate(other(edge,end).v);
 }
 const bounds=new Box3().setFromObject(mesh),loops=[];
 for(const n of normals){
  const offset=origin.dot(n),inPlane=e=>e.points.every(v=>Math.abs(v.dot(n)-offset)<tol);
  if(!inPlane(first))continue;
  const hits=[],visited=new Set();
  let at=first.a,edge=first;
  while(!visited.has(at)){
   visited.add(at);hits.push(edge.hit);at=other(edge,at);
   // Never turn down a branch by guessing, jump a gap, or cross a cavity.
   const next=at.edges.filter(e=>e!==edge&&inPlane(e));
   if(next.length!==1){edge=null;break;}
   edge=next[0];
  }
  if(at!==first.a||edge!==first||hits.length<2)continue;
  const label=planeLabel(n,origin,bounds);
  loops.push({hits,label,vertical:Math.abs(n.z)});
 }
 loops.sort((a,b)=>b.vertical-a.vertical||b.hits.length-a.hits.length);
 const counts=new Map();
 for(const loop of loops){
  const n=(counts.get(loop.label)||0)+1;counts.set(loop.label,n);
  if(n>1)loop.label+=' '+n;
 }
 return loops;
}
