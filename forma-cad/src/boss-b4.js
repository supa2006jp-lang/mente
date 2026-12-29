// Size-matched with the R4 wolf's B4_NeckKey. X spans the arms, Y is the
// insertion direction, Z is the print thickness. Units are mm.
import * as R from 'replicad';
import {fuseSolid} from './solid-fuse.js';

import {B4,b4Settings} from './boss-b4-profile.js';
export {b4Settings} from './boss-b4-profile.js';

// The rounded slot bottoms are semicircles. Keep both pairs of arms in the
// same extrusion as the central web, including when exporting a replacement.
export function makeB4Key(){
 const half=B4.slot/2,tip=B4.length/2;
 const edge=[[3.10,5.72],[3.60,6.69],[3.60,7.35],[2.91,tip]];
 const reverse=edge.slice().reverse();
 let d=R.draw([3.10,-5.72]);
 for(const sign of [1,-1]){
  for(const [x,y] of edge)d=d.lineTo([sign*x,sign*y]);
  d=d.lineTo([sign*half,sign*tip]).lineTo([sign*half,sign*2.16])
   .threePointsArcTo([-sign*half,sign*2.16],[0,sign*(2.16-half)]).lineTo([-sign*half,sign*tip]);
  for(const [x,y] of reverse)d=d.lineTo([-sign*x,sign*y]);
 }
 return d.close().sketchOnPlane('XY',-B4.thickness/2).extrude(B4.thickness);
}

// A small entry relief, a parallel throat and an internal retention pocket.
// In the mask version the pocket ends before the bottom of the hole.
export function makeB4Socket(s,hold){
 const prism=(w,h,r,a,b)=>hold(R.drawRoundedRectangle(w,h,r).sketchOnPlane('XY',a).extrude(b-a));
 const [w,h,r,d]=s.entry,[cw,cr,start,end]=s.catch;
 const main=prism(s.width,s.height,s.r,-.15,s.depth);
 const entry=prism(w,h,r,-.25,d),recess=prism(cw,s.height,cr,start,end);
 return hold(fuseSolid(hold(fuseSolid(main,entry)),recess));
}

// A standalone flat key and a two-block trial use the identical production
// cutters. No need to change the model or print both large halves to test fit.
export function makeB4Sample(p){
 const settings=b4Settings(p),sample=p.testMode==='keySample';
 if(!sample&&p.testMode!=='keyOnly')throw Error('B4の出力内容を指定してください');
 const tmp=[],hold=s=>(tmp.push(s),s),parts=[];
 try{
  if(sample)for(const [i,s] of settings.sockets.entries()){
   const x=i*20,block=hold(R.makeBox([x,0,0],[x+16,14,11]));
   const tool=hold(makeB4Socket(s,hold).clone().rotate(180,[0,0,0],[1,0,0]).translate([x+8,7,11]));
   parts.push({role:'socket',key:String(i+1),shape:block.cut(tool)});
  }
  parts.push({role:'key',key:'1',shape:makeB4Key().translate([sample?43:B4.head/2,B4.length/2,B4.thickness/2])});
  return {parts,analysis:{b4:settings,count:parts.length,testMode:p.testMode}};
 }catch(e){parts.forEach(q=>q.shape.delete());throw e;}
 finally{tmp.reverse().forEach(s=>s.delete());}
}
