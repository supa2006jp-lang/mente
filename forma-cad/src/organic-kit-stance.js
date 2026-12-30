import {hasEars} from './organic-animals.js';

export function canWiden(s){
 return !!(s.kit&&hasEars(s)&&!s.pedestal&&!s.quickPose&&!s.articulations?.length&&
   s.floorZ!=null&&(!s.quad||s.quad.name==='stand')&&s.branches?.length>=3);
}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const unit=s=>s.blobs[0][5]/(s.quad?30:35);
const round=v=>Math.round(v*1000)/1000;
export function widenFeet(s,report){
 if(!canWiden(s))throw Error('二足または四足で立つ姿勢で、台座と手動関節を外してお試しください。');
 const [nx,ny]=report.outward||[0,0],u=unit(s);
 const extra=clamp((report.height*.13-(report.margin??-1))/u,1.2,6.4);
 const old=s.kit.stance;
 return {spread:round(clamp((old?.spread||0)+.85+Math.abs(nx)*extra*.6,.65,2.65)),
  reach:round(clamp((old?.reach||0)+ny*extra*.58,-4.4,4.4)),
  size:round(clamp((old?.size||0)+.34+extra*.095,.35,1.25))};
}
// Grow an oval sole only at floor level. Leave the ankle cut, socket,
// knee and hip coordinates unchanged, including in the 14-joint rig.
export function addSoles(s,info){
 const v=s.kit?.stance;
 if(!v)return;
 if(!canWiden(s)||![v.size,v.spread,v.reach].every(Number.isFinite)||v.size<.35||v.size>1.25||v.spread<.65||v.spread>2.65||Math.abs(v.reach)>4.4)
  throw Error('足元の自動調整を解除してから、姿勢と取付先を確認してください。');
 const u=unit(s),X=info.ellipsoids[0][0];
 const legs=info.tracks.filter(t=>(s.quad?/^arm(0|1|2m?)$/:/^arm[01]$/).test(t.key));
 if(legs.length!==(s.quad?4:2))throw Error('接地する足を確認できません。足元の調整を解除してください。');
 for(const leg of legs){
  const toe=leg.path.at(-1),side=Math.sign(toe[0]-X);
  const fore=leg.key.startsWith('arm2');
  const reach=s.quad?(fore?Math.min(v.reach,0):Math.max(v.reach,2.8)):v.reach;
  const x=toe[0]+side*v.spread*u,y=toe[1]+reach*u,z=info.floor+1.9*u;
  const a=Math.min(Math.abs(toe[0]-X)-v.spread*u-.6*u,(6.45+1.65*v.size)*u),b=(7.6+3.55*v.size)*u,c=3.85*u;
  if(a<3*u||Math.abs(toe[2]-z)>7.2*u)throw Error('接地する脚の長さと間隔を見直してください。');
  info.motifs.push({bounds:[-1,1].map(k=>[x+a*k,y+b*k,z+c*k]),blend:1.3*u,
   distance:(i,j,k)=>(Math.hypot((i-x)/a,(j-y)/b,(k-z)/c)-1)*c});
 }
}
