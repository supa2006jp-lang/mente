export function reversePass(spec,id){
 const {moving,wire,axisVector,pivot,motion,amount,gap}=spec;
 // In the lid's local frame the cable sweeps through the inverse pose.
 return {type:'motionRelief',id,sourceBody:wire,target:moving,axisVector,clearance:gap,motion,
  ...(motion==='rotate'?{origin:pivot,angle:-amount}:{travel:-amount})};
}
export function pinchStatus(row,gap){
 return !row.complete?'unknown':row.status==='interference'?'hit':row.status==='contact'||row.distance+1e-6<gap?'close':'ok';
}
