import {depthAt} from './organic-clay-influence.js';
import {spanChange,checkSpan} from './organic-clay-span.js';
import {measureChange,checkMeasure} from './organic-clay-dimension.js';
// A dab lives in model space. Multi-view dragging and feature replay share
// this implementation. Do not save a camera, screen coordinates or mesh ids.
const styles={pull:'grab',press:'deflate',puff:'inflate',smooth:'smooth',sharpen:'smooth',measure:'smooth',span:'smooth',move:'grab',turn:'smooth',resize:'smooth'};
export function checkClay(s){
 if(!s.clay||styles[s.clay.action]!==s.brush||typeof s.clay.keep!=='boolean'||s.path.length!==(s.clay.action==='span'?2:1)||s.flow!=null)
  throw Error('輪郭の操作を選び直してください。');
 const q=s.clay;
 if(q.action==='measure')checkMeasure(s);
 if(q.action==='span')checkSpan(s);
 if(q.action==='turn'&&(!Array.isArray(q.normal)||q.normal.length!==3||!q.normal.every(Number.isFinite)||Math.abs(Math.hypot(...q.normal)-1)>1e-5||!Number.isFinite(q.angle)||Math.abs(q.angle)>Math.PI/2+1e-6))
  throw Error('回転つまみの軸と角度を確認してください。');
 if(q.action==='resize'&&(!Number.isFinite(q.ratio)||q.ratio<.3||q.ratio>1.7))throw Error('拡縮は30〜170%で指定してください。');
}
export function clayBrush(action){return styles[action];}

export function skinVolume({vertices:v,triangles:t}){
 let sum=0;
 // Translate to a nearby origin to avoid cancellation on offset designs.
 const [x,y,z]=v;
 for(let i=0;i<t.length;i+=3){
  const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;
  const bx=v[b]-x,by=v[b+1]-y,bz=v[b+2]-z,cx=v[c]-x,cy=v[c+1]-y,cz=v[c+2]-z;
  sum+=(v[a]-x)*(by*cz-bz*cy)+(v[a+1]-y)*(bz*cx-bx*cz)+(v[a+2]-z)*(bx*cy-by*cx);
 }
 return sum/6;
}
const fall=t=>t>=1?0:t<=0?1:1-t*t*(3-2*t);
const length=(v,i,j)=>Math.hypot(v[i]-v[j],v[i+1]-v[j+1],v[i+2]-v[j+2]);

// Walk over the connected skin. A fold, a nearby ear or a second part
// across a narrow gap must not receive a dab through empty space.
function distances(v,neighbors,point,r){
 const d=new Float64Array(neighbors.length).fill(Infinity),q=[],queued=new Uint8Array(d.length);
 let seed=-1,min=r;
 for(let i=0;i<v.length;i+=3){
  const a=Math.hypot(v[i]-point[0],v[i+1]-point[1],v[i+2]-point[2]);
  if(a<min){min=a;seed=i/3;}
 }
 if(seed<0)return d;
 for(const id of [seed,...neighbors[seed]]){
  const j=id*3;
  d[id]=Math.hypot(v[j]-point[0],v[j+1]-point[1],v[j+2]-point[2]);
  q.push(id);queued[id]=1;
 }
 for(let j=0;j<q.length;j++){
  const a=q[j];queued[a]=0;
  for(const b of neighbors[a]){
   const dist=d[a]+length(v,3*a,3*b);
   if(dist>=r*1.85||dist>=d[b]-1e-8)continue;
   d[b]=dist;
   if(!queued[b]){queued[b]=1;q.push(b);}
  }
 }
 return d;
}

// Compensate in an annulus around the gesture. Signed volume is a cubic
// along this displacement field. Re-solve after each safety backoff rather
// than interpolating a full-size correction (which leaks volume).
function preserve(mesh,raw,direction,r,floor){
 const {vertices:v,triangles:t}=mesh,target=skinVolume(mesh);
 const tolerance=Math.max(1e-9,Math.abs(target)*1e-9);
 return scale=>{
  const a=[...v];
  function residual(h){
   for(let i=0;i<v.length;i++){
    a[i]=v[i]+(raw[i]-v[i])*scale+direction[i]*h;
    if(i%3===2&&floor!=null)a[i]=Math.max(Math.min(floor,v[i]),a[i]);
   }
   return skinVolume({vertices:a,triangles:t})-target;
  }
  let h=0,f=residual(0);
  for(let n=0;n<7;n++){
   if(Math.abs(f)<=tolerance)return a;
   const eps=r*.00001,derivative=(residual(h+eps)-f)/eps;
   if(Math.abs(derivative)<1e-12)return null;
   h-=f/derivative;
   if(!(Math.abs(h)<r*.28))return null;
   f=residual(h);
  }
  return Math.abs(f)<=tolerance?a:null;
 };
}

function transform(stroke,v,i){
 const o=stroke.path[0],q=stroke.clay;
 if(q.action==='move')return stroke.delta;
 const x=v[i]-o[0],y=v[i+1]-o[1],z=v[i+2]-o[2];
 if(q.action==='resize')return [x*(q.ratio-1),y*(q.ratio-1),z*(q.ratio-1)];
 const [a,b,c]=q.normal,t=Math.cos(q.angle)-1,s=Math.sin(q.angle),dot=x*a+y*b+z*c;
 return [(x-a*dot)*t+(b*z-c*y)*s,(y-b*dot)*t+(c*x-a*z)*s,(z-c*dot)*t+(a*y-b*x)*s];
}
export function clayChange(mesh,copies,guards,guardWeight,floor,{normals,neighbors}){
 const {vertices:v,triangles}=mesh,stroke=copies[0],{radius:r,strength,clay:{action,keep}}=stroke;
 if(action==='span')return spanChange(mesh,stroke,guards,guardWeight,floor,{neighbors});
 if(action==='measure')return measureChange(mesh,stroke,guards,guardWeight,floor);
 const handle=['move','turn','resize'].includes(action);
 const handleWeight=u=>fall((u-.32)/.68);
 const sources=copies.map(c=>distances(v,neighbors,c.path[0],r));
 const raw=[...v],direction=new Float64Array(v.length);
 let moved=0;
 for(let a=0;a<neighbors.length;a++){
  const i=3*a,d0=sources[0][a]/r,d1=(sources[1]?.[a]??Infinity)/r,dist=Math.min(d0,d1);
  if(dist>=(keep?1.85:1)||floor!=null&&v[i+2]<=floor+1e-5)continue;
  const z0=depthAt(stroke,v,i),z1=copies[1]?depthAt(copies[1],v,i):0;
  const free=1-guardWeight(guards,v[i],v[i+1],v[i+2]);
  if(free<1e-7)continue;
  if(keep){
   const band=fall(Math.abs(dist-1.03)/.82)*free*(dist===d0&&dist===d1?Math.max(z0,z1):dist===d0?z0:z1);
   for(let j=i;j<i+3;j++)direction[j]=normals[j]*band;
  }
  if(dist>=1)continue;
  const w=Math.max(fall(d0)*z0,fall(d1)*z1)*strength*free;
  if(handle){
   const left=handleWeight(d0)*z0,right=handleWeight(d1)*z1;
   const x=transform(stroke,v,i),y=right?transform(copies[1],v,i):[0,0,0];
   const mix=Math.max(left,right)*strength*free/(left+right||1);
   for(let k=0;k<3;k++)raw[i+k]+=(left*x[k]+right*y[k])*mix;
  }else if(action==='pull'){
   const left=fall(d0)*z0,right=fall(d1)*z1;
   for(let k=0;k<3;k++)raw[i+k]+=w*(copies[0].delta[k]*left+(copies[1]?.delta[k]||0)*right)/(left+right||1);
  }else{
   let delta=(action==='press'?-1:1)*r*.32;
   if(action==='smooth'||action==='sharpen'){
    // Project an inverse-edge weighted Laplacian onto the normal. Tangent
    // motion would smear a sharp rim and bunch up irregular triangles.
    let sum=0,weights=0,shortest=r;
    for(const b of neighbors[a]){
     const j=b*3,edge=Math.max(1e-7,length(v,i,j));
     for(let c=0;c<3;c++)sum+=(v[j+c]-v[i+c])*normals[i+c]/edge;
     weights+=1/edge;shortest=Math.min(shortest,edge);
    }
    const amount=action==='smooth'?.88:-.55;
    delta=Math.min(shortest*.45,Math.max(-shortest*.45,amount*sum/(weights||1)));
   }
   for(let j=i;j<i+3;j++)raw[j]+=normals[j]*delta*w;
  }
  if(floor!=null)raw[i+2]=Math.max(raw[i+2],floor);
  if(lengthChange(v,raw,i)>1e-10)moved++;
 }
 if(!keep||!moved)return {vertices:raw,triangles,moved};
 const solve=preserve(mesh,raw,direction,r,floor);
 for(let factor=1;factor>=1/64;factor*=.5){
  const vertices=solve(factor);
  if(vertices)return {vertices,triangles,moved,factor,resolve:scale=>solve(scale*factor)};
 }
 return {vertices:v,triangles,moved:0};
}
function lengthChange(a,b,i){return Math.hypot(b[i]-a[i],b[i+1]-a[i+1],b[i+2]-a[i+2]);}
