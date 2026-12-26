import Clipper from 'clipper-lib';
import * as THREE from 'three';
import {cadPosition,contourRestorer} from './cad-coordinates.js';
export function basisFor(f){if(f.frame)return Object.fromEntries(['u','v','n'].map(k=>[k,new THREE.Vector3(...f.frame[k])]));return f.plane==='XZ'?{u:new THREE.Vector3(1,0,0),v:new THREE.Vector3(0,0,-1),n:new THREE.Vector3(0,1,0)}:f.plane==='YZ'?{u:new THREE.Vector3(0,0,-1),v:new THREE.Vector3(0,1,0),n:new THREE.Vector3(1,0,0)}:{u:new THREE.Vector3(1,0,0),v:new THREE.Vector3(0,1,0),n:new THREE.Vector3(0,0,1)};}
export function validateFrame(frame){if(!frame||['u','v','n'].some(k=>!Array.isArray(frame[k])||frame[k].length!==3||frame[k].some(x=>!Number.isFinite(x))))throw Error('作図平面が不正です');const {u,v,n}=basisFor({frame});if([u,v,n].some(x=>Math.abs(x.length()-1)>1e-5)||u.clone().cross(v).distanceTo(n)>1e-5)throw Error('作図平面の軸が不正です');}
export function frameMatrix(f){const b=basisFor(f);return new THREE.Matrix4().makeBasis(b.u,b.v,b.n);}
export function worldPoint(r,p){const b=basisFor(r);return b.u.multiplyScalar(p[0]).addScaledVector(b.v,p[1]).addScaledVector(b.n,r.offset);}

// Each triangle contributes one scanline minimum at its largest Y. Clipper
// inserts these in a descending linked list. Feeding them in ascending order
// keeps insertion near the head. Preserve input order for equal scanlines.
export function orderTrianglePaths(paths){
 if(paths.length>128){
  const y=t=>Math.max(t[0].Y,t[1].Y,t[2].Y);
  paths.sort((a,b)=>y(a)-y(b));
 }
 return paths;
}

// Reconstruct planar regions by polygon union, including T-junctions from CSG.
// A hover, selection, and operation menu often ask for the same patch using
// different seed triangles. Cache the finished contours only, not Clipper's
// tree or the input mesh. A version or buffer change invalidates all patches.
const patchesByMesh=new WeakMap();
function meshPatches(geometry,p,index){
 const version=p.version??p.data?.version,indexVersion=index?.version;
 let cached=patchesByMesh.get(geometry);
 if(!cached||cached.p!==p||cached.index!==index||cached.version!==version||cached.indexVersion!==indexVersion||
    cached.positions!==p.array||cached.indices!==index?.array||cached.count!==p.count||cached.indexCount!==index?.count){
  cached={p,index,version,indexVersion,positions:p.array,indices:index?.array,count:p.count,indexCount:index?.count,patches:[]};
  patchesByMesh.set(geometry,cached);
 }
 return cached.patches;
}
function contourBounds(path){
 let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
 for(const {X,Y} of path){x0=Math.min(x0,X);y0=Math.min(y0,Y);x1=Math.max(x1,X);y1=Math.max(y1,Y);}
 return {path,x0,x1,y0,y1};
}
function inside(q,ring){
 return q.X>=ring.x0&&q.X<=ring.x1&&q.Y>=ring.y0&&q.Y<=ring.y1&&Clipper.Clipper.PointInPolygon(q,ring.path)!==0;
}
function onPatch(q,patch){
 return inside(q,patch.boundary)&&!patch.cutouts.some(h=>inside(q,h));
}
// Geometry snapshots from the viewport worker use the same coordinate frame,
// orientation and polygon tests as an interactive pick. Never cache a face ID.
export function preparedPatches(g){
 return meshPatches(g,cadPosition(g),g.index).map(p=>({...p,n:p.n.toArray()}));
}
export function installPatches(g,records){
 const patches=meshPatches(g,cadPosition(g),g.index);
 for(const patch of records){
  if(patches.length>=6)break;
  patches.push({...patch,n:new THREE.Vector3(...patch.n)});
 }
}
const copyRing=ring=>ring.map(point=>point.slice());
export function planarFace(geometry,triangle,{includeTriangles=false}={}){
 const p=cadPosition(geometry),ix=geometry.index,count=ix?ix.count:p.count;
 const read=(i,target)=>target.fromBufferAttribute(p,ix?ix.getX(i):i);
 const a=read(triangle*3,new THREE.Vector3()),b=read(triangle*3+1,new THREE.Vector3()),c=read(triangle*3+2,new THREE.Vector3());
 const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize(),offset=n.dot(a);
 const reference=Math.abs(n.x)<.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0);
 const u=reference.addScaledVector(n,-reference.dot(n)).normalize(),v=n.clone().cross(u),scale=100000;
 const center=a.clone().add(b).add(c).multiplyScalar(1/3),click={X:Math.round(center.dot(u)*scale),Y:Math.round(center.dot(v)*scale)};
 const patches=count>=192?meshPatches(geometry,p,ix):null;
 const hit=patches?.find(entry=>entry.offset===offset&&entry.n.equals(n)&&(!includeTriangles||entry.triangleRanges)&&onPatch(click,entry));
 const face=patch=>({
  ...(includeTriangles?{triangleRanges:patch.triangleRanges.map(range=>({...range}))}:{}),
  id:'face-'+crypto.randomUUID(),plane:'CUSTOM',frame:{u:u.toArray(),v:v.toArray(),n:n.toArray()},offset,
  outer:copyRing(patch.outer),holes:patch.holes.map(copyRing),area:patch.area,sourceIds:[]
 });
 if(hit)return face(hit);
 // Keep ranges on cached faces even when the first caller only needs the
 // contour. Highlighting and the coplanar command use the same patch.
 const rangesNeeded=includeTriangles||!!patches;
 const paths=[],segments=p.array instanceof Float64Array?[]:null,triangles=[];
 const ps=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],normal=new THREE.Vector3(),side=new THREE.Vector3();
 for(let i=0;i<count;i+=3){
  read(i,ps[0]);read(i+1,ps[1]);read(i+2,ps[2]);
  normal.subVectors(ps[1],ps[0]).cross(side.subVectors(ps[2],ps[0])).normalize();
  if(normal.dot(n)<.999999||ps.some(q=>Math.abs(n.dot(q)-offset)>1e-4))continue;
  const projected=ps.map(q=>[q.dot(u),q.dot(v)]);
  if(segments)for(let j=0;j<3;j++)segments.push([projected[j],projected[(j+1)%3]]);
  const path=projected.map(q=>({X:Math.round(q[0]*scale),Y:Math.round(q[1]*scale)}));
  if(!Clipper.Clipper.Orientation(path))path.reverse();
  paths.push(path);
  if(rangesNeeded)triangles.push({start:i,center:{X:Math.round(projected.reduce((sum,q)=>sum+q[0],0)*scale/3),Y:Math.round(projected.reduce((sum,q)=>sum+q[1],0)*scale/3)}});
 }
 const union=new Clipper.Clipper();union.AddPaths(orderTrianglePaths(paths),Clipper.PolyType.ptSubject,true);let merged=[];union.Execute(Clipper.ClipType.ctUnion,merged,Clipper.PolyFillType.pftNonZero,Clipper.PolyFillType.pftNonZero);
 // Close only sub-micron mesh seams; preserve actual openings and disconnected faces.
 for(const delta of [20,-20]){const co=new Clipper.ClipperOffset(2);co.AddPaths(merged,Clipper.JoinType.jtMiter,Clipper.EndType.etClosedPolygon);const out=[];co.Execute(out,delta);merged=out;}
 const cl=new Clipper.Clipper();cl.AddPaths(merged,Clipper.PolyType.ptSubject,true);const tree=new Clipper.PolyTree();cl.Execute(Clipper.ClipType.ctUnion,tree,Clipper.PolyFillType.pftNonZero,Clipper.PolyFillType.pftNonZero);
 let selected=null;
 for(let node=tree.GetFirst();node;node=node.GetNext()){
  if(node.IsHole()||!Clipper.Clipper.PointInPolygon(click,node.Contour()))continue;
  if(node.Childs().some(h=>h.IsHole()&&Clipper.Clipper.PointInPolygon(click,h.Contour())))continue;
  selected=node;break;
 }
 if(!selected)throw Error('選択面の輪郭を取得できません');
 const recover=segments?contourRestorer(segments):null;
 const restore=q=>{const point=[q.X/scale,q.Y/scale];return recover?recover(point):point;};
 const boundary=contourBounds(selected.Contour()),cutouts=selected.Childs().filter(h=>h.IsHole()).map(h=>contourBounds(h.Contour()));
 const outer=boundary.path.map(restore),holes=cutouts.filter(h=>Math.abs(Clipper.Clipper.Area(h.path))>scale*scale*1e-6).map(h=>h.path.map(restore));
 const area=r=>Math.abs(r.reduce((s,p,i)=>s+p[0]*r[(i+1)%r.length][1]-p[1]*r[(i+1)%r.length][0],0)/2);
 const patch={n,offset,boundary,cutouts,outer,holes,area:area(outer)-holes.reduce((s,h)=>s+area(h),0)};
 if(rangesNeeded){
  const ranges=patch.triangleRanges=[];
  for(const {start,center} of triangles){
   if(!onPatch(center,patch))continue;
   const previous=ranges.at(-1);
   if(previous&&previous.start+previous.count===start)previous.count+=3;
   else ranges.push({start,count:3});
  }
 }
 if(patches){
  patches.unshift(patch);
  if(patches.length>6)patches.pop();
 }
 return face(patch);
}
