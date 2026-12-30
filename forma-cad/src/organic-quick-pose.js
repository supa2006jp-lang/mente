import {organicProfile} from './organic-profile.js';
import {attachLayers} from './organic-follow.js';
import {bindRoots} from './organic-edit.js';
import {mirrorRow,planeOf} from './organic-shapes.js';
import {bird} from './organic-animals.js';

export const poseNames={stand:'元の姿勢',sit:'座る',walk:'歩く',wave:'手を振る',raise:'両手を上げる'};
export function poseAvailable(s){
 if(s.quad||s.mode!=='shape'||s.targets?.length||s.articulations?.length||s.joint||s.locks?.length||
  s.equations||s.separations?.length||s.pointSections&&Object.keys(s.pointSections).length)return false;
 const doll=s.figureGuide==='stance',arms=doll?0:2,b=s.branches||[],n=s.quickPose?.count??b.length;
 const {n:axis,offset}=planeOf(s);
 if(Math.abs(axis[0])<.999999||Math.abs(offset)>.0001)return false;
 if(!s.blobs?.[doll?6:5]||n!== (doll?2:s.animal==='cat'?4:3)||b.length>8)return false;
 if((!doll&&s.figureGuide!=='cub')||(!s.quickPose&&(!b[arms]?.mirror||doll&&!b[1]?.mirror)))return false;
 return b.slice(0,n).length===n&&b.every((q,i)=>q.anchor?.kind==='blobs'&&!q.endAnchor&&
  q.points?.length>=(doll?(i===0?8:7):3)&&q.anchor.i===(i<n&&doll&&i===0?2:i===3&&!doll&&n===4?5:q.twinOf===0&&doll?2:0));
}
// Extra branches are temporary unmirrored copies. Remap attached brush and
// colour samples in both directions so a left wrist stays a left wrist.
function rekey(s,old,key){
 for(const list of [s.surface,s.maskStack,s.motifs,s.cuts,s.regions])for(const layer of list||[])
  for(const pin of layer.pins||[])if(pin?.key===old)pin.key=key;
}
function split(s,i){
 const a=s.branches[i],b=structuredClone(a);
 a.mirror=b.mirror=false;
 b.points=b.points.map(p=>mirrorRow(s,p));b.twinOf=i;
 b.anchor.offset=b.points[0].slice(0,3).map((v,j)=>v-s.blobs[b.anchor.i][j]);
 rekey(s,'arm'+i+'m','arm'+s.branches.length);
 s.branches.push(b);
 return b;
}
const axes=[0,1,2];
const sub=(a,b)=>axes.map(i=>a[i]-b[i]);
const add=(a,b)=>axes.map(i=>a[i]+b[i]);
function moveParts(s,dz){
 for(const b of s.blobs)b[2]+=dz;
 for(const b of s.branches)for(const p of b.points)p[2]+=dz;
}
function snapshot(s){
 const count=s.branches.length;
 return {count,legs:s.figureGuide==='stance'?s.blobs.slice(5,7).map(p=>sub(p,s.blobs[0])):[],
  paths:s.branches.map(b=>b.points.map(p=>sub(p,b.points[0]))),
  mirrors:s.branches.map(b=>!!b.mirror),floor:s.floorZ,feet:s.flatFeet,drop:0};
}
export function scaleNeutral(q,k){
 if(!q)return;
 for(const p of [...q.paths.flat(),...q.legs])for(const j of axes)p[j]*=k;
 if(q.floor!=null)q.floor*=k;
 q.drop*=k;
}
function neutral(s){
 const q=s.quickPose;if(!q)return;
 if(!Array.isArray(q.paths)||q.paths.length!==q.count||q.paths.some((pts,i)=>s.branches[i]?.points.length!==pts.length)||
   s.branches.slice(q.count).some(b=>!Number.isInteger(b.twinOf)))throw Error('枝の構成が変わりました。元に戻してから姿勢を変更してください。');
 for(let i=q.count;i<s.branches.length;i++)rekey(s,'arm'+i,'arm'+s.branches[i].twinOf+'m');
 s.branches.length=q.count;
 moveParts(s,q.drop);
 for(const [i,b] of s.branches.entries()){
  for(const [j,p] of b.points.entries())p.splice(0,3,...add(b.points[0],q.paths[i][j]));
  b.mirror=q.mirrors[i];
 }
 for(const [i,foot] of q.legs.entries())s.blobs[5+i].splice(0,3,...add(s.blobs[0],foot));
 if(q.floor==null)delete s.floorZ;else s.floorZ=q.floor;
 if(q.feet==null)delete s.flatFeet;else s.flatFeet=q.feet;
 delete s.quickPose;
}
function bend(path,from,angles){
 // Use the measured lengths, including custom lengths and uniform resizes.
 const lengths=path.map((p,i)=>i?Math.hypot(...sub(p,path[i-1])):0);
 for(let i=from+1;i<path.length;i++){
  const p=path[i],v=angles(i),k=lengths[i]/Math.hypot(...v);
  p.splice(0,3,...axes.map(j=>path[i-1][j]+v[j]*k));
 }
}
// Animal shoulders begin inside the chest. Lead them past the cheek
// before lifting the paw, even when the head has been enlarged.
function liftPaw(s,path,wing,wave){
 const root=path[0],base=s.blobs[0],head=s.blobs[1];
 const span=path.slice(1).reduce((n,p,i)=>n+Math.hypot(...sub(p,path[i])),0);
 const space=wave&&!wing?path.at(-1)[3]*.43:0;
 const rim=Math.max(head[3]*.53+space,base[3]*.55,root[0]+span*.56);
 const end=rim+span*(wave&&!wing?.5:wave?.25:.45),height=span*(wing?.70:wave?1.13:.95);
 for(let i=1;i<path.length;i++){
  const t=i/(path.length-1);
  const x=t<=.5?root[0]+(rim-root[0])*t*2:rim+(end-rim)*(t*2-1);
  path[i].splice(0,3,x,root[1]-span*(wing?.25:.42)*Math.sin(Math.PI*t*.65),
   root[2]+height*t*t);
 }
}
function arms(s,pose,doll){
 const idx=doll?0:2,l=s.branches[idx],wing=bird(s);
 const limbs=pose==='wave'||pose==='walk'?[l,split(s,idx)]:[l];
 for(const [side,b] of limbs.entries()){
  const sign=side?-1:1;
  if(!doll&&(pose==='raise'||pose==='wave'&&!side)){
   liftPaw(s,b.points,wing,pose==='wave');continue;
  }
  bend(b.points,doll?1:0,i=>{
   const elbow=doll?i>3:i>1;
   if(pose==='raise'||pose==='wave'&&!side){
    return elbow?[pose==='wave'?-.29:.53,-.17,1]:[1,-.28,.72];
   }
   if(wing)return [sign*.58,pose==='walk'?-sign*.78:pose==='sit'?-.42:-.25,-1];
   const reach=pose==='walk'?-sign*(doll?.67:1.45):pose==='sit'?(doll?-.65:-1.08):-.4;
   return [sign*(doll?.28:.77),reach,-1];
  });
 }
}
function dollLegs(s,pose){
 if(pose==='sit'){
  const b=s.branches[1],hip=s.blobs[0];
  s.quickPose.drop=hip[2]-hip[5]*.435-(s.floorZ||0);moveParts(s,-s.quickPose.drop);
  bend(b.points,0,i=>[.025,-1,i===1?-.10:i===6?.28:0]);
  for(const [i,p] of s.blobs.slice(5,7).entries()){
   const end=b.points.at(-1);
   p.splice(0,3,(i?-1:1)*end[0],end[1]-p[4]*.10,end[2]+p[5]*.33);
  }
  s.flatFeet=true;
 }else if(pose==='walk'){
  const both=[s.branches[1],split(s,1)];
  for(const [i,b] of both.entries()){
   const sign=i?1:-1;
   bend(b.points,1,j=>[0,sign*(j<4?.4:.27),-1]);
   const p=s.blobs[5+i],end=b.points.at(-1);
   p.splice(0,3,end[0],end[1]-p[4]/7,end[2]-p[5]*.16);
  }
  const foot=s.blobs[5];
  s.quickPose.drop=foot[2]-foot[5]*.42-(s.floorZ||0);moveParts(s,-s.quickPose.drop);
  s.flatFeet=true;
 }else{
  s.quickPose.drop=s.blobs[5][5]*.082;
  moveParts(s,-s.quickPose.drop);s.flatFeet=true;
 }
}

function cubLegs(s,pose){
 const sit=pose==='sit',floor=s.floorZ??0;
 s.floorZ=floor;s.flatFeet=true;
 if(sit){
  const hip=s.blobs[0];
  s.quickPose.drop=hip[2]-hip[5]*.43-floor;moveParts(s,-s.quickPose.drop);
 }
 for(const [i,b] of s.branches.slice(0,2).entries()){
  const [base]=b.points,tip=b.points.at(-1),span=s.blobs[0][5],sign=i?1:-1;
  for(let j=1;j<b.points.length;j++){
   const p=b.points[j],t=j/(b.points.length-1);
   p[0]=base[0]+sign*t*span*(sit?.13:.035);
   p[1]=base[1]+t*span*(sit?-.58:pose==='walk'?(sign*.35-.09):-.065);
   p[2]=base[2]*(1-t)+(floor+tip[3]*.39)*t;
   if(bird(s)&&!sit&&pose!=='walk'){
    p[1]=base[1]+(j===3?-.25:j===2?-.02:0)*span;
    if(j===2)p[2]=floor+p[3]*.33;
   }
  }
 }
}
export function quickPose(s,name){
 if(!Object.hasOwn(poseNames,name)||!poseAvailable(s))throw Error('姿勢は関節や分割を設定する前の動物・人形の作例で選べます。');
 if((s.quickPose?.name??'stand')===name)return;
 bindRoots(s);attachLayers(s,organicProfile(s));neutral(s);
 if(name!=='stand'){
  s.quickPose={...snapshot(s),name};
  const doll=s.figureGuide==='stance';
  if(doll)dollLegs(s,name);else cubLegs(s,name);
  arms(s,name,doll);
 }
 bindRoots(s);organicProfile(s);
}
