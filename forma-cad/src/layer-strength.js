import * as T from 'three';
import {sliceMesh} from './dual-slice.js';
import {partBounds} from './trial-core.js';
import {printOrientations} from './print-layout.js';

// Section moments along the transverse component of the load. Integrate the
// triangulated cap in its own frame so through holes and offsets count.
export function sectionValues(triangles){
 let area=0,s=0,second=0,lo=Infinity,hi=-Infinity;
 for(let i=0;i<triangles.length;i+=6){
  const [a,y,b,v,c,w]=triangles.slice(i,i+6);
  const t=Math.abs((b-a)*(w-y)-(c-a)*(v-y))/2;
  if(t<1e-12)continue;
  area+=t;s+=t*(a+b+c)/3;
  second+=t*(a*a+b*b+c*c+a*b+a*c+b*c)/6;
  lo=Math.min(lo,a,b,c);hi=Math.max(hi,a,b,c);
 }
 if(area<1e-8)return null;
 const mid=s/area,I=second-area*mid*mid;
 if(I<=1e-12)return null;
 return {area,mid,inertia:I,surface:Math.max(hi-mid,mid-lo)};
}
function unit(vec,label){
 const n=vec.length();if(!Number.isFinite(n)||n<1e-5)throw Error(label);
 return vec.multiplyScalar(1/n);
}
export async function screenLayers(part,{anchor,point,force,bed=[180,180,180],count=40},progress){
 const a=new T.Vector3(...anchor),delta=new T.Vector3(...point).sub(a),length=delta.length();
 const n=unit(delta,'固定位置と力をかける位置を離してください。');
 const f=unit(new T.Vector3(...force),'力の方向を指定してください。');
 const axial=f.dot(n),perp=f.clone().addScaledVector(n,-axial),lateral=perp.length();
 if(lateral<1e-7){
  perp.set(Math.abs(n.x)<.8?1:0,Math.abs(n.x)<.8?0:1,0);perp.addScaledVector(n,-perp.dot(n));
 }
 const u=perp.normalize(),v=n.clone().cross(u);
 const tr=new T.Matrix4().makeBasis(u,v,n).setPosition(a).invert();
 const g=new T.BufferGeometry(),local=[];
 g.setAttribute('position',new T.BufferAttribute(Float64Array.from(part.vertices),3));
 g.setIndex(new T.BufferAttribute(Uint32Array.from(part.triangles),1));
 try{
  for(let i=0;i<count;i++){
   if(i%4===0&&progress)await progress(i,count);
   const z=length*(i+.5)/count;
   const {triangles}=sliceMesh(g,tr,'XY',z);
   const values=sectionValues(triangles);
   if(!values)continue;
   const {area,inertia,mid,surface}=values;
   const bending=Math.abs(lateral*(length-z)+axial*mid)*surface/inertia;
   const shear=lateral/area,tension=Math.max(axial/area+bending,0);
   const strain=bending+Math.abs(axial)/area+shear;
   local.push({z,area,triangles,position:a.clone().addScaledVector(n,z).toArray(),strain,tension,shear});
  }
 }finally{g.dispose();}
 if(local.length<2)throw Error('断面が足りません。部品の両端を指定してください。');
 const scale=Math.max(...local.map(s=>s.strain));
 const {min,max}=partBounds(part),size=max.map((x,i)=>x-min[i]);
 const options=printOrientations.map(([up,label])=>{
  const axis='xyz'.indexOf(up[0]),c=Math.abs(n.getComponent(axis)),t=Math.abs(u.getComponent(axis));
  // Unit-load indicators, not material properties or a pass/fail criterion.
  const rows=local.map(s=>{
   const split=s.tension*c*c+s.shear*Math.min(1,c+t)*.5;
   return {...s,score:s.strain+split,split};
  });
  const worst=rows.reduce((p,q)=>q.score>p.score?q:p);
  const [x,y]=size.filter((_,i)=>i!==axis);
  const fits=size[axis]<=bed[2]+1e-5&&((x<=bed[0]&&y<=bed[1])||(y<=bed[0]&&x<=bed[1]));
  return {up,label,worst,rows,fits,index:worst.score/scale};
 }).sort((a,b)=>Number(b.fits)-Number(a.fits)||a.index-b.index);
 return {options,length,count,checked:local.length,step:length/count,toWorld:tr.invert(),direction:n.toArray()};
}

export function sectionOverlay(report,selected){
 const out=[],p=new T.Vector3();
 for(const row of selected.rows){
  if(row.score<.7*selected.worst.score&&row!==selected.worst)continue;
  const t=row.triangles,vertices=new Float32Array(t.length/2*3);
  for(let i=0;i<t.length;i+=2)p.set(t[i],t[i+1],row.z).applyMatrix4(report.toWorld).toArray(vertices,i/2*3);
  out.push({id:'section-'+row.z,vertices,triangles:Uint32Array.from({length:vertices.length/3},(_,i)=>i),tint:row===selected.worst?0xd92326:0xf69320,
   opacity:row===selected.worst?1:.52,pickable:false,flatColor:true});
 }
 return out;
}
