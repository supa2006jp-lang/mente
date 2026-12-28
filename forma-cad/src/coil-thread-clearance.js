import * as R from 'replicad';

// A screw motion leaves radius and z minus lead * angle invariant (modulo the
// pitch). An opening only raises the last turn. Build an inner envelope for
// the male faces, then prove that the *actual* lid has no boundary there.
// Every inconclusive case is left for the ordinary native contact query.
const PI=Math.PI;
const point=p=>{try{return [p.X(),p.Y(),p.Z()];}finally{p.delete();}};
const bounds=f=>{
 const box=new R.BoundingBox();
 try{R.getOC().BRepBndLib.AddOptimal(f.wrapped,box.wrapped,false,true);return box.bounds;}
 finally{box.delete();}
};
const clean=shape=>{
 const oc=R.getOC();
 return ['TopAbs_VERTEX','TopAbs_EDGE','TopAbs_FACE'].every(k=>oc.BRep_Tool.MaxTolerance(shape.wrapped,oc.TopAbs_ShapeEnum[k])<.001);
};
// With k = signed pitch / 2π, let h = k*atan2(y,x) + n*pitch.
// A face in the inner envelope lies either in the central bore below top,
// or within 'reach' of (rm,h) in the (r,z) plane for some h <= end.
// In lid coordinates both z and h decrease by turns*pitch. Inner faces
// therefore stay inside the wider, verified empty boundary region for any
// nonnegative opening. The two limits differ by >= 0.06 mm in the supported
// range. The guard is disabled for high tolerances or unsupported surfaces.
function envelope(q,outer){
 const rm=q.maleRadius,k=(q.leftHand?-1:1)*q.pitch/(2*PI),wire=q.wire/2;
 const reach=wire+q.gap*(outer ? .7:.3);
 const radius=rm+(outer ? .65:.25)*q.gap;
 const end=q.split+q.lead+wire+q.threadLength+q.extension*(outer ? .7:.3);
 const top=q.split+q.neckLength+(outer ? .08:.02);
 // Bound the distance in (radius, axial phase) for the entire interval.
 // The phase is a union of pitch-spaced windows, up to the finite tip.
 function test(r0,r1,z0,z1,h0,h1,cap){
  if(h1-h0>=q.pitch/2)return false;
  const dr=outer?Math.max(0,r0-rm,rm-r1):Math.max(Math.abs(r1-rm),Math.abs(r0-rm));
  if(dr>=reach)return outer;
  const dz=Math.sqrt(reach*reach-dr*dr);
  if(outer){
   const n=Math.ceil((z0-dz-h1)/q.pitch);
   return h0+n*q.pitch>Math.min(z1+dz,end);
  }
  const n=Math.round(((z0+z1)-(h0+h1))/(2*q.pitch)),low=h0+n*q.pitch,high=h1+n*q.pitch;
  return high<end&&z1-low<dz&&high-z0<dz&&
   (cap===undefined||low>cap-q.pitch/4&&high<cap+q.pitch/4);
 }
 function ball([x,y,z],delta,cap){
  const r=Math.hypot(x,y);
  if(!(r>delta))return false;
  const h=k*Math.atan2(y,x),dh=Math.abs(k)*Math.asin(delta/r);
  return test(r-delta,r+delta,z-delta,z+delta,h-dh,h+dh,cap);
 }
 return {rm,k,radius,top,end,reach,test,ball};
}

// Positive rational Bézier patches are inside the convex hull of their
// Cartesian poles. Subdivide the homogeneous net until every hull is safe.
function splitNet(net,u,v,alongV){
 const lo=new Float64Array(net.length),hi=new Float64Array(net.length);
 const m=alongV?u:v,n=alongV?v:u,stride=alongV?u*4:4,step=alongV?4:u*4;
 const tmp=new Float64Array(n*4);
 for(let row=0;row<m;row++){
  const start=row*step;
  for(let j=0;j<n;j++)for(let k=0;k<4;k++)tmp[j*4+k]=net[start+j*stride+k];
  for(let j=0;j<n;j++){
   for(let k=0;k<4;k++){
    lo[start+j*stride+k]=tmp[k];
    hi[start+(n-j-1)*stride+k]=tmp[(n-j-1)*4+k];
   }
   for(let i=0;i<4*(n-1-j);i++)tmp[i]=(tmp[i]+tmp[i+4])*.5;
  }
 }
 return [lo,hi];
}
function hullSafe(net,env){
 const center=Math.floor(net.length/8)*4;
 const x=net[center],y=net[center+1],l=Math.hypot(x,y),c=x/l,s=y/l;
 let r0=Infinity,r1=0,z0=Infinity,z1=-Infinity,t0=Infinity,t1=-Infinity;
 for(let i=0;i<net.length;i+=4){
  const w=net[i+3],px=net[i]/w,py=net[i+1]/w,z=net[i+2]/w;
  const r=c*px+s*py;
  if(!(r>0))return false;
  const t=(c*py-s*px)/r;
  t0=Math.min(t,t0);t1=Math.max(t,t1);
  r0=Math.min(r0,r);r1=Math.max(r1,px*px+py*py);
  z0=Math.min(z0,z);z1=Math.max(z1,z);
 }
 const theta=Math.atan2(s,c),a=env.k*(theta+Math.atan(t0)),b=env.k*(theta+Math.atan(t1));
 return env.test(r0,Math.sqrt(r1),z0,z1,Math.min(a,b),Math.max(a,b));
}
function patchSafe(face,env){
 const surface=new (R.getOC().BRepAdaptor_Surface)(face.wrapped,true);
 let bs;
 try{
  bs=surface.BSpline();
  const u=bs.NbUPoles(),v=bs.NbVPoles();
  if(bs.IsUPeriodic()||bs.IsVPeriodic()||bs.NbUKnots()!==2||bs.NbVKnots()!==2||
   u!==bs.UDegree()+1||v!==bs.VDegree()+1||u*v>160)return false;
  const net=new Float64Array(u*v*4);
  for(let j=1,index=0;j<=v;j++)for(let i=1;i<=u;i++){
   const [x,y,z]=point(bs.Pole(i,j)),w=bs.Weight(i,j);
   if(!(w>0))return false;
   net[index++]=w*x;net[index++]=w*y;net[index++]=w*z;net[index++]=w;
  }
  let budget=6000;
  function check(piece,level){
   if(hullSafe(piece,env))return true;
   if(level>=15||--budget<=0)return false;
   const [lo,hi]=splitNet(piece,u,v,level<3||level%2===0);
   return check(lo,level+1)&&check(hi,level+1);
  }
  return check(net,0);
 }finally{bs?.delete();surface.delete();}
}

// Bound the derivative of the homogeneous curve by its derivative control
// polygon and divide by the minimum weight. A midpoint ball then encloses
// the entire trimmed interval. No sampling-only decisions.
function speed(c,type){
 if(type==='LINE')return 1;
 if(type==='CIRCLE'||type==='ELLIPSE'){
  const curve=type==='CIRCLE'?c.Circle():c.Ellipse();
  try{return type==='CIRCLE'?curve.Radius():curve.MajorRadius();}finally{curve.delete();}
 }
 if(type!=='BSPLINE_CURVE')return Infinity;
 const bs=c.BSpline(),knots=bs.KnotSequence();
 try{
  const n=bs.NbPoles(),degree=bs.Degree();
  if(bs.IsPeriodic()||n>500||knots.Lower()!==1||knots.Upper()!==n+degree+1)return Infinity;
  const poles=[],weights=[];
  let radius=0;
  for(let i=1;i<=n;i++){
   const p=point(bs.Pole(i));poles.push(p);weights.push(bs.Weight(i));
   radius=Math.max(radius,Math.hypot(...p.map((x,k)=>x-poles[0][k])));
  }
  const minW=Math.min(...weights);
  if(!(minW>0))return Infinity;
  let limit=0;
  for(let i=1;i<n;i++){
   const span=knots.Value(i+degree+1)-knots.Value(i+1);
   if(!(span>0))return Infinity;
   const d=Math.hypot(...poles[i].map((x,k)=>x-poles[i-1][k]));
   limit=Math.max(limit,(weights[i]*d+Math.abs(weights[i]-weights[i-1])*2*radius)*degree/(span*minW));
  }
  return limit;
 }finally{knots.delete();bs.delete();}
}
function edgeSafe(edge,env,cap){
 const c=new (R.getOC().BRepAdaptor_Curve)(edge.wrapped);
 try{
  const bound=speed(c,edge.geomType);
  if(!Number.isFinite(bound))return false;
  let budget=8192;
  function check(lo,hi,level){
   const middle=(lo+hi)*.5;
   if(env.ball(point(c.Value(middle)),(hi-lo)*.5*bound+.003,cap))return true;
   if(level>=23||--budget<=0)return false;
   return check(lo,middle,level+1)&&check(middle,hi,level+1);
  }
  return check(c.FirstParameter(),c.LastParameter(),0);
 }finally{c.delete();}
}
function guardedEdges(f,env,cap){
 const edges=f.edges;
 try{return edges.length>0&&edges.every(e=>edgeSafe(e,env,cap));}
 finally{edges.forEach(e=>e.delete());}
}
function axialRadius(f){
 const surface=f.surface,cylinder=surface.wrapped.Cylinder(),origin=cylinder.Location(),axis=cylinder.Axis(),direction=axis.Direction();
 try{
  if(Math.hypot(origin.X(),origin.Y())<1e-7&&Math.hypot(direction.X(),direction.Y())<1e-10)return cylinder.Radius();
 }finally{direction.delete();axis.delete();origin.delete();cylinder.delete();surface.delete();}
}
function boxBall(box){
 const center=box[0].map((x,i)=>(x+box[1][i])/2);
 return [center,Math.hypot(...center.map((x,i)=>x-box[0][i]))];
}
// On an axial cylinder, follow a constant-phase helix down to the trim:
// r and z-h stay constant while h decreases. On a horizontal shelf or a
// radial side wall follow a radius inward. Since r > rm the distance to
// the thread only decreases. Thus any crossing must also reach a trim
// edge. Check EVERY wire, including holes and periodic seam edges.
function lidClear(f,env,axis){
 const box=bounds(f);
 if(box[0][2]>Math.max(env.top,env.end+env.reach))return true;
 const cylinder=f.geomType==='CYLINDRE'?axialRadius(f):undefined;
 const r=cylinder??R.measureDistanceBetween(axis,f);
 if(!(r>env.radius))return false;
 if(r>env.rm+env.reach||box[0][2]>env.end+env.reach)return true;
 if(f.geomType==='BSPLINE_SURFACE')return patchSafe(f,env);
 if(cylinder!==undefined)return guardedEdges(f,env);
 if(f.geomType!=='PLANE')return false;
 if(env.ball(...boxBall(box)))return true;
 const normal=f.normalAt(),center=f.center;
 try{
  const [x,y,z]=normal.toTuple(),[cx,cy]=center.toTuple();
  if(Math.hypot(x,y)<1e-10||Math.abs(z)<1e-10&&Math.abs(x*cx+y*cy)<1e-7)return guardedEdges(f,env);
 }finally{normal.delete();center.delete();}
 return false;
}
function bodyClear(f,env){
 if(f.geomType==='BSPLINE_SURFACE')return patchSafe(f,env);
 const box=bounds(f);
 if(f.geomType==='CYLINDRE')return axialRadius(f)<env.radius&&box[1][2]<env.top;
 // Thread end caps are planar. In a radial half-plane each section is
 // a union of segments. A single pitch branch is required at both ends,
 // so convexity of the disk bounds every point between those ends.
 if(f.geomType==='PLANE'){
  const [center,r]=boxBall(box);
  if(r<env.reach*1.9&&r<Math.hypot(center[0],center[1])&&Math.abs(Math.hypot(center[0],center[1])-env.rm)<env.reach){
   const normal=f.normalAt();
   try{if(Math.abs(normal.toTuple()[2])<1e-6)return false;}finally{normal.delete();}
   const h=env.k*Math.atan2(center[1],center[0]);
   const cap=h+2*PI*Math.abs(env.k)*Math.round((center[2]-h)/(2*PI*Math.abs(env.k)));
   return guardedEdges(f,env,cap);
  }
 }
 return false;
}

// Only short-lived, local closed solids are accepted. This value is never
// read from a project or persisted as evidence of a successful motion check.
export function coilThreadGuard(lid,q){
 const {wire,pitch,gap,extension,maleRadius:rm}=q;
 if(!q.jointLatch||q.autoFillet||!(rm>=6&&rm<=200&&wire>=.6&&wire<=4&&gap>=.15&&gap<=1&&
  pitch>=2.5&&pitch<=Math.min(10,rm)&&extension>=.35&&pitch>wire+2*gap&&q.height<=10000))return null;
 let axis,faces;
 try{
  if(!clean(lid))return null;
  const outer=envelope(q,true),inner=envelope(q,false),box=bounds(lid);
  axis=R.makeLine([0,0,box[0][2]-1],[0,0,box[1][2]+1]);
  faces=lid.faces;
  if(!faces.length||faces.length>180||!faces.every(face=>lidClear(face,outer,axis)))return null;
  return face=>bodyClear(face,inner);
 }catch{return null;}
 finally{axis?.delete();faces?.forEach(face=>face.delete());}
}
