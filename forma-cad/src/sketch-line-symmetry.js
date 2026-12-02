import {MathUtils,Vector3} from 'three';

// Work in the drawing plane, even when it belongs to an inclined face.
// A continuous stroke keeps the same origin so the reflected ends stay connected.
export function symmetricSketchLines(line,origin,basis,{flipU,flipV}){
 const copies=[line];
 if(!origin||(!flipU&&!flipV)||line.profile!=='line'||line.arc)return copies;
 const center=new Vector3(line.x,line.y,line.z),relative=center.clone().sub(origin);
 const radians=MathUtils.degToRad(line.angle),du=Math.cos(radians),dv=Math.sin(radians);
 const seen=[{center,du,dv}],tolerance=1e-7;
 for(const u of flipU?[1,-1]:[1])for(const v of flipV?[1,-1]:[1]){
  if(u===1&&v===1)continue;
  const position=center.clone().addScaledVector(basis.u,(u-1)*relative.dot(basis.u)).addScaledVector(basis.v,(v-1)*relative.dot(basis.v));
  const x=u*du,y=v*dv;
  // A segment has no preferred endpoint. Segments on an axis can coincide.
  if(seen.some(s=>s.center.distanceToSquared(position)<tolerance*tolerance&&Math.abs(x*s.dv-y*s.du)*line.width<tolerance))continue;
  seen.push({center:position,du:x,dv:y});
  copies.push({...line,x:position.x,y:position.y,z:position.z,angle:MathUtils.radToDeg(Math.atan2(y,x))});
 }
 return copies;
}
