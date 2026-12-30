import {finishedHeight} from './organic-balance.js';
import {canScale,adjustSimple,brushTip,finishPanel,previewSize,rememberBeginner,samplePanel,setPreviewSize,tunePanel} from './organic-beginner.js';
import {quickPose} from './organic-quick-pose.js';
import {changeTarget,hitTarget,targetNames,targetRanges} from './organic-target-controls.js';
import {preflight} from './organic-preflight.js';
import {applyColorFixes} from './organic-color-repair.js';
import {mountPanel,setMount} from './organic-pedestal.js';
import {liveCoach} from './organic-live-coach.js';
import {directPart,partPanel} from './organic-direct-part.js';
import {hasPair,restorePart} from './organic-part-tools.js';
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
 const grip=directPart(ui),coach=liveCoach(panel,ui);
 let which='both',part='',typed=null,slideFrame=0,dragging=false,testId=0,check={};
 const reminder=document.createElement('div');
 reminder.className='og-reminder';reminder.hidden=true;
 reminder.innerHTML='<span></span><button type="button" data-beginner="clear-size"></button>';
 panel.before(reminder);
 function updateReminder(s,mode,busy){
  const lock=s.sizeLock,info=typed||lock;
  reminder.hidden=mode!=='shape'||!info||easy&&page===3&&canScale(s)&&read().ready;
  if(reminder.hidden)return;
  const name=info.complete?'完成品の高さ':['幅','奥行き','高さ'][info.axis]||'寸法';
  const text=typed?'未反映の'+name+'　'+(typed.raw||'未入力')+' mm。仕上げで確認してください。':
   canScale(s)?name+'を '+lock.mm+' mm に固定中':'固定点や元の部品を使っているので、寸法の固定は一時停止中です。';
  const b=reminder.querySelector('button');b.textContent=typed?'入力を取り消す':'固定を解除';b.disabled=busy;
  reminder.firstElementChild.textContent=text;
 }
 const active=()=>easy&&read().mode==='shape';
 const mark=()=>({...marker,typed,part,which});
 function setPart(id){
  part=id;which='both';sync();el('.og-edit').scrollTop=0;
 }
 function abortTest(){testId++;check={};}
 function recover(record){
  const stop=record.step||{};
  page=[1,2,3].includes(stop.page)?stop.page:2;easy=stop.easy!==false;
  const data=record.copy.lesson||{};
  part=typeof data.part==='string'?data.part:'';
  which=data.which||'both';
  typed=record.size&&[0,1,2].includes(record.size.axis)?record.size:null;
  pending='';before=null;marker={id:++serial,sample:data.sample||'',fresh:false};
  tool.panel='base';tool.source=read().s.targets?.[0]||tool.source;
  abortTest();
 }
 const stop=()=>{stopSlide(false);ui.stop();abortTest();};
 const onCanvas=()=>{
  const c=ui.view.canvas;
  let down;
  c.addEventListener('pointerdown',e=>{
   down=e.isPrimary&&e.button===0&&active()&&page===2&&!tool.brush&&read().ready?
    {id:e.pointerId,x:e.clientX,y:e.clientY}:null;
  },true);
  c.addEventListener('pointermove',e=>{
   if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>4)down=null;
  },true);
  c.addEventListener('pointercancel',()=>{down=null;},true);
  c.addEventListener('pointerup',e=>{
   const start=down;down=null;
   if(!start||start.id!==e.pointerId||Math.hypot(e.clientX-start.x,e.clientY-start.y)>4||
    !active()||page!==2||!read().ready||tool.brush||ui.unavailable())return;
   const r=c.getBoundingClientRect(),hit=ui.view.hit([e.clientX-r.left,e.clientY-r.top]);
   try{
    const kind=hitTarget(read().s,hit,read().info?.inkMotion);
    if(kind){setPart(kind);ui.message((targetNames(read().s)[kind]||'この部分')+'を調整できます。');}
    else if(!hit)setPart('');
   }catch(err){ui.message(err.message,true);}
  },true);
 };
 onCanvas();
 function changed(){
  marker={id:++serial,sample:easy?marker.sample:'',fresh:false};pending='';if(!easy)before=null;
 }
 function restore(saved){
  which=saved?.which||'both';
  part=saved?.part||'';typed=saved?.typed||null;
  marker=saved||{id:++serial,sample:'',fresh:false};pending='';if(!easy)before=null;
  if(marker.sample==='source')tool.source=read().s.targets?.[0]||tool.source;
 }
 function sync(){
  const {mode,s,busy,ready,outputs,hasUndo}=read(),on=active();
  updateReminder(s,mode,busy);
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
  if(!on){grip.sync('');coach.close();return;}
  if(page===2&&!before)before=ui.snapshot();
  if(lastOutputs!==outputs){
   lastOutputs=outputs;dims=null;contact='';abortTest();
  }
  if(page===3&&outputs&&!dims){dims=previewSize(outputs);if(s.flatFeet)contact=ui.contacts();}
  panel.inert=busy;steps.inert=busy||closing();switcher.disabled=busy||closing();
  el('.og-instruction').textContent=!tool.brush&&page===2?
   part?'選んだ部分や丸いつまみをドラッグ ・ 余白で回転':'クリックで部位を選択 ・ ドラッグで回転':brushTip(tool.brush);
  const canAdvance=ready&&!pending&&!busy;
  next.textContent=page===1?'調整へ →':'仕上げへ →';
  next.disabled=!canAdvance;back.disabled=busy;
  for(const [i,b] of all('.og-steps button').entries()){
   const n=i+1;
   if(n===page)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
   b.disabled=busy||n>page&&!canAdvance||n>page+1;
  }
  const picked=marker.sample==='source'&&tool.source!==s.targets?.[0]?'':marker.sample;
  let html;
  try{
  if(part&&page===2&&!targetRanges(s,part).length)part='';
  if(!part||!hasPair(s,part))which='both';
  grip.sync(page===2&&!tool.brush?part:'',which);
  const tools=page===2&&!tool.brush&&part?partPanel(s,part,which,grip.focused(),grip.auto(),!!targetRanges(before.s,part,which).length):'';
  html=page===1?samplePanel(picked,!!tool.source,ui.sourceName(),pending,editing,ui.sources()):
   page===2?tunePanel(s,tool,marker.id!==before.lesson.id,part,which,tools):finishPanel(s,dims,editing,contact,check,typed,mountPanel(s,read().info?.pedestal),finishedHeight(dims,read().info));
  }catch{
   html='<p class="og-alert">調整項目を読み込めません。前の操作に戻すか、形を選び直してください。</p>';
  }
  if(html!==lastHTML){
   const range=panel.contains(document.activeElement)&&document.activeElement.dataset.beginnerRange;
   panel.innerHTML=html;lastHTML=html;
   const input=el('[data-beginner-size]');
   if(input&&typed)input.value=typed.raw;
   if(range)el('[data-beginner-range="'+range+'"]')?.focus({preventScroll:true});
  }
  for(const b of all('[data-preview-required]'))b.disabled=!ready||busy;
  el('[data-extra=compare]').disabled=!hasUndo||!ready||busy;
  sizing();guide();
 }
 function guide(){
  const {s,ready,busy,outputs}=read();
  if(active())coach.sync({s,part,which,brush:tool.brush,page,pending,typed,check,marker:marker.id,sample:marker.sample,busy,ready,
   get size(){return dims||(outputs&&previewSize(outputs));}});
 }
 function jump(n){
  if(n===page||n<1||n>3||n>page+1||n>page&&(pending||!read().ready))return;
  stop();pending='';
  if(n===2&&page===1&&!before)before=ui.snapshot();
  page=n;ui.update();if(marker.id||typed)ui.dirty();el('.og-edit').scrollTop=0;
  if(read().ready&&el('.og-status').dataset.error!=='true')ui.message(
   n===1?'今の形で続けることもできます。':n===2?'調整を試してみましょう。':'作成すると立体を検査します。');
 }
 function toggle(on,destination=''){
  if(tool.patch){ui.message('先に「変形を反映」するか、Esc で範囲の編集を終了してください。',true);return;}
  stop();pending='';
  if(!on&&page===1)page=2;
  if(on&&!before)before=ui.snapshot();
  easy=on;
  if(!destination)rememberBeginner(easy);
  el('[data-extra=compare]').disabled=false;
  ui.switchMode(on,destination);
 }
 function replace(name){
  pending='';stop();
  if(ui.replace(name)){
   part='';typed=null;marker={...marker,sample:name,fresh:true};before=null;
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
  if(k==='clear-size'){
   if(typed){typed=null;lastHTML='';sync();ui.dirty();}
   else ui.operation(s=>{delete s.sizeLock;});
   return;
  }
  if(k==='stay')return exitPrompt(false);
  if(k==='switch')return toggle(!easy);
  if(!active())return;
  if(k.startsWith('coach-'))return coach.click(k.slice(6));
  if(k==='next'||k==='back'||k.startsWith('step-'))return jump(k==='next'?page+1:k==='back'?page-1:+k.slice(5));
  if(k==='more'||k==='photo'||k==='figure'||k==='print'||k==='slices')return toggle(false,k==='more'?'base':k);
  if(k==='cancel'){pending='';sync();return;}
  if(k==='confirm'&&pending)return replace(pending);
  if(k.startsWith('sample-')){
   const name=k.slice(7);
   if(name===marker.sample&&(name!=='source'||tool.source===read().s.targets?.[0])){pending='';sync();return;}
   if(marker.fresh&&!typed)return replace(name);
   pending=name;sync();el('.og-question').scrollIntoView({block:'nearest'});return;
  }
  if(k==='reset'&&before){
   stop();ui.reset(before);return;
  }
  if(k==='stop')return ui.extra('stopBrush');
  if(k.startsWith('brush-')){
   tool.radius={small:4,medium:8,large:16}[k.slice(6)];ui.update();return;
  }
  if(k==='abort-test'){abortTest();sync();return;}
  if(!read().ready)return;
  if(k==='test')return diagnose();
  if(part&&page===2){
   if(k.startsWith('side-')){which=k.slice(5);sync();return;}
   if(k==='part-focus'){grip.focus();sync();return;}
   if(k==='reset-part'&&before)return ui.operation(s=>restorePart(s,read().outputs[0],part,which,before.s));
   if(k==='match-part'&&which!=='both')return ui.operation(s=>restorePart(s,read().outputs[0],part,which==='left'?'right':'left',s,true));
  }
  if(k==='fix-color')return ui.operation(s=>applyColorFixes(s,check.report?.fixes));
  if(k==='fix-detail')return ui.extra('fixDetails');
  if(k==='fix-fine')return ui.extra('refine');
  if(k==='fix-stand')k='stand';
  if(k.startsWith('pose-')){
   stop();part='';return ui.operation(s=>quickPose(s,k.slice(5)),true);
  }
  if(k.startsWith('face-')){
   const mesh=read().outputs?.[0];if(!mesh)return;
   ui.stop();return ui.operation(s=>changeFace(s,mesh,k.slice(5),0,'both'));
  }
  if(k==='cancel-size'){
   const input=el('[data-beginner-size]');input.value=input.defaultValue;sizing(true);
   ui.message('寸法の入力を取り消しました。');return;
  }
  if(k==='stand'){tool.footFloor=null;return ui.extra('stand');}
  if(k==='scale'){
   const field=el('[data-beginner-size]');if(!field)return;
   const mm=field.valueAsNumber,axis=Number(field.dataset.beginnerSize);
   if(mm===Number(field.defaultValue))return sizing(true);
   if(!applySize(axis,mm,!!read().s.sizeLock)){field.focus();field.select();}
  }
 }
 async function diagnose(){
  const {s,outputs,info}=read(),id=++testId;
  const current=()=>id===testId&&active()&&page===3&&outputs===read().outputs&&dialog.open;
  const progress=status=>{
   if(!current())return;
   const p=el('.og-diagnostic [role=status]');
   if(check.status&&p){p.textContent=status;return;}
   check={status};sync();
  };
  try{
   const report=await preflight(s,outputs[0],info,tool,current,progress);
   if(!report||!current())return;
   check={report};sync();el('.og-diagnostic').scrollIntoView({block:'nearest'});
  }catch(e){if(current()){abortTest();sync();ui.message(e.message,true);}}
 }
 function applySize(axis,mm,lock){
  const input=typed;
  const applied=ui.operation(s=>{
   const complete=axis===2&&!!s.sizeLock?.complete;
   setPreviewSize(s,dims,axis,complete?dims[2]+mm-finishedHeight(dims,read().info):mm);
   if(lock)s.sizeLock={axis,mm,...(complete?{complete:true}:{})};else delete s.sizeLock;
   typed=null;
  },true);
  if(!applied)typed=input;
  return applied;
 }
 function adjust(s,k,value){
  if(part)changeTarget(s,read().outputs?.[0],part,k,value,which);
  else adjustSimple(s,k,value);
 }
 function stopSlide(refresh){
  cancelAnimationFrame(slideFrame);slideFrame=0;
  if(!dragging)return;
  dragging=false;delete dialog.dataset.live;
  if(refresh)ui.refresh();
 }
 function slide(input){
  if(!active()||page!==2||ui.unavailable()||slideFrame)return;
  slideFrame=requestAnimationFrame(()=>{
   slideFrame=0;
   if(!input.isConnected||!dialog.open||!active()||page!==2||ui.unavailable())return;
   try{
    const draft=structuredClone(read().s);
    adjust(draft,input.dataset.beginnerRange,input.valueAsNumber);
    ui.draft(draft);dragging=true;dialog.dataset.live='true';
    ui.message('調整中　'+input.value+' '+input.dataset.unit+'　離すと細部を計算します。');
   }catch(e){ui.message(e.message,true);}
  });
 }
 panel.addEventListener('pointercancel',()=>stopSlide(true));
 panel.addEventListener('pointerup',()=>{if(dragging)setTimeout(()=>stopSlide(true),0);});
 function change(input){
  if(input.dataset.stand){
   const next=input.type==='checkbox'?input.checked:input.value;
   const offset=el('.og-edit').scrollTop;
   if(!ui.operation(s=>setMount(s,input.dataset.stand,next),true)){lastHTML='';sync();}
   el('.og-edit').scrollTop=offset;
   return true;
  }
  if(input.hasAttribute('data-beginner-source')){
   tool.source=input.value;pending='';sync();return true;
  }
  if(input.hasAttribute('data-beginner-part')){setPart(input.value);return true;}
  if(input.dataset.beginnerSetting){
   const on=input.checked;
   if(input.dataset.beginnerSetting==='zoom'){grip.setAuto(on);sync();return true;}
   if(input.dataset.beginnerSetting==='lock'){
    const field=el('[data-beginner-size]');
    if(!on)ui.operation(s=>{delete s.sizeLock;});
    else if(!field||!applySize(+field.dataset.beginnerSize,field.valueAsNumber,true))input.checked=false;
   }else if(input.dataset.beginnerSetting==='mono'){
    ui.operation(s=>{if(on)s.monochrome=true;else delete s.monochrome;});
   }else if(input.dataset.beginnerSetting==='protect'){
    ui.operation(s=>{s.protectFace=on;});
   }
   return true;
  }
  const kind=input.dataset.beginnerRange;
  if(!kind)return false;
  if(active()&&page===2&&!ui.unavailable()){
   const value=input.valueAsNumber;
   const changed=value!==Number(input.defaultValue);
   stopSlide(!changed);
   if(changed){
    if(!ui.operation(s=>adjust(s,kind,value))){const msg=el('.og-status').textContent;lastHTML='';sync();ui.refresh();ui.message(msg,true);}
   }
  }
  return true;
 }
 function sizing(edited=false){
  const input=active()&&page===3&&el('[data-beginner-size]');
  if(!input)return read().mode==='shape'&&!!typed;
  if(edited){
   typed=input.valueAsNumber!==Number(input.defaultValue)?{axis:Number(input.dataset.beginnerSize),raw:input.value}:null;
   updateReminder(read().s,'shape',read().busy);ui.dirty();guide();
  }
  const pending=!!typed;
  el('#organic-apply').disabled=pending||!read().ready||read().busy;
  el('[data-beginner=scale]').disabled=!pending||!read().ready||read().busy;
  el('[data-beginner=cancel-size]').hidden=!pending;
  el('[data-size-tip]').textContent=pending?'「反映」または Enter で寸法を確定します。':read().s.sizeLock?'形を変えても指定寸法を保ちます。':'比率を保って全体を調整します。寸法は目安です。';
  return pending;
 }
 const dispose=()=>{grip.dispose();coach.close();stopSlide(false);abortTest();};
 return {grip,active,mark,restore,changed,sync,click,change,sizing,confirmExit,closing,slide,stop,dispose,recover,step:()=>({easy,page}),size:()=>typed};
}
