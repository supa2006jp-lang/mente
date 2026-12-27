import {actionGroups,solidHoles,holeAtPoint,solidCommands,matchSolidCommands,missingActionHint,searchSwitch} from './solid-actions.js';
import {selectionInfo} from './solid-selection-info.js';
import {afterPaint} from './after-paint.js';
import {measureWork} from './work-timings.js';
import {featureTools,copySettings} from './solid-feature-tools.js';
import {machiningPresets,presetDescription,presetSettings} from './solid-presets.js';
import {commandPreferences,recommend,selectionPriority,selectionScope,commandHint} from './solid-suggestions.js';
import {menuView,markBriefActions} from './solid-brief.js';
import {quickEditor,dimensionId} from './solid-quick-edit.js';
import {createInlineEditor} from './solid-inline-editor.js';
import {sourceAtPoint} from './solid-source.js';
import {solidActionStyle} from './solid-action-style.js';
import {commandIcon} from './solid-command-icon.js';
import {menuLayout,menuScales,menuSections} from './solid-menu-layout.js';
import {organizeMenu} from './solid-menu-organize.js';
import {attachOtherMenu} from './solid-menu-flyout.js';
import {boreWall,nextStep} from './solid-next-step.js';
import {mm} from './hole-layout.js';
import {closedEdgeLoops} from './solid-edge-loop.js';
import {matchingEdges,faceEdgeGroups,edgeRoutes} from './selection-edge-groups.js';
import {targetKind} from './solid-navigation.js';
import {printBedPlacement} from './opposite-face-placement.js';
import {fitTarget,fitTool} from './solid-fit.js';
import {transferReady,samePlaneHoles} from './solid-hole-tools.js';
import {alignmentTool} from './solid-hole-align.js';
import {holeLayouts,layoutTool} from './solid-layout-edit.js';

export function createSolidActionMenu({container,header,getContext,bodyName,unavailable,run,preview,workflow,describeError,selectRelated,placement,inspectHole,selectionSwitch,continuation,dock}){
 const doc=container.ownerDocument,prefs=commandPreferences(),presets=machiningPresets();
 const view=menuView(),layout=menuLayout();
 let arranging=null,detach=null;
 function stopFlyout(){detach?.();detach=null;}
 let expanded=false,otherOpen=false;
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
   <div class="solid-mode-row">
    <div class="solid-menu-mode" role="group" aria-label="選択メニューの表示">
     <button type="button" data-menu-view="all" title="よく使う操作を表示し、残りは「その他」にまとめます">一覧</button>
     <button type="button" data-menu-view="simple" title="よく使う操作を最大6つ表示">簡易</button>
     <button type="button" data-menu-view="standard" title="分類を選んで操作を表示">分類</button>
    </div>
   </div>
   <div class="solid-targets" aria-label="同じ位置の選択対象"></div>
   <button type="button" class="solid-more" aria-expanded="false">その他の操作</button>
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
 const targets=q('targets');
 const modeRow=q('mode-row'),more=q('more'),mode=q('menu-mode');
 const title=q('command-title'),counter=title.querySelector('span'),hint=q('command-hint');
 const search=panel.querySelector('input'),list=q('command-list'),fast=q('fast-tools'),top=q('recommend');
 let current=null,actions=[],holes=[],category='',aimed=null,source=null,focus=null,returnButton=null;
 let pickedFeature=false;
 const lookup=id=>doc.getElementById(id),categoryButtons=new Map(),editors=new Map();
 const keepLabel=make('label'),keep=make('input');
 keep.type='checkbox';keep.dataset.keepBody='';keep.onchange=()=>{continuation.enabled=keep.checked;};
 keepLabel.append(keep,'加工後も選択');keepLabel.title='加工した部品をもう一度選択し、次の操作を続けます';
 modeRow.append(keepLabel);
 const priorityGroup=make('div','solid-priority'),priorityLabel=make('strong');
 priorityGroup.setAttribute('role','group');
 let overviewRows=new Map();
 function syncChildren(parent,nodes){
  const wanted=new Set(nodes);
  for(const child of [...parent.children])if(!wanted.has(child))child.remove();
  for(let i=0;i<nodes.length;i++)if(parent.children[i]!==nodes[i])parent.insertBefore(nodes[i],parent.children[i]||null);
 }
 function setText(el,value){if(el.textContent!==value)el.textContent=value;}
 function setHidden(el,hidden){if(el.hidden!==hidden)el.hidden=hidden;}
 function setAria(el,key,value){if(el.getAttribute(key)!==String(value))el.setAttribute(key,String(value));}
 const scale=make('select','solid-scale'),edit=button('編集',organize);
 scale.setAttribute('aria-label','選択メニューの表示倍率');scale.title='選択メニューの表示倍率';
 for(const percent of menuScales){
  const option=make('option','',percent+'％');option.value=String(percent);scale.append(option);
 }
 scale.value=String(layout.scale);
 function applyScale(){container.style.setProperty('--menu-scale',String(layout.scale/100));}
 scale.onchange=()=>{layout.scale=Number(scale.value);applyScale();dock.update(current);};
 applyScale();
 edit.className='solid-organize-open';edit.title='一覧の並べ替え・その他への移動';
 edit.setAttribute('aria-label',edit.title);
 header.querySelector('#measurement-reset-position').before(scale,edit);
 function shownCommands(){
  return new Set([quick,origin,shortcuts].flatMap(box=>
   [...box.querySelectorAll('[data-command]')].map(el=>el.dataset.command)));
 }
 function cancelOrganize(){
  arranging?.remove();arranging=null;panel.removeAttribute('data-organizing');
 }
 function organize(){
  if(!isCurrent(current)||home.hidden||view.mode!=='all')return;
  preview.clear();stopFlyout();otherOpen=false;
  const ctx=current,shown=shownCommands();
  arranging=organizeMenu({make,button,ctx,prefs,items:actions.filter(a=>!shown.has(a.id)),initial:layout.read(ctx),
   finish(settings){
    if(!isCurrent(ctx)){update();return;}
    if(settings!==undefined)layout.write(ctx,settings);
    cancelOrganize();home.hidden=false;drawList();edit.focus({preventScroll:true});
   }});
  home.hidden=true;container.setAttribute('data-solid-submenu','');panel.setAttribute('data-organizing','');
  panel.append(arranging);container.scrollTop=0;
  arranging.querySelector('button')?.focus({preventScroll:true});
 }
 function same(a,b){
  return a&&b&&a.key===b.key&&a.kind===b.kind&&a.faceCount===b.faceCount&&a.history===b.history&&a.size===b.size&&a.count===b.count&&
   // The redraw hides the previous face grid after a switch to a body.
   // That must not invalidate the first command on the new selection.
   (a.kind!=='plane'||a.sketchReady===b.sketchReady)&&
   a.ids.length===b.ids.length&&a.ids.every((id,i)=>id===b.ids[i])&&
   a.available.length===b.available.length&&a.available.every((id,i)=>id===b.available[i]);
 }
 const isCurrent=c=>!!same(c,getContext());
 const flatView=()=>view.mode==='all'||view.simple&&expanded;
 function syncView(){
  const brief=view.simple&&!expanded&&!category&&!search.value.trim();
  panel.toggleAttribute('data-brief',brief);
  for(const b of mode.children)setAria(b,'aria-pressed',b.dataset.menuView===view.mode);
  setHidden(more,!view.simple);
  setAria(more,'aria-expanded',!brief);
  setText(more,brief?'その他の操作　⌄':'簡易表示に戻る　⌃');
  if(brief&&current)markBriefActions({quick,origin,shortcuts,top,actions,prefs,command,current,pickedFeature});
 }
 function changeView(name,open=false){
  preview.clear();expanded=open;otherOpen=false;
  if(view.mode!==name)view.mode=name;
  category='';search.value='';collect(current);recommendations();drawList();
 }
 for(const b of mode.children)b.onclick=()=>changeView(b.dataset.menuView);
 more.onclick=()=>changeView('simple',panel.hasAttribute('data-brief'));
 const inline=createInlineEditor({root,workflow,preview,isCurrent,back,detail:execute,repeat,describeError,placement,tools:featureButtons,bodyName,presetForm});
 let selectedPreset=null;
 const defaultHint=()=>category==='saved'?'条件名を押すと連続加工が始まります。操作の固定は ★ で解除できます。':category||search.value.trim()?'☆ で固定できます。加工名にカーソルを合わせると対象を表示します。':'操作にカーソルを合わせると、次の手順や加工の例を確認できます。';
 function editor(item){
  const key=dimensionId(item);
  if(!key)return null;
  if(!editors.has(key))editors.set(key,quickEditor(current,item));
  return editors.get(key);
 }
 function openEditor(item,trigger,special){
  if(!isCurrent(current)){update();return;}
  stopFlyout();preview.clear();if(!home.hidden)returnButton=trigger;
  home.hidden=true;container.setAttribute('data-solid-submenu','');
  if(special?.faceMirror)inline.faceMirror(current,special.faceMirror);
  else if(special?.tool)inline.custom(current,special.tool);
  else if(special?.move)inline.position(current,special.move);
  else if(special?.remove)inline.remove(current,special.remove);
  else if(item)inline.open(current,item,special?.editor||editor(item));else inline.repeatForm(current);
  container.scrollTop=0;
  const field=special?.field?root.querySelector('[data-key="'+special.field+'"]:enabled'):root.querySelector('[data-key]:enabled');
  if(field){
   field.focus({preventScroll:true});
   if(special?.field){field.scrollIntoView({block:'nearest'});if(field.type==='number')field.select();}
  }
 }
 function back(){
  inline.clear();home.hidden=false;container.toggleAttribute('data-solid-submenu',!!category||!!search.value.trim());
  if(category==='saved'||search.value.trim()||otherOpen){recommendations();drawList();}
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
  if(!inside&&hole.hole){
   const layouts=holeLayouts(current,hole);
   if(layouts.length)add('layout','配置を変更',el=>openEditor(item,el,{tool:layoutTool(current,layouts)}),
    '作成済みの穴の配置、個数、間隔、角度を変更します。');
  }
  if(ops.move&&f.hole&&!inside){
   const rows=samePlaneHoles(current,f,{movable:true});
   if(rows.length>=2&&rows.some(row=>row.f===f))add('align','穴を整列',
    el=>openEditor(item,el,{tool:alignmentTool(current,f,rows)}),'同じ面の複数の穴を横・縦に整列。3個以上で等間隔に配置できます。');
  }
  if(ops.move||bore&&featureTools(current,bore).move)
   add('position','位置変更',el=>openEditor(item,el,{move:hole}),'中央の＋をドラッグして位置を変更します。矢印は一方向に移動します。');
  if(ops.copy&&(!inside||f.spec?.type==='thread')){
   const hint=f.hole?(f.holeMate?'本体の穴のみをコピーします。':'')+'面の中央・辺の中点からの垂線・穴の中心線・2穴の中間やグリッドに吸着します。Alt で自由配置、Esc で終了します。':
    'スポイトで元の加工条件を別の場所へコピーします。Esc で終了します。';
   add('copy',f.spec?.type==='thread'?'ねじをコピー':f.holeMate?'本体穴をコピー':'加工をコピー',()=>repeat(ops.copy),hint);
   if(f.hole&&current.history.some(g=>g!==f&&current.available.includes(g.target)&&transferReady(current.history,g)))
    add('transfer','既存の穴に転写',()=>repeat({...ops.copy,type:'transfer'}),'相手の穴の位置を保ち、種類・径・深さだけをコピーします。');
  }
  if(ops.remove)add('remove',ops.remove.label,el=>{
   if(doc.defaultView.confirm(ops.remove.message))openEditor(item,el,{remove:f});
  });
  if(ops.byDiameter)add('diameter','同じ直径の穴を選択（'+ops.byDiameter.matches.length+'件）',
   el=>openEditor(item,el,{editor:ops.byDiameter}),'深さ・貫通・座ぐりの違う穴も、径だけをまとめて変更できます。');
  return group.childElementCount?group:null;
 }
 let cancelRelated;
 function queueRelated(ctx,kind,label){
  // The ordinary commands must be usable before the optional scene-wide
  // search. Keep the existing buttons in place when the count arrives.
  const controller=new AbortController(),{signal}=controller;
  const active=()=>!signal.aborted&&!panel.hidden&&same(ctx,current)&&isCurrent(ctx);
  const stop=afterPaint(async()=>{
   if(!active())return;
   let hits;
   try{hits=await measureWork(kind==='parallel'?'平行な辺の検索':'同じ高さの面の検索',
    ()=>selectRelated(ctx,kind,true,null,signal));}catch{return;}
   if(!active())return;
   const before=shortcuts.childElementCount;
   related(ctx,kind,label,hits);
   if(shortcuts.childElementCount===before)return;
   if(category||search.value.trim())drawList();
   else{
    shortcuts.hidden=false;
    counter.textContent=(parseInt(counter.textContent,10)+1)+'件';
    const selection=categoryButtons.get('select');
    if(selection)selection.hidden=false;
   }
  },doc.defaultView);
  cancelRelated=()=>{controller.abort();stop();};
 }
 function related(ctx,kind,label,hits){
  const count=hits.length;
  if(count<2)return;
  const el=button(label,()=>{
   if(!isCurrent(ctx)){update();return;}
   preview.clear();
   try{selectRelated(ctx,kind,false,hits);}
   catch(error){hint.textContent=describeError(error);}
  });
  el.dataset.related=kind;
  el.textContent+='（'+count+(kind==='parallel'?'本':'面')+'）';
  el.title=kind==='parallel'?'この部品内で平行な直線辺をすべて選択します。':'表示中で選択できる部品から、同じ平面上にあり向きが同じ面を選びます。';
  shortcuts.append(el);
 }
 function loopButtons(ctx){
  const loops=closedEdgeLoops(ctx.meshes.get(ctx.ids[0]),ctx.edges[0]);
  if(!loops.length)return;
  const row=make('div','solid-loop-row');
  for(const [i,loop] of loops.entries()){
   const el=button(loop.label+'を一周（'+loop.hits.length+'本）',()=>{
    if(!isCurrent(ctx))return;
    preview.clear();selectRelated(ctx,'loop',false,loop.hits);
   });
   el.dataset.related='loop-'+i;el.title='つながった辺を一周選択　外周・内周のフィレットや面取り';
   el.onpointerenter=el.onfocus=()=>{if(isCurrent(ctx))preview.loop(loop,ctx.margin);};
   el.onpointerleave=el.onblur=()=>{if(isCurrent(ctx))preview.clear();};
   row.append(el);
  }
  shortcuts.append(row);
 }
 function edgeGroupButtons(ctx){
  if(ctx.ids.length!==1)return;
  const mesh=ctx.meshes.get(ctx.ids[0]);
  if(!mesh?.visible)return;
  function add(id,label,hits,title){
   if(!hits.length)return;
   const el=button(label+'（'+hits.length+'本）',()=>{
    if(!isCurrent(ctx)){update();return;}
    preview.clear();selectRelated(ctx,'group',false,hits);
   });
   el.dataset.related=id;el.title=title||label;
   el.onpointerenter=el.onfocus=()=>{if(isCurrent(ctx))preview.loop({hits,label,group:true},ctx.margin);};
   el.onpointerleave=el.onblur=()=>preview.clear();
   shortcuts.append(el);
  }
  if(ctx.plane&&ctx.face?.outer){
   const {outer,inner,both}=faceEdgeGroups(mesh,ctx.face);
   add('outer','外周だけ',outer,'この面の外側の輪郭を選択');
   add('inner','内周だけ',inner,'この面にあるすべての穴・開口の縁を選択');
   add('both','外周と内周',both,'この面の外周と開口の縁をまとめて選択');
  }else if(ctx.edges.length===1){
   const e=ctx.edges[0];
   const matches=matchingEdges(mesh,e);
   if(matches.length>1)add('equal-size',e.arc?'同じ半径の円弧':e.circle?'同じ直径の円周':'同じ長さの辺',matches,'この部品で同じ寸法の辺を一括選択');
   if(!e.circle&&!e.curve?.closed){
    const start=button('区間の終点を選ぶ',()=>{
     if(!isCurrent(ctx)){update();return;}
     preview.clear();selectRelated(ctx,'start-path');
    });
    start.dataset.related='start-path';start.title='今の辺から次に選ぶ辺まで、つながった辺をまとめて選択';
    shortcuts.append(start);
   }
  }else if(ctx.edges.length===2){
   const routes=edgeRoutes(mesh,...ctx.edges);
   routes.forEach(({hits,length},i)=>{
    if(hits.length>2)add('path-'+i,'区間 '+(i+1)+'・'+mm(length)+' mm',hits,'選んだ2辺を含む連続した区間を選択');
   });
  }
 }
 function execute(item){
  if(item.reason||!isCurrent(current)||item.button?.disabled||item.button?.getAttribute?.('aria-disabled')==='true'){
   update();return;
  }
  const ctx=current,ids=[...ctx.ids],holeIds=new Set(holes.map(h=>h.id));
  prefs.used(item);
  close();
  if(workflow.guide(ctx,item))return;
  if(['shape','assemble','holes','history','select'].includes(item.group)||item.id==='selection-print-bed')continuation.remember(item.pair||ids);
  run(item,ids,holeIds);
 }
 function annotate(el,resolve){
  const leave=()=>{if(!home.hidden){preview.clear();hint.textContent=defaultHint();}};
  const show=()=>{
   if(home.hidden||!isCurrent(current))return;
   const item=resolve();
   hint.textContent=commandHint(item,current);
   preview.hover(current,item,holes);
  };
  el.addEventListener('pointerenter',show);el.addEventListener('pointerleave',leave);
  el.addEventListener('focus',show);el.addEventListener('blur',leave);
 }
 function command(item,primary=false,resolve=()=>item){
  const el=button(primary?(item.threaded?'ねじ穴を変更':'既存の穴を変更'):item.label);
  el.dataset.command=item.id;commandIcon(el,item);
  const extra=item.reason||(primary?item.short:item.detail);
  if(extra){
   el.append(make('small','',extra));
   if(!primary)el.dataset.detail='';
  }else if(item.label.length>13)el.dataset.long='';
  if(item.holeId)el.dataset.holeId=item.holeId;
  if(item.reason)el.disabled=true;
  el.title=item.reason||(item.entryEdge?commandHint(item,current):null)||item.button?.title||[item.label,item.detail].filter(Boolean).join('　');
  el.onclick=()=>{const latest=resolve();latest.op==='chamfer'?openEditor(latest,el):execute(latest);};
  annotate(el,resolve);
  return el;
 }
 function dimensions(item,resolve=()=>item){
  const el=button('寸法変更',()=>openEditor(resolve(),el));
  el.className='solid-dimensions';el.dataset.command='dimensions-'+item.id;
  el.dataset.edit=dimensionId(item);el.title='ここで寸法を変更　'+item.label;
  el.setAttribute('aria-label',el.title);annotate(el,resolve);return el;
 }
 const hasDimensions=item=>item.op!=='chamfer'&&!!editor(item);
 function row(item,cache=null){
  // Only the latest overview owns reusable rows. Always rebind the live
  // action, including body pairs and the entry edge, even for identical labels.
  const edit=hasDimensions(item),pinnable=!edit&&prefs.pinnable(item);
  const signature=cache&&JSON.stringify([item.label,item.reason,item.detail,item.button?.title,item.op,item.holeId,
   item.entryEdge&&commandHint(item,current),dimensionId(item),edit,pinnable,pinnable&&prefs.pinned(item)]);
  const old=cache&&overviewRows.get(item.id);
  if(old&&old.signature===signature){
   old.bind(item);cache.set(item.id,old);return old.wrapper;
  }
  const resolve=()=>item;
  const wrapper=make('div','solid-row'),el=command(item,false,resolve);
  if(cache)cache.set(item.id,{wrapper,signature,bind:next=>{item=next;}});
  wrapper.append(el);
  if(dimensionId(item)||item.label.length>7)wrapper.dataset.wide='';
  if(edit)wrapper.append(dimensions(item,resolve));
  else if(pinnable){
   const pin=button('',()=>{
    if(!prefs.toggle(item)){hint.textContent='固定は8件までです。使わない★を外してください。';return;}
    if(prefs.pinned(item)){
     const settings=layout.read(current);
     if(settings.other.includes(item.id)){
      settings.other=settings.other.filter(id=>id!==item.id);layout.write(current,settings);
     }
    }
    refreshPin();recommendations();
    if(category==='saved')drawList();
    else if(view.mode==='all'&&!category&&!search.value.trim()){
     drawList();
     // Keep keyboard focus with a command that moved in or out of その他.
     const moved=[...list.querySelectorAll('[data-pin]')].find(b=>b.dataset.pin===item.id);
     (moved||q('other-toggle'))?.focus();
    }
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
  if(flatView()){if(top.childElementCount)top.replaceChildren();}
  else{
   top.replaceChildren(make('strong','','おすすめ'));
   const shown=new Set([...quick.querySelectorAll('[data-command]')].map(el=>el.dataset.command));
   for(const item of recommend(actions.filter(a=>!shown.has(a.id)),current,prefs)){
   const el=command({...item,label:item.label.replace(/^この面にスケッチ$/,'スケッチ')});
   if(prefs.pinned(item))el.dataset.pinned='';
    top.append(el);
   }
  }
  setText(saved,'★ 固定 '+(prefs.favorites(actions).length+presets.list().length));
  const count=prefs.recent(actions).length;
  setText(recent,'最近 '+count);
  if(recent.disabled!==!count)recent.disabled=!count;
  const title=recent.disabled?'操作を使うと、ここからもう一度選べます。':'最近使った操作';
  if(recent.title!==title)recent.title=title;
 }
 const saved=button('★ 固定',()=>toggle('saved')),recent=button('最近',()=>toggle('recent'));
 saved.title='操作と加工条件のお気に入り。穴や辺の寸法を保存して別の図面でも使えます。';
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
 function presetForm(provider){
  const form=make('details','solid-preset-form'),name=make('input'),info=make('small'),message=make('div');
  name.type='text';name.maxLength=56;name.placeholder='名前（省略可）';name.setAttribute('aria-label','加工条件の名前');
  message.setAttribute('role','status');
  const save=button('登録',()=>{
   if(!isCurrent(current)){update();return;}
   try{
    const input=provider(),result=presets.save(name.value,input);
    if(result.duplicate){
     if(!doc.defaultView.confirm('「'+result.label+'」の加工条件を上書きしますか？'))return;
     presets.save(result.label,input,true);
    }
    message.removeAttribute('data-error');message.textContent='「'+result.label+'」を ★ 固定 に保存しました。';
    recommendations();
    if(!home.hidden){drawList();list.querySelector('[data-preset-start]')?.focus();}
   }catch(err){message.setAttribute('data-error','');message.textContent=err.message;}
  });
  name.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();save.click();}};
  save.dataset.presetSave='';
  const row=make('div','solid-preset-edit');row.append(name,save);
  form.append(make('summary','','☆ この加工条件を保存'),info,row,message);
  function describe(){
   if(!form.open)return;
   message.textContent='';
   const settings=presetSettings(provider());
   info.textContent=settings?presetDescription(settings):'寸法を確認してください。';
  }
  form.ontoggle=describe;
  form.refresh=describe;
  return form;
 }
 function showPresets(items,allowSave){
  const block=make('div','solid-presets');
  block.append(make('strong','','加工条件のお気に入り'));
  if(allowSave&&selectedPreset)block.append(presetForm(()=>selectedPreset));
  if(!items.length&&!selectedPreset)block.append(make('small','','穴や面取りを選ぶか「連続加工」で寸法を入れて登録できます。'));
  for(const item of items){
   const row=make('div','solid-preset-row');
   const use=button(item.label,()=>{
    if(!isCurrent(current)){update();return;}
    repeat(item.settings);
   });
   use.dataset.presetStart=item.label;use.title='この条件で連続加工を開始　'+item.detail;
   if(item.detail!==item.label)use.append(make('small','',item.detail));
   const del=button('削除',()=>{
    if(!doc.defaultView.confirm('お気に入りから「'+item.label+'」を削除しますか？ モデルは変わりません。'))return;
    try{presets.remove(item.label);recommendations();drawList();}
    catch(e){hint.hidden=false;hint.textContent=e.message;}
   });
   del.dataset.presetRemove=item.label;del.setAttribute('aria-label',item.label+' をお気に入りから削除');
   row.append(use,del);block.append(row);
  }
  list.append(block);
 }
 // Build secondary buttons only on expansion. Searches and categories
 // read the same selection-filtered actions without opening the disclosure.
 function otherCommands(items,nodes){
  const contents=make('div','solid-other-items');
  contents.id='solid-other-items';
  const count=items.length+items.filter(hasDimensions).length;
  const toggle=button('その他（'+count+'件）',()=>{
   preview.clear();setOpen(contents.hidden);
   if(!contents.hidden&&!contents.hasAttribute('popover'))contents.querySelector('.solid-row')?.scrollIntoView({block:'nearest'});
  });
  toggle.className='solid-other-toggle';
  toggle.title='「編集」で一覧に移動できます。☆ を押すと一覧に固定します。';
  toggle.setAttribute('aria-controls',contents.id);
  function setOpen(open){
   stopFlyout();
   if(open&&!contents.childElementCount){
    const bar=make('div','solid-other-head'),close=button('閉じる',()=>{setOpen(false);toggle.focus();});
    bar.append(make('strong','','その他'),close);contents.append(bar,...items.map(item=>row(item)));
   }
   otherOpen=open;contents.hidden=!open;
   toggle.setAttribute('aria-expanded',String(open));
   if(open)detach=attachOtherMenu(container,contents,toggle,()=>setOpen(false));
  }
  nodes.push(toggle,contents);
  return ()=>setOpen(otherOpen);
 }
 function drawList(){
  stopFlyout();
  const query=search.value.trim(),active=query?'search':category;
  const flat=flatView(),front=flat&&!active;
  panel.toggleAttribute('data-flat',flat);
  panel.toggleAttribute('data-overview',front);
  setHidden(edit,view.mode!=='all'||!front);
  if(flat&&targets.parentElement!==modeRow)mode.after(targets);
  if(!flat&&targets.parentElement===modeRow)modeRow.after(targets);
  const local=[...shortcuts.querySelectorAll('button:not([data-command])')].map(el=>({
   el,label:el.textContent,keywords:el.title+' '+({
    copy:'スポイト 加工をコピー'+(focus&&!el.textContent.includes('ねじ')?' 穴 配置 元穴 対称 四隅 直線 格子 円周 パターン':''),position:'穴の位置を移動 位置変更',diameter:'同じ径 同径 穴 一括',
    fit:'はめあい 圧入 軸 すき間 ガタ 少し緩く 少しきつく',transfer:'スポイト 既存穴へ 転写',align:'水平 垂直 等間隔 整列',layout:'パターン 間隔 配置 対称 格子 四隅 円周 直線',
    remove:'加工だけ削除 解除',section:'穴を通る断面 断面表示 中心 底厚 肉厚 残り',parallel:'平行な辺 一括',coplanar:'同じ高さの面 同一平面 一括'
   }[el.dataset.feature||el.dataset.related]||'')
  }));
  const extras=query?matchSolidCommands(local,query):category==='all'||category==='select'?local:[];
  const savedItems=query?matchSolidCommands(presets.list(),query):active==='saved'?presets.list():[];
  const visible=query?matchSolidCommands(actions,query):
   category==='saved'?prefs.favorites(actions):category==='recent'?prefs.recent(actions):
   front||category==='all'?actions:actions.filter(a=>a.group===category);
  // Restore the live controls before redrawing or switching views. They
  // retain their own listeners, keyboard focus targets and inline editors.
  if(!front){
   if(origin.parentElement!==home)title.before(quick,origin,shortcuts);
   list.replaceChildren();overviewRows.clear();
  }
  setHidden(list,!active&&!front);setHidden(top,!!active||front);
  setHidden(quick,!!active||!quick.childElementCount);setHidden(origin,!!active||!origin.childElementCount);
  setHidden(shortcuts,!!active||!shortcuts.childElementCount);
  setHidden(groups,flat||!!query||active==='saved');
  setHidden(fast,!!query);
  container.toggleAttribute('data-solid-submenu',!!active);
  if(!front)setText(counter,(active?visible.length+extras.length+savedItems.length:actions.length+local.length)+'件');
  for(const [key,el] of categoryButtons){
   setHidden(el,!['saved','recent','all'].includes(key)&&!(key==='select'&&local.length)&&!actions.some(a=>a.group===key));
   setAria(el,'aria-expanded',active===key);
  }
  if(active==='saved'||savedItems.length)showPresets(savedItems,active==='saved');
  if(front){
   // Keep the real feature editors and on-canvas hover handlers. Only
   // render the remaining commands once, with the most relevant first.
   const shown=shownCommands(),remaining=visible.filter(item=>!shown.has(item.id));
   const all=view.mode==='all',settings=all?layout.read(current):null;
   const {context,leading,main,other,custom}=menuSections(remaining,current,prefs,settings);
   const nextRows=new Map(),nodes=[],priorityNodes=[priorityLabel];
   let editCount=0,openOther;
   function add(item,parent,priority=false){
    if(shown.has(item.id))return;
    shown.add(item.id);
    if(hasDimensions(item))editCount++;
    const el=row(item,nextRows);
    el.toggleAttribute('data-priority',priority);
    if(parent===list)nodes.push(el);
    else if(parent===priorityGroup)priorityNodes.push(el);
    else parent.append(el);
   }
   const first=context?priorityGroup:list;
   const suggested=all&&showNext(current,main,add,nodes);
   if(context){
    setAria(first,'aria-label',context.label);setText(priorityLabel,context.label);
    nodes.push(first);
   }
   if(!all)for(const item of leading)add(item,first,true);
   else for(const item of main)if(custom||leading.includes(item))add(item,first,leading.includes(item));
   // Directly picked machining stays at the top. The original extrusion
   // and unrelated holes must not push the selected face/body tools down.
   if(context&&!pickedFeature){
    if(!quick.querySelector('[data-command=thread-selected-surface]'))nodes.push(quick);
    else if(quick.parentElement!==home)title.before(quick);
    // Print-bed, coplanar-face and fit tools use the selected face too.
    (context.faces?priorityNodes:nodes).push(shortcuts);
    nodes.push(origin);
   }else if(origin.parentElement!==home)title.before(quick,origin,shortcuts);
   if(all){
    for(const item of main)add(item,list);
    for(const item of other){shown.add(item.id);if(hasDimensions(item))editCount++;}
    if(other.length)openOther=otherCommands(other,nodes);
   }else for(const item of context?.rest||remaining)add(item,list);
   syncChildren(priorityGroup,context?priorityNodes:[]);
   syncChildren(list,nodes);overviewRows=nextRows;openOther?.();
   shown.delete('existing-holes');
   setText(counter,(shown.size+local.length+editCount+(suggested?.bore?1:0))+'件');
  }else if(active==='saved'||active==='recent'){
   for(const item of visible)list.append(row(item));
   if(!visible.length&&!savedItems.length)list.append(make('span','','操作にカーソルを合わせ、☆ を押すと固定できます。ここには今使える操作だけが並びます。'));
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
   const matches=flat&&query&&selectionPriority(visible,current,prefs);
   if(matches){
    for(const item of [...matches.primary,...matches.rest])list.append(row(item));
   }else for(const [key,label] of actionGroups){
    const rows=visible.filter(a=>a.group===key);
    if(!rows.length)continue;
    if(!flat&&(query||category==='all'))list.append(make('strong','',label));
    for(const item of rows)list.append(row(item));
   }
   if(query)offerSwitch(query);
   if(!visible.length&&!extras.length&&!savedItems.length&&!list.querySelector('[data-search-target]')){
    const reason=query&&missingActionHint(current,query,actions);
    list.append(make('span','solid-no-match',reason||'該当する操作がありません。検索語を短くしてみてください。'));
   }
  }
  setText(hint,defaultHint());setHidden(hint,!!query&&!visible.length&&!extras.length&&!savedItems.length);
  syncView();
  container.scrollTop=0;
 }
 function offerSwitch(query){
  const ctx=current,options=selectionSwitch.options(ctx);
  const match=searchSwitch(ctx,query,actions,options?.choices,lookup);
  if(!match)return;
  const {kind,candidate,label}=match;
  const b=button((kind==='body'?'ボディ':'面')+'に切り替えて「'+label+'」を表示',async()=>{
   if(!isCurrent(ctx)||search.value.trim()!==query)return;
   b.disabled=true;preview.clear();
   try{
    await options.change(candidate);
    if(!current||current.history!==ctx.history||current.ids[0]!==candidate.bodyId||
      selectionScope(current)!==kind||!isCurrent(current))return;
    search.value=query;category='';drawList();search.focus({preventScroll:true});
   }catch(e){hint.hidden=false;hint.textContent=describeError(e);}
   finally{b.disabled=false;}
  });
  b.dataset.searchTarget=kind;
  b.onpointerenter=b.onfocus=()=>{if(isCurrent(ctx))options.highlight(candidate);};
  b.onpointerleave=b.onblur=()=>options.highlight(null);
  list.prepend(b);
  counter.textContent=(parseInt(counter.textContent,10)+1)+'件';
 }
 function showNext(ctx,main,add,nodes){
  const suggestion=nextStep(continuation.latest(ctx.history),ctx,holes,focus);
  if(!suggestion)return;
  const group=make('div','solid-next');
  group.append(make('strong','','次におすすめ'));
  group.title=suggestion.after+'のあとによく使う操作';
  if(suggestion.bore){
   const bore=suggestion.bore;
   const b=button('この穴をねじ化',async()=>{
    if(!isCurrent(ctx))return;
    b.disabled=true;preview.clear();
    try{
     const hit=boreWall(ctx.meshes.get(bore.target),bore);
     if(hit)await selectionSwitch.selectWall(hit);
     const wall=current?.surface;
     if(hit&&current?.history===ctx.history&&isCurrent(current)&&wall?.bodyId===bore.target&&
       wall.internal&&Math.abs(wall.radius-bore.diameter/2)<.03){
      const tool=actions.find(a=>a.id==='thread-selected-surface');
      if(tool){execute(tool);return;}
     }
     hint.hidden=false;hint.textContent='この穴の内壁を確認できません。ねじを切る円筒面を直接選択してください。';
    }catch(e){hint.hidden=false;hint.textContent=describeError(e);}
    finally{b.disabled=false;}
   });
   b.dataset.next='thread';b.title='新しい穴の内壁を選び、めねじの設定を開きます。';
   commandIcon(b,{id:'direct-thread'});group.append(b);
  }else for(const id of suggestion.ids){
   const item=main.find(a=>a.id===id);
   if(item)add(item,group);
  }
  if(group.childElementCount>1)nodes.push(group);
  return suggestion;
 }
 function toggle(id){
  if(!isCurrent(current)){update();return;}
  preview.clear();search.value='';
  category=category===id?'':id;
  collect(current);recommendations();drawList();
 }
 function resetView(){
  stopFlyout();cancelOrganize();
  inline.clear();preview.clear();setHidden(home,false);returnButton=null;
  expanded=false;otherOpen=false;
  category='';search.value='';
  container.removeAttribute('data-solid-submenu');
 }
 function close(){
  resetView();
  if(current&&!panel.hidden){recommendations();drawList();}
  else{
   overviewRows.clear();priorityGroup.replaceChildren();list.replaceChildren();
   if(origin.parentElement!==home)title.before(quick,origin,shortcuts);
  }
 }
 function escape(){
  if(panel.hidden||container.hidden)return false;
  if(arranging){cancelOrganize();home.hidden=false;drawList();edit.focus({preventScroll:true});return true;}
  if(!root.hidden){if(!inline.escape())back();return true;}
  if(otherOpen&&!category&&!search.value.trim()){
   const toggle=q('other-toggle');
   if(toggle){toggle.click();toggle.focus();return true;}
  }
  if(expanded&&!category&&!search.value.trim()){changeView('simple');more.focus({preventScroll:true});return true;}
  if(!category&&!search.value&&doc.activeElement!==search)return false;
  const el=categoryButtons.get(category)||(flatView()?mode.querySelector('[aria-pressed=true]'):categoryButtons.get('all'));
  close();container.scrollTop=0;el.focus({preventScroll:true});return true;
 }
 search.addEventListener('focus',()=>{if(isCurrent(current))collect(current);});
 search.addEventListener('input',()=>{preview.clear();category='';drawList();});
 search.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.isComposing){
   e.preventDefault();
   if(!search.value.trim()&&!flatView())toggle('all');
   list.querySelector('button:enabled')?.focus();
  }
 });
 function appropriate(item){
  if(source?.op==='fillet'&&item.id==='thread-selected-surface')return false;
  return item.op!=='chamfer'||!!editor(item);
 }
 function collect(c){
  panel.dataset.selectionScope=selectionScope(c)||c.kind;
  const buttons=container.querySelectorAll(':scope > button, #selection-commands button, #selected-point-actions button, #select-interior-edges, #select-exterior-vertical-edges, #adjust-interior-edges, #toggle-face-photo, #remove-face-photo');
  actions=solidCommands({...c,holes,bodyName,buttons,lookup}).filter(appropriate);
  if(c.plane&&c.face?.bodyId&&c.ids.length===1){
   const placement=c.bed??=printBedPlacement(c.meshes.get(c.ids[0])?.geometry,c.face)||false;
   if(placement&&(Math.abs(placement.z)>1e-5||placement.rotation.some(r=>Math.abs(r)>1e-5)))
    actions.push({id:'selection-print-bed',group:'print',label:'この面を印刷底面に',keywords:'下向き 接地 XY Z0 印刷配置 プレート 底'});
  }
 }
 function showTargets(ctx){
  targets.replaceChildren();
  const options=selectionSwitch.options(ctx);
  if(options){
   const active=targetKind(ctx.kind);
   for(const [kind,c] of options.choices){
    const b=button(({body:'ボディ',face:'面',edge:'辺',point:'点'})[kind],()=>{
     if(isCurrent(ctx)&&kind!==active)options.change(c).catch(e=>{hint.textContent=describeError(e);});
    });
    b.dataset.pick=kind;b.title=c.label;b.setAttribute('aria-pressed',String(active===kind));
    b.onpointerenter=b.onfocus=()=>{if(isCurrent(ctx))options.highlight(c);};
    b.onpointerleave=b.onblur=()=>options.highlight(null);
    targets.append(b);
   }
  }
  keep.checked=continuation.enabled;
 }
 function dimensionStrip(item,form,mouth){
  if(!form||!item)return;
  const add=(key,label)=>{
   const spec=form.fields.find(f=>f.key===key);
   if(!spec){size.append(label);return;}
   const el=button(label,()=>{
    if(home.hidden){
     const field=root.querySelector('[data-key="'+key+'"]:enabled');
     if(field){field.focus();if(field.type==='number')field.select();}
     return;
    }
    openEditor(item,el,{field:key});
   });
   el.dataset.dimension=key;el.title=spec.label+'を変更';
   el.setAttribute('aria-label',spec.label+'を変更　'+label);size.append(el);
  };
  const val=(key,label)=>add(key,label+mm(form.initial[key])+' mm');
  if(form.kind==='hole'&&mouth?.id===form.id){
   size.textContent=mouth.holeSlot?'長穴　':'穴　';
   add('diameter',(mouth.holeSlot?'幅 ':'Ø')+mm(mouth.diameter)+' mm');size.append('　');
   if(form.initial.through||mouth.holeThrough||mouth.throughAll)add('through','貫通');
   else val('depth','深さ ');
   if(mouth.countersink||mouth.counterbore){
    size.append('　');add(mouth.counterbore?'counterboreDiameter':'countersinkDiameter',
     (mouth.counterbore?'座ぐり Ø':'皿径 Ø')+mm(mouth.counterboreDiameter||mouth.countersinkDiameter)+' mm');
    if(mouth.counterbore){size.append(' × ');val('counterboreDepth','');}
   }
  }else if(['fillet','chamfer','shell'].includes(form.kind)){
   const {key}=form.fields[0];size.textContent='';add(key,form.title);
  }else if(form.kind==='extrusion'){
   size.append('　');val('depth','押し出し ');
   if(form.initial.diameter){size.append('　');val('diameter','Ø');}
  }else if(form.kind==='thread'){
   size.append('　');
   if(form.initial.nominal){add('nominal','M'+form.initial.nominal);size.append('　');}
   if(form.initial.pipeSize)add('pipeSize','G '+form.initial.pipeSize);
   else val('pitch','ピッチ ');
   if(!form.initial.fullLength){size.append('　');val('length','長さ ');}
  }
 }
 function showQuick(c){
  cancelRelated?.();
  quick.replaceChildren();origin.replaceChildren();shortcuts.replaceChildren();
  showTargets(c);
  const threads=actions.filter(a=>a.thread);
  const target=holes.find(h=>aimed?.key===c.key&&aimed.id===h.id)||holeAtPoint(holes,c.ids[0],c.point,c.margin);
  focus=target||(holes.length===1&&c.kind==='body'&&!c.point?holes[0]:null);
  source=target?null:sourceAtPoint(c,actions);
  const edgeTool=source&&['fillet','chamfer'].includes(source.op)?editor(source):null;
  pickedFeature=!!(target||source?.thread||edgeTool);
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
   const more=button('ねじを変更　'+threads.length+'件 ›',()=>toggle('holes'));
   more.dataset.command='existing-holes';quick.append(more);
  }else{
   const thread=actions.find(a=>a.id==='thread-selected-surface');
   if(thread)quick.append(command(thread));
  }
  if(lead&&editor(lead))quick.append(dimensions(lead));
  if(source&&source!==lead){
   const base=source.editId===c.ids[0]&&c.history.find(f=>f.id===source.editId);
   const label=base?.kind==='extrusion'?'押し出しを編集':source.label.replace(/を変更$/,'');
   const el=command({...source,label,detail:''});
   el.dataset.source=dimensionId(source);
   origin.append(make('strong','','元の加工'),el);
   if(editor(source)&&source.op!=='chamfer')origin.append(dimensions(source));
  }
  const tools=featureButtons(lead||source,false,lead?.thread?focus?.feature:null);
  const bed=actions.find(a=>a.id==='selection-print-bed');
  if(bed&&!target)shortcuts.append(command(bed));
  const presetId=(lead||source)&&dimensionId(lead||source);
  selectedPreset=presetId?copySettings(c,c.history.find(f=>f.id===presetId)):null;
  if(tools)shortcuts.append(tools);
  const fit=!lead?.thread&&fitTarget(c,focus?.feature);
  if(fit){
   const b=button('はめ合い調整',()=>openEditor(null,b,{tool:fitTool(c,fit)}));
   b.dataset.feature='fit';b.title='緩く・きつくを選ぶと、直径を 0.05 / 0.1 / 0.2 mm ずつ調整できます。';
   (tools||shortcuts).append(b);
  }
  const mouth=focus?.mouths.find(m=>m.target===c.ids[0])||focus?.mouths[0];
  const editable=target?lead:source||lead;
  if(editable&&(target||source||lead?.thread))dimensionStrip(editable,editor(editable),mouth);
  if(c.ids.length===1){
   const owner=make('span','solid-owner',bodyName(c.ids[0]));
   owner.title='所属ボディ　'+owner.textContent;
   size.prepend(owner);size.hidden=false;
  }
  if(mouth&&inspectHole){
   const section=button('穴の中心断面',()=>{
    if(!isCurrent(c))return;
    try{preview.clear();inspectHole(mouth);}
    catch(error){hint.hidden=false;hint.textContent=describeError(error);}
   });
   section.dataset.feature='section';section.title='穴の中心を通る断面と底の厚みを確認します。';
   (tools||shortcuts).append(section);
  }
  if(c.plane||c.edges.length)edgeGroupButtons(c);
  if(!target&&c.edges.length===1&&!c.edges[0].circle)loopButtons(c);
  if(!target&&c.edges.length===1&&!c.edges[0].circle&&!c.edges[0].curve&&!c.edges[0].arc)
   queueRelated(c,'parallel','この部品の平行な辺を選択');
  else if(!target&&c.plane)queueRelated(c,'coplanar','同じ高さ・向きの面を選択');
 }
 function update(){
  const ctx=getContext();
  if(!ctx){
   dock.update(null);
   if(!panel.hidden){
    cancelRelated?.();
    panel.hidden=true;close();current=null;aimed=null;holes=[];actions=[];source=focus=null;editors.clear();
    quick.replaceChildren();origin.replaceChildren();shortcuts.replaceChildren();list.replaceChildren();top.replaceChildren();targets.replaceChildren();
   }
   return;
  }
  if(same(current,ctx)){
   // Folding only hides the panel. Keep the draft and its on-canvas controls
   // usable until the user goes back, cancels, or changes the selection.
   if(!root.hidden)inline.update();
   dock.update(ctx);
   return;
  }
  if(aimed?.key!==ctx.key)aimed=null;
  resetView();current=ctx;source=null;editors.clear();
  holes=solidHoles(ctx.history,ctx.ids,unavailable).filter(h=>!h.reason);
  measureWork('選択メニューの表示',()=>{
   collect(ctx);showQuick(ctx);setHidden(panel,false);recommendations();drawList();dock.update(ctx);
  });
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
 function openFaceMirror(faceMirror){
  if(!current?.plane||!isCurrent(current)||!root.hidden)return;
  const trigger=[...home.querySelectorAll('[data-command="mirror-selected-face"]')].find(el=>el.getClientRects().length);
  openEditor(null,trigger,{faceMirror,field:'faceGap'});
 }
 return {update,close,escape,aim,aimRim,openFaceMirror};
}
