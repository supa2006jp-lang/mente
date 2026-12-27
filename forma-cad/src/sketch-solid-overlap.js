import {sketchMeshStamp} from './sketch-reuse.js';
import {regionWeight} from './regions.js';
import * as THREE from 'three';
import Clipper from 'clipper-lib';
import {basisFor,orderTrianglePaths} from './frames.js';
import {preciseGeometry,contourRestorer} from './cad-coordinates.js';
import {sketchSectionBounds,touchesSketchPlane} from './sketch-section-bounds.js';
import {sectionSegments,sectionCap} from './section-view.js';
const SCALE=100000;
function path(ring,outer=true){const p=ring.map(([x,y])=>({X:Math.round(x*SCALE),Y:Math.round(y*SCALE)}));if(Clipper.Clipper.Orientation(p)!==outer)p.reverse();return p;}

// Shared by region partitioning and drawing snaps. Internal tessellation edges
// disappear in the union; only the outline and hole contours remain.
export function solidSketchSection(meshes,b,offset,{nativeSegments=null,heal=true,targets,reuse,sectionKeys}={}){
 const coverage=[],keys=sectionKeys||[],candidates=[];
 for(const mesh of meshes){
  if(!mesh.visible||!touchesSketchPlane(sketchSectionBounds(mesh),b.n,offset))continue;
  targets?.add(mesh.userData.bodyId);
  if(!reuse||nativeSegments){collectCoverage(mesh,b,offset,nativeSegments,coverage);continue;}
  const key=JSON.stringify([sketchMeshStamp(mesh),b.n.toArray(),b.u.toArray(),b.v.toArray(),offset]);
  keys.push(key);candidates.push({mesh,key});
 }
 if(!reuse||nativeSegments)return combineCoverage(coverage,heal);
 // An unchanged set of intersecting bodies shares the complete planar union.
 // On a body edit retain the individual sections of unchanged neighbours.
 return reuse.memo('union',JSON.stringify([keys,heal]),()=>{
  for(const {mesh,key} of candidates){
   const rows=reuse.memo('section',key,()=>{
    const local=[];
    collectCoverage(mesh,b,offset,null,local);
    return local;
   },paths=>paths.length*320);
   for(const row of rows)coverage.push(row);
  }
  return combineCoverage(coverage,heal);
 },paths=>paths.reduce((n,p)=>n+128+p.length*80,0));
}
function combineCoverage(coverage,heal){
 const union=new Clipper.Clipper();union.AddPaths(orderTrianglePaths(coverage),Clipper.PolyType.ptSubject,true);let merged=[];
 union.Execute(Clipper.ClipType.ctUnion,merged,Clipper.PolyFillType.pftNonZero,Clipper.PolyFillType.pftNonZero);
 if(heal)for(const delta of [20,-20]){const expand=new Clipper.ClipperOffset(2),next=[];expand.AddPaths(merged,Clipper.JoinType.jtMiter,Clipper.EndType.etClosedPolygon);expand.Execute(next,delta);merged=next;}
 return merged;
}
function collectCoverage(mesh,b,offset,nativeSegments,coverage){
  const g=preciseGeometry(mesh.geometry).applyMatrix4(mesh.matrixWorld),plane=new THREE.Plane(b.n,-offset);
  const segments=sectionSegments(g,plane),cap=sectionCap(segments,plane,{precision:g.attributes.position.array instanceof Float64Array});
  if(nativeSegments)for(let i=0;i<segments.length;i+=6){const a=new THREE.Vector3(...segments.slice(i,i+3)),c=new THREE.Vector3(...segments.slice(i+3,i+6));nativeSegments.push([[a.dot(b.u),a.dot(b.v)],[c.dot(b.u),c.dot(b.v)]]);}
  try{for(const geometry of [g,cap]){
   const p=geometry.attributes.position,ix=geometry.index;
   for(let i=0;i<(ix?.count??p.count);i+=3){
    const points=[0,1,2].map(j=>new THREE.Vector3().fromBufferAttribute(p,ix?ix.getX(i+j):i+j));
    if(points.some(p=>Math.abs(plane.distanceToPoint(p))>1e-4))continue;
    const triangle=path(points.map(p=>[p.dot(b.u),p.dot(b.v)]));
    if(Math.abs(Clipper.Clipper.Area(triangle))>1)coverage.push(triangle);
   }
  }}finally{cap.dispose();g.dispose();}
}

// Native section segments restore the precision lost by the polygon union.
export function solidSketchBoundarySegments(meshes,b,offset){
 // Drawing needs original corners. Closing sub-micron seams is useful for
 // filled display partitions but would move concave sketch endpoints.
 const nativeSegments=[],rings=solidSketchSection(meshes,b,offset,{nativeSegments,heal:false}),edges=[];
 const world=point=>b.u.clone().multiplyScalar(point[0]).addScaledVector(b.v,point[1]).addScaledVector(b.n,offset);
 const restore=contourRestorer(nativeSegments);
 for(const ring of rings){const points=ring.map(p=>world(restore([p.X/SCALE,p.Y/SCALE])));for(let i=0;i<points.length;i++)edges.push([points[i],points[(i+1)%points.length]]);}
 return edges;
}

// Coplanar hits must prefer the partition over the original filled profile,
// regardless of insertion order. Intentional profile picking can reach a
// sketch plane behind a body face. Alt selects the original profile.
export function sketchRegionHit(hits,bodyHit,{whole=false,throughBody=false}={}){
 const occluded=hit=>!!bodyHit&&hit.distance>bodyHit.distance+.05;
 const visible=hits.filter(hit=>hit.object.visible!==false&&hit.object.userData.region&&(whole||throughBody||!occluded(hit)));
 const nearest=visible[0];if(!nearest)return null;
 const samePlane=visible.filter(hit=>Math.abs(hit.distance-nearest.distance)<1e-4);
 const hit=whole?samePlane.find(hit=>!hit.object.userData.region.overlapSource):samePlane.find(hit=>hit.object.userData.region.overlapSource)||nearest;
 if(!hit)return null;
 const region=hit.object.userData.region;
 return {...hit,occluded:occluded(hit),region:region.overlapSource?{...region,overlapPoint:hit.point.toArray()}:region};
}

// Display/picking uses the solid's section on the sketch plane, never its
// camera silhouette. The original profile is retained for exact BREP extrusion.
export function sketchSolidOverlapRegions(regions,meshes,{includeOutside=false,includeUnsplit=false,reuse}={}){
 const result=[],sections=new Map();
 for(const r of regions){
  const b=basisFor(r),key=[...b.n.toArray(),r.offset,...b.u.toArray(),...b.v.toArray()].join(',');
  if(!sections.has(key)){
   const targets=new Set(),sectionKeys=[],coverage=solidSketchSection(meshes,b,r.offset,{targets,reuse,sectionKeys});
   sections.set(key,{coverage,targets,sectionKeys});
  }
  const {coverage,targets,sectionKeys}=sections.get(key);if(!coverage.length&&!includeUnsplit)continue;
  const build=()=>partitionSketchRegion(r,b,coverage,targets,includeOutside,includeUnsplit);
  const patches=reuse?reuse.memo('partition',JSON.stringify([r,sectionKeys,includeOutside,includeUnsplit]),build,
   list=>list.reduce((n,v)=>n+regionWeight(v),0),true):build();
  result.push(...patches);
 }
 return result;
}
function partitionSketchRegion(r,b,coverage,targets,includeOutside,includeUnsplit){
  const result=[];
  const trees=['inside',...(includeOutside?['outside']:[])].map(side=>{
   const clip=new Clipper.Clipper(),tree=new Clipper.PolyTree();
   clip.AddPaths([path(r.outer),...r.holes.map(h=>path(h,false))],Clipper.PolyType.ptSubject,true);
   clip.AddPaths(coverage,Clipper.PolyType.ptClip,true);
   clip.Execute(side==='outside'?Clipper.ClipType.ctDifference:Clipper.ClipType.ctIntersection,tree,Clipper.PolyFillType.pftNonZero,Clipper.PolyFillType.pftNonZero);
   return {tree,side};
  });
  const patches=[];
  for(const {tree,side} of trees){
  let index=0;
  for(let node=tree.GetFirst();node;node=node.GetNext()){
   if(node.IsHole())continue;
   const outer=node.Contour().map(p=>[p.X/SCALE,p.Y/SCALE]),holes=node.Childs().filter(h=>h.IsHole()).map(h=>h.Contour().map(p=>[p.X/SCALE,p.Y/SCALE]));
   const area=(Math.abs(Clipper.Clipper.Area(node.Contour()))-node.Childs().filter(h=>h.IsHole()).reduce((s,h)=>s+Math.abs(Clipper.Clipper.Area(h.Contour())),0))/SCALE**2;
   // A fully covered sketch already has the desired selectable footprint.
   if(area<1e-5||!includeUnsplit&&Math.abs(area-r.area)<Math.max(1e-4,r.area*1e-6))continue;
   const contour=outer.map(p=>new THREE.Vector2(...p)),voids=holes.map(h=>h.map(p=>new THREE.Vector2(...p))),vertices=[...outer,...holes.flat()],triangles=THREE.ShapeUtils.triangulateShape(contour,voids);
   const triangle=triangles.sort((a,c)=>Math.abs(Clipper.Clipper.Area(path(c.map(i=>vertices[i]))))-Math.abs(Clipper.Clipper.Area(path(a.map(i=>vertices[i])))))[0];
   if(!triangle)continue;
   const center=triangle.reduce((p,i)=>[p[0]+vertices[i][0]/3,p[1]+vertices[i][1]/3],[0,0]),overlapPoint=b.u.clone().multiplyScalar(center[0]).addScaledVector(b.v,center[1]).addScaledVector(b.n,r.offset).toArray();
   patches.push({...r,id:r.id+(side==='outside'?':outside:':':overlap:')+index++,outer,holes,area,partitionSide:side,overlapSource:structuredClone(r),overlapPoint,overlapTargets:[...targets]});
  }
  }
  for(const patch of patches)result.push({...patch,partitionCount:patches.filter(p=>p.partitionSide===patch.partitionSide).length});
 return result;
}
