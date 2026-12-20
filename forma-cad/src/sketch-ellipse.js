import {basisFor} from './frames.js';
import * as THREE from 'three';

// Sketch dimensions are full axis lengths in mm. Region coordinates use the
// region's own UV frame, which can be rotated or reversed from the sketch.
export function ellipseInFrame(f,target=f){
 const src=basisFor(f),dest=basisFor(target),a=f.angle*Math.PI/180;
 const center=new THREE.Vector3(f.x,f.y,f.z);
 const x=src.u.multiplyScalar(Math.cos(a)).addScaledVector(src.v,Math.sin(a));
 return {center:[center.dot(dest.u),center.dot(dest.v)],major:f.width/2,minor:f.height/2,
  angle:Math.atan2(x.dot(dest.v),x.dot(dest.u))};
}

// Tessellation is used only for display, picking and planar subdivision.
export function ellipseSteps(major){
 return 4*Math.ceil(Math.max(128,Math.PI/Math.acos(1-Math.min(.005/major,1)))/4);
}

export function validEllipse(e){
 return e&&Array.isArray(e.center)&&e.center.length===2&&e.center.every(n=>Number.isFinite(n)&&Math.abs(n)<=25000)&&
  Number.isFinite(e.major)&&Number.isFinite(e.minor)&&e.major>=e.minor&&e.minor>0&&e.major<=25000&&Number.isFinite(e.angle);
}

// A region can contain holes, partial curves or edited vertices. Only apply
// exact parameters when this entire boundary is still the source ellipse.
// Check every sample in either winding, starting anywhere on the boundary.
export function wholeEllipse(ellipses,ring){
 if(!ellipses?.length||ring.length<3)return null;
 for(const e of ellipses){
  if(!validEllipse(e)||ring.length!==ellipseSteps(e.major))continue;
  const c=Math.cos(e.angle),s=Math.sin(e.angle),step=2*Math.PI/ring.length;
  const tx=ring[0][0]-e.center[0],ty=ring[0][1]-e.center[1];
  const start=Math.round(Math.atan2((ty*c-tx*s)/e.minor,(tx*c+ty*s)/e.major)/step);
  for(const sign of [1,-1]){
   if(ring.every(([x,y],i)=>{
    const a=(start+sign*i)*step,u=e.major*Math.cos(a),v=e.minor*Math.sin(a);
    return Math.hypot(x-e.center[0]-u*c+v*s,y-e.center[1]-u*s-v*c)<1e-8;
   }))return {...e,sign};
  }
 }
 return null;
}
