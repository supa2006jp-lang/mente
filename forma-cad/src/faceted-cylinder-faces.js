import {cadPosition} from './cad-coordinates.js';
import * as THREE from 'three';
import {cylindricalRimWalls} from './cylindrical-rim-walls.js';

const cache=new WeakMap();
const meshGroups=new WeakMap();
// Legacy sketch extrusions may contain only triangles, without CAD face IDs.
// Create temporary selection parts, without changing the mesh's CAD metadata.
export function meshCylinderGroup(geometry,faceIndex){
 let groups=meshGroups.get(geometry);
 const size=Math.floor((geometry.index?.count??geometry.attributes.position.count)/3);
 if(groups?.length!==size){groups=Array.from({length:size},(_,i)=>({start:i*3,count:3,faceId:'mesh-'+i}));meshGroups.set(geometry,groups);}
 const seed=groups[faceIndex];if(!seed)return undefined;
 const group=facetedCylinderGroup(geometry,seed,groups);
 return group.cylinder?group:undefined;
}
// Older circular extrusions stored each sampled arc segment as a planar CAD face.
// Use circular recipes or matching top/bottom rims; keep cut planes separate.
export function facetedCylinderGroup(geometry,group,groups=geometry.userData.faceGroups){
 let hints=geometry.userData.circularWalls||[];
 if(!groups)return group;
 const p=cadPosition(geometry),ix=geometry.index,version=p.version??p.data?.version;
 const {planarFaces,circularWalls}=geometry.userData;
 let entry=cache.get(geometry);
 if(!entry||entry.parts!==groups||entry.planarFaces!==planarFaces||entry.hints!==circularWalls||
    entry.p!==p||entry.vertices!==p.array||entry.version!==version||entry.ix!==ix||
    entry.indices!==ix?.array||entry.indexVersion!==ix?.version){
  entry={parts:groups,planarFaces,planar:planarFaces&&new Set(planarFaces),hints:circularWalls,
   p,vertices:p.array,version,ix,indices:ix?.array,indexVersion:ix?.version,groups:new Map(),samples:new Map()};
  cache.set(geometry,entry);
 }
 if(entry.planar&&!entry.planar.has(group.faceId))return group;
 if(entry.groups.has(group))return entry.groups.get(group);
 const samples=part=>{
  if(entry.samples.has(part))return entry.samples.get(part);
  const points=[],normals=[],seen=new Set();
  for(let i=part.start;i<part.start+part.count;i+=3){
   const triangle=[0,1,2].map(j=>{
    const k=ix?ix.getX(i+j):i+j,point=new THREE.Vector3().fromBufferAttribute(p,k);
    if(!seen.has(k)){seen.add(k);points.push(point);}
    return point;
   });
   normals.push(triangle[1].clone().sub(triangle[0]).cross(triangle[2].clone().sub(triangle[0])).normalize());
  }
  const result={points,normals,keys:new Set(points.map(v=>v.toArray().map(x=>Math.round(x*1e4)).join(',')))};entry.samples.set(part,result);return result;
 };
 const coincident=(a,b)=>Math.abs(a.axis.dot(b.axis))>.999999&&Math.abs(a.radius-b.radius)<.0001&&a.origin.clone().sub(b.origin).cross(a.axis).length()<.0001;
 const matches=(part,hint,extents)=>{
  const {points,normals}=samples(part),{axis,origin,radius,tolerance}=hint;
  if(!points.length||normals.some(n=>Math.abs(n.dot(axis))>.001))return false;
  return points.every(point=>{
   const delta=point.clone().sub(origin);
   delta.addScaledVector(axis,-delta.dot(axis));
   if(!(Math.abs(delta.length()-radius)<=tolerance))return false;
   // Most walls fail the radius or axis check. Only look for coaxial
   // extensions after both tests have passed.
   extents??=hints.filter(other=>coincident(hint,other));
   if(!extents.some(h=>{
    const z=point.clone().sub(h.origin).dot(h.axis);
    return z>=h.min-h.tolerance&&z<=h.max+h.tolerance;
   }))return false;
   delta.normalize();
   return normals.every(n=>Math.abs(n.dot(delta))>.98);
  });
 };
 let seed=hints.find(h=>matches(group,h));
 if(!seed){
  if(!entry.rims)entry.rims=cylindricalRimWalls(geometry);
  hints=[...hints,...entry.rims];seed=hints.find(h=>matches(group,h));
 }
 if(!seed){entry.groups.set(group,group);return group;}
 const seedPoint=samples(group).points[0],radial=seedPoint.clone().sub(seed.origin);radial.addScaledVector(seed.axis,-radial.dot(seed.axis));
 const internal=samples(group).normals[0].dot(radial)<0;
 const sameCylinder=hints.filter(h=>coincident(h,seed));
 const compatible=groups.filter(part=>matches(part,seed,sameCylinder)&&samples(part).normals.every(n=>n.dot(samples(part).points[0].clone().sub(seed.origin))*(internal?-1:1)>0));
 // Grow the same two-vertex connected region as the original fixed-point
 // scan. Each vertex contributes at most once to each adjacent facet.
 const atVertex=new Map();
 for(const part of compatible)for(const key of samples(part).keys){
  if(!atVertex.has(key))atVertex.set(key,[]);
  atVertex.get(key).push(part);
 }
 const parts=[group],shared=new Map();
 for(let i=0;i<parts.length;i++)for(const key of samples(parts[i]).keys){
  const neighbors=atVertex.get(key);
  if(!neighbors)continue;
  atVertex.delete(key);
  for(const part of neighbors){
   if(part===group)continue;
   const count=(shared.get(part)||0)+1;
   shared.set(part,count);
   if(count===2)parts.push(part);
  }
 }
 // One plane is insufficient evidence of a sampled cylindrical surface.
 if(parts.length<3){entry.groups.set(group,group);return group;}
 parts.sort((a,b)=>a.start-b.start);
 const result={...parts[0],parts,projectionCylinder:{origin:seed.origin.toArray(),axis:seed.axis.toArray(),radius:Math.abs(seed.radius)},cylinder:{radius:seed.radius,internal}};for(const part of parts)entry.groups.set(part,result);return result;
}
