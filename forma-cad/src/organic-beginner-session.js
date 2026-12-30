import {adjustSimple,brushTip,finishPanel,previewSize,rememberBeginner,samplePanel,setPreviewSize,tunePanel} from './organic-beginner.js';
import {changeFace} from './organic-face.js';

// Navigation and checkpoints belong to this open dialog only. Neither is
// written to the feature spec, a saved pose, or the user's template.
export function beginnerSession(dialog,initial,editing,tool,ui){
 const {el,all,read}=ui;
 const panel=el('.og-beginner'),steps=el('.og-steps'),switcher=el('[data-beginner=switch]');
 const next=el('[data-beginner=next]'),back=el('[data-beginner=back]');
 let easy=initial,page=editing||!initial?2:1,pending='',before=null,serial=0;
 let marker={id:0,sample:editing?'':initial?'cub':'tail',fresh:!editing};
 let lastOutputs=null,dims=null,lastHTML='',contact='',normalState='';
 const active=()=>easy&&read().mode==='shape';
 const mark=()=>marker;
 function changed(){
  marker={id:++serial,sample:easy?marker.sample:'',fresh:false};pending='';if(!easy)before=null;
 }
 function restore(saved){
  marker=saved||{id:++serial,sample:'',fresh:false};pending='';if(!easy)before=null;
  if(marker.sample==='source')tool.source=read().s.targets?.[0]||tool.source;
 }
 function sync(){
  const {mode,s,busy,ready,outputs,hasUndo}=read(),on=active();
  const normal=on?'':mode+'-'+busy;
  if(normal&&normal===normalState)return;
  normalState=normal;
  switcher.hidden=mode!=='shape';switcher.disabled=busy;
  switcher.textContent=on?'通常編集':'かんたん';
  switcher.title=on?'今の形を保ったまま、すべての機能を使う':'今の形を保ったまま、3つの手順で進める';
  dialog.classList.toggle('og-easy',on);
  dialog.dataset.step=on?String(page):'';
  steps.hidden=panel.hidden=!on;
  next.hidden=!on||page===3;back.hidden=!on||page===1;
  const undo=el('[data-direct=undo]'),redo=el('[data-direct=redo]');
  const state=on?'easy':'full';
  if(undo.dataset.mode!==state){
   undo.dataset.mode=state;
   undo.textContent=on?'↶ ひとつ戻す':'↶';redo.textContent=on?'↷ やり直す':'↷';
  }
  undo.setAttribute('aria-label',on?'ひとつ戻す':'元に戻す');
  if(!on)return;
  if(page===2&&!before)before=ui.snapshot();
  if(lastOutputs!==outputs){
   lastOutputs=outputs;dims=null;contact='';
  }
  if(page===3&&outputs&&!dims){dims=previewSize(outputs);if(s.flatFeet)contact=ui.contacts();}
  panel.inert=busy;steps.inert=busy||closing();switcher.disabled=busy||closing();
  el('.og-instruction').textContent=brushTip(tool.brush);
  const canAdvance=ready&&!pending&&!busy;
  next.textContent=page===1?'調整へ →':'仕上げへ →';
  next.disabled=!canAdvance;back.disabled=busy;
  for(const [i,b] of all('.og-steps button').entries()){
   const n=i+1;
   if(n===page)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
   b.disabled=busy||n>page&&!canAdvance||n>page+1;
  }
  const picked=marker.sample==='source'&&tool.source!==s.targets?.[0]?'':marker.sample;
  const html=page===1?samplePanel(picked,!!tool.source,ui.sourceName(),pending,editing,ui.sources()):
   page===2?tunePanel(s,tool,marker.id!==before.lesson.id):finishPanel(s,dims,editing,contact);
  if(html!==lastHTML){
   const range=panel.contains(document.activeElement)&&document.activeElement.dataset.beginnerRange;
   panel.innerHTML=html;lastHTML=html;
   if(range)el('[data-beginner-range="'+range+'"]')?.focus({preventScroll:true});
  }
  for(const b of all('[data-preview-required]'))b.disabled=!ready||busy;
  el('[data-extra=compare]').disabled=!hasUndo||!ready||busy;
  sizing();
 }
 function jump(n){
  if(n===page||n<1||n>3||n>page+1||n>page&&(pending||!read().ready))return;
  ui.stop();pending='';
  if(n===2&&page===1&&!before)before=ui.snapshot();
  page=n;ui.update();el('.og-edit').scrollTop=0;
  if(read().ready&&el('.og-status').dataset.error!=='true')ui.message(
   n===1?'今の形で続けることもできます。':n===2?'調整を試してみましょう。':'作成すると立体を検査します。');
 }
 function toggle(on,destination=''){
  if(tool.patch){ui.message('先に「変形を反映」するか、Esc で範囲の編集を終了してください。',true);return;}
  ui.stop();pending='';
  if(!on&&page===1)page=2;
  if(on&&!before)before=ui.snapshot();
  easy=on;
  if(!destination)rememberBeginner(easy);
  el('[data-extra=compare]').disabled=false;
  ui.switchMode(on,destination);
 }
 function replace(name){
  pending='';ui.stop();
  if(ui.replace(name)){
   marker={...marker,sample:name,fresh:true};before=null;
   ui.message('プレビューを更新中…');
  }
  sync();
 }
 const leave=el('.og-leave');
 const closing=()=>!leave.hidden;
 function exitPrompt(visible){
  leave.hidden=!visible;el('.og-body').inert=visible;steps.inert=visible;switcher.disabled=visible;
  if(visible)el('[data-beginner=stay]').focus();else el('.og-title [data-action=close]').focus();
 }
 function confirmExit(){
  if(!active()||ui.unavailable())return false;
  if(!closing()&&(!marker.id||marker.fresh&&!editing)&&!sizing())return false;
  exitPrompt(!closing());return true;
 }
 function click(k){
  if(k==='stay')return exitPrompt(false);
  if(k==='switch')return toggle(!easy);
  if(!active())return;
  if(k==='next'||k==='back'||k.startsWith('step-'))return jump(k==='next'?page+1:k==='back'?page-1:+k.slice(5));
  if(k==='more'||k==='photo'||k==='figure'||k==='print'||k==='slices')return toggle(false,k==='more'?'base':k);
  if(k==='cancel'){pending='';sync();return;}
  if(k==='confirm'&&pending)return replace(pending);
  if(k.startsWith('sample-')){
   const name=k.slice(7);
   if(name===marker.sample&&(name!=='source'||tool.source===read().s.targets?.[0])){pending='';sync();return;}
   if(marker.fresh)return replace(name);
   pending=name;sync();el('.og-question').scrollIntoView({block:'nearest'});return;
  }
  if(k==='reset'&&before){
   ui.stop();ui.reset(before);return;
  }
  if(k==='stop')return ui.extra('stopBrush');
  if(k.startsWith('brush-')){
   tool.radius={small:4,medium:8,large:16}[k.slice(6)];ui.update();return;
  }
  if(!read().ready)return;
  if(k.startsWith('face-')){
   const mesh=read().outputs?.[0];if(!mesh)return;
   ui.stop();return ui.operation(s=>changeFace(s,mesh,k.slice(5),0,'both'));
  }
  if(k==='cancel-size'){
   const input=el('[data-beginner-size]');input.value=input.defaultValue;sizing();
   ui.message('寸法の入力を取り消しました。');return;
  }
  if(k==='stand'){tool.footFloor=null;return ui.extra('stand');}
  if(k==='scale'){
   const field=el('[data-beginner-size]');if(!field)return;
   const mm=field.valueAsNumber,axis=Number(field.dataset.beginnerSize);
   if(mm===Number(field.defaultValue))return;
   if(!ui.operation(s=>setPreviewSize(s,dims,axis,mm),true)){field.focus();field.select();}
  }
 }
 function change(input){
  if(input.hasAttribute('data-beginner-source')){
   tool.source=input.value;pending='';sync();return true;
  }
  const kind=input.dataset.beginnerRange;
  if(!kind)return false;
  if(active()&&page===2&&!ui.unavailable()){
   const value=input.valueAsNumber;
   if(value!==Number(input.defaultValue)){
    if(!ui.operation(s=>adjustSimple(s,kind,value))){lastHTML='';sync();}
   }
  }
  return true;
 }
 function sizing(){
  const input=active()&&page===3&&el('[data-beginner-size]');
  if(!input)return false;
  const pending=input.valueAsNumber!==Number(input.defaultValue);
  el('#organic-apply').disabled=pending||!read().ready||read().busy;
  el('[data-beginner=scale]').disabled=!pending||!read().ready||read().busy;
  el('[data-beginner=cancel-size]').hidden=!pending;
  el('[data-size-tip]').textContent=pending?'「反映」または Enter で寸法を確定します。':'比率を保って全体を調整します。寸法は目安です。';
  return pending;
 }
 return {active,mark,restore,changed,sync,click,change,sizing,confirmExit,closing};
}
