import {manualBindings,manuals} from './manual-catalog.js';
import {activeDialogs,panelFor,visible} from './manual-context.js';
import {stepTargets} from './manual-places.js';

const id=name=>document.getElementById(name);
const firstVisible=nodes=>[...nodes].find(visible);
const clean=value=>(value||'').replace(/\s+/g,' ').trim();
const special={
 search:'[data-search]',capacity:'[data-size]',printProfile:'[data-profile]',save:'save',choose:'[data-mode=body]',
 thread:'direct-thread',freeScrew:'direct-thread',drawingThreads:'drawing-tool',drawingHoles:'drawing-tool',drawingSize:'drawing-tool',
 drawingWindows:'drawing-tool',drawingDatum:'drawing-tool',drawingInspection:'drawing-tool',drawingLog:'drawing-tool',drawingOutput:'drawing-tool',
 drawingProduction:'drawing-tool',drawingCuts:'drawing-tool',drawingChanges:'drawing-tool',
 paint:'body-four-colors',hingeLock:'offsetHinge-tool',formula:'named-dimensions-open',
 pdf:'drawing-pdf-preview-open|drawing-tool',ribFoot:'reinforcement-rib-tool',ribCompare:'rib-auto-layout-tool',
 ribMove:'rib-auto-layout-tool',crop:'reference-image-crop|reference-image-tool',trace:'reference-image-trace|reference-image-tool',
 photoFit:'reference-image-fit-solid|reference-image-tool',sketchMove:'select-sketch-edge',
};
const sketchTools=new Set(['circle','rectangle','centerRect','point','line','polygon','channel','spline','selectSketch']);
const names={
 scene:'作図画面',preview:'プレビュー',here:'現在の設定',detail:'詳細',basic:'初級',
};
const selector=token=>token.startsWith('@')?'[data-key="'+token.slice(1)+'"]':
 token.startsWith('~')?'[data-id="'+token.slice(1)+'"]':token.startsWith(':')?'[data-action="'+token.slice(1)+'"]':token;
function findControl(token,root){
 if(token==='scene')return id('canvas-host')?.querySelector('canvas')||id('canvas-host');
 if(token==='here')return root;
 if(token==='submit')return root&&firstVisible(root.querySelectorAll('button[type=submit],button[data-action=apply],button[id$="-apply"]'));
 if(token==='preview')return root&&(firstVisible(root.querySelectorAll('canvas,svg:not(button svg),[data-preview],.preview'))||root);
 if(token==='detail'||token==='basic')return root?.querySelector('[data-guide-view='+token+']');
 if(token.startsWith('=')){
  if(!root)return;
  const match=token.slice(1);
  const nodes=[...root.querySelectorAll('label,button,summary,legend,a')].filter(n=>!n.closest('.command-guide,.command-guard'));
  const hits=nodes.filter(n=>clean(n.textContent).includes(match));
  const hit=hits.find(n=>clean(n.textContent)===match&&visible(n))||firstVisible(hits)||hits[0];
  return hit?.control||hit;
 }
 if(/^[\w-]+$/.test(token)&&!['input','select','textarea'].includes(token))return id(token);
 const scope=token.startsWith('[data-mode=')||['[data-search]','[data-profile]','[data-size]','.view-cube'].includes(token)?document:root;
 if(!scope)return;
 const candidates=scope.querySelectorAll(selector(token));
 return firstVisible(candidates)||candidates[0];
}
function actionFor(key){
 const options=(special[key]||'').split('|').filter(Boolean);
 for(const [name,binding] of manualBindings)if(binding===key)options.push(name);
 if(key.endsWith('3mf')||['printSet','repair'].includes(key))options.push('export');
 const candidates=options.map(name=>findControl(name)).filter(b=>b?.matches('button,[role=button]'));
 return firstVisible(candidates)||candidates[0];
}
function reveal(control){
 // Expand only navigation and disclosure UI. Never click a command, change
 // preferences or submit the current form on the user's behalf.
 const popup=control.closest('.top-menu-popup');
 if(popup&&!popup.matches(':popover-open')&&typeof popup.showPopover==='function'){
  const trigger=document.querySelector('[aria-controls="'+popup.id+'"]');
  if(visible(trigger))popup.showPopover();
 }
 const sections=[];
 for(let el=control.parentElement;el;el=el.parentElement)if(el.tagName==='DETAILS'&&!el.open)sections.unshift(el);
 for(const section of sections)section.open=true;
 if(visible(control))return {el:control};
 const panel=control.closest('[data-command-view]');
 if(panel?.dataset.commandView==='basic'&&control.closest('[data-command-extra]')){
  const detail=panel.querySelector('[data-guide-view=detail]');
  if(visible(detail))return {el:detail,message:'まず「詳細」に切り替え、もう一度「場所を表示」を押してください。'};
 }
 const section=control.closest('[data-aid-folded]');
 if(section&&panel){
  const expand=[...panel.querySelectorAll('.aid-fold')].find(b=>section.dataset.aidCategory&&b.textContent.includes(section.dataset.aidCategory));
  if(visible(expand))return {el:expand,message:'この設定を開いてから「場所を表示」を押してください。'};
 }
 const label=control.labels&&firstVisible(control.labels);
 if(label)return {el:label};
}
function nameOf(node){
 if(!node)return '';
 const label=node.labels?.[0]||node.closest('label');
 const name=label?[...label.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(''):null;
 return clean(node.getAttribute('aria-label')||name||node.placeholder||(node.matches('button,summary')?node.textContent:'')||node.title).slice(0,36);
}
function destination(el,token,message){
 const name=names[token]||nameOf(el);
 if(el.matches(':disabled,[aria-disabled=true]')){
  const reason=clean(el.title);
  message='今は'+(name?'「'+name+'」':'この項目')+'を使えません。'+(reason&&reason!==name&&reason.length<80?reason:'先に必要な選択やチェックを確認してください。');
 }
 return {el,message:message||(name?'「'+name+'」を囲みました。':'操作する場所を囲みました。')};
}
function locate(key,index){
 const topic=manuals[key].topics?.[index]||key;
 const modal=activeDialogs().filter(d=>d.matches(':modal')).at(-1);
 const root=panelFor(topic);
 const row=firstVisible(document.querySelectorAll('#workspace-commands [data-command][aria-selected="true"]'));
 const permitted=node=>node&&(!modal||modal.contains(node));
 if(row&&topic!=='search'&&id('workspace-commands')?.querySelector('[data-manual]')?.dataset.manual===topic)return destination(row,'');
 const tokens=stepTargets[key][index].split('|');
 if(tokens.includes('free-screw-nut-auto')&&root?.querySelector('#free-screw-nut-enabled:not(:checked)')){
  return destination(id('free-screw-nut-enabled'),'','先に「ねじとナットを一緒に作成」をオンにしてください。');
 }
 if(tokens.includes('outside'))return {message:'ここからは保存したファイルをスライサーで開いて確認します。'};
 // When a tool hasn't been opened yet point to the toolbar, not to a
 // similarly named field of a different tool sharing the same dialog.
 const entry=actionFor(topic);
 const needCommand=!root&&entry&&((tokens.includes('scene')&&(sketchTools.has(topic)||['fillet','chamfer','hole','shell','pull','loft','trimSurface'].includes(topic)))||tokens[0].startsWith('cad-'));
 const options=[];
 if(!needCommand)for(const token of tokens){
  const control=findControl(token,root);
  if(!permitted(control))continue;
  const dialog=control.closest('dialog');
  if(dialog&&!dialog.open)continue;
  if(dialog&&['tools-dialog','part-workshop-dialog'].includes(dialog.id)&&dialog!==root)continue;
  options.push({control,token});
 }
 const priority=options.find(o=>visible(o.control));
 if(priority)return destination(priority.control,priority.token);
 for(const {control,token} of options){
  const found=reveal(control);
  if(found)return destination(found.el,token,found.message);
 }
 if(root&&permitted(root)){
  const detail=root.querySelector('[data-guide-view=detail]');
  if(root.dataset.commandView==='basic'&&visible(detail)&&manuals[key].steps[index].includes('詳細'))return destination(detail,'detail');
  const tip=root.querySelector('.guide-tip');
  if(visible(tip))return destination(tip,'','この画面の案内を確認してください。選択内容によって表示される欄が変わります。');
  return destination(root,'here','今開いている設定で、選択内容と手順を確認します。');
 }
 if(modal)return {message:'今のダイアログを閉じてから、もう一度「場所を表示」を押してください。'};
 if(entry){
  const found=reveal(entry);
  if(found)return destination(found.el,'',found.message||'先に「'+(nameOf(entry)||manuals[topic].title)+'」を開き、もう一度「場所を表示」を押してください。');
 }
 const search=document.querySelector('#workspace-support [data-search]');
 if(visible(search))return destination(search,'','コマンド検索で「'+manuals[topic].title+'」を探してください。');
 return {message:'先に「'+manuals[topic].title+'」の画面を開いてください。'};
}

let marked,clearTimer;
export function clearLocation(){
 clearTimeout(clearTimer);
 marked?.removeAttribute('data-manual-highlight');
 marked=null;
}
export function showLocation(key,index){
 clearLocation();
 const {el,message}=locate(key,index);
 if(el){
  if(el.tagName!=='CANVAS'){
   const block=el.matches('input,select,textarea')?'center':'nearest';
   el.scrollIntoView({behavior:'instant',block,inline:'center'});
  }
  marked=el;
  el.setAttribute('data-manual-highlight','');
  clearTimer=setTimeout(clearLocation,6500);
 }
 return {el,message};
}
