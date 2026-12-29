import {insideLoop,polygon} from './organic-loop.js';
import {tangent} from './organic-motif.js';

const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>v*v*(3-2*v);
const inRange=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
function distance(loop,x,y){
 let d=Infinity;
 for(let i=0;i<loop.length;i++){
  const a=loop[i],b=loop.at(i-1),u=x-a[0],v=y-a[1],dx=b[0]-a[0],dy=b[1]-a[1];
  const k=clamp((u*dx+v*dy)/(dx*dx+dy*dy||1));
  d=Math.min(d,(u-k*dx)**2+(v-k*dy)**2);
 }
 return Math.sqrt(d);
}
export function checkPatch(p){
 if(!Array.isArray(p.frameRight)||p.frameRight.length!==3||p.frameRight.some(v=>!Number.isFinite(v))||p.path?.length!==1||
    !Array.isArray(p.delta)||p.delta.length!==3||p.delta.some(v=>!inRange(v,-5000,5000))||
    !inRange(p.turn,-360,360)||!inRange(p.scale,.1,5)||!inRange(p.fade,.05,1000)||!inRange(p.depth,.1,3000)||
    typeof p.through!=='boolean')throw Error('囲んだ面の移動量、倍率、回転、境目の幅と深さを確認してください。');
 polygon({kind:'lasso',loop:p.loop});
 tangent(p.path[0].slice(3),p.frameRight);
}
export function patchStroke(t){
 const {point,normal,right,loop}=t.patch;
 const p={brush:'patch',path:[[...point,...normal]],frameRight:right.slice(),loop:loop.map(a=>a.slice()),
  delta:[...t.patchDelta],turn:t.patchTurn,scale:t.patchScale/100,fade:t.patchFade,through:t.patchAll,depth:t.patchDepth,
  mirror:!!t.brushMirror,follow:t.follow!==false,strength:1,radius:Math.max(...loop.map(a=>Math.hypot(...a)),.2)};
 checkPatch(p);return p;
}
export function patchWire(p){
 const [origin]=p.path,{u,v}=tangent(origin.slice(3),p.frameRight);
 return [...p.loop,p.loop[0]].map(([x,y])=>u.clone().multiplyScalar(x).addScaledVector(v,y).toArray().map((a,i)=>a+origin[i]));
}
export function changePatch(mesh,p,guards,guardWeight,floor,data){
 const origin=p.path[0],{u,v,n}=tangent(origin.slice(3),p.frameRight);
 const co=Math.cos(p.turn*Math.PI/180)*p.scale,si=Math.sin(p.turn*Math.PI/180)*p.scale;
 const src=mesh.vertices,vertices=[...src],{normals}=data;
 let moved=0;
 for(let i=0;i<src.length;i+=3){
  if(floor!=null&&src[i+2]<=floor+1e-6)continue;
  const a=src[i]-origin[0],b=src[i+1]-origin[1],c=src[i+2]-origin[2];
  const dot=q=>a*q.x+b*q.y+c*q.z;
  const z=dot(n),x=dot(u),y=dot(v);
  if(!p.through&&(z< -p.depth||normals[i]*n.x+normals[i+1]*n.y+normals[i+2]*n.z<-.05))continue;
  if(!insideLoop(p.loop,x,y))continue;
  const d=distance(p.loop,x,y);
  const w=ease(clamp(d/p.fade))*p.strength*(1-guardWeight(guards,src[i],src[i+1],src[i+2]))*
    (p.through?1:ease(clamp((z+p.depth)/Math.min(p.depth,p.fade))));
  if(w<1e-8)continue;
  const dx=(co-1)*x-si*y,dy=si*x+(co-1)*y;
  for(let k=0;k<3;k++)vertices[i+k]+=w*(dx*u.getComponent(k)+dy*v.getComponent(k)+p.delta[k]);
  if(floor!=null)vertices[i+2]=Math.max(floor,vertices[i+2]);
  if(guards.length&&guardWeight(guards,vertices[i],vertices[i+1],vertices[i+2])===1){
   for(let k=0;k<3;k++)vertices[i+k]=src[i+k];
  }
  if([0,1,2].some(k=>Math.abs(vertices[i+k]-src[i+k])>1e-8))moved++;
 }
 return {vertices,triangles:mesh.triangles,moved};
}
