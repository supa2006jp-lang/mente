import * as R from 'replicad';
import {metricShaftProfile,threadRidgeProfile} from './metric-thread-profile.js';

// Clip one section to its supporting cylinder. Pulling the flanks can
// narrow the crest to a triangle, so use the actual offset polygon.
export function exposedProfile(face,spec){
 const {internal,radius}=face,sign=internal?-1:1;
 const {root,points}=internal?{root:radius,points:threadRidgeProfile(spec,true)}:metricShaftProfile(radius,spec);
 const wall=root+sign*(spec.threadCylinderOffset||0);
 const exposed=[];
 for(const [i,[u,z]] of points.entries()){
  const [v,next]=points[(i+1)%points.length];
  const a=(root+u-wall)*sign,b=(root+v-wall)*sign;
  if(a>0)exposed.push([root+u,z]);
  if((a>0)!==(b>0))exposed.push([wall,z+(next-z)*a/(a-b)]);
 }
 exposed.sort((a,b)=>a[1]-b[1]);
 if(exposed.length<3||exposed[0][0]!==wall||exposed.at(-1)[0]!==wall||
    exposed.at(-1)[1]-exposed[0][1]>=spec.pitch-1e-6||exposed.some(([r])=>r<=0))return;
 return {wall,exposed};
}

// Follow one meridian of the original thread. A single revolved contour
// keeps the pitch and both radii without creating a solid per tooth.
function threadBand(face,spec,length,wall,exposed,radii){
 const {pitch}=spec;
 const inside=face.internal?Math.max(wall,face.radius)+.01:Math.min(wall,face.radius)-.01;
 if(inside<=0)return;
 const path=[];
 function add(r,z){
  const last=path.at(-1);
  if(last&&Math.abs(z-last[1])<1e-7&&Math.abs(r-last[0])<1e-7)return;
  path.push([r,z]);
  radii.add(Math.round(r*1e6)/1e6);
 }
 // The native sweep leaves a small end land. Preserve both circular
 // mouths so a front-on view can still identify and dimension the tap.
 const lead=Math.min(.0001,length/16),tail=length-lead;
 const phase=length<pitch?length/2:face.internal?0:pitch/2;
 for(let turn=-1;turn<=Math.ceil(length/pitch)+1;turn++){
  const center=phase+pitch*turn;
  for(let i=1;i<exposed.length;i++){
   const [r,a]=exposed[i-1],[s,b]=exposed[i];
   const start=center+a,end=center+b;
   if(end<=lead||start>=tail||end<=start)continue;
   const lo=Math.max(lead,start),hi=Math.min(tail,end);
   if(!path.length){add(wall,0);if(lo===lead)add(wall,lo);}
   add(r+(s-r)*(lo-start)/(end-start),lo);
   add(r+(s-r)*(hi-start)/(end-start),hi);
  }
 }
 if(!path.length)return;
 if(path.at(-1)[1]===tail)add(wall,tail);
 add(wall,length);
 let drawing=R.draw([inside,0]);
 for(const p of path)drawing=drawing.lineTo(p);
 return drawing.lineTo([inside,length]).close().sketchOnPlane('XZ').revolve([0,0,1]);
}

export function drawingMetricShape(base,face,spec,length,radii=new Set()){
 const profile=exposedProfile(face,spec);
 if(!profile)return;
 const {origin,normal,radius,internal}=face,{wall,exposed}=profile;
 const held=[],hold=shape=>(held.push(shape),shape);
 const cylinder=r=>hold(R.makeCylinder(r,length,origin.toArray(),normal.toArray()));
 let result,band;
 try{
  let core=base;
  if(internal?wall>radius:wall<radius){
   const outer=cylinder(internal?wall:radius+.01),inner=cylinder(internal?radius-.01:wall);
   core=hold(base.cut(hold(outer.cut(inner))));
  }
  band=threadBand(face,spec,length,wall,exposed,radii);
  if(!band)return;
  const axis=[-normal.y,normal.x,0],angle=Math.acos(Math.max(-1,Math.min(1,normal.z)))*180/Math.PI;
  if(angle>1e-6)band=band.rotate(angle,[0,0,0],Math.hypot(...axis)<1e-8?[1,0,0]:axis);
  band=band.translate(origin.toArray());
  result=core.fuse(band);
  const check=new (R.getOC().BRepCheck_Analyzer)(result.wrapped,true,false);
  try{if(!check.IsValid())return;}finally{check.delete();}
  const before=base.solids,after=result.solids;
  try{if(before.length!==after.length)return;}finally{for(const shape of [...before,...after])shape.delete();}
  const ready=result;result=null;return ready;
 }finally{result?.delete();band?.delete();for(const shape of held.reverse())shape.delete();}
}
