import {Box3,BufferGeometry,BufferAttribute,Line3,Vector3} from 'three';
import {ExtendedTriangle,MeshBVH} from 'three-mesh-bvh';
import {meshBounds} from './export-repair-comparison.js';

export function printedFaceSlot(part,face,paint){
 const value=paint.faceSlots.get(part.paintIndex)?.[face];
 return value>=0?value:paint.bodySlots.get(part.id)??paint.sourceSlots.get((part.faceColors?.[face]??part.color).toLowerCase());
}

const eps=1e-6;
// Clip coplanar facets in their best-conditioned projection. A common point
// has zero extent; a common edge or an overlapping area is a colour contact.
function coplanarContact(a,b,n){
 const abs=n.toArray().map(Math.abs),drop=abs.indexOf(Math.max(...abs)),x=(drop+1)%3,y=(drop+2)%3;
 const project=p=>[p.getComponent(x),p.getComponent(y)];
 let polygon=[a.a,a.b,a.c].map(project);
 const clip=[b.a,b.b,b.c].map(project);
 const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
 const sign=Math.sign(cross(...clip));
 for(let i=0;i<3&&polygon.length;i++){
  const p=clip[i],q=clip[(i+1)%3],next=[],tolerance=eps*Math.hypot(p[0]-q[0],p[1]-q[1]);
  let prev=polygon.at(-1),before=sign*cross(p,q,prev);
  for(const point of polygon){
   const distance=sign*cross(p,q,point);
   if((distance< -tolerance)!==(before< -tolerance)){
    const t=Math.max(0,Math.min(1,before/(before-distance)));
    next.push([prev[0]+t*(point[0]-prev[0]),prev[1]+t*(point[1]-prev[1])]);
   }
   if(distance>= -tolerance)next.push(point);
   prev=point;before=distance;
  }
  polygon=next;
 }
 return polygon.some(p=>Math.hypot(p[0]-polygon[0][0],p[1]-polygon[0][1])>eps*4);
}

export function createPaintSpatialIndex(parts){
 const cache=new Map(),positions=new WeakMap();
 const entries=parts.map(part=>({part,...meshBounds(part)}));
 function tree(part){
  if(!cache.has(part)){
   if(!positions.has(part.vertices))positions.set(part.vertices,new BufferAttribute(Float64Array.from(part.vertices),3));
   const geometry=new BufferGeometry().setAttribute('position',positions.get(part.vertices));
   geometry.setIndex(Array.isArray(part.triangles)?part.triangles:new BufferAttribute(part.triangles,1));
   cache.set(part,new MeshBVH(geometry,{indirect:true}));
  }
  return cache.get(part);
 }
 function slab(part,low,high,visit){
  tree(part).shapecast({intersectsBounds:b=>b.max.z>=low&&b.min.z<=high,
   intersectsTriangle:(tri,face)=>{visit(tri,face);return false;}});
 }
 function contactSlots(region,paint){
  const found=new Set(region.neighbors),source=new ExtendedTriangle(),box=new Box3(),line=new Line3();
  const normal=new Vector3(),otherNormal=new Vector3(),delta=new Vector3();
  const needed=part=>!paint.usedSlots||[...paint.usedSlots.get(part.id)].some(s=>s!==region.slot&&!found.has(s));
  const possible=entries.filter(({part,lo,hi})=>needed(part)&&lo.every((v,k)=>v<=region.hi[k]+eps&&hi[k]>=region.lo[k]-eps));
  if(!possible.length)return [...found];
  for(const run of region.runs){
   const part=parts[run.index],v=part.vertices,t=part.triangles;
   for(let i=run.start;i<run.start+run.count;i++){
    source.a.fromArray(v,t[3*i]*3);source.b.fromArray(v,t[3*i+1]*3);source.c.fromArray(v,t[3*i+2]*3);
    source.needsUpdate=true;source.getNormal(normal);
    if(!normal.lengthSq())continue;
    box.makeEmpty().expandByPoint(source.a).expandByPoint(source.b).expandByPoint(source.c).expandByScalar(eps);
    for(const {part:other,lo,hi} of possible){
     if(part.ribPlate?.index!==other.ribPlate?.index||part.ribPlate?.layoutId!==other.ribPlate?.layoutId)continue;
     if(hi.some((v,k)=>v<box.min.getComponent(k)||lo[k]>box.max.getComponent(k)))continue;
     if(!needed(other))continue;
     tree(other).shapecast({intersectsBounds:b=>box.intersectsBox(b),intersectsTriangle:(tri,face)=>{
      const slot=printedFaceSlot(other,face,paint);
      if(slot===region.slot||found.has(slot))return false;
      tri.getNormal(otherNormal);if(!otherNormal.lengthSq())return false;
      const coplanar=Math.abs(normal.dot(otherNormal))>1-1e-10&&[tri.a,tri.b,tri.c].every(p=>Math.abs(delta.subVectors(p,source.a).dot(normal))<=eps);
      if(coplanar?coplanarContact(source,tri,normal):source.intersectsTriangle(tri,line,true)&&line.distance()>eps*4)found.add(slot);
      return found.size===paint.filaments.length-1;
     }});
     if(found.size===paint.filaments.length-1)return [...found];
    }
   }
  }
  return [...found];
 }
 function ball(seed,point,radius,visit){
  for(const {part,lo,hi} of entries){
   if(part.id!==seed.id||part.ribPlate?.layoutId!==seed.ribPlate?.layoutId||part.ribPlate?.index!==seed.ribPlate?.index)continue;
   if(lo.some((n,k)=>point.getComponent(k)+radius<n||point.getComponent(k)-radius>hi[k]))continue;
   tree(part).shapecast({intersectsBounds:b=>b.distanceToPoint(point)<=radius,intersectsTriangle:(tri,f)=>{visit(part,tri,f);return false;}});
  }
 }
 function nearestSurface(point,normal,index,tolerance,targetId){
  const seed=parts[index],closest=new Vector3(),n=new Vector3();let found,best=tolerance*tolerance;
  for(const {part,lo,hi} of entries){
   if((targetId!==undefined&&part.id!==targetId)||part.ribPlate?.index!==seed.ribPlate?.index||part.ribPlate?.layoutId!==seed.ribPlate?.layoutId||
    lo.some((v,k)=>point.getComponent(k)<v-tolerance||point.getComponent(k)>hi[k]+tolerance))continue;
   tree(part).shapecast({intersectsBounds:b=>b.distanceToPoint(point)<=tolerance,intersectsTriangle:(tri,face)=>{
    tri.getNormal(n);if(n.dot(normal)<.75)return false;
    tri.closestPointToPoint(point,closest);const d=closest.distanceToSquared(point);
    if(d<best){best=d;found={id:part.id,index:part.paintIndex,face,point:closest.clone(),normal:n.clone()};}
    return false;
   }});
  }
  return found;
 }
 return {entries,slab,ball,nearestSurface,contactSlots};
}
