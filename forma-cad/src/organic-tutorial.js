import {courses,courseBrush,readProgress,writeProgress,checkpoint} from './organic-tutorial-plan.js';
import {practiceEngine,practiceScene} from './organic-tutorial-scene.js';
import {tutorialFrame,courseList,lessonPanel,summaryPanel,diagnosticRows} from './organic-tutorial-panels.js';
import {demonstrate} from './organic-tutorial-demo.js';
import {workshopSession} from './organic-workshop.js';
import {exerciseStyle} from './organic-exercise-style.js';
import {tutorialStyle} from './organic-tutorial-style.js';

function storage(){
 try{return window.localStorage;}catch{return null;}
}
const valid=(c,k)=>Number.isInteger(k)&&k>=0&&k<c.steps.length;
const partName=k=>({head:'頭',eyes:'目',belly:'おなか',mouth:'口',nose:'鼻',arms:'腕',legs:'脚'}[k]||'別の部分');

export function openTutorial({kernel,profile,transfer,editing,finish}){
 const d=document.createElement('dialog');d.className='og-tutorial';d.setAttribute('aria-labelledby','ot-name');
 d.innerHTML='<style>'+tutorialStyle+exerciseStyle+'</style>'+tutorialFrame;
 const el=q=>d.querySelector(q),all=q=>[...d.querySelectorAll(q)],button=id=>el('[data-tutor="'+id+'"]');
 const home=el('.ot-home'),work=el('.ot-practice'),side=el('.ot-lesson'),footer=el('footer');
 const next=button('next'),back=button('back'),loading=el('.ot-loading'),confirm=el('.ot-confirm');
 const engine=practiceEngine(kernel,profile),progress=readProgress(storage());
 let stored=!!storage(),course=null,index=0,values={},model=null,scene=null,job=null;
 let phase='menu',pending=null,prior=null,closed=false;
 const current=()=>course?.steps[index];
 const setFocus=()=>{el('#ot-name')?.focus({preventScroll:true});side.scrollTop=0;};
 const showLoad=value=>{loading.hidden=!value;loading.textContent=value;};
 const blocked=()=>closed||!!job||!!pending||!!scene?.dragging();
 function remember(cursor){
  if(!course)return;
  progress[course.id]=checkpoint(course,progress[course.id],cursor,values);
  stored=writeProgress(storage(),progress);
 }
 function resetRequest(){
  job?.abort();job=null;showLoad('');work.removeAttribute('aria-busy');work.inert=false;
 }
 function cleanup(){
  if(closed)return;
  closed=true;extra.finish();resetRequest();scene?.dispose();scene=null;engine.reset();d.remove();finish();
 }
 function close(){
  if(d.open)d.close();cleanup();
 }
 function menu(){
  resetRequest();scene?.dispose();scene=null;course=null;model=null;prior=null;engine.reset();phase='menu';d.dataset.phase=phase;
  work.hidden=true;d.removeAttribute('data-playing');d.removeAttribute('data-lesson');
  button('menu').hidden=true;side.replaceChildren();home.innerHTML=extra.menu(courseList(progress,stored));
  for(const b of all('.ot-views button'))b.disabled=false;
  home.hidden=false;home.scrollTop=0;setFocus();
 }
 function ask(title,text,yes,fn){
  pending={fn,focus:document.activeElement};
  el('.ot-confirm h3').textContent=title;el('.ot-confirm p').textContent=text;
  button('yes').textContent=yes;confirm.hidden=false;
  for(const area of [home,work,el('header')])area.inert=true;
  button('cancel').focus();
 }
 function decide(ok){
  const action=pending;if(!action)return;
  pending=null;confirm.hidden=true;
  for(const area of [home,work,el('header')])area.inert=false;
  action.focus?.focus();if(ok)action.fn();
 }
 function note(text){
  const box=el('.ot-result');
  if(!box||phase!=='question')return;
  box.hidden=false;box.dataset.ok='false';box.textContent=text;
  box.scrollIntoView({block:'nearest'});
 }
 function cues(){
  const key=current()?.id,brush=courseBrush(key),isCub=course?.id==='cub';
  const go=phase==='question'&&!job;
  scene?.select(go?key:'');
  for(const el of all('.ot-tools button,.og-quick button')){
   const code=el.dataset.tutor||el.dataset.brush;
   el.classList.toggle('ot-aim',go&&code===(key==='front'?'view-front':key));
   if(el.dataset.brush){
    const pressed=go?(brush||(key==='stop'?'smooth':'')):
     ({inflate:'inflate',smooth:'smooth',dab:'inflate',polish:'smooth'}[key]||'');
    el.setAttribute('aria-pressed',String(code===pressed));
    el.disabled=!go||!['inflate','smooth','stop'].includes(key);
   }
  }
  el('.ot-undo').hidden=!isCub||phase==='end';
  button('undo').disabled=!go||key!=='undo';button('redo').disabled=!go||key!=='redo';
  el('.og-quick').hidden=!isCub||phase==='end';
  el('.ot-legend').textContent=go&&brush?'印を短くなぞる ・ 余白をドラッグで回転':
    go&&key==='ears'?'耳をクリック ・ ドラッグで回転':'ドラッグで回転 ・ ホイールで拡大縮小';
  if(el('.ot-action'))el('.ot-action').inert=!go;
  if(el('.ot-help'))el('.ot-help').hidden=!go;
  if(el('.ot-tip')&&!go)el('.ot-tip').hidden=true;
  back.disabled=!!job;
  next.disabled=!!job||phase==='question';next.textContent=phase==='demo'?'自分でやってみる':
   phase==='failed'?'もう一度読み込む':index+1===course.steps.length?'練習を終える':'次へ →';
  d.dataset.phase=phase;
 }
 function showStep(){
  phase='question';
  side.innerHTML=lessonPanel(course,index,model.s,model.dims);
  if(courseBrush(current().id))el('.ot-help').insertAdjacentHTML('beforeend','<button type="button" data-tutor="dot">中央をひと押し</button>');
  footer.hidden=false;cues();setFocus();
 }
 function end(){
  phase='end';footer.hidden=true;prior=null;
  side.innerHTML=summaryPanel(course,model.dims,!!transfer);
  delete d.dataset.lesson;cues();setFocus();
 }
 async function perform(label,run,demoKey=''){
  if(job||closed)return;
  const controller=job=new AbortController(),signal=controller.signal;
  work.setAttribute('aria-busy','true');
  try{
   if(demoKey){
    work.inert=true;next.textContent='お手本を再生中…';
    await demonstrate(d,demoKey,scene,signal);
    if(signal.aborted)return;
    work.inert=false;
   }
   showLoad(label);cues();
   const show=await run(signal);
   if(signal.aborted)return;
   job=null;showLoad('');work.removeAttribute('aria-busy');show();
  }catch(e){
   if(signal.aborted||closed)return;
   work.inert=false;job=null;showLoad('');work.removeAttribute('aria-busy');
   if(!model||!el('.ot-result')){
    phase='failed';footer.hidden=false;side.innerHTML='<h2 id="ot-name" tabindex="-1">立体を準備できませんでした</h2><p class="ot-result" data-ok="false"></p>';
    el('.ot-result').textContent=e.message||'練習一覧からもう一度開いてください。';setFocus();
   }else{
    phase='question';scene.show(model);
    note((e.message||'うまく計算できませんでした。')+' もう一度試してください。');
   }
   cues();
  }
 }
 function angleFor(c,n){
  if(c.id==='rabbit'&&n<2||c.id==='kakapo')return 'portrait';
  return 'front';
 }
 function move(n,review=false){
  if(!valid(course,n))return;
  index=n;d.dataset.lesson=current().id;phase='question';prior=null;model=null;
  side.innerHTML='<p>練習の準備中…</p>';footer.hidden=false;
  perform('立体を準備しています…',async signal=>{
   const data=await engine.model(course,n+Number(review),values,signal);
   return ()=>{
    model=data;scene.show(data,angleFor(course,review?0:n));
    if(review)end();else{showStep();remember(n);}
   };
  });
 }
 function start(c,restart=false,review=false){
  if(!c)return;
  resetRequest();engine.reset();course=c;
  home.hidden=true;home.replaceChildren();work.hidden=false;button('menu').hidden=false;
  d.dataset.playing=c.id;
  try{
   scene??=practiceScene(el('.ot-view'),{busy:()=>!!job||phase!=='question'||!!pending,answer,note});
  }catch{
   menu();el('.ot-storage').textContent='立体を表示できません。練習を閉じて、もう一度開いてください。';return;
  }
  const p=progress[c.id],resume=!restart&&p.cursor>0&&p.cursor<c.steps.length;
  values=review?structuredClone(p.completed||p.values):resume?structuredClone(p.values):{};
  move(review?c.steps.length-1:resume?p.cursor:0,review);
 }

 function celebrate(data,report,guided,updated){
  const id=current().id;
  prior=['angle','smile','wave','dab','polish','mono'].includes(id)?model:null;
  phase=guided?'demo':'passed';model=data;
  const frame=['sample','wave','mono','height'].includes(id)?'portrait':id==='front'?'front':null;
  scene.show(data,frame);
  if(!guided){values=updated;remember(index+1);}
  const result=el('.ot-result'),action=el('.ot-action');
  if(id==='ears')el('[data-tutor-field=part]').value='ears';
  if(guided){
   const field=el('[data-tutor-field]');
   if(id==='angle'){
    field.value=String(updated.angle);el('output').textContent=updated.angle+'°';
   }else if(id==='height')field.value='80';
   else if(id==='mono'||id==='lock')field.checked=true;
  }
  for(const b of action.querySelectorAll('button.ot-aim'))b.setAttribute('aria-pressed','true');
  action.querySelectorAll('.ot-aim').forEach(n=>n.classList.remove('ot-aim'));
  result.hidden=false;result.dataset.ok='true';
  result.textContent=(guided?'お手本　':'✓ ')+current().done;
  if(guided)result.append(' 下のボタンを押して、同じ操作を試しましょう。');
  if(report)result.insertAdjacentHTML('beforeend',diagnosticRows(report));
  if(prior||!guided)result.insertAdjacentHTML('beforeend','<br>');
  if(prior)result.insertAdjacentHTML('beforeend','<button type="button" data-tutor="before" aria-pressed="false">変更前を見る</button>');
  if(!guided)result.insertAdjacentHTML('beforeend','<button type="button" data-tutor="retry">この操作をやり直す</button>');
  cues();next.focus({preventScroll:true});
  if(report){result.scrollIntoView({block:'start'});}else result.scrollIntoView({block:'nearest'});
 }
 function answer(k,value,guided=false){
  if(phase!=='question'||current()?.id!==k||blocked())return;
  const updated={...values};
  if(k==='angle'){
   if(value<15||value>38||!Number.isInteger(value)){
    note('いまは '+value+'° です。もう少し右に動かして、15°以上で離します。');return;
   }
   updated.angle=value;
  }
  if(courseBrush(k))updated[k]=value;
  if(k==='height'&&value!==80){
   note('「80」と入力して「反映」を押します。単位の mm は入力しなくて大丈夫です。');
   const field=el('[data-tutor-field=height]');field.focus();field.select();return;
  }
  const msg=k==='check'?'印刷前の確認中…':k==='create'?'練習用の立体を作っています…':'形を確かめています…';
  perform(msg,async signal=>{
   let data=model,report;
   if(k==='check'){
    report=await engine.diagnose(data,signal,t=>{if(!signal.aborted)showLoad(t);});
    if(!report)throw Error('もう一度診断してください。');
   }else if(k==='create')data=await engine.solid(data.s,signal);
   else data=await engine.model(course,index+1,updated,signal);
   return ()=>celebrate(data,report,guided,updated);
  },guided?k:'');
 }
 function tryDemo(guided){
  const k=current().id;
  if(k==='check'||k==='create')return;
  try{
   const value=k==='angle'?20:k==='height'?80:courseBrush(k)?scene.example():undefined;
   answer(k,value,guided);
  }catch(e){note(e.message);}
 }
 function usePractice(data=model,sample=course?.id){
  if(!transfer||!data||!['end','workshop'].includes(phase))return;
  ask('編集画面に引き継ぎますか？',
   '練習した形で今のプレビューと自動保存の下書きを置き換えます。編集画面の「ひとつ戻す」で直前の形に戻せます。'+
   (editing?'「更新」するまで元の履歴には反映されません。':'「作成」を押すまでデザインには追加されません。'),
   'この形で編集',()=>{
    if(transfer(structuredClone(data.s),sample))close();
    else el('.ot-storage').textContent='先に元の編集画面で、進行中の操作を終了してください。';
   });
 }
 function handle(k){
  if(closed)return;
  if(k==='cancel'||k==='yes')return decide(k==='yes');
  if(pending)return;
  if(k==='close'||k==='return')return close();
  if(k==='menu')return menu();
  if(blocked())return;
  if(extra.active())return extra.command(k);
  const [op,key]=k.split('-');
  if(['start','restart','review'].includes(op)){
   const c=courses.find(r=>r.id===key);if(!c)return;
   if(op==='restart'&&progress[key].cursor>0&&progress[key].cursor<c.steps.length)
    return ask('この練習をやり直しますか？','この練習だけ最初の操作に戻ります。ほかの練習の記録は残ります。','最初から',()=>start(c,true));
   return start(c,op==='restart',op==='review');
  }
  if(k==='before'&&prior){
   const b=button('before'),show=b.getAttribute('aria-pressed')==='false';
   scene.show(show?prior:model);
   b.setAttribute('aria-pressed',String(show));b.textContent=show?'変更後に戻す':'変更前を見る';
   el('.ot-legend').textContent=show?'変更前 ・ 同じ向きで見比べられます':'変更後 ・ ドラッグで回転';
   return;
  }
  if(k==='use')return usePractice();
  if(k==='back')return index===0?menu():move(index-1);
  if(k==='next'){
   if(phase==='demo'||phase==='failed')return move(index);
   if(phase==='passed'){
    if(index+1<course.steps.length)return move(index+1);
    if(prior&&button('before')?.getAttribute('aria-pressed')==='true')scene.show(model);
    return end();
   }
   return;
  }
  if(k==='retry')return move(index);
  if(op==='view'){
   scene.frame(key);
   if(phase==='question'&&current().id==='front'){
    if(key==='front')answer('front');else note('「正面」を押すと、左右の耳が並んで見えます。');
   }
   return;
  }
  if(phase!=='question')return;
  const id=current().id;
  if(k==='hint'){
   const tip=el('.ot-tip');tip.hidden=!tip.hidden;button('hint').setAttribute('aria-expanded',String(!tip.hidden));
   if(!tip.hidden)tip.scrollIntoView({block:'nearest'});return;
  }
  if(k==='demo'||k==='dot')return tryDemo(k==='demo');
  if(k==='height')return answer(k,el('[data-tutor-field=height]').valueAsNumber);
  if(k==='pick-rabbit'&&id==='sample')return answer('sample');
  if(id==='stop'&&k==='smooth')return answer('stop');
  if(k===id)return answer(k);
  note(({sample:'長い耳がついた真ん中の「うさぎ」を選びます。',smile:'今は「笑顔」を押してみましょう。',wave:'片手を上げる「手を振る」を押します。',inflate:'左から2番目の「膨らませる」を押します。',smooth:'右端の「滑らかにする」を押します。'})[id]||current().task);
 }
 const extra=workshopSession({d,el,engine,home,work,side,button,store:storage(),canUse:!!transfer,blocked,
  ask,menu,play:()=>{phase='workshop';d.dataset.phase=phase;},use:usePractice,load:showLoad,focus:setFocus});
 d.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b?.dataset.ws&&!b.disabled)return extra.command(b.dataset.ws);
  if(b&&!b.disabled)handle(b.dataset.tutor||b.dataset.brush||'');
 });
 d.addEventListener('change',e=>{
  if(extra.active())return extra.events(e);
  if(blocked()||phase!=='question')return;
  const k=e.target.dataset.tutorField;
  if(k==='part'){
   if(e.target.value==='ears')answer('ears');
   else note((e.target.value?'今は「'+partName(e.target.value)+'」です。':'')+'「両耳」を選んでみましょう。');
  }else if(k==='angle')answer(k,e.target.valueAsNumber);
  else if((k==='lock'||k==='mono')&&e.target.checked)answer(k);
 });
 d.addEventListener('input',e=>{
  if(extra.active())return extra.events(e);
  if(blocked()||phase!=='question'||e.target.dataset.tutorField!=='angle')return;
  el('output').textContent=e.target.value+'°';scene.setAngle(e.target.valueAsNumber);
 });
 d.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(extra.active())return extra.events(e);
  const k=e.key.toLowerCase();
  if(k==='enter'&&e.target.dataset.tutorField==='height'){
   e.preventDefault();e.stopPropagation();if(!blocked())handle('height');
  }
  if((e.ctrlKey||e.metaKey)&&['z','y'].includes(k)&&!e.target.closest('input,select')){
   e.preventDefault();e.stopPropagation();
   const action=k==='z'&&!e.shiftKey?'undo':'redo';
   if(current()?.id===action&&!blocked())answer(action);
  }
 });
 d.addEventListener('cancel',e=>{e.preventDefault();if(pending)decide(false);else close();});
 d.addEventListener('close',cleanup);
 document.body.append(d);menu();d.showModal();setFocus();
 return {close};
}
