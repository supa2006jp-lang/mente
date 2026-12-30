import {customCut} from './organic-crop.js';
import {hangPlan} from './organic-balance.js';
import {insideLoop} from './organic-loop.js';
import {canDress,canRemodel} from './organic-wardrobe.js';
import {hasEars,earAxes} from './organic-animals.js';

export const canFinish=s=>s?.mode==='shape'&&!s.targets?.length&&canRemodel(s)&&!s.printPack;
export const canSample=s=>canFinish(s)&&canDress(s);
export function measureBox(mesh){
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(let j=0;j<mesh.vertices.length;j++){
  const n=mesh.vertices[j],i=j%3;
  min[i]=Math.min(min[i],n);max[i]=Math.max(max[i],n);
 }
 return {min,max};
}
const between=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
function loopArea(row){
 const p=row.points;
 return p.reduce((sum,[x,y],j)=>{const q=p[(j+1)%p.length];return sum+x*q[1]-y*q[0];},0)/2;
}
export function labelProfile(name,height,depth,layout){
 name=name.trim();
 const {min,max}=layout.bounds;
 const w=max[0]-min[0],h=max[1]-min[1];
 const rings=layout.contours.map(q=>{
  const points=q.points.map(([x,y])=>[x-min[0]-w/2,y-min[1]-h/2]);
  const item={points,hole:!!q.hole};
  if((loopArea(item)<0)!==item.hole)points.reverse();
  return item;
 });
 const model={name,height,depth,rings};
 glyphs(model);
 return model;
}
export function glyphs(a){
 if(!a||typeof a.name!=='string'||!a.name.trim()||[...a.name].length>12||!between(a.height,3,14)||!between(a.depth,.25,1.5)||
   !Array.isArray(a.rings)||a.rings.length<1||a.rings.length>140)throw Error('名前は12文字以内、文字高3〜14 mm、彫り込み0.25〜1.5 mmです。');
 let w=0,h=0,count=0;
 for(const r of a.rings){
  if(!Array.isArray(r?.points)||r.points.length<3||typeof r.hole!=='boolean'||(count+=r.points.length)>3000)
   throw Error('文字が複雑です。少し短い名前で試してください。');
  for(const p of r.points){
   if(!Array.isArray(p)||p.length!==2||!between(p[0],-65,65)||!between(p[1],-9,9))throw Error('文字が大きすぎます。文字数や高さを減らしてください。');
   w=Math.max(w,Math.abs(p[0]));h=Math.max(h,Math.abs(p[1]));
  }
 }
 const shapes=a.rings.filter(q=>!q.hole).map(q=>({loop:q.points,area:Math.abs(loopArea(q)),holes:[]})).sort((a,b)=>a.area-b.area);
 for(const r of a.rings)if(r.hole){
  const part=shapes.find(p=>insideLoop(p.loop,...r.points[0]));
  if(!part)throw Error('文字の輪郭を確認してください。');
  part.holes.push(r.points);
 }
 if(w<.1||h<.1||!shapes.length)throw Error('この文字は使えません。');
 return {shapes,w,h};
}
// Leave the writing clear of both soles. Enlarge the ellipse enough to keep
// the four corners of the writing area inside the top, including a 1.2 mm rim.
export function planName(label,shape,x,y,rx,ry,sole,thick){
 if(!label)return {rx,ry};
 const {shapes,w,h}=glyphs(label);
 if(thick-label.depth<.9)throw Error('台座の厚みを増やすか、文字を浅くしてください。');
 const cy=Math.min(...sole.map(p=>p[1]))-h-1.8,W=w+1.2,D=y-cy+h+1.2;
 const factor=Math.max(1,Math.hypot(W/rx,D/ry));
 if(shape==='round')rx=ry=Math.ceil(Math.max(rx,ry,Math.hypot(W,D))*10)/10;
 else{rx=Math.ceil(rx*factor*10)/10;ry=Math.ceil(ry*factor*10)/10;}
 return {rx,ry,writing:{x,y:cy,depth:label.depth,shapes}};
}
export function setFitting(s,key,val){
 if(!canFinish(s)||!['magnet','loop'].includes(key))throw Error('加工前の一体の造形で試してください。');
 const a=s.fittings??={};
 if(val==null)delete a[key];else a[key]=val;
 if(!Object.keys(a).length)delete s.fittings;
 validateFittings(s);
}
export function validateFittings(s){
 const a=s.fittings;if(a==null)return;
 if(!canFinish(s)||typeof a!=='object'||!a.loop&&!a.magnet)throw Error('リングと磁石穴は関節や分割を設定する前の造形に付けられます。');
 if(a.loop?.balanced!=null&&typeof a.loop.balanced!=='boolean')throw Error('リングの配置方法を選び直してください。');
 if(a.loop&&(!between(a.loop.diameter,2,12)||!between(a.loop.wall,1.5,6)))throw Error('リングの内径は2〜12 mm、肉厚は1.5〜6 mmです。');
 if(a.magnet&&(!between(a.magnet.diameter,2,30)||!between(a.magnet.depth,.6,12)))throw Error('磁石穴の直径は2〜30 mm、深さは0.6〜12 mmです。');
}
// Intersect a column parallel to the Y axis with every triangle. A blind
// socket cannot be deeper than the continuous thickness of the rearmost wall.
function thicknessAt(mesh,x,z){
 const v=mesh.vertices,t=mesh.triangles,hits=[];
 for(let i=0;i<t.length;i+=3){
  const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;
  if(x<Math.min(v[a],v[b],v[c])||x>Math.max(v[a],v[b],v[c])||
     z<Math.min(v[a+2],v[b+2],v[c+2])||z>Math.max(v[a+2],v[b+2],v[c+2]))continue;
  const u=v[b]-v[a],w=v[c]-v[a],p=v[b+2]-v[a+2],q=v[c+2]-v[a+2];
  const den=u*q-w*p;if(Math.abs(den)<1e-10)continue;
  const m=((x-v[a])*q-(z-v[a+2])*w)/den,n=((z-v[a+2])*u-(x-v[a])*p)/den;
  if(m< -1e-7||n< -1e-7||m+n>1.0000001)continue;
  hits.push(v[a+1]*(1-m-n)+v[b+1]*m+v[c+1]*n);
 }
 hits.sort((a,b)=>b-a);const top=hits[0],base=hits.find(n=>top-n>.0001);
 return base==null?null:[base,top];
}
function socket(mesh,a,hint){
 const {diameter,depth}=a,r=diameter/2;
 let best;
 for(const dz of [0,.18,-.18,.34,-.31])for(const dx of [0,.17,-.17]){
  const x=hint[0]+dx*hint[3],z=hint[2]+dz*hint[5];
  const at=thicknessAt(mesh,x,z);if(!at)continue;
  let min=at[1],max=at[1],floor=at[0],ok=true;
  for(let n=0;n<36;n++){
   const radius=n<12?r*.6:r+.9,theta=n*Math.PI/(n<12?6:12);
   const span=thicknessAt(mesh,x+Math.sin(theta)*radius,z+Math.cos(theta)*radius);
   if(!span){ok=false;break;}
   min=Math.min(min,span[1]);max=Math.max(max,span[1]);floor=Math.max(floor,span[0]);
  }
  if(!ok)continue;
  const y=at[1]-depth;
  if(y-floor<1||min-y<Math.min(.48,depth*.38))continue;
  const score=max-min+Math.abs(dx)*4+Math.abs(dz)*3;
  if(!best||score<best.score)best={x,y,z,r,depth,reach:max-y+2,score};
 }
 if(!best)throw Error('背面に十分な厚みのある場所がありません。磁石穴を小さくするか、穴を外してください。');
 return best;
}
export function productPlan(s,mesh,base){
 validateFittings(s);
 if(!s.fittings)return;
 const {min,max}=measureBox(mesh),p={},a=s.fittings;
 if(a.loop){
  const v=mesh.vertices,r=a.loop.diameter/2,outer=r+a.loop.wall;
  let j=0;
  for(let i=3;i<v.length;i+=3)if(v[i+2]>v[j+2])j=i;
  p.loop={x:v[j],y:v[j+1],z:v[j+2]+r+.35,r,outer,thick:Math.max(4,a.loop.wall*2)};
  p.height=p.loop.z+outer-min[2];
 }
 if(a.magnet){
  const center=min.map((x,i)=>(x+max[i])/2),size=min.map((x,i)=>max[i]-x);
  p.magnet=socket(mesh,a.magnet,canDress(s)?s.blobs[0]:[...center,...size]);
 }
 if(p.loop)p.hang=hangPlan(mesh,p,base,a.loop.balanced);
 return p;
}
export const proofs={face:'顔',left:'正面で左の耳',right:'正面で右の耳',feet:'足と台座',custom:'囲んだ部分'};
export function cutBox(s,mesh,mount){
 const kind=s.proofPiece;
 if(kind==='custom'&&canFinish(s)){const {min,max}=measureBox(mesh);return customCut(s.proofClip,min,max);}
 if(!canSample(s)||!Object.hasOwn(proofs,kind)||['left','right'].includes(kind)&&!hasEars(s))
  throw Error('この作例で切り出せる部分を選んでください。');
 const {min,max}=measureBox(mesh),head=s.blobs[1];
 const lo=min.map(x=>x-3),hi=max.map(x=>x+3);
 if(kind==='feet'){
  if(!s.pedestal)throw Error('円形か楕円形の台座を付けてください。');
  hi[2]=min[2]+Math.max(8,s.branches[0].points.at(-1)[3]*.78);
  if(!s.fullProofBase){
   // Leave enough wall around both sockets, even if the attached plate
   // was widened for lettering. Bounds follow the actual first layers.
   const v=mesh.vertices;
   for(const i of [0,1]){
    let a=Infinity,b=-Infinity;
    for(let j=0;j<v.length;j+=3)if(v[j+2]<min[2]+2.5){
     a=Math.min(a,v[j+i]);b=Math.max(b,v[j+i]);
    }
    for(const p of mount?.pins||[]){
     a=Math.min(a,p[i]-mount.pinR-mount.clearance);b=Math.max(b,p[i]+mount.pinR+mount.clearance);
    }
    lo[i]=a-2;hi[i]=b+2;
   }
  }
 }else if(kind==='face'){
  lo[1]=Math.min(lo[1],head[1]-head[4]);hi[1]=head[1]-head[4]*.09;
  lo[0]=head[0]-head[3]*.53;hi[0]=head[0]+head[3]*.53;
  lo[2]=head[2]-head[5]*.30;hi[2]=head[2]+head[5]*.21;
 }else{
  // Enclose the rotated ear and a little of its root, not an entire half
  // of the head. Keep held objects out even if they appear beside the ear.
  const i=kind==='left'?4:3,b=s.blobs[i],axes=earAxes(s,i);
  for(let j=0;j<3;j++){
   const r=Math.hypot(...axes.map((v,k)=>v[j]*b[k+3]))*.5;
   const pad=Math.max(1.2,Math.min(b[3],b[4])*(j===2?.31:.24));
   lo[j]=b[j]-r-pad;hi[j]=b[j]+r+pad;
  }
  const limit=(b[2]<head[2]+head[5]*.24?.38:.055)*head[3];
  if(b[0]>head[0])lo[0]=Math.min(b[0],Math.max(lo[0],head[0]+limit));
  else hi[0]=Math.max(b[0],Math.min(hi[0],head[0]-limit));
 }
 return {kind,lo,hi};
}
