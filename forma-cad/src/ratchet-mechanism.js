import * as R from 'replicad';
import {ratchetDimensions} from './ratchet-settings.js';

const valley=-Math.PI/2;
function polar(hand,radius,angle){
 return [hand*radius*Math.cos(angle),radius*Math.sin(angle)];
}
// A circular arc when the radii match, a three-point approximation of a spiral on a ramp.
function arc(path,hand,r0,a0,r1,a1){
 return path.threePointsArcTo(polar(hand,r1,a1),polar(hand,(r0+r1)/2,(a0+a1)/2));
}

function wheelSection(d,hand){
 const path=R.draw(polar(hand,d.root,valley-.12*d.pitch));
 const crownStart=d.mode==='ratchet'?.78:.44,crownEnd=d.mode==='ratchet'?.86:.56;
 for(let i=0;i<d.teeth;i++){
  const a=valley+i*d.pitch,at=fraction=>a+fraction*d.pitch;
  arc(path,hand,d.root,at(-.12),d.root,at(.12));
  arc(path,hand,d.root,at(.12),d.radius,at(crownStart));
  arc(path,hand,d.radius,at(crownStart),d.radius,at(crownEnd));
  if(d.mode==='ratchet')path.lineTo(polar(hand,d.root,at(.88)));
  else arc(path,hand,d.radius,at(crownEnd),d.root,at(.88));
 }
 let section=path.close().cut(R.drawCircle(d.bore));
 // Two finger holes give the exposed wheel a grip while the frame stays still.
 const gripRadius=Math.min(5,(d.root-d.bearing-3)/4);
 if(gripRadius>=1.5){
  const offset=(d.root+d.bearing)/2;
  for(const side of [-1,1])section=section.cut(R.drawCircle(gripRadius).translate(side*offset,0));
 }
 return section;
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
 const frame=frameSection(d,hand).sketchOnPlane('XY').extrude(d.frameHeight);
 const owned=[frame];
 try{
  // The bridge is opposite the spring so its entire free length can print on the bed and flex.
  const halfWidth=d.bearing*.8,length=d.ringInner+1;
  const bridge=R.draw([-halfWidth,0]).lineTo([halfWidth,0]).lineTo([halfWidth,length]).lineTo([-halfWidth,length]).close();
  const foot=bridge.fuse(R.drawCircle(d.bearing+.6)).sketchOnPlane('XY').extrude(d.base);owned.push(foot);
  const joined=frame.fuse(foot);owned.push(joined);
  const seat=R.makeCylinder(d.bearing,d.clearance,[0,0,d.base]);owned.push(seat);
  const supported=joined.fuse(seat);owned.push(supported);
  const pin=R.makeCylinder(d.shaft,d.thickness+.6,[0,0,d.seat]);owned.push(pin);
  return supported.fuse(pin);
 }finally{for(const shape of owned)shape.delete();}
}

export function makeRatchetMechanism(spec){
 const d=ratchetDimensions(spec),hand=d.mode==='ratchet'&&d.direction==='ccw'?-1:1;
 const assembled=d.layout==='assembled';
 let wheel,frame;
 try{
  let section=wheelSection(d,hand);
  if(!assembled)section=section.translate(d.printOffset,0);
  wheel=section.sketchOnPlane('XY',assembled?d.seat:0).extrude(d.thickness);
  frame=frameSolid(d,hand);
  return {wheel,frame,info:{mode:d.mode,direction:d.mode==='detent'?'both':d.direction,teeth:d.teeth,
   pitchDegrees:360/d.teeth,outerDiameter:2*d.outer,layout:d.layout,clearance:d.clearance}};
 }catch(error){wheel?.delete();frame?.delete();throw error;}
}
