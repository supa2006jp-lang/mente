import {Vector3,Triangle,Matrix4,Quaternion} from 'three';
import {sculptTree} from './sculpt-surface.js';
import {colorRegions} from './organic-regions.js';

export function trackInks(s,t,stroke){
 if(t.sculptColors===false||!s.regions?.length||['mask','refine','rebuild'].includes(stroke.brush))return;
 const ids=s.regions.filter(r=>!r.hidden&&r.follow!==false).map(r=>r.id);
 if(ids.length)stroke.dragInks=ids;
}
function frame(face){
 const n=face.getNormal(new Vector3()),x=face.b.clone().sub(face.a).normalize();
 return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,n.clone().cross(x),n));
}
// Transmit the displacement and rotation of the closest skin triangle, not
// the brush's requested delta. This respects the fold and protection limits.
// Mirrored twins have separate material frames for a one-sided gesture.
export function advect(s,before,after,stroke,previous){
 if(!stroke.dragInks?.length||!s.regions?.length||before.vertices===after.vertices)return previous;
 const current=colorRegions(s,true,previous),next={...previous};
 const tree=sculptTree(before),ids=tree.geometry.index.array;
 const at=(m,k)=>new Vector3().fromArray(m.vertices,ids[k]*3);
 const triangle=(m,j)=>new Triangle(at(m,j),at(m,j+1),at(m,j+2));
 for(const item of current){
  if(!stroke.dragInks.includes(item.id))continue;
  next[item.id]=item.tools.map(({origin,right,normal},side)=>{
   const p=new Vector3(...origin),hit=tree.closestPointToPoint(p,{});
   const keep=previous?.[item.id]?.[side]||null;
   if(!hit)return keep;
   const k=hit.faceIndex*3,src=triangle(before,k),dst=triangle(after,k);
   if(src.equals(dst)||dst.getArea()<1e-10)return keep;
   const bc=src.getBarycoord(hit.point,new Vector3());
   if(!bc)return keep;
   const q=frame(dst).multiply(frame(src).invert());
   const center=p.sub(hit.point).applyQuaternion(q).addScaledVector(dst.a,bc.x).addScaledVector(dst.b,bc.y).addScaledVector(dst.c,bc.z);
   const rotate=a=>new Vector3(...a).applyQuaternion(q).normalize().toArray();
   return {center:center.toArray(),normal:rotate(normal),right:rotate(right)};
  });
 }
 return next;
}
