import {sizeTarget,withinSizeSnap} from './sketch-size-snap.js';

// Snap dimensions relative to the start point, not to the world origin.
// A boundary contact is allowed to slide only along the same straight edge.
export function rectangleSizeSnap({start,point,basis,project,kind,edge,locked=[],centered=false,enabled=true,altKey=false,previous=[],matches=[],...options}){
 const axes=[],targets=[];
 if(!enabled||altKey||!start||!['free','boundary','referenceBoundary'].includes(kind))return {point,axes};
 const boundary=kind!=='free';
 if(boundary&&(!edge||edge.some(p=>p.distanceToSquared(point)<1e-12)))return {point,axes};
 const result=point.clone(),factor=centered?2:1,delta=point.clone().sub(start);
 for(const [i,axis] of [basis.u,basis.v].entries()){
  if(locked[i])continue;
  const value=delta.dot(axis)*factor,target=sizeTarget(value,{...options,matches:matches[i],previous:previous[i]}),whole=target?.value;
  if(!target)continue;
  const candidate=result.clone().addScaledVector(axis,(whole-value)/factor);
  // Clean only sub-micron projection noise on the fixed coordinate.
  // Larger offsets perpendicular to the edge must remain untouched.
  if(boundary&&Math.abs(whole-value)>1e-6){
   const line=edge[1].clone().sub(edge[0]);
   if(line.lengthSq()<1e-14||Math.abs(line.dot(axis))/line.length()<1-1e-12)continue;
   const t=candidate.clone().sub(edge[0]).dot(line)/line.lengthSq();
   if(t<0||t>1)continue;
  }
  if(!withinSizeSnap(result,candidate,project,target.pixels))continue;
  result.copy(candidate);axes.push(i);targets[i]=target;
 }
 return {point:axes.length?result:point,axes,targets};
}
