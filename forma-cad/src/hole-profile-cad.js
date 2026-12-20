import * as R from 'replicad';
import {basisFor} from './frames.js';
import {holeSections,holeProfileRotation,validateHoleProfile} from './hole-profiles.js';
import {validateCounterbore} from './counterbore.js';

function profile({shape,r,half:a,w}){
 switch(shape){
 case 'slot':
  return R.draw([-a,-r]).lineTo([a,-r]).threePointsArcTo([a,r],[a+r,0])
   .lineTo([-a,r]).threePointsArcTo([-a,-r],[-a-r,0]).close();
 case 'tear':{
  const q=r/Math.SQRT2;
  return R.draw([q,q]).lineTo([0,2*q]).lineTo([-q,q])
   .threePointsArcTo([0,-r],[-r,0]).threePointsArcTo([q,q],[r,0]).close();
 }
 case 'window':{
  const x=Math.sqrt(r*r-w*w);
  return R.draw([-x,-w]).lineTo([x,-w]).threePointsArcTo([x,w],[r,0])
   .lineTo([-x,w]).threePointsArcTo([-x,-w],[-r,0]).close();
 }
 case 'square':return R.drawRectangle(2*r,2*r);
 case 'hex':{
  const h=r/Math.sqrt(3);
  return R.draw([2*h,0]).lineTo([h,r]).lineTo([-h,r]).lineTo([-2*h,0]).lineTo([-h,-r]).lineTo([h,-r]).close();
 }
 default:return R.drawCircle(r);
 }
}

export function shapedHoleSolid(f,fuse){
 validateHoleProfile(f);validateCounterbore(f);
 const {u,v,n}=basisFor(f),sign=Math.sign(f.depth),rot=holeProfileRotation(f);
 const xDir=u.multiplyScalar(Math.cos(rot)).addScaledVector(v,Math.sin(rot)).toArray();
 const tools=[];
 try{
  for(const p of holeSections(f)){
   // Overlap nested tools just inside the previous section. Never extend
   // the bottom of the recess or the end of a blind hole.
   const sketch=(z,r)=>{
    const origin=n.clone().multiplyScalar(sign*z).toArray().map((x,i)=>x+[f.x,f.y,f.z][i]);
    const plane=new R.Plane(origin,xDir,n.toArray());
    try{return profile({...p,r}).sketchOnPlane(plane);}
    finally{plane.delete?.();}
   };
   const lead=.001,length=p.end-p.start;
   if(p.endR!==undefined){
    const first=p.r-(p.endR-p.r)*lead/length;
    tools.push(sketch(p.start-lead,first).loftWith(sketch(p.end,p.endR),{ruled:true}));
   }else tools.push(sketch(p.start-lead,p.r).extrude(sign*(length+lead)));
  }
  return tools.length===1?tools[0].clone():fuse(tools);
 }finally{tools.forEach(tool=>tool.delete());}
}
