import * as R from 'replicad';
import {fuseSolids} from './solid-fuse.js';
import {coverCut} from './offset-hinge-cover-tools.js';

// +X points into the lid. In snapLidTools the same bodies were turned
// about Y, so a point on the collar has hinge Z = -contour X.
const tuple=v=>{try{return v.toTuple();}finally{v.delete();}};
function bearing(contour,sign,level){
 const edges=contour.edges;
 try{
  if(edges.length===1&&edges[0].geomType==='CIRCLE'){
   const bounds=contour.boundingBox;
   try{
    const [lo,hi]=bounds.bounds;
    const radius=(hi[1]-lo[1])/2;
    if(radius>=6&&Math.abs((sign>0?-hi[0]:lo[0])-level)<1e-4){
     return {round:true,mid:(hi[1]+lo[1])/2,radius};
    }
   }finally{bounds.delete();}
  }
  const flats=[];
  for(const edge of edges){
   if(edge.geomType!=='LINE')continue;
   const a=tuple(edge.startPoint),b=tuple(edge.endPoint);
   if([a,b].every(p=>Math.abs(-sign*p[0]-level)<1e-4))
    flats.push([Math.min(a[1],b[1]),Math.max(a[1],b[1])]);
  }
  // Collinear sketch segments can split a single bearing surface.
  const spans=[];
  for(const [lo,hi] of flats.sort((a,b)=>a[0]-b[0])){
   const prev=spans.at(-1);
   if(prev&&lo<=prev[1]+1e-5)prev[1]=Math.max(prev[1],hi);
   else spans.push([lo,hi]);
  }
  if(spans.length===1)return {low:spans[0][0],high:spans[0][1]};
 }finally{edges.forEach(edge=>edge.delete());}
}

// Permanent inclined webs carry the first line of the bead. Their mating
// channels start inside the lid wall and open at the mouth, never through
// the outer face. Only the lid is cut. All distances are in millimetres.
export function supportlessCover({body,lid,side,pos,gap,p,t,hold,verify}){
 const skip=reason=>({body,lid,report:{applied:false,reason}});
 const sign=side.reverse?-1:1,offset=p.lidWall+p.clearance;
 const edge=bearing(t.contour,sign,side.bed+offset);
 if(!edge)return skip('接地側に平らな辺がありません。取付方向や接地する端を変えてください。');
 const half=.63,clear=Math.max(.33,p.clearance+.08);
 const peak=gap+p.insertion/2+(t.fit.tip?.offset??0);
 const rise=offset-t.fit.height-.125;
 // Reach the crest before its first layer, leaving at least 0.65 mm of
 // material below the channel. The standard 4 mm insertion gives a 1:2 ramp.
 const curve=edge.round?edge.radius-Math.sqrt(edge.radius**2-(half+.75)**2):0;
 const slope=Math.min(1,Math.max(.5,(rise-.95)/peak),(rise-clear-.65-curve)/(peak-gap));
 if(!(slope>=.415))return skip('蓋の肉厚とリブの傾斜を確保できません。蓋の壁厚を増やすか、差し込み高さを小さくしてください。');
 const start=rise-slope*peak;
 const end=Math.min(gap+p.insertion-Math.max(.41,t.entry.body+.1),(offset+.34-start)/slope);
 if(end<peak+.1||start-.13*slope<0)return skip('差し込み部にリブを配置できません。寸法を確認してください。');
 const outside=Math.max(.5,clear);
 const inset=half+outside+.12;
 const length=edge.round?0:edge.high-edge.low;
 const count=edge.round||length<2*inset+3?1:1+Math.ceil((length-2*inset)/8);
 if((!edge.round&&length<2*inset)||count>64)return skip('接地する辺の長さに合うリブを配置できません。取付方向を変えてください。');
 const pitch=count===1?0:(length-2*inset)/(count-1);
 const ys=Array.from({length:count},(_,i)=>edge.round?edge.mid:count===1?(edge.low+edge.high)/2:edge.low+inset+i*pitch);
 // In the moving lid frame a rib travels towards -Y as it leaves its
 // slot. Bound this sideways travel by the radius at the furthest corner.
 const channels=ys.map(y=>{
  const r=pos.height-y-half;
  const travel=Math.hypot(r,end-gap/2)-r;
  return {lo:y-half-Math.max(outside,travel+p.clearance),hi:y+half+outside};
 });
 if(channels.some(({lo,hi},i)=>lo<(edge.round?edge.mid-half-.75:edge.low)-1e-6||
     i&&lo-channels[i-1].hi<.6||hi>=pos.height))
  return skip('開閉時の逃げを確保できません。取付方向や接地する端を変えてください。');
 function wedge(lo,hi,slot){
  const u0=-.13,u1=slot?Math.min(end+clear,gap+p.insertion):end;
  const x=u=>u-gap/2,z=h=>sign*(side.bed+h);
  const ramp=u=>z(start+slope*u-(slot?clear:0));
  const top=z(offset+(slot ? .85 : .47));
  return hold(R.draw([x(u0),ramp(u0)]).lineTo([x(u1),ramp(u1)])
   .lineTo([x(u1),top]).lineTo([x(u0),top]).close().sketchOnPlane('XZ',-hi).extrude(hi-lo));
 }
 try{
  const ribs=ys.map(y=>wedge(y-half,y+half,false));
  const slots=channels.map(({lo,hi})=>wedge(lo,hi,true));
  const fixed=hold(fuseSolids([body,...ribs]));
  const cutter=slots.length===1?slots[0]:hold(R.makeCompound(slots.map(s=>s.clone())).asShape3D());
  const moving=hold(coverCut(lid,cutter));
  if(R.measureVolume(fixed)<=R.measureVolume(body)||R.measureVolume(moving)>=R.measureVolume(lid))
   return skip('リブと逃げ溝を一緒に作れません。取付方向を確認してください。');
  const separation=verify(fixed,moving);
  return {body:fixed,lid:moving,separation,report:{applied:true,count,width:2*half,pitch,
   span:Math.max(0,pitch-2*half),bedEnd:side.reverse?'positive':'negative'}};
 }catch(e){
  if(e instanceof WebAssembly.RuntimeError)throw e;
  return skip('リブと逃げ溝の形状を検証できません。寸法や取付方向を確認してください。');
 }
}
