// Snap dimensions relative to the start point, not to the world origin.
// A boundary contact is allowed to slide only along the same straight edge.
export function rectangleSizeSnap({start,point,basis,project,kind,edge,locked=[],centered=false,enabled=true,altKey=false}){
 const axes=[];
 if(!enabled||altKey||!start||!['free','boundary','referenceBoundary'].includes(kind))return {point,axes};
 const boundary=kind!=='free';
 if(boundary&&(!edge||edge.some(p=>p.distanceToSquared(point)<1e-12)))return {point,axes};
 const result=point.clone(),factor=centered?2:1,delta=point.clone().sub(start);
 for(const [i,axis] of [basis.u,basis.v].entries()){
  if(locked[i])continue;
  const value=delta.dot(axis)*factor,whole=Math.sign(value)*Math.round(Math.abs(value));
  if(!whole||Math.abs(whole)>10000||Math.abs(whole-value)>.25)continue;
  const candidate=result.clone().addScaledVector(axis,(whole-value)/factor);
  // Clean only sub-micron projection noise on the fixed coordinate.
  // Larger offsets perpendicular to the edge must remain untouched.
  if(boundary&&Math.abs(whole-value)>1e-6){
   const line=edge[1].clone().sub(edge[0]);
   if(line.lengthSq()<1e-14||Math.abs(line.dot(axis))/line.length()<1-1e-12)continue;
   const t=candidate.clone().sub(edge[0]).dot(line)/line.lengthSq();
   if(t<0||t>1)continue;
  }
  const a=project(result),b=project(candidate);
  if(Math.hypot(b.x-a.x,b.y-a.y)>6)continue;
  result.copy(candidate);axes.push(i);
 }
 return {point:axes.length?result:point,axes};
}
