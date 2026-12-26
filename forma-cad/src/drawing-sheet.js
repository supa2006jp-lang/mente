import {alignLinkedDrawingViews,alignThirdAngleViews,isThirdAngleLayout,drawingIsometricOutline,drawingProjectionNames,drawingViewFactor,drawingViewVisible,drawingScaleSummary} from './drawing-view-preferences.js';
import {withDetails,hatchPaths,annotationSVG} from './drawing-annotations.js';
import {decoratedDrawingViews,drawingViewFrames} from './drawing-auto-layout.js';
import {commentLines,defaultDrawingCommentColor,drawingCommentFamily,drawingCommentEntries,drawingCommentLayout,drawingCommentMargin} from './drawing-comments.js';
import {dimensionLabelWidth,dimensionSVG,escapeDrawingText as esc,validDimensionColor} from './drawing-dimensions.js';
import {dimensionPlacement} from './drawing-dimension-layout.js';
import {drawingDetailDimensions} from './drawing-detail-dimensions.js';
import {layoutDrawingViewTitles,drawingViewTitleSVG,sharedDrawingViewTitleWidth} from './drawing-view-title.js';
import {displayedDrawingSpan,drawingPaperPoint,fullDrawingSpan} from './drawing-break.js';
import {drawingHoleMarkersSVG,drawingHoleTableSize,drawingHoleTableSVG,resolveDrawingHoleTable} from './drawing-hole-table.js';
import {drawingLeaderLayout,drawingLeadersSVG} from './drawing-leaders.js';
import {drawingFrameInset,drawingTitleBlock} from './drawing-paper-bounds.js';

const backgroundColor=value=>validDimensionColor(value)&&value.toLowerCase()!=='#ffffff'?value.toLowerCase():null;
export const drawingBackgroundColor=options=>backgroundColor(options.viewBackground)??backgroundColor(options.paperBackground);

export function drawingFileStem(name='',revision=''){
 const clean=value=>value.trim().replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g,'_').replace(/[. ]+$/,'');
 const part=clean(name)||'three-views',rev=clean(revision.trim().replace(/^rev(?:ision)?[\s._-]*/i,'').trim());
 const suffix=rev?'_Rev'+rev:'',encoder=new TextEncoder();
 // Leave room for the extension and keep the revision when a UTF-8 filename is long.
 let stem='',remaining=250-encoder.encode(suffix).length;
 for(const char of part){
  remaining-=encoder.encode(char).length;
  if(remaining<0)break;
  stem+=char;
 }
 stem=stem.replace(/[. ]+$/,'')+suffix;
 return /^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(stem)?'_'+stem:stem;
}

function viewBackgroundSVG(name,boxes,fill,paper){
 const margin=2,inset=drawingFrameInset;
 const x=Math.max(inset,Math.min(...boxes.map(b=>b.x))-margin),y=Math.max(inset,Math.min(...boxes.map(b=>b.y))-margin);
 const right=Math.min(paper.width-inset,Math.max(...boxes.map(b=>b.x+b.width))+margin);
 const bottom=Math.min(paper.height-inset,Math.max(...boxes.map(b=>b.y+b.height))+margin);
 const width=right-x,height=bottom-y;
 if(width<=0||height<=0)return '';
 return '<rect data-view-background="'+name+'" x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="'+fill+'" pointer-events="none"/>';
}

function splitViewGeometry(name,view,content){
 const cut=view.break,axis=cut.direction,bounds=[view.bx,view.by],pad=1/view.scale;
 const regions=[[bounds[axis]-pad,cut.start],[cut.end,bounds[axis]+fullDrawingSpan(view,axis)+pad]];
 const rects=regions.map(([start,end],i)=>{
  const corner=bounds.map((n,j)=>j===axis?start:n-pad);
  const span=[0,1].map(j=>j===axis?end-start:fullDrawingSpan(view,j)+2*pad);
  return '<clipPath id="break-'+name+'-'+i+'"><rect x="'+corner[0]+'" y="'+corner[1]+'" width="'+span[0]+'" height="'+span[1]+'"/></clipPath>';
 });
 const left='<g clip-path="url(#break-'+name+'-0)">'+content+'</g>';
 const shift=axis?'0 '+(-cut.removed):(-cut.removed)+' 0';
 const right='<g transform="translate('+shift+')"><g clip-path="url(#break-'+name+'-1)">'+content+'</g></g>';
 return '<defs>'+rects.join('')+'</defs>'+left+right;
}
function viewBreakMarks(view){
 const cut=view.break,axis=cut.direction,across=axis?view.width:view.height;
 const amplitude=Math.min(1,cut.gap*view.scale*.3,across*.2);
 const paths=[cut.start,cut.end].map((value,index)=>{
  const model=[view.bx,view.by];model[axis]=value;
  const p=drawingPaperPoint(view,model);
  const points=[[0,0],[0,across*.35],[-amplitude,across*.45],[amplitude,across*.55],[0,across*.65],[0,across]];
  return '<path data-break-edge="'+index+'" d="M '+points.map(([shift,along])=>axis?[p[0]+along,p[1]+shift]:[p[0]+shift,p[1]+along]).map(pair=>pair.join(' ')).join(' L ')+'"/>';
 });
 return '<g data-break-marks="true" data-break-direction="'+axis+'" fill="none" stroke="#111" stroke-width=".35">'+paths.join('')+'</g>';
}
function fitSheetComment(note,x,y,limit,obstacles){
 if(note.wrapWidth!==undefined)return {...note,x,y};
 let fitted=note;
 // A narrower line can add rows that reach another object farther down.
 for(;;){
  if(fitted.width>limit+1e-7)fitted={...note,...drawingCommentLayout(note.text,note.size,note.font,limit)};
  let next=limit;
  for(const box of obstacles){
   if(x<box.x-2&&y<box.y+box.height&&y+fitted.height>box.y)next=Math.min(next,box.x-2-x);
  }
  if(next>=limit-1e-7||fitted.width<=next+1e-7)return {...fitted,x,y};
  limit=next;
 }
}

function placeSheetComments(text,options,{layout,holeBox,width,height,fixedPaper,frames,scale,dimensions}){
 const rows=drawingCommentEntries(text,options,width-2*drawingCommentMargin);
 if(!rows.length)return [];
 const positions=options.positions??{},unplaced=rows.filter(note=>!positions[note.id]);
 const right=width-drawingCommentMargin,title=fixedPaper&&options.frame?drawingTitleBlock(width,height):null;
 const blocks=Object.values(layout);
 if(holeBox)blocks.push(holeBox);
 const desired=Math.max(60,...unplaced.map(note=>note.wrapWidth??note.width));
 const beside=Math.max(20,...blocks.map(box=>box.x+box.width))+18;
 let defaultX=Math.max(beside,width-15-desired),nextY=23.5;
 if(fixedPaper&&unplaced.length&&defaultX+desired>right){
  const below=Math.max(23.5,...blocks.map(box=>box.y+box.height+5));
  const stackHeight=unplaced.reduce((sum,note)=>sum+note.height+5,-5);
  if(below+stackHeight<=(title?.y??height-12)-1||right-defaultX<Math.min(desired,60)){
   defaultX=15;nextY=below;
  }
 }
 const compact=options.layout==='compact',obstacles=title?[title]:[];
 if(compact){
  for(const {key,box} of decoratedDrawingViews(frames,scale,dimensions,options)){
   obstacles.push({...box,x:layout[key].x+box.x,y:layout[key].y+box.y});
  }
  if(holeBox)obstacles.push(holeBox);
 }
 // Resolve the notes on the right first so their final bounds can also limit a line.
 const xOf=note=>positions[note.id]?.[0]??defaultX;
 const ordered=compact?[...rows].sort((a,b)=>xOf(b)-xOf(a)):rows,placed=new Map();
 for(const note of ordered){
  const [x,y]=positions[note.id]??[defaultX,nextY];
  const fitted=fitSheetComment(note,x,y,fixedPaper?right-x:Infinity,obstacles);
  placed.set(note.id,fitted);
  if(compact)obstacles.push(fitted);
  if(!positions[note.id])nextY=y+fitted.height+5;
 }
 return rows.map(note=>placed.get(note.id));
}

import {revisionCloudSVG} from './drawing-reports.js';
import {windowLineSVG} from './drawing-window.js';
import {croppedPath} from './drawing-vectors.js';

export function drawingSheet(data,scale=1,hidden=true,dimensions=[],comment='',options={}){
 options={paper:'A4',orientation:'landscape',...options};data=withDetails(data,options.details);
 options.holeTable=resolveDrawingHoleTable(options.holeTable,data.views);
 if(!Number.isFinite(scale)||scale<=0)throw Error('縮尺を選択してください');
 const frames=drawingViewFrames(data,{...options,details:[]},scale),positions=options.positions||{};
 const sizeOf=(key,axis)=>frames[key]?displayedDrawingSpan(frames[key],axis==='width'?0:1)*frames[key].factor*scale:0;
 const columnWidth=Math.max(...['top','front','bottom'].map(key=>sizeOf(key,'width')));
 const upperHeight=Math.max(sizeOf('top','height'),sizeOf('iso','height'));
 const middleHeight=Math.max(...['left','front','right','back'].map(key=>sizeOf(key,'height')));
 const top=options.sections?.some(cut=>!cut.review&&cut.orientation==='vertical'&&frames[cut.view])?32:27;
 const left=20,mainX=left+(frames.left?sizeOf('left','width')+20:0);
 const rightX=mainX+columnWidth+(columnWidth?20:0),frontY=top+upperHeight+(upperHeight?24:0);
 const projectionPositions={
  top:[mainX,top],front:[mainX,frontY],right:[rightX,frontY],left:[left,frontY],
  back:[rightX+(frames.right?sizeOf('right','width')+20:0),frontY],
  bottom:[mainX,frontY+middleHeight+(middleHeight?24:0)],iso:[rightX,top],
 };
 const layout={};
 for(const [key,[x,y]] of Object.entries(projectionPositions)){
  const f=frames[key];
  if(f)layout[key]={x,y,bx:f.bx,by:f.by,width:sizeOf(key,'width'),height:sizeOf(key,'height'),scale:scale*f.factor,break:f.break};
 }
 const rightEdge=Math.max(left,...Object.values(layout).map(v=>v.x+v.width));
 const bottomEdge=Math.max(top,...Object.values(layout).map(v=>v.y+v.height));
 const paperSize=options.paper==='A4'?[297,210]:options.paper==='A3'?[420,297]:null;
 let width=Math.max(297,rightEdge+10),height=Math.max(210,bottomEdge+36)+(options.frame?24:0);
 if(options.pageSize)[width,height]=options.pageSize;
 else if(paperSize)[width,height]=options.orientation==='portrait'?[paperSize[1],paperSize[0]]:paperSize;
 const fixedPaper=!!(options.pageSize||paperSize);
 if(Math.max(width,height)>5000)throw Error('図面が大きすぎます。縮尺を小さくしてください');
 let extraX=20,extraY=bottomEdge+30,rowHeight=0;const extraNames=Object.keys(data.views).filter(k=>k!=='iso'&&!drawingProjectionNames.includes(k)&&drawingViewVisible(k,options));
 for(const key of extraNames){const view=data.views[key],b=view.viewBox,s=scale*frames[key].factor,vw=b[2]*s,vh=b[3]*s;if(extraX>20&&extraX+vw>width-15){extraX=20;extraY+=rowHeight+25;rowHeight=0;}layout[key]={x:extraX,y:extraY,bx:b[0],by:b[1],width:vw,height:vh,scale:s};extraX+=vw+25;rowHeight=Math.max(rowHeight,vh);}
 if(!fixedPaper){height=Math.max(height,extraNames.length?extraY+rowHeight+(options.frame?42:20):0);width=Math.max(width,...extraNames.map(k=>layout[k].x+layout[k].width+20));}
 for(const [key,p] of Object.entries(positions))if(layout[key]){layout[key].x=p[0];layout[key].y=p[1];}
 const viewLocks=Object.fromEntries(Object.entries(options.viewLocks??{}).filter(([name])=>layout[name]));
 for(const [name,{at:[x,y]}] of Object.entries(viewLocks))Object.assign(layout[name],{x,y});
 if(options.linkedProjections)alignLinkedDrawingViews(Object.fromEntries(Object.entries(layout).filter(([name])=>!viewLocks[name])));
 else if(!options.pageSize&&options.projectionLocked&&options.layout!=='compact'&&
  !drawingProjectionNames.some(name=>viewLocks[name]))alignThirdAngleViews(layout,positions.front??projectionPositions.front);
 const inheritedDimensions=drawingDetailDimensions(layout,options.details,options.detailDimensionSources??dimensions,!!options.pageViews);
 const tableSize=options.pageHoleTable===false?null:drawingHoleTableSize(options.holeTable,options.pageHoleTable?{[options.holeTable?.view]:true}:layout);
 const holeBox=tableSize?{...tableSize,x:positions.holeTable?.[0]??Math.max(rightEdge+12,width-tableSize.width-12),y:positions.holeTable?.[1]??24}:null;
 if(holeBox&&!fixedPaper){
  width=Math.max(width,holeBox.x+holeBox.width+8);
  height=Math.max(height,holeBox.y+holeBox.height+(options.frame?40:18));
 }
 const notes=options.pageNotes??placeSheetComments(comment,options,{layout,holeBox,width,height,fixedPaper,frames,scale,dimensions});
 const note=notes.find(note=>note.id==='comment')??null;
 if(!fixedPaper){
  width=Math.max(width,...notes.map(note=>note.x+Math.max(note.width,note.wrapWidth??0)+15));
  height=Math.max(height,...notes.map(note=>note.y+note.height+(options.frame?44:20)));
 }
 if(Math.max(width,height)>5000)throw Error('図面が大きすぎます。縮尺を小さくしてください');
 const viewColor=backgroundColor(options.viewBackground),color=drawingBackgroundColor(options),paperColor=viewColor?'white':color??'white';
 const leaders=options.leaders||[],leaderGeometry=leaders.map(note=>[note.view,drawingLeaderLayout(note,layout[note.view])]);
 const leaderLabels=leaderGeometry.map(([,geometry])=>geometry?.label).filter(Boolean);
 const viewBoxes={};
 const scaleSummary=drawingScaleSummary(Object.values(layout).map(view=>view.scale));
 const thirdAngle=drawingProjectionNames.some(name=>layout[name])&&isThirdAngleLayout(layout)&&(!layout.front||drawingViewFactor('front',options)===1);
 const sheetTitle='FORMA CAD / '+(options.layout==='compact'?'AUTO LAYOUT':thirdAngle?'THIRD ANGLE':'VIEW LAYOUT');
 const threadTypes=[data.simplifiedMetricThreads?.length&&'メートル',data.simplifiedPipeThreads?.length&&'管用'].filter(Boolean);
 const threadNote=threadTypes.length?threadTypes.join('・')+'ねじ簡略表示    ':'';
 const headerText=(options.showLayoutLabel===false?'':sheetTitle+'    ')+threadNote+scaleSummary.header;
 const headerWidth=dimensionLabelWidth(headerText,3.5);
 const headerBox={x:width-15-headerWidth,y:8.5,width:headerWidth,height:4.5};
 const contentBottom=height-(options.frame?35:12);
 const paper={width,height,contentBottom,titleBlock:options.frame?drawingTitleBlock(width,height):null};
 const viewTitleWidth=sharedDrawingViewTitleWidth(layout,options,scaleSummary.mixed);
 const titles=layoutDrawingViewTitles(layout,{...options,viewTitleWidth},scaleSummary.mixed,paper,[headerBox,...notes,holeBox,...leaderLabels]);
 const viewTitles=Object.fromEntries(Object.entries(titles).map(([name,title])=>[name,title.bounds]));
 if(viewColor){
  for(const [name,{x,y,width,height}] of Object.entries(layout))viewBoxes[name]=[{x,y,width,height},viewTitles[name]];
  for(const [name,geometry] of leaderGeometry)if(geometry)viewBoxes[name].push(geometry.bounds);
  for(const d of [...dimensions,...inheritedDimensions]){
   const p=dimensionPlacement(d,{layout});
   if(p)viewBoxes[d.view].push(p.box,...p.main,...p.extensions,...p.arrowBoxes);
  }
 }
 const showsHidden=name=>options.hiddenViews?.[name]??hidden;
 const view=(name,underlay=false)=>{
  const layoutView=layout[name],{x,y,bx,by,scale:s}=layoutView,v=data.views[name],clip=v.clip;
  if(underlay&&!(color&&v.silhouette))return '';
  const layerName=underlay?'underlay-'+name:name,clipId='clip-'+layerName;
  const paths=kind=>v[kind].map((p,i)=>v.threadReplaced?.[kind].includes(i)?'':'<path data-curve="'+i+'" d="'+esc(kind==='visible'?v.threadContours?.[i]??p:p)+'"/>').join('');
  const threadStrokes=(v.threadInk??[]).map(layer=>{
   const stroke=(d,width,dashed=false)=>!d?'':'<path d="'+esc(d)+'" stroke="'+(dashed?'#666':'#111')+'" stroke-width="'+(width/s)+'"'+
    (dashed?' stroke-dasharray="'+(1.5/s)+' '+(.85/s)+'"':'')+'/>';
   return '<g data-thread-mode="'+layer.mode+'" pointer-events="none">'+(showsHidden(name)?stroke(layer.hidden,.15,true):'')+
    stroke(layer.thin,.16)+stroke(layer.bold,.3)+'</g>';
  }).join('');
  const geometry=underlay?
   '<path data-drawing-silhouette="'+name+'" d="'+esc(v.silhouette)+'" fill="white" fill-rule="evenodd" pointer-events="none"/>':
   (v.triangles?'<path data-hatch="true" d="'+croppedPath(hatchPaths(v.triangles,s),v.windowMask)+'" stroke="#777" stroke-width="'+(.15/s)+'"/>':'')+
   (showsHidden(name)?'<g data-hidden="true" stroke="#666666" stroke-width="'+(.18/s)+'" stroke-dasharray="'+(2/s)+' '+(1/s)+'">'+paths('hidden')+'</g>':'')+
   '<g stroke="#111111" stroke-width="'+(.3/s)+'">'+paths('visible')+'</g>'+threadStrokes+windowLineSVG(v,s);
  const outline=clip&&!underlay?'<circle cx="'+clip.center[0]+'" cy="'+clip.center[1]+'" r="'+clip.radius+'" stroke="#777" stroke-width="'+(.15/s)+'"/>':'';
  const body=layoutView.break?splitViewGeometry(layerName,layoutView,geometry):
   clip?'<defs><clipPath id="'+clipId+'"><circle cx="'+clip.center[0]+'" cy="'+clip.center[1]+'" r="'+clip.radius+'"/></clipPath></defs><g clip-path="url(#'+clipId+')">'+geometry+'</g>'+outline:
   '<g>'+geometry+'</g>';
  const projected='<g transform="translate('+x+' '+y+') scale('+s+') translate('+(-bx)+' '+(-by)+')" fill="none" stroke-linejoin="round" stroke-linecap="round">'+body+'</g>';
  if(underlay)return projected;
  return '<g data-view="'+name+'">'+drawingViewTitleSVG(titles[name])+projected+
   (layoutView.break?viewBreakMarks(layoutView):'')+'</g>';
 };
 const text=(x,y,t,size=3.5,attrs='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" '+attrs+'>'+esc(t)+'</text>';
 const commentSVG=notes.map(note=>{
  const color=validDimensionColor(note.color)?note.color:defaultDrawingCommentColor;
  return '<g data-comment="'+(note.id==='comment'?'true':note.id)+'" fill="'+color+'" font-family="'+esc(drawingCommentFamily(note.font))+'">'+
   note.lines.map((line,i)=>text(note.x,note.y+note.baseline+i*note.lineHeight,line,note.fontSize,'xml:space="preserve"')).join('')+'</g>';
 }).join('');
 const {titleBlock}=paper;
 let frame='';if(titleBlock){const {x:fx,y:fy,width:fw,height:fh}=titleBlock;frame='<g data-titleblock="true" font-family="sans-serif"><rect x="5" y="5" width="'+(width-10)+'" height="'+(height-10)+'" fill="none" stroke="#111" stroke-width=".3"/><rect x="'+fx+'" y="'+fy+'" width="'+fw+'" height="'+fh+'" fill="white" stroke="#111" stroke-width=".25"/>';for(const [i,key,label] of [[0,'name','部品名'],[1,'material','材質'],[2,'date','作成日']]){const y=fy+i*9;frame+='<path d="M '+fx+' '+y+' H '+(fx+fw)+' M '+(fx+25)+' '+y+' V '+(y+9)+'" fill="none" stroke="#111" stroke-width=".18"/>'+text(fx+3,y+5.5,label,3);const rows=commentLines(options[key]||'',128,2.8).slice(0,2);rows.forEach((r,j)=>frame+=text(fx+28,y+3.5+j*3.5,r,2.8));}
  if(options.revision?.trim()){
   const x=fx+77,y=fy+18;
   frame+='<path d="M '+x+' '+y+' v 9 M '+(x+22)+' '+y+' v 9" fill="none" stroke="#111" stroke-width=".18"/>'+text(x+3,y+5.5,'改訂番号',3);
   commentLines(options.revision.trim(),fw-102,2.8).slice(0,2).forEach((row,i)=>frame+=text(x+25,y+3.5+i*3.5,row,2.8));
  }
  frame+='</g>';
 }
 const viewNames=[...drawingProjectionNames,'iso'].filter(key=>layout[key]).concat(extraNames);
 const viewsSVG=viewNames.map(name=>view(name)).join('');
 const silhouettes=color?viewNames.map(name=>view(name,true)).join(''):'';
 const backgrounds=viewColor?Object.entries(viewBoxes).map(([name,boxes])=>viewBackgroundSVG(name,boxes,viewColor,paper)).join(''):'';
 const header='<text data-sheet-header="true" x="'+(width-15)+'" y="12" font-size="3.5" text-anchor="end" xml:space="preserve">'+
  (options.showLayoutLabel===false?'':'<tspan data-sheet-title="true">'+esc(sheetTitle)+'</tspan>    ')+
  (threadNote?'<tspan data-simplified-threads="true">'+threadNote+'</tspan>':'')+
  '<tspan data-sheet-scale="true">'+esc(scaleSummary.header)+'</tspan></text>';
 const renderDimension=(d,index,inherited=false)=>{
  const view=layout[d.view];
  return view?dimensionSVG(d,view,view.scale,index,options.dimensionColors,{inherited}):'';
 };
 const dimensionGraphics=inheritedDimensions.map((d,i)=>renderDimension(d,i,true)).join('')+dimensions.map((d,i)=>renderDimension(d,i)).join('');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'mm" height="'+height+'mm" viewBox="0 0 '+width+' '+height+'" data-layout="'+(options.layout==='compact'?'compact':'projection')+'"><rect data-paper-background="true" width="'+width+'" height="'+height+'" fill="'+paperColor+'"/>'+backgrounds+silhouettes+'<g font-family="Helvetica,Arial,sans-serif" fill="#111111">'+header+dimensionGraphics+viewsSVG+annotationSVG(options,layout)+revisionCloudSVG(options.revisions,layout)+drawingLeadersSVG(leaders,layout)+drawingHoleMarkersSVG(options.holeTable,layout[options.holeTable?.view])+commentSVG+drawingHoleTableSVG(options.holeTable,holeBox)+(options.frame?'':text(15,height-8,data.bodyCount+' BODY / '+(Object.keys(layout).some(showsHidden)?'DASHED: HIDDEN EDGES':'VISIBLE EDGES ONLY'),3))+frame+(options.pageCount>1?text(options.frame?15:width-15,height-7,options.pageNumber+' / '+options.pageCount,2.8,(options.frame?'':'text-anchor="end" ')+'data-page-number="true"'):'')+'</g></svg>';
 return {svg,fileStem:drawingFileStem(options.name,options.revision),width,height,layout,dimensions,inheritedDimensions,viewTitles,viewTitleWidth,viewLocks,note,notes,holeBox,holeTable:options.holeTable,leaderLabels,titleBlock,contentBottom,headerBox,
  isometricOutline:layout.iso?drawingIsometricOutline(data.bounds):undefined};
}
