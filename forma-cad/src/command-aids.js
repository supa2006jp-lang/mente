import {requestOverlayFrame,cancelOverlayFrame} from './viewport-frames.js';
import {categoryFor,categories,purposes,geometryIssue,legalValue} from './command-aid-settings.js';
import {dimensionKind,dimensionUnit,illustration} from './command-aid-diagrams.js';
import {liveRidgeFit} from './snap-lid-ridge-ui.js';
import {commandProgress} from './command-progress.js';
import {highlightDimensions} from './command-aid-preview.js';

const numeric='input[type=number]';
const editable=el=>el&&!el.matches(':disabled,[readonly]')&&!el.closest('[inert]');
const make=(tag,cls,text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;};
function button(cls,text,action){
 const el=make('button',cls,text);el.type='button';
 el.onclick=e=>{e.preventDefault();e.stopPropagation();action();};
 return el;
}
function fieldKey(el,prefix){
 const id=el.id;
 if(el.hasAttribute('data-radius'))return 'radius';
 return el.dataset.key||el.dataset.id||el.dataset.role||(id.startsWith(prefix)?id.slice(prefix.length):id)||el.name||'';
}
function metadata(command,el,prefix){
 const key=fieldKey(el,prefix),wrapper=el.closest('label')||el.labels?.[0];
 const raw=el.getAttribute('aria-label')||wrapper?.textContent.trim().replace(/\s+/g,' ')||el.title||key||'数値';
 const kind=dimensionKind(command,key,raw);
 const name=raw.replace(/[（(](?:mm|°|%|％)[）)].*$/i,'').trim().slice(0,38);
 return {el,key,name,kind,unit:dimensionUnit(kind,raw)};
}
const same=(a,b)=>a===b||a!==''&&b!==''&&Number(a)===Number(b);
const display=(n,unit)=>n===''?'未指定':Number(n)+unit;

function findIssue(command,fields,values,fit){
 for(const info of fields){
  const {el,initial}=info;
  if(!editable(el)||!el.willValidate||el.validity.valid)continue;
  const v=el.validity;
  const why=v.rangeUnderflow?'最小値を下回っています':v.rangeOverflow?'最大値を超えています':
   v.stepMismatch?'入力の刻み幅に合わせてください':'数値を入力してください';
  const next=legalValue(Number.isFinite(el.valueAsNumber)?el.valueAsNumber:Number(initial||el.defaultValue||el.min||1),el);
  if(next!==null&&!same(String(next),el.value))return {info,next,why};
 }
 const issue=geometryIssue(command,values,fit);
 if(!issue)return;
 const info=fields.find(f=>f.key===issue.key);
 if(!editable(info?.el))return;
 const next=legalValue(issue.value,info.el,issue.dir);
 if(next===null||same(String(next),info.el.value)||issue.dir==='ceil'&&next<issue.value-1e-7)return;
 return {info,next,why:issue.why};
}

// A manual popover can live above a native modal dialog without escaping
// its focus boundary. It does not move the input as the user edits it.
export function dimensionFocus(view){
 const highlight=highlightDimensions(view);
 const card=make('aside','dimension-aid');
 card.setAttribute('aria-label','入力中の寸法');
 card.innerHTML='<div class="aid-heading"></div><div class="aid-reading"></div><div class="aid-figure"></div><div class="aid-caption"></div><div class="aid-result"></div><div class="aid-surface"></div><div class="aid-actions"></div>';
 const dismiss=button('aid-dismiss','×',()=>close());
 dismiss.setAttribute('aria-label','寸法の図解を閉じる');
 card.append(dismiss);
 if(card.showPopover)card.popover='manual';
 const at=cls=>card.querySelector('.aid-'+cls);
 let current,frame,actionsKey;
 function close(root){
  if(!current||root&&current.root!==root)return;
  cancelOverlayFrame(frame);
  highlight.clear();current=null;actionsKey=null;
  if(card.hidePopover&&card.matches(':popover-open'))card.hidePopover();
  card.remove();
 }
 function position(){
  const {root,info,command,values}=current,{el,key}=info;
  const b=el.getBoundingClientRect(),r=root.getBoundingClientRect();
  if(!el.isConnected||!b.width||!b.height||b.bottom<Math.max(0,r.top)||b.top>Math.min(innerHeight,r.bottom)){
   close();return;
  }
  const w=card.offsetWidth,h=card.offsetHeight;
  let x=r.left>w+16?r.left-w-9:r.right+w+16<innerWidth?r.right+9:
   b.left>w+16?b.left-w-9:b.right+w+16<innerWidth?b.right+9:b.left;
  let y=b.top+(b.height-h)/2;
  if(x<b.right&&x+w>b.left)y=b.top>h+15?b.top-h-8:b.bottom+8;
  const left=Math.max(7,Math.min(x,innerWidth-7-w)),top=Math.max(7,Math.min(y,innerHeight-7-h));
  if(card.offsetLeft!==Math.round(left))card.style.left=Math.round(left)+'px';
  if(card.offsetTop!==Math.round(top))card.style.top=Math.round(top)+'px';
  const area=highlight.update(command,key,values,root);
  if(card.dataset.area!==area){
   card.dataset.area=area;
   at('surface').textContent=area?'3D  •  '+area:'';
  }
  frame=requestOverlayFrame(position);
 }
 function show(context){
  const {info,root,issue,reset,fix}=context;
  const sameInput=current?.info.el===info.el;
  if(!sameInput){
   close();current=context;
   const image=illustration(info.kind);
   at('heading').textContent=info.name;
   card.dataset.kind=info.kind;
   at('figure').innerHTML=image?.svg||'';
   at('caption').textContent=image?.caption||'';
   const owner=root.matches('dialog:modal')?root:document.body;
   owner.append(card);
   if(card.showPopover)card.showPopover();
  }
  current=context;
  const value=info.el.value;
  at('reading').textContent=display(value,info.unit);
  at('result').textContent=context.reading||'';
  const signature=[value,info.initial,issue?.why,issue?.info.key,issue?.next].join('|');
  if(signature!==actionsKey){
   actionsKey=signature;
   const actions=at('actions');actions.replaceChildren();
   if(issue){
    const label=issue.info.el===info.el?display(issue.next,info.unit)+' に修正':issue.label;
    actions.append(make('div','aid-reason',issue.why),button('aid-correct',label,fix));
   }
   if(!same(value,info.initial)&&editable(info.el)){
    actions.append(button('aid-reset','↶  '+display(info.initial,info.unit)+' に戻す',()=>reset(info)));
   }
  }
  if(!sameInput)position();
 }
 card.addEventListener('pointerdown',e=>{if(e.target.closest('button'))e.preventDefault();});
 document.addEventListener('focusin',e=>{
  if(current&&current.info.el!==e.target&&!card.contains(e.target))close();
 },true);
 document.addEventListener('pointerdown',e=>{
  if(current&&current.info.el!==e.target&&!card.contains(e.target))close();
 },true);
 document.addEventListener('focusout',()=>queueMicrotask(()=>{
  if(current&&document.activeElement!==current.info.el&&!card.contains(document.activeElement))close();
 }),true);
 return {show,close,active:root=>current?.root===root?current.info.el:null};
}

export function installCommandAids(root,bar,prefix,focus,setView,view){
 const presets=make('div','aid-presets'),folds=make('div','aid-folds');
 const edits=make('details','aid-edits'),summary=make('summary',''),list=make('div','aid-list');
 edits.append(summary,list);edits.hidden=true;
 const warning=make('div','aid-warning');warning.setAttribute('role','status');
 bar?.append(presets,folds,edits,warning);
 const progress=bar&&commandProgress(root,bar,warning,view,schedule,unfold);
 let command='',start=new WeakMap(),fields=[],values={},issue,queued=false,collapsed=new Set();
 let recent='',problem='',groups=[],choices=[];
 function unfold(el){
  if(el.closest('[data-command-extra]')&&root.dataset.commandView==='basic')setView('detail');
  for(let n=el.parentElement;n&&n!==root;n=n.parentElement){
   if(n.tagName==='DETAILS')n.open=true;
   if(n.dataset.aidCategory)collapsed.delete(Number(n.dataset.aidCategory));
  }
  paintFolds();
 }
 function paintFolds(){
  for(const [n,category] of groups)n.toggleAttribute('data-aid-folded',collapsed.has(category));
  for(const b of folds.children)b.setAttribute('aria-expanded',String(!collapsed.has(Number(b.dataset.category))));
 }
 function classify(){
  // Keep fieldsets, descriptions and delegated event listeners together.
  // A folded category hides the original blocks in place, without moving
  // them across forms or changing the kernel's enabled/disabled conditions.
  for(const el of root.querySelectorAll('[data-aid-category]')){
   delete el.dataset.aidCategory;el.removeAttribute('data-aid-folded');
  }
  groups=[];
  const candidates=root.querySelectorAll('[data-command-extra],label:has(input[type=number],input[data-key=printPose],input[id$=printArrange],input[data-key=roundEdges],input[data-key=reinforce])');
  for(const node of candidates){
   if(node.closest('.command-guide')||node.parentElement.closest('[data-aid-category]'))continue;
   const field=node.querySelector('input,select'),name=[node.id,node.dataset.role,node.querySelector('legend,summary')?.textContent,
    field&&fieldKey(field,prefix),node.matches('label,button')?node.textContent:''].filter(Boolean).join(' ');
   const category=categoryFor(name);
   node.dataset.aidCategory=category;
   groups.push([node,category]);
  }
  folds.replaceChildren();
  for(const [i,name]of categories.entries()){
   if(!groups.some(([,cat])=>i===cat))continue;
   const b=button('aid-fold',name,()=>{
    if(collapsed.has(i))collapsed.delete(i);else collapsed.add(i);
    paintFolds();
   });
   b.title=name+'の設定をまとめて開閉';b.dataset.category=i;folds.append(b);
  }
  paintFolds();
 }
 function write(changes,locate){
  if(!changes.length||changes.some(([f])=>!f?.el.isConnected||!editable(f.el)))return;
  for(const [f,value]of changes)f.el.value=value;
  for(const [f]of changes){
   f.el.dispatchEvent(new Event('input',{bubbles:true}));
   f.el.dispatchEvent(new Event('change',{bubbles:true}));
  }
  sync();
  if(locate){
   const el=changes[0][0].el;
   unfold(el);
   const b=el.getBoundingClientRect(),r=root.getBoundingClientRect();
   if(b.top<Math.max(0,r.top)+20||b.bottom>Math.min(innerHeight,r.bottom)-66)el.scrollIntoView({block:'center',behavior:'instant'});
   el.focus({preventScroll:true});
   if(document.activeElement===el)show(el);
  }
 }
 const reset=info=>write([[info,info.initial]],true);
 const fix=()=>{if(issue)write([[issue.info,issue.next]],true);};
 function recommend(){
  choices=[];presets.replaceChildren();
  const fit=purposes[command];
  if(!fit)return;
  presets.setAttribute('role','group');presets.setAttribute('aria-label','目的別のおすすめ');
  for(const [name,settings]of fit){
   const changes=Object.entries(settings).map(([key,v])=>[fields.find(f=>f.key===key),v]);
   if(!changes.every(([f,v])=>f&&legalValue(v,f.el)===v))continue;
   const b=button('aid-choice',name,()=>write(changes,false));
   b.title=changes.map(([f,v])=>f.name+' '+display(v,f.unit)).join(' ／ ');
   b.setAttribute('aria-label',name);
   choices.push([b,changes]);presets.append(b);
  }
 }
 function sync(){
  if(!command)return;
  const updated=[],next=[],controls=new Map();
  const active=focus.active(root);
  const previousY=active?.getBoundingClientRect().top;
  values=Object.create(null);
  for(const el of root.querySelectorAll('input,select,textarea')){
   const key=fieldKey(el,prefix);
   if(key)controls.set(key,el);
   if(key)values[key]=el.type==='checkbox'?el.checked:el.type==='number'?el.valueAsNumber:el.value;
   if(!el.matches(numeric))continue;
   if(!start.has(el))start.set(el,{...metadata(command,el,prefix),initial:el.value});
   const info=start.get(el);
   next.push(info);
   const dirty=!same(el.value,info.initial);
   el.toggleAttribute('data-aid-changed',dirty);
   if(dirty&&editable(el))updated.push(info);
  }
  const replaced=fields.length!==next.length||next.some((item,i)=>fields[i]!==item);
  fields=next;
  if(!bar){
   issue=active?findIssue(command,fields.filter(f=>f.el===active),values):null;
   if(active)show(active);
   return;
  }
  if(replaced)recommend();
  for(const [b,changes] of choices){
   b.disabled=!changes.every(([f])=>editable(f.el));
   b.setAttribute('aria-pressed',String(!b.disabled&&changes.every(([f,v])=>f.el.valueAsNumber===v)));
  }
  const signature=updated.map(f=>f.key+':'+f.el.value).join(',');
  if(signature!==recent||replaced){
   recent=signature;
   edits.hidden=!updated.length;
   summary.textContent='変更した数値 '+updated.length+' 件　個別に戻す';
   list.replaceChildren(...updated.map(f=>button('aid-reset',f.name+'　'+display(f.el.value,f.unit)+' → '+display(f.initial,f.unit),()=>reset(f))));
  }
  const fit=command==='snap-lid-dialog'||command==='offsetHinge'&&values.cover?liveRidgeFit(root):undefined;
  issue=findIssue(command,fields,values,fit);
  if(issue)issue.label=issue.info.name+'を '+display(issue.next,issue.info.unit)+' に修正';
  const message=issue?issue.why+issue.label:'';
  if(message!==problem){
   warning.replaceChildren();problem=message;
   if(issue)warning.append(make('span','aid-reason',issue.why),button('aid-correct',issue.label,fix));
  }
  progress.update(command,values,issue,fields,controls,fit);
  if(active){
   // Messages appear above the fields. Keep the active input stationary.
   const delta=active.getBoundingClientRect().top-previousY;
   if(Math.abs(delta)>.5&&root.scrollHeight>root.clientHeight)root.scrollTop+=delta;
   show(active);
  }
 }
 function show(el){
  const info=start.get(el);
  if(!info||!command)return;
  if(!bar)issue=findIssue(command,[info],values);
  focus.show({root,info,command,issue,values,reset,fix,reading:progress?.reading(info.key)});
 }
 function schedule(){
  if(queued||!command)return;
  queued=true;queueMicrotask(()=>{queued=false;sync();});
 }
 function open(key){
  if(key!==command){close();command=key;}
  if(bar)classify();sync();
 }
 function close(){
  progress?.close();focus.close(root);command='';start=new WeakMap();fields=[];choices=[];collapsed.clear();
  recent=problem='';presets.replaceChildren();warning.replaceChildren();edits.hidden=true;
  for(const el of root.querySelectorAll('[data-aid-changed]'))el.removeAttribute('data-aid-changed');
 }
 root.addEventListener('focusout',schedule);
 root.addEventListener('focusin',e=>{
  if(!e.target.matches(numeric)||!command)return;
  sync();show(e.target);
 });
 root.addEventListener('click',e=>{
  if(e.target.matches(numeric)&&command)show(e.target);
  if(!bar?.contains(e.target))schedule();
 });
 for(const event of ['input','change','invalid'])root.addEventListener(event,schedule,true);
 // A command may change its dependent values after an asynchronous preview.
 const dependencies=new MutationObserver(records=>{
  if(records.some(r=>r.target.matches(numeric)||r.type==='childList'&&!r.target.closest('.command-guide,.dimension-aid,.command-guard')&&
    (r.target.matches('[role=status],[id$="-error"],[data-role=error]')||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches(numeric)||n.querySelector(numeric))))))schedule();
 });
 if(bar)dependencies.observe(root,{subtree:true,attributes:true,attributeFilter:['readonly','disabled'],childList:true});
 return {open,close,unfold};
}
