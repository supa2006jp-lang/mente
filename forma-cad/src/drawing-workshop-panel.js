import {dimensionLabel} from './drawing-dimensions.js';
import {setGroupTolerance,toleranceTypes,inspectionRows,redundantDimensions} from './drawing-workshop-dimensions.js';
import {inspectionCSV,revisionsCSV,validRevision} from './drawing-reports.js';
import {cutWindowLabels} from './drawing-window.js';
import {drawingProjections} from './drawing-view-preferences.js';

const html=`
<details id="drawing-section-tools">
 <summary>半断面・部分断面</summary>
 <label>対象の図<select id="drawing-window-view"></select></label>
 <label>断面にする範囲<select id="drawing-window-type">
  <option value="right">半断面　右半分</option><option value="left">半断面　左半分</option>
  <option value="upper">半断面　上半分</option><option value="lower">半断面　下半分</option>
  <option value="local">部分断面　円で囲む</option><option value="full">全断面</option>
 </select></label>
 <button type="button" id="drawing-window-apply">半断面図を作成</button>
 <small id="drawing-window-help"></small>
 <div class="workshop-inline" id="drawing-window-depth-row" hidden>
  <label>切断位置 (mm)<input id="drawing-window-depth" type="number" step="any"></label>
  <button type="button" id="drawing-window-reverse">反転</button>
 </div>
</details>
<details id="drawing-datum-tools">
 <summary>基準面から寸法を追加</summary>
 <small>図の水平線か垂直線を1本クリックします。そこから測る段差を選べます。</small>
 <button type="button" id="drawing-datum-start">基準の線を選ぶ</button>
 <div id="drawing-datum-list" class="workshop-list"></div>
 <button type="button" id="drawing-datum-add" hidden>選んだ寸法を追加</button>
</details>
<details id="drawing-chain-tools">
 <summary>過剰寸法チェック <span id="drawing-chain-count"></span></summary>
 <small>測る範囲が重なる候補です。加工基準を確認して、参考にする寸法だけを（ ）で囲めます。</small>
 <div id="drawing-chain-list" class="workshop-list"></div>
</details>
<details id="drawing-quality-tools">
 <summary>公差の一括設定・検査表</summary>
 <label>寸法の種類<select id="drawing-group-type"></select></label>
 <div class="production-pair">
  <label>上の許容差<input id="drawing-group-upper" type="number" step="any" value="0.1"></label>
  <label>下の許容差<input id="drawing-group-lower" type="number" step="any" value="-0.1"></label>
 </div>
 <label><input id="drawing-group-replace" type="checkbox">設定済みの公差も変更</label>
 <small id="drawing-group-info"></small>
 <button type="button" id="drawing-group-apply">この種類に公差を設定</button>
 <label class="workshop-check"><input id="drawing-inspection" type="checkbox">検査番号を付けてPDFに検査表を追加</label>
 <small id="drawing-inspection-info"></small>
 <div class="production-pair"><button type="button" id="drawing-inspection-csv">検査表 CSV</button><button type="button" id="drawing-inspection-pdf">検査表 PDF</button></div>
</details>
<details id="drawing-revision-tools">
 <summary>変更雲・改訂履歴 <span id="drawing-revision-count"></span></summary>
 <small>図の変更した範囲を対角の2点で囲みます。履歴はPDFの末尾にも載ります。</small>
 <div class="production-pair"><label>改訂記号<input id="drawing-cloud-code" maxlength="12" placeholder="例 R2"></label>
 <label>変更日<input id="drawing-cloud-date" type="date"></label></div>
 <label>変更内容<input id="drawing-cloud-text" maxlength="120" placeholder="例　穴径を10 mmに変更"></label>
 <div class="production-pair"><button type="button" id="drawing-cloud-start">変更雲で囲む</button><button type="button" id="drawing-cloud-record">履歴のみ追加</button></div>
 <div id="drawing-cloud-list" class="workshop-list"></div>
 <button type="button" id="drawing-cloud-csv">改訂履歴 CSV</button>
</details>
<details id="drawing-export-tools">
 <summary>部品別PDF・DXF出力</summary>
 <strong>部品ごとに1枚</strong>
 <small>図面の対象から選択します。個別の正面・上面・右側面を作り、1つのPDFにまとめます。</small>
 <div class="production-pair"><button id="drawing-parts-all" type="button">すべて選択</button><button id="drawing-parts-none" type="button">選択を解除</button></div>
 <div id="drawing-parts-list" class="workshop-list"></div>
 <label><input id="drawing-parts-annotate" type="checkbox" checked>主要寸法を自動で追加</label>
 <button id="drawing-parts-start" type="button">まとめてPDFを確認</button>
 <button id="drawing-parts-stop" type="button" hidden>一括作成を中止</button>
 <small id="drawing-parts-status" role="status"></small>
 <label class="workshop-check">DXFの範囲<select id="drawing-dxf-view"></select></label>
 <small>用紙全体は図枠と寸法を含む用紙上の大きさです。原寸はその図の線をmmで出力します。</small>
 <button id="drawing-dxf" type="button">レイヤー別 DXF を保存</button>
</details>
<small id="drawing-workshop-message" role="status"></small>`;

export function installWorkshopPanel(dialog,api){
 const get=id=>dialog.querySelector('#drawing-'+id);
 const panel=get('production-panel');
 get('production-tools').insertAdjacentHTML('afterend',html);
 get('chain-tools').before(get('missing'));
 get('revision-tools').before(get('change-tools'));
 get('production-status').before(get('workshop-message'));
 const model=document.createElement('button');
 model.type='button';model.id='drawing-link-model';model.textContent='3D連動';model.setAttribute('aria-pressed','false');
 model.title='選んだ寸法の位置を3Dの小窓で確認します';
 get('redo').after(model);
 get('dimension-pin-label').insertAdjacentHTML('afterend','<label id="drawing-reference-label" hidden><input type="checkbox" id="drawing-reference">参考寸法（ ）</label>');
 const group=get('group-type'),type=get('window-type'),view=get('window-view');
 const report=(message)=>{get('workshop-message').textContent=message;api.status(message);};
 function run(action){
  return async()=>{try{get('workshop-message').textContent='';await action();}catch(e){report(e.message);}};
 }
 const button=(label,click)=>{
  const el=document.createElement('button');el.type='button';el.textContent=label;el.onclick=run(click);return el;
 };
 const setChoices=(input,choices,preferred=input.value)=>{
  if(input.dataset.choices!==JSON.stringify(choices)){
   input.replaceChildren(...choices.map(([key,title])=>new Option(title,key)));
   input.dataset.choices=JSON.stringify(choices);
  }
  if(choices.some(([key])=>key===preferred))input.value=preferred;
 };
 const name=id=>drawingProjections[id]?.title+'図';
 function updateCut(){
  const {ready,sections}=api.read(),cut=sections.find(s=>s.id===view.value);
  const local=type.value==='local',full=type.value==='full';
  const field=get('window-depth');
  get('window-depth-row').hidden=!cut;
  if(cut&&document.activeElement!==field)field.value=+cut.coordinate.toFixed(5);
  get('window-reverse').disabled=field.disabled=!ready||!cut;
  get('window-apply').disabled=!ready||!view.value||!cut&&sections.length>=8;
  get('window-apply').textContent=local?'円の中心と範囲を指定':(full?'全断面':'半断面')+(cut?'に変更':'図を作成');
  get('window-help').textContent=(local?'選んだ図で、円の中心と外周を順にクリックします。':full?'切断面全体に斜線を付けます。':'外形の中央を境に、外観と内部を1つの図にします。')+
   (cut?'切断位置は元の図の座標です。':'別の断面図を追加します。作成後に切断位置を調整できます。');
 }
 view.onchange=()=>{
  const section=api.read().sections.find(s=>s.id===view.value);
  if(section)type.value=section.window?.kind??'full';
  updateCut();
 };
 type.onchange=updateCut;
 get('window-apply').onclick=run(()=>api.window(view.value,type.value));
 get('window-reverse').onclick=run(()=>api.editCut(view.value,{reverse:!api.read().sections.find(s=>s.id===view.value).reverse}));
 get('window-depth').onchange=run(()=>{
  const coordinate=get('window-depth').valueAsNumber;
  if(!Number.isFinite(coordinate))throw Error('切断位置を入力してください。');
  return api.editCut(view.value,{coordinate});
 });
 let suggestions=[];
 function datumList(rows){
  suggestions=rows;
  const list=get('datum-list'),add=get('datum-add');
  list.replaceChildren();add.hidden=!rows.length;
  const count=()=>{const n=list.querySelectorAll(':checked').length;add.disabled=!n;add.textContent='選んだ寸法を追加（'+n+'件）';};
  let selected=0;
  for(const [i,item] of rows.entries()){
   const el=document.createElement('label'),input=document.createElement('input');
   input.type='checkbox';input.checked=!item.secondary&&selected++<12;input.value=i;input.onchange=count;
   el.append(input,document.createTextNode(item.label+(item.secondary?'（近接）':'')));list.append(el);
  }
  count();
  if(rows.length){
   api.reveal(add);
   api.status(rows.some(item=>item.secondary)?'「近接」は外周や記入済みの段差に近い候補です。必要なものにチェックを入れてください。':'基準から測る寸法を選んで追加します。');
  }
 }
 get('datum-start').onclick=()=>{datumList([]);api.start('datum');};
 get('datum-add').onclick=run(()=>{
  const selected=[...get('datum-list').querySelectorAll(':checked')].map(input=>suggestions[+input.value]);
  datumList([]);api.add(selected);
 });
 function chains(){
  const {dimensions,data,sheet,ready}=api.read(),list=get('chain-list');
  if(!ready||!get('chain-tools').open){get('chain-count').textContent='';return;}
  const matches=redundantDimensions(dimensions,data,sheet);
  get('chain-count').textContent=matches.length+'件';list.replaceChildren();
  const label=i=>dimensionLabel({...dimensions[i],inspectionNo:undefined});
  const row=(i,restore)=>{
   const group=document.createElement('div');group.className='workshop-inline';
   group.append(button(api.viewLabel(dimensions[i].view)+' '+label(i),()=>api.focus(i)),
    button(restore?'通常に戻す':'参考にする',()=>api.reference(i,!restore)));
   list.append(group);
  };
  if(!matches.length)list.textContent='表示中の直列寸法に重複は見つかりません。';
  for(const {index,parts,duplicate} of matches){
   const el=document.createElement('strong');el.textContent=(duplicate?'同一区間　':'')+label(index)+' ＝ '+parts.map(label).join(' ＋ ');list.append(el);
   for(const i of [index,...parts])row(i,false);
  }
  dimensions.forEach((d,i)=>{if(d.referenceOnly)row(i,true);});
 }
 get('chain-tools').ontoggle=chains;
 get('reference').onchange=()=>api.reference(api.read().index,get('reference').checked);
 setChoices(group,Object.entries(toleranceTypes));
 function groupResult(){
  const {dimensions,data,sheet}=api.read();
  return setGroupTolerance(dimensions,{group:group.value,upper:get('group-upper').valueAsNumber,lower:get('group-lower').valueAsNumber,
   overwrite:get('group-replace').checked},data,sheet);
 }
 function quality(){
  const state=api.read(),o=state.options;
  if(!get('quality-tools').open)return;
  get('inspection').checked=!!o.inspection;
  const rows=state.ready?inspectionRows(state.dimensions,state.data,state.sheet):[];
  get('inspection-info').textContent='検査対象 '+rows.length+'件。非表示・参考・要確認の寸法は除きます。検査表だけの保存もできます。';
  get('inspection-csv').disabled=get('inspection-pdf').disabled=!rows.length;
  get('inspection').disabled=!state.ready||!rows.length&&!o.inspection;
  const apply=get('group-apply'),info=get('group-info');apply.disabled=true;
  if(!state.ready)return;
  try{
   const {count,kept}=groupResult();
   info.textContent=(group.value==='angle'?'単位 °':'単位 mm')+'　変更 '+count+'件・設定を保持 '+kept+'件';
   apply.disabled=!count;
  }catch(error){info.textContent=error.message;}
 }
 for(const input of [group,get('group-upper'),get('group-lower'),get('group-replace')])input.oninput=quality;
 get('quality-tools').ontoggle=quality;
 get('group-apply').onclick=run(()=>{const {dimensions,count}=groupResult();if(count)api.dimensions(dimensions);report(toleranceTypes[group.value]+'の公差を'+count+'件変更しました。');});
 get('inspection').onchange=()=>api.inspection(get('inspection').checked);
 get('inspection-pdf').onclick=run(api.reportPDF);
 get('inspection-csv').onclick=run(()=>{
  const {dimensions,data,sheet,options}=api.read();api.csv(inspectionCSV(inspectionRows(dimensions,data,sheet),options),'検査表');
 });
 const code=get('cloud-code'),date=get('cloud-date'),description=get('cloud-text');
 function blank(){
  const d=new Date();
  date.value=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
  code.value='';description.value='';
 }
 function cloud(withBox){
  const o=api.read().options;
  const entry={code:code.value.trim()||o.revision?.slice(0,12)||'R'+((o.revisions?.length??0)+1),date:date.value,text:description.value.trim()};
  if(!validRevision(entry)){description.focus();throw Error('日付と変更内容を入力してください。');}
  if(withBox)api.start('cloud',{entry});else{api.history([...(o.revisions??[]),entry]);blank();}
 }
 get('cloud-start').onclick=run(()=>cloud(true));get('cloud-record').onclick=run(()=>cloud(false));
 get('cloud-csv').onclick=run(()=>api.csv(revisionsCSV(api.read().options),'改訂履歴'));
 function history(){
  const {options,ready}=api.read(),rows=options.revisions??[],list=get('cloud-list');
  get('revision-count').textContent=rows.length?rows.length+'件':'';
  get('cloud-start').disabled=get('cloud-record').disabled=!ready||rows.length>=100;
  code.placeholder=options.revision||'R'+(rows.length+1);
  get('cloud-csv').disabled=!rows.length||!ready;
  if(!get('revision-tools').open)return;
  list.replaceChildren();
  rows.forEach((r,i)=>{
   const text=document.createElement('div');text.textContent='△'+(i+1)+'　'+r.code+'　'+r.date+'　'+r.text+(r.review?'（位置要確認）':'');
   const pair=document.createElement('div');pair.className='workshop-inline';
   pair.append(button('位置を指定',()=>api.start('cloud',{entry:r,replaceIndex:i})),
    button('削除',()=>api.history(rows.filter((_,j)=>i!==j))));
   list.append(text,pair);
  });
 }
 get('revision-tools').ontoggle=history;
 get('dxf').onclick=run(()=>api.dxf(get('dxf-view').value));
 function sync(preferred){
  const {sheet,data,ready,sections,reason}=api.read();
  const ids=Object.keys(sheet?.layout??{}).filter(id=>data?.views?.[id]&&id!=='iso');
  const bases=ids.filter(id=>drawingProjections[id]).sort((a,b)=>Number(b==='front')-Number(a==='front'));
  const cuts=sections.filter(s=>!s.review&&ids.includes(s.id)).map(s=>[s.id,api.viewLabel(s.id)+'・'+(cutWindowLabels[s.window?.kind]??'全断面')]);
  setChoices(view,[...cuts,...bases.map(id=>[id,name(id)+'から新規'])],preferred??(view.value||cuts[0]?.[0]||'front'));
  if(preferred)view.onchange();else updateCut();
  setChoices(get('dxf-view'),[['','用紙全体（図枠・寸法付き）'],...ids.filter(id=>!sheet.layout[id].break).map(id=>[id,(drawingProjections[id]?name(id):api.viewLabel(id))+'　原寸 1:1'])]);
  get('dxf').disabled=!ready;
  get('datum-start').disabled=!ready;
  model.disabled=!sheet;
  if(suggestions.length)datumList([]);
  chains();quality();history();
  for(const id of ['chain-list','datum-list','cloud-list'])get(id).inert=!ready;
  if(reason)get('workshop-message').textContent=reason;
  else if(get('workshop-message').textContent?.startsWith('全体の図面')||get('workshop-message').textContent?.startsWith('点の指定'))get('workshop-message').textContent='';
 }
 function reset(){
  blank();datumList([]);get('workshop-message').textContent='';view.value='';type.value='right';
  get('group-replace').checked=false;
  for(const section of panel.querySelectorAll('details'))section.open=false;
 }
 return {sync,reset,datumList,blank};
}
