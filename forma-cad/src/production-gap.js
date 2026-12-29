import * as R from 'replicad';
import {closestCadPoints} from './assembly-contact.js';
import {selectedCadFaces} from './face-pull.js';
import {cadMesh} from './cad-mesh.js';

const mid=(p,q)=>p.map((x,i)=>(x+q[i])/2);
function panels(face){
 const {vertices:v,triangles:t}=cadMesh(face,{tolerance:.012,angularTolerance:.12});
 let panels=[];
 const point=i=>[v[3*i],v[3*i+1],v[3*i+2]];
 for(let i=0;i<t.length;i+=3)panels.push([point(t[i]),point(t[i+1]),point(t[i+2])]);
 if(!panels.length)throw Error('面の形を取得できません。');
 while(panels.length<320){
  panels=panels.flatMap(([a,b,c])=>{
   const d=mid(a,b),e=mid(a,c),f=mid(b,c);
   return [[a,d,e],[d,b,f],[e,f,c],[d,f,e]];
  });
 }
 return panels;
}
function sample(face,point,other,solid){
 let p=R.makeVertex(point);
 try{
  if(face.geomType!=='PLANE'){
   const closest=closestCadPoints(p,face);
   if(!closest.points)throw Error('曲面上に測定点を投影できません。');
   const next=R.makeVertex(closest.points[1]);p.delete();p=next;
  }
  const distance=R.measureDistanceBetween(p,other);
  if(!Number.isFinite(distance))throw Error('すき間を計算できません。');
  if(distance<1e-6)return 0;
  return R.measureDistanceBetween(p,solid)<1e-7?-distance:distance;
 }finally{p.delete();}
}
export function gapMap(bodies,{faceA,faceB},progress){
 const a=bodies.get(faceA?.bodyId),b=bodies.get(faceB?.bodyId);
 if(!a||!b||a===b)throw Error('違う部品の面を1つずつ選びます。');
 let first,second;
 try{
  [first]=selectedCadFaces(a,[faceA]);[second]=selectedCadFaces(b,[faceB]);
  const nearest=closestCadPoints(first,second);
  const cells=panels(first),points=new Float64Array(cells.length*9),values=new Float64Array(cells.length);
  let low=Infinity,high=-Infinity;
  for(const [i,[p,q,r]] of cells.entries()){
   if(i%100===0)progress?.({stage:'指定面のすき間を測定中',current:i+1,total:cells.length});
   const center=p.map((x,k)=>(x+q[k]+r[k])/3);
   const v=sample(first,center,second,b);
   points.set([...p,...q,...r],9*i);values[i]=v;low=Math.min(low,v);high=Math.max(high,v);
  }
  return {nearest,points,values,low,high};
 }finally{first?.delete();second?.delete();}
}
