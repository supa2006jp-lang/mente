import {countersinkDepth} from './countersink.js';
import * as THREE from 'three';
import {basisFor,worldPoint} from './frames.js';
import {circularRing} from './circular-ring.js';

export function extrusionCircularWalls(f){
 // A slot or a teardrop has no complete circular wall.
 if(f.holeSlot||f.holePrint?.type==='tear')return [];
 if(f.kind==='sketch'||f.kind==='cadop'||f.kind==='plane'||f.kind==='referenceImage'||f.taperAngle||f.holesOnly)return [];
 const {entry=0,exit=0,at}=f.holeChamfer||{};
 const end=exit?Math.sign(f.depth)*(at-exit):f.depth;
 const profile=f.region||f,axis=basisFor(profile).n,start=Math.sign(f.depth)*(f.countersink?countersinkDepth(f):f.counterbore?f.counterboreDepth+(f.holePrint?.type==='bridge'?2*f.holePrint.layer:0):f.holeNut?.depth??entry),min=Math.min(start,end),max=Math.max(start,end);
 let circles=[];
 if(f.profile==='circle')circles=[{origin:new THREE.Vector3(f.x,f.y,f.z),radius:f.diameter/2,hole:false}];
 else if(f.profile==='region')circles=[f.region.outer,...((f.mode==='solid'&&f.capHoles)||(f.mode==='thin'&&f.skipHoleWalls)?[]:f.region.holes)].flatMap((ring,i)=>{
  const circle=circularRing(ring);return circle?[{origin:worldPoint(profile,circle.center),radius:circle.radius,hole:i>0}]:[];
 });
 if(f.counterbore&&f.profile==='circle'){
  const radius=f.counterboreDiameter/2;
  return [
   {...circles[0],axis,min,max,tolerance:Math.max(.002,circles[0].radius*.003)},
   {...circles[0],axis,radius,min:Math.min(Math.sign(start)*entry,Math.sign(start)*f.counterboreDepth),max:Math.max(Math.sign(start)*entry,Math.sign(start)*f.counterboreDepth),tolerance:Math.max(.002,radius*.003)}
  ];
 }
 return circles.flatMap(c=>{
  const out=f.side==='outside'?f.wall:f.side==='center'?f.wall/2:0,inn=f.side==='inside'?f.wall:f.side==='center'?f.wall/2:0;
  const radii=f.mode==='thin'?(c.hole?[c.radius+inn,c.radius-out]:[c.radius+out,c.radius-inn]):[c.radius];
  return radii.flatMap((radius,index)=>{
   if(radius<=0)return [];
   const wall={...c,axis,min,max,radius,tolerance:Math.max(.002,radius*.003)};
   if(!f.thinFloor)return [wall];
   const floor=c.hole||index?f.thinFloor:0;
   if(f.symmetric){
    const span=Math.abs(f.depth);
    return floor?[{...wall,min:-span,max:-floor/2},{...wall,min:floor/2,max:span}]:[{...wall,min:-span,max:span}];
   }
   return [{...wall,...(end>0?{min:floor}:{max:-floor})}];
  });
 });
}
export function matchingExtrusionWall(f,point,normal){
 return extrusionCircularWalls(f).find(c=>{
  const delta=point.clone().sub(c.origin),height=delta.dot(c.axis),radial=delta.addScaledVector(c.axis,-height);
  return Math.abs(radial.length()-c.radius)<=c.tolerance&&height>=c.min-c.tolerance&&height<=c.max+c.tolerance&&(!normal||Math.abs(normal.dot(c.axis))<.05);
 });
}
