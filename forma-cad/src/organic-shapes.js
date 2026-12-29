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
export function profileFrames(path,section={},spec=null){
 const {ratio=1,roll=0,twist=0}=section;
 if(![ratio,roll,twist].every(Number.isFinite)||ratio<.15||ratio>1||Math.abs(roll)>360||Math.abs(twist)>720)throw Error('断面の厚みは15〜100％、傾きは±360°、ねじりは±720°です。');
 if(!path.length||ratio===1)return;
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
  const angle=(roll+twist*dist[i]/(dist.at(-1)||1))*Math.PI/180;
  return t.clone().cross(width).normalize().applyAxisAngle(t,angle);
 });
 if(spec?.symmetric&&path.some(p=>!onAxis(spec,p))){
  for(let i=0;i<frames.length/2;i++){
   const j=frames.length-1-i;
   if(i<j)frames[j]=mirrorVector(spec,frames[i]);
  }
 }
 return {ratio,frames:frames.map(f=>f.toArray())};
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
 return (x,y,z)=>{
  x-=a[0];y-=a[1];z-=a[2];
  const f=u*x+v*y+w*z,radial=Math.max(0,x*x+y*y+z*z-f*f);
  const t=Math.abs(dr)>=len?(dr>0?len:0):Math.max(0,Math.min(len,f+slope*Math.sqrt(radial)));
  const k=len?t/len:0;
  let extra=0;
  if(start){
   const dx=start[0]+(end[0]-start[0])*k,dy=start[1]+(end[1]-start[1])*k,dz=start[2]+(end[2]-start[2])*k;
   const normal=(x-u*t)*dx+(y-v*t)*dy+(z-w*t)*dz;
   extra=weight*normal*normal/Math.max(1e-8,dx*dx+dy*dy+dz*dz);
  }
  return Math.sqrt(radial+(f-t)**2+extra)-r-(len?k*dr:Math.max(0,dr));
 };
}
export function mirrorSweep(s,track){
 const profile=track.profile;
 return {...track,path:track.path.map(p=>mirrorRow(s,p)),profile:profile&&{
  ratio:profile.ratio,frames:profile.frames.map(n=>mirrorVector(s,new Vector3(...n)).toArray())
 }};
}
export function mirroredBlobFrames(s,blobs){
 if(!s.symmetric)return;
 return blobs.map((b,i)=>!onAxis(s,b)&&blobs.slice(0,i).some(p=>mirrorMatch(s,p,b))?
  axes.map(a=>mirrorVector(s,new Vector3(...a)).toArray()):null);
}
