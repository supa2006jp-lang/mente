import * as R from 'replicad';
import {threadFace,threadEnvelope,describeThread} from './drawing-thread-model.js';
import {drawingThreadParts,threadDisplaySettings,threadModeFor} from './drawing-thread-settings.js';
import {pipeThreadShape} from './pipe-thread-shape.js';
import {chamferScrewTip} from './free-screw.js';
import {drawingThreadGroups} from './drawing-thread-mode.js';
import {drawingMetricShape} from './drawing-metric-threads.js';
import {pipeProfile} from './pipe-thread.js';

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

function simplifiedStep(shape,step,rings){
 const {spec,description,mode}=step,info=threadFace(shape,step);
 if(!info)return;
 const {face,length}=info,{origin,normal}=face;
 const pipe=spec.profile===pipeProfile;
 const radii=new Set();
 const result=mode!=='parallel'?threadEnvelope(shape,face,length,description):
  pipe?pipeThreadShape(shape,face,spec,length,null,ringTool(face)):drawingMetricShape(shape,face,spec,length,radii);
 if(!result)return;
 if(radii.size)rings.push({internal:face.internal,diameter:2*face.radius,pitch:spec.pitch,radii:[...radii]});
 if(face.internal||!spec.tipChamfer)return result;
 try{
  const tip=origin.clone().addScaledVector(normal,face.fromTop?length:0);
  const radius=pipe ? spec.diameter/2+(spec.threadCylinderOffset||0):face.radius;
  return chamferScrewTip(result,radius,tip.toArray(),face.fromTop,spec.tipChamfer);
 }finally{result.delete();}
}

// If two thread families share one solid, an unchecked thread applied
// after a simplified one still needs to be present in the drawing.
function exactStep(shape,spec,run){
 const history=[{kind:'cadop',remove:[],outputs:[{id:spec.target,brep:shape.serialize()}]}];
 const output=run(history,spec).outputs.find(o=>o.id===spec.target);
 if(output?.brep)return R.deserializeShape(output.brep).asShape3D();
}

function drawingBody(features,steps,bodiesAt,rings,run){
 const first=steps[0],target=first.spec.target;
 const before=bodiesAt(first.source?.features??features.slice(0,first.index));
 let shape=before.get(target);
 before.delete(target);
 try{
  if(!shape)return;
  for(const step of steps){
   const next=step.exact?exactStep(shape,step.spec,run):simplifiedStep(shape,step,rings);
   if(!next)return;
   shape.delete();shape=next;
   for(const move of step.source?.transforms??[]){
    const angles=move.rotation??['X','Y','Z'].map(axis=>axis===(move.axis||'Z')?move.angle||0:0);
    for(const [i,angle] of angles.entries())if(angle){
     shape=shape.rotate(angle,move.rotation&&move.pivot||[0,0,0],[[1,0,0],[0,1,0],[0,0,1]][i]);
    }
    shape=shape.translate([move.x??0,move.y??0,move.z??0]);
   }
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
export function drawingThreadBodies(features,targets,bodiesAt,options,run,onProgress){
 const bodies=new Map(),pipe=[],metric=[],rings=[],threads=[],settings=threadDisplaySettings(options);
 const groups=drawingThreadGroups(features,targets),parts=drawingThreadParts(features,targets,groups);
 for(const part of parts){
  const {id}=part,group=groups.get(id);
  if(!group)continue;
  const steps=group.map(step=>{
   const mode=threadModeFor(settings,id,step.spec.profile);
   let description;
   try{description=describeThread(features,step,bodiesAt);}catch{ /* incomplete blank */ }
   if(description)threads.push(description);
   return {...step,mode,exact:mode==='exact',description};
  });
  const start=steps.findIndex(s=>!s.exact);
  const fail=message=>{part.reason=message;};
  const missing=steps.some(s=>!s.description);
  if(missing){
   part.incomplete=true;
   fail('ねじの位置を復元できません。一覧は確認できたねじだけを集計します。');
  }
  const active=steps.slice(start);
  if(start>=0&&!missing){
   try{
    if(!run&&active.some(s=>s.exact))throw Error();
    const profiles=[],shape=drawingBody(features,active,bodiesAt,profiles,run);
    if(!shape)throw Error();
    bodies.set(id,shape);
    for(const profile of profiles)rings.push({...profile,bodyId:id});
    if(active.some(s=>!s.exact&&s.spec.profile===pipeProfile))pipe.push(id);
    if(active.some(s=>!s.exact&&s.spec.profile==='metric60'))metric.push(id);
   }catch{fail('簡略化後の形状を確認できないため、元の形状で計算します。');}
  }
  for(const step of steps)if(step.description)step.description.mode=bodies.has(id)?step.mode:'exact';
 }
 if(parts.length)onProgress?.({stage:'ねじの表示方法と加工位置を確認しました',threadParts:parts,
  threadSummary:threads.map(({bodyId,mode,pitch,length})=>({bodyId,mode,pitch,length}))});
 return {bodies,pipe,metric,rings,threads,parts};
}

export function drawingPipeBodies(features,targets,bodiesAt){
 return drawingThreadBodies(features,targets,bodiesAt,{simplifyPipeThreads:true}).bodies;
}
