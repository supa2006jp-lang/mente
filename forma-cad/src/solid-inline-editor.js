import {buildQuickChange,holeOptions,updatePreset} from './solid-quick-edit.js';
import {metricThreadPitchOptions} from './metric-thread-pitches.js';
import {displayedHole,displayedPoint} from './solid-source.js';
import {mm} from './hole-layout.js';

export function createInlineEditor({root,workflow,preview,isCurrent,back,detail,repeat,describeError}){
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
 let token=0;
 function clear(){
  token++;
  if(!root.hidden){workflow.cancel();root.hidden=true;root.replaceChildren();}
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
 function open(ctx,item,editor){
  heading('変更前　'+editor.title);
  const opened=token,values={...editor.initial},controls=new Map(),chosen=new Set([editor.id]);
  let version=0,cache=null,all,list,submit,inspect,removal;
  const valid=()=>opened===token&&isCurrent(ctx);
  const picked=()=>editor.matches.filter(f=>chosen.has(f.id));
  function reset(){
   version++;cache=null;workflow.cancel();
   submit.disabled=inspect.disabled=!chosen.size;
   submit.textContent=chosen.size>1?chosen.size+'件に適用':'適用';
   if(removal)removal.disabled=chosen.size!==1||!chosen.has(editor.id);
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
    sync(field.key);reset();
   });
  }
  sync('');
  if(editor.note)root.append(make('p',editor.note));
  if(editor.matches.length>1){
   const count=editor.matches.length;
   all=checkbox((editor.kind==='hole'?'同じ規格の穴':editor.kind==='thread'?'同じ規格のめねじ':'同じ寸法の加工')+'をまとめて変更（'+count+'件）',false,checked=>{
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
    const pos=point?(mouth?'中心 ':'位置 ')+'('+point.map(mm).join(', ')+') mm':f.name||editor.title;
    const row=checkbox((ctx.history.indexOf(f)+1)+'．'+pos+(f===editor.source?'　選択元':''),f===editor.source,checked=>{
     if(checked)chosen.add(f.id);else chosen.delete(f.id);
     reset();preview.features(ctx,picked());
    });
    row.querySelector('input').value=f.id;
    row.onpointerenter=row.onfocusin=()=>preview.features(ctx,[f]);
    row.onpointerleave=row.onfocusout=()=>showPreview();
    list.append(row);
   }
  }
  function showPreview(){
   if(!valid())return;
   if(cache)preview.features({...ctx,history:cache},cache.filter(f=>chosen.has(f.id)),true);
   else preview.features(ctx,picked());
  }
  const status=errorBox();
  const footer=make('div',null,'solid-inline-buttons');
  async function process(apply,remove=false){
   if(!valid())return;
   const revision=++version;
   const current=()=>valid()&&version===revision;
   try{
    submit.disabled=inspect.disabled=true;
    if(removal)removal.disabled=true;
    if(!cache||remove){
     const change=remove?{features:ctx.history.filter(f=>f!==editor.source),before:ctx.history,
      start:ctx.history.indexOf(editor.source)}:buildQuickChange(ctx,editor,values,[...chosen]);
     status('加工を再計算しています…');
     const next=await workflow.replay(change,current,status);
     if(!current()||!next)return;
     if(!remove)cache=next;
     if(remove){workflow.apply(ctx.history,next,'ねじ加工を解除しました');return;}
    }
    if(!current())return;
    if(apply)workflow.apply(ctx.history,cache,chosen.size+'件の加工を変更しました');
    else{showPreview();status(chosen.size+'件を再計算しました。形状を確認して適用してください。');}
   }catch(error){
    if(current()){preview.clear();cache=null;status(describeError(error),true);}
   }finally{
    if(current()){
     submit.disabled=inspect.disabled=!chosen.size;
     if(removal)removal.disabled=chosen.size!==1||!chosen.has(editor.id);
    }
   }
  }
  inspect=button('形状を確認','preview',()=>process(false));
  submit=button('適用','apply',()=>process(true));footer.append(inspect,submit);root.append(footer);
  const more=make('div',null,'solid-inline-buttons');
  if(editor.kind!=='chamfer')more.append(button('詳細設定','details',()=>{if(valid())detail(item);}));
  if(['hole','fillet','chamfer'].includes(editor.kind)){
   more.append(button('同じ設定で連続加工','repeat',()=>{
    if(!valid())return;
    const settings=editor.kind==='hole'?{type:'hole',options:holeOptions(editor.source,values)}:
     {type:editor.kind,value:values.radius??values.distance};
    if([...controls.values()].some(el=>!el.disabled&&!el.checkValidity())){status('寸法を確認してください。',true);return;}
    repeat(settings);
   }));
  }
  if(editor.kind==='thread'){
   removal=button('ねじだけ解除','remove',()=>{
    if(valid()&&doc.defaultView.confirm('元の円柱・下穴を残し、このねじ加工を1件だけ解除しますか？'))process(true,true);
   });more.append(removal);
  }
  root.append(more);
  root.onkeydown=e=>{
   if(e.key==='Enter'&&!e.isComposing&&e.target.type==='number'){e.preventDefault();inspect.click();}
  };
  showPreview();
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
  const start=button('連続加工を開始','start',()=>{
   if(!isCurrent(ctx))return;
   if([diameter,depth,radius,distance].some(el=>!el.disabled&&!el.checkValidity())){status('0.1 ～ 10000 mm の範囲で指定してください。',true);return;}
   if(type.value==='hole')repeat({type:'hole',options:{diameter:diameter.valueAsNumber,through:through.checked,depth:depth.valueAsNumber,shaft:0,rim:0}});
   else repeat({type:type.value,value:(type.value==='fillet'?radius:distance).valueAsNumber});
  });
  root.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.type==='number'){e.preventDefault();start.click();}};
  root.append(start);
 }
 return {open,repeatForm,clear};
}
