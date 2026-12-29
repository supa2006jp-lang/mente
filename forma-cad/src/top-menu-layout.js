import {topMenuStyle} from './top-menu-style.js';

const rowsKey='forma.top-menu.rows';

// Keep the original controls in the menus. Disabled state, keyboard shortcuts,
// favorites and commands installed by the workspace continue to use the same nodes.
function disclosure(parent,key,label,closeOnCommand=true){
 const button=document.createElement('button'),panel=document.createElement('div');
 button.type='button';button.className='top-menu-trigger';button.dataset.topMenu=key;button.textContent=label;
 panel.className='top-menu-popup';panel.id='top-menu-'+key;panel.setAttribute('popover','auto');
 panel.setAttribute('role','group');panel.setAttribute('aria-label',label);
 button.setAttribute('popovertarget',panel.id);button.setAttribute('aria-controls',panel.id);button.setAttribute('aria-expanded','false');
 parent.append(button,panel);
 function position(){
  const r=button.getBoundingClientRect(),space=6;
  const below=window.innerHeight-r.bottom-2*space,above=r.top-2*space,up=below<150&&above>below;
  panel.style.maxHeight=Math.max(1,up?above:below)+'px';
  panel.style.top=Math.round(up?r.top-panel.offsetHeight-space:r.bottom+space)+'px';
  panel.style.left=Math.max(space,Math.min(window.innerWidth-panel.offsetWidth-space,r.right-panel.offsetWidth))+'px';
 }
 panel.addEventListener('beforetoggle',e=>{button.setAttribute('aria-expanded',String(e.newState==='open'));});
 panel.addEventListener('toggle',()=>{if(panel.matches(':popover-open'))position();});
 if(closeOnCommand)panel.addEventListener('click',e=>{if(e.target.closest('button:not(:disabled)')&&panel.matches(':popover-open'))panel.hidePopover();});
 const reposition=()=>{if(panel.matches(':popover-open'))position();};
 window.addEventListener('resize',reposition);window.addEventListener('scroll',reposition,{passive:true});
 return {button,panel};
}

// Store this separately from toolbar contents so changing size never edits a user's favorites.
function installCommandSize(options){
 const {button,panel}=disclosure(options,'size','サイズ変更',false);
 button.title='コマンドボタンのサイズ変更';
 button.setAttribute('aria-label','サイズ変更');
 panel.innerHTML=`
  <div><label for="command-size">コマンドボタンの大きさ</label><output for="command-size"></output></div>
  <div class="command-size-controls">
   <button type="button" aria-label="ボタンを小さく" title="小さく">−</button>
   <input type="range" id="command-size" min="80" max="140" step="5" value="100">
   <button type="button" aria-label="ボタンを大きく" title="大きく">＋</button>
  </div>
  <div><small>お気に入りにも適用</small><button type="button">標準に戻す</button></div>`;
 const slider=panel.querySelector('input'),output=panel.querySelector('output');
 const [less,more,reset]=panel.querySelectorAll('button');
 const key='forma.top-menu.size';
 try{
  const saved=Number(localStorage.getItem(key));
  if(saved>=+slider.min&&saved<=+slider.max&&saved%Number(slider.step)===0)slider.value=saved;
 }catch{}
 function apply(){
  const size=slider.valueAsNumber;
  output.value=size+'%';slider.setAttribute('aria-valuetext',output.value);
  less.disabled=size===+slider.min;more.disabled=size===+slider.max;reset.disabled=size===100;
  document.body.style.setProperty('--command-scale',String(size/100));
  window.dispatchEvent(new Event('forma-toolbar-rows'));
 }
 function save(){try{localStorage.setItem(key,slider.value);}catch{}}
 window.addEventListener('forma-preferences-restored',({detail})=>{
  if(detail[key]){slider.value=String(detail[key]);apply();}
 });
 slider.addEventListener('input',apply);
 slider.addEventListener('change',save);
 less.onclick=()=>{slider.stepDown();apply();save();};
 more.onclick=()=>{slider.stepUp();apply();save();};
 reset.onclick=()=>{slider.value='100';apply();save();};
 apply();
}

function menuGroup(panel,name,controls){
 const group=document.createElement('section'),heading=document.createElement('strong');
 heading.textContent=name;group.append(heading,...controls.filter(Boolean));panel.append(group);return group;
}

function arrangeFiles(){
 const actions=document.querySelector('body > header .file-actions'),id=name=>document.getElementById(name);
 const menu=disclosure(actions,'files','ファイル操作');
 id('load').after(menu.button,menu.panel);
 menuGroup(menu.panel,'読み込み',['load-images','step-import','stl-import'].map(id));
 const saves=menuGroup(menu.panel,'保存・復旧',['save-compressed','failure-recovery-open'].map(id));
 const output=menuGroup(menu.panel,'部品・出力',['selection-library-open','enclosure-hinge-toggle','export-enclosure'].map(id));
 // Move extra file actions below the phone breakpoint without duplicating them.
 const optional=[[id('save'),saves],[id('export-color-3mf'),output]].filter(([b])=>b).map(([button,group])=>{
  const slot=document.createComment(button.id);button.before(slot);return {button,group,slot};
 });
 const narrow=matchMedia('(max-width: 680px)');
 function fit(){for(const {button,group,slot} of optional){if(narrow.matches)group.append(button);else slot.after(button);}}
 fit();narrow.addEventListener('change',fit);
}

function arrangeSupport(support){
 const modes=support.querySelector('[data-modes]'),label=modes.previousElementSibling,block=document.createElement('div');
 block.className='top-menu-selection';block.append(label,modes,support.querySelector('#workspace-target'),support.querySelector('[data-target]'));
 const pick=disclosure(support,'selection','選択'),tools=disclosure(support,'tools','補助ツール');
 const id=name=>document.getElementById(name);
 menuGroup(tools.panel,'設計・組立',['dimension-sets-open','model-notes-open','parts-report-open','shared-design-library-open','linked-copies-open','machining-recipes-open','motion-review-open','completion-criteria-open'].map(id));
 menuGroup(tools.panel,'表示・確認',[id('focus-workspace-open'),id('view-bookmarks-open'),id('batch-visibility-open'),id('surface-compare-open'),support.querySelector('[data-size]'),id('workspace-speed-open')]);
 const management=menuGroup(tools.panel,'印刷・ファイル',[support.querySelector('[data-profile]'),...['workspace-fit-open','variant-batch-open','workspace-parts-open','workspace-updates-open','export-repair-history-open'].map(id)]);
 // Additional support commands may be installed by the chat build or a feature.
 function groupNewCommands(){
  for(const b of support.querySelectorAll(':scope > button:not([data-search]):not([data-top-menu])'))management.append(b);
 }
 groupNewCommands();new MutationObserver(groupNewCommands).observe(support,{childList:true});
 function selectionLabel(){
  const active=modes.querySelector('[aria-pressed=true]')?.textContent||'自動',name='選択：'+active;
  if(pick.button.textContent!==name)pick.button.textContent=name;
  if(pick.button.dataset.shortLabel!==active)pick.button.dataset.shortLabel=active;
 }
 new MutationObserver(selectionLabel).observe(modes,{subtree:true,attributes:true,attributeFilter:['aria-pressed']});selectionLabel();
 const wide=matchMedia('(min-width: 1280px)');
 function fit(){
  if(wide.matches){if(pick.panel.matches(':popover-open'))pick.panel.hidePopover();pick.button.before(block);}
  else pick.panel.append(block);
  pick.button.hidden=wide.matches;
 }
 fit();wide.addEventListener('change',fit);
}

// The arrows sit beside the scrolling area, so they never cover a command.
function toolRail(bar,key,name){
 if(!bar)return;
 const rail=document.createElement('div'),pages=document.createElement('div');
 rail.className='top-menu-rail';rail.dataset.rail=key;pages.className='top-menu-pages';pages.hidden=true;
 bar.before(rail);rail.append(bar,pages);
 if(!bar.id)bar.id='top-menu-'+key+'-bar';
 let scroller=bar;
 const finish=key==='sketch'&&bar.querySelector('#finish-sketch-tool');
 if(finish){
  scroller=document.createElement('div');
  scroller.className='top-menu-sketch-scroll';
  scroller.id='top-menu-sketch-commands';
  scroller.append(...Array.from(bar.children).filter(child=>child!==finish));
  bar.replaceChildren(scroller,finish);
 }
 const arrows=[-1,1].map(sign=>{
  const b=document.createElement('button'),label=name+'を'+(sign<0?'左':'右')+'へ送る';
  b.type='button';b.dataset.page=sign<0?'previous':'next';b.title=label;b.setAttribute('aria-label',label);b.setAttribute('aria-controls',scroller.id);
  b.onclick=()=>scroller.scrollBy({left:sign*Math.max(72,scroller.clientWidth-48),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  pages.append(b);return b;
 });
 let frame=0;
 function sync(){
  frame=0;if(!rail.clientWidth)return;
  // Measure the room for commands with the paging controls removed.
  const available=finish?scroller.clientWidth+pages.offsetWidth:rail.clientWidth;
  const overflow=scroller.scrollWidth>available+1;
  if(pages.hidden===overflow)pages.hidden=!overflow;
  const left=scroller.scrollLeft,first=left<=1,last=left+scroller.clientWidth>=scroller.scrollWidth-1;
  if(arrows[0].disabled!==first)arrows[0].disabled=first;
  if(arrows[1].disabled!==last)arrows[1].disabled=last;
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(sync);}
 const size=new ResizeObserver(schedule);size.observe(rail);size.observe(scroller);
 new MutationObserver(schedule).observe(bar,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
 window.addEventListener('forma-toolbar-rows',schedule);
 scroller.addEventListener('scroll',schedule,{passive:true});document.fonts?.ready.then(schedule);schedule();
}

// The CAD Escape handler consumes both key events, including during a live sketch.
export function closeTopMenu(){
 const trigger=document.querySelector('.top-menu-trigger[aria-expanded=true]');
 if(!trigger)return false;
 const panel=document.getElementById(trigger.getAttribute('aria-controls'));
 if(!panel?.matches(':popover-open'))return false;
 panel.hidePopover();trigger.focus({preventScroll:true});return true;
}

export function installTopMenuLayout(){
 const tabs=document.querySelector('.workspace-tabs'),support=document.querySelector('#workspace-support'),tasks=document.querySelector('#workspace-tasks');
 const bar=tabs?.querySelector('.command-toolbar'),settings=document.getElementById('favorite-commands-open');
 if(!bar||!support||!settings||tabs.classList.contains('top-menu-layout')||typeof HTMLElement.prototype.showPopover!=='function')return;
 const style=document.createElement('style');style.textContent=topMenuStyle;document.head.append(style);
 tabs.classList.add('top-menu-layout');document.body.classList.add('has-top-menu');
 arrangeFiles();arrangeSupport(support);
 const history=bar.querySelector('.history-tools'),brand=document.querySelector('body > header .brand');
 if(history&&brand){
  // Keep the original history controls outside hidden/scrolled command ribbons.
  // The toolbar class preserves existing active-tool cancellation on clicks.
  history.classList.add('toolbar');history.setAttribute('role','toolbar');history.setAttribute('aria-label','操作の取り消し・やり直し');
  brand.after(history);
 }
 const mode=document.createElement('div'),options=document.createElement('div'),rows=document.createElement('select');
 mode.className='top-menu-mode';mode.append(tabs.querySelector('strong'),document.getElementById('workspace-mode'));
 options.className='top-menu-options';rows.setAttribute('aria-label','ツールバーの段数');rows.title='コマンドとお気に入りの表示段数';
 for(const n of ['1','2'])rows.add(new Option(n+'段表示',n));
 try{rows.value=localStorage.getItem(rowsKey)==='2'?'2':'1';}catch{rows.value='1';}
 function applyRows(){document.body.dataset.toolbarRows=rows.value;window.dispatchEvent(new Event('forma-toolbar-rows'));}
 window.addEventListener('forma-preferences-restored',({detail})=>{
  if(detail[rowsKey]){rows.value=String(detail[rowsKey]);applyRows();}
 });
 rows.onchange=()=>{try{localStorage.setItem(rowsKey,rows.value);}catch{}applyRows();};
 settings.title=settings.title||'ツール設定';options.append(settings,rows);installCommandSize(options);
 tabs.prepend(mode);if(tasks){
  tabs.append(tasks);
  const details=document.createElement('div');details.className='top-menu-task-actions';
  details.append(...tasks.querySelectorAll('[data-tools],[data-guide],[data-action-guide]'));tasks.append(details);
 }
 tabs.append(support,options,bar);
 bar.prepend(...[bar.querySelector('#advanced-tools'),bar.querySelector('#forma-chat-toggle'),bar.querySelector('#form-tool'),bar.querySelector('#organic-tool')].filter(Boolean));
 // Selection modes already sit above the ribbon. Keep their detailed controls accessible at its far end.
 bar.append(...[bar.querySelector('.selection-mode-label'),bar.querySelector('#selection-summary')].filter(Boolean));
 toolRail(bar,'solid','立体ツール');toolRail(document.getElementById('favorite-commands'),'favorites','お気に入り');
 toolRail(document.querySelector('nav.toolbar[aria-label="スケッチコマンド"]'),'sketch','スケッチツール');
 applyRows();
}
