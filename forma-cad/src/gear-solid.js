import * as R from 'replicad';
import {planGears,gearCurve} from './gear-pair.js';

export function makeGears(bodies,spec,emit,onProgress){
 const plan=planGears(spec);
 const {driver,follower}=plan.drive;
 if(bodies.has(driver)||bodies.has(follower))throw Error('歯車の部品IDが重複しています。');
 for(const [id,g] of [[driver,plan.a],[follower,plan.b]]){
  let gear,bore;
  try{
   onProgress?.({stage:(id===driver?'入力歯車':'出力歯車')+' '+g.z+' 歯の歯面を作成中…'});
   const profile=gearCurve(g,p=>R.draw(p));
   gear=profile.sketchOnPlane('XY').extrude(spec.thickness);
   if(g.bore){
    bore=R.makeCylinder(g.bore/2,spec.thickness+2,[0,0,-1]);
    const cut=gear.cut(bore);gear.delete();gear=cut;
   }
   if(spec.axis==='X')gear=gear.rotate(120,[0,0,0],[1,1,1]);
   if(spec.axis==='Y')gear=gear.rotate(-90,[0,0,0],[1,0,0]);
   gear=gear.translate(g.center);
   if(!(R.measureVolume(gear)>0))throw Error('歯車を立体化できません。歯数と穴径を確認してください。');
   emit(id,gear);
  }finally{gear?.delete();bore?.delete();}
 }
 return plan;
}
