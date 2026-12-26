import {drawingProjections} from './drawing-view-preferences.js';
import {drawingPaperPoint} from './drawing-break.js';
import {productionCandidates} from './drawing-production.js';
import {productionCuts,sameCut} from './drawing-production-cuts.js';
import {drawingChangeSnapshot,drawingChanges,overlayDrawingChanges} from './drawing-changes.js';

export const productionPanelHTML=`<section id="drawing-production-panel" aria-label="製作用図面">
 <button type="button" id="drawing-production">製作用図面を自動作成</button>
 <small>三面図・中心を通る断面・主要寸法・ねじ注記・表題欄をまとめます。</small>
 <details id="drawing-production-tools">
  <summary>断面・寸法を個別に追加</summary>
  <label>断面の候補<select id="drawing-cut-suggestion"></select></label>
  <button id="drawing-auto-section" type="button">この中心で断面を作成</button>
  <button id="drawing-manual-cut" type="button">切断線を自分で指定</button>
  <div class="production-pair">
   <button type="button" id="drawing-section-dimensions" data-batch="section">断面寸法</button>
   <button type="button" id="drawing-dimension-flats" data-batch="flat">二面幅</button>
   <button type="button" id="drawing-dimension-finishing" data-batch="finish">面取り・丸み</button>
   <button type="button" id="drawing-production-threads" data-batch="thread">ねじ注記</button>
  </div>
  <small id="drawing-production-hint"></small>
 </details>
 <details id="drawing-missing">
  <summary>寸法不足チェック <span id="drawing-missing-count"></span></summary>
  <small>オレンジの番号か一覧を押して追加します。形状から拾えた候補です。製作前に寸法と公差を確認してください。</small>
  <div id="drawing-missing-list"></div>
  <button type="button" id="drawing-missing-add">候補をまとめて追加</button>
 </details>
 <details id="drawing-change-tools">
  <summary>変更箇所を比較 <span id="drawing-change-count"></span></summary>
  <small id="drawing-change-label"></small>
  <div class="production-pair">
   <button type="button" id="drawing-change-save">比較基準を保存</button>
   <button type="button" id="drawing-change-remove">基準を解除</button>
  </div>
  <label><input type="checkbox" id="drawing-change-visible" checked> 変更箇所を重ねて表示</label>
  <small><b class="drawing-before">赤の破線は変更前</b> ／ <b class="drawing-after">青は変更後</b>。色と番号は印刷されません。</small>
  <div id="drawing-change-list"></div>
 </details>
 <small id="drawing-production-status" role="status"></small>
</section>`;

function markMissing(svg,sheet,items,add){
 const ns=svg.namespaceURI;
 const occupied=[];
 function element(tag,attrs){
  const node=document.createElementNS(ns,tag);
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
  return node;
 }
 const layer=element('g',{'data-production-overlay':'',fill:'none',stroke:'#dc6305','stroke-width':.4});
 for(const [index,item] of items.entries()){
  if(index>=60)break;
  const d=item.dimension,frame=sheet.layout[item.view],map=p=>drawingPaperPoint(frame,p);
  const point=d?.arcPoint??d?.center??item.leader?.anchor??d.a.map((n,i)=>(n+d.b[i])/2);
  const [x,y]=map(point);
  const g=element('g',{'data-production-hit':index,role:'button',tabindex:0,'aria-label':item.label+'を追加'});
  const title=element('title',{});title.textContent=item.label+'を追加';g.append(title);
  let px=x,py=y;
  for(let j=0;j<60;j++){
   const r=6+Math.floor(j/8)*6,t=j*Math.PI/4;
   px=x+r*Math.cos(t);py=y+r*Math.sin(t);
   if(px>4&&py>4&&px<sheet.width-4&&py<sheet.height-4&&occupied.every(([a,b])=>Math.hypot(px-a,py-b)>5.4))break;
  }
  occupied.push([px,py]);
  if(d?.a)g.append(element('path',{d:'M '+map(d.a).join(' ')+' L '+map(d.b).join(' '),'stroke-dasharray':'1.3 .9'}));
  else if(d?.center&&!d.arcPoint)g.append(element('circle',{cx:x,cy:y,r:frame.scale*d.radius,'stroke-dasharray':'1.3 .9'}));
  g.append(element('path',{d:'M '+x+' '+y+' L '+px+' '+py}),element('circle',{cx:x,cy:y,r:.76,fill:'#ffb75b'}));
  g.append(element('circle',{cx:px,cy:py,r:2.5,fill:'#b94a00',stroke:'#fff','stroke-width':.28}));
  const label=element('text',{x:px,y:py+.94,fill:'white',stroke:'none','text-anchor':'middle','font-size':2.6,'font-weight':'bold'});
  label.textContent=index+1;g.append(label);
  const activate=e=>{e.stopPropagation();e.preventDefault();add([item]);};
  g.onpointerdown=e=>e.stopPropagation();g.onclick=activate;
  g.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')activate(e);};
  layer.append(g);
 }
 svg.append(layer);
}

export function installProductionPanel(dialog,actions){
 const get=id=>dialog.querySelector('#drawing-'+id),root=get('production-panel');
 const tools=get('production-tools'),missing=get('missing'),compare=get('change-tools');
 const choice=get('cut-suggestion'),visible=get('change-visible'),batches=[...root.querySelectorAll('[data-batch]')];
 let items=[],cuts=[],savedSelection='',latest=null;
 const add=items=>actions.add(items);
 get('production').onclick=()=>actions.generate();
 get('auto-section').onclick=()=>{const selected=cuts[choice.selectedIndex];if(selected)actions.cut(selected.cut);};
 get('manual-cut').onclick=()=>actions.manualCut();
 choice.onchange=()=>{savedSelection=choice.value;};
 for(const button of batches)button.onclick=()=>add(items.filter(i=>i.group===button.dataset.batch));
 get('missing-add').onclick=()=>add(items);
 get('change-save').onclick=()=>actions.pin(true);
 get('change-remove').onclick=()=>actions.pin(false);
 const title=(view,sections)=>drawingProjections[view]?.title+'図';
 const label=(view,sections)=>{
  if(drawingProjections[view])return title(view);
  const letter=String.fromCharCode(65+sections.findIndex(s=>s.id===view));
  return '断面 '+letter+'–'+letter;
 };
 function showChanges(state,svg){
  const {data,sheet,comparison,sections,pinned}=state;
  const list=get('change-list');list.replaceChildren();
  get('change-count').textContent='';
  get('change-remove').disabled=!pinned;
  visible.disabled=!comparison;
  get('change-label').textContent=comparison?(pinned?'保存した基準':'前回の図面')+'と比較'+(comparison.name?' ・ '+comparison.name:''):
   '修正前の図で「比較基準を保存」すると、作業ファイルを開き直しても比較できます。';
  if(!comparison)return;
  const changes=drawingChanges(comparison,drawingChangeSnapshot(data,sheet,state));
  const row=t=>{const line=document.createElement('div');line.textContent=t;list.append(line);};
  if(changes.incompatible){row('正面の向きが異なります。同じ向きで比較してください。');return;}
  if(visible.checked)overlayDrawingChanges(svg,sheet,changes);
  for(const v of changes.views)row(label(v.view,sections)+' ・ 線の追加 '+v.added.length+' ／ 削除 '+v.removed.length);
  for(const d of changes.dimensions){
   const line=(d.before??'未記入')+' → '+(d.after??'削除');
   const text=label(d.view,sections)+' ・ '+line;
   if(d.index===undefined){row(text);continue;}
   const b=document.createElement('button');b.type='button';b.textContent=text;
   b.onclick=()=>actions.focus(d.index);list.append(b);
  }
  if(changes.skipped.length)row('省略表示・断面位置の変更、または線が多い図の一部は比較対象外です。');
  const n=changes.views.length+changes.dimensions.length;
  if(!n&&!changes.skipped.length)row('比較した図に変更はありません。');
  if(n)get('change-count').textContent='形状 '+changes.views.length+'図 ／ 寸法 '+changes.dimensions.length+'件';
 }
 function sync(state){
  latest=state;
  const {data,sheet,sections,ready,reason}=state;
  const svg=get('preview').querySelector('svg');
  svg?.querySelectorAll('[data-production-overlay],[data-change-overlay]').forEach(n=>n.remove());
  for(const button of root.querySelectorAll('button,input,select'))button.disabled=!ready;
  get('production-status').textContent=reason??'';
  if(!ready||!svg)return;
  if(tools.open||missing.open)items=productionCandidates(data,sheet,state);
  if(tools.open){
   cuts=productionCuts(data,Object.keys(sheet.layout)).filter(c=>!sections.some(s=>sameCut(s,c.cut)));
   choice.replaceChildren(...(cuts.length?cuts.map(c=>new Option(c.label,JSON.stringify(c.cut))):[new Option('新しい断面候補はありません','')]));
   if(cuts.some(c=>JSON.stringify(c.cut)===savedSelection))choice.value=savedSelection;
   get('auto-section').disabled=choice.disabled=!cuts.length||sections.length>=8;
   for(const button of batches)button.disabled=!items.some(i=>i.group===button.dataset.batch);
   get('production-hint').textContent=sections.length?'検出できた未記入の寸法だけ追加します。':'断面を作ると穴の深さ・段差・底厚・壁厚なども追加できます。';
  }
  get('missing-count').textContent=missing.open?items.length+'件':'';
  if(missing.open){
   markMissing(svg,sheet,items,add);
   const list=get('missing-list');list.replaceChildren();
   if(!items.length)list.textContent='現在の図には追加候補がありません。';
   for(const [index,item] of items.entries()){
    const button=document.createElement('button');button.type='button';
    button.textContent=(index+1)+'　'+label(item.view,sections)+' ・ '+item.label;
    const mark=on=>svg.querySelector('[data-production-hit="'+index+'"]')?.classList.toggle('highlight',on);
    button.onmouseenter=button.onfocus=()=>mark(true);button.onmouseleave=button.onblur=()=>mark(false);
    button.onclick=()=>add([item]);list.append(button);
   }
   get('missing-add').disabled=!items.length;
  }
  if(compare.open)showChanges(state,svg);
  else get('change-count').textContent='';
 }
 for(const details of [tools,missing,compare])details.ontoggle=()=>{if(latest)sync(latest);};
 visible.onchange=()=>{if(latest)sync(latest);};
 return {sync,reset(){latest=null;items=[];cuts=[];savedSelection='';missing.open=compare.open=tools.open=false;}};
}
