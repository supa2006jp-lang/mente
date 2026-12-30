import {photoViews} from './organic-photo-scan.js';

export const labels={eye:'目',eye2:'反対の目',nose:'鼻先',ear:'耳の付け根',neck:'首元',feet:'足元'};
export const anatomy={ear:'耳',leg:'脚',tail:'しっぽ',nose:'鼻',gap:'すき間'};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const norm=a=>a.map(v=>+v.toFixed(5));
const mean=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
export function photoStroke(map,w,p,q,r,sign){
 const [x,y]=p,dx=q[0]-x,dy=q[1]-y,d=dx*dx+dy*dy||1,h=map.length/w;
 const x1=Math.max(0,Math.floor(Math.min(x,q[0])-r)),x2=Math.min(w,Math.ceil(Math.max(x,q[0])+r));
 const y1=Math.max(0,Math.floor(Math.min(y,q[1])-r)),y2=Math.min(h,Math.ceil(Math.max(y,q[1])+r));
 for(let j=y1;j<y2;j++)for(let i=x1;i<x2;i++){
  const u=i+.5-x,v=j+.5-y,a=clamp((u*dx+v*dy)/d,0,1);
  if((u-a*dx)**2+(v-a*dy)**2<=r*r)map[j*w+i]=sign;
 }
}
// Input marks are raw pixel coordinates. Apply the same flip, deskew and
// landmark transform to silhouette, colour samples and the feature paths.
function source(view,id){
 const {anchors={},box:v,ratio:R,n}=view;
 const raw=([x,y])=>[(view.flip?-1:1)*((x-v.x)/v.w-.5),(y-v.y)/v.h-.5];
 let a=0;
 if(id!=='side'&&anchors.eye&&anchors.eye2){
  const [x,y]=raw(anchors.eye),[u,t]=raw(anchors.eye2);
  if(Math.abs(x-u)<.055)throw Error(photoViews[id]+'の両目を離して指定してください。');
  a=Math.atan((y-t)/((x-u)*R));
  if(Math.abs(a)>.65)throw Error(photoViews[id]+'の目の位置を確認してください。傾きが大きすぎます。');
 }
 const c=Math.cos(a),s=Math.sin(a);
 const rotate=([x,y])=>[R*x*c+y*s,y*c-R*x*s];
 const pts=view.loop.map(([x,y])=>rotate([x,-y]));
 const ranges=[0,1].map(j=>[Math.min(...pts.map(p=>p[j])),Math.max(...pts.map(p=>p[j]))]);
 const [[l,r],[t,b]]=ranges,w=r-l,h=b-t;
 const corrected=p=>{
  if(!a)return [p[0]+.5,p[1]+.5];
  const [x,y]=rotate(p);return [(x-l)/w,(y-t)/h];
 };
 const inverse=([x,y])=>{
  if(!a)return [x-.5,y-.5];
  const u=x*w+l,v=y*h+t;return [(u*c-v*s)/R,u*s+v*c];
 };
 const marks=Object.fromEntries(Object.entries(anchors).map(([k,p])=>[k,corrected(raw(p))]));
 if(marks.eye2){
  marks.eye=marks.eye?mean(marks.eye,marks.eye2):marks.eye2;
  delete marks.eye2;
 }
 return {a,n,raw,corrected,inverse,marks,ratio:a?w/h:R};
}
function steps(rows,axis,flip=false){
 const pairs=[[0,0],...rows.map(([p,q])=>[p[axis],flip?1-q[axis]:q[axis]]).sort((a,b)=>a[0]-b[0]),[1,1]];
 const out=[];
 for(const [u,v] of pairs){
  if(u<-.05||u>1.05||v<-.05||v>1.05)throw Error('目印を水色の輪郭の内側に置いてください。');
  const last=out.at(-1);
  if(last&&(u-last[0]<.012||v-last[1]<.012)){
   if(Math.abs(v-last[1])>.07||Math.abs(u-last[0])>.07)throw Error('正面と同じ順序で目印を置いてください。');
   if(u===1)out[out.length-1]=[1,1];
   continue;
  }
  out.push([u,v]);
 }
 return (x,inv=false)=>{
  const k=inv?1:0,j=1-k;
  let i=1;
  while(i<out.length-1&&x>out[i][k])i++;
  const a=out[i-1],b=out[i];
  return a[j]+(x-a[k])*(b[j]-a[j])/(b[k]-a[k]);
 };
}
export function alignPhotos(views,project){
 if(!views.front)throw Error('正面の写真を選んでください。');
 const ref=source(views.front,'front'),result={};
 for(const [id,v] of Object.entries(views)){
  if(!Object.hasOwn(photoViews,id))throw Error('写真の向きを確認してください。');
  const {a,n,raw,corrected,inverse,marks,ratio}=id==='front'?ref:source(v,id);
  const same=Object.keys(marks).filter(k=>ref.marks[k]&&id!=='front');
  const pairs=same.map(k=>[marks[k],ref.marks[k]]);
  const Y=steps(pairs,1);
  // A side photo describes depth, not horizontal displacement on the
  // front. Only centre the mirrored rear frame on a shared centre mark.
  const center=id==='back'&&['nose','neck','eye'].find(k=>same.includes(k)&&
   (k!=='eye'||v.anchors.eye2&&views.front.anchors.eye2));
  const X=steps(center?[[marks[center],ref.marks[center]]]:[],0,true);
  const onto=p=>{const [x,y]=corrected(p);return [X(x),Y(y)];};
  if(project)project(id,([x,z])=>{
   const [u,t]=inverse([X(x,true),Y(z,true)]);
   return [v.box.x+(.5+(v.flip?-u:u))*v.box.w,v.box.y+(.5+t)*v.box.h];
  });
  const parts=(v.parts||[]).map(({kind,points,r,thickness,advance})=>({
   ...(thickness!=null?{thickness}:{}),...(advance!=null?{advance}:{}),
   kind,view:id,r:+(r/v.box.h).toFixed(5),
   line:points.map(p=>{const [x,y]=onto(raw(p));return norm([id==='back'?.5-x:x-.5,1-y]);})
  }));
  const meta={matches:same,roll:+(a*180/Math.PI).toFixed(2),parts};
  if(!a&&!same.length){result[id]={...v,...meta};continue;}
  const mask=new Uint8Array(n*n),pixels=new Array(n*n),rows=[];
  for(let j=0;j<n;j++){
   let l=n,r=-1;
   for(let i=1;i<n-1&&j&&j<n-1;i++){
    const [u,z]=inverse([X((i+.5)/n,true),Y((j+.5)/n,true)]);
    const x=Math.floor((u+.5)*n),y=Math.floor((z+.5)*n);
    if(x<0||y<0||x>=n||y>=n||!v.mask[y*n+x])continue;
    mask[j*n+i]=1;pixels[j*n+i]=v.pixels[y*n+x];l=Math.min(l,i);r=i;
   }
   rows.push(r<l?null:[(l-1)/(n-2)-.5,r/(n-2)-.5]);
  }
  const loop=v.loop.map(([x,y])=>{const [u,z]=onto([x,-y]);return [u-.5,.5-z];});
  result[id]={...v,...meta,ratio,mask,pixels,rows,loop};
 }
 return result;
}
