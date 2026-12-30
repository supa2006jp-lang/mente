import {organicProfile} from './organic-profile.js';
import {hangingEars} from './organic-wardrobe.js';
import {earAxes} from './organic-animals.js';
import {changeTarget,targetRanges} from './organic-target-controls.js';
import {faceState,changeFace} from './organic-face.js';
import {partIndex,sideIndex,splitAllowed} from './organic-side-edit.js';
import {unpair} from './organic-unpair.js';

export const bothSides=['left','right'];
const eyeFor=(s,which)=>faceState(s).eyes.find(a=>partIndex(a.center[0])===sideIndex(which))||faceState(s).eyes[0];
export function hasPair(s,id){
 if(!splitAllowed(s,id))return false;
 if(id!=='eyes')return true;
 const eyes=faceState(s).eyes;
 return eyes.some(a=>a.p.mirror)||new Set(eyes.map(a=>partIndex(a.center[0]))).size>1;
}
export function differs(s,id){
 if(!hasPair(s,id))return false;
 const a=targetRanges(s,id,'left'),b=targetRanges(s,id,'right');
 return a.some((r,i)=>r[2]!==b[i]?.[2]);
}
function rowScale(s,source){
 const size=q=>q.branches?.[0]?.points[0]?.[3];
 return size(s)&&size(source)?size(s)/size(source):1;
}
// Reapply just the controls of one part to the live rig. Never replace all
// blobs: e.g. a pose, global height and the current face must survive an ear reset.
export function restorePart(s,mesh,id,which,source,match=false){
 if(!source||!id)throw Error('調整する部分を選び直してください。');
 const both=hasPair(s,id),sides=which==='both'&&both&&differs(source,id)?bothSides:[which];
 const reference=match?structuredClone(source):source;
 const ratio=id==='eyes'&&s.figureGuide&&s.blobs?.[1]&&source.blobs?.[1]?
  s.blobs[1][3]/source.blobs[1][3]:rowScale(s,source);
 if(id==='mouth'&&!faceState(reference).mouth){
  s.regions=(s.regions||[]).filter(r=>!r.faceMouth);return;
 }
 for(const k of sides){
  const from=match?(k==='left'?'right':'left'):k;
  const rows=targetRanges(reference,id,from);
  if(!rows.length)throw Error('元の部位がありません。ひとつ戻すで確認してください。');
  if(id==='eyes'){
   if(k!=='both'&&faceState(s).eyes.some(a=>a.p.mirror))
    unpair(s,{partKeys:faceState(s).eyes.filter(a=>a.p.mirror).map(a=>a.key)});
   const ref=eyeFor(reference,from);
   const dst=eyeFor(s,k);
   const controls={size:(ref.q.size||ref.q.width)*ratio,height:(ref.q.faceShift||0)*ratio,
    gap:Math.abs(ref.center[0])*2*ratio,opening:ref.q.opening??1,bow:ref.q.bow??0,tilt:ref.q.tilt??0};
   for(const [key,value] of Object.entries(controls)){
    if(key==='gap'&&Math.abs(value-Math.abs(dst.center[0])*2)<1e-5||key==='height'&&value===(dst.q.faceShift||0))continue;
    changeFace(s,mesh,key,value,k==='both'?'both':dst.key);
   }
  }else{
   for(const [key,,v] of rows){
    const old=targetRanges(s,id,k).find(r=>r[0]===key);
    if(!old)continue;
    if(key.startsWith('direct-')){
     const [,kind,i,axis]=key.split('-');
     const get=t=>kind==='branch'?t.branches[+i].points.at(-1):t[kind][+i];
     get(s)[axis]=get(reference)[axis]*ratio;
    }else if(k==='both'&&both||old[2]!==v)changeTarget(s,mesh,id,key,v,k);
   }
  }
 }
 organicProfile(s);
}
function center(a,b){return a.slice(0,3).map((v,i)=>(v+b[i])/2);}
export function partAnchor(s,id,which='both'){
 const i=sideIndex(which),sign=i?1:-1,b=s.blobs||[],r=targetRanges(s,id,which);
 if(!r.length)return;
 const at=(pivot,edge,span,key=r[0][0])=>({pivot:pivot.slice(0,3),edge:edge.slice(0,3),span,control:r.find(v=>v[0]===key)});
 if(id==='ears'){
  const index=i?3:4,p=b[index],n=earAxes(s,index)[2],k=hangingEars(s)?-1:1;
  const tip=p.slice(0,3).map((x,j)=>x+n[j]*p[5]*.43*k);
  return at(which==='both'?center(b[3],b[4]):p,tip,which==='both'?Math.abs(p[0])*2+p[3]+p[5]*.4:p[5]);
 }
 if(id==='arms'||id==='legs'){
  const a=organicProfile(s),doll=s.figureGuide==='stance';
  const limbs=a.tracks.filter(t=>{
   const n=+t.key.slice(3).replace(/m$/,''),base=s.branches[n].twinOf??n;
   return doll?base===(id==='arms'?0:1):id==='arms'?base===2:base<2;
  }).map(t=>t.path);
  const path=limbs.find(p=>partIndex(p[0][0])===i)||limbs[0];
  if(!path)return;
  const tip=path.at(-1),p=center(path[0],tip);
  if(which==='both')p[0]=0;
  return at(p,tip,Math.max(10,...(which==='both'?limbs.flat():path).map(q=>Math.hypot(...q.slice(0,3).map((v,j)=>v-p[j]))*2)));
 }
 if(id==='eyes'||id==='mouth'||id==='nose'){
  const face=faceState(s);
  const q=id==='eyes'?eyeFor(s,which):id==='nose'?face.nose:face.mouth;
  const p=q?.center.slice()||[0,face.eyes[0].center[1],face.eyes[0].center[2]-9];
  const w=q?.q.size||q?.q.width||8;
  const edge=p.slice();
  if(id==='eyes'){
   edge[0]=sign*Math.abs(edge[0]);p[0]=which==='both'?0:edge[0];
   edge[0]+=sign*w*.5;
  }else if(id==='nose')edge[1]-=w*.25;
  else edge[0]+=w*.5;
  return at(p,edge,id==='eyes'&&which==='both'?2*Math.abs(edge[0])+w:2*w);
 }
 const [kind,idx]=id.split('-');
 const p=id==='head'?b[1]:id==='belly'?b[0]:id==='tail'?b[5]:kind==='branch'?s.branches[idx].points.at(-1):s[kind]?.[idx];
 if(!p)return;
 return at(p,[p[0]+p[3]*.48,p[1],p[2]],Math.max(...p.slice(3)));
}
