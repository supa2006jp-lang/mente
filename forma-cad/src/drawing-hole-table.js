import {drawingDimensionVisible,drawingPaperPoint,drawingPointOmitted} from './drawing-break.js';
import {drawingProjections} from './drawing-view-preferences.js';
import {completeDrawingCircles} from './drawing-auto-dimensions.js';
import {escapeDrawingText} from './drawing-dimensions.js';
import {drawingThreadTableText} from './drawing-thread-annotations.js';

export const maxDrawingTableHoles=48;
export const drawingHoleFilters={
 all:{label:'すべて',matches:()=>true},
 machined:{label:'加工穴',matches:hole=>!!hole},
 thread:{label:'ねじ穴',matches:hole=>!!hole?.thread},
 through:{label:'貫通穴',matches:hole=>hole?.through===true},
 blind:{label:'止まり穴',matches:hole=>hole?.through!==true&&Number.isFinite(hole?.depth)&&hole.depth>0},
 countersink:{label:'皿ねじ穴',matches:hole=>!!hole?.countersink},
 counterbore:{label:'座ぐり穴',matches:hole=>!!hole?.counterbore},
};
export function drawingHolesInFilter(holes,filter){
 const {matches}=drawingHoleFilters[filter]??drawingHoleFilters.all;
 return holes.flatMap((hole,index)=>matches(hole.machining)?[{hole,index}]:[]);
}
const rowsPerBlock=24,baseColumns=[7,11.5,11.5,9,10,11.5,13.5];
function tableColumns(table){
 const thread=table.holes.some(hole=>hole.machining?.thread);
 const adjusted=table.holes.some(hole=>hole.machining?.thread?.adjustedDiameter!==undefined);
 const sink=table.holes.some(hole=>hole.machining?.countersink);
 const step=!sink||table.holes.some(hole=>hole.machining?.counterbore);
 const widths=step?[...baseColumns]:baseColumns.slice(0,5);
 if(sink)widths.push(11.5,12,12);
 if(thread)widths.push(44);
 return {thread,adjusted,sink,step,widths,blockWidth:widths.reduce((a,b)=>a+b,0),rowHeight:adjusted?6.3:4.6};
}
const rounded=n=>Number(n.toFixed(3));
const text=(s,x,y,anchor='start',size=2.8)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'">'+escapeDrawingText(s)+'</text>';
const line=(x,y,endX,endY)=>'<path d="M '+x+' '+y+' L '+endX+' '+endY+'"/>';
export function drawingHoleTableSize(table,views){
 if(!table||table.review||!views[table.view])return null;
 const {blockWidth,rowHeight}=tableColumns(table);
 return {width:blockWidth*Math.ceil(table.holes.length/rowsPerBlock),height:6+(1+Math.min(table.holes.length,rowsPerBlock))*rowHeight};
}
export function drawingHoleTableSVG(table,box){
 if(!box)return '';
 const {x,y,width,height}=box;
 const {thread,adjusted,sink,step,widths:columnWidths,blockWidth,rowHeight}=tableColumns(table);
 let grid='<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="white"/>';
 let labels=text('穴位置表 / '+drawingProjections[table.view].label+' / mm',x+2,y+4);
 for(let start=0;start<table.holes.length;start+=rowsPerBlock){
  const left=x+start/rowsPerBlock*blockWidth,top=y+6,end=Math.min(start+rowsPerBlock,table.holes.length),rows=end-start;
  const widths=columnWidths.map((_,i)=>columnWidths.slice(0,i).reduce((a,b)=>a+b,0));
  for(const offset of [...widths,blockWidth])grid+=line(left+offset,top,left+offset,top+(rows+1)*rowHeight);
  for(let index=0;index<=rows+1;index++)grid+=line(left,top+rowHeight*index,left+blockWidth,top+rowHeight*index);
  const print=(values,row)=>values.map((value,i)=>{
   const lines=String(value).split('\n'),x=left+widths[i]+columnWidths[i]/2;
   const y=top+row*rowHeight+rowHeight/2+.95;
   return lines.map((line,index)=>{
    const ems=Array.from(line).reduce((width,ch)=>width+(ch.codePointAt(0)>255?1:.65),0);
    const size=Math.min(row?2.8:2.5,(columnWidths[i]-1)/ems);
    return text(line,x,y+(index-(lines.length-1)/2)*2.9,'middle',size);
   }).join('');
  }).join('');
  const headings=['ID','X','Y','穴径 Ø','穴深さ'];
  if(step)headings.push('座ぐり径','座ぐり深さ');
  if(sink)headings.push('皿径 Ø','皿角度','皿深さ');
  if(thread)headings.push(adjusted?'ねじ（ピッチ / 深さ / 方向）':'ねじ（呼び径×ピッチ / 深さ / 方向）');
  labels+=print(headings,0);
  for(let index=start;index<end;index++){
   const {center,radius,machining,number,review}=table.holes[index],recess=machining?.counterbore;
   const id='H'+(number??index+1);
   const depth=machining?.through?'貫通':Number.isFinite(machining?.depth)?rounded(machining.depth):'—';
   const values=review?[id,'—','—','—','要確認']:
    [id,rounded(center[0]-table.origin[0]),rounded(table.origin[1]-center[1]),
     rounded(machining?.thread?.adjustedDiameter??radius*2),depth];
   if(step)values.push(...(!review&&recess?[rounded(recess.radius*2),Number.isFinite(recess.depth)?rounded(recess.depth):'—']:['—','—']));
   if(sink){
    const seat=machining?.countersink;
    values.push(...(!review&&seat?[rounded(seat.radius*2),rounded(seat.angle)+'°',rounded(seat.depth)]:['—','—','—']));
   }
   if(thread)values.push(machining?.thread&&!review?drawingThreadTableText(machining.thread):'—');
   const row=index-start+1;
   labels+='<g data-hole-row="'+id+'">'+print(values,row)+'</g>';
  }
 }
 return '<g data-hole-table="true"><g stroke="#24455b" stroke-width=".2" fill="none">'+grid+'</g>'+labels+'</g>';
}
export function drawingHoleMarkers(table,view){
 if(!view||!table||table.review||table.originReview)return [];
 const marks=[];
 if(!drawingPointOmitted(view,table.origin))marks.push({label:'O',point:drawingPaperPoint(view,table.origin),origin:true});
 table.holes.forEach((hole,index)=>{
  if(!hole.review&&drawingDimensionVisible(hole,view)){
   const outer=hole.machining?.counterbore?.radius??hole.machining?.countersink?.radius;
   const radius=(outer&&drawingDimensionVisible({center:hole.center,radius:outer},view)?outer:hole.radius)*view.scale;
   marks.push({label:'H'+(hole.number??index+1),point:drawingPaperPoint(view,hole.center),radius});
  }
 });
 return marks;
}
export function drawingHoleMarkersSVG(table,view){
 const markers=drawingHoleMarkers(table,view);
 if(!markers.length)return '';
 const ids=markers.map(({label,point:[x,y],origin})=>{
  const cross='<g fill="none" stroke="#24455b" stroke-width=".24">'+line(x-1.4,y,x+1.4,y)+line(x,y-1.4,x,y+1.4)+
   (origin?line(x,y,x+6,y)+line(x,y,x,y-6):'')+'</g>';
  const symbol=cross+text(label,x+1.6,y-1.5);
  return origin?symbol+text('X',x+6.4,y+.8)+text('Y',x-1,y-6.6):'<g data-hole-marker="'+label+'">'+symbol+'</g>';
 }).join('');
 return '<g data-hole-labels="'+table.view+'" fill="#24455b">'+ids+'</g>';
}
// Hit areas belong to the editing viewport. They never enter an exported drawing.
export function addDrawingHoleHitAreas(svg,{holeTable,holeBox,layout}){
 if(!holeTable)return;
 const {blockWidth,rowHeight}=tableColumns(holeTable);
 function shape(tag,attrs){
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [key,value] of Object.entries({...attrs,fill:'none',stroke:'none','aria-hidden':'true'}))el.setAttribute(key,value);
  return el;
 }
 if(holeBox)svg.querySelectorAll('[data-hole-row]').forEach((row,i)=>{
  row.prepend(shape('rect',{x:holeBox.x+Math.floor(i/rowsPerBlock)*blockWidth,
   y:holeBox.y+6+(i%rowsPerBlock+1)*rowHeight,width:blockWidth,height:rowHeight}));
 });
 const group=svg.querySelector('[data-hole-labels]');
 if(!group)return;
 const marks=drawingHoleMarkers(holeTable,layout[holeTable.view]).filter(mark=>!mark.origin);
 // Keep smaller concentric holes reachable. The crosses and labels sit above the hit areas.
 group.prepend(...marks.sort((a,b)=>b.radius-a.radius).map(({label,point:[cx,cy],radius})=>
  shape('circle',{'data-hole-hit':label,cx,cy,r:radius})));
}
function sameCircle(a,b,radius=b.radius){
 return Math.hypot(a.center[0]-b.center[0],a.center[1]-b.center[1])<1e-4&&Math.abs(a.radius-radius)<1e-4;
}
function resolveHoles(circles,view){
 const seen=new Set(),holes=[];
 for(const {center,radius,number,review,threadRef} of circles){
  const circle={center,radius,...(number?{number}:{}),...(threadRef?{threadRef}:{})};
  if(review){holes.push({...circle,review:true});continue;}
  const machining=view?.holeMachining?.find(bore=>{
   const rim=bore.counterbore??bore.countersink;
   return sameCircle(circle,bore)||rim&&sameCircle(circle,bore,rim.radius);
  });
  if(!machining){holes.push(circle);continue;}
  if(seen.has(machining))continue;
  seen.add(machining);
  holes.push({...circle,radius:machining.radius,machining});
 }
 return holes;
}
export function resolveDrawingHoleTable(table,views){
 if(!table)return table;
 const {review,...rest}=table;
 const holes=review||table.originReview?table.holes.map(h=>({...h,review:true})):table.holes;
 return {...rest,holes:resolveHoles(holes,views[table.view])};
}
export function drawingTableHoles(view){
 const circles=completeDrawingCircles(view).sort((a,b)=>a.center[1]-b.center[1]||a.center[0]-b.center[0]||b.radius-a.radius);
 return resolveHoles(circles,view);
}
