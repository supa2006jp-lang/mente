import * as THREE from 'three';
import {sketchPoints,planeCoordinates} from './regions.js';
import {basisFor,worldPoint} from './frames.js';
import {splineCurve} from './spline-curve.js';
const TAU=Math.PI*2,EPS=1e-8,lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export const contactShape=f=>f?.kind==='sketch'&&['point','line','rect','circle','ellipse','polyline','spline'].includes(f.profile);
export const contactNative=f=>contactShape(f)&&(f.arc||f.textOutline||['point','circle','ellipse','spline','region'].includes(f.profile));
function arcCurve(f){const p=f.points;if(p.length<3)return null;const a=p[0],b=p[Math.floor(p.length/2)],c=p.at(-1),u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-a[0],c[1]-a[1]],den=2*(u[0]*v[1]-u[1]*v[0]);if(Math.abs(den)<1e-12)return null;const uu=u[0]**2+u[1]**2,vv=v[0]**2+v[1]**2,center=[a[0]+(uu*v[1]-vv*u[1])/den,a[1]+(u[0]*vv-v[0]*uu)/den],radius=Math.hypot(a[0]-center[0],a[1]-center[1]);if(p.some(q=>Math.abs(Math.hypot(q[0]-center[0],q[1]-center[1])-radius)>1e-5))return null;const start=Math.atan2(a[1]-center[1],a[0]-center[0]);let previous=start,sweep=0;for(const q of p.slice(1)){const angle=Math.atan2(q[1]-center[1],q[0]-center[0]);sweep+=Math.atan2(Math.sin(angle-previous),Math.cos(angle-previous));previous=angle;}return {uv:t=>[center[0]+radius*Math.cos(start+sweep*t),center[1]+radius*Math.sin(start+sweep*t)],steps:Math.max(8,Math.ceil(Math.abs(sweep)*16))};}
export function contactCurves(f,ref={whole:true}){
 const plane={...f,offset:planeCoordinates(f).offset},world=uv=>worldPoint(plane,uv),wrap=c=>({...c,point:t=>world(c.uv(t))});if(!contactShape(f))return [];
 if(f.profile==='ellipse'){
  const o=planeCoordinates(f),a=f.angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  return [wrap({uv:t=>{
   const x=f.width/2*Math.cos(TAU*t),y=f.height/2*Math.sin(TAU*t);
   return [o.u+x*c-y*s,o.v+x*s+y*c];
  },steps:64})];
 }
 if(f.profile==='circle'){const o=planeCoordinates(f),radius=f.diameter/2;return [wrap({uv:t=>[o.u+radius*Math.cos(TAU*t+f.angle*Math.PI/180),o.v+radius*Math.sin(TAU*t+f.angle*Math.PI/180)],steps:64})];}
 if(f.profile==='spline'){const curve=splineCurve(f);return [wrap({uv:t=>{const p=curve.getPoint(t);return [p.x,p.y];},steps:Math.max(32,(f.points.length-1)*16)})];}
 if(f.arc){const arc=arcCurve(f);if(arc)return [wrap(arc)];}
 if(f.profile==='point'){const o=planeCoordinates(f);return [wrap({uv:()=>[o.u,o.v],steps:1})];}
 const rings=f.profile==='region'?[f.region.outer,...(f.region.holes||[])]:[sketchPoints(f)],native=contactNative(f);return rings.map((ring,path)=>{let points=ring.map(p=>[...p]);if(f.profile==='region'&&Math.hypot(...points[0].map((v,i)=>v-points.at(-1)[i]))>EPS)points.push([...points[0]]);if(!ref.whole&&!native){const index=ref.index;points=[points[index],points[index+1]];if(points.some(p=>!p))throw Error('接触対象の辺がありません');}
 const count=points.length-1;if(count<1)throw Error('接触対象の輪郭がありません');const at=t=>{const p=Math.max(0,Math.min(count,t*count)),i=Math.min(count-1,Math.floor(p));return {i,t:p-i};},original=f.profile==='region'?points:sketchPoints(f),vertices=original.length-(original.length>2&&Math.hypot(...original[0].map((v,i)=>v-original.at(-1)[i]))<EPS?1:0);return wrap({uv:t=>{const p=at(t);return lerp(points[p.i],points[p.i+1],p.t);},steps:count,linear:true,weights:native?null:t=>{const p=at(t),index=ref.whole?p.i:ref.index;return [[index%vertices,1-p.t],[(index+1)%vertices,p.t]];}});});
}
function samples(c){const result=[{t:0,p:c.point(0)}];let budget=8192;const add=(t0,p0,t1,p1,depth)=>{const mid=(t0+t1)/2,p=c.point(mid),q0=c.point((t0+mid)/2),q1=c.point((mid+t1)/2),error=Math.max(p.distanceTo(p0.clone().lerp(p1,.5)),q0.distanceTo(p0.clone().lerp(p1,.25)),q1.distanceTo(p0.clone().lerp(p1,.75)));if(!c.linear&&error>1e-4&&depth<12&&budget-->0){add(t0,p0,mid,p,depth+1);add(mid,p,t1,p1,depth+1);}else result.push({t:t1,p:p1});};for(let i=0;i<c.steps;i++)add(i/c.steps,c.point(i/c.steps),(i+1)/c.steps,c.point((i+1)/c.steps),0);return result;}
const project=(p,a,b)=>{const u=b.clone().sub(a),t=Math.max(0,Math.min(1,p.clone().sub(a).dot(u)/(u.lengthSq()||1)));return {t,p:a.clone().addScaledVector(u,t)};};
function closestSegments(a,b,c,d){const u=b.clone().sub(a),v=d.clone().sub(c),w=c.clone().sub(a),n=new THREE.Vector3().crossVectors(u,v),den=n.lengthSq();if(den>1e-20){const s=new THREE.Vector3().crossVectors(w,v).dot(n)/den,t=new THREE.Vector3().crossVectors(w,u).dot(n)/den;if(s>=0&&s<=1&&t>=0&&t<=1)return {s,t,distance:0};}const candidates=[];for(const [p,s]of [[a,0],[b,1]]){const q=project(p,c,d);candidates.push({s,t:q.t,distance:p.distanceTo(q.p)});}for(const [p,t]of [[c,0],[d,1]]){const q=project(p,a,b);candidates.push({s:q.t,t,distance:p.distanceTo(q.p)});}return candidates.sort((a,b)=>a.distance-b.distance)[0];}
function minimize(fn,lo,hi){const ratio=(Math.sqrt(5)-1)/2;let a=hi-(hi-lo)*ratio,b=lo+(hi-lo)*ratio,fa=fn(a),fb=fn(b);for(let i=0;i<48;i++){if(fa<fb){hi=b;b=a;fb=fa;a=hi-(hi-lo)*ratio;fa=fn(a);}else{lo=a;a=b;fa=fb;b=lo+(hi-lo)*ratio;fb=fn(b);}}return [lo,hi,a,b].sort((a,b)=>fn(a)-fn(b))[0];}
// Native curve parameters are retained; tessellation is only used to find an
// initial bracket, then the original circle/arc/spline is evaluated directly.
export function nearestCurveContact(first,second,{normalLine=null}={}){
 const as=first.map(samples),bs=second.map(samples);let best=null;
 if(normalLine){const {a,b,n,reverse}=normalLine,u=b.clone().sub(a),length=u.length();u.normalize();const shape=reverse?first:second,ss=reverse?as:bs;
 for(let path=0;path<shape.length;path++)for(let i=1;i<ss[path].length;i++){const low=ss[path][i-1],high=ss[path][i],x=low.p.clone().sub(a).dot(u),dx=high.p.clone().sub(low.p).dot(u);let lo=0,hi=1;if(Math.abs(dx)<EPS){if(x< -EPS||x>length+EPS)continue;}else{const t0=-x/dx,t1=(length-x)/dx;lo=Math.max(0,Math.min(t0,t1));hi=Math.min(1,Math.max(t0,t1));if(lo>hi)continue;}let ta=low.t+(high.t-low.t)*lo,tb=low.t+(high.t-low.t)*hi;const score=t=>{const p=shape[path].point(t).sub(a),x=p.dot(u);return x< -1e-7||x>length+1e-7?Infinity:Math.abs(p.dot(n));},t=minimize(score,ta,tb),candidates=[ta,tb,t];for(const t of candidates){const p=shape[path].point(t),relative=p.clone().sub(a),x=relative.dot(u);if(x< -1e-7||x>length+1e-7)continue;const distance=Math.abs(relative.dot(n));if(!best||distance<best.distance){const s=Math.max(0,Math.min(1,x/length)),line={path:0,parameter:s},curve={path,parameter:t};best={first:reverse?curve:line,second:reverse?line:curve,distance};}}}
 if(!best)throw Error('線に垂直な移動では図形同士が接触しません。位置を調整してください');
 }else{let pairs=0;for(let ai=0;ai<as.length;ai++)for(let bi=0;bi<bs.length;bi++)for(let i=1;i<as[ai].length;i++)for(let j=1;j<bs[bi].length;j++){if(++pairs>4000000)throw Error('輪郭が複雑すぎます。接触させる辺を絞ってください');const a=as[ai][i-1],b=as[ai][i],c=bs[bi][j-1],d=bs[bi][j],pair=closestSegments(a.p,b.p,c.p,d.p);if(!best||pair.distance<best.distance)best={first:{path:ai,parameter:a.t+(b.t-a.t)*pair.s},second:{path:bi,parameter:c.t+(d.t-c.t)*pair.t},distance:pair.distance,brackets:[[a.t,b.t],[c.t,d.t]]};}if(!best)throw Error('接触する輪郭がありません');const a=first[best.first.path],b=second[best.second.path];if(!a.linear||!b.linear)for(let i=0;i<10;i++){const s=best.second.parameter;best.first.parameter=minimize(t=>a.point(t).distanceToSquared(b.point(s)),...best.brackets[0]);const t=best.first.parameter;best.second.parameter=minimize(s=>a.point(t).distanceToSquared(b.point(s)),...best.brackets[1]);}}
 const a=first[best.first.path].point(best.first.parameter),b=second[best.second.path].point(best.second.parameter);return {...best,delta:a.sub(b)};
}
