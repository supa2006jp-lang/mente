import {KernelClient} from './kernel-client.js';
import {repeatFeature} from './solid-quick-edit.js';
import {nextBody} from './solid-suggestions.js';
import {solidActionTargets} from './solid-action-targets.js';
import {blockedGridMessage} from './solid-hole-grid.js';

export function createSolidWorkflow({host,canvas,preview,holeGrid,history,commit,resolve,allowed,unavailable,
    dismiss,runPair,bodyName,describeError,worker=new KernelClient()}){
 const doc=host.ownerDocument;
 const banner=doc.createElement('div');
 banner.className='solid-action-guide';banner.hidden=true;banner.setAttribute('role','region');
 banner.setAttribute('aria-label','次の選択');
 banner.innerHTML='<div><strong></strong><div role="status"></div></div><button type="button">設定で選ぶ</button><button type="button">終了 (Esc)</button>';
 host.append(banner);
 const title=banner.querySelector('strong'),message=banner.querySelector('[role=status]');
 const [settingsButton,end]=banner.querySelectorAll('button');
 let active=null,revision=0,busy=false,moveAt=-Infinity,confirming=false;
 let pointer=null;
 const placingHole=()=>active?.settings.type==='hole';
 function cancel(){
  ++revision;busy=false;
  pointer=null;holeGrid.clear();
  if(worker.pending?.size)worker.reset();
  preview.clear();
 }
 function endMode(){
  if(!active)return false;
  active=null;cancel();banner.hidden=true;
  delete host.dataset.solidMode;return true;
 }
 function trialCurrent(token,before){
  return revision===token&&before===history();
 }
 async function replay(change,isCurrent,onProgress){
  cancel();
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
 function apply(before,next,text){
  if(before!==history())throw Error('モデルが変更されました。再度選択してください');
  preview.clear();commit(next,text);
 }
 function instruction(){
  const {pair,settings:s}=active;
  if(pair)return nextBody(pair.item,pair.ctx)+'をクリックしてください。';
  if(s.type==='thread')return 'Ø'+s.diameter+' mm の'+(s.internal?'下穴の内側':'円柱の側面')+'をクリックしてください。';
  if(s.type==='hole')return holeGrid.hint();
  return '加工する辺をクリック。続けて別の場所も選べます。';
 }
 function announce(){
  const {settings:s,pair,count}=active;
  const label=pair?pair.item.label:s.type==='thread'?(s.internal?'めねじ ':'おねじ ')+s.spec.designation:
   s.type==='hole'?(s.label||'穴あけ　Ø'+s.options.diameter+' mm')+(s.options.through?' 貫通':' 深さ '+s.options.depth+' mm'):
   (s.type==='fillet'?'フィレット　R':'面取り　')+s.value+' mm';
  title.textContent=pair?label+'　'+bodyName(pair.ctx.ids[0])+' の相手を選択':(s.copy?'加工をコピー　':'連続加工　')+label+' ・ '+count+'件';
  message.textContent=instruction();banner.removeAttribute('data-error');
 }
 function start(settings,pair=null){
  cancel();
  active={settings,pair,before:history(),count:0};
  settingsButton.hidden=!pair;banner.hidden=false;host.dataset.solidMode=settings.type;
  dismiss();
  if(placingHole())holeGrid.prime(settings.sourceId,settings.options);
  announce();
 }
 function guide(ctx,item){
  if(!nextBody(item,ctx))return false;
  start({type:'pair'},{ctx,item});return true;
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
  if(settings.type==='thread'&&(target.internal!==settings.internal||Math.abs(2*target.radius-settings.diameter)>.002))
   throw Error(instruction());
  if(pair){
   const {ctx,item}=pair;
   if(ctx.ids.includes(target.bodyId))throw Error('最初とは別の部品をクリックしてください。');
   if(!ctx.available.includes(target.bodyId))throw Error('表示中の別の部品を選んでください。');
   const {excluded}=solidActionTargets({...ctx,ids:[...ctx.ids,target.bodyId]});
   if(excluded?.has(item.id))throw Error('接している部品を選んでください。');
  }
  return target;
 }
 function openPair(id){
  const {pair:{item,ctx}}=active;
  endMode();runPair(item,id?[...ctx.ids,id]:ctx.ids);
 }
 async function pick(event){
  update();
  if(!active||busy)return;
  const state=active,{before,settings:s}=state;
  try{
   const target=candidate(event);
   if(state.pair){openPair(target.bodyId);return;}
   if(target.kind==='blocked')throw Error(blockedGridMessage);
   busy=true;preview.clear();banner.removeAttribute('data-error');
   const f=repeatFeature(s,target,target.meshes);
   const spec=f.kind==='extrusion'?{type:'extrusion',target:f.target,feature:f}:f.spec;
   const token=revision;
   message.textContent='加工を計算しています…';
   const result=await worker.run(before,spec);
   if(active!==state||!trialCurrent(token,before)||!allowed()||unavailable(target.bodyId))return;
   if(!result?.outputs?.some(o=>o.id===target.bodyId))throw Error('加工結果がありません。位置や寸法を確認してください。');
   const step=f.kind==='extrusion'?{...f,cadResult:result}:{...f,...result};
   confirming=true;
   apply(before,[...before,step],(f.name||'加工')+'を追加しました');
   state.before=history();state.count++;
   if(placingHole())holeGrid.prime(f.id);
   announce();
  }catch(e){
   if(state!==active)return;
   banner.dataset.error='';message.textContent=describeError(e);
  }finally{
   confirming=false;
   if(state===active)busy=false;
  }
 }
 function leave(){
  pointer=null;
  if(active){holeGrid.unpoint();preview.clear();}
 }
 function move(e){
  if(!active||busy||e.buttons)return;
  if(placingHole())pointer={clientX:e.clientX,clientY:e.clientY,altKey:e.altKey};
  else if(performance.now()-moveAt<48)return;
  moveAt=performance.now();
  try{
   const target=candidate(e);
   if(placingHole()){
    if(!holeGrid.show(target))return;
    if(banner.hasAttribute('data-error')||message.textContent!==instruction())announce();
   }
   preview.target(active.settings,target);
  }catch{holeGrid.unpoint();preview.clear();}
 }
 function changeGrid(){
  if(!placingHole()||busy)return;
  holeGrid.refresh();preview.clear();announce();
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
 end.onclick=endMode;settingsButton.onclick=()=>{if(active?.pair)openPair();};
 return {get active(){return !!active;},cancel,replay,apply,guide,start,pick,update,escape:endMode};
}
