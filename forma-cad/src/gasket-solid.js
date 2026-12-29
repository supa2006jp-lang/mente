import * as R from 'replicad';
import {gasketPlan} from './gasket-plan.js';

function annulus(info,extra,lip=0){
 const {ring,r,width,span,h,origin,u,n,depth}=info;
 function side(d,over){
  const top=origin.map((x,i)=>x+n[i]*(lip+over));
  const profile=ring?R.drawCircle(r+d):R.drawRoundedRectangle(span+2*d,h+2*d,r+d);
  return profile.sketchOnPlane(new R.Plane(top,u,n)).extrude(-depth-extra-lip-2*over);
 }
 let out,inner;
 try{out=side(width/2,0);inner=side(-width/2,.1);return out.cut(inner);}
 finally{out?.delete();inner?.delete();}
}
export function makeGasket(body,spec,emit){
 if(!body)throw Error('溝を入れる部品を選んでください。');
 const g=gasketPlan(spec);
 if(g.fill>=1)throw Error('線材の断面が溝に収まりません。溝幅を広げるか、つぶし率を下げてください。');
 let proof,check,cutter,result;
 try{
  proof=annulus(g,spec.floor);check=body.intersect(proof);
  const inside=Math.abs(R.measureVolume(check)),want=g.length*g.width*(g.depth+spec.floor);
  if(!Number.isFinite(inside)||Math.abs(inside-want)>Math.max(1e-5,want*2e-6))
   throw Error('溝が面の外・他の穴に抜けるか底厚が足りません。平面、位置、寸法を確認してください。');
  cutter=annulus(g,0,.05);result=body.cut(cutter);
  const removed=R.measureVolume(body)-R.measureVolume(result);
  if(!Number.isFinite(removed)||Math.abs(removed-g.volume)>Math.max(1e-5,g.volume*2e-6))throw Error('溝の形状を確認できません。別の面を指定してください。');
  emit(spec.target,result);
  return {...g,removed};
 }finally{for(const x of [proof,check,cutter,result])x?.delete();}
}
