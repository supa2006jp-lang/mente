import * as R from 'replicad';
// Boxes are only a broad phase. The native solid distance decides whether the
// extending foot (including its root) actually enters the requested clearance.
export function footShapeClearance(blockers,{width,height,root,measure=R.measureDistanceBetween}){
 const obstacles=blockers.map(({shape,clearance=1,kind,id})=>{const box=shape.boundingBox;try{return {shape,clearance,kind,id,bounds:box.bounds.map(v=>[...v]),min:box.bounds[0].slice(0,2).map(v=>v-clearance),max:box.bounds[1].slice(0,2).map(v=>v+clearance)};}finally{box.delete();}}),cache=new Map();
 function obstacleReason(point,d,length,hits){
  const key=[...point,...d,length].join(',');if(cache.has(key))return cache.get(key);
  let foot,reason=null;
  try{foot=R.makeBox([-root,-width/2,0],[Math.max(0,length),width/2,height]).rotate(Math.atan2(d[1],d[0])*180/Math.PI,[0,0,0],[0,0,1]).translate([...point,0]);
   for(const obstacle of hits){const distance=measure(foot,obstacle.shape);if(!Number.isFinite(distance)||distance<0)throw Error('距離を確認できません');if(distance<=1e-6||distance<obstacle.clearance-1e-6){reason={reason:obstacle.kind||'part',obstruction:{kind:obstacle.kind||'part',id:obstacle.id,bounds:obstacle.bounds}};break;}}
  }catch{reason='unchecked';}finally{foot?.delete();}
  cache.set(key,reason);return reason;
 }
 return {obstacles,obstacleReason};
}
