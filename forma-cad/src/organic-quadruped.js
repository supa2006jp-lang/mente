import {hasEars} from './organic-animals.js';
import {organicProfile} from './organic-profile.js';
import {attachLayers} from './organic-follow.js';
import {poseAvailable,quickPose} from './organic-quick-pose.js';
import {bindRoots} from './organic-edit.js';
import {fourPoses,checkHome} from './organic-posture.js';

export function canWalk(s){
 return hasEars(s)&&!s.grasp&&!s.tailStand&&!s.kit?.moving&&!s.articulations?.length&&!s.joint&&!s.locks?.length&&
  (s.quad||poseAvailable(s))&&s.branches.length<=4;
}
const xyz=[0,1,2];
const diff=(a,b)=>xyz.map(j=>a[j]-b[j]);
function moveHead(s,p){
 const d=diff(p,s.blobs[1]);
 for(const b of s.blobs.slice(1,5))for(const j of xyz)b[j]=Math.round((b[j]+d[j])*1e10)/1e10;
}
function neutral(s){
 const q=s.quad;if(!q)return;
 checkHome(s);
 const {body,head,tail,paths,floor,flat}=q.home;
 moveHead(s,head);s.blobs[0]=body.slice();s.blobs[5]=tail.slice();
 for(const [j,b] of s.branches.entries()){
  b.points=structuredClone(paths[j]);
  b.anchor.offset=diff(b.points[0],s.blobs[b.anchor.i]);
 }
 if(floor==null)delete s.floorZ;else s.floorZ=floor;
 if(flat==null)delete s.flatFeet;else s.flatFeet=flat;
 delete s.quad;
}
function remember(s){
 return {body:s.blobs[0].slice(),head:s.blobs[1].slice(0,3),tail:s.blobs[5].slice(),
  paths:s.branches.map(b=>structuredClone(b.points)),floor:s.floorZ,flat:s.flatFeet};
}
// The chest, haunches and elbows use separate stations. Keep real editable
// points in the rig, including both ends of each paw. Never rotate the face.
export function walk(s,name){
 if(!canWalk(s)||!Object.hasOwn(fourPoses,name))throw Error('耳のある動物を選び、手の固定・しっぽの支え・関節を外してから姿勢を変えてください。');
 if((s.quad?.name??'upright')===name)return;
 if(s.quickPose)quickPose(s,'stand');
 bindRoots(s);attachLayers(s,organicProfile(s));neutral(s);
 if(name==='upright'){bindRoots(s);organicProfile(s);return;}
 const home=remember(s);
 s.quad={name,home};
 const {body:B,tail:T}=home,[cx,cy,,w,d,h]=B;
 const u=h/35,rx=w/34,v=d/30,ground=s.floorZ??0;
 const [,,H,Y,L,hy,hz,root,front,hind,back]=fourPoses[name];
 const pt=([x,y,z,width])=>[cx+rx*x,cy+u*y,ground+u*z,...(width?[width*u]:[])];
 const b=[...pt([0,Y,H]),w*.914,L*u,Math.min(36*u,Math.max(25*u,30*v))];
 s.blobs[0]=b;
 const head=s.blobs[1];
 moveHead(s,pt([0,hy,hz+Math.max(0,head[5]/u-36)*.28]));
 s.floorZ=ground;s.flatFeet=true;
 const foot=(i,dir,shape)=>{
  const a=s.branches[i];
  const k=Math.max(.74,Math.min(1.26,home.paths[i][0][3]/((i===2?12:15)*u)));
  a.points=shape.map(([x,y,z,width],j)=>{
   const p=pt([dir*x,y,z,width*k]);
   if(j===shape.length-1)p[2]=ground+p[3]*.338;
   return p;
  });
  a.anchor.offset=diff(a.points[0],b);
 };
 foot(0,-1,[hind,...back]);foot(1,1,[hind,...back]);foot(2,1,[root,...front]);
 const angle=fourPoses[name][1]*Math.PI/180,reach=L*.437;
 const base=pt([0,Y+Math.cos(angle)*reach,H+Math.sin(angle)*reach+1]);
 s.blobs[5]=[...base,...T.slice(3)];
 if(s.branches[3]){
  const t=s.branches[3];
  t.points=t.points.map(p=>{
   const [x,y,z]=diff(p,T);
   return [base[0]+x*.58,base[1]+y+Math.abs(x)*.48,Math.max(ground+p[3]*.38,base[2]+z),p[3]];
  });
  t.anchor.offset=diff(t.points[0],base);
 }
 if(s.outfit?.rest&&s.outfit.rest!=='sweep')delete s.outfit.rest;
 bindRoots(s);organicProfile(s);
}
