import * as THREE from 'three';
export function coilOpeningLimit(q){return q.neckLength/q.pitch+1;}
export function coilOpening(q,value){
 const turns=Number(value),max=coilOpeningLimit(q);if(!Number.isFinite(turns)||turns<0||turns>max+1e-8)throw Error('開く回転数は0〜'+max.toFixed(2)+'回転で指定してください');
 return {turns,max,angle:(q.leftHand?-1:1)*turns*Math.PI*2,travel:turns*q.pitch};
}
// Geometry is in world coordinates; rotate about the cylinder axis at its origin.
export function coilOpeningTransform(q,value){const opening=coilOpening(q,value),axis=new THREE.Vector3(...q.axis).normalize(),origin=new THREE.Vector3(...q.origin),quaternion=new THREE.Quaternion().setFromAxisAngle(axis,opening.angle),position=origin.clone().sub(origin.clone().applyQuaternion(quaternion)).addScaledVector(axis,opening.travel);return {...opening,position,quaternion};}

// Preview geometry is already in the source pose. Always compute a fresh
// mapping from it to the requested pose to avoid accumulating roundoff.
export function coilViewTransforms(q,spec){
 const frames=q?.coilViewFrames;
 if(!frames)return null;
 const matrix=data=>new THREE.Matrix4().fromArray(data);
 const beside=spec.jointPose==='分けて並べる',slider=spec.jointPose==='開閉スライダー';
 const body=matrix(beside?frames.bed:frames.closed);
 let lid;
 if(beside)lid=matrix(frames.flatLid);
 else if(spec.flipLidToGrid&&!slider)lid=matrix(frames.flipped);
 else{
  const opening=coilOpening(q,slider?spec.jointOpenTurns:spec.jointPose==='1回転開く'?1:0);
  lid=body.clone().multiply(new THREE.Matrix4().makeRotationZ(opening.angle).setPosition(0,0,opening.travel));
 }
 return [body,lid].map((m,i)=>m.multiply(matrix(frames.source[i]).invert()));
}
