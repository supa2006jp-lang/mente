import {Vector3} from 'three';

const V=p=>new Vector3(...p);
const vec=p=>p.toArray().map(x=>+x.toFixed(5));
const lerp=(a,b,t)=>a.clone().lerp(b,t);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const axes=[[1,0,0],[0,1,0],[0,0,1]];
export const combUnit=f=>f.ellipsoids[0][5]/(f.blobFrames?.[0]?30:35);
const valid=(p,n)=>Array.isArray(p)&&p.length===n&&p.every(t=>Number.isFinite(t)&&Math.abs(t)<=1.001);
function matrix(f,i){
 const frame=(f.blobFrames?.[i]||axes).map(V);
 const [x,y,z,a,b,c]=f.ellipsoids[i],center=new Vector3(x,y,z),r=new Vector3(a,b,c).multiplyScalar(.5);
 const local=v=>new Vector3(...frame.map(n=>n.dot(v)));
 const world=v=>frame.reduce((p,n,j)=>p.addScaledVector(n,v.getComponent(j)),new Vector3());
 const at=v=>({p:world(v.clone().multiply(r)).add(center),n:world(v.clone().divide(r)).normalize()});
 return {at,project:p=>local(p.clone().sub(center)).divide(r).normalize()};
}
function tail(f){
 const t=f.tracks.find(t=>t.key==='tail-style'||t.key==='arm3');
 if(!t)return;
 const path=t.path,L=path.length-1;
 function at(t,a){
  const j=clamp(Math.floor(t*L),0,L-1),u=t*L-j,p=path[j],q=path[j+1],T=V(q).sub(V(p)).normalize();
  const U=T.clone().cross(Math.abs(T.z)>.85?new Vector3(0,1,0):new Vector3(0,0,1)).normalize(),W=T.clone().cross(U);
  const n=U.clone().multiplyScalar(Math.cos(a)).addScaledVector(W,Math.sin(a));
  const origin=lerp(V(p),V(q),u);
  return {p:origin.clone().addScaledVector(n,(p[3]+u*(q[3]-p[3]))*.46),n,origin,U,W};
 }
 function project(p){
  let best;
  for(let j=0;j<L;j++){
   const d=V(path[j+1]).sub(V(path[j])),t=(j+clamp(p.clone().sub(V(path[j])).dot(d)/(d.lengthSq()||1),0,1))/L;
   const {origin,U,W}=at(t,0),delta=p.clone().sub(origin),angle=Math.atan2(delta.dot(W),delta.dot(U));
   const diff=p.distanceTo(at(t,angle).p);
   if(!best||diff<best.diff)best={diff,coords:[t,angle/Math.PI]};
  }
  return best.coords;
 }
 return {project,at:u=>at(u[0],u[1]*Math.PI)};
}
function maps(f){
 return [...[0,1,5].map(i=>matrix(f,i)),tail(f)];
}
const enabled=(s,i)=>s.fur?.[['body','face','tail','tail'][i]]&&
 !(i===0&&(s.outfit?.shirt||s.kit?.parts?.includes('shirt')));
function allowed(s,i,v){
 if(i===1&&(v[1]<-.31&&Math.abs(v[0])<.59&&v[2]<.49||v[2]>.61&&(s.outfit?.hat||s.kit?.parts?.includes('hat'))))return false;
 if(i===0&&(s.outfit?.pack||s.kit?.parts?.includes('pack'))&&(s.quad?v[2]>.38:v[1]>.58))return false;
 return true;
}
const at=(m,i,v)=>m[i].at(i===3?v:V(v).normalize());
// Store a local point on a body ellipsoid or a parameter and polar angle
// on the tail. A subsequent resize or posture change moves the stroke too.
export function combStroke(s,f,hits,{width,length,density}){
 const shapes=maps(f),u=combUnit(f);
 let i=-1,points=[],last;
 for(const hit of hits){
  const p=V(hit.point);
  let fit;
  for(const [j,m] of shapes.entries()){
   if(!m||i>=0&&i!==j||!enabled(s,j))continue;
   const q=m.project(p),v=j===3?q:vec(q);
   if(!allowed(s,j,v))continue;
   const {p:loc,n}=at(shapes,j,v),d=p.distanceTo(loc);
   if(n.dot(V(hit.normal))<-.15||d>7*u)continue;
   if(!fit||d<fit.d)fit={d,j,v,loc};
  }
  if(!fit)continue;
  i=fit.j;
  if(last&&last.distanceTo(fit.loc)<.6*u)continue;
  if(last&&last.distanceTo(fit.loc)>15*u)break;
  points.push(fit.v);last=fit.loc;
 }
 if(points.length<2)throw Error('頬の外側・胴・尾を少し長めになぞってください。目や衣装の下は保護されます。');
 if(points.length>32)points=Array.from({length:32},(_,i)=>points[Math.round(i*(points.length-1)/31)]);
 return {i,width,length,density,points};
}
export function combPaths(s,f){
 const shapes=maps(f);
 return (s.fur?.strokes||[]).map(row=>shapes[row.i]?row.points.map(v=>{
  const {p,n}=at(shapes,row.i,v);return {p:vec(p),n:vec(n)};
 }):[]);
}
export function combPlan(s,f){
 const saved=s.fur?.strokes;
 if(!saved?.length)return;
 if(!Array.isArray(saved)||saved.length>24)throw Error('毛並みは24本までです。不要な線を取り消してください。');
 const shapes=maps(f),u=combUnit(f),strokes=[];
 for(const row of saved){
  const {i,width,length,density,points,angle=0}=row||{};
  if(![0,1,2,3].includes(i)||![width,length,density].every(Number.isFinite)||width<4||width>26||length<30||length>175||
   !Number.isFinite(angle)||Math.abs(angle)>180||density<0||density>200||!Array.isArray(points)||points.length<2||points.length>32||points.some(v=>!valid(v,i===3?2:3)||(i===3?v[0]<0:Math.hypot(...v)<.98)))
   throw Error('毛並みブラシの範囲・長さ・密度を確認してください。');
  if(!shapes[i]||!enabled(s,i))continue;
  const line=points.filter(v=>allowed(s,i,v)).map(v=>at(shapes,i,v));
  if(line.length>1)strokes.push({i,line,r:width*u*.5,length,density,angle});
 }
 // Most recent stroke wins, including the zero-density eraser.
 function covers(p,n,start=0){
  for(let i=strokes.length-1;i>=start;i--){
   const {line,r}=strokes[i];
   if(line.some(q=>q.n.dot(n)>.42&&q.p.distanceToSquared(p)<r*r))return true;
  }
  return false;
 }
 function add(lock){
  let count=0;
  for(const [index,stroke] of strokes.entries()){
   const {line,r,i,density,length}=stroke;
   if(!density)continue;
   const spacing=(4.8*Math.sqrt(100/density))*u,w=clamp(spacing*1.16,3.2*u,7.3*u);
   let rest=0;
   for(let j=1;j<line.length;j++){
    const a=line[j-1],b=line[j],F=b.p.clone().sub(a.p),len=F.length();
    if(len<1e-6)continue;
    F.normalize();
    for(;rest<len;rest+=spacing){
     const t=rest/len,p=lerp(a.p,b.p,t),n=lerp(a.n,b.n,t).normalize(),side=n.clone().cross(F).normalize();
     const bands=Math.floor(r/spacing);
     for(let m=-bands;m<=bands;m++){
      const sample=p.clone().addScaledVector(side,m*spacing),local=shapes[i].project(sample),v=i===3?local:vec(local);
      if(!allowed(s,i,v))continue;
      const hit=at(shapes,i,v);
      if(covers(hit.p,hit.n,index+1)||hit.p.z<(f.floor??-Infinity)+w*.42)continue;
      if(++count>190)throw Error('毛束が多すぎます。幅か密度を下げてください。');
      const direction=stroke.angle?F.clone().applyAxisAngle(hit.n,stroke.angle*Math.PI/180):F;
      lock(vec(hit.p),vec(hit.n),vec(direction),i===3?w*.76:w,6.25*u*length/100,true);
     }
    }
    rest-=len;
   }
  }
  f.combed=count;
 }
 return {add,covered:(p,n)=>covers(V(p),V(n))};
}
