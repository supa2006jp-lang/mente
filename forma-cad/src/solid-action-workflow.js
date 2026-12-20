import {KernelClient} from './kernel-client.js';
import {repeatFeature} from './solid-quick-edit.js';
import {nextBody} from './solid-suggestions.js';
import {solidActionTargets} from './solid-action-targets.js';
import {blockedGridMessage} from './solid-hole-grid.js';
import {createPatternControls} from './solid-pattern-controls.js';
import {machineHoles} from './hole-transaction.js';
import {checkedPartners,partnerCandidates,partnerKind} from './solid-partners.js';
import {transferReady,transferChange} from './solid-hole-tools.js';
import {drillName} from './hole-plan.js';

export function createSolidWorkflow({host,canvas,preview,holeGrid,meshes,history,commit,undoMarker,undoStep,resolve,allowed,unavailable,
    dismiss,runPair,bodyName,describeError,continuation,partners,worker=new KernelClient()}){
 const doc=host.ownerDocument;
 const banner=doc.createElement('div');
 banner.className='solid-action-guide';banner.hidden=true;banner.setAttribute('role','region');
 banner.setAttribute('aria-label','次の選択');
 banner.innerHTML='<div><strong></strong><div role="status"></div></div><button type="button">設定で選ぶ</button><button type="button">終了 (Esc)</button>';
 host.append(banner);
 const resize=new ResizeObserver(()=>{
  if(!banner.hidden)host.style.setProperty('--solid-readout',banner.offsetTop+banner.offsetHeight+6+'px');
 });
 resize.observe(banner);
 const title=banner.querySelector('strong'),message=banner.querySelector('[role=status]');
 const [settingsButton,end]=banner.querySelectorAll('button');
 const undo=doc.createElement('button');undo.type='button';undo.dataset.copyUndo='';
 undo.textContent='1つ戻す';undo.hidden=true;undo.onclick=rewind;end.before(undo);
 const patterns=createPatternControls({host,banner,grid:holeGrid,history,meshes,preview,apply:batch,onChange(){
  pointer=null;preview.clear();announce();
 }});
 let active=null,revision=0,busy=false,moveAt=-Infinity,confirming=false;
 let pointer=null;
 const placingHole=()=>active?.settings.type==='hole';
 function cancel(){
  ++revision;busy=false;
  pointer=null;holeGrid.clear();
  if(worker.pending?.size)worker.reset();
  preview.clear();
 }
 function endMode(resume=false){
  if(!active)return false;
  const last=active.steps.at(-1);
  if(resume&&last?.bodyId&&active.before===history())continuation.resume([last.bodyId]);
  partners.clear();
  active=null;patterns.close();cancel();banner.hidden=true;
  delete host.dataset.solidMode;return true;
 }
 function trialCurrent(token,before){
  return revision===token&&before===history();
 }
 async function replay(change,isCurrent,onProgress,keepBusy=false){
  if(!keepBusy)cancel();
  const token=revision,{before,features,start}=change;
  if(!isCurrent()||before!==history())throw Error('選択していた加工が変わりました');
  const result=await worker.run(features,{type:'replay',before,start},{onProgress:info=>{
   if(trialCurrent(token,before)&&isCurrent())onProgress(info.stage);
  }});
  if(!trialCurrent(token,before)||!isCurrent())return;
  if(!Array.isArray(result.features)||result.features.length!==features.length||
    result.features.some((f,i)=>f.id!==features[i].id))throw Error('元の工程と再計算の結果が一致しません。');
  return result.features;
 }
 function apply(before,next,text,ids){
  if(before!==history())throw Error('モデルが変更されました。再度選択してください');
  if(ids)continuation.remember(ids);
  preview.clear();commit(next,text);
 }
 function instruction(){
  const {pair,settings:s}=active;
  if(pair)return pair.hint||nextBody(pair.item,pair.ctx)+'をクリックしてください。';
  if(s.type==='transfer')return '転写先の穴をクリック。中心は動かさず、穴の種類と寸法を置き換えます。';
  if(s.type==='thread')return 'Ø'+s.diameter+' mm の'+(s.internal?'下穴の内側':'円柱の側面')+'をクリックしてください。';
  if(s.type==='hole')return patterns.multiple()?'青は追加する穴、赤は配置できない穴です。':holeGrid.hint();
  return '加工する辺をクリック。続けて別の場所も選べます。';
 }
 function announce(){
  const {settings:s,pair,count}=active;
  const label=pair?pair.item.label:s.type==='thread'?(s.internal?'めねじ ':'おねじ ')+s.spec.designation:
   s.type==='hole'||s.type==='transfer'?(s.label||'穴あけ　Ø'+s.options.diameter+' mm')+(s.options.through?' 貫通':' 深さ '+s.options.depth+' mm'):
   (s.type==='fillet'?'フィレット　R':'面取り　')+s.value+' mm';
  title.textContent=pair?label+'　'+bodyName(pair.ctx.ids[0])+' の相手を選択':(s.copy?'加工をコピー　':'連続加工　')+label+' ・ '+count+'件';
  message.textContent=instruction();banner.removeAttribute('data-error');
  const last=active.steps.at(-1);
  undo.hidden=!last||last.marker!==undoMarker();
  undo.textContent=last?.count>1?'直前の'+last.count+'個を戻す':'1つ戻す';
  undo.title='今回の連続加工で最後に確定した分だけ取り消します。';
 }
 function start(settings,pair=null){
  cancel();
  active={settings,pair,before:history(),count:0,steps:[]};
  patterns.close();undo.disabled=false;
  settingsButton.hidden=!pair;banner.hidden=false;host.dataset.solidMode=settings.type;
  dismiss();
  refreshSource();
  announce();
 }
 function refreshSource(){
  if(!placingHole())return;
  const {settings:s,steps}=active;
  const origin=s.sourceId||steps[0]?.id;
  holeGrid.prime(origin,s.options,steps.at(-1)?.id||origin);
  patterns.connect(s);
 }
 function lock(value){
  busy=value;undo.disabled=value;patterns.disable(value);
 }
 function installed(state,added){
  state.before=history();state.count+=added.length;
  state.steps.push({marker:undoMarker(),count:added.length,id:added[0].id,bodyId:added[0].target||added[0].spec?.target});
  pointer=null;refreshSource();announce();
 }
 async function rewind(){
  update();
  const state=active,last=state?.steps.at(-1);
  if(!last||busy||last.marker!==undoMarker())return;
  try{
   lock(true);confirming=true;preview.clear();message.textContent='直前の配置を戻しています…';
   await undoStep(last.marker);
   if(state!==active)return;
   state.before=history();state.steps.pop();state.count-=last.count;
   pointer=null;refreshSource();announce();
  }catch(e){
   if(state===active){banner.dataset.error='';message.textContent=describeError(e);}
  }finally{confirming=false;if(state===active)lock(false);}
 }
 async function batch(plans,layout){
  update();
  if(!placingHole()||busy||!patterns.multiple()||!plans.length)return;
  const state=active,{before}=state,token=revision;
  const valid=()=>active===state&&trialCurrent(token,before)&&allowed()&&plans.every(p=>!unavailable(p.bodyId));
  try{
   if(!valid())throw Error('対象を表示し、選択ロックを解除してください。');
   lock(true);banner.removeAttribute('data-error');message.textContent='穴をまとめて計算しています…';
   const added=await machineHoles(before,plans,(h,s)=>worker.run(h,s),valid);
   if(!valid())return;
   added.forEach((f,i)=>{f.solidLayout={...layout,index:i};});
   confirming=true;
   apply(before,[...before,...added],added.length+' 個の穴を追加しました');
   installed(state,added);
  }catch(e){
   if(state===active){banner.dataset.error='';message.textContent=describeError(e);}
  }finally{confirming=false;if(state===active)lock(false);}
 }
 async function lightPartners(state){
  const pair=state.pair,{ctx,item}=pair;
  const ids=partnerCandidates(ctx,item.id,unavailable),base=ctx.ids[0];
  const current=()=>active===state&&ctx.history===history();
  pair.candidates=new Set(ids);pair.checked=false;
  message.textContent='接触・重なりを確認しています…';
  try{
   const valid=new Set();
   let complete=true;
   for(let i=0;i<ids.length;i+=249){
    const part=ids.slice(i,i+249);
    const report=await worker.run(ctx.history,{type:'assemblyAudit',targets:[base,...part],against:[base],gapLimit:0,partnerKind:partnerKind(item.id)});
    if(!current())return;
    if(!report.complete)complete=false;
    for(const id of checkedPartners(part,base,item.id,report))if(!unavailable(id))valid.add(id);
   }
   if(!current())return;
   partners.paint(ctx,valid);
   pair.candidates=valid;
   pair.checked=true;
   pair.hint=valid.size?'水色の候補 '+valid.size+' 個から相手を選択します。'+(complete?'':'（確認できた部品のみ）'):
    complete?'接合できる相手がありません。配置と接触を確認してください。':'接触を確認できません。設定画面で相手を確認してください。';
   if(!banner.hasAttribute('data-error'))message.textContent=pair.hint;
  }catch{
   if(current()){
    pair.candidates.clear();pair.checked=true;
    pair.hint='接触を確認できません。設定画面で相手を確認してください。';
    message.textContent=pair.hint;
   }
  }
 }
 function guide(ctx,item){
  if(!nextBody(item,ctx))return false;
  start({type:'pair'},{ctx,item});active.pair.ready=lightPartners(active);return true;
 }
 function update(){
  if(active&&!confirming&&(active.before!==history()||!allowed()||active.pair?.ctx.ids.some(unavailable)))endMode();
  if(placingHole())holeGrid.position();
 }
 function candidate(event){
  const {settings,pair}=active;
  const target=resolve(event,settings.type);
  if(!target)throw Error(instruction());
  const reason=unavailable(target.bodyId);
  if(reason)throw Error(reason);
  if(settings.type==='transfer'){
   if(settings.sourceId===target.id)throw Error('元の穴とは別の穴を選んでください。');
   const f=history().find(q=>q.id===target.id);
   if(!transferReady(history(),f)||f.target!==target.bodyId)throw Error('ねじ・相手穴・連動寸法のある穴には転写できません。');
   return {...target,feature:f};
  }
  if(settings.type==='thread'&&(target.internal!==settings.internal||Math.abs(2*target.radius-settings.diameter)>.002))
   throw Error(instruction());
  if(pair){
   const {ctx,item}=pair;
   if(ctx.ids.includes(target.bodyId))throw Error('最初とは別の部品をクリックしてください。');
   if(!ctx.available.includes(target.bodyId))throw Error('表示中の別の部品を選んでください。');
   if(!pair.candidates.has(target.bodyId))throw Error(item.id==='body-quick-cut'?'重なっている部品を選んでください。':'接している部品を選んでください。');
   const {excluded}=solidActionTargets({...ctx,ids:[...ctx.ids,target.bodyId]});
   if(excluded?.has(item.id))throw Error('接している部品を選んでください。');
  }
  return target;
 }
 function openPair(id){
  const {pair:{item,ctx}}=active;
  endMode();continuation.remember(ctx.ids);runPair(item,id?[...ctx.ids,id]:ctx.ids);
 }
 async function pick(event){
  update();
  if(!active||busy||patterns.multiple())return;
  const state=active,{before,settings:s}=state;
  try{
   const target=candidate(event);
   if(state.pair){
    await state.pair.ready;
    if(state!==active||before!==history())return;
    if(!state.pair.candidates.has(target.bodyId)||unavailable(target.bodyId))throw Error('接合できる別の部品を選んでください。');
    openPair(target.bodyId);return;
   }
   if(target.kind==='blocked')throw Error(blockedGridMessage);
   lock(true);preview.clear();banner.removeAttribute('data-error');
   if(s.type==='transfer'){
    const change=transferChange(before,s,target.feature);
    const current=()=>active===state&&history()===before&&allowed()&&!unavailable(target.bodyId);
    const next=await replay(change,current,text=>{message.textContent=text;},true);
    if(!next||!current())return;
    confirming=true;
    apply(before,next,'選んだ穴に加工条件を転写しました');
    installed(state,[next[change.start]]);return;
   }
   const f=repeatFeature(s.type==='hole'?{...s,options:target.options}:s,target,target.meshes);
   const spec=f.kind==='extrusion'?{type:'extrusion',target:f.target,feature:f}:f.spec;
   const token=revision;
   message.textContent='加工を計算しています…';
   const result=await worker.run(before,spec);
   if(active!==state||!trialCurrent(token,before)||!allowed()||unavailable(target.bodyId))return;
   if(!result?.outputs?.some(o=>o.id===target.bodyId))throw Error('加工結果がありません。位置や寸法を確認してください。');
   const step=f.kind==='extrusion'?{...f,cadResult:result}:{...f,...result};
   confirming=true;
   apply(before,[...before,step],(f.name||'加工')+'を追加しました');
   installed(state,[step]);
  }catch(e){
   if(state!==active)return;
   banner.dataset.error='';message.textContent=describeError(e);
  }finally{
   confirming=false;
   if(state===active)lock(false);
  }
 }
 function leave(){
  pointer=null;
  if(active&&!patterns.multiple()){holeGrid.unpoint();preview.clear();}
 }
 function move(e){
  if(!active||busy||e.buttons||patterns.multiple())return;
  if(placingHole())pointer={clientX:e.clientX,clientY:e.clientY,altKey:e.altKey};
  else if(performance.now()-moveAt<48)return;
  moveAt=performance.now();
  try{
   const target=candidate(e);
   if(active.settings.type==='transfer'){
    preview.features({history:history(),meshes,ids:[target.bodyId]},[target.feature]);
    banner.removeAttribute('data-error');
    message.textContent='転写先　'+bodyName(target.bodyId)+' の '+drillName(target.feature)+'　クリックで置き換え';
    return;
   }
   if(placingHole()){
    if(!holeGrid.show(target))return;
    if(banner.hasAttribute('data-error')||message.textContent!==instruction())announce();
   }
   if(active.pair&&!active.pair.checked){preview.clear();return;}
   if(active.pair&&banner.hasAttribute('data-error'))announce();
   preview.target(active.settings,target);
  }catch{holeGrid.unpoint();preview.clear();if(active?.settings.type==='transfer'&&!banner.hasAttribute('data-error'))message.textContent=instruction();}
 }
 function changeGrid(){
  if(!placingHole()||busy)return;
  holeGrid.refresh();preview.clear();announce();
  if(patterns.multiple()){patterns.refresh();return;}
  if(pointer)move(pointer);
 }
 for(const id of ['snap-enabled','snap-step'])doc.getElementById(id).addEventListener('change',changeGrid);
 for(const type of ['keydown','keyup'])doc.addEventListener(type,e=>{
  if(e.key==='Alt'&&placingHole()&&pointer&&!e.repeat)move({...pointer,altKey:e.type==='keydown'});
 });
 canvas.addEventListener('pointermove',move);
 canvas.addEventListener('pointerleave',leave);
 canvas.addEventListener('pointerdown',leave);
 canvas.addEventListener('wheel',()=>{if(placingHole())leave();},{passive:true});
 doc.defaultView.addEventListener('blur',()=>{if(placingHole())leave();});
 doc.addEventListener('pointerdown',e=>{
  if(placingHole()&&e.target.closest?.('#snap-controls'))return;
  if(active&&e.target!==canvas&&!banner.contains(e.target)&&!host.contains(e.target))endMode();
 },true);
 doc.addEventListener('keydown',e=>{
  if(!active||active.pair||!e.ctrlKey&&!e.metaKey||e.shiftKey||e.altKey||e.key.toLowerCase()!=='z')return;
  if(e.target.closest?.('input,textarea,[contenteditable=true]'))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(!e.repeat)rewind();
 },true);
 end.onclick=()=>endMode(true);settingsButton.onclick=()=>{if(active?.pair)openPair();};
 return {get active(){return !!active;},cancel,replay,apply,guide,start,pick,update,escape:()=>endMode(true)};
}
