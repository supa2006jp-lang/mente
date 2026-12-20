import * as R from 'replicad';
import {basisFor} from './frames.js';
import {pipeWorldPoints} from './pipe-path.js';
import {Vector3} from 'three';
// Keep hard corners separate. An arc across a cylinder can be swept as
// one exact edge, avoiding a miter joint at every display vertex.
function surfacePipeEdges(points,edges){
 if(!Array.isArray(points)||points.length<2||points.length>60000||
  points.some(p=>!Array.isArray(p)||p.length!==3||p.some(x=>!Number.isFinite(x)||Math.abs(x)>100000)))
  throw Error('曲面投影の経路が不正です。');
 const pts=[];
 for(const p of points){
  const v=new Vector3(...p);
  if(!pts.length||v.distanceTo(pts.at(-1))>1e-7)pts.push(v);
 }
 const between=(a,b)=>b.clone().sub(a);
 function section(run){
  const a=run[0],b=run[Math.floor(run.length/2)],c=run.at(-1);
  const u=between(a,b),v=between(a,c),n=u.clone().cross(v);
  if(v.lengthSq()>1e-14&&run.every(p=>between(a,p).cross(v).length()<1e-7*v.length())){
   edges.push(R.makeLine(a.toArray(),c.toArray()));return;
  }
  if(n.lengthSq()>1e-16){
   const center=v.clone().cross(n).multiplyScalar(u.lengthSq())
    .addScaledVector(n.clone().cross(u),v.lengthSq()).multiplyScalar(.5/n.lengthSq()).add(a);
   const radius=center.distanceTo(a);n.normalize();
   if(run.every(p=>Math.abs(between(a,p).dot(n))<1e-6&&Math.abs(center.distanceTo(p)-radius)<1e-6)){
    edges.push(R.makeThreePointArc(a.toArray(),b.toArray(),c.toArray()));return;
   }
  }
  edges.push(R.makeBSplineApproximation(run.map(p=>p.toArray()),{tolerance:.001}));
 }
 let start=0;
 for(let i=1;i<pts.length;i++){
  if(i+1<pts.length&&between(pts[i-1],pts[i]).normalize().dot(between(pts[i],pts[i+1]).normalize())>.98)continue;
  section(pts.slice(start,i+1));start=i;
 }
}
// At a corner on a doubly curved surface OCCT can return an open shell
// if the cross-section seam meets the miter. Retry with the seam normal
// to the corner, leaving both the projected spine and diameter unchanged.
function sweepSurfacePipe(edges,spine,origin,normal,plane,radius){
 function attempt(frame){
  const wire=R.drawCircle(radius).sketchOnPlane(frame).wire;
  try{
   const body=R.genericSweep(wire,spine,{transitionMode:'right'});
   if(body instanceof R.Solid)return body;
   body.delete();
  }finally{wire.delete();}
 }
 const first=attempt(plane);
 if(first)return first;
 const end=edges.at(-1).tangentAt(1),axis=normal.cross(end);
 try{
  if(Math.hypot(...axis.toTuple())>1e-6){
   const retry=attempt(new R.Plane(origin,axis,normal));
   if(retry)return retry;
  }
 }finally{axis.delete();end.delete();}
 throw Error('曲面上の経路でパイプが閉じません。外径を小さくするか経路を分けてください。');
}
export function makePipe(feature,diameter,wall=0){
 if(!feature||!['sketch','surfacePath'].includes(feature.kind)||feature.profile==='point')throw Error('経路にするスケッチを選択してください');
 if(!Number.isFinite(diameter)||diameter<=0||!Number.isFinite(wall)||wall<0||wall>=diameter/2)throw Error('外径は0より大きく、肉厚は外径の半分未満で指定してください');
 if(feature.pathError)throw Error(feature.pathError);
 const surface=feature.kind==='surfacePath',pts=surface?feature.points3D:pipeWorldPoints(feature),edges=[];let spine,section,outer,innerSection,inner;
 try{
 if(surface)surfacePipeEdges(pts,edges);
 else if(feature.pathSegments){
  const segments=feature.pathSegments.map(({feature:f,reverse})=>({feature:f,points:reverse?pipeWorldPoints(f).reverse():pipeWorldPoints(f)}));
  if(!segments.length)throw Error('経路の長さがありません');
  for(let i=1;i<segments.length;i++){
   const a=segments[i-1].points.at(-1),b=segments[i].points[0];
   if(Math.hypot(...a.map((v,k)=>v-b[k]))>1e-6)throw Error('パイプ経路の接続が切れています');
   segments[i].points[0]=[...a];
  }
  if(feature.closed)segments.at(-1).points[segments.at(-1).points.length-1]=[...segments[0].points[0]];
  for(const {feature:f,points:p} of segments){
   if(f.arc&&p.length>=3)edges.push(R.makeThreePointArc(p[0],p[Math.floor(p.length/2)],p.at(-1)));
   else if(f.profile==='spline')edges.push(R.makeBSplineApproximation(p,{tolerance:.001}));
   else for(let i=1;i<p.length;i++)if(Math.hypot(...p[i].map((v,k)=>v-p[i-1][k]))>1e-7)edges.push(R.makeLine(p[i-1],p[i]));
  }
 }
 else if(feature.profile==='circle')edges.push(R.makeCircle(feature.diameter/2,[feature.x,feature.y,feature.z],basisFor(feature).n.toArray()));
 else if(feature.arc&&pts.length>=3)edges.push(R.makeThreePointArc(pts[0],pts[Math.floor(pts.length/2)],pts.at(-1)));
 else if(feature.profile==='spline')edges.push(R.makeBSplineApproximation(pts,{tolerance:.001}));
 else for(let i=1;i<pts.length;i++)if(Math.hypot(...pts[i].map((v,k)=>v-pts[i-1][k]))>1e-7)edges.push(R.makeLine(pts[i-1],pts[i]));
 if(!edges.length)throw Error('経路の長さがありません');
 spine=R.assembleWire(edges);const origin=edges[0].pointAt(0),normal=edges[0].tangentAt(0),plane=new R.Plane(origin,undefined,normal);
 if(surface){
  outer=sweepSurfacePipe(edges,spine,origin,normal,plane,diameter/2);
  if(!wall)return outer.clone();
  inner=sweepSurfacePipe(edges,spine,origin,normal,plane,diameter/2-wall);
  return outer.cut(inner);
 }
 section=R.drawCircle(diameter/2).sketchOnPlane(plane).wire;outer=R.genericSweep(section,spine,{transitionMode:'right'});
 if(wall){innerSection=R.drawCircle(diameter/2-wall).sketchOnPlane(plane).wire;inner=R.genericSweep(innerSection,spine,{transitionMode:'right'});return outer.cut(inner);}
 return outer.clone();
 }finally{inner?.delete();innerSection?.delete();outer?.delete();section?.delete();spine?.delete();for(const edge of edges)edge.delete();}
}
