import * as R from 'replicad';

const origin=[0,0,0],Z=[0,0,1];
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const round=n=>Math.round(n*100)/100;
const point=(start,degrees,x,y=0)=>{
 const r=degrees*Math.PI/180,c=Math.cos(r),s=Math.sin(r);
 return [start[0]+x*c-y*s,start[1]+x*s+y*c,0];
};
const place=(s,start,angle)=>s.rotate(angle,origin,Z).translate(start);
const cross=(lineWidth,width)=>Math.max(2.5*lineWidth,1.4,width*.48);

// Cut in the XY outline. A shallow groove in Z would often disappear when
// the slicer samples the single printed layer. Never notch the bed rail.
export function bedStrap({start=origin,angle,from,to,y,width,height,notch,limit,lineWidth,tip=false}){
 const half=width/2,neck=cross(lineWidth,width),slot=Math.max(1.4,lineWidth*2.5);
 const bevel=tip?Math.min(half*.44,(to-from)*.17):0;
 const cut=Number.isFinite(notch)&&width-neck>=1.6*lineWidth&&notch>from&&notch+slot<=Math.min(limit,to-bevel);
 const points=[[from,-half]];
 if(cut)points.push([notch,-half],[notch,-neck/2],[notch+slot,-neck/2],[notch+slot,-half]);
 if(bevel)points.push([to-bevel,-half]);
 points.push([to,-half+bevel]);
 const outline=[...points,...points.slice().reverse().map(([x,v])=>[x,-v])];
 const draw=R.draw([outline[0][0],y+outline[0][1]]);
 for(const [x,v] of outline.slice(1))draw.lineTo([x,y+v]);
 const shape=place(draw.close().sketchOnPlane('XY').extrude(height),start,angle);
 return {shape,cut:cut?{at:point(start,angle,notch+slot/2,y),angle,neck,width,slot}:null};
}

export function bedPad({point:start,angle},diameter,height,edgeWidth,p,keep){
 const r=diameter/2,neck=Math.max(edgeWidth,cross(p.lineWidth,edgeWidth));
 const slot=Math.max(1.4,2.5*p.lineWidth),u=r*.52;
 let shape=keep(R.makeCylinder(r,height,start));
 if(!p.releaseNotches||r<neck/2+slot*.9)return {shape};
 // The two slots face each other across the rail at the inboard end.
 for(const sign of [-1,1]){
  const blade=keep(place(R.makeBox([u-slot/2,sign*neck/2,-.1],[u+slot/2,sign*(r+1),height+.1]),start,angle));
  shape=keep(shape.cut(blade));
 }
 return {shape,cut:{at:point(start,angle,u),angle,neck,width:2*Math.sqrt(r*r-u*u),slot}};
}

// A pad or another support may fill a slot. Report only exposed openings
// in the final solid so the removal marks still correspond to a real cut.
export function exposedBedNotches(joined,info){
 return info.notches.filter(cut=>[-1,1].every(sign=>{
  const v=sign*(cut.width+cut.neck)/4;
  const local=point(cut.at,cut.angle,0,v),world=point(info.anchor,info.direction,local[0],local[1]);
  // Cross both layer faces. A point inside filled plastic can still
  // measure a positive distance to the surface of a compound.
  const probe=R.makeLine([world[0],world[1],info.anchor[2]-.1],[world[0],world[1],info.anchor[2]+info.height]);
  try{return R.measureDistanceBetween(joined,probe)>.01;}finally{probe.delete();}
 }));
}

// The opposite side is relative to the real edge, even for diagonal lines.
// Omit feet when walls or pads already occupy that space.
export function oppositeStations(edge,lanes,ends,length,width){
 const {a,angle}=edge,r=angle*Math.PI/180;
 const normal=[-Math.sin(r),Math.cos(r)];
 const signs=new Set();
 for(const {side} of lanes){
  const dot=normal[side%2]*(side<2?1:-1);
  if(Math.abs(dot)>=Math.SQRT1_2-1e-6)signs.add(Math.sign(dot));
 }
 if(signs.size!==1)return [];
 const direction=angle-[...signs][0]*90;
 const inset=pt=>width/2+.8+(ends.find(e=>Math.hypot(e.x-pt[0],e.y-pt[1])<1e-4)?.diameter??0)/2;
 const left=inset(a),right=edge.length-inset(edge.b);
 if(right<left)return [];
 const count=clamp(Math.ceil(edge.length/26),1,Math.min(6,1+Math.floor((right-left)/(width+1.5))));
 return Array.from({length:count},(_,i)=>{
  const u=count===1?(left+right)/2:left+(right-left)*i/(count-1);
  return {start:point(a,angle,u),angle:direction,length,width};
 });
}

// This is an editable starting point, not a load or adhesion prediction.
// Measure the longest actual ground edge. Shorter pitch for taller parts;
// limit both pad diameter and station count on very short edges.
export function bedAdvice(edges,lanes,bodyHeight,width,lineWidth,canJoin){
 if(!edges.length)return null;
 const length=Math.max(...edges.map(e=>e.length));
 const diameter=2*clamp(Math.ceil(3+bodyHeight/32+length/45),2,clamp(Math.floor(length/5),2,10));
 const pitch=clamp(26-bodyHeight/8-length/35,12,26);
 const minStep=width+lineWidth+.01,bands=[];
 for(const lane of lanes){
  const {side,left,right}=lane;
  const span=right-left,mid=(left+right)/2;
  const inset=Math.min(span/2,diameter/2+width/2+.65);
  let l=left,h=right;
  // Do not propose a long strap across an ear if it can fit farther in.
  for(const edge of edges){
   const axis=(side+1)%4,project=p=>p[axis%2]*(axis<2?1:-1);
   const a=project(edge.a),b=project(edge.b);
   if(Math.abs(a-b)<width)continue;
   if(Math.abs(Math.min(a,b)-left)<inset)l=Math.max(l,Math.min(a,b)+inset);
   if(Math.abs(Math.max(a,b)-right)<inset)h=Math.min(h,Math.max(a,b)-inset);
  }
  if(h<l)l=h=mid;
  const count=clamp(Math.ceil(span/pitch),1,Math.min(7,1+Math.floor((h-l)/minStep)));
  const desired=Array.from({length:count},(_,i)=>count===1?(l+h)/2:l+(h-l)*i/(count-1));
  const previous=bands.filter(b=>b.side===side);
  let added=0;
  for(const value of [...desired,mid,left+.25*span,right-.25*span,left,right]){
   if(added>=count||previous.length>=7)break;
   const tangent=clamp(round(value),left,right);
   if(previous.some(b=>Math.abs(tangent-b.tangent)<minStep)||!canJoin(lane,tangent))continue;
   const b={side,tangent};
   bands.push(b);previous.push(b);added++;
  }
 }
 return bands.length?{edgeLength:round(length),bodyHeight:round(bodyHeight),diameter,bands}:null;
}
