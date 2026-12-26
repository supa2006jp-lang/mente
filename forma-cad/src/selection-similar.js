import {planarFace} from './frames.js';
import {faceHit,surfaceTable,surfaceOf} from './selection-surfaces.js';

const profiles=new WeakMap();
const eps=.002;
const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function loop(points){
 let area=0,x=0,y=0,length=0;
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length];
  const cross=a[0]*b[1]-b[0]*a[1];
  area+=cross;x+=(a[0]+b[0])*cross;y+=(a[1]+b[1])*cross;length+=d(a,b);
 }
 if(!area)throw Error('輪郭に面積がありません。');
 const center=[x/(3*area),y/(3*area)],r=d(points[0],center);
 const round=points.length>=24&&points.every(p=>Math.abs(d(p,center)-r)<eps);
 return {points,area:Math.abs(area/2),length,center,round,r};
}
function profile(mesh,f){
 if(profiles.has(f))return profiles.get(f);
 let result=null;
 try{
  const plane=planarFace(mesh.geometry,f.index);
  const rings=[plane.outer,...plane.holes].map(loop),origin=rings[0].center;
  const offset=([x,y])=>[x-origin[0],y-origin[1]];
  const anchors=[];
  for(const ring of rings){
   ring.center=offset(ring.center);ring.points=ring.points.map(offset);
   if(ring.round)anchors.push(ring.center);
   else for(const p of ring.points)anchors.push(p);
  }
  result={rings,anchors};
 }catch{}
 profiles.set(f,result);return result;
}
function liesOn(p,path){
 for(let i=0;i<path.length;i++){
  const a=path[i],b=path[(i+1)%path.length];
  const dx=b[0]-a[0],dy=b[1]-a[1],sq=dx*dx+dy*dy;
  const t=sq?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/sq)):0;
  if(Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t)<=eps)return true;
 }
 return false;
}
function follows(path,other){
 return path.every((p,i)=>{
  const q=path[(i+1)%path.length];
  return liesOn(p,other)&&liesOn([(p[0]+q[0])/2,(p[1]+q[1])/2],other);
 });
}
function sameRing(a,b,transform){
 if(a.round!==b.round||d(transform(a.center),b.center)>eps)return false;
 if(a.round)return Math.abs(a.r-b.r)<eps;
 if(Math.abs(a.length-b.length)>eps*2||Math.abs(a.area-b.area)>Math.max(.001,a.area*.00002))return false;
 const path=a.points.map(transform);
 return follows(path,b.points)&&follows(b.points,path);
}
// All openings must move with the same rigid transform as the perimeter.
// The plane axes can flip when the other face is on the back of the body.
function equalProfiles(a,b){
 if(!a||!b||a.rings.length!==b.rings.length)return false;
 const same=transform=>{
  if(!sameRing(a.rings[0],b.rings[0],transform))return false;
  const remaining=new Set(b.rings.slice(1));
  for(const h of a.rings.slice(1)){
   let found=null;
   for(const other of remaining)if(sameRing(h,other,transform)){found=other;break;}
   if(!found)return false;remaining.delete(found);
  }
  return true;
 };
 if(same(p=>p))return true;
 const [x,y]=a.anchors.reduce((best,p)=>Math.hypot(...p)>Math.hypot(...best)?p:best,[0,0]);
 const length=Math.hypot(x,y);
 if(length<eps)return false;
 for(const [u,v] of b.anchors){
  const size=Math.hypot(u,v);
  if(!size||Math.abs(length-size)>eps)continue;
  for(const sign of [1,-1]){
   const cos=(x*u+sign*y*v)/(length*size),sin=(x*v-sign*y*u)/(length*size);
   if(same(([a,b])=>[cos*a-sign*sin*b,sin*a+sign*cos*b]))return true;
  }
 }
 return false;
}
function curvedSignature(table,f){
 if(profiles.has(f))return profiles.get(f);
 const center=f.shape.points[1],dist=p=>Math.hypot(p.x-center[0],p.y-center[1],p.z-center[2]);
 const cmp=(a,b)=>a-b;
 const rows=f.indices.map(i=>{
  const {a,b,c}=table.triangle(i);
  return [...[a.distanceTo(b),b.distanceTo(c),c.distanceTo(a)].sort(cmp),...[dist(a),dist(b),dist(c)].sort(cmp)];
 });
 const signature=Array.from({length:6},(_,k)=>rows.map(row=>row[k]).sort(cmp));
 profiles.set(f,signature);return signature;
}
export function congruentFaces(table,mesh,a,b){
 if(a===b)return true;
 if(!a||!b||!!a.curved!==!!b.curved||Math.abs(a.area-b.area)>Math.max(.0001,a.area*.00002))return false;
 const trace=f=>f.shape.moments.slice(0,3).reduce((sum,v)=>v+sum,0);
 if(Math.abs(trace(a)-trace(b))>Math.max(.0001,trace(a)*.00002))return false;
 if(!a.curved)return equalProfiles(profile(mesh,a),profile(mesh,b));
 // For freeform surfaces be conservative if their triangulations differ.
 if(a.indices.length!==b.indices.length)return false;
 const s=curvedSignature(table,a),t=curvedSignature(table,b);
 return s.every((list,i)=>list.every((n,k)=>Math.abs(n-t[i][k])<eps));
}
export function sameFaces(hit){
 const mesh=hit.object,source=surfaceOf(hit);
 if(!mesh.visible||!source?.area)return [];
 const table=surfaceTable(mesh),out=[hit];
 for(const f of table.faces)if(f!==source&&congruentFaces(table,mesh,source,f))out.push(faceHit(mesh,f));
 return out;
}
