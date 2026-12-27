import {buildQuickChange,holeOptions,updatePreset} from './solid-quick-edit.js';
import {metricThreadPitchOptions} from './metric-thread-pitches.js';
import {displayedHole,displayedPoint} from './solid-source.js';
import {mm,edgeDistance,localPoint,locateFromEdges} from './hole-layout.js';
import {holeDepth} from './solid-selection-info.js';
import {holeHandles} from './solid-hole-handles.js';
import {dimensionLines} from './solid-dimension-lines.js';
import {worldPoint} from './frames.js';
import {prepareHoleMove,removeFeature} from './solid-feature-tools.js';
import {createImpactPanel} from './solid-impact.js';
import {mountFaceMirrorGap} from './face-mirror-gap.js';

export function createInlineEditor({root,workflow,preview,isCurrent,back,detail,repeat,describeError,placement,tools,bodyName,presetForm}){
 const doc=root.ownerDocument;
 function make(tag,text,cls){
  const el=doc.createElement(tag);
  if(text)el.textContent=text;
  if(cls)el.className=cls;
  return el;
 }
 function button(text,action,fn){
  const el=make('button',text);el.type='button';el.dataset.inline=action;el.onclick=fn;return el;
 }
 function checkbox(text,checked,fn){
  const label=make('label'),box=make('input');box.type='checkbox';box.checked=checked;
  box.onchange=()=>fn(box.checked);label.append(box,make('span',text));return label;
 }
 function selectOptions(input,options,value){
  input.replaceChildren();
  for(const option of options){
   const [key,name]=Array.isArray(option)?option:[option,option];
   const el=make('option',String(name));el.value=String(key);el.selected=String(key)===String(value);input.append(el);
  }
 }
 let token=0,handles=null,positionEdit=null,compareCleanup=null,extra=null;
 function clear(){
  token++;
  extra?.dispose?.();extra=null;
  handles?.dispose();handles=null;
  positionEdit?.dispose();positionEdit=null;
  compareCleanup?.();compareCleanup=null;
  root.onkeydown=null;
  if(!root.hidden){workflow.cancel();root.hidden=true;root.replaceChildren();}
 }
 function comparison(){
  const b=button('押している間だけ変更前を表示','compare');
  b.hidden=true;b.setAttribute('aria-pressed','false');
  const win=doc.defaultView;
  function hold(value){
   if(b.hidden&&value)return;
   b.setAttribute('aria-pressed',String(value));
   handles?.hide(value);
   extra?.hide?.(value);
   b.textContent=value?'変更前を表示中　離すと変更後':'押している間だけ変更前を表示';
   preview.hold(value);
  }
  function release(){if(b.getAttribute('aria-pressed')==='true')hold(false);}
  b.onpointerdown=e=>{
   if(e.button!==0)return;
   b.setPointerCapture(e.pointerId);hold(true);
  };
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=b.onblur=release;
  b.onkeydown=e=>{
   if([' ','Enter'].includes(e.key)){e.preventDefault();e.stopPropagation();if(!e.repeat)hold(true);}
  };
  b.onkeyup=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();release();}};
  b.oncontextmenu=e=>e.preventDefault();
  win.addEventListener('blur',release);
  compareCleanup=()=>{win.removeEventListener('blur',release);release();};
  root.append(b);return b;
 }
 function heading(text){
  clear();
  const row=make('div',null,'solid-inline-head');
  row.append(button('‹ 戻る','back',back),make('strong',text));
  root.append(row);root.hidden=false;
 }
 function inputRow(field){
  const row=make('label',null,'solid-field');
  const el=make(field.type==='select'?'select':'input');
  if(field.type==='select')selectOptions(el,field.options,field.value);
  else{
   el.type=field.type;
   if(field.type==='checkbox')el.checked=field.value;
   else{el.step='any';el.min=field.min;el.max=field.max;el.value=field.value;el.required=true;}
  }
  el.dataset.key=field.key;el.setAttribute('aria-label',field.label);
  row.append(make('span',field.label),el);
  if(field.type==='number'||field.key==='pitch')row.append(make('small','mm'));
  root.append(row);return el;
 }
 function errorBox(){
  const error=make('div',null,'solid-inline-status');
  error.setAttribute('role','status');root.append(error);
  return (message,failed=false)=>{error.textContent=message;error.toggleAttribute('data-error',failed);};
 }
 // A batch always goes through the same CAD replay as a single dimension.
 // A result can only be applied to the exact selection and document that
 // started the preview, and is discarded when any input changes.
 function custom(ctx,tool){
  heading(tool.title);
  const opened=token,valid=()=>opened===token&&isCurrent(ctx);
  let version=0,cache=null,compare,status,inspect,submit;
  function change(){
   if(!valid()||!status)return;
   ++version;cache=null;workflow.cancel();compare.hidden=true;
   try{
    const note=extra.render?.();
    status(note||'');submit.disabled=inspect.disabled=false;
   }catch(e){
    status(describeError(e),true);submit.disabled=inspect.disabled=true;
   }
  }
  try{
   extra=tool.mount({root,doc,make,button,inputRow,checkbox,placement,preview,change,valid});
  }catch(e){errorBox()(describeError(e),true);return;}
  status=errorBox();
  async function process(apply){
   if(!valid())return;
   const n=++version,current=()=>valid()&&n===version;
   try{
    submit.disabled=inspect.disabled=true;
    if(!cache){
     const edit=extra.build();
     status('形状と後の工程を再計算しています…');
     const features=await workflow.replay(edit,current,status);
     if(!features||!current())return;
     cache={...edit,features};
    }
    if(apply){
     if(cache.confirm&&!doc.defaultView.confirm(cache.confirm))return;
     if(current())workflow.apply(ctx.history,cache.features,cache.message,cache.targets);
    }else{
     preview.result(ctx,cache.features,cache.targets);compare.hidden=false;
     status(cache.summary||'変更後の形状を確認し、適用してください。');
    }
   }catch(e){
    if(current()){cache=null;preview.clear();compare.hidden=true;status(describeError(e),true);}
   }finally{if(current())submit.disabled=inspect.disabled=false;}
  }
  const bar=make('div',null,'solid-inline-buttons');
  inspect=button('形状を確認','preview',()=>process(false));submit=button('適用','apply',()=>process(true));
  bar.append(inspect,submit);root.append(bar);compare=comparison();
  root.onkeydown=e=>{if(e.key==='Enter'&&e.target.type==='number'&&!e.isComposing){e.preventDefault();inspect.click();}};
  change();
 }
 function faceMirror(ctx,mirror){
  heading('この面でミラー');
  const opened=token;
  extra=mountFaceMirrorGap({root,make,button,inputRow,errorBox,back,mirror,describeError,ctx,placement,
   valid:()=>token===opened&&isCurrent(ctx)});
 }
 function open(ctx,item,editor){
  heading('変更前　'+editor.title);
  const opened=token,values={...editor.initial},controls=new Map(),chosen=new Set([editor.id]);
  let version=0,cache=null,all,list,submit,inspect,compare,preset;
  const valid=()=>opened===token&&isCurrent(ctx);
  const picked=()=>editor.matches.filter(f=>chosen.has(f.id));
  function reset(){
   version++;cache=null;workflow.cancel();
   impact.set(ctx.history,[...chosen]);
   submit.disabled=inspect.disabled=!chosen.size;
   submit.textContent=chosen.size>1?chosen.size+'件に適用':'適用';
   compare.hidden=true;
   status(chosen.size>1?'チェックした '+chosen.size+' 件の、変更した項目だけを揃えます。':
    chosen.size?'':'変更する加工にチェックを付けてください。');
  }
  function sync(key){
   updatePreset(editor,values,key);
   if(key==='nominal')selectOptions(controls.get('pitch'),metricThreadPitchOptions(values.nominal),values.pitch);
   for(const [id,input] of controls){
    if(input.type!=='checkbox'&&id!==key)input.value=Number.isNaN(values[id])?'':String(values[id]);
    const disabled=id==='depth'&&(values.through??!!editor.source.holeChamfer?.exit)||
     ['length','offset'].includes(id)&&values.fullLength||id==='pull'&&!values.autoPull;
    input.disabled=!!disabled;input.parentElement.hidden=!!disabled;
   }
  }
  for(const field of editor.fields){
   const input=inputRow(field);controls.set(field.key,input);
   input.addEventListener(field.type==='number'?'input':'change',()=>{
    values[field.key]=field.type==='checkbox'?input.checked:field.type==='number'?input.valueAsNumber:
     typeof field.value==='number'?Number(input.value):input.value;
    sync(field.key);reset();preset?.refresh();
   });
  }
  sync('');
  if(editor.note)root.append(make('p',editor.note));
  if(editor.matches.length>1){
   const count=editor.matches.length;
   all=checkbox((editor.byDiameter?'同じ直径の穴':editor.kind==='hole'?'同じ規格の穴':editor.kind==='thread'?'同じ規格のめねじ':'同じ寸法の加工')+'をまとめて変更（'+count+'件）',false,checked=>{
    chosen.clear();if(!checked)chosen.add(editor.id);else editor.matches.forEach(f=>chosen.add(f.id));
    list.hidden=!checked;
    list.querySelectorAll('input').forEach(box=>box.checked=chosen.has(box.value));
    reset();preview.features(ctx,picked());
   });
   all.className='solid-batch-toggle';root.append(all);
   list=make('div',null,'solid-batch-list');list.hidden=true;root.append(list);
   for(const f of editor.matches){
    const mouth=f.hole?displayedHole(ctx.history,f):null;
    const point=mouth?[mouth.x,mouth.y,mouth.z]:f.spec?.type==='thread'?displayedPoint(ctx.history,f,f.spec.target,f.spec.surfacePoint):null;
    const pos=point?(mouth?holeDepth(f)+'　中心 ':'位置 ')+'('+point.map(mm).join(', ')+') mm':f.name||editor.title;
    const row=checkbox((ctx.history.indexOf(f)+1)+'．'+pos+(f===editor.source?'　選択元':''),f===editor.source,checked=>{
     if(checked)chosen.add(f.id);else chosen.delete(f.id);
     reset();preview.features(ctx,picked());
    });
    row.querySelector('input').value=f.id;
    row.onpointerenter=row.onfocusin=()=>{if(!cache)preview.features(ctx,[f]);};
    row.onpointerleave=row.onfocusout=()=>{if(!cache)showPreview();};
    list.append(row);
   }
  }
  function showPreview(){
   if(!valid())return;
   if(cache){preview.result(ctx,cache.features,cache.targets);compare.hidden=false;}
   else preview.features(ctx,picked());
  }
  const status=errorBox();
  const footer=make('div',null,'solid-inline-buttons');
  async function process(apply){
   if(!valid())return;
   const revision=++version;
   const current=()=>valid()&&version===revision;
   try{
    submit.disabled=inspect.disabled=true;
    impact.reset();
    if(!cache){
     const change=buildQuickChange(ctx,editor,values,[...chosen]);
     status('加工を再計算しています…');
     const next=await workflow.replay(change,current,status);
     if(!current()||!next)return;
     cache={features:next,targets:change.targets,changed:change.changed};
    }
    if(!current())return;
    if(apply)workflow.apply(ctx.history,cache.features,chosen.size+'件の加工を変更しました',ctx.ids);
    else{
     cache.targets=impact.set(cache.features,[...chosen],cache.changed,true);
     showPreview();status(chosen.size+'件を再計算しました。形状を確認して適用してください。');
    }
   }catch(error){
    if(current()){preview.clear();cache=null;compare.hidden=true;impact.set(ctx.history,[...chosen]);status(describeError(error),true);}
   }finally{
    if(current()){
     submit.disabled=inspect.disabled=!chosen.size;
    }
   }
  }
  inspect=button('形状を確認','preview',()=>process(false));
  submit=button('適用','apply',()=>process(true));footer.append(inspect,submit);root.append(footer);
  compare=comparison();
  const impact=createImpactPanel({root,ctx,preview,compare,restore:showPreview,bodyName});
  impact.set(ctx.history,[...chosen]);
  const more=make('div',null,'solid-inline-buttons');
  if(!editor.byDiameter&&editor.kind!=='chamfer')more.append(button('詳細設定','details',()=>{if(valid())detail(item);}));
  if(!editor.byDiameter&&['hole','fillet','chamfer'].includes(editor.kind)){
   const settings=()=>{
    if([...controls.values()].some(el=>!el.disabled&&!el.checkValidity()))return null;
    return editor.kind==='hole'?{type:'hole',sourceId:editor.source.id,options:holeOptions(editor.source,values)}:
     {type:editor.kind,value:values.radius??values.distance};
   };
   more.append(button('同じ設定で連続加工','repeat',()=>{
    if(!valid())return;
    const input=settings();
    if(!input){status('寸法を確認してください。',true);return;}
    repeat(input);
   }));
   preset=presetForm(settings);
  }
  if(more.childElementCount)root.append(more);
  if(preset)root.append(preset);
  if(editor.byDiameter){
   const check=all.querySelector('input');check.checked=true;check.onchange();
  }else{
   const extra=tools(item,true);
   if(extra){
    root.append(extra);
    const syncExtras=()=>{extra.hidden=chosen.size!==1||!chosen.has(editor.id);};
    all?.addEventListener('change',syncExtras);
    list?.addEventListener('change',syncExtras);
   }
  }
  root.onkeydown=e=>{
   if(e.key==='Enter'&&!e.isComposing&&e.target.type==='number'){e.preventDefault();inspect.click();}
  };
  showPreview();
 }
 function position(ctx,f){
  heading('穴の位置変更');
  const opened=token,valid=()=>opened===token&&isCurrent(ctx);
  try{positionEdit=prepareHoleMove(ctx,f);}catch(e){errorBox()(describeError(e),true);return;}
  const edit=positionEdit,{refs,face,origin}=edit;
  const note=make('p',f.holeMate?'相手穴も一緒に移動します。':edit.includesThread?'下穴とめねじを一緒に動かします。':'穴の中心を、元の面の端から指定します。');
  root.append(note);
  let uv=[...origin],center=edit.point.clone(),cache=null,version=0;
  const options=Object.entries(refs).map(([k,r])=>[k,r.label]);
  const inputs=['U','V'].map((axis,i)=>{
   const ref=make('select'),input=make('input');
   ref.dataset.ref=axis;ref.setAttribute('aria-label',axis+'の基準辺');
   selectOptions(ref,options,i?'bottom':'left');
   input.dataset.key='distance'+axis;input.type='number';input.step='any';input.min=0;input.max=100000;
   input.setAttribute('aria-label',axis+'の基準辺から穴の中心までの距離 (mm)');
   const label=make('label',null,'solid-field solid-distance');
   label.append(ref,input,make('small','mm'));root.append(label);
   return {ref,input};
  });
  const hint=make('p');root.append(hint);
  const status=errorBox();
  const buttons=make('div',null,'solid-inline-buttons');
  const inspect=button('形状を確認','preview',()=>process(false));
  const submit=button('適用','apply',()=>process(true));
  buttons.append(inspect,submit);root.append(buttons);
  const compare=comparison();
  const impact=createImpactPanel({root,ctx,preview,compare,bodyName,restore:()=>{
   if(!valid())return;
   if(cache){preview.result(ctx,cache.features,cache.targets);compare.hidden=false;}
   else redraw();
  }});
  const reset=button('元の位置に戻す','reset-position',()=>set([...origin]));
  root.append(reset);
  const fields=()=>inputs.map(({ref})=>refs[ref.value]);
  function syncDistances(){
   inputs.forEach(({input},i)=>{input.value=String(Number(edgeDistance(fields()[i],uv).toFixed(6)));});
  }
  function redraw(){
   version++;cache=null;workflow.cancel();compare.hidden=true;
   impact.reset();
   handles.hide(false);handles.pause(false);
   inspect.disabled=submit.disabled=false;reset.disabled=false;
   const [x,y,z]=center.toArray(),moved={...f,x,y,z};
   const history=ctx.history.map(g=>g===f?moved:g);
   preview.features({...ctx,history},[moved]);
   handles.set(uv);
   extra.sync();
   status('元の中心から　U '+mm(uv[0]-origin[0])+' / V '+mm(uv[1]-origin[1])+' mm');
  }
  function set(next){
   uv=next;center=worldPoint(face,uv);syncDistances();redraw();
  }
  function read(){
   try{
    center=locateFromEdges(face,fields(),inputs.map(({input})=>input.valueAsNumber));
    uv=localPoint({point:center,face});redraw();
   }catch(e){fail(e);}
  }
  function fail(e){
   version++;cache=null;workflow.cancel();compare.hidden=true;
   impact.reset();
   handles.hide(false);handles.pause(false);inspect.disabled=submit.disabled=true;
   status(describeError(e),true);
  }
  for(const {ref,input} of inputs){
   ref.onchange=()=>{syncDistances();read();};
   input.oninput=read;
  }
  handles=holeHandles(placement,edit,set,ctx,f);
  extra=dimensionLines({ctx,f,edit,placement,inputs,root,hint,readUV:()=>uv,set,fail,inspect:()=>inspect.click()});
  let lastStep;
  const draw=handles.update;
  handles.update=()=>{
   draw();
   const step=placement.getStep();
   if(lastStep!==step){
    lastStep=step;
    hint.textContent='中央の＋で面上を移動、矢印で一方向に移動。'+(step?'中央・中点・穴の中心線と '+step+' mm 刻みに吸着。Alt で解除。':'吸着なし。')+'図の数値も編集できます。'+(root.querySelector('[data-distance-from]')?'芯々は基準穴からの距離です。':'');
   }
  };
  async function process(apply){
   if(!valid())return;
   const revision=++version,current=()=>valid()&&revision===version;
   try{
    inspect.disabled=submit.disabled=true;handles.pause(true);impact.reset();
    if(!cache){
     const change=edit.change(center);
     status('移動した穴を再計算しています…');
     const next=await workflow.replay(change,current,status);
     if(!next||!current())return;
     cache={features:next,targets:change.targets,changed:change.changed};
    }
    if(apply)workflow.apply(ctx.history,cache.features,'穴の位置を変更しました',ctx.ids);
    else{
     cache.targets=impact.set(cache.features,[f.id],cache.changed,true);
     preview.result(ctx,cache.features,cache.targets);compare.hidden=false;
     status('位置を確認して適用してください。矢印でさらに調整できます。');
    }
   }catch(e){
    if(current()){cache=null;preview.clear();compare.hidden=true;status(describeError(e),true);}
   }finally{
    if(current()){handles.pause(false);inspect.disabled=submit.disabled=false;}
   }
  }
  root.onkeydown=e=>{if(e.key==='Enter'&&e.target.type==='number'&&!e.isComposing){e.preventDefault();inspect.click();}};
  set(uv);handles.update();
 }
 async function remove(ctx,f){
  heading('加工を解除');
  const opened=token,current=()=>opened===token&&isCurrent(ctx),status=errorBox();
  try{
   status('部品を残して再計算しています…');
   const next=await workflow.replay(removeFeature(ctx,f),current,status);
   if(next&&current())workflow.apply(ctx.history,next,'選んだ加工を解除しました',ctx.ids);
  }catch(e){if(current())status(describeError(e),true);}
 }
 function repeatForm(ctx){
  heading('連続加工');
  const type=inputRow({key:'type',label:'加工',type:'select',value:ctx.kind==='edge'?'fillet':'hole',
   options:[['hole','穴あけ'],['fillet','フィレット'],['chamfer','面取り']]});
  const dimension=(key,label,value)=>inputRow({key,label,value,min:.1,max:10000,type:'number'});
  const diameter=dimension('diameter','穴径',4),through=inputRow({key:'through',label:'貫通',type:'checkbox',value:true});
  const depth=dimension('depth','深さ',5),radius=dimension('radius','半径',1),distance=dimension('distance','面取り幅',1);
  const hint=make('p');root.append(hint);
  const status=errorBox();
  function change(){
   const hole=type.value==='hole';
   for(const [el,enabled] of [[diameter,hole],[through,hole],[depth,hole&&!through.checked],[radius,type.value==='fillet'],[distance,type.value==='chamfer']]){
    el.parentElement.hidden=el.disabled=!enabled;
   }
   status('');hint.textContent='開始後、'+(hole?'平面上で穴の中心':'加工したい辺')+'を順にクリックします。1回ずつ元に戻せます。';
  }
  through.onchange=type.onchange=change;change();
  function settings(){
   if([diameter,depth,radius,distance].some(el=>!el.disabled&&!el.checkValidity()))return null;
   return type.value==='hole'?{type:'hole',options:{diameter:diameter.valueAsNumber,through:through.checked,depth:depth.valueAsNumber,shaft:0,rim:0}}:
    {type:type.value,value:(type.value==='fillet'?radius:distance).valueAsNumber};
  }
  const start=button('連続加工を開始','start',()=>{
   if(!isCurrent(ctx))return;
   const input=settings();
   if(!input){status('0.1 ～ 10000 mm の範囲で指定してください。',true);return;}
   repeat(input);
  });
  root.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.type==='number'){e.preventDefault();start.click();}};
  const preset=presetForm(settings);
  for(const input of [type,through,diameter,depth,radius,distance])input.addEventListener(input.type==='number'?'input':'change',preset.refresh);
  root.append(start,preset);
 }
 return {open,custom,faceMirror,repeatForm,clear,position,remove,update(){handles?.update();extra?.update?.();},escape:()=>handles?.cancelDrag()};
}
