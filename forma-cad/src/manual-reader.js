import {manualGroups,manuals,searchManuals} from './manual-catalog.js';
import {lessonGroup} from './manual-lessons.js';
import {currentHint} from './manual-context.js';
import {createCoach} from './manual-coach.js';
import {stepTargets} from './manual-places.js';
import {manualVisual} from './manual-visual.js';
import {markTerms,closeTerm} from './manual-terms.js';

import {bookIcon} from './manual-launcher.js';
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

let reader,coach;
// A modal can sit on top of an already open command dialog. The outer
// command and its inputs stay mounted for the whole visit, including Back.
function makeReader(){
 const dialog=element('dialog');
 // Ongoing previews and their retry controls belong to the underlying command.
 dialog.dataset.skipDraft='';
 dialog.id='forma-manual';dialog.setAttribute('aria-labelledby','manual-heading');
 dialog.innerHTML='<div class="manual-head"><span class="manual-brand">'+bookIcon+'操作マニュアル</span>'+
  '<button type="button" data-manual-back>← 戻る</button>'+
  '<button type="button" data-manual-pin title="小窓にして手順を見ながら作業します"><svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="1.5" y="3" width="17" height="14" rx="2"/><path d="M2 7h16M11 7v10"/></svg>見ながら作業</button>'+
  '<button type="button" data-manual-index>目次・検索</button>'+
  '<button type="button" data-manual-close aria-label="マニュアルを閉じる" title="閉じる（Esc）">×</button></div>'+
  '<div class="manual-scroll" tabindex="0" role="region" aria-labelledby="manual-heading"></div>';
 const page=dialog.querySelector('.manual-scroll'),back=dialog.querySelector('[data-manual-back]');
 const contents=dialog.querySelector('[data-manual-index]'),close=dialog.querySelector('[data-manual-close]');
 let opener,location,history=[],outside=false;
 const pin=dialog.querySelector('[data-manual-pin]');
 function exit(){
  dialog.close();
  if(opener?.isConnected)opener.focus({preventScroll:true});
  opener=null;history=[];location=null;coach?.resume();
 }
 function follow(index,locate=false){
  const key=location.key;
  coach??=createCoach((topic,step)=>reader.open(topic,opener,step));
  coach.pause();
  dialog.close();
  history=[];location=null;
  coach.start(key,index,locate);
 }
 pin.onclick=()=>follow(location.step);
 function go(key,category='',step=0){
  if(location){
   location.top=page.scrollTop;
   location.focus=document.activeElement?.dataset.manualLink;
   history.push(location);
  }
  location={key,category,step,query:'',top:0};render();
 }
 function link(key){
  const btn=action(manuals[key].title,()=>go(key),'manual-link');
  btn.dataset.manualLink=key;
  return btn;
 }
 function lessonsLink(){
  const b=action('目的別チュートリアル',()=>go(null,lessonGroup),'manual-lessons');
  b.title='小物入れ、名札、ねじ、ヒンジ付きケースなどを順番に作ります';
  return b;
 }
 function article(key){
  const {summary,first,steps,example,fix,links,notice,noticeTitle,topics,choices,techniques}=manuals[key];
  const intro=element('div',null,'manual-intro');
  intro.append(element('p',summary));
  let note;
  if(notice){
   note=element('div',null,'manual-notice');
   note.append(element('strong',noticeTitle||'操作のポイント'),element('p',notice));
   if(!techniques)intro.append(note);
  }
  const figure=manualVisual(key);
  if(figure)intro.append(figure);
  const hint=currentHint(topics?.[location.step]||key);
  if(hint){
   const status=element('div',null,'manual-current');
   status.append(element('strong',hint.summary),element('p',hint.next));
   intro.append(status);
  }
  const start=element('div',null,'manual-first');start.append(element('h3','はじめに'),element('p',first));
  const instructions=element('ol');
  steps.forEach((step,index)=>{
   const li=element('li'),body=element('div');
   body.append(element('p',step));
   if(topics)body.append(link(topics[index]));
   li.append(body);
   if(stepTargets[key][index]!=='outside'){
    const where=action('場所を表示',()=>follow(index,true),'manual-where');
    where.setAttribute('aria-label','手順'+(index+1)+'の場所を表示');
    where.title='小窓にして、使うボタンや入力欄を囲みます';
    li.append(where);
   }
   if(index===location.step&&coach?.lesson?.key===key)li.setAttribute('aria-current','step');
   instructions.append(li);
  });
  const sample=element('div',null,'manual-example');
  sample.append(element('h3','たとえば'),element('p',example));
  const help=element('div',null,'manual-tip');
  help.append(element('h3','うまくいかないとき'),element('p',fix));
  if(key==='start')page.append(lessonsLink());
  if(topics)page.append(element('p','「見ながら作業」で手順を小窓にできます。下の各手順から使う機能の説明も読めます。','manual-howto'));
  page.append(intro,start,element('h3','操作手順'),instructions);
  if(choices){
   page.append(element('h3','目的に合う作り方を選ぶ'));
   for(const [title,body] of choices){
    const row=element('p');
    row.append(element('strong',title),document.createTextNode('　'+body));
    page.append(row);
   }
  }
  page.append(sample,help);
  if(techniques){
   const details=element('details',null,'manual-techniques');
   details.append(element('summary','もっと詳しく　輪郭・写真・ポーズ・組み立て'));
   for(const t of techniques)details.append(element('p',t));
   page.append(details);
   if(note)page.append(note);
  }
  markTerms(page);
  if(page.querySelector('.manual-term')){
   page.querySelector('.manual-category').append(element('span','点線の用語を押すと図で解説','manual-terms-hint'));
  }
  if(links.length){
   const related=element('div',null,'manual-links');
   for(const next of links)related.append(link(next));
   page.append(element('h3','関連する操作'),related);
  }
  if(key!=='start')page.append(lessonsLink());
  page.append(action(coach?.lesson?'小窓に戻る':'操作に戻る',exit,'manual-return'));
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
   tutorials.hidden=!!category.value||!!query;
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
  const tutorials=lessonsLink();tutorials.onclick=()=>{input.value='';category.value=lessonGroup;update();page.scrollTop=0;};
  page.append(tutorials,filters,count,results);
  input.oninput=category.onchange=()=>{update();page.scrollTop=0;};update();
 }
 function render(restore=false){
  const key=location.key;
  dialog.toggleAttribute('data-directory',!key);
  back.hidden=history.length===0;contents.hidden=!key;pin.hidden=!key;
  const heading=element('h2',key?manuals[key].title:'目次');heading.id='manual-heading';heading.tabIndex=-1;
  page.replaceChildren();
  if(key)page.append(element('div',categories.get(key),'manual-category'));
  page.append(heading);
  if(key)article(key);else directory();
  const target=restore&&location.focus;
  const control=target&&page.querySelector('[data-manual-link="'+target+'"]');
  page.scrollTop=location.top;
  if(dialog.open)(control||page.querySelector('input[type=search]')||heading).focus({preventScroll:true});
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
 return {dialog,exit,open(key,trigger,step=0){
  if(dialog.open)return;
  coach?.pause();opener=trigger;go(key,'',step);dialog.showModal();
  (page.querySelector('input[type=search]')||page.querySelector('h2')).focus({preventScroll:true});
  page.scrollTop=0;
  if(step)page.querySelector('li[aria-current=step]')?.scrollIntoView({block:'center'});
 }};
}
export function openManual(key,trigger){
 reader??=makeReader();
 reader.open(key,trigger);
}

// Install before the global CAD shortcuts. Its Escape handler also uses
// keyup, after the reader has closed and the original command has focus.
let release=false;
export function manualKeyboard(event){
  const escape=event.key==='Escape'||event.key==='Esc'||event.code==='Escape';
  if(escape&&release){
   if(event.type==='keyup'||!event.repeat)release=false;
   if(event.type==='keyup'||event.repeat){event.preventDefault();event.stopImmediatePropagation();return;}
  }
  if(!reader?.dialog.open){
   if(coach&&event.target===coach.host){
    event.stopImmediatePropagation();
    if(event.type==='keydown'&&!event.isComposing){
     if(escape){event.preventDefault();release=true;coach.end();}
     else if(coach.dragKey(event.key))event.preventDefault();
    }
    return;
   }
   if(event.target?.closest?.('button[data-manual]')&&['Enter',' '].includes(event.key))event.stopImmediatePropagation();
   return;
  }
  event.stopImmediatePropagation();
  if(event.isComposing||event.keyCode===229)return;
  if(escape&&event.type==='keydown'){
   event.preventDefault();
   if(!event.repeat){release=true;if(!closeTerm(reader.dialog))reader.exit();}
  }
  if((event.ctrlKey||event.metaKey)&&['s','k'].includes(event.key.toLowerCase()))event.preventDefault();
}
