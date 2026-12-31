import {Vector3} from 'three';
import {polygon} from './organic-loop.js';
import {mirrorRow,mirrorVector} from './organic-shapes.js';
import {solidDistance} from './organic-start-shapes.js';

export const formNames={sphere:'球',box:'立方体',cylinder:'円柱',ellipsoid:'楕円体',hemisphere:'半球',capsule:'カプセル',cone:'円すい',roundBox:'角丸立方体',line:'線で付け足す',pillow:'輪郭を膨らませる'};
export const formLabel=f=>['line','pillow'].includes(f.form)?formNames[f.form]:
 formNames[f.form]+(f.subtract?(f.through?'で貫通':'でくり抜き'):'を追加');
const unit=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)&&Math.abs(Math.hypot(...a)-1)<.005;
const length=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
const vector=a=>new Vector3().fromArray(a);
const dot=(a,x,y,z)=>a[0]*x+a[1]*y+a[2]*z;
const bounds=points=>[Math.min,Math.max].map(fun=>[0,1,2].slice(0,points[0].length).map(i=>fun(...points.map(p=>p[i]))));
const pad=(box,d)=>box.map((p,i)=>p.map(x=>x+(i?d:-d)));

// Body coordinates, millimetres. The stroke carries a local frame instead
// of a view ID or a triangle number, which may change on the next remesh.
export function checkForm(f){
 const kind=f?.form,line=kind==='line',pillow=kind==='pillow';
 if(!Object.hasOwn(formNames,kind)||!length(f.radius,.1,1000)||!length(f.depth,.2,2000)||
    !length(f.blend,0,200)||!Array.isArray(f.path)||f.path.length<(line?2:1)||f.path.length>(line?48:1)||
    f.path.some(p=>!Array.isArray(p)||p.length!==6||!p.slice(0,3).every(v=>length(v,-50000,50000))||!unit(p.slice(3)))||
    ['subtract','through','mirror'].some(k=>f[k]!=null&&typeof f[k]!=='boolean')||
    (f.through&&(!f.subtract||!['box','cylinder'].includes(kind)))||((line||pillow)&&f.subtract))
  throw Error('追加する粘土の位置と寸法を確認してください。');
 if(f.ink!=null&&(typeof f.ink!=='string'||!/^#[\da-f]{6}$/i.test(f.ink))||
    kind==='ellipsoid'&&!length(f.radiusY,.1,1000)||
    kind==='roundBox'&&f.corner!=null&&!length(f.corner,0,f.radius)||
    f.widths&&(!line||!Array.isArray(f.widths)||f.widths.length!==f.path.length||f.widths.some(w=>!length(w,.2,2000))))
  throw Error('色・太さ・角の丸みを確認してください。');
 if(!line&&(!unit(f.right)||Math.abs(dot(f.right,...f.path[0].slice(3)))>.005))
  throw Error('粘土を置く向きをもう一度指定してください。');
 if(pillow){
  if(!Array.isArray(f.loop)||f.loop.some(p=>!Array.isArray(p)||p.some(v=>!length(v,-3000,3000))))
   throw Error('輪郭が大きすぎます。小さく囲んでください。');
  try{polygon({kind:'lasso',loop:f.loop});}catch{throw Error('輪郭が交差しないように、ひと筆で囲んでください。');}
 }
 if(line&&f.path.every(p=>vector(p).distanceTo(vector(f.path[0]))<.1))throw Error('もう少し長く線を引いてください。');
}

export function formFrame(normal,right){
 const n=vector(normal).normalize(),u=vector(right).projectOnPlane(n);
 if(u.lengthSq()<.00001)u.set(...(Math.abs(n.z)<.9?[0,0,1]:[1,0,0])).projectOnPlane(n);
 u.normalize();
 return [u.toArray(),n.clone().cross(u).toArray(),n.toArray()];
}

export function makeForm({point,normal,right,loop,points},options){
 const {form,radius,depth,blend,mirror=false,subtract=false,through=false,shift=0}=options;
 const [u,,n]=formFrame(normal,right);
 const p=point.map((v,i)=>v+shift*n[i]);
 const path=(points||[p]).map(q=>[...q.slice(0,3),...n]);
 const stamp={brush:'form',form,radius,depth,blend,path,strength:1,mirror,subtract,through,follow:false};
 if(options.ink&&!subtract)stamp.ink=options.ink;
 if(form==='ellipsoid')stamp.radiusY=options.radiusY??radius*.7;
 if(form==='roundBox')stamp.corner=options.corner??radius*.34;
 if(form!=='line')stamp.right=u;
 if(form==='pillow')stamp.loop=loop;
 checkForm(stamp);return stamp;
}

// Signed distance to a simple polygon. Unlike left/right scan extents,
// this preserves re-entrant corners, e.g. a heart or the gap between ears.
function puff(loop,c){
 const segments=loop.map(([x,y],i)=>{
  const [u,v]=loop.at(i-1),dx=u-x,dy=v-y;
  return {x,y,dx,dy,inv:1/(dx*dx+dy*dy)};
 });
 function dist(x,y){
  let d=Infinity,inside=false;
  for(let i=0;i<segments.length;i++){
   const seg=segments[i],dx=seg.dx,dy=seg.dy,a=x-seg.x,b=y-seg.y;
   const t=Math.min(1,Math.max(0,(a*dx+b*dy)*seg.inv));
   d=Math.min(d,(a-dx*t)**2+(b-dy*t)**2);
   if((b<0)!==(dy>b)&&a<dx*b/dy)inside=!inside;
  }
  return (inside?-1:1)*Math.sqrt(d);
 }
 const [lo,hi]=bounds(loop);
 let inset=0;
 for(let i=1;i<24;i++)for(let j=1;j<24;j++)
  inset=Math.max(inset,-dist(lo[0]+i*(hi[0]-lo[0])/24,lo[1]+j*(hi[1]-lo[1])/24));
 if(inset<.1)throw Error('細すぎる輪郭です。少し広く囲んでください。');
 return (x,y,z)=>{
  const u=Math.max(0,1+dist(x,y)/inset),v=z/c;
  return (Math.sqrt(u*u+v*v)-1)*Math.min(inset,c);
 };
}

function tube(f){
 const {path,radius:r}=f,tip=f.depth/2;
 let total=0;
 const spans=path.slice(1).map((p,i)=>{
  const a=path[i],d=vector(p).sub(vector(a)),len=d.length(),start=total;
  total+=len;
  return {a,start,len,i,d:d.toArray(),inv:len?1/(len*len):0};
 });
 return {bounds:pad(bounds(path),Math.max(r,tip,...(f.widths||[]).map(w=>w/2))),distance(x,y,z){
  let best=Infinity;
  for(const {a,d,inv,len,start,i} of spans){
   const u=x-a[0],v=y-a[1],w=z-a[2],k=Math.max(0,Math.min(1,dot(d,u,v,w)*inv));
   const t=(start+k*len)/total,rad=f.widths?(f.widths[i]*(1-k)+f.widths[i+1]*k)/2:r+(tip-r)*t*t*(3-2*t);
   best=Math.min(best,Math.sqrt((u-k*d[0])**2+(v-k*d[1])**2+(w-k*d[2])**2)-rad);
  }
  return best;
 }};
}

export function lineWidths(f){
 if(f.widths)return f.widths.slice();
 let length=0;
 const d=f.path.map((p,i)=>i?(length+=vector(p).distanceTo(vector(f.path[i-1]))):0);
 return d.map(x=>{const t=x/(length||1);return f.radius*2+(f.depth-f.radius*2)*t*t*(3-2*t);});
}
export const canPierce=k=>k==='cylinder'||k==='box';
export const formDepth=f=>f.form==='hemisphere'?f.radius:['box','sphere','roundBox'].includes(f.form)?2*f.radius:f.depth;
function shapedDistance(f,r,b,c){
 if(f.form==='ellipsoid')return (x,y,z)=>(Math.hypot(x/r,y/b,z/c)-1)*Math.min(r,b,c);
 if(f.form==='hemisphere')return (x,y,z)=>Math.max(-z,Math.hypot(x,y,z)-r);
 if(f.form==='roundBox'){
  const d=f.corner??r*.34,box=solidDistance('box',r-d,r-d,r-d);
  return (x,y,z)=>box(x,y,z)-d;
 }
 if(f.form==='capsule'){
  const end=Math.min(c,r),shaft=c-end;
  return (x,y,z)=>(Math.hypot(x/r,y/r,Math.max(0,Math.abs(z)-shaft)/end)-1)*end;
 }
 if(f.form==='cone'){
  // Exact distance to the base disc and generator of a finite cone.
  const len2=r*r+4*c*c;
  return (x,y,z)=>{
   const h=z+c,a=Math.hypot(x,y),t=Math.max(0,Math.min(1,((r-a)*r+h*2*c)/len2));
   const d=Math.min(Math.hypot(Math.max(a-r,0),h),Math.hypot(a-r*(1-t),h-2*c*t));
   return h>=0&&a*2*c<=r*(2*c-h)?-d:d;
  };
 }
 return solidDistance(f.form,r,r,c)||((x,y,z)=>Math.sqrt(x*x+y*y+z*z)-r);
}

export function formField(f){
 checkForm(f);
 const {form,radius:r}=f;
 const blend=Math.min(f.blend,r*.85,formDepth(f)/2);
 if(form==='line')return {...tube(f),blend};
 const p=f.path[0],o=p.slice(0,3),[u,v,n]=formFrame(p.slice(3),f.right);
 const c=form==='hemisphere'?r:formDepth(f)/2,b=form==='ellipsoid'?f.radiusY:r;
 const local=form==='pillow'?puff(f.loop,c):shapedDistance(f,r,b,c);
 const rim=f.loop&&form==='pillow'?f.loop:[[-r,-b],[-r,b],[r,b],[r,-b]];
 const box=bounds(rim.flatMap(([x,y])=>[-c,c].map(z=>o.map((a,i)=>a+x*u[i]+y*v[i]+z*n[i]))));
 return {bounds:box,blend,remove:f.subtract,through:f.through,distance(x,y,z){
  x-=o[0];y-=o[1];z-=o[2];
  return local(dot(u,x,y,z),dot(v,x,y,z),f.through?0:dot(n,x,y,z));
 }};
}
export function mirroredForm(s,f){
 const path=f.path.map(p=>[...mirrorRow(s,p.slice(0,3)),...mirrorVector(s,vector(p.slice(3))).toArray()]);
 const twin={...f,path,mirror:false};
 if(f.right)twin.right=mirrorVector(s,vector(f.right)).toArray();
 if(f.loop)twin.loop=f.loop.map(([x,y])=>[x,-y]).reverse();
 return twin;
}
export function pairedField(s,f,sourceBox){
 const a=formField(f);
 if(f.through)a.bounds=sourceBox;
 if(!f.mirror)return a;
 const b=formField(mirroredForm(s,f));
 // Evaluate both impressions as one tool, including when the centres coincide.
 return {...a,bounds:f.through?sourceBox:bounds([...a.bounds,...b.bounds]),
  distance:(x,y,z)=>Math.min(a.distance(x,y,z),b.distance(x,y,z))};
}
