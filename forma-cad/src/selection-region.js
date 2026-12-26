// Decompose a freehand loop into non-overlapping convex strips. An even-odd
// fill matches the SVG preview even when the stroke crosses itself. Keeping
// separate spans matters for U-shaped loops and partially occluded edges.
const eps=1e-8;
const lerp=(a,b,t)=>({x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y)});
const side=(a,b,p)=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);
const bounds=points=>{
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
 for(const {x,y} of points){
  left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
 }
 return {left,right,top,bottom};
};
const overlaps=(a,b)=>a.left<=b.right&&b.left<=a.right&&a.top<=b.bottom&&b.top<=a.bottom;
function stripCells(points){
 const segments=[],levels=new Set();
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length];
  if(Math.abs(b.y-a.y)<eps)continue;
  const box=bounds([a,b]),slope=(b.x-a.x)/(b.y-a.y);
  const at=y=>a.x+slope*(y-a.y);
  levels.add(a.y);levels.add(b.y);
  for(const q of segments){
   if(!overlaps(box,q)||Math.abs(slope-q.slope)<eps)continue;
   const y=a.y+(q.at(a.y)-a.x)/(slope-q.slope);
   if(y>Math.max(box.top,q.top)+eps&&y<Math.min(box.bottom,q.bottom)-eps)levels.add(y);
  }
  segments.push({...box,slope,at});
 }
 const ordered=[...levels].sort((a,b)=>a-b),cells=[];
 for(let i=1;i<ordered.length;i++){
  const lo=ordered[i-1],hi=ordered[i],y=(lo+hi)/2;
  if(hi-lo<eps)continue;
  const row=segments.filter(s=>s.top<y&&s.bottom>y).sort((a,b)=>a.at(y)-b.at(y));
  for(let j=1;j<row.length;j+=2){
   const a=row[j-1],b=row[j];
   if(b.at(y)-a.at(y)<eps)continue;
   const poly=[{x:a.at(lo),y:lo},{x:b.at(lo),y:lo},{x:b.at(hi),y:hi},{x:a.at(hi),y:hi}];
   const edges=poly.map((p,i)=>[p,poly[(i+1)%4]]).filter(([a,b])=>Math.hypot(a.x-b.x,a.y-b.y)>eps);
   cells.push({...bounds(poly),edges});
  }
 }
 return cells;
}
function clipped(points,cell){
 for(const [u,v] of cell.edges){
  const next=[];
  for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length],p=side(u,v,a),q=side(u,v,b);
   if(p>=-eps)next.push(a);
   if(p>eps&&q< -eps||p< -eps&&q>eps)next.push(lerp(a,b,p/(p-q)));
  }
  if(!next.length)return [];
  points=next;
 }
 return points;
}
const area=poly=>{
 let n=0;
 for(let i=2;i<poly.length;i++)n+=side(poly[0],poly[i-1],poly[i]);
 return Math.abs(n)/2;
};
export function lassoRegion(points){
 const box=bounds(points),cells=stripCells(points);
 if(!cells.length)return null;
 function* near(query){
  if(!overlaps(box,query))return;
  let a=0,b=cells.length;
  while(a<b){const m=(a+b)>>1;if(cells[m].bottom<query.top)a=m+1;else b=m;}
  for(let i=a;i<cells.length&&cells[i].top<=query.bottom;i++)if(overlaps(cells[i],query))yield cells[i];
 }
 function spans(a,b){
  const result=[];
  pieces:for(const cell of near(bounds([a,b]))){
   let lo=0,hi=1;
   for(const [u,v] of cell.edges){
    const p=side(u,v,a),q=side(u,v,b);
    if(p< -eps&&q< -eps)continue pieces;
    if(p< -eps)lo=Math.max(lo,p/(p-q));
    if(q< -eps)hi=Math.min(hi,p/(p-q));
    if(lo>hi+eps)continue pieces;
   }
   result.push([lo,hi]);
  }
  result.sort((a,b)=>a[0]-b[0]);
  const merged=[];
  for(const s of result){
   const last=merged.at(-1);
   if(!last||s[0]>last[1]+eps)merged.push(s);
   else last[1]=Math.max(last[1],s[1]);
  }
  return merged;
 }
 function covers(a,b){
  const list=spans(a,b);
  return list.length===1&&list[0][0]<=eps&&list[0][1]>=1-eps;
 }
 function path(pts,crossing){
  if(crossing)return pts.some((b,i)=>i&&spans(pts[i-1],b).length);
  return pts.every((b,i)=>!i||covers(pts[i-1],b));
 }
 function triangles(pts,crossing){
  const query=bounds(pts),parts=[];
  if(!crossing&&(query.left<box.left||query.right>box.right||query.top<box.top||query.bottom>box.bottom))return [];
  let total=0;
  for(const cell of near(query)){
   const part=clipped(pts,cell);
   if(part.length){parts.push(part);if(!crossing)total+=area(part);}
  }
  if(crossing||!parts.length)return parts;
  const size=area(pts);
  const full=size>eps?total>=size-Math.max(eps,size*1e-9):pts.every((p,i)=>covers(p,pts[(i+1)%pts.length]));
  return full?[pts]:[];
 }
 return {...box,path,spans,triangles};
}
