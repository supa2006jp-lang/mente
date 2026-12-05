// A geometric footprint heuristic, not a stiffness or stability simulation.
// Compare the contact hull on a fixed set of rays. Without a centroid, use spans.
import {supportHull,supportMargins} from './rib-support-polygon.js';
import {footDirections,footPolygon} from './rib-foot-space.js';
export function footSupportLoss(points,assessment){
 const edges=supportMargins(supportHull(points),assessment.center);if(!edges.length)return Infinity;
 return footDirections.reduce((sum,d)=>{const distance=Math.min(...edges.filter(e=>e.outward[0]*d[0]+e.outward[1]*d[1]>1e-6).map(e=>e.margin/(e.outward[0]*d[0]+e.outward[1]*d[1])));return sum+Math.max(0,assessment.desired-distance)**2;},0);
}
export function economyFootLengths(points,length,assessment,width=4,root=2){
 if(assessment?.known&&points.length){
  let footprint=assessment.points||assessment.hull;const lengths=Array(8).fill(0),center=assessment.center,desired=assessment.desired;
  const loss=points=>footSupportLoss(points,assessment);
  let previous=loss(footprint);
  for(let step=0;step<4&&previous>1e-5;step++){
   const candidates=footDirections.map((direction,index)=>{if(lengths[index])return null;const project=p=>p[0]*direction[0]+p[1]*direction[1],edge=Math.max(...points.map(project)),anchor=points.filter(p=>project(p)>edge-.01).sort((a,b)=>Math.hypot(a[0]-center[0],a[1]-center[1])-Math.hypot(b[0]-center[0],b[1]-center[1]))[0],polygon=n=>footPolygon(anchor,direction,n,width,root),gain=previous-loss([...footprint,...polygon(length)]);return {index,gain,polygon};}).filter(c=>c&&c.gain>1e-5).sort((a,b)=>b.gain-a.gain||a.index-b.index);
   const best=candidates[0];if(!best)break;let lo=1,hi=length;for(let n=0;n<10;n++){const mid=(lo+hi)/2,gain=previous-loss([...footprint,...best.polygon(mid)]);if(gain>=best.gain*.95)hi=mid;else lo=mid;}
   const requested=Math.max(1,Math.min(length,Math.ceil(hi*10)/10));lengths[best.index]=requested;footprint=[...footprint,...best.polygon(requested)];previous=loss(footprint);
  }return lengths;
 }
 if(!points.length)return Array(8).fill(0);
 const spans=[0,1].map(i=>Math.max(...points.map(p=>p[i]))-Math.min(...points.map(p=>p[i])));
 const target=Math.max(...spans,Math.min(...spans)+length);
 const lengths=spans.map(s=>{const n=Math.min(length,Math.max(0,(target-s)/2));return n>=1?Number(n.toFixed(3)):0;});
 return [lengths[0],lengths[0],lengths[1],lengths[1],0,0,0,0];
}
