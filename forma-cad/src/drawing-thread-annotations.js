import {adjustedDrawingThreadLabel} from './drawing-dimensions.js';
import {drawingLeaderLayout} from './drawing-leaders.js';
import {drawingModelPoint,drawingPaperPoint,drawingPointOmitted} from './drawing-break.js';

const mm=value=>Number(value.toFixed(4));
const designation=thread=>thread.pipeSize?'G '+thread.pipeSize:'M'+mm(thread.diameter)+'×'+mm(thread.pitch);
const hand=thread=>thread.leftHand?'左ねじ':'右ねじ';
const pitch=thread=>'ピッチ '+mm(thread.pitch)+' mm';
const adjustedBore=thread=>thread.adjustedDiameter===undefined?'':adjustedDrawingThreadLabel(
 Number(thread.adjustedDiameter.toFixed(3)),thread.diameter,thread.pipeSize);

export function drawingThreadTableText(thread){
 const bore=adjustedBore(thread);
 return (bore?bore+'\n'+pitch(thread):designation(thread))+' / '+mm(thread.length)+' mm / '+hand(thread);
}
export function drawingThreadNoteText(thread){
 const bore=adjustedBore(thread),size=bore?bore+'\n'+pitch(thread):designation(thread);
 return size+'\nねじ深さ '+mm(thread.length)+' mm · '+hand(thread)+
  (thread.offset?'\n入口から '+mm(thread.offset)+' mm':'');
}

export function drawingThreadReference({id,bodyId,end}){
 return {id,bodyId,end};
}

export function validDrawingThreadReference(ref,allowSide=false){
 return ref===undefined||ref&&[ref.id,ref.bodyId].every(id=>typeof id==='string'&&id.length>0&&id.length<=100)&&
  (['low','high'].includes(ref.end)||allowSide===true&&ref.end==='side');
}

export function sameDrawingThread(a,b){
 return a&&b&&a.id===b.id&&a.bodyId===b.bodyId&&a.end===b.end;
}

export function drawingThreadLeader(view,hole,at){
 const radius=hole.counterbore?.radius??hole.radius;
 const x=at[0]-hole.center[0],y=at[1]-hole.center[1],dist=Math.hypot(x,y);
 const direction=dist>1e-6?[x/dist,y/dist]:[1,0];
 return {view,anchor:hole.center.map((n,i)=>n+radius*direction[i]),at,text:drawingThreadNoteText(hole.thread),
  threadRef:drawingThreadReference(hole.thread)};
}

const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const delta=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const centreAt=(s,f)=>s.p.map((n,i)=>n+s.axis[i]*(s.start+f*(s.stop-s.start)));
const inSight=(s,f)=>s.visible.includes(Math.min(31,Math.floor(32*f)));

export function threadSideAt(view,point,tolerance){
 const found=[];
 for(const span of view?.threadSpans??[]){
  const offset=delta(point,span.p),z=dot(offset,span.axis);
  if(z<span.start-tolerance||z>span.stop+tolerance||span.stop<=span.start)continue;
  const fraction=Math.max(0,Math.min(1,(z-span.start)/(span.stop-span.start)));
  const r=Math.abs(dot(offset,span.side));
  if(!inSight(span,fraction)||r>span.thread.major+tolerance)continue;
  found.push({span,fraction,distance:Math.abs(r-span.thread.major)});
 }
 return found.sort((a,b)=>a.distance-b.distance)[0];
}

function shaftNote(view,span,fraction,at){
 const {thread:t}=span,center=centreAt(span,fraction);
 const side=dot(delta(at,center),span.side)<0?-1:1;
 const anchor=center.map((x,i)=>x+side*t.major*span.side[i]);
 const text=designation(t)+(t.pipeSize?' · '+pitch(t):'')+'\nねじ長さ '+mm(t.length)+' mm · '+hand(t);
 return {view,anchor,at,text,threadRef:{...drawingThreadReference(t),end:'side'},threadAt:fraction};
}

// Prefer a short arrow outside the view. Keep the label on paper and
// avoid placing it over another view, a previous note or the title block.
export function automaticShaftLeader(sheet,view,{span,fraction}){
 const frame=sheet.layout[view],center=centreAt(span,fraction),[x,y]=drawingPaperPoint(frame,center);
 const occupied=[...Object.values(sheet.layout),...Object.values(sheet.viewTitles??{}),...(sheet.leaderLabels??[]),
  ...(sheet.notes??[]),sheet.holeBox,sheet.headerBox,sheet.titleBlock].filter(Boolean);
 const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.width,b.x+b.width+1)-Math.max(a.x,b.x-1))*
  Math.max(0,Math.min(a.y+a.height,b.y+b.height+1)-Math.max(a.y,b.y-1));
 let best,cost=Infinity;
 for(const sign of [1,-1]){
  const edge=sign>0?frame.x+frame.width:frame.x;
  for(const u of [edge+sign*9,x+sign*(span.thread.major*frame.scale+10),x+sign*10]){
   for(const v of [y-9,y+10,frame.y-12,frame.y+frame.height+6,y-22,y+23,y]){
    const note=shaftNote(view,span,fraction,drawingModelPoint(frame,[u,v]));
    if(drawingPointOmitted(frame,note.anchor))continue;
    const box=drawingLeaderLayout(note,frame)?.label;
    if(!box)continue;
    const outside=box.x<7||box.x+box.width>sheet.width-7||box.y<7||box.y+box.height>sheet.height-7;
    const score=(outside?1e6:0)+occupied.reduce((sum,b)=>sum+overlap(box,b),0)*10+Math.hypot(u-x,v-y);
    if(score<cost){cost=score;best=note;}
   }
  }
 }
 return best;
}

export function reconcileDrawingThreadLeaders(leaders,views){
 return leaders.map(note=>{
  if(!note.threadRef)return note;
  if(note.threadRef.end==='side'){
   const {id,bodyId}=note.threadRef;
   const spans=(views[note.view]?.threadSpans??[]).filter(s=>s.thread.id===id&&s.thread.bodyId===bodyId);
   if(spans.length!==1||!inSight(spans[0],note.threadAt))return {...note,review:true};
   const {review,...leader}=note;
   return {...leader,...shaftNote(note.view,spans[0],note.threadAt,note.at)};
  }
  const hole=views[note.view]?.holeMachining?.find(row=>sameDrawingThread(note.threadRef,row.thread));
  if(!hole)return {...note,review:true};
  const {review,...leader}=note;
  return {...leader,...drawingThreadLeader(note.view,hole,note.at)};
 });
}
