import {pointInRing,ringArea} from './regions.js';
import {containsRimRectangle} from './rim-band.js';

// The selected face and the section contours are in sketch-plane coordinates.
// Use the same outer extents as the face grid. Off-centre holes must not move
// the centre, but a corner cannot land in the void.
const tolerance=1e-5;
function onSegment([x,y],[ax,ay],[bx,by]){
 const dx=bx-ax,dy=by-ay;
 const t=Math.min(1,Math.max(0,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));
 return Math.hypot(x-ax-t*dx,y-ay-t*dy)<=tolerance;
}
function onEdge(p,loop){
 for(let i=0,j=loop.length-1;i<loop.length;j=i++){
  if(onSegment(p,loop[j],loop[i]))return true;
 }
 return false;
}

// A section can split one CAD edge into several collinear segments across
// the ring seam. Follow only adjacent segments, never jump over a notch.
function edgeGuides(start,loop){
 const n=loop.length,at=i=>loop[(i+n)%n],edges=[];
 for(let i=0;i<n;i++){
  const p=at(i),q=at(i+1);
  if(!onSegment(start,p,q)||Math.hypot(q[0]-p[0],q[1]-p[1])<tolerance)continue;
  let lo=i,hi=i+1;
  while(hi-lo<n-1&&onSegment(at(lo),at(lo-1),q))lo--;
  while(hi-lo<n-1&&onSegment(at(hi),p,at(hi+1)))hi++;
  i=hi-1;
  const a=at(lo),b=at(hi);
  if(edges.some(e=>e.a===a&&e.b===b))continue;
  const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
  // Do not treat the tiny chords of a tessellated rim as individual sides.
  // Retain a long straight side even if both its ends have small fillets.
  const continues=([x,y],[u,v])=>{
   const span=Math.hypot(u-x,v-y);
   return Math.abs(span-length)<length*.1&&((u-x)*dx+(v-y)*dy)>.94*span*length;
  };
  if(n>8&&continues(at(lo-1),a)&&continues(b,at(hi+1)))continue;
  const center=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const unit=[dx/length,dy/length];
  const along=Math.max(0,Math.min(length,(start[0]-a[0])*unit[0]+(start[1]-a[1])*unit[1]));
  if(Math.abs(length-2*along)<.1)continue;
  const uv=b.map((v,j)=>v-along*unit[j]);
  if(uv.some((v,j)=>!Number.isFinite(v)||Math.abs(v-start[j])>10000))continue;
  const axes=Math.abs(dy)<tolerance?[0]:Math.abs(dx)<tolerance?[1]:[0,1];
  edges.push({a,b,center,uv,unit,axes,margin:Math.min(along,length-along)});
  if(edges.length===2)break;
 }
 return edges;
}

// Trace a normal from the chosen side into the material, stopping at the
// first contour. A deeper pocket must not win through a nearer wall.
function firstCrossing(p,unit,inward,loops){
 let best=null;
 for(const loop of loops)for(let i=0,j=loop.length-1;i<loop.length;j=i++){
  const a=loop[j],b=loop[i],dx=b[0]-a[0],dy=b[1]-a[1];
  const span=dx*unit[0]+dy*unit[1];
  if(Math.abs(span)<tolerance)continue;
  const t=((p[0]-a[0])*unit[0]+(p[1]-a[1])*unit[1])/span;
  if(t< -1e-8||t>1+1e-8)continue;
  const depth=(a[0]+dx*t-p[0])*inward[0]+(a[1]+dy*t-p[1])*inward[1];
  if(depth<=tolerance||best&&depth>=best.depth)continue;
  best={loop,depth,parallel:Math.abs(dx*inward[0]+dy*inward[1])<=tolerance};
 }
 return best;
}

// Fix the opposite corner ONCE, at the first click. On a rim the centre
// lies halfway across the material, not on the outside of the tray.
function completeEdgeGuide(start,edge,source,loops,orientation){
 const {unit,uv,center}=edge;
 const inward=[-unit[1]*orientation,unit[0]*orientation];
 const hit=firstCrossing(uv,unit,inward,loops);
 if(!hit)return;
 const across=(p,t)=>p.map((v,i)=>v+inward[i]*hit.depth*t);
 edge.normalEnd=across(uv,1);
 // Only pair a real inner contour with its exterior. Detached outlines,
 // the far side of a plain plate and small unrelated holes are not rims.
 if(!hit.parallel||hit.depth>=Math.hypot(edge.b[0]-edge.a[0],edge.b[1]-edge.a[1]))return;
 if((source===loops[0])===(hit.loop===loops[0]))return;
 for(const p of [start,center]){
  const other=firstCrossing(p,unit,inward,loops);
  if(!other?.parallel||other.loop!==hit.loop||Math.abs(other.depth-hit.depth)>tolerance)return;
 }
 const pivot=across(center,.5),opposite=pivot.map((v,i)=>2*v-start[i]);
 if(opposite.some((v,i)=>Math.abs(v-start[i])<.1||Math.abs(v-start[i])>10000))return;
 // A cutout between the three normals still interrupts the band. Inset
 // by two contour units to ignore rounding of a shared, rotated boundary.
 const inset=2*tolerance/hit.depth;
 const band=[across(start,inset),across(uv,inset),across(uv,1-inset),across(start,1-inset)];
 if(!containsRimRectangle(band,{outer:loops[0],holes:loops.slice(1)}))return;
 edge.rim={center:pivot,uv:opposite};
}

function guides(start,bodyId,face,loops){
 const edges=[];
 for(const loop of loops){
  edges.push(...edgeGuides(start,loop));
  if(!edges.length)continue;
  const orientation=(ringArea(loop)>0?1:-1)*(loop===loops[0]?1:-1);
  for(const edge of edges)completeEdgeGuide(start,edge,loop,loops,orientation);
  break;
 }
 return face||edges.length?{bodyId,face,edges}:null;
}

function mirror(start,outer,bodyId){
 let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
 for(const [x,y] of outer){
  left=Math.min(left,x);right=Math.max(right,x);
  bottom=Math.min(bottom,y);top=Math.max(top,y);
 }
 const center=[(left+right)/2,(bottom+top)/2];
 const uv=center.map((v,i)=>2*v-start[i]);
 // A start on a centreline would produce a degenerate rectangle.
 if(uv.some((v,i)=>!Number.isFinite(v)||Math.abs(v-start[i])<.1||Math.abs(v-start[i])>10000))return null;
 return {start,center,uv,bodyId};
}

// A section of one solid may have several disconnected islands. Choose the
// innermost enclosing contour and keep both corners on that same island.
function island(loops,p){
 let found=null;
 for(const loop of loops){
  if(found&&Math.abs(loop.area)>=Math.abs(found.area))continue;
  if(onEdge(p,loop.points)){
   if(loop.area>0)found=loop;
  }else if(pointInRing(p,loop.points))found=loop;
 }
 return found?.area>0?found:null;
}

export function rectangleGuides(start,{face=null,solids=[]}={}){
 if(face?.outer?.length){
  const contains=p=>(pointInRing(p,face.outer)||onEdge(p,face.outer))&&
   !(face.holes??[]).some(h=>pointInRing(p,h)&&!onEdge(p,h));
  if(!contains(start))return null;
  const guide=mirror(start,face.outer,face.bodyId);
  return guides(start,face.bodyId,guide&&contains(guide.uv)?guide:null,[face.outer,...(face.holes??[])]);
 }
 let best=null;
 for(const solid of solids){
  const loops=solid.rings.map(ring=>{
   const points=ring.map(([a])=>a);
   return {points,area:ringArea(points)};
  });
  const outer=island(loops,start);
  if(!outer||best&&outer.area>=best.area)continue;
  const guide=mirror(start,outer.points,solid.bodyId);
  best={area:outer.area,bodyId:solid.bodyId,outer,loops,guide:guide&&island(loops,guide.uv)===outer?guide:null};
 }
 if(!best)return null;
 const holes=best.loops.filter(l=>l.area<0).map(l=>l.points);
 return guides(start,best.bodyId,best.guide,[best.outer.points,...holes]);
}

export function rectangleSymmetry(start,options){
 return rectangleGuides(start,options)?.face??null;
}
