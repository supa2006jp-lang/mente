import {Box3,Triangle,Vector3} from 'three';
import {cadPosition} from './cad-coordinates.js';

const eps=.0002;
const point=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);

// Selections are mutable and may be cleared when a command opens. Persist
// just the model coordinates, not a mesh reference or the cursor position.
export function pickedDovetailEdge(edges){
 if(edges?.length!==1)return null;
 const e=edges[0];
 if(!e?.bodyId||e.circle||e.arc||e.curve||!point(e.a)||!point(e.b))return null;
 if(new Vector3(...e.a).distanceTo(new Vector3(...e.b))<.001)return null;
 return {bodyId:e.bodyId,a:[...e.a],b:[...e.b]};
}

const boxes=new WeakMap();
function touchingPlanes(geometry,mid,along){
 const p=cadPosition(geometry);
 if(!p?.count)return [];
 if(!boxes.has(geometry))boxes.set(geometry,new Box3().setFromBufferAttribute(p));
 if(boxes.get(geometry).distanceToPoint(mid)>eps)return [];
 const index=geometry.index,triangle=new Triangle(),normal=new Vector3(),temp=new Vector3();
 const planes=[],{faceGroups,planarFaces}=geometry.userData;
 const flat=planarFaces&&new Set(planarFaces);
 const ranges=faceGroups?.length&&flat?faceGroups.filter(f=>flat.has(f.faceId)):[{start:0,count:index?.count??p.count}];
 const read=(v,i)=>v.fromBufferAttribute(p,index?index.getX(i):i);
 for(const {start,count} of ranges){
  for(let i=start;i<start+count;i+=3){
   read(triangle.a,i);read(triangle.b,i+1);read(triangle.c,i+2);
   triangle.getNormal(normal);
   if(normal.lengthSq()<.99||Math.abs(normal.dot(along))>.0001)continue;
   if(triangle.closestPointToPoint(mid,temp).distanceToSquared(mid)>eps*eps)continue;
   // Distinguish two faces meeting only along a line from faces sharing
   // material on the same side of the picked edge.
   const inward=new Vector3().crossVectors(normal,along);
   const side=triangle.getMidpoint(temp).sub(mid).dot(inward);
   if(side<0)inward.negate();
   planes.push({normal:normal.clone(),inward});
  }
 }
 return planes;
}

// This is a quick candidate filter on visible, unlocked meshes. The kernel
// checks the actual common face, entry span and fit before changing anything.
export function dovetailPartners(edge,meshes,available){
 const a=new Vector3(...edge.a),b=new Vector3(...edge.b);
 const mid=a.clone().lerp(b,.5),along=b.sub(a).normalize();
 const source=touchingPlanes(meshes.get(edge.bodyId)?.geometry,mid,along);
 if(!source.length)return [];
 // When a third part also meets this edge from above, prefer the
 // side-by-side seam that can be entered from the top.
 const matches=[];
 for(const id of available){
  if(id===edge.bodyId)continue;
  const other=touchingPlanes(meshes.get(id)?.geometry,mid,along);
  const common=source.filter(first=>other.some(next=>
   first.normal.dot(next.normal)<-.99999&&first.inward.dot(next.inward)>.99999));
  if(common.length)matches.push({id,z:Math.min(...common.map(f=>f.inward.z))});
 }
 return matches.sort((a,b)=>a.z-b.z).map(match=>match.id);
}

export function initialDovetailWidth(edge,clearance){
 if(!edge)return 10;
 const length=new Vector3(...edge.a).distanceTo(new Vector3(...edge.b));
 const available=length-2*(4*Math.tan(12*Math.PI/180)+clearance+.3);
 return Math.min(10,Math.max(1,Math.floor(available*10)/10));
}
