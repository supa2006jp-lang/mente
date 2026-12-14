import * as R from 'replicad';
import {checkPlacement} from './snap-lid-ridge.js';

const point=v=>{try{return v.toTuple().slice(0,2);}finally{v.delete();}};
const polar=(c,r,a)=>[c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)];
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const error='固定山の部分配置には、凹みのない多角形か円柱を使ってください。';
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];

// Use the actual neck perimeter. Wedges extend past the bead tip so the
// shoulder stays continuous and the mating groove can remain a full ring.
function perimeter(face){
 const edges=face.edges;
 try{
  if(edges.length===1&&edges[0].geomType==='CIRCLE'){
   const a=point(edges[0].pointAt(0)),b=point(edges[0].pointAt(.5));
   return {center:mix(a,b,.5),radius:Math.hypot(...sub(a,b))/2};
  }
  if(!edges.every(e=>e.geomType==='LINE'))throw Error(error);
  const vertices=[];
  for(const edge of edges)for(const v of [point(edge.startPoint),point(edge.endPoint)]){
   if(!vertices.some(p=>Math.hypot(...sub(v,p))<1e-5))vertices.push(v);
  }
  if(vertices.length!==edges.length||vertices.length<3)throw Error(error);
  const center=[0,1].map(i=>vertices.reduce((n,v)=>n+v[i],0)/vertices.length);
  const angle=p=>Math.atan2(p[1]-center[1],p[0]-center[0]);
  vertices.sort((a,b)=>angle(a)-angle(b));
  const sides=vertices.map((a,i)=>{
   const b=vertices[(i+1)%vertices.length],[dx,dy]=sub(b,a),length=Math.hypot(dx,dy);
   const normal=[dy/length,-dx/length];
   if(vertices.some(v=>dot(sub(v,a),normal)>1e-5))throw Error(error);
   return {a,b,normal,length};
  });
  return {center,sides};
 }finally{edges.forEach(e=>e.delete());}
}

export function layoutRidge(ring,profile,p,peak,fit,hold){
 const mode=checkPlacement(p);
 let perimeterData;
 try{perimeterData=perimeter(profile);}catch(e){if(mode==='all')return {shape:ring};throw e;}
 const {center,radius,sides}=perimeterData;
 const offset=p.lidWall+p.clearance,reach=p.ridgeReach??6,angle=(p.ridgeDirection??0)*Math.PI/180;
 const windows=[],stations=[];
 function register(a,b,mid,n,length){
  const outer=mid.map((v,i)=>v+offset*n[i]);
  stations.push({center:outer,normal:n,length});
  if(mode==='all')return;
  const [u,v]=[a,b].map(x=>mix(center,x,4));
  const start=peak-fit.bottom-.5;
  windows.push(hold(R.draw(center).lineTo(u).lineTo(v).close().sketchOnPlane('XY',start).extrude(fit.width+1)));
 }
 if(radius){
  const count=mode==='corners'?4:mode==='opposite'?2:1;
  const span=mode==='corners'?Math.min(reach/radius,Math.PI*.22):Math.PI/4;
  for(let i=0;i<count;i++){
   const t=angle+(mode==='corners'?Math.PI/4:0)+i*2*Math.PI/count;
   register(polar(center,radius,t-span),polar(center,radius,t+span),polar(center,radius,t),[Math.cos(t),Math.sin(t)],2*span*radius);
  }
 }else{
  const direction=[Math.cos(angle),Math.sin(angle)];
  const first=sides.reduce((a,b)=>dot(b.normal,direction)>dot(a.normal,direction)+1e-8?b:a);
  if(mode==='corners'){
   for(const [i,s] of sides.entries()){
    const prev=sides[(i+sides.length-1)%sides.length];
    const t=Math.min(.44,reach/s.length),u=Math.min(.44,reach/prev.length);
    register(mix(s.a,prev.a,u),mix(s.a,s.b,t),mix(s.a,s.b,t/2),s.normal,t*s.length);
   }
  }else{
   const chosen=[first];
   if(mode==='opposite'){
    const other=sides.find(s=>dot(first.normal,s.normal)<-.99999);
    if(!other)throw Error('平行に向かい合う辺がありません。面の方向か固定山の配置を変えてください。');
    chosen.push(other);
   }
   for(const s of chosen)register(s.a,s.b,mix(s.a,s.b,.5),s.normal,s.length);
  }
 }
 const layout={mode,stations,round:!!radius};
 if(!windows.length)return {shape:ring,layout};
 const mask=windows.length===1?windows[0]:hold(R.makeCompound(windows.map(w=>w.clone())).asShape3D());
 const shape=hold(ring.intersect(mask));
 if(!(R.measureVolume(shape)>1e-6))throw Error('この位置に固定山を作れません。面の方向を変更してください。');
 return {shape,layout};
}
