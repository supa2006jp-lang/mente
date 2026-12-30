import {hasEars} from './organic-animals.js';

// Name, pitch, body height and setback, length, head Y/Z, front and rear
// shoulder stations followed by elbow, hock, heel and toe. Z is up.
export const fourPoses={
 upright:['二足に戻す'],
 stand:['四足で立つ',3,27,2,56,-26,43,
  [8,-14,27,13],[[9,-12,18,10],[9,-16,8,9],[9,-20,4,13]],
  [8.4,17,27,17],[[10,11,19,14],[10,17,10,10],[10,15,6,9.8],[10,11,5,13.7]]],
 lie:['伏せ',5,13,3,56,-26,29,
  [8,-13,15,14],[[10,-12,7,11],[10,-23,5,10],[10,-34,4,13.4]],
  [9,19,15,17],[[13,8,8,15],[14,21,6,11],[13,16,5,10],[13,9,5,14]]],
 sit:['お座り',-52,25,3,54,-14,51,
  [8,-7,33,14],[[9,-8,21,11],[9,-13,9,10],[9,-16,5,13]],
  [8,15,15,18],[[13,3,13,16],[13,10,6,13],[13,3,5,11],[13,-3,5,14]]],
 stretch:['伸び',26,23,2,58,-29,25,
  [8,-14,16,13],[[10,-15,9,11],[11,-27,6,10],[11,-41,5,13.6]],
  [8,19,31,17],[[10,13,23,14],[10,24,13,10],[10,25,6,10],[10,21,4,13.7]]]
};
const xyz=[0,1,2];
const valid=(a,n)=>Array.isArray(a)&&a.length===n&&a.every((v,i)=>Number.isFinite(v)&&Math.abs(v)<100000&&(i<3||v>0));
export function checkHome(s){
 const q=s.quad,h=q?.home;
 if(!hasEars(s)||!h||!Object.hasOwn(fourPoses,q.name)||q.name==='upright'||
    !valid(h.body,6)||!valid(h.head,3)||!valid(h.tail,6)||h.floor!=null&&!Number.isFinite(h.floor)||
    !Array.isArray(h.paths)||h.paths.length!==s.branches?.length||h.paths.length<3||h.paths.length>4||
    h.paths.some((p,i)=>!(Array.isArray(p)&&p.length>=2&&p.length<=32&&p.every(a=>valid(a,4)))||
     s.branches[i].anchor?.kind!=='blobs'||s.branches[i].anchor.i!==(i===3?5:0)))
  throw Error('四足の姿勢を復元できません。脚としっぽの接続先を確認してください。');
}
export function scaleHome(s,k){
 if(!s.quad)return;
 checkHome(s);
 const h=s.quad.home;
 for(const p of [h.body,h.head,h.tail,...h.paths.flat()])for(let j=0;j<p.length;j++)p[j]*=k;
 if(h.floor!=null)h.floor*=k;
}
export function poseFrame(s,info){
 if(!s.quad)return;
 checkHome(s);
 const angle=fourPoses[s.quad.name][1]*Math.PI/180,c=Math.cos(angle),t=Math.sin(angle);
 (info.blobFrames??=[])[0]=[[1,0,0],[0,c,t],[0,-t,c]];
}
export function neckLink(s,info){
 if(!s.quad)return;
 const [b,h]=info.ellipsoids,[,along]=info.blobFrames[0];
 const p=xyz.map(i=>b[i]-along[i]*b[4]*.3);
 const q=xyz.map(i=>h[i]*.78+p[i]*.22);
 const m=xyz.map(i=>(q[i]+p[i])/2);
 const d=Math.min(h[3]*.57,b[3]*.84),r=xyz.map(i=>d*.54+Math.abs(q[i]-p[i])/2);
 const v=xyz.map(i=>q[i]-p[i]),l=v.reduce((a,b)=>a+b*b,0)||1;
 info.motifs.push({bounds:[-1,1].map(sign=>xyz.map(i=>m[i]+sign*r[i])),blend:d*.18,distance:(x,y,z)=>{
  x-=p[0];y-=p[1];z-=p[2];
  const k=Math.max(0,Math.min(1,(v[0]*x+v[1]*y+v[2]*z)/l));
  return Math.hypot(x-v[0]*k,y-v[1]*k,z-v[2]*k)-d*(.5-.108*k);
 }});
}
const smooth=t=>Math.min(1,t*t*(3-2*t));
function torsoRim([,y,z],[x,Y,Z,w,d,h],axes){
 let dy=y-Y,dz=z-Z;
 if(axes)[dy,dz]=[axes[1][1]*dy+axes[1][2]*dz,axes[2][1]*dy+axes[2][2]*dz];
 return Math.sqrt(Math.max(0,1-(2*dy/d)**2-(2*dz/h)**2))*w*.5;
}
// Move the exposed part of a limb only. Roots, grasped props and toes
// intentionally lifted for a walk stay in their original frames.
export function correctPosture(s,info){
 const cfg=s.autoPose;if(!cfg)return;
 const human=s.figureGuide==='stance',animal=s.figureGuide==='cub';
 if((!animal&&!human)||typeof cfg.feet!=='boolean'||typeof cfg.arms!=='boolean'||!s.branches?.length)
  throw Error('姿勢の自動補正は動物・人形の作例で設定します。');
 const notes=info.poseFixes=[];
 const ground=info.floor??0,trunk=info.ellipsoids[human?2:0];
 const feet=cfg.feet&&s.quickPose?.name!=='walk';
 const seen=new Set();
 for(const t of info.tracks){
  const raw=+t.key.slice(3).replace(/m$/,''),b=s.branches[raw];
  if(!b)continue;
  const id=b.twinOf??raw,arm=id===(human?0:2);
  if(!arm&&!(human?id===1:id<2))continue;
  // Automatic ball-joint stock already sets these limbs at the floor or
  // shoulder. Do not report offsets that will be replaced by the joint rig.
  if(s.kit?.moving==='all'||s.kit?.moving===(arm?'arms':'legs'))continue;
  const p=t.path,end=p.at(-1),sign=(end[0]||p[0][0])<0?-1:1,side=sign<0?'左':'右';
  const holding=s.grasp||s.outfit?.prop&&(sign<0)===(s.outfit.hand==='left');
  if(arm&&holding)continue;
  if(feet&&(!arm||s.quad)){
   const foot=human?info.ellipsoids[sign<0?6:5]:end;
   if(foot&&!seen.has(foot)){
    seen.add(foot);
    const target=ground+(human?foot[5]*.41:foot[3]*.35),dz=target-foot[2];
    if(Math.abs(dz)>.05){
     for(let j=1;j<p.length;j++)p[j][2]+=dz*smooth(j/(p.length-1));
     foot[2]=target;
     notes.push({name:side+(s.quad?(arm?'前足':'後ろ足'):'足'),mm:dz,axis:'Z'});
    }
   }
  }
  if(cfg.arms&&arm&&!s.quad){
   const start=Math.ceil(p.length*.36);
   let delta=0;
   for(let j=start;j<p.length;j++){
    const row=p[j],edge=torsoRim(row,trunk);
    if(edge<=0)continue;
    const need=edge+row[3]*.24-(row[0]-trunk[0])*sign;
    delta=Math.max(delta,need/smooth(Math.min(1,j/((p.length-1)*.68))));
   }
   if(delta>.05){
    for(let j=1;j<p.length;j++)p[j][0]+=sign*delta*smooth(Math.min(1,j/((p.length-1)*.68)));
    notes.push({name:side+'腕',mm:sign*delta,axis:'X'});
   }
  }
 }
 if(feet){info.floor=ground;info.flatFeet=true;}
}
