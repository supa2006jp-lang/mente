import {DoubleSide,Ray,Vector3} from 'three';
import {sculptTree} from './sculpt-surface.js';
import {surfaceData,guardWeight} from './organic-brush.js';
import {surfaceCopies} from './organic-follow.js';

const weight=t=>t<0?1:t>1?0:1-t*t*(3-2*t);
const at=(p,k=0)=>new Vector3().fromArray(p,k);
function back(tree,p,n){
 return tree.raycastFirst(new Ray(p,n.clone().negate()),DoubleSide,.0001)?.distance;
}
export function wallAt(mesh,point,normal){
 return back(sculptTree(mesh),at(point),at(normal).normalize());
}

// Offset the clicked skin only. Follow the connected surface rather than
// inflating a sphere, which would also move the opposite wall of a thin part.
export function reinforce(mesh,stroke,s,guards){
 const {vertices:v,triangles:t}=mesh,{normals,neighbors}=surfaceData(mesh),target=stroke.wallTarget;
 const tree=sculptTree(mesh),r=stroke.radius,next=v.slice(),used=new Float64Array(v.length/3);
 let before=Infinity,moved=false;
 for(const copy of surfaceCopies(s,stroke)){
  const row=copy.path[0],p=at(row),n=at(row,3).normalize();
  const near=tree.closestPointToPoint(p,{},0,Math.max(.2,r*.25));
  if(!near)continue;
  p.copy(near.point);
  const distance=back(tree,p,n);
  if(!distance||distance>=target-.0001)continue;
  before=Math.min(before,distance);
  const j=3*near.faceIndex,ix=tree.geometry.index.array;
  const queue=new Set([ix[j],ix[j+1],ix[j+2]]);
  for(const i of queue){
   const index=3*i,x=at(v,index),d=x.distanceTo(p),cos=at(normals,index).dot(n);
   if(d>=r||cos<.18)continue;
   for(const other of neighbors[i])queue.add(other);
   const behind=back(tree,x,n);
   if(!behind)continue;
   const fade=weight((d/r-.39)/.61),guard=guardWeight(guards,x.x,x.y,x.z);
   const amount=Math.max(0,target-behind)*fade*(1-guard)*Math.min(1,(cos-.18)/.42);
   if(amount<=used[i]+.00001)continue;
   const q=x.clone().addScaledVector(n,amount);
   if(s.floorZ!=null&&q.z<s.floorZ)q.z=s.floorZ;
   if(q.distanceToSquared(x)<1e-10)continue;
   q.toArray(next,index);used[i]=amount;moved=true;
  }
 }
 if(!moved)throw Error(before<Infinity?'保護範囲や半径を確認してください。少し範囲を広げると補強しやすくなります。':'指定した厚みより薄い、赤く表示された面を押してください。');
 return {vertices:next,before,measure(vertices){
  const p=at(stroke.path[0]),dir=at(stroke.path[0],3).normalize(),extra=target+.02;
  const probe=sculptTree({vertices,triangles:t});
  const front=probe.raycastFirst(new Ray(p.addScaledVector(dir,extra),dir.clone().negate()),DoubleSide);
  return front?back(probe,front.point,dir):undefined;
 }};
}
