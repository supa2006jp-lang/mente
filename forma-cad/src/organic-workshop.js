import {practiceScene} from './organic-tutorial-scene.js';
import {challenges,sampleLine,readRecipes,saveRecipe,cleanRecipe,challengeModel} from './organic-workshop-plan.js';
import {drawPad,emptyTip,courseNav,exerciseHTML,workshopList} from './organic-workshop-panels.js';

function sketchCurve(svg,busy,accept,note){
 let stroke;
 const ink=svg.querySelector('polyline');
 const point=e=>{
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  const x=Math.max(12,Math.min(588,p.x)),y=Math.max(12,Math.min(348,p.y));
  return [x,y];
 };
 function push(e){
  const p=point(e),v=stroke.points,q=v.at(-1);
  if(!q||Math.hypot(p[0]-q[0],p[1]-q[1])>2)v.push(p);
  if(v.length>600)stroke.points=v.filter((_,i)=>!(i%2));
  ink.setAttribute('points',stroke.points.join(' '));
 }
 function reset(){stroke=null;ink.setAttribute('points','');}
 svg.addEventListener('pointerdown',e=>{
  if(busy()||!e.isPrimary||e.button!==0)return;
  e.preventDefault();svg.setPointerCapture(e.pointerId);stroke={id:e.pointerId,points:[]};push(e);
 });
 svg.addEventListener('pointermove',e=>{if(e.pointerId===stroke?.id)push(e);});
 svg.addEventListener('pointerup',e=>{
  if(e.pointerId!==stroke?.id)return;
  push(e);
  const raw=stroke.points.map(([x,y])=>[(x-300)/5,(180-y)/5]);
  stroke=null;
  try{accept(sampleLine(raw));}catch(err){reset();note(err.message);}
 });
 for(const evt of ['lostpointercapture','pointercancel'])svg.addEventListener(evt,e=>{if(e.pointerId===stroke?.id)reset();});
 return reset;
}

// A workshop stores only validated numbers, choices and short paths. Preview
// bodies and undo stacks are transient and do not touch the current design.
export function workshopSession(ui){
 const {d,el,engine,home,work,side,button,canUse,store}=ui;
 let group='start',c=null,v=null,m=null,scene=null,hint=false,job=null,stored=!!store;
 let undo=[],redo=[],draw=false;
 const book=readRecipes(store),host=el('.ot-view'),legend=el('.ot-legend');
 host.insertAdjacentHTML('beforeend',drawPad+emptyTip);
 const pad=el('.ow-pad'),empty=el('.ow-empty'),busy=()=>!!job||ui.blocked();
 const resetPad=sketchCurve(pad.querySelector('svg'),busy,path=>edit({path}),error);
 function error(text){
  const box=el('.ow-error');
  if(box){box.textContent=text;box.hidden=false;box.scrollIntoView({block:'nearest'});}
  legend.textContent=text;
 }
 function finish(){
  job?.abort();job=null;work.removeAttribute('aria-busy');side.inert=false;ui.load('');
  scene?.dispose();scene=null;
  empty.hidden=pad.hidden=true;resetPad();
  c=m=v=null;undo=[];redo=[];hint=draw=false;
  delete d.dataset.workshop;
 }
 function menu(html){
  finish();
  if(group==='start')return html.replace('<div class="ot-cards">',courseNav(group)+'<div class="ot-cards">');
  return workshopList(group,book,stored);
 }
 function present(focus='',first=false){
  const scroll=side.scrollTop;
  side.innerHTML=exerciseHTML(c,v,m,hint,canUse);
  if(!stored)side.querySelector('.ot-storage').textContent='記録はこの練習画面を閉じるまで有効です。';
  button('undo').disabled=!undo.length;button('redo').disabled=!redo.length;
  const usePad=c.id==='curve'&&(draw||!v.path.length);
  pad.hidden=!usePad;empty.hidden=!!m.mesh||usePad;
  if(!empty.hidden)empty.firstElementChild.textContent=c.id==='bear'?'「球を置く」から始めます':'「中心の軸を作る」から始めます';
  for(const b of d.querySelectorAll('.ot-views button'))b.disabled=!m.mesh||usePad;
  legend.textContent=usePad?'枠の中を押したまま、線を一本描きます':m.mesh?
   'ドラッグで回転　・　幅 × 奥行き × 高さ　'+m.dims.map(n=>+n.toFixed(1)).join(' × ')+' mm'+(m.info?.pedestal?'（本体）':''):
   '最初の形を置くと、ここに立体が現れます。';
  if(m.balance)legend.textContent='オレンジが重心、青い線が足元の範囲です。回して確認しましょう。';
  if(first){side.scrollTop=0;ui.focus();}
  else{
   side.scrollTop=scroll;
   if(focus)side.querySelector('[data-ws-field="'+focus+'"]')?.focus({preventScroll:true});
  }
 }
 async function run(next,how='edit',focus=''){
  if(!c||busy())return;
  const controller=job=new AbortController(),signal=controller.signal;
  const val=cleanRecipe(c,next);
  work.setAttribute('aria-busy','true');side.inert=true;
  ui.load('形を計算して確認しています…');
  const first=!m;
  try{
   const result=await challengeModel(c,val,s=>engine.inspect(s,signal));
   if(signal.aborted)return;
   if(how==='undo'){redo.push(v);undo.pop();}
   else if(how==='redo'){undo.push(v);redo.pop();}
   else if(!first&&how!=='check'&&JSON.stringify(v)!==JSON.stringify(val)){
    undo.push(v);if(undo.length>32)undo.shift();redo=[];
   }
   const fit=first||!m.mesh||how==='reset'||focus==='pose'||focus==='shape'||c.id==='curve'&&draw;
   const completed=result.pass&&!m?.pass;
   v=val;m=result;draw=false;resetPad();
   const view=c.id==='eye'||c.id==='ear'||c.id==='feet'?'iso':c.id==='curve'?'top':c.id==='handle'?'iso':c.id==='listen'?'front':'portrait';
   scene.show(m,fit?view:null);
   if(how!=='start'&&how!=='replay')stored=saveRecipe(store,book,c,v,m.pass);
   side.inert=false;
   present(focus,first);
   if(completed)el('.ow-done')?.scrollIntoView({block:'nearest'});
   if(how==='check')el('.ow-report')?.scrollIntoView({block:'nearest'});
  }catch(err){
   if(signal.aborted)return;
   if(m)present(focus);
   else side.innerHTML='<h2 id="ot-name" tabindex="-1">練習を読み込めませんでした</h2><p class="ow-error" role="alert"></p><button data-ws="reset" type="button">最初から試す</button>';
   resetPad();error(err.message||'形を計算できませんでした。ひとつ戻して試してください。');
  }finally{
   if(job===controller){job=null;side.inert=false;work.removeAttribute('aria-busy');ui.load('');}
  }
 }
 function edit(patch,focus=''){
  if(!v||busy())return;
  const size=el('[data-ws-height]');
  if(size&&size.defaultValue!==size.value&&patch.height==null){
   if(!size.value||!size.validity.valid)return error('高さは 20〜160 mm の範囲で入力します。');
   patch.height=size.valueAsNumber;
  }
  return run({...v,...patch},'edit',focus);
 }

 function start(id,replay=false){
  const challenge=challenges.find(x=>x.id===id);if(!challenge)return;
  finish();ui.play();engine.reset();c=challenge;group=c.group;
  home.hidden=true;home.replaceChildren();work.hidden=false;button('menu').hidden=false;
  d.dataset.playing='workshop';d.dataset.workshop=c.id;
  el('.og-quick').hidden=true;el('footer').hidden=true;el('.ot-undo').hidden=false;
  side.innerHTML='<p>練習の準備中…</p>';
  for(const b of d.querySelectorAll('.ot-tools button'))b.classList.remove('ot-aim');
  try{
   scene=practiceScene(host,{busy,note:error,answer:()=>{}});
   run((replay?book[id]?.completed:book[id]?.v)||c.initial,replay?'replay':'start');
  }catch(err){ui.menu();el('.ot-storage').textContent='練習用の立体を表示できません。'+err.message;}
 }
 function command(k){
  if(busy())return;
  if(k.startsWith('group-')){group=k.slice(6);ui.menu();return;}
  if(k.startsWith('start-'))return start(k.slice(6));
  if(k.startsWith('replay-'))return start(k.slice(7),true);
  if(!c)return;
  if(k==='reset')return ui.ask('最初からやり直しますか？','この課題の形を最初に戻します。ほかの課題と編集中のデザインは変わりません。','やり直す',()=>run(c.initial,'reset'));
  if(!m)return;
  if(k.startsWith('view-'))return scene.frame(k.slice(5));
  if(k==='undo'&&undo.length||k==='redo'&&redo.length)return run((k==='undo'?undo:redo).at(-1),k);
  if(k==='hint'){
   hint=!hint;const box=el('.ow-hint'),btn=el('[data-ws=hint]');
   box.hidden=!hint;btn.textContent=hint?'ヒントを閉じる':'ヒントを見る';
   btn.setAttribute('aria-expanded',String(hint));if(hint)box.scrollIntoView({block:'nearest'});return;
  }
  if(k==='check'){
   const input=el('[data-ws-height]');
   if(input&&input.defaultValue!==input.value)return command('size');
   return run(v,'check');
  }
  if(k==='size'){
   const n=el('[data-ws-height]');
   if(!n?.value||!n.validity.valid){error('高さは 20〜160 mm の範囲で入力します。');n?.focus();return;}
   return edit({height:n.valueAsNumber});
  }
  if(k==='use'&&m.pass)return ui.use(m,c.group==='build'?'':c.art);
  if(k==='next'&&m.pass){
   const next=challenges[challenges.indexOf(c)+1];
   if(next)return start(next.id);
   return ui.menu();
  }
  if(k.startsWith('add-'))return edit({[k.slice(4)]:true});
  if(k==='level')return edit({level:true});
  if(k==='draw'){draw=!draw;resetPad();present();return;}
  if(k==='example')return edit({path:sampleLine([[-47,-12],[-33,1],[-17,0],[2,-5],[19,-5],[34,-1],[41,8],[40,16],[34,21]])});
 }
 function events(e){
  const target=e.target,field=target.dataset.wsField;
  if(!c||busy())return;
  if(e.type==='keydown'){
   const key=e.key.toLowerCase();
   if(key==='enter'&&target.hasAttribute('data-ws-height')){e.preventDefault();command('size');}
   if((e.ctrlKey||e.metaKey)&&['z','y'].includes(key)&&!target.closest('input,select')){
    e.preventDefault();command(key==='z'&&!e.shiftKey?'undo':'redo');
   }
  }else if(field){
   if(e.type==='change')edit({[field]:target.type==='range'?target.valueAsNumber:target.value},field);
   else if(target.type==='range')target.closest('label').querySelector('output').textContent=target.value+' '+target.dataset.unit;
  }
 }
 return {command,events,menu,active:()=>!!c,finish};
}
