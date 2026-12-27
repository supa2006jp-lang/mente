import {commandIcon} from './solid-command-icon.js';
import {menuSections,movableCommand,updateLayout} from './solid-menu-layout.js';

// A separate draft keeps drag/drop, keyboard and touch editing away from the
// live buttons. Only 完了 commits the arrangement for this selection type.
export function organizeMenu({make,button,items,ctx,prefs,initial,finish}){
 const root=make('section','solid-organize');
 root.setAttribute('aria-label','一覧の並び替え');
 const titles={main:'一覧',other:'その他'};
 let settings=initial,sections,selected='',dragging='',indicator=null;
 const head=make('div','solid-organize-head');
 const done=button('完了',()=>finish(settings)),cancel=button('キャンセル',()=>finish(undefined));
 const reset=button('標準に戻す',()=>{settings=null;refresh();});
 reset.title='この選択の並び順と移動先を初期化します。固定と使用履歴は残ります。';
 head.append(reset,cancel,done);
 const message=make('div','solid-organize-tip','ドラッグで並べ替え・移動できます。タップで選んで下のボタンでも移動できます。');
 const grid=make('div','solid-organize-grid');
 const controls=make('div','solid-organize-controls');
 const status=make('span');status.setAttribute('role','status');
 const earlier=button('前へ',()=>step(-1)),later=button('次へ',()=>step(1));
 const send=button('',()=>{
  const {other}=position();move(selected,other,sections[other].length);
 });
 controls.append(status,earlier,later,send);
 root.append(head,message,grid,controls);
 function position(){
  const side=sections.main.some(a=>a.id===selected)?'main':'other';
  return {side,other:side==='main'?'other':'main',index:sections[side].findIndex(a=>a.id===selected)};
 }
 function select(id){
  selected=id;
  for(const b of grid.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.arrange===id));
  const {side,other,index}=position();
  const item=sections[side][index];
  status.textContent=item?item.label+'　'+(index+1)+' / '+sections[side].length:'操作を選択';
  earlier.disabled=index<=0;later.disabled=index<0||index===sections[side].length-1;
  send.disabled=!item;send.textContent=titles[other]+'へ';
 }
 function step(delta){
  const {side,index}=position();
  move(selected,side,index+delta);
 }
 function move(id,side,index){
  settings=updateLayout(settings,sections,id,side,index);
  selected=id;
  refresh();
  const b=grid.querySelector('[aria-pressed=true]');
  b?.focus({preventScroll:true});b?.scrollIntoView({block:'nearest'});
 }
 function clear(){
  if(indicator)delete indicator.dataset.drop;
  indicator=null;
 }
 function target(e,side,box){
  const b=e.target.closest('[data-arrange]');
  const siblings=sections[side].filter(a=>a.id!==dragging);
  if(!b)return {el:box,mark:'end',index:siblings.length};
  const id=b.dataset.arrange,rect=b.getBoundingClientRect();
  if(id===dragging)return null;
  const after=e.clientX>rect.left+rect.width/2;
  return {el:b,mark:after?'after':'before',index:siblings.findIndex(a=>a.id===id)+Number(after)};
 }
 function refresh(){
  sections=menuSections(items.filter(movableCommand),ctx,prefs,settings);
  grid.replaceChildren();
  for(const side of ['main','other']){
   const box=make('div','solid-arrange-group');
   box.dataset.zone=side;
   box.append(make('strong','',titles[side]+'（'+sections[side].length+'件）'));
   for(const item of sections[side]){
    const b=button(item.label,()=>select(item.id));
    b.dataset.arrange=item.id;b.draggable=true;
    b.title=item.label+'　ドラッグで移動';
    commandIcon(b,item);
    b.ondragstart=e=>{
     e.stopPropagation();dragging=item.id;select(item.id);
     e.dataTransfer.setData('text/plain',item.label);e.dataTransfer.effectAllowed='move';
    };
    b.ondragend=()=>{dragging='';clear();};
    box.append(b);
   }
   if(!sections[side].length)box.append(make('span','','ここにドロップ'));
   box.ondragover=e=>{
    if(!dragging)return;
    e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='move';
    const pos=target(e,side,box);
    clear();if(pos){indicator=pos.el;indicator.dataset.drop=pos.mark;}
   };
   box.ondragleave=e=>{if(!box.contains(e.relatedTarget))clear();};
   box.ondrop=e=>{
    if(!dragging)return;
    e.preventDefault();e.stopPropagation();
    const pos=target(e,side,box),id=dragging;
    dragging='';clear();
    if(pos)move(id,side,pos.index);
   };
   grid.append(box);
  }
  select(selected);
 }
 refresh();
 return root;
}
