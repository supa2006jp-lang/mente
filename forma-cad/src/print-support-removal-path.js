import {inspectSupportRemoval} from './print-support-removal.js';
import {removalVector} from './print-support-directions.js';

export function inspectRemovalPath({moving,obstacles,first,second,distance},onProgress){
 if(!Number.isFinite(distance)||distance<.1||distance>300||!first)throw Error('最初の移動距離は0.1〜300 mmで指定してください');
 const sweep=(moving,d)=>inspectSupportRemoval({moving,obstacles,axis:d.axis,sign:d.sign,diagonal:d.diagonal},onProgress);
 const leg=sweep(moving,first);
 // Test the whole first stroke. Collision after the turn point doesn't block it.
 if(leg.firstContact!=null&&leg.firstContact<=distance+1e-6)
  return {...leg,stage:1,travel:distance};
 const vector=removalVector(leg);
 const shifted={...moving,vertices:moving.vertices.map((n,i)=>n+distance*vector[i%3])};
 let end;
 if(second)end=sweep(shifted,second);
 else{
  const {directions}=inspectSupportRemoval({moving:shifted,obstacles,allDirections:true,diagonals:true},onProgress);
  end=directions.filter(d=>d.state==='clear'&&Math.abs(removalVector(d).reduce((s,v,i)=>s+v*vector[i],0))<.999999)
   .sort((a,b)=>a.travel-b.travel)[0];
  if(!end)throw Error('1段目の後で向きを変えて抜ける経路を確認できません。最初の方向か距離を変えてください。');
 }
 return {...end,stage:2,first:{vector,distance},travel:distance+end.travel,
  contacts:end.contacts.map(c=>({...c,distance:c.distance+distance})),
  firstContact:end.firstContact==null?null:end.firstContact+distance,basis:'triangulated-two-translations'};
}

export function pathOffset(report,travel){
 const turn=report.first,vector=removalVector(report);
 if(!turn)return vector.map(n=>n*travel);
 return vector.map((n,i)=>turn.vector[i]*Math.min(travel,turn.distance)+n*Math.max(0,travel-turn.distance));
}
