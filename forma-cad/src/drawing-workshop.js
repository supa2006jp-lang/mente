import {installWorkshopPanel} from './drawing-workshop-panel.js';
import {installDrawingModelLink} from './drawing-model-link.js';
import {installPartDrawings} from './drawing-parts.js';
import {drawingDXF} from './drawing-dxf.js';
import {windowCutForView} from './drawing-window.js';
import {productionCuts} from './drawing-production-cuts.js';
import {drawingViewFrames} from './drawing-auto-layout.js';
import {drawingProjections} from './drawing-view-preferences.js';
import {drawingPointOmitted} from './drawing-break.js';
import {inspectionRows,datumSuggestions} from './drawing-workshop-dimensions.js';
import {validRevision,inspectionPages,revisionPages} from './drawing-reports.js';

export function numberInspectionDimensions(enabled,data,dimensions,options){
 if(!enabled&&!dimensions.some(d=>d.inspectionNo))return dimensions;
 const layout=drawingViewFrames(data,options);
 const indices=new Map(enabled?inspectionRows(dimensions,data,{layout}).map(row=>[row.index,row.no]):[]);
 return dimensions.map((d,i)=>{
  if(d.inspectionNo===indices.get(i))return d;
  const next={...d};if(indices.has(i))next.inspectionNo=indices.get(i);else delete next.inspectionNo;
  return next;
 });
}
export function appendDrawingReports(pages,o,data,dimensions,sheet){
 if(!o.inspection&&!o.revisions?.length)return pages;
 const inspection=o.inspection?inspectionPages(inspectionRows(dimensions,data,sheet),o):[];
 return [...pages,...inspection,...revisionPages(o)];
}

export function installDrawingWorkshop(dialog,api){
 const {read,status,download,preview}=api;
 const linked=()=>{const {data,frontFrame,targets,sections,options,index,dimensions}=read();
  return {data,targets,frontFrame,sections,details:options.details,selected:dimensions[index],getMesh:api.getMesh};};
 const stem=()=>read().stem;
 const windowAction=async(view,kind,window)=>{
  const state=read(),section=state.sections.find(c=>c.id===view);
  if(kind==='local'&&!window){api.start('window',{view});return;}
  window??=kind==='full'?undefined:{kind};
  if(section)await api.editCut(view,{window});
  else{
   if(state.sections.length>=8)throw Error('断面図は8個までです。作成済みの断面図を選んでください。');
   const cuts=productionCuts(state.data,Object.keys(state.sheet.layout)).map(r=>r.cut);
   await api.insert(windowCutForView(view,state.data.bounds,window,cuts));
  }
  const latest=read(),id=section?.id??(latest.sections.length>state.sections.length?latest.sections.at(-1).id:null);
  if(id)panel.sync(id);
 };
 const panel=installWorkshopPanel(dialog,{...api,window:windowAction,
  reference(i,value){
   const state=read();if(!state.ready||!state.dimensions[i])return;
   const next=state.dimensions.map((d,index)=>{
    if(index!==i)return d;
    const copy={...d};if(value)copy.referenceOnly=true;else delete copy.referenceOnly;return copy;
   });
   api.dimensions(next);
   status(value?'参考寸法にしました。検査表と過剰寸法のチェックから外れます。':'通常の寸法に戻しました。');
  },
  csv:(bytes,tag)=>download(bytes,stem()+'-'+tag+'.csv','text/csv;charset=utf-8'),
  async reportPDF(){
   const {dimensions,data,sheet,options}=read();
   const rows=inspectionRows(dimensions,data,sheet);
   if(!rows.length)throw Error('先に検査する寸法を追加してください。');
   await preview(inspectionPages(rows,options).map(p=>({...p,fileStem:stem()+'-検査表'})),[]);
  },
  dxf(view){
   const {sheet,data}=read();
   if(Object.keys(data.sectionErrors??{}).length)throw Error('未解決の断面を修正してから出力してください。');
   download(drawingDXF(sheet,view),stem()+(view?'-'+api.viewLabel(view).replace(/[^A-Za-z0-9一-龠ぁ-んァ-ヶー]/g,'')+'-1to1':'')+'.dxf','application/dxf');
   status(view?'選んだ図を原寸（mm）のDXFで保存しました。':'用紙上の縮尺で図面をDXF保存しました。');
  },
 });
 const viewer=installDrawingModelLink(dialog,linked);
 const parts=installPartDrawings(dialog,{read,preview,status});
 function pick(action,{hit,point,locate,geometry,line}){
  const {sheet,options}=read();
  if(action.kind==='datum'){
   if(!line)throw Error('寸法を測り始める水平線か垂直線の近くをクリックしてください。');
   const rows=datumSuggestions(line.name,geometry(line.name),sheet.layout[line.name],line.line,read().dimensions);
   api.cancel();
   if(!rows.length){status('この基準からの寸法はすでに記入されています。');return;}
   panel.datumList(rows);return;
  }
  const cloud=action.kind==='cloud',id=action.view??hit,frame=sheet.layout[id];
  if(!frame||!drawingProjections[id]&&!id.startsWith('section-'))throw Error('正投影図または断面図の中を指定してください。');
  const p=locate(id,point);
  if(drawingPointOmitted(frame,p))throw Error('省略していない部分を指定してください。');
  if(!action.center){
   if(hit!==id)throw Error('対象に選んだ図の中をクリックしてください。');
   action.view=id;action.center=p;
   status(cloud?'変更箇所の反対側の角をクリックしてください。':'円周をクリックして部分断面の広さを指定します。');
   return;
  }
  const a=action.center;
  if(cloud){
   const entry={...action.entry,a,b:p,view:id};delete entry.review;
   if(!validRevision(entry)||a.some((n,i)=>Math.abs(n-p[i])*frame.scale<2))throw Error('変更箇所の反対側の角を離して指定してください。');
   const next=[...(options.revisions??[])];
   if(action.replaceIndex!=null)next[action.replaceIndex]=entry;else next.push(entry);
   api.history(next);panel.blank();return;
  }
  const radius=Math.hypot(p[0]-a[0],p[1]-a[1]);
  if(radius*frame.scale<1||radius>1e6)throw Error('少し離れた外周を指定してください。');
  if(radius>=Math.hypot(frame.width,frame.height)/frame.scale)throw Error('図の一部が入る範囲を指定してください。');
  api.cancel();windowAction(id,'local',{kind:'local',center:a,radius}).catch(e=>status(e.message));
 }
 function editor(d){
  const input=dialog.querySelector('#drawing-reference');
  input.parentElement.hidden=!d;input.checked=!!d?.referenceOnly;
  viewer.show(d);
 }
 return {pick,editor,reset(){panel.reset();viewer.close();parts.stop();},sync(){panel.sync();parts.sync();}};
}

export function workshopGuide(action,svg,p,map,near){
 let attributes,tag='line';
 if(action.kind==='datum'){
  if(!near)return;
  const a=map(near.name,near.line.a),b=map(near.name,near.line.b);
  attributes={x1:a[0],y1:a[1],x2:b[0],y2:b[1],'stroke-width':.9};
 }else if(action.center){
  const c=map(action.view,action.center);
  if(action.kind==='window'){tag='circle';attributes={cx:c[0],cy:c[1],r:Math.hypot(p[0]-c[0],p[1]-c[1])};}
  else{tag='rect';attributes={x:Math.min(c[0],p[0]),y:Math.min(c[1],p[1]),width:Math.abs(p[0]-c[0]),height:Math.abs(p[1]-c[1])};}
 }
 if(!attributes)return;
 const node=document.createElementNS(svg.namespaceURI,tag);
 for(const [key,value] of Object.entries({'data-action-preview':action.kind,fill:'none',stroke:action.kind==='cloud'?'#b43924':'#0186a5',
  'stroke-width':.45,'pointer-events':'none',...attributes}))node.setAttribute(key,value);
 svg.append(node);
}
