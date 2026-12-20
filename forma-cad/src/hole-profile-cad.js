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
   const origin=n.clone().multiplyScalar(sign*(p.start-.001)).toArray().map((x,i)=>x+[f.x,f.y,f.z][i]);
   const plane=new R.Plane(origin,xDir,n.toArray());
   try{tools.push(profile(p).sketchOnPlane(plane).extrude(sign*(p.end-p.start+.001)));}
   finally{plane.delete?.();}
  }
  return tools.length===1?tools[0].clone():fuse(tools);
 }finally{tools.forEach(tool=>tool.delete());}
}
