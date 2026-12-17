import {manualGroups,manuals,searchManuals} from './manual-catalog.js';
import {manualFigure} from './manual-figures.js';

export const bookIcon='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false">'+
 '<path d="M12 6C9.6 4.4 5.3 4 2 5v14c3.3-1 7.6-.6 10 1 2.4-1.6 6.7-2 10-1V5c-3.3-1-7.6-.6-10 1Zm0 0v14M5 9c1.3-.2 2.7 0 4 .5M15 9.5c1.3-.5 2.7-.7 4-.5"/></svg>';
const categories=new Map(manualGroups.flatMap(([group,pages])=>Object.keys(pages).map(key=>[key,group])));

function element(tag,text,className){
 const el=document.createElement(tag);
 if(text)el.textContent=text;
 if(className)el.className=className;
 return el;
}
function action(label,run,cls){
 const b=element('button',label,cls);b.type='button';b.onclick=run;return b;
}

let reader;
// A modal can sit on top of an already open command dialog. The outer
// command and its inputs stay mounted for the whole visit, including Back.
function makeReader(){
 const dialog=element('dialog');
 // Ongoing previews and their retry controls belong to the underlying command.
 dialog.dataset.skipDraft='';
 dialog.id='forma-manual';dialog.setAttribute('aria-labelledby','manual-heading');
 dialog.innerHTML='<div class="manual-head"><span class="manual-brand">'+bookIcon+'操作マニュアル</span>'+
  '<button type="button" data-manual-back>← 戻る</button>'+
  '<button type="button" data-manual-index>目次・検索</button>'+
  '<button type="button" data-manual-close aria-label="マニュアルを閉じる" title="閉じる（Esc）">×</button></div>'+
  '<div class="manual-scroll" tabindex="0" role="region" aria-labelledby="manual-heading"></div>';
 const page=dialog.querySelector('.manual-scroll'),back=dialog.querySelector('[data-manual-back]');
 const contents=dialog.querySelector('[data-manual-index]'),close=dialog.querySelector('[data-manual-close]');
 let opener,location,history=[],outside=false;
 function exit(){
  dialog.close();
  if(opener?.isConnected)opener.focus({preventScroll:true});
  opener=null;history=[];location=null;
 }
 function go(key){
  if(location){
   location.top=page.scrollTop;
   location.focus=document.activeElement?.dataset.manualLink;
   history.push(location);
  }
  location={key,query:'',top:0};render();
 }
 function link(key){
  const btn=action(manuals[key].title,()=>go(key),'manual-link');
  btn.dataset.manualLink=key;
  return btn;
 }
 function article(key){
  const {summary,first,steps,example,fix,links}=manuals[key];
  const intro=element('div',null,'manual-intro');
  intro.append(element('p',summary));
  const figure=manualFigure(key);
  if(figure)intro.append(figure);
  const start=element('div',null,'manual-first');start.append(element('h3','はじめに'),element('p',first));
  const instructions=element('ol');
  steps.forEach(step=>instructions.append(element('li',step)));
  const sample=element('div',null,'manual-example');
  sample.append(element('h3','たとえば'),element('p',example));
  const help=element('div',null,'manual-tip');
  help.append(element('h3','うまくいかないとき'),element('p',fix));
  page.append(intro,start,element('h3','操作手順'),instructions,sample,help);
  if(links.length){
   const related=element('div',null,'manual-links');
   for(const next of links)related.append(link(next));
   page.append(element('h3','関連する操作'),related);
  }
  page.append(action('操作に戻る',exit,'manual-return'));
 }
 function directory(){
  const input=element('input');input.type='search';input.autocomplete='off';
  input.placeholder='例　角を丸く、ふた、ねじ、3MF';
  input.setAttribute('aria-label','マニュアルを検索');
  input.value=location.query;
  const filters=element('div',null,'manual-filters');
  const category=element('select');category.setAttribute('aria-label','マニュアルの分類');
  category.add(new Option('すべての分野',''));
  for(const [name] of manualGroups)category.add(new Option(name,name));
  category.value=location.category||'';
  filters.append(input,category);
  const count=element('p',null,'manual-count');count.setAttribute('role','status');
  const results=element('div',null,'manual-results');
  function section(name,keys){
   const list=element('div',null,'manual-list');
   for(const key of keys)list.append(link(key));
   if(name)results.append(element('h3',name));
   results.append(list);
  }
  function update(){
   const query=input.value;
   location.query=query;
   location.category=category.value;
   const keys=searchManuals(query).filter(key=>!category.value||categories.get(key)===category.value);
   results.replaceChildren();
   if(!query.trim()&&!category.value){
    count.textContent='全'+keys.length+'件　名前や、やりたいことで探せます。';
    for(const [name,pages] of manualGroups)section(name,Object.keys(pages));
   }else{
    count.textContent=keys.length?keys.length+'件のマニュアル':category.value?'この分野にはありません。「すべての分野」に戻して探せます。':'見つかりませんでした。短い言葉で試してください。';
    section('',keys);
   }
  }
  page.append(filters,count,results);
  input.oninput=category.onchange=()=>{update();page.scrollTop=0;};update();
 }
 function render(restore=false){
  const key=location.key;
  dialog.toggleAttribute('data-directory',!key);
  back.hidden=history.length===0;contents.hidden=!key;
  const heading=element('h2',key?manuals[key].title:'目次');heading.id='manual-heading';heading.tabIndex=-1;
  page.replaceChildren();
  if(key)page.append(element('div',categories.get(key),'manual-category'));
  page.append(heading);
  if(key)article(key);else directory();
  const target=restore&&location.focus;
  const control=target&&page.querySelector('[data-manual-link="'+target+'"]');
  page.scrollTop=location.top;
  if(dialog.open)(control||page.querySelector('input')||heading).focus({preventScroll:true});
 }
 back.onclick=()=>{if(history.length){location=history.pop();render(true);}};
 contents.onclick=()=>go(null);
 close.onclick=exit;
 dialog.oncancel=e=>{e.preventDefault();exit();};
 // Editors such as dimension formulas commit on an outside pointer press.
 // Keep the reader out of their document-level light-dismiss handlers.
 for(const type of ['pointerdown','focusin','scroll']){
  window.addEventListener(type,event=>{
   if(!dialog.open||!dialog.contains(event.target))return;
   if(type==='pointerdown')outside=event.target===dialog;
   event.stopPropagation();
  },true);
 }
 dialog.addEventListener('click',e=>{
  e.stopPropagation();
  if(outside&&e.target===dialog)exit();
  outside=false;
 });
 dialog.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
 document.body.append(dialog);
 return {dialog,exit,open(key,trigger){
  if(dialog.open)return;
  opener=trigger;go(key);dialog.showModal();
  (page.querySelector('input')||page.querySelector('h2')).focus({preventScroll:true});
  page.scrollTop=0;
 }};
}
export function openManual(key,trigger){
 reader??=makeReader();
 reader.open(key,trigger);
}

// Install before the global CAD shortcuts. Its Escape handler also uses
// keyup, after the reader has closed and the original command has focus.
export function installManualKeyboard(){
 let release=false;
 function guard(event){
  const escape=event.key==='Escape'||event.key==='Esc'||event.code==='Escape';
  if(escape&&release){
   if(event.type==='keyup'||!event.repeat)release=false;
   if(event.type==='keyup'||event.repeat){event.preventDefault();event.stopImmediatePropagation();return;}
  }
  if(!reader?.dialog.open){
   if(event.target?.closest?.('button[data-manual]')&&['Enter',' '].includes(event.key))event.stopImmediatePropagation();
   return;
  }
  event.stopImmediatePropagation();
  if(event.isComposing||event.keyCode===229)return;
  if(escape&&event.type==='keydown'){
   event.preventDefault();
   if(!event.repeat){release=true;reader.exit();}
  }
  if((event.ctrlKey||event.metaKey)&&['s','k'].includes(event.key.toLowerCase()))event.preventDefault();
 }
 window.addEventListener('keydown',guard,true);
 window.addEventListener('keyup',guard,true);
}
