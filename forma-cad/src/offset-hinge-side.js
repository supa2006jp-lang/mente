import * as R from 'replicad';
import {fuseSolids} from './solid-fuse.js';

// In this frame X crosses the joint, Y points out from the wall and Z
// runs along the hinge. Only Z is lengthened. The pivot stays at X = 0.
export function sideFoundation(frame,boxes,pos,s){
 const low=Math.min(...boxes.map(b=>b[0][2])),high=Math.max(...boxes.map(b=>b[1][2]));
 const reverse=s.bedEnd==='positive'||s.bedEnd==='nearest'&&high<-low-1e-5;
 const symmetric=s.extensionMode==='symmetric';
 const start=reverse?-high:low,end=symmetric?-start:pos.length/2;
 const gap=s.gap,r=s.pin,catchWidth=gap+s.overlap;
 // A flared pin foot retains the sleeve. Keep at least a printable outer
 // ring around the flared end, without increasing the entire wall twice.
 const flat=Math.max(r+gap+s.wall,r+catchWidth+gap+Math.max(.86,.72*s.wall));
 const radius=s.arc?flat:flat/Math.cos(Math.PI/s.sides);
 const height=radius+gap+.06+(s.recess?0:1.05)+s.offset;
 const blend=s.reinforce?Math.min(1.2,.8*s.wall):0;
 const rail=radius+gap+.06,land=Math.max(1.5,s.wall*1.25)+blend*.45;
 const capHeight=Math.max(flat-r,rail-r*.65)+Math.max(s.wall*1.35,1.4)+blend*.45;
 const neck=end-capHeight,stop=neck-gap-blend*(Math.SQRT2-1);
 const bottom=start+Math.max(.72,s.wall*.65);
 if(stop-bottom<catchWidth+(Math.SQRT2-1)*gap+s.wall)throw Error('軸受けの長さが足りません。ヒンジの長さを増やしてください。');
 const reach=boxes.map((b,i)=>i?b[1][0]:-b[0][0]);
 // Back the landing into the *actual* outline at the bed end, including
 // a rounded end or the two sloping sides of a polygon. A shorter second
 // body gets a longer end extension, never a translated hinge axis.
 const plan=frame.plan;
 const atEnd=sign=>{
  const edge=Math.max(...plan.map(p=>sign*p[1]));
  return Math.max(...plan.filter(p=>edge-sign*p[1]<.002).map(p=>p[0]))-pos.top;
 };
 const surface=!plan?0:symmetric?Math.min(atEnd(1),atEnd(-1)):atEnd(reverse?1:-1);
 const seat=Math.min(surface,...boxes.map(box=>box[1][1]))-.25;
 return {start,end,reverse,flat,radius,height,rail,land,reach,neck,stop,bottom,catchWidth,seat,blend,
  symmetric,extension:-start-pos.length/2,length:end-start,footWidth:height-gap*.5-.06};
}

function turned(points,height){
 let path=R.draw(points[0]);
 for(const point of points.slice(1))path=path.lineTo(point);
 return path.close().sketchOnPlane('XZ').revolve([0,0,1]).translate([0,height,0]);
}
function sleeve(s,f,stop=f.stop){
 const {start,flat,radius,height}=f;
 if(s.arc)return R.makeCylinder(flat,stop-start,[0,height,start]);
 const points=Array.from({length:s.sides},(_,i)=>{
  const angle=Math.PI/2+(i+.5)*2*Math.PI/s.sides;
  return [radius*Math.cos(angle),height+radius*Math.sin(angle)];
 });
 let path=R.draw(points[0]);
 const corner=s.roundEdges?Math.min(.6,.3*s.wall):0;
 for(const p of points.slice(1)){
  path.lineTo(p);
  if(corner)path.customCorner(corner);
 }
 return (corner?path.closeWithCustomCorner(corner):path.close()).sketchOnPlane('XY',start).extrude(stop-start);
}

// Tangent arc into a 45 degree gusset. The slope away from the vertical
// rail never creates a shelf, even at the first layer of the transition.
function shoulder(path,x,z,r){
 if(!r)return path.lineTo([x,z]);
 const point=a=>[x+r*(1-Math.cos(a)),z+r*(Math.sin(a)+1-Math.SQRT2)];
 return path.lineTo(point(0)).threePointsArcTo(point(Math.PI/4),point(Math.PI/8));
}

// Support a one-sided pin from its upper head with a 45° web.
function endLink(s,f,hold){
 const {neck,end,flat,rail,footWidth,land,stop,blend}=f,r=s.pin;
 const bridgePlane=new R.Plane([0,footWidth,0],[1,0,0],[0,-1,0]);
 const bridge=hold(shoulder(R.draw([-rail-.2,neck-blend*.5]),-rail,neck,blend)
  .lineTo([-r*.65,neck+rail-r*.65]).lineTo([-r*.65,end])
  .lineTo([-rail-.2,end]).close().sketchOnPlane(bridgePlane).extrude(Math.min(footWidth,land+.45)));
 // Seat the upper head against its own 45° chamfer. The height of
 // the bridge fillet no longer adds free travel to a one-sided pin.
 const g=s.gap,bevel=Math.min(f.catchWidth,.4*s.wall);
 const top=s.legacyHingeFit?neck:stop-bevel+s.axial-g;
 const mouth=s.legacyHingeFit?[[r+g,stop+.5],[0,stop+.5]]:
  [[r+g,stop-bevel],[r+g+bevel,stop],[r+g+bevel,stop+.5],[0,stop+.5]];
 return {bridge,bearing:hold(sleeve(s,f)),aTop:footWidth,bTop:footWidth,stop,
  head:[[r,top],[flat,top+flat-r],[flat,end],[0,end]],mouth};
}

// In the symmetric version the pin is supported at the centre. The two
// sloping faces meet between the rail and the pin, so either end can be
// printed first. The back of the sleeve continues through the relief.
function centreLink(s,f,hold){
 const {rail,height,radius,end,flat,blend}=f,r=s.pin,g=s.gap;
 const half=Math.min(.65*r,Math.max(.8,s.wall*.65)),lip=half+g+.03;
 const outer=-rail,inner=-r*.55,mid=(outer+inner)/2;
 const waist=Math.max(.9,s.wall*.75)+blend*.28,root=waist+(inner-outer)/2;
 const opening=root+g+.05+blend*(Math.SQRT2-1);
 // Leave a full bearing at both ends. The relief widens at 45° away
 // from the wall. Even at 180° the continuous back clears the link.
 const limit=opening+lip+flat;
 if(end<limit+Math.max(.85,s.wall*.75))throw Error('両側対称の軸受けに必要な幅がありません。軸を中央へ寄せるか、軸径・肉厚を小さくしてください。');
 const plane=new R.Plane([0,height+half,0],[1,0,0],[0,-1,0]);
 const curve=(path,sign,dir)=>{
  if(!blend)return path.lineTo([mid,sign*waist]);
  const dx=blend/Math.SQRT2,dy=blend*(Math.SQRT2-1);
  return path.lineTo([mid-dir*dx,sign*(waist+dx)])
   .threePointsArcTo([mid+dir*dx,sign*(waist+dx)],[mid,sign*(waist+dy)]);
 };
 const extent=root+blend*(Math.SQRT2-1);
 let path=shoulder(R.draw([outer-.15,-extent]),outer,-root,blend);
 path=curve(path,-1,1).lineTo([inner,-root]).lineTo([inner,root]);
 path=curve(path,1,-1);
 if(blend)path=path.lineTo([outer+blend*(1-Math.SQRT1_2),root-blend*(1-Math.SQRT1_2)])
  .threePointsArcTo([outer,extent],[outer+blend*(1-Math.cos(Math.PI/8)),extent-blend*Math.sin(Math.PI/8)]);
 else path=path.lineTo([outer,root]);
 const bridge=hold(path.lineTo([outer-.15,extent]).close().sketchOnPlane(plane).extrude(2*half));
 const across=new R.Plane([-radius-1,height,0],[0,1,0],[1,0,0]);
 const notch=hold(R.draw([-lip,-opening]).lineTo([flat+1,-limit-1])
  .lineTo([flat+1,limit+1]).lineTo([-lip,opening]).close().sketchOnPlane(across).extrude(2*radius+2));
 const tube=hold(sleeve(s,f,end));
 return {bridge,bearing:hold(tube.cut(notch)),aTop:height+half,bTop:height-lip,stop:end};
}

export function sidePair(local,s,f,hold,cylinder){
 const {start,end,bottom,height,flat,rail,land,reach,catchWidth}=f;
 const r=s.pin,g=s.gap,edge=g/2,flare=r+catchWidth;
 const link=f.symmetric?centreLink(s,f,hold):endLink(s,f,hold);
 const mirror=points=>points.slice().reverse().map(([x,z])=>[x,-z]);
 const foot=[[0,start],[flare-.15,start],[flare,start+.15],[flare,bottom],[r,bottom+catchWidth]];
 const pin=hold(turned([...foot,...(link.head??mirror(foot))],height));
 // On a 45° seat, axial travel equals radial clearance plus the
 // difference between the two shoulder heights. Keep the journal unchanged.
 const seatEnd=bottom+(s.legacyHingeFit?(Math.SQRT2-1)*g:s.axial-g);
 const socket=[[0,start-.5],[flare+g,start-.5],[flare+g,seatEnd],[r+g,seatEnd+catchWidth]];
 const bore=hold(turned([...socket,...(link.mouth??mirror(socket))],height));
 const far=rail+land;
 // Round only the exposed rail corners. The journal, seats, web landing
 // and flat bed contact retain their full working dimensions.
 const box=(x1,x2,y1,y2,z2)=>{
  if(!s.roundEdges||y2<.1)return hold(R.makeBox([x1,y1,start],[x2,y2,z2]));
  const rad=Math.min(.85,.42*(x2-x1),.42*(y2-y1)),edge=x2<0?x1:x2,inner=edge===x1?x2:x1;
  return hold(R.draw([inner,y1]).lineTo([edge,y1]).lineTo([edge,y2]).customCorner(rad)
   .lineTo([inner,y2]).close().sketchOnPlane('XY',start).extrude(z2-start));
 };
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
 const railA=web(0,-far,-rail,link.aTop,end);
 const a=[local[0],railA,place(link.bridge),place(pin)];
 if(nearA<rail-1e-5)a.push(web(0,-rail-.1,-nearA,.025,end));
 const railB=web(1,nearB,Math.max(nearB+land,flat+.25),link.bTop,link.stop);
 const bearing=place(link.bearing);
 const left=hold(fuseSolids(a));
 const right=hold(fuseSolids([local[1],bearing,railB]));
 return [left,hold(right.cut(place(bore)))];
}
