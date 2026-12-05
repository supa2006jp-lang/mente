import {footSupportLoss} from './rib-foot-economy.js';
import {footPolygon} from './rib-foot-space.js';
// Candidates have already been clipped against the bed, neighboring parts and
// keepouts. Rank actual available polygons; native root checks still follow.
export function rankFootAlternatives(candidates,assessment,width,root){
 const footprint=assessment.points||assessment.hull,before=footSupportLoss(footprint,assessment);
 if(!Number.isFinite(before)||before<1e-5)return [];
 return candidates.filter(c=>c.length>=1).map(c=>{
  const gain=n=>before-footSupportLoss([...footprint,...footPolygon(c.point,c.direction,n,width,root)],assessment),maximum=gain(c.length);
  if(maximum<=1e-5)return null;
  let lo=1,hi=c.length;for(let i=0;i<10;i++){const mid=(lo+hi)/2;if(gain(mid)>=maximum*.95)hi=mid;else lo=mid;}
  const length=Math.min(c.length,Math.ceil(hi*10)/10);
  return {...c,length,gain:gain(length)};
 }).filter(Boolean).sort((a,b)=>b.gain-a.gain||a.length-b.length||a.directionIndex-b.directionIndex);
}
