import {canDress,canRemodel} from './organic-wardrobe.js';
import {organicProfile} from './organic-profile.js';
import {attachLayer,followed} from './organic-follow.js';
import {hasEars,earAxes} from './organic-animals.js';
import {changeFace,faceState,frontSurface} from './organic-face.js';
import {colorRegions} from './organic-regions.js';

export function landmarks(s){
 return ['顔の左端','顔の右端','左目の中心','右目の中心','鼻先',...(hasEars(s)?['左耳の先','右耳の先']:[])];
}
const limit=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
function moveLayers(s,rows,delta){
 const info=organicProfile(s);
 for(const item of rows){
  const q={...followed(info,item)};
  q.center=q.center.map((v,i)=>v+delta[i]);
  delete q.pins;delete item.pins;
  Object.assign(item,q);attachLayer(info,item);
 }
}
// Use ratios, not photo pixels. Estimate camera roll from the eye line;
// facial markings stay bound to the skin, even on a sloped muzzle.
export function applyLandmarks(s,mesh,points){
 if(!canDress(s)||!canRemodel(s)||points.length!==landmarks(s).length||
    points.some(p=>p.length!==2||!p.every(Number.isFinite)))throw Error('順番にすべての印を付けてください。');
 const [l,r,a,b,n]=points;
 if(r[0]<=l[0]||b[0]<=a[0])throw Error('写真を正面から見た左、右の順で指定してください。');
 const roll=Math.atan2(b[1]-a[1],b[0]-a[0]),cs=Math.cos(roll),sn=Math.sin(roll);
 const u=([x,y])=>x*cs+y*sn,v=([x,y])=>x*sn-y*cs;
 const width=u(r)-u(l),sep=u(b)-u(a);
 if(width<5||sep<width*.14||sep>width*.81||v(a)<=v(n))throw Error('顔の幅、両目と鼻の位置を確認してください。');
 const head=s.blobs[1],k=head[3]/width,dx=(u(r)+u(l))/2,mid=(v(l)+v(r))/2;
 const eyeZ=head[2]+limit((v(a)-mid)*k,-head[5]*.09,head[5]*.19);
 const gap=limit(k*sep,head[3]*.22,head[3]*.63);
 const eyes=faceState(s).eyes;if(!eyes.length)throw Error('動物の目を表示してから合わせてください。');
 for(const eye of eyes){
  changeFace(s,mesh,'gap',gap,eye.key);
  changeFace(s,mesh,'height',eyeZ-eye.center[2]+(eye.q.faceShift||0),eye.key);
 }
 const nose=faceState(s).nose;
 if(nose){
  const x=head[0]+limit((u(n)-dx)*k,-head[3]*.095,head[3]*.095);
  const z=limit(eyeZ+(v(n)-v(a))*k,head[2]-head[5]*.24,eyeZ-head[5]*.085);
  const {cast}=frontSurface(mesh),at=cast(x,z);
  if(!at)throw Error('鼻の中心が顔から外れています。');
  const blob=s.blobs[2],delta=[x-nose.center[0],0,z-nose.center[2]];
  const rows=[nose.p,...(s.regions||[]).filter(p=>p.bundle&&p.bundle===nose.p.bundle||/鼻先|くちばし/.test(p.name))];
  // Move the supporting muzzle along with the ornament, not just the ink.
  const next=blob.slice(0,3).map((p,i)=>p+delta[i]);
  blob.splice(0,3,...next);
  moveLayers(s,[...new Set(rows)],delta);
 }
 if(hasEars(s)){
  const saved=(s.regions||[]).filter(p=>p.earPatch||/耳/.test(p.name||'')).map(p=>[p,followed(organicProfile(s),p)]);
  const shifts={};
  for(const [i,point] of [[4,points[5]],[3,points[6]]]){
   const sign=i===4?-1:1,b=s.blobs[i],axis=earAxes(s,i)[2];
   if((u(point)-dx)*sign<=0)throw Error('耳は正面で左、右の順に選んでください。');
   const tipX=head[0]+k*(u(point)-dx),tipZ=eyeZ+(v(point)-v(a))*k;
   const x=sign*(tipX-axis[0]*b[5]*.5-head[0]);
   const z=tipZ-axis[2]*b[5]*.5;
   const nx=head[0]+sign*limit(x,head[3]*.17,head[3]*.45);
   const nz=limit(z,head[2]+(s.animal==='dog'?-.04:.18)*head[5],head[2]+head[5]*.56);
   const sx=limit(nx-b[0],-b[3]*.17,b[3]*.17),sz=limit(nz-b[2],-b[5]*.31,b[5]*.16);
   shifts[i]=[sx,0,sz];b[0]+=sx;b[2]+=sz;
  }
  for(const [p,q] of saved){
   const trial=q.center[0]<head[0]?4:3;
   p.center=q.center.map((x,j)=>x+shifts[trial][j]);delete p.pins;attachLayer(organicProfile(s),p);
  }
 }
 organicProfile(s);colorRegions(s);
 return {gap,eyeZ};
}
