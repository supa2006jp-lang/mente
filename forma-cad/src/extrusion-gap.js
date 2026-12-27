import {basisFor} from './frames.js';
import {validateRegion} from './regions.js';

// Selection contours can contain extra collinear vertices from tessellation.
// All tests are in mm in the selected plane, independently of camera zoom.
// Match planarFace's tolerance. Projecting the end of a long rotated
// rail back into sketch coordinates can introduce a few 1e-5 mm.
const eps=1e-4;
const near=(a,b)=>Math.abs(a-b)<=eps;
function project(region,anchor,basis){
 const {u,v,n}=basisFor(region);
 if(n.dot(basis.n)<1-1e-8)return null;
 const projected=[];
 for(const [x,y] of region.outer){
  const p=u.clone().multiplyScalar(x).addScaledVector(v,y).addScaledVector(n,region.offset);
  if(!near(p.dot(basis.n),anchor.offset))return null;
  projected.push([p.dot(basis.u),p.dot(basis.v)]);
 }
 return projected;
}
function axes(...rings){
 let longest=0,dx,dy;
 for(const points of rings)for(let i=0;i<points.length;i++){
  const p=points[i],q=points[(i+1)%points.length];
  const x=q[0]-p[0],y=q[1]-p[1],length=Math.hypot(x,y);
  if(length>longest){longest=length;dx=x/length;dy=y/length;}
 }
 return longest>eps?[dx,dy]:null;
}
function rectangle(points,axis){
 const [c,s]=axis;
 const ring=points.map(([x,y])=>[c*x+s*y,c*y-s*x]);
 let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
 for(const [x,y] of ring){
  x0=Math.min(x,x0);x1=Math.max(x,x1);
  y0=Math.min(y,y0);y1=Math.max(y,y1);
 }
 if(x1-x0<=eps||y1-y0<=eps)return null;
 // Every edge must lie on a side. A bounding box alone would also accept
 // chamfers, L shapes, notches and trapezoids and accidentally cap them.
 let length=0;
 for(let i=0;i<ring.length;i++){
  const [x,y]=ring[i],[a,b]=ring[(i+1)%ring.length];
  if(!(near(x,x0)&&near(a,x0)||near(x,x1)&&near(a,x1)||
       near(y,y0)&&near(b,y0)||near(y,y1)&&near(b,y1)))return null;
  length+=Math.hypot(x-a,y-b);
 }
 return Math.abs(length-2*(x1-x0+y1-y0))<=8*eps?{x0,x1,y0,y1}:null;
}
function contour(left,right,axis){
 const width=right.x0-left.x1;
 if(width<=eps)return null;
 // Only bridge the common span of facing sides. Keep both overhanging
 // ends intact, even if the two rectangles differ in length or width.
 if(near(left.y0,right.y0))right.y0=left.y0;
 if(near(left.y1,right.y1))right.y1=left.y1;
 const lo=Math.max(left.y0,right.y0),hi=Math.min(left.y1,right.y1);
 if(hi-lo<=eps)return null;
 const ring=[[left.x0,left.y0]];
 if(left.y0<lo)ring.push([left.x1,left.y0],[left.x1,lo]);
 if(right.y0<lo)ring.push([right.x0,lo],[right.x0,right.y0]);
 ring.push([right.x1,right.y0],[right.x1,right.y1]);
 if(right.y1>hi)ring.push([right.x0,right.y1],[right.x0,hi]);
 if(left.y1>hi)ring.push([left.x1,hi],[left.x1,left.y1]);
 ring.push([left.x0,left.y1]);
 const [c,s]=axis,outer=ring.map(([x,y])=>[c*x-s*y,s*x+c*y]);
 const area=r=>(r.x1-r.x0)*(r.y1-r.y0);
 return {outer,area:area(left)+area(right)+width*(hi-lo),width,span:hi-lo};
}

export function fillRectangleGap(regions,anchor=regions?.at(-1)){
 if(!Array.isArray(regions)||regions.length!==2||!anchor)return null;
 const pair=regions[0]===anchor||anchor.id!=null&&regions[0]?.id===anchor.id?[regions[1],regions[0]]:regions;
 if(pair.some(r=>!r||r.gapFill||r.overlapSource||r.holes?.length||r.ellipses?.length||!r.outer?.length))return null;
 const basis=basisFor(anchor),a=project(pair[0],anchor,basis),b=project(pair[1],anchor,basis);
 if(!a||!b)return null;
 const axis=axes(b,a);
 if(!axis)return null;
 for(const direction of [axis,[-axis[1],axis[0]]]){
  let left=rectangle(a,direction),right=rectangle(b,direction);
  if(!left||!right)return null;
  if(left.x0>right.x0)[left,right]=[right,left];
  const joined=contour(left,right,direction);
  if(!joined)continue;
  const {outer,area,width,span}=joined;
  // This is a new planar profile. Resolving a native face by its bodyId
  // would replace the whole outline with the last face that was clicked.
  const source=anchor.cadFace?.bodyId||anchor.bodyId||anchor.gridSourceBodyId;
  return {id:'gap-fill-'+JSON.stringify(pair.map(r=>r.id)),plane:anchor.plane,
   ...(anchor.frame?{frame:structuredClone(anchor.frame)}:{}),offset:anchor.offset,
   ...(source?{gridSourceBodyId:source}:{}),outer,holes:[],area,
   sourceIds:[...new Set(pair.flatMap(r=>r.sourceIds||[]))],
   gapFill:{width,span,sources:structuredClone(pair)}};
 }
 return null;
}

// Reject malformed nested references instead of recursing through arbitrary
// saved documents when a sketch is edited.
export function gapSources(region){
 const sources=region.gapFill?.sources;
 if(!Array.isArray(sources)||sources.length!==2||
   ![region.gapFill.width,region.gapFill.span].every(n=>Number.isFinite(n)&&n>eps)||
   sources.some(r=>!r||r.gapFill||r.overlapSource||
   !Array.isArray(r.sourceIds??[])||r.holes?.length))throw Error('隙間を埋める元の長方形を2つ選び直してください');
 sources.forEach(validateRegion);
 return sources;
}
