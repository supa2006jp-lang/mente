import * as R from 'replicad';
import {Matrix4,Vector3} from 'three';
import {applyPlacementMesh,capturePlacementMesh,compactPlacementBrep,rigidRotation,rigidReflection} from './placement-mesh.js';
import {alreadyCompact} from './project-compact.js';

// The descriptor is a hint from the document, never a trusted shape.
// Replay only known isometries against a private native copy. In particular,
// equal bounds, volume or face counts do not prove equal surface geometry.
function reproduce(source,p,expected){
 let shape=R.deserializeShape(source).asShape3D(),matrix;
 try{
  if(p.offset){
   shape=shape.translate(p.offset);
   matrix=new Matrix4().makeTranslation(...p.offset);
  }else if(p.axis){
   shape=shape.rotate(p.angle,p.origin,p.axis);
   matrix=rigidRotation(p.angle,p.origin,p.axis);
  }else if(p.normal){
   const n=new Vector3(...p.normal).normalize(),origin=new Vector3(...p.origin).addScaledVector(n,p.distance);
   const u=Math.abs(n.x)<.9?new Vector3(1,0,0):new Vector3(0,1,0);
   u.addScaledVector(n,-u.dot(n)).normalize();
   shape=shape.mirror(new R.Plane(origin.toArray(),u.toArray(),n.toArray()));
   matrix=rigidReflection(n.toArray(),origin.toArray());
  }else return;
  const candidate=shape.serialize();
  if(candidate===expected||compactPlacementBrep(candidate)===expected)return matrix;
 }finally{shape.delete();}
}

export function placementBatch(entries){
 if(!entries.some(e=>e.placement))return;
 const wanted=new Set(entries.map(e=>e.placement?.id).filter(Boolean)),sources=new Map();
 let remaining=16*1024*1024;
 return {
  remember(output,shape,mesh){
   if(!wanted.has(output.id)||output.displayMesh||!remaining||!alreadyCompact(output.brep))return;
   try{
    const item=capturePlacementMesh(shape,mesh);
    if(item&&item.size<=remaining){
     remaining-=item.size;
     sources.set(output.id,{brep:output.brep,item});
    }
   }catch(e){if(e instanceof WebAssembly.RuntimeError)throw e;}
  },
  tryMesh({placement,output},destination,summary){
   const source=placement&&sources.get(placement.id);
   if(!source||output.displayMesh||!alreadyCompact(output.brep))return;
   try{
    const matrix=reproduce(source.brep,placement,output.brep);
    if(matrix)return applyPlacementMesh(source.item,destination,matrix,summary);
   }catch(e){if(e instanceof WebAssembly.RuntimeError)throw e;}
  }
 };
}
