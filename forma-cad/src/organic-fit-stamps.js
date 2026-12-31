import {Triangle,Vector3} from 'three';
import {surfaceData} from './organic-brush.js';
import {smoothUnion} from './organic-lattice.js';
import {inspectSculptSurface} from './sculpt-safety.js';
import {mirroredForm} from './organic-clay-forms.js';

// The average of a cell's edge crossings lies inside a convex surface.
// Fit the resulting mesh back to the old surface and the analytic stamps.
// Reuse the scan BVH; avoid a new nearest-triangle query per derivative.
export function fitStamps(mesh,base,tree,forms,run,s){
 const h=mesh.pitch,index=tree.geometry.index.array,v=base.vertices;
 const {normals}=surfaceData(base),tri=new Triangle(),p=new Vector3(),n=new Vector3();
 const w=new Vector3(),a=new Vector3(),b=new Vector3(),c=new Vector3(),q=new Vector3(),hit={};
 function source(){
  tree.closestPointToPoint(p,hit);
  const j=hit.faceIndex*3,A=index[j]*3,B=index[j+1]*3,C=index[j+2]*3;
  tri.a.fromArray(v,A);tri.b.fromArray(v,B);tri.c.fromArray(v,C);
  tri.getNormal(n);
  let d=q.subVectors(p,hit.point).dot(n)<0?-hit.distance:hit.distance;
  // The tangent planes of the vertices give a quadratic correction on
  // smooth patches. Do not round over creases and sharp machined edges.
  a.fromArray(normals,A);b.fromArray(normals,B);c.fromArray(normals,C);
  if(Math.min(a.dot(n),b.dot(n),c.dot(n))>.93&&tri.getBarycoord(hit.point,w)){
   const lift=w.x*a.dot(q.subVectors(tri.a,hit.point))+w.y*b.dot(q.subVectors(tri.b,hit.point))+w.z*c.dot(q.subVectors(tri.c,hit.point));
   d-=Math.max(-.17*h,Math.min(.17*h,lift*.5));
   n.copy(a).multiplyScalar(w.x).addScaledVector(b,w.y).addScaledVector(c,w.z).normalize();
  }
  return d;
 }
 const vertices=mesh.vertices.slice(),eps=h*1e-4;
 function fit(x,y,z,d){
  for(const f of forms){
   const t=f.distance(x,y,z);
   d=f.remove?-smoothUnion(-d,t,f.blend):smoothUnion(d,t,f.blend);
  }
  return d;
 }
 for(let i=0;i<vertices.length;i+=3){
  p.fromArray(vertices,i);
  if(s.floorZ!=null&&p.z<=s.floorZ+h)continue;
  const {x,y,z}=p,d=source(),f=fit(x,y,z,d);
  if(Math.abs(f)<eps)continue;
  if(d!==f){
   n.set(fit(x+eps,y,z,d+n.x*eps)-f,fit(x,y+eps,z,d+n.y*eps)-f,fit(x,y,z+eps,d+n.z*eps)-f).divideScalar(eps);
  }
  const step=-f/Math.max(.05,n.lengthSq());
  p.add(q.copy(n).multiplyScalar(step).clampLength(0,.64*h)).toArray(vertices,i);
 }
 // A fine point can fall strictly between grid columns. Preserve it only
 // when it is exposed in the complete stack and has a nearby surface fan.
 for(const f of run)if(f.form==='cone'){
  for(const tool of f.mirror?[f,mirroredForm(s,f)]:[f]){
   const path=tool.path[0];
   p.fromArray(path).addScaledVector(q.fromArray(path,3),tool.depth/2);
   if(s.floorZ!=null&&p.z<s.floorZ||Math.abs(fit(p.x,p.y,p.z,source()))>eps)continue;
   let best=-1,dist=3*h;
   for(let i=0;i<vertices.length;i+=3){
    const l=q.fromArray(vertices,i).distanceTo(p);
    if(l<dist){dist=l;best=i;}
   }
   if(best>=0)p.toArray(vertices,best);
  }
 }
 const next={...mesh,vertices};
 return inspectSculptSurface(next).ok?next:mesh;
}
