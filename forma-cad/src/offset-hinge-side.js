import * as R from 'replicad';
import {fuseSolids} from './solid-fuse.js';

// In this frame X crosses the joint, Y points out from the wall and Z
// runs along the hinge. Only Z is lengthened. The pivot stays at X = 0.
export function sideFoundation(frame,boxes,pos,s){
 const low=Math.min(...boxes.map(b=>b[0][2])),high=Math.max(...boxes.map(b=>b[1][2]));
 const reverse=s.bedEnd==='positive'||s.bedEnd==='nearest'&&high<-low-1e-5;
 const start=reverse?-high:low,end=pos.length/2;
 const gap=s.gap,r=s.pin,catchWidth=gap+.32;
 // A flared pin foot retains the sleeve. Keep at least a printable outer
 // ring around the flared end, without increasing the entire wall twice.
 const flat=Math.max(r+gap+s.wall,r+catchWidth+gap+Math.max(.86,.72*s.wall));
 const radius=s.arc?flat:flat/Math.cos(Math.PI/s.sides);
 const height=radius+gap+.06+(s.recess?0:1.05)+s.offset;
 const rail=radius+gap+.06,land=Math.max(1.5,s.wall*1.25);
 const capHeight=Math.max(flat-r,rail-r*.65)+Math.max(s.wall*1.35,1.4);
 const neck=end-capHeight,stop=neck-gap;
 const bottom=start+Math.max(.72,s.wall*.65);
 if(stop-bottom<catchWidth+(Math.SQRT2-1)*gap+s.wall)throw Error('軸受けの長さが足りません。ヒンジの長さを増やしてください。');
 const reach=boxes.map((b,i)=>i?b[1][0]:-b[0][0]);
 // Back the landing into the *actual* outline at the bed end, including
 // a rounded end or the two sloping sides of a polygon. A shorter second
 // body gets a longer end extension, never a translated hinge axis.
 const plan=frame.plan;
 const edge=plan&&(reverse?Math.max(...plan.map(p=>p[1])):Math.min(...plan.map(p=>p[1])));
 const surface=plan?Math.max(...plan.filter(p=>Math.abs(p[1]-edge)<.002).map(p=>p[0]))-pos.top:0;
 const seat=Math.min(surface,...boxes.map(box=>box[1][1]))-.25;
 return {start,end,reverse,flat,radius,height,rail,land,reach,neck,stop,bottom,catchWidth,seat,
  extension:-start-end,length:end-start,footWidth:height-gap*.5-.06};
}

function turned(points,height){
 let path=R.draw(points[0]);
 for(const point of points.slice(1))path=path.lineTo(point);
 return path.close().sketchOnPlane('XZ').revolve([0,0,1]).translate([0,height,0]);
}
function sleeve(s,f){
 const {start,stop,flat,radius,height}=f;
 if(s.arc)return R.makeCylinder(flat,stop-start,[0,height,start]);
 const points=Array.from({length:s.sides},(_,i)=>{
  const angle=Math.PI/2+(i+.5)*2*Math.PI/s.sides;
  return [radius*Math.cos(angle),height+radius*Math.sin(angle)];
 });
 let path=R.draw(points[0]);
 for(const p of points.slice(1))path=path.lineTo(p);
 return path.close().sketchOnPlane('XY',start).extrude(stop-start);
}

// The pin and its sleeve both begin on the bed. The pin flares into a
// top head and a 45° web joins it to the outside rail. No separate pin,
// downward-facing stub, or horizontal shelf over the storage space.
export function sidePair(local,s,f,hold,cylinder){
 const {start,end,stop,bottom,neck,height,flat,rail,land,reach,footWidth,catchWidth}=f;
 const r=s.pin,g=s.gap,edge=g/2,flare=r+catchWidth;
 const pin=hold(turned([[0,start],[flare-.15,start],[flare,start+.15],[flare,bottom],
  [r,bottom+catchWidth],[r,neck],[flat,neck+flat-r],[flat,end],[0,end]],height));
 // Offset the sloping surface in its normal direction as well as radially.
 const seatEnd=bottom+(Math.SQRT2-1)*g;
 const bore=hold(turned([[0,start-.5],[flare+g,start-.5],[flare+g,seatEnd],
  [r+g,seatEnd+catchWidth],[r+g,stop+.5],[0,stop+.5]],height));
 const far=rail+land;
 const box=(x1,x2,y1,y2,z2)=>hold(R.makeBox([x1,y1,start],[x2,y2,z2]));
 const bridgePlane=new R.Plane([0,footWidth,0],[1,0,0],[0,-1,0]);
 const bridge=hold(R.draw([-rail-.2,neck]).lineTo([-rail,neck])
  .lineTo([-r*.65,neck+rail-r*.65]).lineTo([-r*.65,end])
  .lineTo([-rail-.2,end]).close().sketchOnPlane(bridgePlane).extrude(Math.min(footWidth,land+.45)));
 const place=shape=>f.reverse?hold(shape.clone().mirror('XY')):shape;
 const web=(i,x1,x2,top,z)=>{
  const tube=cylinder(local[i]);
  const axial=tube&&Math.abs(tube.axis[0])>1-1e-8;
  const y=axial?tube.origin[1]:f.seat;
  const part=place(box(x1,x2,y,top,z));
  if(!axial)return part;
  // Do not fill an existing bore when the input is already a tube.
  const tool=hold(R.makeCylinder(tube.radius-Math.min(.15,(tube.radius-tube.innerRadius)/2),
   x2-x1+1,[x1-.5,tube.origin[1],tube.origin[2]],[1,0,0]));
  return hold(part.cut(tool));
 };
 const nearA=Math.max(edge,Math.min(rail,reach[0]-land));
 const nearB=Math.max(edge,Math.min(r+.1,reach[1]-land));
 const railA=web(0,-far,-rail,footWidth,end);
 const a=[local[0],railA,place(bridge),place(pin)];
 if(nearA<rail-1e-5)a.push(web(0,-rail-.1,-nearA,.025,end));
 const railB=web(1,nearB,Math.max(nearB+land,flat+.25),footWidth,stop);
 const hollow=hold(sleeve(s,f)),bearing=place(hollow);
 const left=hold(fuseSolids(a));
 const right=hold(fuseSolids([local[1],bearing,railB]));
 return [left,hold(right.cut(place(bore)))];
}
