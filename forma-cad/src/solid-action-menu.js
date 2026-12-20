import {actionGroups,solidHoles,holeAtPoint,solidCommands,matchSolidCommands,missingActionHint} from './solid-actions.js';
import {selectionInfo} from './solid-selection-info.js';
import {featureTools} from './solid-feature-tools.js';
import {commandPreferences,recommend,commandHint} from './solid-suggestions.js';
import {quickEditor,dimensionId} from './solid-quick-edit.js';
import {createInlineEditor} from './solid-inline-editor.js';
import {sourceAtPoint} from './solid-source.js';
import {solidActionStyle} from './solid-action-style.js';

export function createSolidActionMenu({container,header,getContext,bodyName,unavailable,run,preview,workflow,describeError,selectRelated,placement}){
 const doc=container.ownerDocument,prefs=commandPreferences();
 const style=doc.createElement('style');
 style.textContent=solidActionStyle;doc.head.append(style);
 function make(tag,cls,text){
  const el=doc.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;
  return el;
 }
 function button(label,fn){
  const el=make('button','',label);el.type='button';if(fn)el.onclick=fn;return el;
 }
 const panel=make('section');
 panel.id='solid-actions';panel.hidden=true;
 panel.setAttribute('aria-label','ソリッドの次の操作');
 panel.innerHTML=`
  <div class="solid-size" aria-label="選択部分の寸法"></div>
  <div class="solid-overview">
   <div class="solid-hole-link" hidden></div>
   <div class="solid-origin" hidden></div>
   <div class="solid-shortcuts" hidden></div>
   <div class="solid-command-title"><strong>次の操作</strong><span></span>
    <input type="search" placeholder="操作を検索" aria-label="次の操作を検索" autocomplete="off">
   </div>
   <div class="solid-fast-tools"></div>
   <div class="solid-recommend" aria-label="おすすめ"></div>
   <div class="solid-command-groups" role="group" aria-label="操作の分類"></div>
   <div class="solid-command-list" id="solid-command-list" role="group" aria-label="使える操作" hidden></div>
   <div class="solid-command-hint" role="status"></div>
  </div>
  <div class="solid-inline" aria-label="加工の設定" hidden></div>`;
 header.after(panel);
 const q=cls=>panel.querySelector('.solid-'+cls),home=q('overview'),root=q('inline');
 const quick=q('hole-link'),groups=q('command-groups'),origin=q('origin');
 const size=q('size'),shortcuts=q('shortcuts');
 const counter=q('command-title').querySelector('span'),hint=q('command-hint');
 const search=panel.querySelector('input'),list=q('command-list'),fast=q('fast-tools'),top=q('recommend');
 let current=null,actions=[],holes=[],category='',aimed=null,source=null,focus=null,returnButton=null;
 const lookup=id=>doc.getElementById(id),categoryButtons=new Map(),editors=new Map();
 function same(a,b){
  return a&&b&&a.key===b.key&&a.history===b.history&&a.size===b.size&&a.count===b.count&&a.sketchReady===b.sketchReady&&
   a.ids.length===b.ids.length&&a.ids.every((id,i)=>id===b.ids[i])&&
   a.available.every((id,i)=>id===b.available[i]);
 }
 const isCurrent=c=>!!same(c,getContext());
 const inline=createInlineEditor({root,workflow,preview,isCurrent,back,detail:execute,repeat,describeError,placement,tools:featureButtons});
 const defaultHint=()=>category==='saved'?'★ で固定を解除できます。固定した操作は他の図面でも使えます。':category||search.value.trim()?'☆ で固定できます。加工名にカーソルを合わせると対象を表示します。':'操作にカーソルを合わせると、次の手順や加工の例を確認できます。';
 function editor(item){
  const key=dimensionId(item);
  if(!key)return null;
  if(!editors.has(key))editors.set(key,quickEditor(current,item));
  return editors.get(key);
 }
 function openEditor(item,trigger,special){
  if(!isCurrent(current)){update();return;}
  preview.clear();if(!home.hidden)returnButton=trigger;
  home.hidden=true;container.setAttribute('data-solid-submenu','');
  if(special?.move)inline.position(current,special.move);
  else if(special?.remove)inline.remove(current,special.remove);
  else if(item)inline.open(current,item,special?.editor||editor(item));else inline.repeatForm(current);
  container.scrollTop=0;
  root.querySelector('[data-key]:enabled')?.focus({preventScroll:true});
 }
 function back(){
  inline.clear();home.hidden=false;container.toggleAttribute('data-solid-submenu',!!category||!!search.value.trim());
  if(returnButton?.isConnected)returnButton.focus({preventScroll:true});
  returnButton=null;
 }
 function repeat(settings){
  close();workflow.start(settings);
 }
 function featureButtons(item,inside=false,bore=null){
  const id=dimensionId(item);
  if(!id)return;
  const f=current.history.find(g=>g.id===id);
  if(!f||!f.hole&&!['fillet','chamfer','thread'].includes(f.spec?.type))return;
  const ops=featureTools(current,f),group=make('div','solid-feature-buttons');
  function add(type,text,fn,note){
   const el=button(text,()=>{
    if(!isCurrent(current)){update();return;}
    fn(el);
   });
   el.dataset.feature=type;if(inside)el.dataset.inline=type;
   if(note)el.title=note;
   group.append(el);
  }
  const hole=bore||f;
  if(ops.move||bore&&featureTools(current,bore).move)
   add('position','位置変更',el=>openEditor(item,el,{move:hole}),'面上の矢印か、端からの距離で穴の位置を変更します。');
  if(ops.copy&&(!inside||f.spec?.type==='thread')){
   const hint=f.hole?(f.holeMate?'本体の穴のみをコピーします。':'')+'スポイトで平面のグリッドに穴をコピーします。Alt で自由配置、Esc で終了します。':
    'スポイトで元の加工条件を別の場所へコピーします。Esc で終了します。';
   add('copy',f.spec?.type==='thread'?'ねじをコピー':f.holeMate?'本体穴をコピー':'加工をコピー',()=>repeat(ops.copy),hint);
  }
  if(ops.remove)add('remove',ops.remove.label,el=>{
   if(doc.defaultView.confirm(ops.remove.message))openEditor(item,el,{remove:f});
  });
  if(ops.byDiameter)add('diameter','同じ直径の穴を選択（'+ops.byDiameter.matches.length+'件）',
   el=>openEditor(item,el,{editor:ops.byDiameter}),'深さ・貫通・座ぐりの違う穴も、径だけをまとめて変更できます。');
  return group.childElementCount?group:null;
 }
 function related(kind,label){
  let count;
  try{count=selectRelated(current,kind,true);}catch{return;}
  if(count<2)return;
  const el=button(label,()=>{
   if(!isCurrent(current)){update();return;}
   preview.clear();
   try{selectRelated(current,kind);}
   catch(error){hint.textContent=describeError(error);}
  });
  el.dataset.related=kind;
  el.textContent+='（'+count+(kind==='parallel'?'本':'面')+'）';
  el.title=kind==='parallel'?'この部品内で平行な直線辺をすべて選択します。':'表示中で選択できる部品から、同じ平面上にあり向きが同じ面を選びます。';
  shortcuts.append(el);
 }
 function execute(item){
  if(item.reason||!isCurrent(current)||item.button?.disabled||item.button?.getAttribute?.('aria-disabled')==='true'){
   update();return;
  }
  const ctx=current,ids=[...ctx.ids],holeIds=new Set(holes.map(h=>h.id));
  prefs.used(item);
  close();
  if(workflow.guide(ctx,item))return;
  run(item,ids,holeIds);
 }
 function annotate(el,item){
  const leave=()=>{if(!home.hidden){preview.clear();hint.textContent=defaultHint();}};
  const show=()=>{
   if(home.hidden||!isCurrent(current))return;
   hint.textContent=commandHint(item,current);
   preview.hover(current,item,holes);
  };
  el.addEventListener('pointerenter',show);el.addEventListener('pointerleave',leave);
  el.addEventListener('focus',show);el.addEventListener('blur',leave);
 }
 function command(item,primary=false){
  const el=button(primary?(item.threaded?'ねじ穴を変更':'既存の穴を変更'):item.label);
  el.dataset.command=item.id;
  const extra=item.reason||(primary?item.short:item.detail);
  if(extra){
   el.append(make('small','',extra));
   if(!primary)el.dataset.detail='';
  }else if(item.label.length>13)el.dataset.long='';
  if(item.holeId)el.dataset.holeId=item.holeId;
  if(item.reason)el.disabled=true;
  el.title=item.reason||item.button?.title||[item.label,item.detail].filter(Boolean).join('　');
  el.onclick=()=>item.op==='chamfer'?openEditor(item,el):execute(item);
  annotate(el,item);
  return el;
 }
 function dimensions(item){
  const el=button('寸法変更',()=>openEditor(item,el));
  el.className='solid-dimensions';el.dataset.command='dimensions-'+item.id;
  el.dataset.edit=dimensionId(item);el.title='ここで寸法を変更　'+item.label;
  el.setAttribute('aria-label',el.title);annotate(el,item);return el;
 }
 function row(item){
  const wrapper=make('div','solid-row'),el=command(item);
  wrapper.append(el);
  if(dimensionId(item)||item.label.length>7)wrapper.dataset.wide='';
  if(editor(item)&&item.op!=='chamfer')wrapper.append(dimensions(item));
  else if(prefs.pinnable(item)){
   const pin=button('',()=>{
    if(!prefs.toggle(item)){hint.textContent='固定は8件までです。使わない★を外してください。';return;}
    refreshPin();recommendations();
    if(category==='saved')drawList();
   });
   const refreshPin=()=>{
    const on=prefs.pinned(item);
    pin.textContent=on?'★':'☆';
    pin.title=item.label+(on?'の固定を解除':'を固定');
    pin.setAttribute('aria-label',pin.title);pin.setAttribute('aria-pressed',String(on));
   };
   pin.className='solid-pin';pin.dataset.command='pin-'+item.id;pin.dataset.pin=item.id;refreshPin();wrapper.append(pin);
  }
  return wrapper;
 }
 function recommendations(){
  top.replaceChildren(make('strong','','おすすめ'));
  const shown=new Set([...quick.querySelectorAll('[data-command]')].map(el=>el.dataset.command));
  for(const item of recommend(actions.filter(a=>!shown.has(a.id)),current,prefs)){
   const el=command({...item,label:item.label.replace(/^この面にスケッチ$/,'スケッチ')});
   if(prefs.pinned(item))el.dataset.pinned='';
   top.append(el);
  }
  saved.textContent='★ 固定 '+prefs.favorites(actions).length;
  recent.textContent='最近 '+prefs.recent(actions).length;
  recent.disabled=!prefs.recent(actions).length;
  recent.title=recent.disabled?'操作を使うと、ここからもう一度選べます。':'最近使った操作';
 }
 const saved=button('★ 固定',()=>toggle('saved')),recent=button('最近',()=>toggle('recent'));
 const start=button('連続加工',()=>openEditor(null,start));
 for(const [id,el] of [['saved',saved],['recent',recent]]){
  el.dataset.category=id;el.setAttribute('aria-controls',list.id);categoryButtons.set(id,el);
 }
 start.dataset.repeat='';start.title='同じ条件で穴あけ・フィレット・面取りを繰り返します';
 fast.append(saved,recent,start);
 for(const [id,label] of actionGroups){
  const el=button(label,()=>toggle(id));el.dataset.category=id;el.setAttribute('aria-controls',list.id);
  groups.append(el);categoryButtons.set(id,el);
 }
 function drawList(){
  const query=search.value.trim(),active=query?'search':category;
  const local=[...shortcuts.querySelectorAll('button')].map(el=>({
   el,label:el.textContent,keywords:el.title+' '+({
    copy:'スポイト 加工をコピー',position:'穴の位置を移動 位置変更',diameter:'同じ径 同径 穴 一括',
    remove:'加工だけ削除 解除',parallel:'平行な辺 一括',coplanar:'同じ高さの面 同一平面 一括'
   }[el.dataset.feature||el.dataset.related]||'')
  }));
  const extras=query?matchSolidCommands(local,query):category==='all'||category==='select'?local:[];
  const visible=query?matchSolidCommands(actions,query):
   category==='saved'?prefs.favorites(actions):category==='recent'?prefs.recent(actions):
   category==='all'?actions:actions.filter(a=>a.group===category);
  list.replaceChildren();list.hidden=!active;top.hidden=!!active;
  quick.hidden=!!active||!quick.childElementCount;origin.hidden=!!active||!origin.childElementCount;
  shortcuts.hidden=!!active||!shortcuts.childElementCount;
  groups.hidden=fast.hidden=!!query;
  container.toggleAttribute('data-solid-submenu',!!active);
  counter.textContent=(active?visible.length+extras.length:actions.length+local.length)+'件';
  for(const [key,el] of categoryButtons){
   el.hidden=!['saved','recent','all'].includes(key)&&!(key==='select'&&local.length)&&!actions.some(a=>a.group===key);
   el.setAttribute('aria-expanded',String(active===key));
  }
  if(active==='saved'||active==='recent'){
   for(const item of visible)list.append(row(item));
   if(!visible.length)list.append(make('span','','分類を開き、操作名の右にある☆を押すと固定できます。ここには今使える操作だけが並びます。'));
   if(active==='recent'&&visible.length){
    const clear=button('最近の履歴を消す',()=>{prefs.clearRecent();close();});
    clear.dataset.command='clear-recent';list.append(clear);
   }
  }else if(active){
   if(extras.length){
    for(const {el,label} of extras){
     const action=button(label,()=>el.click());
     action.title=el.title;action.dataset.command='selection-'+(el.dataset.feature||el.dataset.related);
     if(label.length>8)action.dataset.long='';
     list.append(action);
    }
   }
   for(const [key,label] of actionGroups){
    const rows=visible.filter(a=>a.group===key);
    if(!rows.length)continue;
    if(query||category==='all')list.append(make('strong','',label));
    for(const item of rows)list.append(row(item));
   }
   if(!visible.length&&!extras.length){
    const reason=query&&missingActionHint(current,query,actions);
    list.append(make('span','solid-no-match',reason||'該当する操作がありません。検索語を短くしてみてください。'));
   }
  }
  hint.textContent=defaultHint();hint.hidden=!!query&&!visible.length&&!extras.length;container.scrollTop=0;
 }
 function toggle(id){
  if(!isCurrent(current)){update();return;}
  preview.clear();search.value='';
  category=category===id?'':id;
  collect(current);recommendations();drawList();
 }
 function close(){
  inline.clear();preview.clear();home.hidden=false;returnButton=null;
  category='';search.value='';list.replaceChildren();list.hidden=true;groups.hidden=false;
  container.removeAttribute('data-solid-submenu');
  for(const el of categoryButtons.values())el.setAttribute('aria-expanded','false');
  if(current&&!panel.hidden){recommendations();drawList();}
 }
 function escape(){
  if(panel.hidden||container.hidden)return false;
  if(!root.hidden){if(!inline.escape())back();return true;}
  if(!category&&!search.value&&doc.activeElement!==search)return false;
  const el=categoryButtons.get(category)||categoryButtons.get('all');
  close();container.scrollTop=0;el.focus({preventScroll:true});return true;
 }
 search.addEventListener('focus',()=>{if(isCurrent(current))collect(current);});
 search.addEventListener('input',()=>{preview.clear();category='';drawList();});
 search.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.isComposing){
   e.preventDefault();
   if(!search.value.trim())toggle('all');
   list.querySelector('button:enabled')?.focus();
  }
 });
 function appropriate(item){
  if(source?.op==='fillet'&&item.id==='thread-selected-surface')return false;
  return item.op!=='chamfer'||!!editor(item);
 }
 function collect(c){
  const buttons=container.querySelectorAll(':scope > button, #selection-commands button, #selected-point-actions button, #select-interior-edges, #select-exterior-vertical-edges, #adjust-interior-edges, #toggle-face-photo, #remove-face-photo');
  actions=solidCommands({...c,holes,bodyName,buttons,lookup}).filter(appropriate);
 }
 function showQuick(c){
  quick.replaceChildren();origin.replaceChildren();shortcuts.replaceChildren();
  const threads=actions.filter(a=>a.thread);
  const target=holes.find(h=>aimed?.key===c.key&&aimed.id===h.id)||holeAtPoint(holes,c.ids[0],c.point,c.margin);
  focus=target||(holes.length===1&&c.kind==='body'&&!c.point?holes[0]:null);
  source=target?null:sourceAtPoint(c,actions);
  const edgeTool=source&&['fillet','chamfer'].includes(source.op)?editor(source):null;
  size.textContent=edgeTool?.title||selectionInfo(c,target?.mouths.find(f=>f.target===c.ids[0])||target?.mouths[0]);
  size.hidden=!size.textContent;
  if(source?.op==='fillet')actions=actions.filter(appropriate);
  let lead=null;
  if(holes.length){
   if(focus){
    const item=actions.find(a=>a.holeId===focus.id);
    const tap=threads.find(a=>a.thread.surface.internal&&
     holeAtPoint([focus],a.thread.spec.target,a.displayPoint));
    if(tap){
     lead=tap;
     quick.append(command({...tap,label:'めねじを変更　'+(tap.thread.spec.designation||''),detail:''}));
     quick.append(command({...item,label:'下穴を変更',detail:''}));
    }else{
     lead=item;quick.append(command({...item,short:focus.label,threaded:focus.threaded},true));
    }
   }
   if(holes.length>1||!focus){
    const more=button(focus?'一覧 '+holes.length+'件':'既存の穴を変更　'+holes.length+'件 ›',()=>toggle('holes'));
    more.dataset.command='existing-holes';quick.append(more);
   }
  }else if(threads.length===1&&(!c.point||source?.thread)){
   lead=threads[0];quick.append(command({...lead,detail:'',label:lead.label.replace(/^\d+．/,'')}));
  }else if(threads.length){
   quick.append(button('ねじを変更　'+threads.length+'件 ›',()=>toggle('holes')));
  }else{
   const thread=actions.find(a=>a.id==='thread-selected-surface');
   if(thread)quick.append(command(thread));
  }
  if(lead&&editor(lead))quick.append(dimensions(lead));
  if(source&&source!==lead){
   const el=command({...source,label:source.label.replace(/を変更$/,''),detail:''});
   el.dataset.source=dimensionId(source);
   origin.append(make('strong','','元の加工'),el);
   if(editor(source)&&source.op!=='chamfer')origin.append(dimensions(source));
  }
  const tools=featureButtons(lead||source,false,lead?.thread?focus?.feature:null);
  if(tools)shortcuts.append(tools);
  if(!target&&c.edges.length===1&&!c.edges[0].circle&&!c.edges[0].curve&&!c.edges[0].arc)
   related('parallel','この部品の平行な辺を選択');
  if(!target&&c.plane)related('coplanar','同じ高さ・向きの面を選択');
 }
 function update(){
  const ctx=getContext();
  if(!ctx){
   if(!panel.hidden){
    panel.hidden=true;close();current=null;aimed=null;holes=[];actions=[];source=focus=null;editors.clear();
    quick.replaceChildren();origin.replaceChildren();shortcuts.replaceChildren();list.replaceChildren();top.replaceChildren();
   }
   return;
  }
  if(same(current,ctx)){
   if(container.hasAttribute('data-collapsed')&&!root.hidden)back();
   if(!root.hidden)inline.update();
   return;
  }
  if(aimed?.key!==ctx.key)aimed=null;
  panel.hidden=true;close();current=ctx;source=null;editors.clear();
  holes=solidHoles(ctx.history,ctx.ids,unavailable).filter(h=>!h.reason);
  collect(ctx);showQuick(ctx);panel.hidden=false;recommendations();drawList();
 }
 function aim(key,id){
  aimed={key,id};current=null;
 }
 function aimRim(point){
  const ctx=getContext();
  if(!same(current,ctx)||ctx.ids.length!==1)return;
  const h=holeAtPoint(holes,ctx.ids[0],point);
  if(!h)return;
  aimed={key:ctx.key,id:h.id};
  close();showQuick(ctx);drawList();
 }
 doc.addEventListener('pointerdown',event=>{
  if(event.target.closest?.('#forma-manual,#manual-coach'))return;
  if((category||search.value)&&!panel.contains(event.target)&&!header.contains(event.target)&&root.hidden)close();
 },true);
 return {update,close,escape,aim,aimRim};
}
