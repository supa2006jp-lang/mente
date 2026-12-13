import * as R from 'replicad';
import {fuseSolids} from './solid-fuse.js';

// A single indexing cam at the bed end drives the whole lid. Its round
// pockets let the follower climb out in either direction. End journals
// on the other stations stay smooth, avoiding summed spring forces.
function dimensions(s){
 const detent=s.hingeDetent?{
  nose:.9,band:2.7,width:2.5,thick:1.3,
  radius:Math.max(3.45,s.pin+s.gap+s.detentDepth+.55)+s.overlap-.32,
 }:null;
 const gap=s.gap,r=s.pin,catchWidth=gap+s.overlap;
 // A flared pin foot retains the sleeve. Keep at least a printable outer
 // ring around the flared end, without increasing the entire wall twice.
 const flat=Math.max(detent?detent.radius+gap+detent.thick+s.detentDepth+.65:0,r+gap+s.wall,r+catchWidth+gap+Math.max(.86,.72*s.wall));
 const radius=s.arc?flat:flat/Math.cos(Math.PI/s.sides);
 const height=radius+gap+.06+(s.recess?0:1.05)+s.offset;
 const blend=s.reinforce?Math.min(1.2,.8*s.wall):0;
 const rail=radius+gap+.06,land=Math.max(1.5,s.wall*1.25)+blend*.45;
 const capHeight=Math.max(flat-r,rail-r*.65)+Math.max(s.wall*1.35,1.4)+blend*.45;
 return {detent,catchWidth,flat,radius,height,blend,rail,land,capHeight};
}
function centralOpening(s,f){
 const half=Math.min(.65*s.pin,Math.max(.8,s.wall*.65)),lip=half+s.gap+.03;
 const waist=Math.max(.9,s.wall*.75)+f.blend*.28,root=waist+(f.rail-s.pin*.55)/2;
 const opening=root+s.gap+.05+f.blend*(Math.SQRT2-1);
 return {half,lip,waist,root,opening,limit:opening+lip+f.flat};
}
export function sideMinimumLength(s){
 const f=dimensions(s),bottom=f.detent?.band??Math.max(.72,s.wall*.65);
 const seat=f.detent?f.detent.radius-s.pin:f.catchWidth;
 const top=f.capHeight+s.gap+f.blend*(Math.SQRT2-1);
 const length=s.extensionMode==='symmetric'?2*(centralOpening(s,f).limit+Math.max(.85,s.wall*.75)):
  top+Math.max(f.detent?14:0,bottom+seat+(Math.SQRT2-1)*s.gap+s.wall);
 return Math.max(s.minLength,Math.ceil(length*10)/10);
}

// In this frame X crosses the joint, Y points out from the wall and Z
// runs along the hinge. Only Z is lengthened. The pivot stays at X = 0.
export function sideFoundation(frame,boxes,pos,s){
 const low=Math.min(...boxes.map(b=>b[0][2])),high=Math.max(...boxes.map(b=>b[1][2]));
 const reverse=s.bedEnd==='positive'||s.bedEnd==='nearest'&&high<-low-1e-5;
 const symmetric=s.extensionMode==='symmetric',centered=s.extensionMode==='center';
 const dims=dimensions(s),{radius,height,blend,capHeight}=dims;
 const bed=reverse?-high:low,opposite=reverse?-low:high;
 const stations=pos.centres.map((shift,i)=>{
  const start=i||centered?-pos.length/2:bed-shift;
  const end=symmetric&&s.hingeCount===1?-start:pos.length/2;
  const detent=i?null:dims.detent;
  const catchWidth=detent?detent.radius-s.pin:dims.catchWidth;
  const bottom=start+(detent?.band??Math.max(.72,s.wall*.65));
  const neck=end-capHeight,stop=neck-s.gap-blend*(Math.SQRT2-1);
  if(stop-bottom<catchWidth+(Math.SQRT2-1)*s.gap+s.wall||detent&&!symmetric&&stop-start<14-1e-5)
   throw Error('軸受けの長さが足りません。ヒンジの長さを増やしてください。');
  return {shift,start,end,detent,catchWidth,bottom,neck,stop};
 });
 // A supported centre hinge has its own start, independent of the
 // bed datum used for the case, lid and snap-fit neck.
 const start=centered?-pos.length/2:bed,end=stations.at(-1).shift+stations.at(-1).end;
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
 return {...dims,start,end,bed,opposite,centered,stations,reverse,reach,seat,
  symmetric,extension:-start-pos.span/2,length:end-start,footWidth:height-s.gap*.5-.06};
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
 const {half,lip,waist,root,opening,limit}=centralOpening(s,f);
 const outer=-rail,inner=-r*.55,mid=(outer+inner)/2;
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

// Slot the flared foot only, leaving the full pin core and the opposite
// retaining seat intact. At rest the nose has the specified running gap.
function indexCam(pin,s,f,hold){
 const {radius,band,nose}=f.detent;
 const centre=radius+nose-s.detentDepth,cutters=[];
 for(let i=0;i<360;i+=s.detentStep){
  const a=i*Math.PI/180;
  const cutter=hold(R.makeCylinder(nose+s.gap,band+f.catchWidth+.4,
   [Math.sin(a)*centre,f.height-Math.cos(a)*centre,f.start-.2]));
  cutters.push(cutter);
 }
 return hold(pin.cut(hold(R.makeCompound(cutters).asShape3D())));
}

// An axial cantilever is part of the sleeve. The open end of the relief
// and nose both start at the bed. The inside of the tab clears the lands.
function springSeat(s,f,link,right,place,hold){
 const {start,height,detent:{radius,nose,band,width,thick}}=f;
 const reach=radius+s.gap,half=width/2,slot=half+Math.max(.5,s.gap);
 const root=start+Math.min(14,link.stop-start-1.25);
 const relief=hold(R.makeBox([-slot,height-f.radius-.12,start-.2],[slot,height-s.pin*.8,root]));
 const arm=hold(R.makeBox([-half,height-reach-thick,start],[half,height-reach,root+.65]));
 const button=hold(R.makeCylinder(nose,band,[0,height-radius-nose+s.detentDepth,start]));
 const relieved=hold(right.cut(place(relief)));
 return hold(fuseSolids([relieved,place(arm),place(button)]));
}

export function sidePair(local,s,side,hold,cylinder,parents=local){
 let pair=parents;
 side.rootFillets=[];
 for(const [i,station] of side.stations.entries()){
  const f={...side,...station};
  pair=stationPair(pair,local,s,f,hold,cylinder);
  if(i){
   // Keep the upper pin printable: a common shaft spans the space
   // between separate bearings, from the preceding retaining head.
   const prev=side.stations[i-1];
   const z=prev.shift+prev.end-.35;
   const shaft=hold(R.makeCylinder(s.pin,station.shift+station.start-z+.35,
    [0,f.height-(f.travel??0),f.reverse?-z:z],[0,0,f.reverse?-1:1]));
   pair[0]=hold(fuseSolids([pair[0],shaft]));
  }
 }
 return pair;
}
function webLimits(f,end){
 // On a row, each exterior bevel runs in from the end of the row.
 // Do not introduce two competing cuts across each short bearing.
 const first=f.stations[0],last=f.stations.at(-1);
 const start=first.start+first.shift-f.shift;
 const finish=last.end+last.shift-f.shift-(f.end-end);
 return {start,finish};
}

// Cut back only the added webs, never the barrel, journal or case. In
// the YZ profile the inner tangent of the sleeve is the starting line.
// One mm inward along the pin admits one mm toward the wall. Fusing
// with the solid hides the ramp exactly where it first meets the skin.
function bevelWeb(web,f,x1,x2,y,top,end,hold){
 const root=f.height-f.flat;
 if(y>=root-1e-5)return web;
 const {start,finish}=webLimits(f,end);
 const mid=(start+finish)/2;
 const tip=root-(finish-start)/2;
 const margin=1;
 const outside=Math.max(root,top)+2*margin;
 const clip=hold(R.draw([root+margin,start-margin]).lineTo([outside,start-margin])
  .lineTo([outside,finish+margin]).lineTo([root+margin,finish+margin]).lineTo([tip,mid])
  .close().sketchOnPlane('YZ',x1-margin).extrude(x2-x1+2*margin));
 return hold(web.intersect(clip));
}

// Round only the X-parallel seams where an exposed 45° ramp actually
// enters the stock. The other transverse edges bound the end cap,
// bearing or pocket and must keep their original dimensions.
function roundWebRoots(shape,f,x1,x2,end,requested,hold){
 if(!requested)return shape;
 const {start,finish}=webLimits(f,end),root=f.height-f.flat-(f.travel??0);
 const edges=shape.edges,seams=[],eps=1e-5;
 try{
  for(const edge of edges){
   if(edge.geomType!=='LINE'||Math.abs(edge.length-(x2-x1))>eps)continue;
   const a=edge.startPoint,b=edge.endPoint;
   try{
    const [x,y,z]=a.toTuple(),[u,v,w]=b.toTuple();
    if(Math.abs(Math.min(x,u)-x1)>eps||Math.abs(Math.max(x,u)-x2)>eps||
     Math.abs(y-v)>eps||Math.abs(z-w)>eps)continue;
    const t=(f.reverse?-z:z)-f.shift,drop=root-y;
    if(t<f.start-eps||t>end+eps||drop<=eps||Math.abs(drop-Math.min(t-start,finish-t))>eps)continue;
    // A fillet in a 45° valley consumes R/tan(22.5°) on each
    // surface. Leave a margin on the ramp and at the print bed.
    const room=Math.min(Math.SQRT2*drop,t+f.shift-f.bed,f.opposite-t-f.shift);
    const limit=.9*(Math.SQRT2-1)*room;
    const radius=Math.min(requested,Math.floor(limit*100)/100);
    if(radius>=.05)seams.push({edge,radius});
   }finally{a.delete();b.delete();}
  }
  if(!seams.length)return shape;
  const before=R.measureVolume(shape);
  // Nearby corners and cutouts can shorten the wall further. Always
  // retry from the unmodified solid and accept only an additive blend.
  for(const factor of [1,.5,.25]){
   const radii=seams.map(s=>Math.floor(s.radius*factor*100+1e-6)/100);
   if(Math.min(...radii)<.05)break;
   try{
    const rounded=hold(shape.fillet(edge=>{
     const i=seams.findIndex(s=>s.edge.isSame(edge));
     return i<0?0:radii[i];
    }));
    const check=new (R.getOC().BRepCheck_Analyzer)(rounded.wrapped,true,false),solids=rounded.solids;
    try{
     if(solids.length!==1||!check.IsValid()||R.measureVolume(rounded)<=before)continue;
     f.rootFillets.push(...radii);
     return rounded;
    }finally{check.delete();solids.forEach(o=>o.delete());}
   }catch{ /* A local blend can run into a neighbouring face. */ }
  }
  return shape;
 }finally{edges.forEach(e=>e.delete());}
}

function stationPair(pair,local,s,f,hold,cylinder){
 const {start,end,bottom,height,flat,rail,land,reach,catchWidth}=f;
 const r=s.pin,g=s.gap,edge=g/2,flare=r+catchWidth;
 const link=f.symmetric?centreLink(s,f,hold):endLink(s,f,hold);
 const mirror=points=>points.slice().reverse().map(([x,z])=>[x,start+end-z]);
 const foot=[[0,start],[flare-.15,start],[flare,start+.15],[flare,bottom],[r,bottom+catchWidth]];
 let pin=hold(turned([...foot,...(link.head??mirror(foot))],height));
 if(f.detent)pin=indexCam(pin,s,f,hold);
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
 const place=shape=>{
  if(f.shift||f.travel)shape=hold(shape.clone().translate([0,-(f.travel??0),f.shift]));
  return f.reverse?hold(shape.clone().mirror('XY')):shape;
 };
 const web=(i,x1,x2,top,z,links)=>{
  const tube=cylinder(local[i]);
  const axial=tube&&Math.abs(tube.axis[0])>1-1e-8;
  const y=axial?tube.origin[1]+(f.travel??0):f.seat;
  const part=place(bevelWeb(box(x1,x2,y,top,z),f,x1,x2,y,top,z,hold));
  if(!axial){
   // A long plate can pass through a hollow wall, or emerge again on
   // the far side of a deeply inset corner. Split it at the actual
   // stock and keep only the pieces attached to its own hinge hardware.
   const exposed=hold(part.cut(pair[i])).solids.map(hold);
   if(!exposed.length)return [];
   const joined=exposed.filter(piece=>links.some(connector=>R.measureDistanceBetween(piece,connector)<1e-5));
   // Leave the original overlap for a robust union when no piece
   // crossed the wall. A completely buried support adds nothing.
   return joined.length===exposed.length?[part]:joined;
  }
  // Follow the trimmed wall far enough to join it without filling a bore.
  const seat=tube.radius-(f.swing??0);
  if(seat<=tube.innerRadius+.01)throw Error('背面の逃げが円筒の中心まで届きます。埋め込み量を小さくしてください。');
  const tool=hold(R.makeCylinder(seat-Math.min(.15,(seat-tube.innerRadius)/2),
   x2-x1+1,[x1-.5,tube.origin[1],tube.origin[2]],[1,0,0]));
  return [hold(part.cut(tool))];
 };
 const nearA=Math.max(edge,Math.min(rail,reach[0]-land));
 const nearB=Math.max(edge,Math.min(r+.1,reach[1]-land));
 const bridge=place(link.bridge),bearing=place(link.bearing);
 const railA=web(0,-far,-rail,link.aTop,end,[bridge]);
 const a=[pair[0],...railA,bridge,place(pin)];
 if(nearA<rail-1e-5)a.push(...web(0,-rail-.1,-nearA,.025,end,[...railA,bridge]));
 const farB=Math.max(nearB+land,flat+.25);
 const railB=web(1,nearB,farB,link.bTop,link.stop,[bearing]);
 const left=hold(fuseSolids(a));
 const right=hold(fuseSolids([pair[1],bearing,...railB]));
 const sleeve=hold(right.cut(place(bore)));
 const lid=f.detent?springSeat(s,f,link,sleeve,place,hold):sleeve;
 return [
  railA.length?roundWebRoots(left,f,-far,-rail,end,s.rootFillet,hold):left,
  railB.length?roundWebRoots(lid,f,nearB,farB,link.stop,s.rootFillet,hold):lid,
 ];
}
