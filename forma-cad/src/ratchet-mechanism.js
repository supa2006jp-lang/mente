import * as R from 'replicad';
import {ratchetDimensions} from './ratchet-settings.js';
import {wheelEnd,frameEnd,frameBedRim,joinRatchetEnd,endFaceOnBed} from './ratchet-ends.js';

const valley=-Math.PI/2;
const innerContact=Math.PI/3;
function polar(hand,radius,angle){
 return [hand*radius*Math.cos(angle),radius*Math.sin(angle)];
}
// A circular arc when the radii match, a three-point approximation of a spiral on a ramp.
function arc(path,hand,r0,a0,r1,a1){
 return path.threePointsArcTo(polar(hand,r1,a1),polar(hand,(r0+r1)/2,(a0+a1)/2));
}

function toothContour(d,hand){
 const inside=d.pawlSide==='inside',start=inside?innerContact:valley;
 const bottom=inside?d.valleyRadius:d.root,top=inside?d.root:d.radius;
 const path=R.draw(polar(hand,bottom,start-.12*d.pitch));
 const oneWay=d.mode==='ratchet';
 const [crownStart,crownEnd]=oneWay?(inside?[.14,.22]:[.78,.86]):[.44,.56];
 for(let i=0;i<d.teeth;i++){
  const a=start+i*d.pitch,at=fraction=>a+fraction*d.pitch;
  arc(path,hand,bottom,at(-.12),bottom,at(.12));
  if(oneWay&&inside)path.lineTo(polar(hand,top,at(crownStart)));
  else arc(path,hand,bottom,at(.12),top,at(crownStart));
  arc(path,hand,top,at(crownStart),top,at(crownEnd));
  if(oneWay&&!inside)path.lineTo(polar(hand,bottom,at(.88)));
  else arc(path,hand,top,at(crownEnd),bottom,at(.88));
 }
 return path.close();
}

function wheelSection(d,hand){
 let section=toothContour(d,hand).cut(R.drawCircle(d.bore));
 // Two finger holes give the exposed wheel a grip while the frame stays still.
 const gripRadius=Math.min(5,(d.root-d.bearing-3)/4);
 if(gripRadius>=1.5){
  const offset=(d.root+d.bearing)/2;
  for(const side of [-1,1])section=section.cut(R.drawCircle(gripRadius).translate(side*offset,0));
 }
 return section;
}

// Offset the same centerline on both sides. Interpolating the two end normals alone
// would pinch a bent leaf at its elbow. Each rail is fitted with four cubic spans.
function leafRail(controls,hand,side,thickness){
 return t=>{
  const u=1-t;
  const p=controls[0].map((_,i)=>u**3*controls[0][i]+3*u*u*t*controls[1][i]+3*u*t*t*controls[2][i]+t**3*controls[3][i]);
  const v=controls[0].map((_,i)=>u*u*(controls[1][i]-controls[0][i])+2*u*t*(controls[2][i]-controls[1][i])+t*t*(controls[3][i]-controls[2][i]));
  const offset=hand*side*thickness*(.5+.35*u*u)/Math.hypot(...v);
  return [p[0]+offset*v[1],p[1]-offset*v[0]];
 };
}

function traceRail(path,point,start,end){
 const dt=(end-start)/4,epsilon=.0001;
 function handle(t,step){
  const center=point(t),lo=point(t-epsilon),hi=point(t+epsilon);
  return center.map((x,i)=>x+(hi[i]-lo[i])*step/(6*epsilon));
 }
 for(let i=0;i<4;i++){
  const a=start+i*dt,b=a+dt;
  path.cubicBezierCurveTo(point(b),handle(a,dt),handle(b,-dt));
 }
}

function insideHubSection(d,hand,lift){
 // Travel radially out of the hub, then turn tangentially so the free end can flex inward.
 const point=(r,a)=>polar(hand,r,a);
 const radial=(p,angle,length)=>[p[0]+hand*length*Math.cos(angle),p[1]+length*Math.sin(angle)];
 const tangent=(p,angle,length)=>radial(p,angle+Math.PI/2,length);
 const anchor=innerContact-Math.PI*.33,at=f=>innerContact+f*d.pitch;
 const heel=at(-.27),toe=at(d.mode==='ratchet'?.085:.27);
 const thick=d.springThickness,span=d.band-d.hub,rootCenter=point(d.hub-thick*.65,anchor);
 const outside=d.band+lift,inside=outside-thick,tip=d.valleyRadius+lift;
 const heelCenter=point(outside-thick/2,heel);
 const startHandle=span*.56,endHandle=Math.min(span*.49,d.band*.31);
 const controls=[rootCenter,radial(rootCenter,anchor,startHandle),tangent(heelCenter,heel,-endHandle),heelCenter];
 const outerRail=leafRail(controls,hand,1,thick),innerRail=leafRail(controls,hand,-1,thick);
 const path=R.draw(outerRail(0));
 // Moving both sides of the distal leaf preserves its thickness as preload changes.
 traceRail(path,outerRail,0,1);
 path.lineTo(point(tip,at(-.05)));
 arc(path,hand,tip,at(-.05),tip,at(.05));
 path.lineTo(point(outside,toe)).lineTo(point(inside,toe));
 arc(path,hand,inside,toe,inside,heel);
 traceRail(path,innerRail,1,0);
 return R.drawCircle(d.hub).fuse(path.close()).cut(R.drawCircle(d.bore));
}

function insideHub(d,hand,assembled){
 const lift=assembled?0:d.preload,z=assembled?d.seat:0,tip=d.valleyRadius+lift;
 const hub=insideHubSection(d,hand,lift).sketchOnPlane('XY',z).extrude(d.thickness);
 // A 45-degree lead-in under the nose helps the free spring enter the ring from above.
 const bevel=Math.min(d.preload+.18,d.toothDepth*.85,d.thickness*.35);
 let cutter;
 try{
  cutter=R.draw([tip-bevel-.02,z-.02]).lineTo([tip+.1,z-.02]).lineTo([tip+.1,z+bevel+.1])
   .close().sketchOnPlane('XZ').revolve([0,0,1]);
  return hub.cut(cutter);
 }finally{cutter?.delete();hub.delete();}
}

function frameSection(d,hand){
 const point=(r,a)=>polar(hand,r,a),start=point(d.ringInner,0);
 const path=R.draw(start),rootAngle=Math.PI/9,halfway=(rootAngle-2*Math.PI)/2;
 arc(path,hand,d.ringInner,0,d.ringInner,halfway);
 arc(path,hand,d.ringInner,halfway,d.ringInner,rootAngle-2*Math.PI);
 // Blend the fixed root into the spring. The rounded end of the relief slot is on its opposite face.
 path.cubicBezierCurveTo(point(d.armInner,0),point(d.ringInner,rootAngle*.55),point(d.armInner,rootAngle*.45));
 const at=fraction=>valley+fraction*d.pitch;
 const heel=at(.27),toe=at(d.mode==='ratchet'?-.085:-.27),tipRadius=d.root+d.clearance;
 arc(path,hand,d.armInner,0,d.armInner,heel);
 path.lineTo(point(tipRadius,at(.05)));
 arc(path,hand,tipRadius,at(.05),tipRadius,at(-.05));
 path.lineTo(point(d.armInner,toe)).lineTo(point(d.armOuter,toe));
 arc(path,hand,d.armOuter,toe,d.armOuter,0);
 const slotRadius=(d.ringInner-d.armOuter)/2;
 path.threePointsArcTo(start,[hand*(d.armOuter+slotRadius),slotRadius]);
 return R.drawCircle(d.outer).cut(path.close());
}

function frameSolid(d,hand){
 const inner=d.pawlSide==='inside';
 const section=inner?R.drawCircle(d.outer).cut(toothContour(d,hand)):frameSection(d,hand);
 const frame=section.sketchOnPlane('XY').extrude(d.frameHeight);
 const owned=[frame];
 try{
  // The bridge is opposite the spring so its entire free length can print on the bed and flex.
  const halfWidth=d.bearing*.8,length=d.bridgeReach;
  let bridge=R.draw([-halfWidth,0]).lineTo([halfWidth,0]).lineTo([halfWidth,length]).lineTo([-halfWidth,length]).close();
  if(inner&&Math.hypot(halfWidth,length)>d.outer-.2)bridge=bridge.intersect(R.drawCircle(d.outer-.2));
  const foot=bridge.fuse(R.drawCircle(d.bearing+.6)).sketchOnPlane('XY').extrude(d.base);owned.push(foot);
  const joined=frame.fuse(foot);owned.push(joined);
  const seat=R.makeCylinder(d.bearing,d.clearance,[0,0,d.base]);owned.push(seat);
  const supported=joined.fuse(seat);owned.push(supported);
  const pin=R.makeCylinder(d.shaft,d.pinTop-d.seat,[0,0,d.seat]);owned.push(pin);
  return supported.fuse(pin);
 }finally{for(const shape of owned)shape.delete();}
}

export function makeRatchetMechanism(spec){
 const d=ratchetDimensions(spec),hand=d.mode==='ratchet'&&d.direction==='ccw'?-1:1;
 const assembled=d.layout==='assembled';
 let wheel,frame;
 try{
  if(d.pawlSide==='inside'){
   wheel=insideHub(d,hand,assembled);
   if(!assembled)wheel=wheel.translate([d.printOffset,0,0]);
  }else{
   let section=wheelSection(d,hand);
   if(!assembled)section=section.translate(d.printOffset,0);
   wheel=section.sketchOnPlane('XY',assembled?d.seat:0).extrude(d.thickness);
  }
  frame=frameSolid(d,hand);
  if(d.capOwner==='wheel'||d.postOwner==='wheel'){
   const top=(assembled?d.seat:0)+d.thickness;
   wheel=joinRatchetEnd(wheel,wheelEnd(d,assembled?0:d.printOffset,top));
   if(!assembled&&d.capOwner==='wheel'&&d.postOwner!=='wheel'){
    wheel=endFaceOnBed(wheel,top+d.wheelGap+d.capThickness);
   }
  }
  if(d.capOwner==='frame'||d.postOwner==='frame'){
   frame=joinRatchetEnd(frame,frameEnd(d));
   if(d.postOwner==='frame'){
    frame=joinRatchetEnd(frame,frameBedRim(d));
    if(!assembled)frame=endFaceOnBed(frame,d.pinTop);
   }else if(!assembled)frame=frame.translate([0,0,d.frameGap+d.capThickness]);
  }
  return {wheel,frame,info:{mode:d.mode,pawlSide:d.pawlSide,...(d.pawlSide==='inside'?{preload:d.preload}:{}),direction:d.mode==='detent'?'both':d.direction,teeth:d.teeth,
   pitchDegrees:360/d.teeth,outerDiameter:2*d.outer,layout:d.layout,clearance:d.clearance,
   capSide:d.capSide,postSide:d.postSide,...(d.capOwner?{capThickness:d.capThickness}:{}),
   ...(d.postOwner?{postDiameter:d.postDiameter,postLength:d.postLength}:{})}};
 }catch(error){wheel?.delete();frame?.delete();throw error;}
}
