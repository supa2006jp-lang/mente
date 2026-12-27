import * as THREE from 'three';
import {basisFor} from './frames.js';
import {shapedHole} from './hole-profiles.js';
import {countersinkDepth,validateCountersink} from './countersink.js';
import {validateCounterbore} from './counterbore.js';

// The existing extrusion uses 64 curve segments for a half circle. Keep the
// same full-circle count, including the phase of a rotated sketch.
const sides=128,epsilon=1e-7;
const origin=f=>new THREE.Vector3(f.x,f.y,f.z);
function basis(f){
 const {u,v,n}=basisFor(f);
 if([u,v,n].some(a=>Math.abs(a.lengthSq()-1)>1e-10)||u.clone().cross(v).distanceTo(n)>1e-10)return;
 u.applyAxisAngle(n,f.angle*Math.PI/180);v.applyAxisAngle(n,f.angle*Math.PI/180);
 return {u,v,n};
}
function plain(f){
 return (!f.kind||f.kind==='extrusion')&&f.mode==='solid'&&!f.cadResult&&!f.symmetric&&!f.taperAngle&&
  !shapedHole(f)&&!f.holeInsert&&!f.thinFloor&&!f.profileOffset&&
  !f.region&&!f.holesOnly&&!f.targetAllBodies&&!f.cutAllBodies&&!f.targetBodies?.length&&!f.machiningSuppressed&&
  !f.barrier&&!f.overlapOnly&&!f.contactOnly&&!f.untilSolid&&!f.linkedCopy&&!f.surfaceProjection;
}
// A side cut, tangent, partial overlap, unexposed cut or a second operation
// on a bore goes to the original boolean pipeline as one complete history.
export function roundPlatePlan(steps){
 const [plate,...cuts]=steps;
 if(!cuts.length||cuts.length>256||plate.operation!=='new'||plate.profile!=='rect'||plate.counterbore||plate.countersink||!plain(plate))return;
 const axes=basis(plate);if(!axes)return;
 const {u,v,n}=axes,center=origin(plate);
 const w=plate.width/2,h=plate.height/2,low=Math.min(plate.depth,0),high=Math.max(plate.depth,0);
 const holes=[];
 for(const f of cuts){
  if(f.operation!=='cut'||f.target!==plate.id||f.profile!=='circle'||!plain(f))return;
  const frame=basis(f);
  if(!frame||frame.n.clone().cross(n).length()>1e-10)return;
  const at=origin(f).sub(center),x=at.dot(u),y=at.dot(v),r=f.diameter/2;
  const recessed=f.counterbore||f.countersink;
  if(recessed||f.capBolt){
   try{validateCountersink(f);validateCounterbore(f);}catch{return;}
  }
  // The widest part of a seat determines both web thickness and clearance.
  const radius=f.counterbore?f.counterboreDiameter/2:f.countersink?f.countersinkDiameter/2:r;
  if(Math.abs(x)+radius>=w-epsilon||Math.abs(y)+radius>=h-epsilon||
     holes.some(h=>Math.hypot(h.x-x,h.y-y)<=h.radius+radius+epsilon))return;
  const a=at.dot(n),b=a+f.depth*frame.n.dot(n);
  const z0=Math.min(a,b),z1=Math.max(a,b);
  const top=z1>=high-epsilon,bottom=z0<=low+epsilon;
  if((!top&&!bottom)||z1<=low+epsilon||z0>=high-epsilon)return;
  let seat;
  if(recessed){
   const fromTop=b<a,entry=fromTop?high:low;
   // Offset or truncated seats go through the original intersection test.
   const depth=f.counterbore?f.counterboreDepth:countersinkDepth(f);
   if(Math.abs(a-entry)>epsilon||depth>=high-low-epsilon)return;
   seat={fromTop,shoulder:entry+(fromTop?-depth:depth),flat:!!f.counterbore};
  }
  // recessedHoleGeometry uses the workplane axes without the sketch angle.
  const start=seat?basisFor(f).u:frame.u;
  const phase=Math.atan2(start.dot(v),start.dot(u));
  holes.push({x,y,r,radius,seat,top,bottom,z0:bottom?low:z0,z1:top?high:z1,phase});
 }
 return {id:plate.id,center,u,v,n,w,h,low,high,holes};
}

function ring({x,y,r,phase}){
 return Array.from({length:sides},(_,j)=>{
  const a=phase+2*Math.PI*j/sides;
  return new THREE.Vector2(x+r*Math.cos(a),y+r*Math.sin(a));
 });
}
function writePlate(plan,length,rotation){
 const {w,h,center,u,v,n,high,low}=plan;
 const pos=[],tri=[],boundaries=[];
 function point(x,y,z){
  const i=pos.length/3;
  pos.push(center.x+x*u.x+y*v.x+z*n.x,center.y+x*u.y+y*v.y+z*n.y,center.z+x*u.z+y*v.z+z*n.z);
  return i;
 }
 const loop=(points,z)=>points.map(p=>point(p.x,p.y,z));
 const box=[[-w,-h],[w,-h],[w,h],[-w,h]].map(([x,y])=>new THREE.Vector2(x,y));
 const upper=loop(box,high),lower=loop(box,low);
 function sidesOf(a,b,inward){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length;
   if(inward)tri.push(a[i],a[j],b[j],a[i],b[j],b[i]);
   else tri.push(a[i],b[i],b[j],a[i],b[j],a[j]);
  }
 }
 sidesOf(upper,lower,false);
 for(let k=0;k<length;k++){
  const hole=plan.holes[k],points=ring(hole);
  const {seat}=hole;
  const mouth=seat?ring({...hole,r:hole.radius}):points;
  const topRing=seat?.fromTop?mouth:points,bottomRing=seat&&!seat.fromTop?mouth:points;
  const above=loop(topRing,hole.z1),below=loop(bottomRing,hole.z0);
  boundaries.push({hole,topRing,bottomRing,above,below});
  // Trace the bore from the upper face down. A flat shoulder shares two
  // concentric rings at the same height, a conical seat needs just one.
  const levels=[above];
  if(seat){
   if(seat.flat&&seat.fromTop)levels.push(loop(mouth,seat.shoulder));
   levels.push(loop(points,seat.shoulder));
   if(seat.flat&&!seat.fromTop)levels.push(loop(mouth,seat.shoulder));
  }
  levels.push(below);
  for(let j=1;j<levels.length;j++)sidesOf(levels[j-1],levels[j],true);
  if(hole.top&&hole.bottom)continue;
  const floor=point(hole.x,hole.y,hole.top?hole.z0:hole.z1);
  for(let i=0;i<sides;i++){
   const j=(i+1)%sides;
   if(hole.top)tri.push(floor,below[i],below[j]);
   else tri.push(floor,above[j],above[i]);
  }
 }
 // Rotate only the temporary 2D coordinates if the triangulator merged
 // collinear bridge vertices in an aligned row. Vertex coordinates stay exact.
 const rotate=points=>rotation?points.map(p=>p.clone().rotateAround(new THREE.Vector2(),rotation)):points.slice();
 for(const top of [true,false]){
  const cut=boundaries.filter(({hole})=>top?hole.top:hole.bottom);
  const order=[...(top?upper:lower),...cut.flatMap(b=>top?b.above:b.below)];
  const faces=THREE.ShapeUtils.triangulateShape(rotate(box),cut.map(b=>rotate(top?b.topRing:b.bottomRing)));
  if(faces.length!==order.length+2*cut.length-2)return;
  for(const [a,b,c] of faces)tri.push(order[a],order[top?b:c],order[top?c:b]);
 }
 return packClosed(plan.id,pos,tri);
}

function packClosed(id,p,tri){
 const count=p.length/3;
 // Require one directed edge and one opposite edge at every seam.
 const seen=new Set();
 for(let k=0;k<tri.length;k+=3){
  for(let i=0;i<3;i++){
   const a=tri[k+i],b=tri[k+(i+1)%3],edge=a*count+b;
   if(a===b||seen.has(edge))return;
   seen.add(edge);
  }
 }
 for(const key of seen)if(!seen.has(key%count*count+Math.floor(key/count)))return;
 const vertices=new Float64Array(tri.length*3),triangles=new Uint32Array(tri.length),normals=new Float32Array(vertices.length);
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 for(let i=0;i<tri.length;i+=3){
  a.fromArray(p,tri[i]*3);b.fromArray(p,tri[i+1]*3);c.fromArray(p,tri[i+2]*3);
  a.toArray(vertices,i*3);b.toArray(vertices,i*3+3);c.toArray(vertices,i*3+6);
  b.sub(a).cross(c.sub(a));
  if(!(b.lengthSq()>1e-26))return;
  b.normalize();
  for(let j=i;j<i+3;j++){triangles[j]=j;b.toArray(normals,j*3);}
 }
 return {id,vertices,triangles,normals,cadCoordinatePrecision:true,roundPlate:true};
}
export function roundPlateOutput(plan,length=plan.holes.length){
 if(length<1||length>plan.holes.length)return;
 return writePlate(plan,length,0)??writePlate(plan,length,.317);
}
