import {viewGeometry,sectionMeasurements} from './drawing-production-cuts.js';
import {productionDetails} from './drawing-production-details.js';
import {dimensionLabel,dimensionValue} from './drawing-dimensions.js';
import {arrangeDrawingDimensions,dimensionPlacement} from './drawing-dimension-layout.js';
import {drawingProjectionNames,drawingProjections} from './drawing-view-preferences.js';
import {drawingDimensionVisible,drawingPaperPoint,drawingPointOmitted,drawingModelPoint} from './drawing-break.js';
import {drawingDiameterDraftPosition,overallDrawingDimensions} from './drawing-auto-dimensions.js';
import {drawingLeaderLayout,maxDrawingLeaders} from './drawing-leaders.js';
import {automaticShaftLeader,drawingThreadLeader} from './drawing-thread-annotations.js';

const close=(x,y)=>Math.abs(x-y)<.001;
const near=(a,b)=>a&&b&&a.every((n,i)=>close(n,b[i]));
const mid=(a,b)=>a.map((n,i)=>(n+b[i])/2);
const key=p=>p.map(n=>Number(n.toFixed(4))).join();
const sameThread=(a,b)=>a&&b&&a.id===b.id&&a.bodyId===b.bodyId;
const viewAxis=d=>drawingProjections[d.view]?.[d.kind]?.findIndex(n=>n!==0);
function measured(d,x){
 if(x.review||x.hidden||x.unplaced)return false;
 if(d.overall&&x.overall&&viewAxis(d)===viewAxis(x)&&close(dimensionValue(d),dimensionValue(x)))return true;
 if(d.view!==x.view||x.kind!==d.kind)return false;
 if(d.center)return close(d.radius,x.radius)&&(x.centers??[x.center]).some(p=>near(p,d.center));
 if(!x.a||!x.b||d.diameterSymbol&&!x.diameterSymbol)return false;
 if(d.kind==='aligned')return near(d.a,x.a)&&near(d.b,x.b)||near(d.b,x.a)&&near(d.a,x.b);
 const i=d.kind==='vertical'?1:0;
 return close(d.a[i],x.a[i])&&close(d.b[i],x.b[i])||close(d.a[i],x.b[i])&&close(d.b[i],x.a[i]);
}
function suggestedAt(d,frame,prefer){
 const p=mid(d.a,d.b),offset=9/frame.scale;
 if(d.kind==='aligned'){
  const [x,y]=[d.b[0]-d.a[0],d.b[1]-d.a[1]],length=Math.hypot(x,y);
  const outward=(p[1]-frame.by-frame.height/2/frame.scale)*x-(p[0]-frame.bx-frame.width/2/frame.scale)*y;
  const f=offset*(outward<0?-1:1)/length;
  return [p[0]-y*f,p[1]+x*f];
 }
 const i=d.kind==='vertical'?0:1,base=i?frame.by:frame.bx,span=(i?frame.height:frame.width)/frame.scale;
 const high=prefer??(p[i]>base+span/2);
 p[i]=base+(high?span+offset:-offset);
 return p;
}
function outerRound(shape){
 const box=shape.viewBox;
 return viewGeometry(shape).circles.find(c=>[0,1].every(i=>close(c.center[i]-c.radius,box[i])&&close(2*c.radius,box[i+2])));
}

export function productionCandidates(data,sheet,{sections=[],frontFrame,dimensions=[],leaders=[]}={}){
 if(!data||!sheet)return [];
 const items=[],roundAxes=new Set(),worldDiameters=new Set(),sectionDiameters=[],corners=new Set(),threadIds=[];
 const bases=drawingProjectionNames.filter(view=>sheet.layout[view]&&data.views[view]);
 const addDim=(group,title,d,{optional=false,prefer}={})=>{
  const frame=sheet.layout[d.view];
  if(items.length>=400||!frame||dimensionValue(d)<.001||!drawingDimensionVisible(d,frame))return;
  if(dimensions.some(x=>measured(d,x))||items.some(i=>i.dimension&&measured(d,i.dimension)))return;
  const at=d.at??(d.center?drawingDiameterDraftPosition(d,frame):suggestedAt(d,frame,prefer));
  const dimension={...d,at,automatic:true,...(d.overall?{}:{feature:'production-'+group,...(group==='section'?{measurement:title}:{})})};
  items.push({group,title,view:d.view,optional,dimension,label:title+' '+dimensionLabel({...dimension,note:undefined})});
 };
 const addLeader=(group,title,note,hole)=>{
  if(!note||items.length>=400||drawingPointOmitted(sheet.layout[note.view],note.anchor))return;
  if(note.threadRef){
   if(threadIds.some(t=>sameThread(t,note.threadRef))||leaders.some(x=>!x.review&&sameThread(x.threadRef,note.threadRef)))return;
   threadIds.push(note.threadRef);
  }else if(leaders.some(x=>!x.review&&x.view===note.view&&near(x.anchor,note.anchor)))return;
  items.push({group,title,view:note.view,leader:note,hole,label:title+' '+note.text.split('\n')[0]});
 };

 for(const view of bases){
  const shape=data.views[view],circle=outerRound(shape);
  if(!circle)continue;
  const d={view,kind:'diameter',...circle};
  // Keep the diameter line away from a horizontal or vertical cutting trace.
  const scale=sheet.layout[view].scale;
  d.at=[circle.center[0]+circle.radius+11/scale,circle.center[1]-Math.max(10/scale,.65*circle.radius)];
  const axes=['horizontal','vertical'].map(kind=>viewAxis({view,kind}));
  if(axes.every(i=>roundAxes.has(i)))continue;
  axes.forEach(i=>roundAxes.add(i));
  if(!dimensions.some(x=>x.overall&&!x.review&&!x.hidden&&axes.includes(viewAxis(x))&&close(dimensionValue(x),circle.radius*2)))
   addDim('outer','外径',d);
 }
 for(const d of overallDrawingDimensions(data,1,sheet,{uniqueAxes:true})){
  if(!roundAxes.has(viewAxis(d)))addDim('outer','外形',d);
 }
 for(const view of bases){
  const shape=data.views[view],frame=sheet.layout[view];
  for(const h of shape.holeMachining??[]){
   if(!h.thread)continue;
   const at=[frame.bx+(frame.width+8)/frame.scale,h.center[1]-9/frame.scale];
   addLeader('thread','めねじ',drawingThreadLeader(view,h,at),h);
  }
  for(const span of shape.threadSpans??[]){
   if(!span.visible?.length||threadIds.some(t=>sameThread(t,span.thread)))continue;
   const fraction=(span.visible[Math.floor(span.visible.length/2)]+.5)/32;
   addLeader('thread','おねじ',automaticShaftLeader(sheet,view,{span,fraction}));
  }
  for(const {kind,a,b} of productionDetails(shape).flats)addDim('flat','二面幅',{view,kind,a,b});
 }
 for(const s of sections){
  const view=s.id;
  if(!sheet.layout[view]||s.review)continue;
  for(const m of sectionMeasurements(data,s,frontFrame)){
   const {title,kind,a,b,diameterSymbol,note}=m;
   const d={view,kind,a,b,...(diameterSymbol?{diameterSymbol}:{}),...(note?{note}:{})};
   if(diameterSymbol){
    const covered=x=>x.view===s.view&&near(x.center,m.parentCenter)&&close(x.value,dimensionValue(d));
    if(sectionDiameters.some(covered))continue;
    sectionDiameters.push({view:s.view,center:m.parentCenter,value:dimensionValue(d)});
    if(dimensions.some(x=>x.view===s.view&&x.kind==='diameter'&&!x.review&&!x.hidden&&close(2*x.radius,dimensionValue(d))&&
      (x.centers??[x.center]).some(c=>near(c,m.parentCenter))))continue;
   }
   // Exterior shoulders can be read more clearly on an unobstructed elevation.
   const plane=data.views[view]?.plane;
   const target=m.shoulder&&plane&&bases.find(k=>near(drawingProjections[k].horizontal,plane.horizontal)&&near(drawingProjections[k].vertical,plane.vertical));
   if(target)d.view=target;
   addDim('section',title,d,{optional:!!m.wall||title==='段の深さ',prefer:m.thread?true:undefined});
  }
 }
 for(const view of [...bases,...sections.map(s=>s.id)]){
  const frame=sheet.layout[view],shape=data.views[view];if(!shape||!frame)continue;
  for(const c of productionDetails(shape).finish){
   const id=c.text;
   if(corners.has(id)||drawingPointOmitted(frame,c.anchor))continue;
   corners.add(id);
   const center=[frame.bx+frame.width/2/frame.scale,frame.by+frame.height/2/frame.scale];
   const at=c.anchor.map((n,i)=>n+(n<center[i]?-1:1)*10/frame.scale);
   if(c.radius){
    if(!dimensions.some(x=>x.kind==='radius'&&!x.review&&!x.hidden&&close(x.radius,c.radius)))
     addDim('finish','丸み',{view,kind:'radius',radius:c.radius,center:c.center,arcPoint:c.anchor,at});
   }else if(!leaders.some(l=>!l.review&&l.text===c.text))addLeader('finish','面取り',{view,anchor:c.anchor,at,text:c.text,autoChamfer:c.text});
  }
 }
 for(const view of bases){
  const shape=data.views[view],box=shape.viewBox,center=[box[0]+box[2]/2,box[1]+box[3]/2],projection=drawingProjections[view];
  const holes=(shape.holeMachining??[]).slice(0,100);
  const drawn=new Set();
  for(const h of holes){
   const p=h.center;
   for(const i of [0,1]){
    if(close(p[i],center[i])&&outerRound(shape))continue;
    const location=i+':'+key([p[i]]);if(drawn.has(location)||close(p[i],box[i]))continue;
    drawn.add(location);
    const a=[...p];a[i]=box[i];
    addDim('holes','穴中心位置',{view,kind:i?'vertical':'horizontal',a,b:p},{optional:holes.length>6});
   }
   if(h.thread||sectionDiameters.some(d=>d.view===view&&near(d.center,h.center)&&close(d.value,h.radius*2)))continue;
   const origin=projection.horizontal.map((v,i)=>p[0]*v+p[1]*projection.vertical[i]);
   const identity=key([...projection.normal.map(Math.abs),...origin,h.radius]);
   if(worldDiameters.has(identity))continue;
   worldDiameters.add(identity);
   addDim('holes','穴径',{view,kind:'diameter',center:p,radius:h.radius},{optional:holes.length>6});
  }
 }
 return items;
}

const collision=(a,b,pad=1)=>Math.max(0,Math.min(a.x+a.width,b.x+b.width+pad)-Math.max(a.x,b.x-pad))*
 Math.max(0,Math.min(a.y+a.height,b.y+b.height+pad)-Math.max(a.y,b.y-pad));
function placeNote(item,sheet,occupied){
 const {view,leader,hole}=item,frame=sheet.layout[view],base=hole?.center??leader.anchor;
 const [x,y]=drawingPaperPoint(frame,base);
 let best=leader,min=Infinity;
 const candidates=[drawingPaperPoint(frame,leader.at)];
 for(const side of [-1,1]){
  const edge=frame.x+(side>0?frame.width:0);
  for(const u of [edge+side*9,x+side*12,x+side*22,edge+side*18])
   for(const v of [y-9,y+11,frame.y-7,frame.y+frame.height+7,y-20,y+20,frame.y-15,frame.y+frame.height+16]){
    candidates.push([u,v]);
   }
 }
 for(const p of candidates){
  const at=drawingModelPoint(frame,p),note=hole?drawingThreadLeader(view,hole,at):{...leader,at};
  const layout=drawingLeaderLayout(note,frame);if(!layout)continue;
  const b=layout.label;
  const outside=b.x<7||b.y<7||b.x+b.width>sheet.width-7||b.y+b.height>sheet.height-7;
  const area=occupied.reduce((n,box)=>n+collision(b,box,1.25),0);
  const inward=!hole&&(x-frame.x-frame.width/2)*(p[0]-x)<0;
  const narrow=Math.abs(p[0]-x)<11;
  const score=Number(outside)*1e6+area*100+Number(inward)*24+Number(narrow)*10+Math.hypot(p[0]-x,p[1]-y);
  if(score<min){min=score;best=note;}
 }
 return best;
}

export function placeProductionItems(items,sheet,dimensions,leaders,{fontSize,hitsLinework,id=()=>crypto.randomUUID()}={}){
 const occupied=[...Object.values(sheet.layout),...Object.values(sheet.viewTitles??{}),...(sheet.notes??[]),
  sheet.holeBox,sheet.headerBox,sheet.titleBlock,...(sheet.leaderLabels??[]),...dimensions.map(d=>dimensionPlacement(d,sheet)?.box)].filter(Boolean);
 const notes=[],drafts=[],labels=[...(sheet.leaderLabels??[])];
 for(const item of items){
  if(item.leader&&leaders.length+notes.length<maxDrawingLeaders){
   const note=placeNote(item,sheet,occupied),label=drawingLeaderLayout(note,sheet.layout[note.view])?.label;
   if(label){occupied.push(label);labels.push(label);notes.push({...note,id:'leader-'+id()});}
  }
  if(item.dimension&&dimensions.length+drafts.length<500)drafts.push({...item.dimension,...(fontSize?{fontSize}:{})});
 }
 const layout=arrangeDrawingDimensions(drafts,{...sheet,leaderLabels:labels},dimensions,{hitsLinework,allowAnchorChanges:false});
 return {dimensions:layout.dimensions,leaders:notes,unresolved:layout.unresolved.length,skipped:items.length-notes.length-drafts.length};
}
