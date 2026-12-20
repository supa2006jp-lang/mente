import * as THREE from 'three';
import {countersinkDepth} from './countersink.js';
import {basisFor,frameMatrix} from './frames.js';

export const buildAxes={Z:[0,0,1],'-Z':[0,0,-1],X:[1,0,0],'-X':[-1,0,0],Y:[0,1,0],'-Y':[0,-1,0]};
export const shapedHole=f=>!!(f.holeSlot||f.holePrint||f.holeChamfer||f.holeNut);
export function validateHoleProfile(f){
 if(!shapedHole(f)&&!f.holeInsert&&!f.holeAllowance&&f.holeFloor===undefined)return;
 if(f.holeFloor!==undefined&&(!Number.isFinite(f.holeFloor)||f.holeFloor<.1||f.holeFloor>10000||f.throughAll||f.holeInsert))
  throw Error('底厚は止まり穴で0.1 mm以上にしてください');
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
 if(f.countersink&&(f.holeSlot||f.holePrint))throw Error('長穴・サポート軽減には丸穴か平底の座ぐりを選んでください');
 if(f.holeNut){
  const {across,depth,angle}=f.holeNut;
  if(f.holeSlot||f.holePrint||f.counterbore||f.countersink||f.holeChamfer||f.holeInsert||
   ![across,depth,angle].every(Number.isFinite)||across<=f.diameter+.01||across>10000||depth<.1||depth>=Math.abs(f.depth)-.01||Math.abs(angle)>360)
   throw Error('六角ナットの二面幅と深さ・向きを確認してください');
 }
 if(f.holeChamfer){
  const {entry,exit,at}=f.holeChamfer;
  if(![entry,exit].every(c=>Number.isFinite(c)&&c>=0&&c<=1000&&(!c||c>=.01))||!entry&&!exit)throw Error('面取り幅を0.01 mm以上にしてください');
  if(f.holePrint?.type==='tear')throw Error('涙滴形では面取りをオフにしてください');
  if(f.countersink&&entry)throw Error('皿ねじ穴の入口はすでに斜めです。出口だけを選んでください');
  if(exit&&(!f.throughAll||!Number.isFinite(at)||at<=0||at>Math.abs(f.depth)+.001))throw Error('出口の面取りは平らな裏面がある貫通穴に使用してください');
  const h=f.counterbore?f.counterboreDepth+(f.holePrint?.type==='bridge'?2*f.holePrint.layer:0):f.countersink?countersinkDepth(f):entry;
  if(f.counterbore&&entry>=f.counterboreDepth-.001||h+exit>=(exit?at:Math.abs(f.depth))-.001)throw Error('面取り幅を小さくして直線部分を残してください');
 }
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
 const section=(radius,a,b,endR)=>{
  const taper=endR===undefined?{}:{endR};
  if(f.holeSlot)add('slot',radius,a,b,{half:f.holeSlot.travel/2,...taper});
  else if(f.holePrint?.type==='tear')add('tear',radius,a,b);
  else add('circle',radius,a,b,taper);
 };
 const {entry=0,exit=0,at}=f.holeChamfer||{};
 let start=entry;
 if(f.holeNut){start=f.holeNut.depth;add('hex',f.holeNut.across/2,0,start);}
 if(entry){const base=f.counterbore?R:r;section(base+entry,0,entry,base);}
 if(f.countersink){start=countersinkDepth(f);section(f.countersinkDiameter/2,0,start,r);}
 if(f.counterbore){section(R,entry,h);start=h;}
 if(f.holePrint?.type==='bridge'){
  // Avoid coincident faces between adjacent tools. Keep both windows
  // strictly inside the preceding outline, including at the square corners.
  const t=f.holePrint.layer,step=Math.min(.03,(R/Math.SQRT2-r)/4);
  add('window',R-step,h,h+t,{w:r+2*step});
  add('square',r+step,h+t,h+2*t);
  start=h+2*t;
 }
 if(exit){
  section(r,start,at-exit);
  // Extend the cutter slightly beyond the exit, keeping the 45° taper.
  const over=Math.min(.01,Math.max(0,depth-at));
  section(r,at-exit,at+over,r+exit+over);
 }else section(r,start,depth);
 return parts;
}
export function holeProfileRotation(f){
 if(f.holeNut)return f.holeNut.angle*Math.PI/180;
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
 case 'hex':return r/Math.max(ay,(Math.sqrt(3)*x+ay)/2);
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
 const rings=[];
 for(const p of parts){
  for(const [z,r] of [[p.start,p.r],[p.end,p.endR??p.r]]){
   const edge={...p,r};
   const ring=sweep.map(a=>{
    const d=radial(edge,a);return [d*Math.cos(a),d*Math.sin(a),sign*z];
   });
   const prev=rings.at(-1);
   if(!prev||!ring.every((v,i)=>v.every((x,j)=>Math.abs(x-prev[i][j])<1e-9)))rings.push(ring);
  }
 }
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
