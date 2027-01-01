import {Box3,Vector3} from 'three';
import {measureFinish,dimensionText,relatedReading} from './command-finish.js';
import {advisedField,commandStages,commandState} from './command-state.js';

const make=(tag,cls,text='')=>{
 const e=document.createElement(tag);e.className=cls;e.textContent=text;return e;
};
const textOf=el=>el&&!el.hidden?el.textContent.trim():'';
const workflowIds={'tools-dialog':'machining-workflow','hole-panel':'hole-workflow',editor:'extrusion-workflow','extrude-distance':'extrusion-workflow'};
const previewData={'print-layout-dialog':'printLayout','text-sketch-dialog':'textSketchPreview','qr-code-dialog':'qrCodePreview','honeycomb-dialog':'honeycombPreview'};
const actionSelectors={
 'tools-dialog':'#cad-apply','part-workshop-dialog':'[data-action=apply]','assembly-dialog':'[data-id=apply]',
 'drawing-dialog':'#drawing-generate','section-panel':'#section-split','reference-image-panel':'#reference-image-sketch',
 'export-dialog':'#export-confirm',editor:'#apply','forma-sculpt':'[data-apply],[data-action=apply],[data-finish]',
};
const errorSelectors={
 'tools-dialog':'#cad-error','part-workshop-dialog':'[data-role=error]','assembly-dialog':'[data-id=error]',
 'section-panel':'#section-split-error','extrude-distance':'#viewport-depth-error','nut-pocket-dialog':'#nut-pocket-status',
 'forma-sculpt':'[data-error]',editor:'#error',
};
const statusSelectors={
 'part-workshop-dialog':'[data-role=status]','assembly-dialog':'[data-id=status]',
 'model-resize-panel':'[data-status]','export-dialog':'#export-preview-status','forma-sculpt':'[data-status]',
};
const directCommands=new Set(['sphere','coil','split','spline']);
const manualPreviews={
 storageTray:['[data-action=preview]','今の設定は未確認です。トレーの外形を確認してください。'],
 dovetail:['[data-action=preview]','今の設定は未確認です。凸部と溝のかみ合わせを確認してください。'],
 'model-resize-panel':['#model-resize-preview','「プレビューを計算」で変更後の寸法を確認してください。'],
};
function missingSelection(root,command,v,error,flow){
 const need=(message,key)=>({message,key});
 const empty=key=>Object.hasOwn(v,key)&&v[key]==='';
 if(command==='snap-lid-dialog'&&(!v.target||!v.lidTarget||v.target===v.lidTarget))
  return need('本体と蓋には、上下に接する別々のボディを選んでください。',!v.target?'target':'lidTarget');
 if(['dovetail','offsetHinge'].includes(command)&&(!v.target||!v.other||v.target===v.other))
  return need('接触する別々のボディを2つ選んでください。',!v.target?'target':'other');
 if(command==='join'&&flow?.step===0)return need('対象とツールに別々のボディを選んでください。','other');
 if(command==='shell'&&flow?.step===0)return need('開口面が未選択です。取り除く面を画面でクリックしてください。');
 if(command==='loft'&&flow?.step===0)return need('断面が足りません。異なる平面の閉じた輪郭を2つ以上、順に選んでください。');
 if(command==='pipe'&&empty('path'))return need('経路が未選択です。スケッチの線を選んでください。','path');
 if(command==='revolve'){
  if(v['revolve-kind']==='profile'&&empty('revolve-profile'))return need('回転する領域か面を選んでください。','revolve-profile');
  if(v['revolve-axis']==='SELECTED'&&/未選択/.test(textOf(root.querySelector('#revolve-axis-status'))))
   return need('回転軸が未選択です。直線をクリックするか、軸を一覧から選んでください。','revolve-axis');
 }
 if(['storageTray','motionSetup'].includes(command)&&!root.querySelector('[data-body]:checked'))
  return need('対象の部品に1つ以上チェックを入れてください。','[data-body]');
 if(command==='model-resize-panel'&&!root.querySelector('[data-resize-body]:checked'))
  return need('サイズを変更する部品を選んでください。','[data-resize-body]');
 if(command==='assembly-dialog'){
  for(const [key,name]of [['source','動かす部品'],['destination','相手の部品']]){
   if(/未選択/.test(textOf(root.querySelector('[data-id="'+key+'-name"]'))))
    return need(name+'の'+(v.mode==='plane'?'面':'円筒面')+'をクリックしてください。','[data-id="'+key+'"]');
  }
 }
 if(command==='reference-image-panel'&&empty('list'))return need('下絵にする画像を選択してください。');
 if(command==='hole-panel'&&flow?.step===0)return need('穴の位置が未指定です。平面上で穴の中心をクリックしてください。');
 if(['sketchOffset','pull','trimSurface','spline'].includes(command)&&/選択してください|クリックしてください|未選択/.test(error))return need(error);
 if(['shell','join','fillet','chamfer','move','split','trimSurface','coilJoint','enclose'].includes(command)&&empty('target'))
  return need('加工する部品を選んでください。部品がない場合は先に立体を作成してください。','target');
}

function bindings(root){
 const {id}=root,prefix=id.replace(/-(dialog|panel)$/,'');
 const query=s=>root.querySelector(s);
 return {
  apply:query(actionSelectors[id]||'#'+prefix+'-apply'),
  error:query(errorSelectors[id]||'#'+prefix+'-error'),
  status:query(statusSelectors[id]||'#'+prefix+'-status'),
  workflow:document.getElementById(workflowIds[id]),
  host:document.getElementById('canvas-host'),
 };
}

function readInputs(root,command,v,issue,fields,b){
 const {apply,workflow,host}=b,disabled=!!apply?.disabled;
 const flow=workflow&&!workflow.hidden?{step:Number(workflow.dataset.step),detail:textOf(workflow.querySelector('p'))}:null;
 const phase=root.id==='tools-dialog'?host?.dataset.machiningPreviewPhase:'';
 const error=textOf(b.error),status=textOf(b.status);
 const missing=missingSelection(root,command,v,error,flow);
 const inputs=fields.filter(f=>!f.el.matches(':disabled,[readonly]'));
 const blank=inputs.find(f=>!f.el.validity.valid||f.el.value===''&&f.key!=='ridgeWidth'&&
  (['radius','distance','diameter','thickness','pitch','turns','wire','bodyWall','lidWall','clearance','ridge','insertion','floor'].includes(f.key)||/正しい数値|入力してください/.test(error)));
 const invalid=blank?{key:blank.key,message:blank.name+'に有効な数値を入力してください。'}:null;
 const manual=manualPreviews[command];
 const depth=root.id==='extrude-distance'?'viewport-depth':'depth';
 const awaiting=workflowIds[root.id]==='extrusion-workflow'&&flow?.step===1&&v[depth]===0?
  {key:depth,message:'距離を入力するか、矢印をドラッグしてください。'}:null;
 const button=manual&&root.querySelector(manual[0]);
 const precise=root.querySelector('.precision-preview-confirm:enabled');
 const precision=precise&&(!manual||/精密確認|手動/.test(error))&&
  (phase==='draft'||/精密確認|手動|おまかせ/.test(error+' '+status));
 const submitting=disabled&&/確定中|保存中|作成中|実行中|計算中/.test(textOf(apply))?textOf(apply):'';
 const failed=!!error&&!disabled&&phase!=='precise'&&/できません|失敗|エラー|不足|未選択|指定してください|入力してください|を選択してください|選び直して/.test(error);
 const editing=inputs.some(f=>f.el===document.activeElement);
 const verified=flow?.step===3||phase==='precise'||!disabled&&!!apply&&!directCommands.has(command);
 const state=commandState({command,disabled,missing,issue,invalid,awaiting,error,status,workflow:flow,phase,
  submitting,failed,editing,verified,precision,manual:button&&!button.disabled?{message:manual[1]}:null});
 if(state.kind==='error'&&!state.target)state.target=advisedField(state.message,inputs.filter(f=>!f.el.closest('[hidden]')));
 return {state,button,precise,ready:!disabled&&!state.kind,phase,error,status,flow};
}

function finishedExtent(preview,command){
 const meta=preview?.userData?.finished;
 if(!meta||meta.command!==command||!meta.count)return;
 const bounds=new Box3();
 for(let i=0;i<meta.count;i++){
  const g=preview.children[i]?.geometry;
  if(!g)return;
  // Local coordinates exclude a temporary opening or exploded pose.
  if(!g.boundingBox)g.computeBoundingBox();
  bounds.union(g.boundingBox);
 }
 if(!bounds.isEmpty())return bounds.getSize(new Vector3());
}

function measurements(root,command,v,b,context,view,fit){
 const {host}=b;
 let analysis;
 if(context.ready){
  // During a hinge edit the old geometry intentionally stays visible while
  // the replacement is computed. It must not be used as a measurement.
  const part=root.id==='part-workshop-dialog';
  if(!part||host?.hasAttribute('data-workshop-preview')){
   analysis=view?.scene.children.find(o=>o.visible&&o.userData.commandAid?.command===command)?.userData.commandAid.analysis;
  }
  const key=previewData[command];
  if(key&&host?.dataset[key]){
   try{analysis=JSON.parse(host.dataset[key]);}catch{/* Preview is being replaced. */}
  }
 }
 const extent=context.ready&&context.phase==='precise'?finishedExtent(view?.getPreview(root.id),command):undefined;
 const rows=measureFinish(command,v,{analysis,fit,extent,rimRadius:command==='coil'?view?.getRim()?.radius:undefined});
 return {rows,measured:!!(analysis||extent)};
}

function finishPanel(bar){
 const panel=make('details','command-finish'),title=make('summary',''),body=make('dl','finish-list');
 const origin=make('span','finish-origin');
 const label=make('span','finish-title','仕上がり寸法'),values=make('span','finish-values');
 title.append(label,origin,values);panel.append(title,body);bar.append(panel);panel.hidden=true;
 let last='';
 function render({rows,measured}){
  panel.hidden=!rows.length;
  const signature=JSON.stringify([rows,measured]);
  if(last===signature)return;
  last=signature;
  panel.dataset.source=measured?'preview':'input';
  origin.textContent=measured?'プレビュー反映済み':'入力値から計算';
  const flagged=rows.filter(r=>r.problem);
  const summary=flagged.length?flagged.slice(0,1):rows.slice(0,2);
  panel.classList.toggle('finish-problem',flagged.length>0);
  values.replaceChildren(...summary.map(r=>make('span','',(r.problem?'要確認　':'')+r.label+' '+dimensionText(r))));
  const parts=[];
  for(const row of rows){
   const name=make('dt','',row.label),value=make('dd','',dimensionText(row));
   if(row.problem){
    name.className=value.className='finish-alert';
    value.append(make('small','','要確認　'+row.problem));
   }
   parts.push(name,value);
  }
  body.replaceChildren(...parts);
 }
 return {render,clear(){last='';panel.hidden=true;panel.open=false;body.replaceChildren();values.replaceChildren();}};
}

function stepsPanel(bar){
 const steps=make('ol','command-steps');
 steps.setAttribute('aria-label','設定の進捗');
 bar.querySelector('.guide-switch').after(steps);
 let previous='';
 return (labels,step)=>{
  const signature=labels.join('|')+step;
  if(signature===previous)return;
  previous=signature;steps.dataset.step=String(step);
  const items=[];
  for(const [n,name]of labels.entries()){
   if(!name)continue;
   const li=make('li',''),mark=make('span','step-index',n<step?'✓':String(items.length+1));
   mark.setAttribute('aria-hidden','true');
   if(n<step)li.dataset.complete='';
   if(n===step)li.setAttribute('aria-current','step');
   li.append(mark,document.createTextNode(name));items.push(li);
  }
  steps.replaceChildren(...items);
 };
}

export function commandProgress(root,bar,warning,view,schedule,unfold){
 const finish=finishPanel(bar),steps=stepsPanel(bar);
 const guard=make('div','command-guard'),message=make('span','guard-copy'),jump=make('button','guard-action');
 guard.hidden=true;guard.setAttribute('aria-live','polite');guard.setAttribute('aria-atomic','true');
 jump.type='button';guard.append(message,jump);
 let command='',b,handler,footer,muted,painted='',readings=[];
 const observer=new MutationObserver(records=>{
  if(records.some(r=>r.type!=='attributes'||r.oldValue!==r.target.getAttribute(r.attributeName)))schedule();
 });
 function open(key){
  command=key;b=bindings(root);
  const {apply,workflow,error,status,host}=b;
  if(apply){
   footer=apply.parentElement;
   if(footer===root||['drawing-dialog','reference-image-panel','forma-sculpt'].includes(root.id)){
    apply.before(guard);
   }else{
    footer.classList.add('command-actions');footer.prepend(guard);
   }
   guard.prepend(warning);
  }else bar.append(guard);
  const watch=(node,attributes,content=false)=>{
   if(node)observer.observe(node,{attributes:true,attributeOldValue:true,attributeFilter:attributes,childList:content,subtree:content,characterData:content});
  };
  watch(apply,['disabled'],true);watch(error,['hidden'],true);watch(status,['hidden'],true);
  watch(workflow,['hidden','data-step'],true);
  watch(root.querySelector('.precision-preview-confirm'),['disabled']);
  watch(root.querySelector('#revolve-axis-status'),['hidden'],true);
  if(manualPreviews[key])watch(root.querySelector(manualPreviews[key][0]),['disabled']);
  if(root.id==='tools-dialog')watch(host,['data-machining-preview-phase']);
  if(root.id==='part-workshop-dialog')watch(host,['data-workshop-preview']);
  if(previewData[key])watch(host,['data-'+previewData[key].replace(/[A-Z]/g,c=>'-'+c.toLowerCase())]);
 }
 function locate(el){
  if(!el?.isConnected||el.matches(':disabled'))return;
  unfold(el);el.scrollIntoView({block:'center',behavior:'instant'});el.focus({preventScroll:true});
 }
 jump.onclick=e=>{e.preventDefault();e.stopPropagation();handler?.();};
 function reading(key){
  const row=relatedReading(key,readings);
  return row?(row.problem?'要確認　':'')+row.label+' '+dimensionText(row):'';
 }
 function update(key,v,issue,fields,controls,fit){
  if(key!==command){close();open(key);}
  const context=readInputs(root,key,v,issue,fields,b);
  const {state,button,precise,flow}=context;
  const stages=commandStages(key,{direct:directCommands.has(key)&&state.step!==2,settings:['join','loft','spline','mirror'].includes(key)});
  steps(stages,state.step);
  const result=measurements(root,key,v,b,context,view,fit);
  readings=result.rows;finish.render(result);
  const primary=state.kind==='fix'&&b.apply;
  const el=state.target?.startsWith('[')?root.querySelector(state.target):controls.get(state.target);
  let label='';
  handler=null;
  if(state.target==='precision'){label='精密確認';handler=()=>precise.click();}
  else if(state.target==='manual'){label=textOf(button);handler=()=>button.click();}
  else if(el&&!el.matches(':disabled')){label='項目へ';handler=()=>locate(el);}
  const signature=[state.kind,state.message,label,!!primary].join('|');
  if(signature!==painted){
   painted=signature;
   guard.dataset.kind=state.kind;
   guard.hidden=!state.kind;
   message.textContent=primary?'':state.message;
   jump.hidden=!handler;jump.textContent=label;
   if(b.apply)warning.hidden=!primary;
  }
  // Preserve the original status nodes for the command's own logic.
  const manualHint=state.target==='manual'&&/^(?:寸法を確認して精密プレビュー|設定を変更しました。プレビュー)/.test(context.status);
  const repeated=manualHint?b.status:state.kind&&b.error&&!b.error.childElementCount&&context.error&&
   (primary||state.message.startsWith(context.error))?b.error:null;
  if(repeated!==muted){muted?.classList.remove('command-echo');muted=repeated;muted?.classList.add('command-echo');}
  if(flow&&b.workflow)b.workflow.classList.add('command-tracked');
 }
 function close(){
  observer.disconnect();
  if(!command)return;
  guard.remove();guard.hidden=true;warning.hidden=false;bar.append(warning);
  muted?.classList.remove('command-echo');footer?.classList.remove('command-actions');
  b.workflow?.classList.remove('command-tracked');
  finish.clear();readings=[];command=painted='';handler=footer=muted=b=null;
 }
 return {update,close,reading};
}
