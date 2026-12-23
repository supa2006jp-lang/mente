import {drawingThreadReference,sameDrawingThread,validDrawingThreadReference} from './drawing-thread-annotations.js';

const tolerance=1e-4;
export const drawingThreadRimKinds=['bore','counterbore','shaft'];

function threadRims(view){
 const shafts=(view.threadShafts??[]).map(shaft=>({...shaft,kind:'shaft'}));
 const bores=(view.holeMachining??[]).flatMap(hole=>{
  if(!hole.thread)return [];
  const {center,radius,thread,counterbore}=hole;
  const bore={center,radius,thread,kind:'bore',hole};
  return counterbore?[bore,{...bore,radius:counterbore.radius,kind:'counterbore'}]:[bore];
 });
 return [...bores,...shafts];
}

// Chords rounded at a half-circle can shift the recovered arc center a little.
const arcCenterTolerance=radius=>Math.max(tolerance,Math.sqrt(2e-5*radius));

function rimMatchesArc(rim,arc){
 const distance=Math.hypot(rim.center[0]-arc.center[0],rim.center[1]-arc.center[1]);
 if(rim.kind!=='shaft')return distance<tolerance&&(Math.abs(rim.radius-arc.radius)<tolerance||
  rim.kind==='bore'&&rim.thread.adjustedDiameter!==undefined&&Math.abs(rim.thread.diameter/2-arc.radius)<tolerance);
 const depth=Math.max(rim.tipChamfer,rim.thread.pitch*(rim.thread.pipeSize ? .641 : .62));
 return distance<arcCenterTolerance(rim.radius)&&arc.radius>=rim.radius-depth-tolerance&&arc.radius<=rim.radius+tolerance;
}

function matchedRim(view,arc){
 const matches=threadRims(view).filter(rim=>rimMatchesArc(rim,arc));
 return matches.length===1?matches[0]:undefined;
}

// Rings introduced by the drawing profile are not additional diameters.
// Match only generated radii on the corresponding thread. Leave real
// concentric features (e.g. a counterbore) available for dimensioning.
export function simplifiedThreadRim(view,arc){
 if(!view.simplifiedThreadRings?.length||!arc)return;
 const rims=threadRims(view).filter(rim=>Math.hypot(rim.center[0]-arc.center[0],rim.center[1]-arc.center[1])<arcCenterTolerance(rim.radius));
 if(rims.some(rim=>Math.abs(rim.radius-arc.radius)<tolerance))return;
 const matches=rims.filter(rim=>{
  const {kind,thread}=rim;
  if(kind==='counterbore'||thread.pipeSize)return false;
  return view.simplifiedThreadRings.some(p=>p.bodyId===thread.bodyId&&p.internal===(kind==='bore')&&
   Math.abs(p.diameter-thread.diameter)<tolerance&&Math.abs(p.pitch-thread.pitch)<tolerance&&
   (p.internal?p.radii.some(r=>Math.abs(r-arc.radius)<tolerance):rimMatchesArc(rim,arc)));
 });
 if(matches.length===1)return matches[0];
}

function threadDimensionSize(rim){
 const {diameter,adjustedDiameter}=rim.thread,ref=drawingThreadReference(rim.thread);
 return {nominalDiameter:diameter,...(rim.thread.pipeSize?{pipeSize:rim.thread.pipeSize}:{}),...(adjustedDiameter===undefined?{}:{adjustedDiameter}),
  ...(validDrawingThreadReference(ref)?{threadRef:ref,threadRim:rim.kind}:{})};
}

export function drawingThreadBoreDimension(view,circle){
 if(!view.holeMachining?.some(hole=>hole.thread&&Math.abs(hole.radius-circle.radius)<tolerance&&
  Math.hypot(hole.center[0]-circle.center[0],hole.center[1]-circle.center[1])<tolerance))return;
 const rim=matchedRim(view,circle);
 if(rim?.kind==='bore'&&Math.abs(rim.radius-circle.radius)<tolerance){
  return {kind:'thread',...threadDimensionSize(rim)};
 }
}

export function drawingThreadDimensionTarget(view,{arc,threadShaft,point}){
 const direct=threadShaft?{...threadShaft,kind:'shaft'}:matchedRim(view,arc);
 const rim=direct??simplifiedThreadRim(view,arc);
 const {center}=rim??arc;
 const radius=direct?.kind==='bore'&&direct.thread.adjustedDiameter!==undefined?arc.radius:(rim??arc).radius;
 const offset=point.map((value,i)=>value-center[i]),length=Math.hypot(...offset);
 return {center,radius,arcPoint:length?center.map((value,i)=>value+radius*offset[i]/length):[center[0]+radius,center[1]],
  ...(rim?threadDimensionSize(rim):{})};
}

export function sameProjectedThreadRim(view,d){
 return projectedDrawingThreadRims(view,{threadRef:d.threadRef,threadRim:d.threadRim})[0]??null;
}

export const drawingThreadDimensionRefs=d=>d.threadRefs??(d.threadRef?[d.threadRef]:[]);

export function projectedDrawingThreadRims(view,d){
 if(!view||!d.threadRef)return [];
 const rims=threadRims(view).filter(rim=>rim.kind===d.threadRim);
 return drawingThreadDimensionRefs(d).map(ref=>{
  const matches=rims.filter(rim=>sameDrawingThread(ref,rim.thread));
  return matches.length===1?matches[0]:null;
 });
}

const specificationTolerance=1e-5;
const equalMeasure=(a,b)=>a===b||Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<specificationTolerance;
export function sameDrawingThreadHoleSpec(a,b){
 if(!a?.hole||!b?.hole)return false;
 const first=a.thread,second=b.thread;
 if(![first.diameter,first.pitch,first.length,second.diameter,second.pitch,second.length].every(value=>Number.isFinite(value)&&value>0))return false;
 return first.pipeSize===second.pipeSize&&['diameter','pitch','length','adjustedDiameter'].every(key=>equalMeasure(first[key],second[key]))&&
  equalMeasure(first.offset??0,second.offset??0)&&!!first.leftHand===!!second.leftHand&&
  !!a.hole.through===!!b.hole.through&&equalMeasure(a.hole.depth,b.hole.depth)&&equalMeasure(a.hole.radius,b.hole.radius);
}

export function restoreAdjustedThreadDimensions(views,dimensions){
 return dimensions.map(d=>{
  const view=views[d.view];
  if(d.kind!=='thread'||d.review||d.adjustedDiameter!==undefined||!view)return d;
  const rim=d.threadRef?sameProjectedThreadRim(view,d):matchedRim(view,d);
  if(rim?.thread.adjustedDiameter===undefined)return d;
  return {...d,...threadDimensionSize(rim)};
 });
}
