import {Vector3} from 'three';
import {polygon,insideLoop} from './organic-loop.js';
import {tangent} from './organic-motif.js';
import {relief,patterns} from './organic-relief.js';
import {group,block,button,select,textField,note,toggle} from './organic-fields.js';

export function flowSettings(){
 return {flowKind:'fur',flowSpacing:3,flowHeight:.55,flowFade:1.4,flowDepth:12,flowInvert:false,flowLines:[],flowArea:null};
}
export function flowPanel(t){
 const count=t.flowLines.length,area=t.flowArea;
 return block('模様を自動で埋める',select('flowKind','模様',t.flowKind,[['fur','毛並み'],['feather','羽'],['scales','うろこ']])+
  group(button('flowOutline',t.brush==='flowOutline'?'囲むのを中止':area?'範囲を囲み直す':'① 範囲を囲む',t.brush==='flowOutline')+
   button('flowGuide','② 流れを描く　'+count+' 本',t.brush==='flowGuide',!area?'disabled':''))+
  note(area?'橙の枠内を、根元から先へ同じ向きに数本なぞります。緑の線が模様の流れです。':'模様を付けたい面を手前に向けて、ひと筆で囲みます。')+
  (count?group(button('flowUndo','最後の線を消す')+button('flowClear','範囲を解除')):area?group(button('flowClear','範囲を解除')):'')+
  group(textField('flowSpacing','間隔（mm）',t.flowSpacing)+textField('flowHeight','高さ（mm）',t.flowHeight))+
  group(textField('flowFade','端のぼかし（mm）',t.flowFade)+textField('flowDepth','届く深さ（mm）',t.flowDepth))+
  toggle('brushMirror','左右同時に加工',t.brushMirror)+toggle('flowInvert','彫り込む',t.flowInvert)+
  group(button('fillFlow','③ 囲んだ部分に模様を付ける',false,!count?'disabled':''))+
  note('1回につき1レイヤーです。目や鼻を残すには先に「表面」で保護を塗ります。'));
}
export function addFlowGuide(t,path){
 if(!t.flowArea||path.length<2)throw Error('囲んだ面に流れを線で描いてください。');
 if(t.flowLines.length>=8)throw Error('流れは8本までです。');
 const {point,right,normal,loop}=t.flowArea,{u,v}=tangent(normal,right),line=[];
 for(const p of path){
  const vec=new Vector3(...p).sub(new Vector3(...point)),x=vec.dot(u),y=vec.dot(v);
  if(!insideLoop(loop,x,y)||line.length&&Math.hypot(x-line.at(-1)[0],y-line.at(-1)[1])<.15)continue;
  line.push([x,y]);
 }
 if(line.length<2)throw Error('枠の内側で少し長くなぞってください。');
 t.flowLines.push(line.length>48?Array.from({length:48},(_,i)=>line[Math.round(i*(line.length-1)/47)]):line);
}
export function flowStroke(t){
 const {point,normal,right,loop}=t.flowArea;
 const p={brush:t.flowKind,flow:structuredClone(t.flowLines),strength:1,detail:true,fade:t.flowFade,
  spacing:t.flowSpacing,depth:t.flowHeight,reach:t.flowDepth,invert:!!t.flowInvert,path:[[...point,...normal]],
  frameRight:right.slice(),loop:structuredClone(loop),radius:Math.max(.2, ...loop.map(a=>Math.hypot(...a))),
  mirror:!!t.brushMirror,follow:t.follow!==false};
 checkFlow(p);return p;
}
export function checkFlow(p){
 const point=a=>Array.isArray(a)&&a.length===2&&a.every(n=>Number.isFinite(n)&&Math.abs(n)<5000);
 if(!patterns.includes(p.brush)||p.path?.length!==1||!Array.isArray(p.flow)||!p.flow.length||p.flow.length>8||
   p.flow.some(l=>!Array.isArray(l)||l.length<2||l.length>48||!l.every(point))||
   !Array.isArray(p.frameRight)||p.frameRight.length!==3||p.frameRight.some(n=>!Number.isFinite(n))||
   !(p.fade>=.05&&p.fade<=500&&p.reach>=.1&&p.reach<=2000))throw Error('流れの線、端のぼかし、深さを確認してください。');
 polygon({kind:'lasso',loop:p.loop});
 tangent(p.path[0].slice(3),p.frameRight);
}
function paths(lines){
 return lines.map(l=>{
  let dist=0;
  return l.slice(1).map(([x,y],i)=>{
   const [a,b]=l[i],len=Math.hypot(x-a,y-b)||.0001;
   const out={a,b,u:(x-a)/len,v:(y-b)/len,len,dist};
   dist+=len;return out;
  });
 });
}
function sample(line,x,y){
 let best=Infinity,r;
 for(const seg of line){
  const {u,v,a,b,len,dist}=seg,t=u*(x-a)+v*(y-b),d=u*(y-b)-v*(x-a);
  const err=d*d+(t-Math.max(0,Math.min(len,t)))**2;
  if(err<best){best=err;r={x:t+dist,y:d,d2:err};}
 }
 return r;
}
export function flowMap(p){
 const [o]=p.path,{u,v,n}=tangent(o.slice(3),p.frameRight),guides=paths(p.flow),base=guides[0];
 // Keep phase across guides instead of stamping the pattern over itself.
 for(const line of guides)line.origin=sample(base,line[0].a,line[0].b);
 const edge=paths([[...p.loop,p.loop[0]]])[0];
 function coords(a,b,c){
  const dot=r=>(a-o[0])*r.x+(b-o[1])*r.y+(c-o[2])*r.z;
  const x=dot(u),y=dot(v),z=dot(n);
  if(z< -p.reach||!insideLoop(p.loop,x,y))return;
  return [x,y];
 }
 function depth(x,y){
  const step=p.spacing;
  let s=0,t=0,sum=0;
  for(const line of guides){
   const hit=sample(line,x,y),weight=1/(hit.d2+step*step*.4);
   s+=(hit.x+line.origin.x)*weight;t+=(hit.y+line.origin.y)*weight;sum+=weight;
  }
  s/=sum;t/=sum;
  if(p.brush==='feather')t-=Math.round(t/(step*2.2))*step*2.2;
  const a=Math.min(1,Math.sqrt(sample(edge,x,y).d2)/p.fade);
  const bump=relief(p.brush,s,t,0,p.brush==='feather'?step*1.22:p.radius*4,step);
  return a*a*(3-2*a)*bump*p.depth*p.strength*(p.invert?-1:1);
 }
 return {coords,depth,n};
}
export function flowChange(mesh,p,guards,guardWeight,floor,{normals}){
 const {coords,depth,n}=flowMap(p),src=mesh.vertices,vertices=[...src];
 let moved=0;
 for(let i=0;i<src.length;i+=3){
  if(floor!=null&&src[i+2]<=floor+1e-6)continue;
  const xy=coords(src[i],src[i+1],src[i+2]);
  if(!xy)continue;
  const facing=normals[i]*n.x+normals[i+1]*n.y+normals[i+2]*n.z;
  if(facing<=0)continue;
  const h=depth(...xy)*Math.min(1,facing*4)*(1-guardWeight(guards,src[i],src[i+1],src[i+2]));
  if(Math.abs(h)<1e-8)continue;
  for(let j=0;j<3;j++)vertices[i+j]+=h*normals[i+j];
  if(floor!=null)vertices[i+2]=Math.max(vertices[i+2],floor);
  if(guardWeight(guards,vertices[i],vertices[i+1],vertices[i+2])===1)vertices.splice(i,3,...src.slice(i,i+3));
  else moved++;
 }
 return {vertices,triangles:mesh.triangles,moved};
}
