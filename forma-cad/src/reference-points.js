import * as THREE from 'three';
import {cadPosition} from './cad-coordinates.js';
import {nearbyBounds} from './nearby-bounds.js';
import {arcCenters} from './arc-centers.js';
export function solidReferencePoints(geometry, edges) {
 const p=cadPosition(geometry),ix=geometry.index,normals=geometry.attributes.normal,planes=[];
 const point=i=>new THREE.Vector3().fromBufferAttribute(p,ix?ix.getX(i):i),groups=new Map(),refs=[];
 const count=ix?.count??p.count,{faceGroups,planarFaces}=geometry.userData;
 let skipped;
 if(faceGroups?.length&&planarFaces){
  const planar=new Set(planarFaces);
  skipped=new Uint8Array(count/3);
  // First group wins, including overlapping ranges in older saved meshes.
  for(let i=faceGroups.length-1;i>=0;i--){
   const {start,count:size,faceId}=faceGroups[i];
   skipped.fill(planar.has(faceId)?0:1,Math.max(0,Math.ceil(start/3)),Math.max(0,Math.ceil((start+size)/3)));
  }
 }
 for(let i=0;i<count;i+=3){
  if(skipped?.[i/3])continue;
  const a=point(i),b=point(i+1),c=point(i+2),cross=b.clone().sub(a).cross(c.clone().sub(a)),area=cross.length()/2;
  if(area<1e-8)continue;const n=cross.normalize();
  const smooth=!!(normals&&[0,1,2].some(j=>Math.abs(new THREE.Vector3().fromBufferAttribute(normals,ix?ix.getX(i+j):i+j).dot(n))<.99999));
  const key=[...n.toArray(),n.dot(a)].map(v=>Math.round(v*1e4)).join(',');
  const g=groups.get(key)||{sum:new THREE.Vector3(),area:0,normal:n,offset:n.dot(a),vertices:new Set(),smooth:false};g.smooth ||= smooth;for(const v of [a,b,c])g.vertices.add(v.toArray().map(x=>Math.round(x*1e4)).join(','));g.sum.add(a.add(b).add(c).multiplyScalar(area/3));g.area+=area;groups.set(key,g);
 }
 // Mesh facets along a curved surface are not independent selectable face centers.
 const atVertex=new Map();
 for(const g of groups.values())for(const key of g.vertices){
  if(!atVertex.has(key))atVertex.set(key,[]);
  atVertex.get(key).push(g);
 }
 function smoothNeighbor(g){
  for(const key of g.vertices)for(const h of atVertex.get(key)){
   if(h===g)continue;
   const dot=g.normal.dot(h.normal);
   if(dot>.95&&dot<.999999)return true;
  }
  return false;
 }
 for(const g of groups.values()){
  if(g.smooth||smoothNeighbor(g))continue;
  planes.push(g);
  refs.push({point:g.sum.divideScalar(g.area).toArray(),normal:g.normal.toArray(),name:'ソリッド面',kind:'center'});
 }
 const ep=cadPosition(edges),segments=[];
 for(let i=0;i<ep.count;i+=2)segments.push([new THREE.Vector3().fromBufferAttribute(ep,i),new THREE.Vector3().fromBufferAttribute(ep,i+1)]);
 const near=(a,b)=>a.distanceToSquared(b)<1e-8;
 let nearby;
 function atEnd(end,test){
  if(segments.length<=32)return segments.some(test);
  nearby??=nearbyBounds(segments.length,i=>{
   const [a,b]=segments[i];
   return [Math.min(a.x,b.x),Math.min(a.y,b.y),Math.min(a.z,b.z),
    Math.max(a.x,b.x),Math.max(a.y,b.y),Math.max(a.z,b.z)];
  });
  return nearby(end.x,end.y,end.z,1e-4,i=>test(segments[i]));
 }
 for(const [a,b] of segments){
  // A selectable straight edge must belong to two actual planar surfaces.
  // Circular rims have one planar side and one curved side, so are excluded.
  const adjacent=planes.filter(g=>Math.abs(g.normal.dot(a)-g.offset)<1e-4&&Math.abs(g.normal.dot(b)-g.offset)<1e-4);
  if(!adjacent.some(g=>adjacent.some(h=>Math.abs(g.normal.dot(h.normal))<.88)))continue;
  const direction=b.clone().sub(a).normalize();
  const curved=[a,b].every(end=>atEnd(end,([u,v])=>{const other=near(end,u)?v:near(end,v)?u:null;if(!other||near(other,a)||near(other,b))return false;const dot=Math.abs(other.clone().sub(end).normalize().dot(direction));return dot>.95&&dot<.999999;}));
  if(!curved)refs.push({point:a.clone().add(b).multiplyScalar(.5).toArray(),normal:[0,0,1],name:'ソリッド辺',kind:'midpoint'});
 }
 const circles=arcCenters(edges);
 return [...circles,...refs.filter(ref=>!circles.some(circle=>new THREE.Vector3(...circle.point).distanceTo(new THREE.Vector3(...ref.point))<1e-4))];
}
