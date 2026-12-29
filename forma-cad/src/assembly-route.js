import * as R from 'replicad';
import {inspectAssemblyContact} from './assembly-contact.js';
import {checkMotion} from './part-workshop.js';

const vector=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
function solidBox(shape){const box=shape.boundingBox;try{return box.bounds;}finally{box.delete();}}

// The insertion route is sampled in reverse (withdrawal). This is a rigid
// body check, not a deformation, thread, strength or friction simulation.
export function inspectRoute(bodies,spec,progress){
 const {target,axis,diameter,travel,angle,hinge}=spec;
 if(!bodies.has(target)||bodies.size<2||!vector(axis)||axis.filter(n=>Math.abs(n)===1).length!==1||
  axis.some(n=>n!==0&&Math.abs(n)!==1)||!Number.isFinite(travel)||travel<=0||travel>10000||
  !Number.isFinite(diameter)||diameter<1||diameter>100||!Number.isFinite(angle)||Math.abs(angle)>360)
  throw Error('対象の部品・方向・検査寸法を確認してください。');
 const moving=bodies.get(target),limits=solidBox(moving);
 const center=limits[0].map((v,k)=>(v+limits[1][k])/2);
 const k=axis.findIndex(n=>n!==0),start=[...center];
 start[k]=limits[axis[k]>0?1:0][k]+axis[k]*.01;
 const others=new Map(bodies);others.delete(target);
 const probe=R.makeCylinder(diameter/2,30,start,axis);
 let tool;
 try{
  progress?.({stage:'工具・指のスペースを検査中…'});
  tool=inspectAssemblyContact(new Map([['access-probe',probe]]),others,{onProgress:progress,maxMs:2500}).report;
 }finally{probe.delete();}
 const run=(p,name)=>checkMotion(bodies,{type:'motionRangeCheck',targets:[target],value:0,refine:true,
  tolerance:.25,refineBudget:24,...p},event=>progress?.({stage:name+'　'+event.stage}));
 const insertion=run({motion:'slide',axisVector:axis,pivot:center,min:0,max:travel,samples:17},'差し込み経路');
 const actual=!!hinge&&vector(hinge.axis)&&vector(hinge.pivot)&&Math.hypot(...hinge.axis)>1e-8;
 const rotation=angle?run({motion:'rotate',axisVector:actual?hinge.axis:axis,pivot:actual?hinge.pivot:center,
  min:Math.min(0,angle),max:Math.max(0,angle),samples:13},'組み立て後の回転'):null;
 return {tool,insertion,rotation,usesHinge:actual,center,start,axis};
}
