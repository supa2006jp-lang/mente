import {Vector3} from 'three';
import {inspectSculptSurface} from './sculpt-safety.js';
import {sculptTree} from './sculpt-surface.js';
import {guardWeight,surfaceData} from './organic-brush.js';
import {topology,flipEdges} from './sculpt-remesh.js';

// Lock the outside, creases, floor and protected areas. Non-adjacent
// collapses run in a single batch, with a validity check before accepting it.
function patch(m,stroke,guards,floor){
 const {normals}=surfaceData(m),v=m.vertices,mask=[];
 for(let i=0;i<v.length;i+=3){
  const active=!(floor!=null&&v[i+2]<=floor+1e-6)&&
   stroke.path.some(p=>(v[i]-p[0])**2+(v[i+1]-p[1])**2+(v[i+2]-p[2])**2<stroke.radius**2&&
    normals[i]*p[3]+normals[i+1]*p[4]+normals[i+2]*p[5]>0);
  mask.push(!active||guardWeight(guards,v[i],v[i+1],v[i+2])>0?1:0);
 }
 return {...m,mask};
}
const point=(v,i)=>new Vector3().fromArray(v,3*i);
export function shorten(m,stroke,guards,floor,reference){
 const t=topology(patch(m,stroke,guards,floor)),v=m.vertices;
 const short=[];
 for(const {a,b} of t.edges.values()){
  if(t.fixed.has(a)||t.fixed.has(b))continue;
  const d=point(v,a).distanceTo(point(v,b));
  if(d>=stroke.edge*.58||[...t.neighbors[a]].filter(j=>t.neighbors[b].has(j)).length!==2)continue;
  short.push({a,b,d});
 }
 short.sort((a,b)=>a.d-b.d);
 const claimed=new Set(),replace=new Map(),vertices=[...v];
 for(const {a,b} of short){
  if(claimed.has(a)||claimed.has(b))continue;
  const mid=point(v,a).lerp(point(v,b),.5);
  if(guardWeight(guards,...mid.toArray()))continue;
  mid.toArray(vertices,3*a);
  replace.set(b,a);
  for(const k of [a,b]){claimed.add(k);for(const j of t.neighbors[k])claimed.add(j);}
 }
 if(!replace.size)return m;
 const compact=[],kept=new Map(),rest=reference&&[...reference];
 if(rest)for(const [b,a] of replace)for(let k=0;k<3;k++)rest[3*a+k]=(rest[3*a+k]+rest[3*b+k])/2;
 for(let i=0;i<v.length/3;i++)if(!replace.has(i)){
  kept.set(i,compact.length/3);compact.push(...vertices.slice(3*i,3*i+3));
 }
 const triangles=[];
 for(const face of t.faces){
  const ids=face.map(j=>replace.get(j)??j);
  if(new Set(ids).size<3)continue;
  const normal=(arr,indices)=>{
   const [a,b,c]=indices.map(i=>point(arr,i));return b.sub(a).cross(c.sub(a));
  };
  if(normal(vertices,ids).dot(normal(v,face))<=0)return m;
  triangles.push(...ids.map(i=>kept.get(i)));
 }
 const next={vertices:compact,triangles};
 if(rest)next.rest=[...kept.keys()].flatMap(i=>rest.slice(3*i,3*i+3));
 return inspectSculptSurface(next).ok?next:m;
}
export function regularize(m,stroke,guards,floor,reference){
 const tree=sculptTree(reference);
 let mesh=m;
 for(let i=0;i<2;i++){
  const flipped=flipEdges(patch(mesh,stroke,guards,floor)),v=flipped.vertices;
  const t=topology(flipped),next=[...v];
  for(const [j,neighbors] of t.neighbors.entries()){
   if(t.fixed.has(j)||!neighbors.size)continue;
   const q=new Vector3();
   for(const k of neighbors)q.add(point(v,k));
   const target=point(v,j).lerp(q.divideScalar(neighbors.size),.48*stroke.strength);
   const hit=tree.closestPointToPoint(target,{},0,stroke.edge*.55);
   if(hit&&!guardWeight(guards,...hit.point.toArray())&&(floor==null||hit.point.z>=floor))hit.point.toArray(next,3*j);
  }
  const result={vertices:next,triangles:flipped.triangles};
  if(!inspectSculptSurface(result).ok)break;
  mesh=result;
 }
 return mesh;
}
