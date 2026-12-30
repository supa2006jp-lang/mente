import * as R from 'replicad';
import {BoxGeometry,Vector3,Matrix4} from 'three';
import {Evaluator,SUBTRACTION} from 'three-bvh-csg';
import {meshCsgBrush} from './mesh-csg-data.js';
import {validCadShape} from './cad-shape-check.js';
import {supportNonDestructiveBoolean as clip} from './print-support-boolean.js';

// Solid cuts are deferred until proof/create. A thin slot must not disappear
// because the quick organic voxel pitch is larger than the nozzle clearance.
export function gapPreview(mesh,boxes){
 if(!boxes.length)return mesh;
 const op=new Evaluator(),all=[];
 const keep=b=>{all.push(b);return b;};
 op.useGroups=false;op.attributes=['position','normal'];
 const basis=new Matrix4();
 try{
  let current=keep(meshCsgBrush({positions:mesh.vertices,indices:mesh.triangles,matrix:basis.toArray()}));
  for(const box of boxes){
   const {along,normal,center,mm,length,depth}=box;
   const x=new Vector3(...along),z=new Vector3(...normal),y=z.clone().cross(x).normalize();
   basis.makeBasis(x,y,z).setPosition(...center);
   const block=new BoxGeometry(length,depth,mm).applyMatrix4(basis);
   const tool=keep(meshCsgBrush({positions:block.attributes.position.array,indices:Array.from(block.index.array),matrix:new Matrix4().toArray()}));
   block.dispose();
   current=keep(op.evaluate(current,tool,SUBTRACTION));current.updateMatrixWorld(true);
  }
  const g=current.geometry,start=g.drawRange.start,end=start+g.drawRange.count;
  const vertices=[],triangles=[],map=new Map();
  const idx=g.index?.array,pts=g.attributes.position;
  for(let j=start;j<Math.min(end,idx?.length??pts.count);j++){
   const k=idx?idx[j]:j;
   if(!map.has(k)){map.set(k,vertices.length/3);vertices.push(pts.getX(k),pts.getY(k),pts.getZ(k));}
   triangles.push(map.get(k));
  }
  if(!triangles.length)throw Error('すき間が広すぎます。');
  return {...mesh,vertices,triangles};
 }finally{
  for(const b of all){b.geometry.dispose();for(const m of [b.material].flat())m?.dispose();}
 }
}
export function cutGaps(body,boxes){
 let result=body.clone();
 try{
  for(const {normal,along,center,length,depth,mm} of boxes){
   const p=center.map((x,i)=>x-normal[i]*mm/2);
   const plane=new R.Plane(p,along,normal);
   const tool=R.drawRectangle(length,depth).sketchOnPlane(plane).extrude(mm);
   try{
    const next=clip('cut',result,tool);
    result.delete();result=next;
   }finally{tool.delete();}
  }
  const solids=result.solids;
  try{
   if(solids.length!==1||!validCadShape(result))throw Error('すき間で形が分かれました。残す根元を長くするか、範囲を小さくしてください。');
  }finally{solids.forEach(b=>b.delete());}
  const out=result;result=null;return out;
 }finally{result?.delete();}
}
