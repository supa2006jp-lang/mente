import * as T from 'three';
import {worldPoint,validateFrame} from './frames.js';

export function datumEdges(face){
 const edges=[];
 for(const ring of [face.outer,...face.holes]){
  const loop=ring.map(p=>worldPoint(face,p));
  const corners=loop.filter((b,i)=>{
   const d=b.clone().sub(loop[(i+loop.length-1)%loop.length]).normalize();
   return d.dot(loop[(i+1)%loop.length].clone().sub(b).normalize())<1-1e-9;
  });
  corners.forEach((a,i)=>{
   const b=corners[(i+1)%corners.length];
   if(a.distanceTo(b)>1e-5)edges.push(new T.Line3(a,b));
  });
 }
 if(!edges.length)throw Error('この面から辺を取得できません。別の平面を選んでください。');
 return edges;
}
export function nearestDatum(edges,coords,vertex=false){
 const p=new T.Vector3(...coords),q=new T.Vector3();
 let best=Infinity,index=-1;
 edges.forEach((edge,i)=>{
  const v=vertex?edge.start:edge.closestPointToPoint(p,true,q);
  const d=v.distanceToSquared(p);
  if(d<best){best=d;index=i;}
 });
 return index;
}
export function workDatum(face,origin,edge,reverseX=false,reverseZ=false){
 const n=new T.Vector3(...face.frame.n).normalize().multiplyScalar(reverseZ?-1:1);
 const u=edge.delta(new T.Vector3());
 u.addScaledVector(n,-u.dot(n));
 if(u.length()<1e-5||Math.abs(origin.dot(n)-(reverseZ?-face.offset:face.offset))>1e-4)throw Error('同一面の頂点と辺を指定してください。');
 if((origin.distanceToSquared(edge.start)>origin.distanceToSquared(edge.end))!==reverseX)u.negate();
 u.normalize();
 const v=n.clone().cross(u).normalize();
 const frame={u:u.toArray(),v:v.toArray(),n:n.toArray()};
 validateFrame(frame);
 return {kind:'plane',plane:'CUSTOM',frame,anchor:origin.toArray(),offset:origin.dot(n),workOrigin:true};
}
export function datumUV(plane,basis){
 if(!plane?.workOrigin||!plane.anchor)return [0,0];
 const p=new T.Vector3(...plane.anchor);
 return [p.dot(basis.u),p.dot(basis.v)];
}
export function localGridPoint(p,basis,plane,offset,step){
 const [x,y]=datumUV(plane,basis);
 return basis.u.clone().multiplyScalar(x+Math.round((p.dot(basis.u)-x)/step)*step)
  .addScaledVector(basis.v,y+Math.round((p.dot(basis.v)-y)/step)*step).addScaledVector(basis.n,offset);
}
