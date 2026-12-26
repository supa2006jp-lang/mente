import {pointInRing,ringArea} from './regions.js';

// The selected face and the section contours are in sketch-plane coordinates.
// Use the same outer extents as the face grid. Off-centre holes must not move
// the centre, but a corner cannot land in the void.
function onEdge([x,y],loop){
 for(let i=0,j=loop.length-1;i<loop.length;j=i++){
  const [ax,ay]=loop[j],[bx,by]=loop[i],dx=bx-ax,dy=by-ay;
  const t=Math.min(1,Math.max(0,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));
  if(Math.hypot(x-ax-t*dx,y-ay-t*dy)<=1e-5)return true;
 }
 return false;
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

export function rectangleSymmetry(start,{face=null,solids=[]}={}){
 if(face?.outer?.length){
  const contains=p=>(pointInRing(p,face.outer)||onEdge(p,face.outer))&&
   !(face.holes??[]).some(h=>pointInRing(p,h)&&!onEdge(p,h));
  if(!contains(start))return null;
  const guide=mirror(start,face.outer,face.bodyId);
  return guide&&contains(guide.uv)?guide:null;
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
  best={area:outer.area,guide:guide&&island(loops,guide.uv)===outer?guide:null};
 }
 return best?.guide??null;
}
