import * as R from 'replicad';
import {threadCylinderInfo} from './thread-cylinder.js';
import {pipeThreadShape} from './pipe-thread-shape.js';
import {chamferScrewTip} from './free-screw.js';
import {drawingPipeGroups} from './drawing-thread-mode.js';

// The drawing alone can use a revolved profile instead of resolving hundreds
// of occlusions on a swept B-spline. Keep pitch, 55° flanks, runout, nominal
// diameters and the end chamfer. This is not a manufacturing tool.
function ringTool({fromTop,internal}){
 return (size,length,leftHand,shift)=>{
  const {height:h,pitch:p}=size,major=size.diameter/2+shift;
  const rise=h*Math.tan(27.5*Math.PI/180),flat=(p/2-rise)/2;
  const first=internal?major-h:major,other=internal?major:major-h;
  const contour=[[first,0]];
  for(let t=0;t<length;t+=p){
   for(const [dz,r] of [[flat,first],[p/2-flat,other],[p/2+flat,other],[p-flat,first]]){
    const z=t+dz;
    if(z>=length-1e-6){
     const [prev,at]=contour.at(-1);
     contour.push([prev+(r-prev)*Math.min(1,(length-at)/(z-at)),length]);
     break;
    }
    contour.push([r,z]);
   }
   if(contour.at(-1)[1]===length)break;
  }
  if(contour.at(-1)[1]<length)contour.push([first,length]);
  const end=fromTop?length:0;
  let sketch=R.draw([0,end]);
  for(const [r,z] of contour)sketch=sketch.lineTo([r,fromTop?length-z:z]);
  return sketch.lineTo([0,length-end]).close().sketchOnPlane('XZ').revolve([0,0,1]);
 };
}

function simplifiedStep(shape,{spec,output}){
 const face=threadCylinderInfo(shape,spec.surfacePoint);
 if(!face||typeof output.threadSource?.spec?.threadInternal==='boolean'&&
    face.internal!==output.threadSource.spec.threadInternal)return;
 const {origin,normal,height}=face;
 const a=normal.toArray(),axis=a.reduce((i,v,j)=>Math.abs(v)>Math.abs(a[i])?j:i,0);
 if(a[axis]<0){origin.addScaledVector(normal,height);normal.negate();face.fromTop=!face.fromTop;}
 const length=spec.fullLength?height:spec.length,offset=spec.fullLength?0:Number(spec.offset||0);
 if(!Number.isFinite(length+offset)||offset<0||length<=0||length+offset>height+.001||
    !(spec.pitch>0)||length/spec.pitch>100.00001)return;
 origin.addScaledVector(normal,face.fromTop?height-offset-length:offset);
 const result=pipeThreadShape(shape,face,spec,length,null,ringTool(face));
 if(face.internal||!spec.tipChamfer)return result;
 try{
  const tip=origin.clone().addScaledVector(normal,face.fromTop?length:0);
  return chamferScrewTip(result,spec.diameter/2+(spec.threadCylinderOffset||0),tip.toArray(),face.fromTop,spec.tipChamfer);
 }finally{result.delete();}
}

function drawingBody(features,id,steps,bodiesAt){
 const before=bodiesAt(features.slice(0,steps[0].index));
 let shape=before.get(id);
 before.delete(id);
 try{
  if(!shape)return;
  for(const step of steps){
   const next=simplifiedStep(shape,step);
   if(!next)return;
   shape.delete();shape=next;
  }
  const bounds=steps.at(-1).output.shapeMetrics?.bounds;
  if(bounds){
   const box=shape.boundingBox;
   try{const coords=box.bounds.flat();if(bounds.flat().some((v,i)=>Math.abs(v-coords[i])>.001))return;}
   finally{box.delete();}
  }
  const result=shape;shape=null;return result;
 }finally{shape?.delete();before.forEach(other=>other.delete());}
}

// The caller owns the temporary shapes. Thread annotation and feature
// survival checks always use the original, unmodified solid.
export function drawingPipeBodies(features,targets,bodiesAt){
 const replacements=new Map();
 for(const [id,steps] of drawingPipeGroups(features,targets)){
  try{
   const shape=drawingBody(features,id,steps,bodiesAt);
   if(shape)replacements.set(id,shape);
  }catch{ /* A partial or legacy history can still use the original B-rep. */ }
 }
 return replacements;
}
