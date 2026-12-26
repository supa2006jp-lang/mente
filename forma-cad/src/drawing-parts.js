import {defaultDrawingViews} from './drawing-view-preferences.js';
import {drawingSheet} from './drawing-sheet.js';
import {productionLayout} from './drawing-production-layout.js';
import {productionCandidates,placeProductionItems} from './drawing-production.js';
import {drawingPDFIssues} from './drawing-sheet-check.js';
import {optimizeDrawingLayout} from './drawing-auto-layout.js';
import {KernelClient} from './kernel-client.js';

// Per-part drawings are independent snapshots. Never borrow the assembly's
// leader coordinates, locks, section lines, comments or dimension references.
export function partDrawing(data,options,name,hidden,annotate=true){
 const {paper,orientation,material,date,revision,dimensionColors,dimensionFontSize}=options;
 const o={paper,orientation,name:name.slice(0,80),material,date,revision,frame:true,isoMode:'hidden',layout:'compact',
  dimensionColors,viewSelection:defaultDrawingViews,viewTitlePositions:{top:{offset:[-21,-8]}}};
 const plan=productionLayout(data,o)??optimizeDrawingLayout(data,{scale:1,dimensions:[],options:o,comment:''});
 const scale=plan.scale;
 Object.assign(o,{positions:plan.positions,paper:plan.paper});
 const blank=drawingSheet(data,scale,hidden,[],'',o);
 if(!annotate)return blank;
 const draft=productionCandidates(data,blank).filter(i=>!i.optional);
 const {dimensions,leaders}=placeProductionItems(draft,blank,[],[],{fontSize:dimensionFontSize});
 return drawingSheet(data,scale,hidden,dimensions,'',{...o,leaders});
}

export function installPartDrawings(dialog,{read,preview,status}){
 const get=id=>dialog.querySelector('#drawing-parts-'+id);
 const toggles=get('list'),start=get('start'),cancel=get('stop'),progress=get('status');
 let currentKey='',job=null;
 const chosen=()=>[...toggles.querySelectorAll('input:checked')].map(el=>({id:el.value,name:el.parentNode.textContent}));
 function buttons(){
  const {ready}=read(),count=chosen().length;
  start.disabled=!ready||!count||!!job;
  start.textContent=count?'まとめてPDFを確認（'+count+'枚）':'部品を選んでください';
  for(const input of toggles.querySelectorAll('input'))input.disabled=!!job;
  cancel.hidden=!job;get('all').disabled=get('none').disabled=get('annotate').disabled=!!job;
 }
 function stop(){
  if(!job)return;
  const previous=job;job=null;
  previous.worker.reset();progress.textContent='一括作成を中止しました。編集中の図面はそのままです。';buttons();
 }
 function sync(){
  const {targets,getName}=read();
  const key=JSON.stringify(targets.map(id=>[id,getName(id)]));
  if(key!==currentKey){
   if(job)stop();currentKey=key;toggles.replaceChildren();progress.textContent='';
   for(const id of targets){
    const label=document.createElement('label'),control=document.createElement('input');
    control.type='checkbox';control.value=id;control.checked=true;
    label.append(control,document.createTextNode(getName(id)));toggles.append(label);
   }
  }
  buttons();
 }
 toggles.onchange=buttons;
 for(const id of ['all','none'])get(id).onclick=()=>{
  for(const input of toggles.querySelectorAll('input'))input.checked=id==='all';
  buttons();
 };
 cancel.onclick=stop;
 dialog.addEventListener('close',()=>{stop();currentKey='';});
 start.onclick=async()=>{
  const config=read();
  if(job||!config.ready)return;
  const {features,options,frontFrame,hidden,threads,stem}=config;
  const selected=chosen(),annotate=get('annotate').checked;
  if(!selected.length)return;
  const task={worker:new KernelClient()};job=task;buttons();
  const pages=[],failures=[];
  try{
   for(const [i,{id,name}] of selected.entries()){
    if(job!==task)return;
    const prefix='部品 '+(i+1)+' / '+selected.length+'　'+name;
    progress.textContent=prefix;
    try{
     const spec={type:'orthographic',targets:[id],views:defaultDrawingViews,sections:[],frontFrame};
     if(threads)spec.threadDisplay={...threads,timeout:0};
     const part=await task.worker.request({features,spec},300000,p=>{
      if(job===task&&p.stage)progress.textContent=prefix+'　'+p.stage;
     });
     if(job!==task)return;
     const tag=String(i+1).padStart(2,'0')+'  '+name;
     let page=partDrawing(part,options,tag,hidden,annotate);
     let checks=drawingPDFIssues([page],{checkBounds:true});
     if(checks.some(c=>c.kind==='layout')&&options.paper!=='A3'){
      const large=partDrawing(part,{...options,paper:'A3'},tag,hidden,annotate);
      const next=drawingPDFIssues([large],{checkBounds:true});
      if(next.length<checks.length){page=large;checks=next;}
     }
     if(checks.some(c=>c.kind==='layout'))throw Error('用紙に収まりません。主要寸法をオフにするか、用紙を変えてください。');
     pages.push({...page,report:tag,fileStem:stem+'-部品図',partName:name});
    }catch(error){
     if(job!==task)return;
     failures.push(name+'（'+error.message+'）');task.worker.reset();
    }
   }
   if(job!==task)return;
   if(failures.length)throw Error('作成できない部品があります。選択を見直してください。'+failures.join('、'));
   const issues=drawingPDFIssues(pages,{checkBounds:true});
   progress.textContent=pages.length+'部品を作成しました。'+(issues.length?'重なりなど '+issues.length+'件を確認してください。':'');
   await preview(pages,issues);
  }catch(error){
   if(job===task){progress.textContent=error.message;status(error.message);}
  }finally{
   task.worker.reset();
   if(job===task){job=null;buttons();}
  }
 };
 return {sync,stop};
}
