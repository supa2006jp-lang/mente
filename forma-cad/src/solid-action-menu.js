import {actionGroups,solidHoles,holeAtPoint,solidCommands,matchSolidCommands} from './solid-actions.js';
import {solidActionStyle} from './solid-action-style.js';

export function createSolidActionMenu({container,header,getContext,bodyName,unavailable,run}){
 const doc=container.ownerDocument;
 const style=doc.createElement('style');
 style.textContent=solidActionStyle;doc.head.append(style);
 const panel=doc.createElement('section');
 panel.id='solid-actions';panel.hidden=true;
 panel.setAttribute('aria-label','ソリッドの次の操作');
 panel.innerHTML=`
  <div class="solid-hole-link" hidden></div>
  <div class="solid-command-title"><strong>次の操作</strong><span></span>
   <input type="search" placeholder="操作を検索" aria-label="次の操作を検索" autocomplete="off">
  </div>
  <div class="solid-command-groups" role="group" aria-label="操作の分類"></div>
  <div class="solid-command-list" id="solid-command-list" role="group" aria-label="使える操作" hidden></div>`;
 header.after(panel);
 const quick=panel.querySelector('.solid-hole-link'),groups=panel.querySelector('.solid-command-groups');
 const counter=panel.querySelector('.solid-command-title span');
 const search=panel.querySelector('input'),list=panel.querySelector('.solid-command-list');
 let current=null,actions=[],holes=[],category='',aimed=null;
 const lookup=id=>doc.getElementById(id);
 function button(label){
  const el=doc.createElement('button');el.type='button';el.textContent=label;return el;
 }
 const categoryButtons=new Map();
 for(const [id,label] of actionGroups){
  const el=button(label);el.dataset.category=id;el.setAttribute('aria-controls',list.id);
  el.onclick=()=>toggle(id);
  groups.append(el);categoryButtons.set(id,el);
 }
 function same(a,b){
  return a&&b&&a.key===b.key&&a.history===b.history&&a.size===b.size&&a.count===b.count&&
   a.ids.length===b.ids.length&&a.ids.every((id,i)=>id===b.ids[i])&&
   a.available.every((id,i)=>id===b.available[i]);
 }
 function command(item,primary=false){
  const el=button(primary?(item.threaded?'ねじ穴を変更':'既存の穴を変更'):item.label);
  el.dataset.command=item.id;
  const detail=item.reason||(primary?item.short:item.detail);
  if(detail){
   const small=doc.createElement('small');small.textContent=detail;el.append(small);
   if(!primary)el.dataset.detail='';
  }else if(item.label.length>13)el.dataset.long='';
  if(item.holeId)el.dataset.holeId=item.holeId;
  if(item.reason)el.disabled=true;
  el.title=item.reason||item.button?.title||[item.label,item.detail].filter(Boolean).join('　');
  el.onclick=()=>{
   if(item.reason||!same(current,getContext())){update();return;}
   const ids=[...current.ids],editIds=new Set(holes.filter(h=>!h.reason).map(h=>h.id));
   close();
   run(item,ids,editIds);
  };
  return el;
 }
 function drawList(){
  const query=search.value.trim();
  const active=query?'search':category;
  const visible=query?matchSolidCommands(actions,query):
   category==='all'?actions:actions.filter(a=>a.group===category);
  list.replaceChildren();list.hidden=!active;
  groups.hidden=!!query;
  container.toggleAttribute('data-solid-submenu',!!active);
  counter.textContent=(active?visible.length:actions.length)+'件';
  for(const [key,el] of categoryButtons){
   el.hidden=key!=='all'&&!actions.some(a=>a.group===key);
   el.setAttribute('aria-expanded',String(active===key));
  }
  if(active){
   for(const [key,label] of actionGroups){
    const rows=visible.filter(a=>a.group===key);
    if(!rows.length)continue;
    if(query||category==='all'){
     const head=doc.createElement('strong');head.textContent=label;list.append(head);
    }
    for(const item of rows)list.append(command(item));
   }
   if(!visible.length){
    const hint=doc.createElement('span');hint.textContent='該当する操作がありません。検索語を短くしてみてください。';list.append(hint);
   }
  }
  container.scrollTop=0;
 }
 function toggle(id){
  if(!same(current,getContext())){update();return;}
  search.value='';
  category=category===id?'':id;
  collect(current);
  drawList();
 }
 function close(){
  category='';search.value='';list.replaceChildren();list.hidden=true;groups.hidden=false;
  container.removeAttribute('data-solid-submenu');
  for(const el of categoryButtons.values())el.setAttribute('aria-expanded','false');
  counter.textContent=actions.length+'件';
 }
 function escape(){
  if(panel.hidden||container.hidden||(!category&&!search.value&&doc.activeElement!==search))return false;
  const focus=categoryButtons.get(category)||categoryButtons.get('all');
  close();container.scrollTop=0;focus.focus({preventScroll:true});return true;
 }
 search.addEventListener('focus',()=>{if(same(current,getContext()))collect(current);});
 search.addEventListener('input',()=>{category='';drawList();});
 search.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.isComposing){
   e.preventDefault();
   if(!search.value.trim())toggle('all');
   const first=list.querySelector('button:enabled');
   first?.focus();
  }
 });
 function collect(c){
  const buttons=container.querySelectorAll(':scope > button, #selection-commands button, #selected-point-actions button, #select-interior-edges, #select-exterior-vertical-edges, #adjust-interior-edges, #toggle-face-photo, #remove-face-photo');
  actions=solidCommands({...c,holes,bodyName,buttons,lookup});
 }
 function showQuick(c){
  quick.replaceChildren();
  const threads=actions.filter(a=>a.thread);
  if(holes.length){
   const focus=holes.find(h=>aimed?.key===c.key&&aimed.id===h.id)||
    (holes.length===1?holes[0]:holeAtPoint(holes,c.ids[0],c.point,c.margin));
   if(focus){
    const item=actions.find(a=>a.holeId===focus.id);
    const tap=threads.find(a=>a.thread.surface.internal&&
     holeAtPoint([focus],a.thread.spec.target,a.thread.surface.point));
    if(tap){
     quick.append(command({...tap,label:'めねじを変更　'+(tap.thread.spec.designation||''),detail:''}));
     quick.append(command({...item,label:'下穴を変更',detail:''}));
    }else quick.append(command({...item,short:focus.label,threaded:focus.threaded},true));
   }
   if(holes.length>1){
    const more=button(focus?'一覧 '+holes.length+'件':'既存の穴を変更　'+holes.length+'件 ›');
    more.dataset.command='existing-holes';more.onclick=()=>toggle('holes');
    quick.append(more);
   }
  }else{
   if(threads.length===1)quick.append(command({...threads[0],detail:'',label:threads[0].label.replace(/^\d+．/,'')}));
   else if(threads.length>1){
    const more=button('ねじを変更　'+threads.length+'件 ›');more.onclick=()=>toggle('holes');quick.append(more);
   }else{
    const thread=actions.find(a=>a.id==='thread-selected-surface');
    if(thread)quick.append(command(thread));
   }
  }
  quick.hidden=!quick.childElementCount;
 }
 function update(){
  const ctx=getContext();
  if(!ctx){
   if(!panel.hidden){panel.hidden=true;close();current=null;aimed=null;holes=[];actions=[];quick.replaceChildren();list.replaceChildren();}
   return;
  }
  if(same(current,ctx))return;
  if(aimed?.key!==ctx.key)aimed=null;
  current=ctx;close();
  holes=solidHoles(ctx.history,ctx.ids,unavailable).filter(h=>!h.reason);
  collect(ctx);showQuick(ctx);panel.hidden=false;drawList();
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
  close();showQuick(ctx);container.scrollTop=0;
 }
 doc.addEventListener('pointerdown',event=>{
  if((category||search.value)&&!panel.contains(event.target)&&!header.contains(event.target))close();
 },true);
 return {update,close,escape,aim,aimRim};
}
