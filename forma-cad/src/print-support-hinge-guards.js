import {Vector3} from 'three';
import {supportShapeBounds as bounds} from './print-support-solid-groups.js';
import {supportHoleCylinder} from './print-support-hole-protection.js';

const valid=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
const vec=a=>new Vector3(...a);
const axes=[[1,0,0],[0,1,0],[0,0,1]];
function moved(guard,move){
 const pivot=vec(move.rotation&&move.pivot||[0,0,0]),point=vec(guard.center).sub(pivot),axis=vec(guard.axis);
 const angles=move.rotation||['X','Y','Z'].map(k=>k===(move.axis||'Z')?move.angle:0);
 angles.forEach((deg,i)=>{
  if(!deg)return;
  for(const v of [point,axis])v.applyAxisAngle(vec(axes[i]),deg*Math.PI/180);
 });
 point.add(pivot).add(vec([move.x,move.y,move.z]));
 return {...guard,center:point.toArray(),axis:axis.toArray()};
}

// Only follow a hinge belonging to this target. The guard dimensions come from
// the generated hinge, in its actual print pose, not nominal design defaults.
export function hingeGuards(features,target,margin=.6){
 const i=features.findLastIndex(f=>f.spec?.type==='offsetHinge'&&[f.spec.target,f.spec.other].includes(target));
 const h=features[i]?.analysis?.offsetHinge;
 if(!h||!valid(h.pivot)||!valid(h.axis))return [];
 const parts=[features[i].spec.target,features[i].spec.other];
 const half=(h.totalLength??h.length)/2+margin;
 let guards=[{kind:'hinge',center:h.pivot,axis:h.axis,radius:h.outerDiameter/2,depth:half,outside:half,margin,owner:target}];
 const l=h.latch;
 if(l&&valid(l.outward))for(const center of l.points||[l.point]){
  const radius=Math.hypot((l.width||l.keeperWidth||6)/2,(l.tipLength||3)+(l.release||0));
  guards.push({kind:'latch',center,axis:l.outward,radius,depth:(l.reach||3)+margin,outside:margin+1,margin,owner:parts[l.hookIndex]});
 }
 for(const feature of features.slice(i+1)){
  const op=feature.spec;
  if(op?.type!=='move'||op.copy||op.moveMode==='複製して移動')continue;
  guards=guards.map(g=>feature.outputs?.some(o=>o.id===g.owner)?moved(g,feature.analysis?.contactMove?.transform??op):g);
 }
 return guards.filter(g=>valid(g.center)&&valid(g.axis)&&Math.abs(Math.hypot(...g.axis)-1)<.001&&
  [g.radius,g.depth,g.outside].every(d=>Number.isFinite(d)&&d>0&&d<100000));
}

export function hingeTools(guards,hold){
 return guards.map(protection=>{
  const shape=hold(supportHoleCylinder(protection));
  return {shape,bounds:bounds(shape),protection};
 });
}
