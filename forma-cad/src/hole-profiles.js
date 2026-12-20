import * as THREE from 'three';
import {basisFor,frameMatrix} from './frames.js';

export const buildAxes={Z:[0,0,1],'-Z':[0,0,-1],X:[1,0,0],'-X':[-1,0,0],Y:[0,1,0],'-Y':[0,-1,0]};
export const shapedHole=f=>!!(f.holeSlot||f.holePrint);
export function validateHoleProfile(f){
 if(!shapedHole(f)&&!f.holeInsert&&!f.holeAllowance)return;
 if(!f.hole||f.operation!=='cut'||f.profile!=='circle'||f.mode!=='solid'||f.kind!=='extrusion'||f.region)
  throw Error('穴あけ用の加工形状を確認してください');
 if(f.taperAngle||f.symmetric)throw Error('穴あけは片側・テーパー角度0°にしてください');
 if(!Number.isFinite(f.diameter)||f.diameter<.1||f.diameter>10000||!Number.isFinite(f.depth)||Math.abs(f.depth)<.1)
  throw Error('穴径と深さを0.1 mm以上にしてください');
 if(f.holeAllowance){
  const {shaft,seat}=f.holeAllowance;
  if(![shaft,seat].every(n=>Number.isFinite(n)&&Math.abs(n)<=5))throw Error('印刷補正は直径で±5 mm以内にしてください');
 }
 if(f.holeInsert){
  const {outer,length,fit,extra}=f.holeInsert;
  if(f.holeSlot||f.holePrint||f.counterbore||f.countersink||f.throughAll)throw Error('インサートは単独の止まり穴にしてください');
  if(![outer,length,fit,extra].every(Number.isFinite)||outer<.1||outer>10000||length<.1||length>10000||extra<0||extra>10000||Math.abs(fit)>outer||outer-fit<.1)
   throw Error('インサートの外径・長さ・下穴径・底の余裕を確認してください');
 }
 if(!shapedHole(f))return;
 if(f.countersink)throw Error('長穴・サポート軽減には丸穴か平底の座ぐりを選んでください');
 if(f.holeSlot){
  const {travel,angle}=f.holeSlot;
  if(!Number.isFinite(travel)||travel<.1||travel+f.diameter>10000||!Number.isFinite(angle)||Math.abs(angle)>360)
   throw Error('長穴の中心間距離は0.1 mm以上、角度は±360°以内にしてください');
  if(f.holePrint)throw Error('長穴とサポート軽減は別々に使用してください');
 }
 if(f.holePrint){
  const {type,up,layer}=f.holePrint;
  if(!Object.hasOwn(buildAxes,up))throw Error('印刷時の上方向を選んでください');
  const dot=basisFor(f).n.dot(new THREE.Vector3(...buildAxes[up]));
  if(type==='tear'){
   if(Math.abs(dot)>.0001)throw Error('涙滴形は横穴専用です。穴の軸と直角になる印刷時の上方向を選んでください');
  }else if(type==='bridge'){
   if(dot*Math.sign(f.depth)<.999999)throw Error('座ぐりの入口を下にして印刷します。穴の奥が上になる方向を選んでください');
   if(!f.counterbore)throw Error('橋渡しには「キャップボルト穴」か「座ぐりを付ける」が必要です');
   if(!Number.isFinite(layer)||layer<.05||layer>1)throw Error('積層高さは0.05〜1 mmで指定してください');
   if(f.counterboreDepth+2*layer>=Math.abs(f.depth)-.001)throw Error('座ぐりの奥に橋渡し用の2層を残してください');
   if(f.counterboreDiameter<=f.diameter*Math.SQRT2+.01)throw Error('橋渡しには座ぐり径を穴径の約1.42倍以上に広げてください');
  }else throw Error('サポート軽減の形状を選び直してください');
 }
}

// Axial sections in mm from the clicked face. The narrow window makes the
// first bridge, the square above it bridges across that window at 90 degrees.
// Both leave the nominal head recess and shank depth unchanged.
export function holeSections(f){
 const r=f.diameter/2,R=f.counterboreDiameter/2,h=f.counterboreDepth,depth=Math.abs(f.depth);
 const parts=[],add=(shape,radius,start,end,extra={})=>parts.push({shape,r:radius,start,end,...extra});
 const section=(radius,a,b)=>{
  if(f.holeSlot)add('slot',radius,a,b,{half:f.holeSlot.travel/2});
  else if(f.holePrint?.type==='tear')add('tear',radius,a,b);
  else add('circle',radius,a,b);
 };
 let start=0;
 if(f.counterbore){section(R,0,h);start=h;}
 if(f.holePrint?.type==='bridge'){
  // Avoid coincident faces between adjacent tools. Keep both windows
  // strictly inside the preceding outline, including at the square corners.
  const t=f.holePrint.layer,step=Math.min(.03,(R/Math.SQRT2-r)/4);
  add('window',R-step,h,h+t,{w:r+2*step});
  add('square',r+step,h+t,h+2*t);
  start=h+2*t;
 }
 section(r,start,depth);
 return parts;
}
export function holeProfileRotation(f){
 if(f.holeSlot)return f.holeSlot.angle*Math.PI/180;
 if(f.holePrint?.type!=='tear')return 0;
 const top=new THREE.Vector3(...buildAxes[f.holePrint.up]),{u,v}=basisFor(f);
 return Math.atan2(-top.dot(u),top.dot(v));
}

function radial(section,a){
 const {r,half,w,shape}=section,x=Math.abs(Math.cos(a)),y=Math.sin(a),ay=Math.abs(y);
 switch(shape){
 case 'slot':return r*x<=half*ay?r/ay:half*x+Math.sqrt(Math.max(0,r*r-half*half*ay*ay));
 case 'tear':return y>x?Math.SQRT2*r/(x+y):r;
 case 'window':return Math.min(r,w/ay);
 case 'square':return r/Math.max(x,ay);
 default:return r;
 }
}
function angles(sections){
 const tau=Math.PI*2,all=Array.from({length:96},(_,i)=>tau*i/96);
 for(const {shape,r,half,w} of sections){
  if(shape==='slot'){
   // Sample the semicircular ends at fixed angular intervals even on long slots.
   for(let i=-24;i<=24;i++){
    const a=i*Math.PI/48,t=Math.atan2(r*Math.sin(a),half+r*Math.cos(a));
    all.push((t+tau)%tau,Math.PI-t);
   }
  }
  if(shape==='window'){
   const a=Math.asin(w/r);
   all.push(a,Math.PI-a,Math.PI+a,tau-a);
  }
 }
 return all.sort((a,b)=>a-b).filter((a,i,arr)=>(!i||a-arr[i-1]>1e-9)&&a<tau-1e-9);
}

export function sectionOutline(section,rotation=0){
 return angles([section]).map(a=>{
  const d=radial(section,a);
  return [d*Math.cos(a+rotation),d*Math.sin(a+rotation)];
 });
}

// Use common rays on every ring so even the coincident arcs of a bridge
// have one shared edge. Omit triangles where the two rings are identical.
export function shapedHoleGeometry(f){
 const parts=holeSections(f),sweep=angles(parts),sign=Math.sign(f.depth),vertices=[];
 const rings=parts.flatMap(p=>[p.start,p.end].map(z=>sweep.map(a=>{
  const d=radial(p,a);return [d*Math.cos(a),d*Math.sin(a),sign*z];
 })));
 if(sign<0)rings.reverse();
 const entry=rings[0],end=rings.at(-1);
 const same=(a,b)=>Math.abs(a[0]-b[0])<1e-9&&Math.abs(a[1]-b[1])<1e-9&&a[2]===b[2];
 for(let i=0;i<sweep.length;i++){
  const j=(i+1)%sweep.length;
  vertices.push(0,0,entry[i][2],...entry[j],...entry[i],0,0,end[i][2],...end[i],...end[j]);
  for(let k=1;k<rings.length;k++){
   const a=rings[k-1],b=rings[k];
   if(!same(a[j],b[j]))vertices.push(...a[i],...a[j],...b[j]);
   if(!same(a[i],b[i]))vertices.push(...a[i],...b[j],...b[i]);
  }
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(new Float64Array(vertices),3));
 g.computeVertexNormals();
 return g.rotateZ(holeProfileRotation(f)).applyMatrix4(frameMatrix(f)).translate(f.x,f.y,f.z);
}
