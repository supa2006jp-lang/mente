import {surfaceCopies,checkLayer,followed} from './organic-follow.js';

// Each brush layer points to the prefix that was visible when it was drawn.
// Clearing a mask must never reapply an earlier brush to a protected face.
export function checkMasks(s){
 const stack=s.maskStack??[];
 if(!Array.isArray(stack)||stack.length>128||s.maskInverse!=null&&typeof s.maskInverse!=='boolean')throw Error('塗る保護は128操作までです。');
 let samples=0;
 for(const p of stack){
  if(p?.clear===true)continue;
  checkLayer(p);
  if(!Array.isArray(p.path)||!p.path.length||p.path.length>192||!Number.isFinite(p.radius)||p.radius<.2||p.radius>1000||
    typeof p.erase!=='boolean'||p.path.some(row=>!Array.isArray(row)||row.length!==6||!row.every(x=>Number.isFinite(x)&&Math.abs(x)<50000)||Math.abs(Math.hypot(...row.slice(3))-1)>.02))
   throw Error('保護ブラシの半径と軌跡を確認してください。');
  samples+=p.path.length;
 }
 if(samples>6144)throw Error('保護を塗る範囲が多すぎます。');
 for(const p of s.surface||[])if(p?.maskEnd!=null&&(!Number.isInteger(p.maskEnd)||p.maskEnd<1||p.maskEnd>stack.length||typeof p.maskInverse!=='boolean'))
  throw Error('表面の加工と保護の順番を確認してください。');
}
export function maskOn(s){return !!s.maskStack?.length&&!s.maskStack.at(-1).clear;}
export function clearMask(s){
 const end=Math.max(0,...(s.surface||[]).map(p=>p.maskEnd||0));
 if(end)s.maskStack=[...s.maskStack.slice(0,end),{clear:true}];
 else delete s.maskStack;
 delete s.maskInverse;checkMasks(s);
}
export function recordMask(s,p,erase){
 const row={path:p.path,radius:p.radius,erase:!!erase!==!!s.maskInverse,mirror:!!p.mirror,follow:p.follow!==false};
 if(p.pins)row.pins=p.pins;
 (s.maskStack??=[]).push(row);checkMasks(s);
}
export function retainMask(s,p){
 if(maskOn(s)){p.maskEnd=s.maskStack.length;p.maskInverse=!!s.maskInverse;}
}
const unit=x=>Math.max(0,Math.min(1,x));
function swath(row){
 const {radius:r,path}=row;
 const segs=path.map((a,i)=>{
  const b=path[i+1]||a,dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=dx*dx+dy*dy+dz*dz;
  return {a,dx,dy,dz,inv:l>0&&l<4*r*r?1/l:0};
 });
 const lo=[0,1,2].map(i=>Math.min(...path.map(p=>p[i]))-r);
 const hi=[0,1,2].map(i=>Math.max(...path.map(p=>p[i]))+r);
 return (x,y,z)=>{
  if(x<lo[0]||x>hi[0]||y<lo[1]||y>hi[1]||z<lo[2]||z>hi[2])return 0;
  let d2=r*r;
  for(const {a,dx,dy,dz,inv} of segs){
   const u=x-a[0],v=y-a[1],w=z-a[2],k=unit((u*dx+v*dy+w*dz)*inv);
   const i=u-dx*k,j=v-dy*k,h=w-dz*k;
   const depth=i*a[3]+j*a[4]+h*a[5];
   const d=i*i+j*j+h*h+3*depth*depth;
   if(d<d2)d2=d;
   if(d2<=r*r*.49)return 1;
  }
  const t=unit((1-Math.sqrt(d2)/r)/.3);
  return t*t*(3-2*t);
 };
}
export function brushMask(s,info,stroke=null,live=null){
 const end=stroke?stroke.maskEnd:s.maskStack?.length;
 if(!end&&!live)return null;
 const rows=s.maskStack?.slice(0,end||0)||[];
 const start=rows.findLastIndex(p=>p.clear)+1;
 if(live)rows.push(live);
 const entries=[];
 for(const item of rows.slice(start)){
  const p=info?followed(info,item):item;
  if(p.hidden||p.detached)continue;
  entries.push({erase:p.erase,stamps:surfaceCopies(s,p).map(swath)});
 }
 if(!entries.length)return null;
 const flip=stroke?stroke.maskInverse:s.maskInverse;
 return {kind:'paint',weight(x,y,z){
  let w=0;
  for(const {erase,stamps} of entries){
   let amount=stamps[0](x,y,z);
   if(stamps.length>1)amount=Math.max(amount,stamps[1](x,y,z));
   w=erase?Math.min(w,1-amount):Math.max(w,amount);
  }
  return flip?1-w:w;
 }};
}
