import {Vector3} from 'three';
import {organicProfile} from './organic-profile.js';
import {checkLayer,followed} from './organic-follow.js';
import {mirrorRow,mirrorVector} from './organic-shapes.js';

export const inks=['#ce8350','#222936','#fff0cf','#f6bc3f'];
const vec=p=>new Vector3(...p);
const sane=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(x=>Number.isFinite(x)&&Math.abs(x)<100000);
const turn=([a,b],[c,d],[e,f])=>(c-a)*(f-b)-(d-b)*(e-a);
function crosses(a,b,c,d){
 const x=turn(a,b,c),y=turn(a,b,d),z=turn(c,d,a),w=turn(c,d,b);
 const on=(a,b,c)=>a.every((q,i)=>Math.min(q,b[i])<=c[i]&&c[i]<=Math.max(q,b[i]));
 return x*y<0&&z*w<0||!x&&on(a,b,c)||!y&&on(a,b,d)||!z&&on(c,d,a)||!w&&on(c,d,b);
}
function polygon(r){
 if(r.kind==='oval')return Array.from({length:36},(_,i)=>{
  const t=i*Math.PI/18;return [Math.cos(t)*r.width/2,Math.sin(t)*r.height/2];
 });
 const p=r.loop;
 if(r.kind!=='lasso'||!Array.isArray(p)||p.length<3||p.length>96||!p.every(q=>sane(q,2)))throw Error('色を付ける部分を囲んでください。');
 let area=0;
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length];
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<.001)throw Error('境界の点が近すぎます。');
  area+=a[0]*b[1]-a[1]*b[0];
  for(let j=i+2;j<p.length;j++){
   if(!i&&j===p.length-1)continue;
   if(crosses(a,b,p[j],p[(j+1)%p.length]))throw Error('囲む線が交差しています。重ならないように描き直してください。');
  }
 }
 if(Math.abs(area)<.02)throw Error('もう少し大きく囲んでください。');
 return area>0?p:[...p].reverse();
}
export function insideLoop(loop,x,y){
 let inside=false;
 for(let i=0,j=loop.length-1;i<loop.length;j=i++){
  const a=loop[j],b=loop[i];
  if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }
 return inside;
}
function regionFrame(r,loop){
 const n=vec(r.normal).normalize(),base=vec(r.center);
 const u=r.right?vec(r.right):Math.abs(n.z)<.96?new Vector3(0,0,1).cross(n):new Vector3(1,0,0);
 u.addScaledVector(n,-u.dot(n)).normalize();
 if(!u.lengthSq())throw Error('色分けの向きを選び直してください。');
 const v=n.clone().cross(u),right=u.toArray(),up=v.toArray(),normal=n.toArray();
 function ring(z=0){return loop.map(([x,y])=>base.clone().addScaledVector(u,x).addScaledVector(v,y).addScaledVector(n,z).toArray());}
 function contains(x,y,z){
  x-=r.center[0];y-=r.center[1];z-=r.center[2];
  const dot=a=>x*a[0]+y*a[1]+z*a[2];
  return (r.through||dot(normal)>=-r.depth)&&insideLoop(loop,dot(right),dot(up));
 }
 return {normal,right,up,origin:r.center,loop,ring,contains};
}
export function colorRegions(s){
 if(!s.regions?.length&&!s.regions)return [];
 if(!Array.isArray(s.regions)||s.regions.length>12)throw Error('色別の範囲は12個までです。');
 const colors=s.inks??inks;
 if(!Array.isArray(colors)||colors.length!==4||colors.some(x=>typeof x!=='string'||!/^#[0-9a-f]{6}$/i.test(x)))
  throw Error('本体と部品の4色を確認してください。');
 const ids=new Set(),out=[],info=s.regions.some(r=>r?.pins)?organicProfile(s):null;
 for(const item of s.regions){
  const r=info?followed(info,item):item;
  if(r?.detached&&!r.hidden)throw Error('色の接続先を復元できません。範囲を選び直してください。');
  checkLayer(r);
  if(!Number.isSafeInteger(r.id)||r.id<1||ids.has(r.id)||!Number.isInteger(r.ink)||r.ink<1||r.ink>3||
    !sane(r.center,3)||!sane(r.normal,3)||Math.hypot(...r.normal)<.5||r.right&&!sane(r.right,3)||
    ![r.depth,...r.kind==='oval'?[r.width,r.height]:[]].every(x=>Number.isFinite(x)&&x>=.1&&x<=2000)||
    r.through!=null&&typeof r.through!=='boolean')throw Error('色別ボディの位置・寸法・色を確認してください。');
  ids.add(r.id);
  const loop=polygon(r);
  if(r.hidden)continue;
  const frame=regionFrame(r,loop),tools=[frame];
  if(r.mirror){
   const n=vec(r.normal).normalize(),u=r.right?vec(r.right):Math.abs(n.z)<.96?new Vector3(0,0,1).cross(n):new Vector3(1,0,0);
   tools.push(regionFrame({...r,center:mirrorRow(s,r.center),normal:mirrorVector(s,n).toArray(),
    right:mirrorVector(s,u).toArray()},loop.map(([x,y])=>[x,-y]).reverse()));
  }
  out.push({id:r.id,name:r.name||'部位 '+r.id,ink:r.ink,color:colors[r.ink],depth:r.depth,through:r.through,tools});
 }
 return out;
}
export function paintId(regions,x,y,z){
 for(let i=regions.length-1;i>=0;i--)if(regions[i].tools.some(r=>r.contains(x,y,z)))return regions[i].ink;
 return 0;
}
// Retain corners in screen-space order, with a bounded number of segments.
export function simplifyLoop(samples,tolerance){
 let a=samples.filter((p,i)=>!i||Math.hypot(p[0]-samples[i-1][0],p[1]-samples[i-1][1])>.001);
 if(a.length>2&&Math.hypot(a[0][0]-a.at(-1)[0],a[0][1]-a.at(-1)[1])<=tolerance*2)a.pop();
 while(a.length>3){
  let best=Infinity,at=0;
  for(let i=0;i<a.length;i++){
   const p=a.at(i-1),q=a[i],r=a[(i+1)%a.length],d=Math.abs(turn(p,q,r))/(Math.hypot(p[0]-r[0],p[1]-r[1])||1);
   if(d<best){best=d;at=i;}
  }
  if(best>tolerance&&a.length<=48)break;
  a.splice(at,1);
 }
 return a;
}
