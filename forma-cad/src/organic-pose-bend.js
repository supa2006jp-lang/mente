import {dimensions} from './organic-articulation-plan.js';

// Sign refers to the first joint axis, in the local frame of the part.
// Positive rotation tips the distal segment towards the socket opening.
export const hinge=p=>['elbow','knee'].includes(p?.joint?.spec.kind);
export function bendCaption(p,sign){
 const facing=dimensions(p.joint.spec).facing;
 const names={x:['左','右'],y:['手前','奥'],z:['下','上']};
 const i=Number((facing[1]==='+')===(sign>0));
 return names[facing[0]][i]+'へ（'+(i?'＋':'−')+facing[0].toUpperCase()+'）';
}
export function readLimits(parts,map={}){
 if(!map||typeof map!=='object'||Array.isArray(map)||Object.entries(map).some(([k,v])=>![1,-1].includes(v)||!parts.some(p=>p.key===k&&hinge(p))))
  throw Error('肘・膝の曲げる向きを選び直してください。');
 return {...map};
}
export function checkLimits(parts,angles,limits){
 for(const [key,sign] of Object.entries(limits||{})){
  if((angles[key]?.[0]||0)*sign<-.00001){
   const p=parts.find(q=>q.key===key);
   throw Error('「'+p.name+'」の曲げる向きが逆です。角度を0°に戻すか、「可動域」で向きを変更してください。');
  }
 }
}
export const clampBend=(angle,sign)=>sign&&angle*sign<0?0:angle;

// A saved foot lock already records which solution of the two-link
// problem was used. Preserve that branch when the local rule is unset.
export function lockedBends(parts,angles,limits){
 checkLimits(parts,angles,limits);
 const result={...limits};
 for(const p of parts)if(hinge(p)){
  const angle=angles[p.key]?.[0]||0;
  if(!result[p.key]&&Math.abs(angle)>.00001)result[p.key]=Math.sign(angle);
 }
 return result;
}
