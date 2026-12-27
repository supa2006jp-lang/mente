import {panelGuides,solidGuides,workshopGuides} from './command-guide-profiles.js';
import {commandGuideStyle} from './command-guide-style.js';
import {commandProgressStyle} from './command-progress-style.js';
import {commandAidStyle} from './command-aid-style.js';
import {dimensionFocus,installCommandAids} from './command-aids.js';

const storageKey='forma-cad-command-view-v1';
const readPreferences=()=>{
 try{return new Set(JSON.parse(localStorage.getItem(storageKey)||'[]'));}
 catch{return new Set();}
};

// Keep the original fields, their event listeners and the form's own
// conditional visibility intact. Only presentation changes with the view.
function markFields(root,profile,prefix){
 for(const node of root.querySelectorAll('[data-command-extra],[data-guide-section]')){
  delete node.dataset.commandExtra;
  delete node.dataset.guideSection;
 }
 for(const field of profile.fields.split(' ').filter(Boolean)){
  const control=root.querySelector(prefix==='@'?'[data-key="'+field+'"]':'#'+prefix+field);
  const label=control?.closest('label');
  if(label)label.dataset.commandExtra='';
 }
 if(profile.extra)for(const el of root.querySelectorAll(profile.extra))el.dataset.commandExtra='';
 for(const [selector,section]of Object.entries(profile.sections)){
  const el=root.querySelector(selector);
  if(el)el.dataset.guideSection=section;
 }
}

function placeGuide(root,bar){
 const special={
  'drawing-dialog':'#drawing-settings','move-panel':'.move-panel-scroll','forma-sculpt':'.sculpt-settings',
  'thread-mate-dialog':'#thread-mate-form','text-sketch-dialog':'form','qr-code-dialog':'form',
 };
 if(special[root.id])return root.querySelector(special[root.id])?.prepend(bar);
 if(root.id==='hole-panel')return root.querySelector('strong').after(bar);
 if(root.id==='tools-dialog')return root.querySelector('#cad-help').before(bar);
 const header=root.querySelector('.dialog-heading,.panel-drag-handle,:scope>h2,:scope>form>h2,:scope>form>div:has(>strong:first-child)');
 if(header)header.after(bar);
 else root.prepend(bar);
}

function guideBar(){
 const bar=document.createElement('div');
 bar.className='command-guide';
 bar.innerHTML='<div class="guide-switch" role="group" aria-label="設定の表示">'+
  '<button type="button" data-guide-view="basic">初級</button>'+
  '<button type="button" data-guide-view="detail" aria-label="詳細">詳細<span class="guide-topics"></span></button></div>'+
  '<div class="guide-tip"></div><div class="guide-retained" role="status"></div>';
 return bar;
}

export function installCommandGuides(view){
 if(document.getElementById('forma-command-guide-style'))return;
 const style=document.createElement('style');
 style.id='forma-command-guide-style';style.textContent=commandGuideStyle+commandAidStyle+commandProgressStyle;document.head.append(style);
 const preferences=readPreferences(),attached=new WeakSet();
 const linkedViews=[],focus=dimensionFocus(view);
 const linked=new Set(['extrude-distance','editor']);

 function attach(root){
  if(!root||attached.has(root))return;
  attached.add(root);
  const {id}=root,tools=id==='tools-dialog',workshop=id==='part-workshop-dialog';
  const prefix=tools?'cad-':workshop?'@':linked.has(id)?'':id.replace(/-(dialog|panel)$/,'')+'-';
  const bar=guideBar(),basic=bar.querySelector('[data-guide-view=basic]'),detail=bar.querySelector('[data-guide-view=detail]');
  const note=bar.querySelector('.guide-retained');
  let key='',changed=false;
  function setView(view){
   root.dataset.commandView=view;
   basic.setAttribute('aria-pressed',String(view==='basic'));
   detail.setAttribute('aria-pressed',String(view==='detail'));
   const edited=changed||root.querySelector('[data-command-extra] [data-aid-changed]');
   note.textContent=view==='basic'&&edited?'詳細で変更した設定も有効です。':'';
  }
  function choose(view){
   if(view==='detail')preferences.add(key);else preferences.delete(key);
   try{localStorage.setItem(storageKey,JSON.stringify([...preferences]));}catch{}
   setView(view);
   if(linked.has(id))for(const item of linkedViews)if(item.root!==root)item.setView(view);
   if(!bar.getClientRects().length)return;
   const rect=bar.getBoundingClientRect();
   if(rect.top<0||rect.bottom>innerHeight)bar.scrollIntoView({block:'nearest'});
  }
  if(linked.has(id))linkedViews.push({root,setView});
  basic.onclick=()=>choose('basic');
  detail.onclick=()=>choose('detail');

  const aids=installCommandAids(root,bar,prefix,focus,setView,view);
  function refresh(){
   if(root.tagName==='DIALOG'&&!root.open||root.hidden){aids.close();return;}
   const command=tools?document.getElementById('cad-command').value:workshop?root.dataset.workshop:id;
   const profile=tools?solidGuides[command]:workshop?workshopGuides[command]:panelGuides[id];
   if(!profile){
    aids.close();bar.remove();delete root.dataset.commandView;return;
   }
   const next=linked.has(id)?'extrude-distance':command;
   if(next!==key){key=next;changed=false;}
   if(!bar.isConnected)placeGuide(root,bar);
   bar.querySelector('.guide-topics').textContent=profile.topics;
   bar.querySelector('.guide-tip').textContent=profile.tip;
   const rgb=getComputedStyle(root).backgroundColor.match(/[\d.]+/g)?.map(Number);
   const dark=rgb&&rgb[3]!==0?rgb[0]+rgb[1]+rgb[2]<380:id==='editor';
   root.toggleAttribute('data-guide-dark',dark);
   markFields(root,profile,prefix);
   aids.open(command);
   setView(preferences.has(key)?'detail':'basic');
  }
  root.addEventListener('input',event=>{
   if(!event.target.matches('input[type=number]')&&event.target.closest('[data-command-extra]'))changed=true;
  },true);
  root.addEventListener('invalid',event=>{
   const field=event.target;
   if(!field.closest('[data-command-extra],[data-aid-folded]'))return;
   aids.unfold(field);
   // Reaching an invalid field is temporary. It must not change the saved preference.
   if(!root.querySelector(':invalid:focus'))field.scrollIntoView({block:'center'});
  },true);
  const observer=new MutationObserver(records=>{
   if(records.some(r=>r.attributeName==='open'||r.attributeName==='hidden')){changed=false;aids.close();}
   refresh();
  });
  observer.observe(root,{attributes:true,attributeFilter:['open','hidden','data-workshop']});
  // The command chooser reuses one dialog. It can render a new command
  // from a keyboard shortcut or history without a select change event.
  if(tools){
   observer.observe(document.getElementById('cad-fields'),{childList:true});
   document.getElementById('cad-command').addEventListener('change',()=>queueMicrotask(refresh));
  }
  if(workshop)observer.observe(root.querySelector('[data-role=fields]'),{childList:true});
  if(id==='editor'){
   // The side editor remains mounted between model, sketch and extrusion.
   const stage=()=>['model-stage','sketch-stage','region-extrusion'].filter(c=>root.classList.contains(c)).join(' ');
   let last=stage();
   new MutationObserver(()=>{
    const now=stage();
    if(now===last)return;
    last=now;changed=false;aids.close();refresh();
   }).observe(root,{attributes:true,attributeFilter:['class']});
  }
  refresh();
 }
 const guidedPanels=new Set(['tools-dialog','part-workshop-dialog',...Object.keys(panelGuides)]);
 for(const id of guidedPanels)attach(document.getElementById(id));
 // These panels already own a guided workflow. Share the number inspector
 // without replacing their step navigation, goals or category controls.
 const localPanels=new Set(['print-support-dialog','rib-auto-layout-dialog','reinforcement-rib-dialog']);
 function attachLocal(root){
  if(!root||attached.has(root))return;
  attached.add(root);
  const id=root.id;
  root.dataset.aidLocal='';
  const aids=installCommandAids(root,null,'',focus);
  const toggle=()=>root.open?aids.open(id):aids.close();
  new MutationObserver(toggle).observe(root,{attributes:true,attributeFilter:['open']});
  toggle();
 }
 for(const id of localPanels)attachLocal(document.getElementById(id));
 // Some editors are built on first use, after the initial toolbar is ready.
 new MutationObserver(records=>{
  for(const r of records)for(const node of r.addedNodes){
   if(localPanels.has(node.id))attachLocal(node);
   else if(node.id==='forma-sculpt'||guidedPanels.has(node.id))attach(node);
  }
 }).observe(document.body,{childList:true});
}
