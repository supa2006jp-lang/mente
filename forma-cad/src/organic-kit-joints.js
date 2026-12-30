import {tuneJoints,readTuning} from './organic-joint-fit.js';
import {multiLegs} from './organic-kit-flex.js';
import {articulationPlan,inChild} from './organic-articulation-plan.js';
import {hasEars} from './organic-animals.js';
import {inks} from './organic-regions.js';

export const motionTypes={arms:'両腕',legs:'両脚',all:'両腕と両脚'};
export const motionNames=(s)=>s.quad?{arms:'前足',legs:'後ろ足',all:'前足と後ろ足',full:'全身14関節（首・しっぽ・肘・膝・足首）'}:motionTypes;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const rounded=v=>Math.round(v*1e5)/1e5;
function rig(t,row){
 const path=t.path;
 for(const [i,p] of path.entries()){
  const x=i*(row.length-1)/(path.length-1),j=Math.min(row.length-2,Math.floor(x));
  for(let k=0;k<4;k++)p[k]=row[j][k]+(row[j+1][k]-row[j][k])*(x-j);
 }
 t.profile=null;
}
export function checkMovement(s){
 const k=s.kit;
 if(k?.tuning!=null){
  if(!k.moving)throw Error('個別調整する球体関節を選んでください。');
  readTuning(k.tuning);
 }
 if(!k?.moving)return;
 if(s.articulations?.length||s.quickPose||s.joint||s.grasp||s.tailStand||!hasEars(s)||s.quad&&s.quad.name!=='stand'||s.limbRatios||
   !Object.hasOwn(motionNames(s),k.moving)||s.branches?.length>4||!s.branches?.[2]?.mirror)
  throw Error('手足の自動関節は二足の元の姿勢か「四足で立つ」で使います。手動関節・手の固定・しっぽの支え・左右別の長さを先に解除してください。');
 if(k.moving==='full'&&k.parts.includes('tail'))throw Error('14関節ではしっぽを球でつなぎます。軸で外すしっぽのチェックを外してください。');
 if(s.quad&&s.outfit?.prop)throw Error('手の小物を付けたまま動かす場合は二足の姿勢を選んでください。');
 if(k.adjust!=null&&(!Number.isFinite(k.adjust)||k.adjust<-.12||k.adjust>.03))throw Error('球受けの直径調整は −0.12〜＋0.03 mm にしてください。');
 if(s.blobs[0][5]<25||s.blobs[0][5]>85)throw Error('自動関節は胴の高さ25〜85 mmで使えます。仕上がりサイズを調整してください。');
}
// Shape the shoulder and hip stock before the common D-key and socket
// operations. The visible figure and the cutting plan use the same paths.
export function mobileLimbs(s,info){
 if(!s.kit?.moving)return;
 checkMovement(s);
 if(s.kit.moving==='full'){
  multiLegs(s,info,rig);tuneJoints(info.mobility,s.kit.tuning);return;
 }
 const [b]=info.ellipsoids,[x,y,z,w,d,h]=b,quad=s.quad,unit=h/(quad?30:35);
 const floor=info.floor??0,kind=s.kit.moving;
 const diameter=rounded(5.8*unit),wall=rounded(clamp(1.54*unit,1.28,4.4)),adjust=s.kit.adjust??0;
 const list=info.mobility=[];
 const axis=(value,tag)=>tag+(value>0?'+':'-');
 for(const branch of info.tracks){
  if(!/^arm(?:0|1|2m?)$/.test(branch.key))continue;
  const fore=branch.key.startsWith('arm2'),sign=branch.path[0][0]<x?-1:1;
  if(kind!=='all'&&fore!==(kind==='arms'))continue;
  const key=fore?'shoulder':'hip',side=sign<0?'L':'R';
  const holds=fore&&!!s.outfit?.prop&&((sign<0)===(s.outfit.hand==='left'));
  const q={kind:key,adjust,diameter,wall,slits:true,window:true};
  const pos=(a,b,c,r)=>[x+sign*a,y+b,c,r];
  if(!fore||quad){
   const X=w*(quad ? .312 : .269),Y=quad?d*(fore?-.277:.27):-1.6*unit;
   const Z=floor+12.55*unit;
   q.axis='z-';q.facing=fore?'y-':'y+';
   q.center=pos(X,Y,Z).slice(0,3);
   q.span=[2*X,(quad?(s.kit.stance&&fore?38:26):s.kit.stance?36:23)*unit];
   rig(branch,[pos(X*.84,Y,z,14*unit),pos(X,Y,Z+6.8*unit,13*unit),
    pos(X,Y,Z,11.9*unit),pos(X,Y-.3*unit,floor+7.8*unit,11.3*unit),
    pos(X,Y-3.7*unit,floor+4.54*unit,13*unit)]);
  }else{
   const X=w*.485+5.32*unit,Y=-7.93*unit,Z=z-3.6*unit;
   q.axis=axis(sign,'x');q.facing='z-';
   q.center=pos(X,Y,Z).slice(0,3);q.span=[32.4*unit,25.4*unit];
   rig(branch,[pos(w*.27,-1.8*unit,z+1.1*unit,11.6*unit),
    pos(X-5.45*unit,Y,Z,12*unit),pos(X,Y,Z,11.9*unit),
    pos(X+5.2*unit,Y-.82*unit,Z-1.21*unit,11.45*unit),
    pos(X+9.64*unit,Y-(holds?6.94:1.92)*unit,Z-4.23*unit,12*unit)]);
   if(holds)info.heldAt=branch.path.at(-1);
  }
  q.center=q.center.map(rounded);q.span=q.span.map(rounded);
  list.push({key:key+side,spec:q,label:(sign<0?'左':'右')+(quad?(fore?'前足':'後ろ足'):(fore?'腕':'脚'))});
 }
 tuneJoints(list,s.kit.tuning);
 if(list.length!==(kind==='all'?4:2))throw Error('左右の腕・脚を確認してください。');
}
export function jointFrames(s,info,mesh,slots){
 const rows=info.mobility||s.articulations?.map((spec,i)=>({key:'ball'+(i+1),spec}))||[];
 if(!rows.length)return [];
 const plan=articulationPlan({articulations:rows.map(r=>r.spec)},mesh);
 for(const f of slots){
  let at=0;
  const join=f.origin.map((n,j)=>n-f.normal[j]*(f.pin ? .3 : f.depth+.1));
  for(const p of plan)if(p.index===at&&inChild(p,join))at=p.order;
  if(at)f.owner=rows[at-1].key;
 }
 return plan.map((q,i)=>{
  const {key,spec,label}=rows[i];
  return {id:key,name:label||q.name,normal:q.n,origin:q.center,pin:false,color:(s.inks||inks)[0],
   joint:{spec,parent:q.parent===0?'main':rows[q.parent-1].key,center:q.center,diameter:q.diameter,
    seat:q.seat,mouth:q.mouth,stem:q.stem,wall:q.wall,depth:q.depth,base:q.base,edge:q.edge,outer:q.outer}};
 });
}
