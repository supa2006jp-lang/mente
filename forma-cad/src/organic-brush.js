import {checkForm} from './organic-clay-forms.js';
import {checkDepth,depthWeight} from './organic-clay-influence.js';
import {clayChange,checkClay} from './organic-clay.js';
import {traceChange} from './organic-contour-line.js';
import {checkFlow,flowChange} from './organic-flow.js';
import {checkPatch,changePatch} from './organic-patch.js';
import {checkLayer,surfaceCopies} from './organic-follow.js';
import {patterns,relief,regionalChange} from './organic-relief.js';
// One gesture is one reversible feature entry. Samples store world positions
// and hit normals, never transient triangle indices or camera coordinates.
export const brushNames={reinforce:'薄い所を補強',clayAdd:'粘土を足す',clayRemove:'粘土をくり抜く',clayTube:'線で付け足す',clayPuff:'輪郭を膨らませる',form:'粘土の加工',restore:'部分を戻す',bend:'曲げる',trace:'輪郭を描き直す',grab:'伸ばす',inflate:'膨らませる',deflate:'へこませる',smooth:'滑らかにする',
 pinch:'つまむ',crease:'折り目',plane:'平らに削る',carve:'鋭く彫る',
 ridge:'盛り線',groove:'溝',refine:'部分を細かく',cut:'楕円で削る',guard:'保護',bridge:'両端をつなぐ',fur:'毛並み',feather:'羽',scales:'うろこ',scale:'部分サイズ',rebuild:'面を作り直す',mask:'保護を塗る',patch:'囲んで変形',region:'色別ボディ'};
export const detailBrushes=['pinch','crease','plane','carve'];
const limit=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
const row=(p,n)=>Array.isArray(p)&&p.length===n&&p.every(v=>limit(v,-50000,50000));
const clamp=x=>Math.max(0,Math.min(1,x));
const fade=x=>x*x*(3-2*x);

export function readGuards(entries=[]){
 if(!Array.isArray(entries)||entries.length>32)throw Error('保護範囲は32か所までです。');
 return entries.map(g=>{
  if(!['ball','bore','flat'].includes(g?.kind)||!row(g.center,3)||!limit(g.radius,.1,5000)||!row(g.normal,3))
   throw Error('保護の種類・中心・半径・向きを確認してください。');
  const l=Math.hypot(...g.normal);
  if(l<.001)throw Error('保護する面の法線を確認してください。');
  return {...g,normal:g.normal.map(n=>n/l)};
 });
}
// Sphere for a joint, through cylinder for a bore, slab for a machined face.
export function guardWeight(guards,x,y,z){
 let w=0;
 for(const guard of guards){
  if(guard.kind==='paint'){w=Math.max(w,guard.weight(x,y,z));if(w===1)return 1;continue;}
  const {center:c,normal:n,radius,kind}=guard;
  const u=x-c[0],v=y-c[1],t=z-c[2],h=u*n[0]+v*n[1]+t*n[2],r2=u*u+v*v+t*t;
  const d=kind==='flat'?Math.abs(h):Math.sqrt(Math.max(0,r2-(kind==='bore'?h*h:0)));
  if(d<=radius)return 1;
  w=Math.max(w,fade(clamp(1-(d-radius)/Math.max(.5,Math.min(3,radius*.25)))));
 }
 return w;
}
export function readGestures(strokes=[]){
 if(!Array.isArray(strokes)||strokes.length>96)throw Error('表面操作は96回までです。いったん作成してから続けてください。');
 let total=0;
 for(const s of strokes){
  checkLayer(s);
  if(s.brush==='form'){
   checkForm(s);
   if((total+=s.path.length)>6144)throw Error('線が多すぎます。いったん作成してから続けてください。');
   continue;
  }
  if(!s||!['restore','bend','grab','inflate','deflate','smooth','ridge','groove','reinforce','refine','scale','rebuild','patch','trace',...detailBrushes,...patterns].includes(s.brush)||
     !limit(s.radius,.2,1000)||!limit(s.strength,.01,1)||!Array.isArray(s.path)||!s.path.length||s.path.length>192||
     s.path.some(p=>!row(p,6)||!limit(Math.hypot(p[3],p[4],p[5]),.85,1.15)))
   throw Error('表面操作の範囲・強さ・軌跡を確認してください。');
  if(s.brush==='reinforce'&&(!limit(s.wallTarget,.1,30)||s.path.length!==1))throw Error('補強したい厚みは0.1〜30 mmで指定してください。');
  checkDepth(s);
  if(s.fold!=null&&(s.brush!=='crease'||s.clay||s.flow||s.path.length<2||!['crease','wrinkle','ridge'].includes(s.fold)))
   throw Error('折り目・しわの線を確認してください。');
  if(s.clay!=null)checkClay(s);
  if(s.brush==='trace'&&(!Array.isArray(s.offsets)||s.offsets.length!==s.path.length||s.offsets.some(x=>!limit(x,-.56,.56))))throw Error('輪郭線を描き直してください。');
  if(s.dragInks!=null&&(!Array.isArray(s.dragInks)||s.dragInks.length>12||s.dragInks.some(n=>!Number.isSafeInteger(n)||n<1)))throw Error('表面に追従させる色を選び直してください。');
  if((total+=s.path.length)>6144)throw Error('表面の線が多いため、一度作成してから続きを描いてください。');
  if(s.flow!=null)checkFlow(s);
  if(s.brush==='patch')checkPatch(s);
  if((s.brush==='grab'||s.brush==='bend')&&(!row(s.delta,3)||Math.hypot(...s.delta)>s.radius*2.001))throw Error('伸ばす長さは半径の2倍以内で指定してください。');
  if(patterns.includes(s.brush)&&(!limit(s.spacing,.25,100)||!limit(s.depth,.01,50)||s.invert!=null&&typeof s.invert!=='boolean'))
   throw Error('模様の間隔は0.25〜100 mm、高さは0.01〜50 mmにしてください。');
  if(s.brush==='scale'&&(!row(s.pivot,3)||!limit(s.scale,.3,1.7)||!['X','Y','Z','all'].includes(s.axis??'all')))
   throw Error('部分サイズの中心・方向と倍率（30〜170%）を確認してください。');
  if((s.brush==='refine'||s.brush==='rebuild')&&!limit(s.edge,.08,100))throw Error('細分化する辺の長さは0.08〜100 mmです。');
  if(s.adaptive!=null&&(typeof s.adaptive!=='boolean'||!['grab','bend'].includes(s.brush)))throw Error('伸ばした面の自動補正を確認してください。');
  if(s.detail!=null&&typeof s.detail!=='boolean')throw Error('表面の細分化を確認してください。');
 }
 return strokes;
}

export function surfaceData(mesh){
 const {vertices:v,triangles:t}=mesh,normals=new Float64Array(v.length),neighbors=Array.from({length:v.length/3},()=>new Set());
 for(let i=0;i<t.length;i+=3){
  const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;
  const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],u=v[c]-v[a],w=v[c+1]-v[a+1],h=v[c+2]-v[a+2];
  const nx=y*h-z*w,ny=z*u-x*h,nz=x*w-y*u;
  for(let k=0;k<3;k++){
   const j=t[i+k],r=j*3;
   normals[r]+=nx;normals[r+1]+=ny;normals[r+2]+=nz;
   neighbors[j].add(t[i+(k+1)%3]).add(t[i+(k+2)%3]);
  }
 }
 for(let i=0;i<v.length;i+=3){
  const m=Math.hypot(normals[i],normals[i+1],normals[i+2])||1;
  normals[i]/=m;normals[i+1]/=m;normals[i+2]/=m;
 }
 return {normals,neighbors};
}

// Use distance to a continuous polyline rather than summing dabs. The line
// has the same depth whether it was drawn with 10 or 150 pointer events.
export function paintSurface(mesh,stroke,guards=[],data=surfaceData(mesh),floor=null){
 if(stroke.brush==='trace')return traceChange(mesh,stroke,guards,guardWeight,floor);
 if(stroke.flow)return flowChange(mesh,stroke,guards,guardWeight,floor,data);
 if(stroke.brush==='patch')return changePatch(mesh,stroke,guards,guardWeight,floor,data);
 if(stroke.brush==='scale')return regionalChange(mesh,stroke,guards,guardWeight,floor);
 const {vertices:v}=mesh,{normals:n,neighbors}=data;
 const {path,radius:r,brush,strength}=stroke,grab=brush==='grab',line=brush==='ridge'||brush==='groove';
 // Rotate about a hinge just behind the touched skin. Work in the
 // normal/drag plane, so reflection, rotated views and custom axes agree.
 let bend;
 if(brush==='bend'){
  const n=path[0].slice(3),dot=n.reduce((a,b,k)=>a+b*stroke.delta[k],0);
  const tangent=stroke.delta.map((v,k)=>v-dot*n[k]),len=Math.hypot(...tangent);
  const u=tangent.map(x=>x/(len||1)),pivot=n.map((x,k)=>path[0][k]-.72*r*x);
  bend={n,u,pivot,angle:Math.min(Math.PI*.52,len/(.72*r))};
 }
 const weights=new Float64Array(v.length/3),seeds=new Set();
 const close=detailBrushes.includes(brush)?new Float64Array(v.length):null;
 const pattern=patterns.includes(brush),samples=pattern?new Map():null;
 let length=0;
 for(let j=0;j<path.length;j++){
  const a=path[j],b=path[j+1]||a;
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=dx*dx+dy*dy+dz*dz;
  const seg=Math.sqrt(len);
  const start=length;
  if(seg<=r*2)length+=seg;
  // Never tunnel between opposite sides when a stroke crosses a gap.
  const scale=len>1e-10&&len<=r*r*4?1/len:0;
  let near=-1,best=r*r;
  for(let i=0;i<v.length;i+=3){
   const x=v[i]-a[0],y=v[i+1]-a[1],z=v[i+2]-a[2];
   const k=clamp((dx*x+dy*y+dz*z)*scale);
   const d2=(x-dx*k)**2+(y-dy*k)**2+(z-dz*k)**2;
   if(d2>=r*r)continue;
   const facing=n[i]*(a[3]+(b[3]-a[3])*k)+n[i+1]*(a[4]+(b[4]-a[4])*k)+n[i+2]*(a[5]+(b[5]-a[5])*k);
   if(facing<=-.04)continue;
   const d=x*x+y*y+z*z;
   if(d<best){near=i/3;best=d;}
   const u=1-Math.sqrt(d2)/r;
   const weight=fade(brush==='restore'?Math.min(1,u*1.55):u)*clamp((facing+.04)*4)*depthWeight(stroke,x-dx*k,y-dy*k,z-dz*k);
   if(close&&weight>weights[i/3]){
    close[i]=x-dx*k;close[i+1]=y-dy*k;close[i+2]=z-dz*k;
   }
   weights[i/3]=Math.max(weights[i/3],line?weight*weight:weight);
   if(pattern&&scale&&d2<(samples.get(i/3)?.dist??Infinity)){
    const across=((a[4]*dz-a[5]*dy)*x+(a[5]*dx-a[3]*dz)*y+(a[3]*dy-a[4]*dx)*z)/seg;
    samples.set(i/3,{dist:d2,along:start+k*seg,across});
   }
  }
  if(near>=0)seeds.add(near);
 }
 // Isolate the touched connected patch where two fingers nearly touch.
 const next=[...v];
 let moved=0;
 for(const id of seeds){
  for(const neighbor of neighbors[id])if(weights[neighbor]>0)seeds.add(neighbor);
  const i=id*3;if(floor!=null&&v[i+2]<=floor+1e-6)continue;
  const w=weights[id]*strength*(1-guardWeight(guards,v[i],v[i+1],v[i+2]));
  if(w<=0)continue;
  // The two pinching tools squeeze sideways in the local tangent plane.
  // The chisel has a V profile, while shaving uses one plane through the
  // entire stroke, recessed from first contact, and cannot fill hollows.
  let displacement,along=0,bite=0,press=0;
  if(bend){
   const {u,n,pivot,angle}=bend;
   let a=0,b=0;
   for(let k=0;k<3;k++){a+=(v[i+k]-pivot[k])*n[k];b+=(v[i+k]-pivot[k])*u[k];}
   const c=Math.cos(w*angle)-1,sn=Math.sin(w*angle);
   displacement=n.map((x,k)=>x*(a*c-b*sn)+u[k]*(b*c+a*sn));
  }
  if(close){
   const q=path[0];
   const t=Math.hypot(close[i],close[i+1],close[i+2])/r;
   along=close[i]*n[i]+close[i+1]*n[i+1]+close[i+2]*n[i+2];
   if(stroke.fold){
    // A soft valley with raised shoulders, or its inverse. The squared
    // profile is continuous at the edge and independent of sample count.
    const bell=(center,width)=>Math.exp(-(((t-center)/width)**2));
    if(stroke.fold==='wrinkle')bite=r*(.17*bell(.47,.22)-.18*bell(0,.24));
    else if(stroke.fold==='ridge')bite=r*(.21*bell(0,.38)-.065*bell(.6,.21));
    else{bite=r*(.09*bell(.52,.23)-.22*clamp(1-t/.46));press=.36;}
   }else if(brush==='plane'){
    const z=(v[i]-q[0])*q[3]+(v[i+1]-q[1])*q[4]+(v[i+2]-q[2])*q[5];
    bite=-Math.min(.38*r,Math.max(0,z+.17*r));
   }else if(brush==='carve')bite=-.36*r*Math.max(0,1-t/.56);
   else{
    press=brush==='pinch'?.82:.56;
    bite=brush==='pinch'?.17*r*clamp(1-t):-.21*r*clamp(1-t/.46);
   }
  }
  if(pattern){
   const at=samples.get(id);
   const across=at?.across??(v[i]-path[0][0]);
   displacement=relief(brush,at?.along||0,across,length,r,stroke.spacing)*stroke.depth*(stroke.invert?-1:1);
  }
  for(let k=0;k<3;k++){
   let d;
   if(close){
    d=brush==='plane'?bite*path[0][3+k]:n[i+k]*bite-press*(close[i+k]-along*n[i+k]);
   }else if(pattern)d=n[i+k]*displacement;
   else if(grab)d=stroke.delta[k];
   else if(bend)d=displacement[k]/w;
   else if(brush==='restore')d=(mesh.rest?.[i+k]??v[i+k])-v[i+k];
   else if(brush==='smooth'){
    let avg=0;for(const q of neighbors[id])avg+=v[3*q+k];
    d=(avg/neighbors[id].size-v[i+k])*.72;
   }else d=n[i+k]*r*(line?.24:.28)*(brush==='deflate'||brush==='groove'?-1:1);
   next[i+k]+=d*w;
  }
  if(floor!=null)next[i+2]=Math.max(floor,next[i+2]);
  if(guards.length&&guardWeight(guards,next[i],next[i+1],next[i+2])===1){
   for(let k=0;k<3;k++)next[i+k]=v[i+k];
  }
  if(Math.abs(next[i]-v[i])+Math.abs(next[i+1]-v[i+1])+Math.abs(next[i+2]-v[i+2])>1e-8)moved++;
 }
 return {vertices:next,triangles:mesh.triangles,moved};
}

// Each side is evaluated from the same source. Blend coincident samples
// once (including the normal component of a pull at the mirror plane).
export function paintPair(mesh,stroke,s,guards=[],data=surfaceData(mesh),floor=null){
 if(stroke.clay)return clayChange(mesh,surfaceCopies(s,stroke),guards,guardWeight,floor,data);
 const [a,b]=surfaceCopies(s,stroke).map(copy=>paintSurface(mesh,copy,guards,data,floor));
 if(!b)return a;
 const v=mesh.vertices,vertices=[...v];
 let moved=0;
 for(let j=0;j<v.length;j+=3){
  let ca=0,cb=0;
  for(let k=j;k<j+3;k++){ca+=(a.vertices[k]-v[k])**2;cb+=(b.vertices[k]-v[k])**2;}
  if(ca+cb<1e-18)continue;
  const weight=ca**2/(ca**2+cb**2);
  for(let k=j;k<j+3;k++)vertices[k]=a.vertices[k]*weight+b.vertices[k]*(1-weight);
  moved++;
 }
 return {vertices,triangles:mesh.triangles,moved};
}
