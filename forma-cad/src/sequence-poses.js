import {Matrix4} from 'three';
import {poseMatrix} from './motion-pose.js';

// Every step uses the assembly's world coordinates, matching inspectSequence.
export function poseSequence(steps,time){
 const matrices=new Map();
 for(let i=0;i<steps.length&&i<time;i++){
  const step=steps[i],delta=poseMatrix(step,Math.min(1,time-i));
  if(!delta)throw Error('動作の方向と回転軸を選び直してください。');
  for(const id of step.targets){
   const m=matrices.get(id)||new Matrix4();
   matrices.set(id,m.premultiply(delta));
  }
 }
 return matrices;
}
export function stopPositions(steps,reports){
 return reports.flatMap((r,i)=>r.first==null?[]:[i+r.first/(steps[i].angle??steps[i].travel)]);
}
