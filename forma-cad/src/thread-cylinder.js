import * as THREE from 'three';
import {basisFor} from './frames.js';

// A tap may move with its actual bore. Never accept a neighbouring cylinder
// merely because it happens to have the same diameter or face count.
export function followsTranslatedBore(before,after,original,spec,old,next){
 if(!original||!old?.internal||!next?.internal||Math.abs(old.radius-next.radius)>1e-5)return false;
 const delta=new THREE.Vector3(...spec.surfacePoint).sub(new THREE.Vector3(...original.surfacePoint));
 if(delta.lengthSq()<1e-14||Math.abs(delta.dot(old.normal))>.0001||
    old.origin.clone().add(delta).sub(next.origin).cross(next.normal).length()>.0001)return false;
 const onAxis=(f,c)=>{
  if(!f?.hole||f.suppressed||f.target!==spec.target||f.holeSlot||f.operation!=='cut'||
     Math.abs(f.diameter/2-c.radius)>.0001||Math.abs(basisFor(f).n.dot(c.normal))<1-1e-7)return false;
  const p=new THREE.Vector3(f.x,f.y,f.z).sub(c.origin);
  return p.clone().cross(c.normal).length()<.0001&&Math.abs(p.dot(c.normal))<=Math.abs(f.depth)+.001;
 };
 return before.some(f=>{
  if(!onAxis(f,old))return false;
  const moved=after.find(g=>g.id===f.id);
  return onAxis(moved,next)&&new THREE.Vector3(moved.x-f.x,moved.y-f.y,moved.z-f.z).distanceTo(delta)<.0001;
 });
}
export function threadCylinderInfo(base,surfacePoint){
 const point=new THREE.Vector3(...surfacePoint),faces=base.faces;
 try{for(const face of faces){
  if(face.geomType!=='CYLINDRE')continue;
  const surface=face.surface,cyl=surface.wrapped.Cylinder(),loc=cyl.Location(),axis=cyl.Axis(),dir=axis.Direction();
  try{
   const origin=new THREE.Vector3(loc.X(),loc.Y(),loc.Z()),normal=new THREE.Vector3(dir.X(),dir.Y(),dir.Z()),bounds=face.UVBounds;
   const delta=point.clone().sub(origin),v=delta.dot(normal),radius=cyl.Radius(),radial=delta.addScaledVector(normal,-v);
   if(Math.abs(radial.length()-radius)<.3&&v>=bounds.vMin-.1&&v<=bounds.vMax+.1){
    const n=face.normalAt(point.toArray());try{return {origin:origin.addScaledVector(normal,bounds.vMin),normal,radius,internal:new THREE.Vector3(...n.toTuple()).dot(radial)<0,height:bounds.vMax-bounds.vMin,fromTop:v>(bounds.vMin+bounds.vMax)/2};}finally{n.delete();}
   }
  }finally{dir.delete();axis.delete();loc.delete();cyl.delete();surface.delete();}
 }}finally{faces.forEach(f=>f.delete());}
 return null;
}
