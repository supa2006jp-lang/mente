import {Vector3} from 'three';

export const axes=[[1,0,0],[0,1,0],[0,0,1]];
export function planeOf(s){
 const axis=s.plane?.normal??axes[0],offset=s.plane?.offset??0;
 if(!Array.isArray(axis)||axis.length!==3||!axis.every(Number.isFinite)||!Number.isFinite(offset)||Math.abs(offset)>20000)throw Error('対称面の法線と位置を確認してください。');
 const length=Math.hypot(...axis);
 if(length<1e-7||!Number.isFinite(length))throw Error('法線には方向を指定してください。');
 return {n:axis.map(v=>v/length),offset};
}
const rnd=x=>Math.round(x*1e7)/1e7;
export function side(s,row){
 const {n,offset}=planeOf(s);return n[0]*row[0]+n[1]*row[1]+n[2]*row[2]-offset;
}
export function slide(s,row,amount){
 const {n}=planeOf(s);return row.map((v,i)=>i<3?rnd(v+n[i]*amount):v);
}
export const mirrorRow=(s,row)=>slide(s,row,-2*side(s,row));
export const onPlane=(s,row)=>slide(s,row,-side(s,row));
export const onAxis=(s,row)=>Math.abs(side(s,row))<1e-5;
export const mirrorMatch=(s,a,b)=>mirrorRow(s,a).every((v,i)=>Math.abs(v-b[i])<1e-5);
export function mirrorVector(s,v){
 const n=new Vector3(...planeOf(s).n);
 return v.clone().addScaledVector(n,-2*v.dot(n));
}
// A point stores just its override. Intermediate stations interpolate the width
// ratio and the actual cross-section, including the transition back to a circle.
export function localSections(s,kind,pts){
 if(!s.pointSections)return;
 if(!pts?.some((_,i)=>s.pointSections[kind+'.'+i]))return;
 return pts.map((_,i)=>{
  const e=s.pointSections[kind+'.'+i];
  if(!e)return [s.section?.ratio??1,0,0,0];
  const {shape,roll=0,ratio=shape==='ellipse'?.65:1}=e;
  if(!['circle','ellipse','round','drop'].includes(shape)||!Number.isFinite(ratio)||ratio<.15||ratio>1||!Number.isFinite(roll)||Math.abs(roll)>360)
   throw Error('個別断面の種類、厚み（15〜100%）、角度（±360°）を確認してください。');
  return [shape==='circle'?1:ratio,shape==='round'?1:0,shape==='drop'?1:0,roll];
 });
}
export function profileFrames(path,section={},spec=null,overrides){
 const {ratio=1,roll=0,twist=0}=section;
 if(![ratio,roll,twist].every(Number.isFinite)||ratio<.15||ratio>1||Math.abs(roll)>360||Math.abs(twist)>720)throw Error('断面の厚みは15〜100％、傾きは±360°、ねじりは±720°です。');
 if(!path.length||ratio===1&&!overrides)return;
 const local=overrides&&path.map((_,i)=>{
  const x=(overrides.length-1)*i/(path.length-1),j=Math.floor(x),k=Math.min(j+1,overrides.length-1);
  const t=(x-j)**2*(3-2*(x-j));
  return overrides[j].map((v,m)=>v*(1-t)+overrides[k][m]*t);
 });
 const vertices=path.map(row=>new Vector3(...row)),dist=[0];
 for(let i=1;i<vertices.length;i++)dist.push(dist.at(-1)+vertices[i].distanceTo(vertices[i-1]));
 let width,previous;
 const frames=vertices.map((p,i)=>{
  const t=vertices[Math.min(i+1,path.length-1)].clone().sub(vertices[Math.max(0,i-1)]).normalize();
  if(!t.lengthSq())t.copy(previous||new Vector3(1,0,0));
  if(!previous)width=(Math.abs(t.z)<.95?new Vector3(0,0,1).cross(t):new Vector3(1,0,0));
  width.addScaledVector(t,-t.dot(width));
  if(width.lengthSq()<1e-12)width.copy(previous||new Vector3(0,1,0));
  width.normalize();previous=t;
  const angle=(roll+(local?.[i][3]||0)+twist*dist[i]/(dist.at(-1)||1))*Math.PI/180;
  return t.clone().cross(width).normalize().applyAxisAngle(t,angle);
 });
 if(spec?.symmetric&&path.some(p=>!onAxis(spec,p))){
  for(let i=0;i<frames.length/2;i++){
   const j=frames.length-1-i;
   if(i<j)frames[j]=mirrorVector(spec,frames[i]);
  }
 }
 return {ratio,frames:frames.map(f=>f.toArray()),...(local?{local}:{})};
}
export function branchFrames(rows,basis,section,overrides){
 if(!basis)return profileFrames(rows,section,null,overrides);
 if(!Array.isArray(basis)||basis.length!==3||basis.some(p=>!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)))throw Error('枝の断面方向を確認してください。');
 const v=basis.map(p=>new Vector3(...p));
 if(v.some((a,i)=>v.some((b,j)=>Math.abs(a.dot(b)-(i===j?1:0))>1e-5)))throw Error('枝の断面方向が直交していません。');
 const local=rows.map(p=>v.map(a=>a.dot(new Vector3(...p))));
 const profile=profileFrames(local,section,null,overrides);
 if(profile)profile.frames=profile.frames.map(f=>v.reduce((p,a,j)=>p.addScaledVector(a,f[j]),new Vector3()).toArray());
 return profile;
}
// The ellipse's thin axis follows the centreline. Interpolate its orientation
// within each small span, avoiding a frame flip at inflections.
export function spanField(a,b,profile,index){
 const r=a[3]/2,dr=b[3]/2-r;
 const len=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
 const [u,v,w]=[0,1,2].map(j=>(b[j]-a[j])/(len||1));
 const slope=Math.abs(dr)<len?dr/Math.sqrt(len*len-dr*dr):0;
 const start=profile?.frames[index-1],end=profile?.frames[index];
 const weight=profile?1/(profile.ratio*profile.ratio)-1:0;
 const p=profile?.local?.[index-1],q=profile?.local?.[index];
 return (x,y,z)=>{
  x-=a[0];y-=a[1];z-=a[2];
  const f=u*x+v*y+w*z,radial=Math.max(0,x*x+y*y+z*z-f*f);
  const t=Math.abs(dr)>=len?(dr>0?len:0):Math.max(0,Math.min(len,f+slope*Math.sqrt(radial)));
  const k=len?t/len:0;
  let extra=0;
  if(start){
   const dx=start[0]+(end[0]-start[0])*k,dy=start[1]+(end[1]-start[1])*k,dz=start[2]+(end[2]-start[2])*k;
   const normal=(x-u*t)*dx+(y-v*t)*dy+(z-w*t)*dz;
   const norm2=Math.max(1e-8,dx*dx+dy*dy+dz*dz);
   if(p){
    const scale=p[0]+(q[0]-p[0])*k,corner=p[1]+(q[1]-p[1])*k,drop=p[2]+(q[2]-p[2])*k;
    const thin=normal/Math.sqrt(norm2),y=thin/scale,y2=y*y;
    const x2=Math.max(0,radial-thin*thin),l2=(f-t)**2;
    const base=x2+y2,radius=r+(len?k*dr:Math.max(0,dr));
    const point=Math.max(0,Math.min(1,y/Math.max(radius,.001)));
    // The fourth-power superellipse rounds all corners. A positive thin
    // coordinate narrows the teardrop; reversing the roll reverses its tip.
    const d=base+corner*(Math.sqrt(x2*x2+y2*y2)-base)+drop*x2*((1-.77*point)**-2-1);
    return Math.sqrt(Math.max(0,d+l2))-radius;
   }
   extra=weight*normal*normal/norm2;
  }
  return Math.sqrt(radial+(f-t)**2+extra)-r-(len?k*dr:Math.max(0,dr));
 };
}
export function mirrorSweep(s,track){
 const profile=track.profile;
 return {...track,path:track.path.map(p=>mirrorRow(s,p)),profile:profile&&{
  ...profile,frames:profile.frames.map(n=>mirrorVector(s,new Vector3(...n)).toArray())
 }};
}
import {earAxes,hasEars} from './organic-animals.js';
export function mirroredBlobFrames(s,blobs){
 const ears=hasEars(s)&&s.ears;
 if(!s.symmetric&&!ears)return;
 return blobs.map((b,i)=>ears&&(i===3||i===4)?earAxes(s,i):s.symmetric&&!onAxis(s,b)&&blobs.slice(0,i).some(p=>mirrorMatch(s,p,b))?
  axes.map(a=>mirrorVector(s,new Vector3(...a)).toArray()):null);
}
