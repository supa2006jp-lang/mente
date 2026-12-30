import {gazeLayers} from './organic-gaze.js';
import {Vector3} from 'three';
import {organicProfile} from './organic-profile.js';
import {checkLayer,followed} from './organic-follow.js';
import {mirrorRow,mirrorVector} from './organic-shapes.js';

export const inks=['#ce8350','#222936','#fff0cf','#f6bc3f'];
const vec=p=>new Vector3(...p);
const sane=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(x=>Number.isFinite(x)&&Math.abs(x)<100000);
import {polygon,insideLoop,turn} from './organic-loop.js';
export {insideLoop};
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
export function colorRegions(s,preview=false,motion=null){
 if(!s.regions?.length&&!s.regions)return [];
 if(!Array.isArray(s.regions)||s.regions.length>12)throw Error('色別の範囲は12個までです。');
 const colors=s.inks??inks;
 if(!Array.isArray(colors)||colors.length!==4||colors.some(x=>typeof x!=='string'||!/^#[0-9a-f]{6}$/i.test(x)))
  throw Error('本体と部品の4色を確認してください。');
 const ids=new Set(),out=[],info=s.regions.some(r=>r?.pins)?organicProfile(s):null;
 for(const item of s.regions){
  let r=info?followed(info,item):item;
  if(s.quad&&info&&r.name==='おなか'&&item.pins?.[0]?.key==='blob0'){
   const b=info.ellipsoids[0],n=info.blobFrames[0][2].map(x=>-x);
   r={...r,center:n.map((x,i)=>b[i]+x*b[5]*.5),normal:n};
  }
  if(preview&&r?.detached)continue;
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
  if(motion?.[r.id])for(const [i,frame] of tools.entries()){
   const move=motion[r.id][i];if(move)tools[i]=regionFrame({...r,...move},frame.loop);
  }
  out.push({id:r.id,name:r.name||'部位 '+r.id,ink:r.ink,color:colors[r.ink],depth:r.depth,through:r.through,tools});
 }
 return out;
}
// Generate accent colours only for the assembled view and CAD output.
// These regions are anchored to the accessories, never added to user layers.
export function finishedRegions(s,preview=false,motion=null){
 const user=gazeLayers(s,colorRegions(s,preview,motion),regionFrame,s.inks??inks);
 if(!s.outfit?.accent||s.monochrome)return user;
 const trim=organicProfile(s).trim;
 if(!trim?.length)return user;
 const ids=new Set((s.regions||[]).map(r=>r.id));
 const layers=trim.map(r=>{
  let id=({帽子:9701,リボン:9702})[r.name]||9703;
  while(ids.has(id))id+=3;
  ids.add(id);
  return {...r,id};
 });
 return [...user,...colorRegions({inks:s.inks,regions:layers},preview)];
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
