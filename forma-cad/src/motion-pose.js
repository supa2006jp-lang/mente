import {Matrix4,Vector3} from 'three';

// Use the same normalized world axis and signed displacement as the CAD sweep.
// Only the viewport object changes while the user is scrubbing.
export function poseMatrix({motion,origin,axisVector,angle,travel},progress){
 const valid=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
 if(!valid(axisVector)||Math.hypot(...axisVector)<1e-7||!Number.isFinite(progress))return null;
 const axis=new Vector3(...axisVector).normalize(),t=Math.max(0,Math.min(1,progress));
 if(motion==='slide'&&Number.isFinite(travel))return new Matrix4().makeTranslation(...axis.multiplyScalar(travel*t).toArray());
 if(motion!=='rotate'||!valid(origin)||!Number.isFinite(angle))return null;
 return new Matrix4().makeTranslation(...origin)
  .multiply(new Matrix4().makeRotationAxis(axis,angle*t*Math.PI/180))
  .multiply(new Matrix4().makeTranslation(...origin.map(x=>-x)));
}
