import {snapThresholds} from './sketch-snap-options.js';

// All distances here are the values shown to the user. Work in tenths to
// keep decimal steps exact. Never let attraction collapse a feature to zero.
export function sizeTarget(value,{step=1,strength='standard',previous=null,matches=[],increment=true,maximum=10000}={}){
 const magnitude=Math.abs(value),sign=Math.sign(value);
 if(!Number.isFinite(magnitude)||!sign)return null;
 const {pixels,band,release}=snapThresholds(strength);
 let best=null;
 function offer(target,match){
  if(!Number.isFinite(target)||target<.099999999||target>maximum+1e-9)return;
  const held=previous?.value===sign*target&&previous?.match===match;
  const distance=Math.abs(target-magnitude);
  const limit=match?Math.min(1,step)*band:step*band;
  if(distance>Math.min(.49*step,limit*(held?release:1))+1e-10)return;
  // Prefer the closest result, with a small dead band for a held reference.
  const cost=distance*(held?.75:1);
  if(best&&cost>best.cost+1e-9)return;
  best={value:sign*target,match,cost,pixels:pixels*(held?release:1)};
 }
 if(increment)offer(Math.round(Math.round(magnitude/step)*step*10)/10,null);
 for(const ref of matches)offer(ref.size,ref);
 return best;
}
export function wholeMillimetres(value){return sizeTarget(value)?.value??null;}
export function withinSizeSnap(a,b,project,pixels=6){
 const p=project(a),q=project(b);
 return !!p&&!!q&&Math.hypot(q.x-p.x,q.y-p.y)<=pixels+1e-8;
}

// Intersect the finite segment with the requested radius in the sketch
// plane. Never pull a contact off its edge or jump to a different edge.
function alongEdge(start,point,edge,radius){
 if(!edge||edge.some(p=>p.distanceToSquared(point)<1e-12))return null;
 const [a,b]=edge,u=b.clone().sub(a),length=u.length();
 if(length<1e-7)return null;
 u.multiplyScalar(1/length);
 const foot=start.clone().sub(a).dot(u);
 const base=a.clone().addScaledVector(u,foot);
 const h2=radius*radius-base.distanceToSquared(start);
 if(h2 < -1e-9)return null;
 const h=Math.sqrt(Math.max(0,h2));
 let nearest=null,best=Infinity;
 for(const t of [foot-h,foot+h]){
  if(t<0||t>length)continue;
  const candidate=a.clone().addScaledVector(u,t);
  const distance=candidate.distanceToSquared(point);
  if(distance<best){best=distance;nearest=candidate;}
 }
 return nearest;
}

// A diameter of 17 mm places the cursor 8.5 mm from the centre. For a
// line the same operation scales its direction without changing the angle.
// Point snaps, perpendicular feet and grid intersections are already exact.
export function radialSizeResult({start,point,project,kind,edge,diameter=false,factor=diameter?2:1,angleLocked=false,locked=false,enabled=true,altKey=false,...options}){
 if(!enabled||altKey||locked||!start||!['free','angle','boundary','referenceBoundary','parallel','normal','tangentLine'].includes(kind))return null;
 const delta=point.clone().sub(start),length=delta.length();
 const target=sizeTarget(length*factor,{...options,maximum:factor===1&&!options.polygon?10000:factor*5000});
 if(!target)return null;
 const radius=target.value/factor;
 let candidate;
 if(kind==='boundary'||kind==='referenceBoundary'){
  // A fixed line direction and a boundary determine an exact intersection.
  if(angleLocked)return null;
  candidate=alongEdge(start,point,edge,radius);
 }else candidate=start.clone().addScaledVector(delta,radius/length);
 return candidate&&withinSizeSnap(point,candidate,project,target.pixels)?{point:candidate,target}:null;
}
export function radialSizeSnap(options){return radialSizeResult(options)?.point??null;}

// Scale the chord about its start. This keeps the initial tangent and the
// signed sweep unchanged and scales the tangent arc's radius by the same ratio.
export function arcRadiusSnap({start,point,project,radius,kind,enabled=true,altKey=false,...options}){
 if(!enabled||altKey||kind!=='free'||!(radius>0))return null;
 const target=sizeTarget(radius,options);
 if(!target)return null;
 const end=start.clone().lerp(point,target.value/radius);
 if(start.distanceTo(end)<.1||!withinSizeSnap(point,end,project,target.pixels))return null;
 return {point:end,target};
}
