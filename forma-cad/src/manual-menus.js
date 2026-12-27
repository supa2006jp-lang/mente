import {manualBindings,manualKey,manualTitles} from './manual-links.js';
import {bookIcon,openManual} from './manual-launcher.js';
import {configureManual,bindManualPanel} from './manual-context.js';
import {manualStyle} from './manual-style.js';

const modes={
 measurement:root=>root.querySelector('#face-mirror-gap')?'mirror':null,
 'tools-dialog':()=>document.getElementById('cad-command').value,
 'part-workshop-dialog':root=>root.dataset.workshop,
 'svg-wrap-dialog':()=>({image:'imageRelief',generated:'surfacePattern',svg:'svgWrap'})[document.getElementById('svg-wrap-source').value],
 'export-dialog':()=>document.getElementById('export-format').value||'export',
 'workspace-commands':root=>{
  const selected=root.querySelector('[aria-selected="true"][data-command]');
  const first=root.querySelector('[data-query]').value.trim()?root.querySelector('[data-command]'):null;
  return (selected||first)?.dataset.command||'search';
 },
};
const menuIds=new Set([...manualBindings.keys()].filter(id=>/-dialog$|-panel$/.test(id)));
for(const id of [
 'tools-dialog','part-workshop-dialog','editor','extrude-distance','forma-sculpt','workspace-commands',
 'workspace-capacity','workspace-speed','workspace-print-profile','workspace-parts','workspace-fit','workspace-updates',
 'reference-photo-crop','reference-photo-fit','drawing-pdf-preview','favorite-command-menu',
 'dimension-expression-editor','extrusion-outline-review','history-reference-repair','project-load-preview',
 'project-library','export-repair-review','export-repair-history','rib-support-entry','rib-layout-history-repair',
 'extrusion-join-confirm','partial-fillet-confirm','shared-design-library','sketch-banner','measurement','geometry-history-trace','assembly-audit',
])menuIds.add(id);

function manualButton(resolve,caption){
 const button=document.createElement('button');
 button.type='button';button.innerHTML=bookIcon;
 button.setAttribute('aria-haspopup','dialog');
 const label=document.createElement('span');
 if(caption)button.append(label);
 function sync(){
  const key=resolve();
  if(button.dataset.manual===key)return key;
  const title=manualTitles[key];
  button.dataset.manual=key;
  button.title=title+'のマニュアルを開く';
  button.setAttribute('aria-label',button.title);
  if(caption)label.textContent=caption(key,title);
  return key;
 }
 button.addEventListener('pointerdown',e=>e.stopPropagation());
 button.addEventListener('pointerenter',sync);
 button.addEventListener('focus',sync);
 button.addEventListener('click',e=>{
  e.preventDefault();e.stopPropagation();
  openManual(sync(),button);
 });
 return {button,sync};
}

function mount(root,button){
 const {id}=root;
 if(id==='editor'&&root.classList.contains('model-stage')){
  const unit=document.querySelector('#editor-title')?.parentElement?.querySelector('.unit');
  if(unit&&unit.parentElement!==button.parentElement)unit.before(button);
  return;
 }
 if(id==='sketch-banner'){
  if(button.parentElement!==root)root.querySelector('#sketch-drawing-help-toggle')?.before(button);
  return;
 }
 if(id==='measurement'){
  const reset=root.querySelector('#measurement-reset-position');
  if(reset&&reset.parentElement!==button.parentElement)reset.before(button);
  return;
 }
 if(id==='workspace-commands'){
  const header=root.querySelector('header');
  if(header&&button.parentElement!==header)header.querySelector('strong').after(button);
  return;
 }
 const label=(id==='offset-extrusion-dialog'||id==='dimension-expression-editor')&&root.querySelector('label');
 if(label){
  if(button.parentElement!==label.parentElement)label.after(button);
  return;
 }
 const bar=id!=='drawing-dialog'&&root.querySelector('.command-guide .guide-switch');
 const title=bar||root.querySelector('.panel-drag-handle,h2,h3,strong');
 if(title&&button.parentElement!==title)title.append(button);
}

export function installManualMenus({editorKey,isSketchMirror,selection}){
 if(document.getElementById('forma-manual-style'))return;
 configureManual(selection);
 const style=document.createElement('style');style.id='forma-manual-style';
 style.textContent=manualStyle;document.head.append(style);
 const seen=new WeakSet();
 function attach(root){
  if(!root||seen.has(root))return;
  const {id}=root;
  const transient=root.matches('dialog[data-opt-viewer]')?'ribCompare':root.matches('dialog[data-movement-view]')?'ribMove':null;
  if(!transient&&!menuIds.has(id))return;
  seen.add(root);
  const editor=id==='editor'||id==='sketch-banner';
  function resolve(){
   if(editor)return editorKey();
   if(id==='extrude-distance'&&editorKey()==='thin')return 'thin';
   const source=modes[id]?.(root);
   if(source==='mirror'&&isSketchMirror())return 'sketchMirror';
   return transient||manualKey(source)||manualKey(id)||'commands';
  }
  const caption=id==='editor'?key=>key==='start'?'使い方':'':id==='workspace-commands'?(key,title)=>key==='search'?'使い方':title:null;
  const {button,sync}=manualButton(resolve,caption);
  bindManualPanel(button,root);
  function refresh(){
   if(!root.isConnected||root.hidden||root.tagName==='DIALOG'&&!root.open)return;
   mount(root,button);
   sync();
  }
  // Watch only each menu's visibility and the small controls which change
  // its meaning. Never rescan the canvas or the document for field edits.
  const observer=new MutationObserver(refresh);
  const attributeFilter=editor?['hidden','class']:id==='measurement'?['hidden','data-solid-submenu']:['open','hidden','data-workshop'];
  observer.observe(root,{attributes:true,attributeFilter,childList:true});
  if(id==='tools-dialog')observer.observe(document.getElementById('cad-fields'),{childList:true});
  if(id==='workspace-commands')observer.observe(root.querySelector('[data-results]'),{childList:true,subtree:true,attributeFilter:['aria-selected']});
  if(modes[id])root.addEventListener('change',refresh);
  if(id==='export-dialog')root.addEventListener('click',()=>queueMicrotask(refresh));
  if(editor){
   const toolbar=document.querySelector('.toolbar[aria-label="スケッチコマンド"]');
   if(toolbar)observer.observe(toolbar,{attributes:true,subtree:true,attributeFilter:['aria-pressed']});
  }
  const title=root.querySelector('.dialog-heading h2,h2,strong');
  if(title)observer.observe(title,{childList:true});
  refresh();
 }
 for(const id of menuIds)attach(document.getElementById(id));
 // Additional dialogs (e.g. sculpt, save, fillet editing) are built on demand.
 new MutationObserver(records=>{
  for(const record of records)for(const node of record.addedNodes){
   if(node.nodeType===1)attach(node);
  }
 }).observe(document.body,{childList:true});
}
