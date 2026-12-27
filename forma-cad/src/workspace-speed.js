import {workLog} from './work-timings.js';
import {displayStore} from './display-store.js';
import {displayMemory} from './display-memory.js';
import {monitorInteractions} from './interaction-timings.js';

const duration=ms=>ms<1000?Math.round(ms)+' ms':(ms/1000).toFixed(2)+' 秒';
export function installSpeedPanel(bar,dialog){
 const open=document.createElement('button');
 open.id='workspace-speed-open';open.type='button';
 open.textContent='処理時間';open.title='遅い操作の確認と計算結果の保存設定';
 bar.append(open);
 const clicks=monitorInteractions(workLog);
 let panel;
 open.onclick=()=>{
  panel??=makePanel(dialog,clicks);
  panel.open();
 };
}
function makePanel(dialog,clicks){
 const view=dialog('処理時間',`
 <style>
 #workspace-speed{width:min(630px,92vw);line-height:1.55}
 #workspace-speed .work-options{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-block:12px}
 #workspace-speed .work-options label{display:inline-flex;align-items:center;gap:6px;margin-right:auto}
 #workspace-speed .work-options select{width:auto;max-width:100%;min-height:36px}
 #workspace-speed .work-options button{min-height:36px}
 #workspace-speed input[type=checkbox]{width:17px;height:17px;margin:0;accent-color:#0a8caa}
 #workspace-speed .work-note{font-size:12px;opacity:.88;margin:6px 0}
 #workspace-speed .work-list{max-height:min(33vh,320px);overflow:auto;border-block:1px solid #879ca766}
 #workspace-speed .work-row{display:grid;grid-template-columns:minmax(105px,2fr) minmax(36px,1fr) 6.4em;align-items:center;gap:10px;padding:7px 4px;font-size:13px}
 #workspace-speed .work-row+.work-row{border-top:1px solid #879ca730}
 #workspace-speed .work-row span:last-child{text-align:right;font-variant-numeric:tabular-nums}
 #workspace-speed .work-rail{background:#879ca72e;border-radius:5px;overflow:hidden;height:6px}
 #workspace-speed .work-rail i{display:block;background:#169cba;height:100%;min-width:2px}
 #workspace-speed .work-slow .work-rail i{background:#df8c26}
 #workspace-speed h3{font-size:14px;margin:14px 0 0}
 #workspace-speed [data-empty]{padding:16px 0;text-align:center;font-size:13px}
 #workspace-speed .response-table{max-height:clamp(160px,32vh,275px);overflow:auto}
 #workspace-speed [data-motion-hint]{border-left:3px solid #df8c26;padding-left:8px}
 #workspace-speed table{width:100%;font-size:12px;border-collapse:collapse;font-variant-numeric:tabular-nums}
 #workspace-speed :is(th,td){text-align:right;padding:5px 4px;border-bottom:1px solid #879ca744}
 #workspace-speed :is(th,td):first-child{text-align:left}
 #workspace-speed .response-table small{display:block;opacity:.8}
 #workspace-speed tr[data-slower] td:last-child{color:#9b4500;background:#ffe0bd;font-weight:700}
 </style>
 <div class="work-options">
  <label><input type="checkbox" data-record>処理時間を記録</label>
  <select data-sort aria-label="記録の並べ方"><option value="slow">時間が長い順</option><option value="new">新しい順</option></select>
  <button type="button" data-clear>記録を消す</button>
 </div>
 <h3>操作から画面に反映されるまで</h3>
 <p class="work-note">クリックは次の描画まで、ズーム・視点の回転・ドラッグは入力から描画処理が終わるまでの目安です。「95％」は、100回のうち95回がこの時間内に収まることを示します。</p>
 <p data-motion-hint class="work-note" hidden></p>
 <div class="response-table" tabindex="0" aria-label="操作別の画面反映時間" data-responses hidden><table>
  <thead><tr><th>操作</th><th>回数</th><th>中央値</th><th>95％</th><th>比較</th></tr></thead>
  <tbody data-clicks></tbody></table>
 </div>
 <p data-no-clicks class="work-note">部品を選んだり、作図画面をズーム・回転したりすると表示されます。</p>
 <div class="work-options">
  <button type="button" data-baseline>今の速さを基準に保存</button>
  <button type="button" data-forget>基準を削除</button>
 </div>
 <p data-comparison class="work-note" role="status"></p>
 <details><summary>比較方法と記録の保存先</summary>
 <p class="work-note">同じ操作・部品数の範囲で10回以上測ると、中央値をこのブラウザーに保存できます。更新後も比較できます。保存した基準がない場合は直近10回とその前の10回を比べます。35％以上かつ12 ms以上遅くなると「低下」と表示します。</p></details>
 <h3>処理ごとの時間</h3>
 <p class="work-note">オレンジの棒は0.2秒以上の処理です。裏で動く計算も含むため、時間が重なることがあります。</p>
 <div class="work-list" tabindex="0" aria-label="操作ごとの処理時間"><div data-items></div><div data-empty></div></div>
 <p class="work-note">保存した基準以外の記録は再読み込みで消えます。ファイル名や形状は記録しません。</p>
 <h3>次に開くときの高速化</h3>
 <div class="work-options">
  <label><input type="checkbox" data-persist disabled>計算結果をこのブラウザーに保存</label>
  <button type="button" data-remove disabled>計算結果を削除</button>
 </div>
 <p data-space class="work-note" role="status"></p>
 <p class="work-note">形状が同じ部品は、修復した面や辺・基準点、選択判定のデータを再利用します。三面図の輪郭線と隠れ線も保存します。上限は端末の空き容量に合わせて変わります。削除しても、作業ファイルと下書きは残ります。</p>`);
 view.id='workspace-speed';view.setAttribute('aria-label','処理時間');
 view.dataset.skipDraft='';
 const q=key=>view.querySelector('[data-'+key+']');
 const record=q('record'),sort=q('sort'),clear=q('clear'),persist=q('persist'),remove=q('remove');
 let release,refresh=0;
 function renderResponses(){
  const rows=clicks.rows();
  const slow=rows.find(row=>row.motion&&row.count>=10&&(row.slower||row.median>=34));
  q('motion-hint').hidden=!slow;
  q('motion-hint').textContent=slow?slow.label+'（'+slow.range+'）'+(slow.slower?'が以前より遅くなっています。':'の描画に時間がかかっています。')+
   '不要な部品を非表示にして、同じ操作で比べてみてください。':'';
  q('responses').hidden=!rows.length;q('no-clicks').hidden=!!rows.length;
  q('baseline').disabled=!rows.some(row=>row.count>=10);
  q('forget').hidden=!clicks.hasReference;
  q('comparison').textContent=clicks.hasReference?'保存した基準 '+clicks.savedVersion+' ／ 同じ部品数の範囲で、同じ操作を10回以上行うと比較できます。':
   '同じ操作を10回以上行うと基準を保存できます。20回以上で直近10回とその前の10回を自動で比べます。';
  q('clicks').replaceChildren(...rows.map(row=>{
   const tr=document.createElement('tr');
   tr.dataset.operation=row.key;
   tr.toggleAttribute('data-slower',row.slower);
   const diff=Math.round(row.comparisonMedian-row.reference);
   const result=!row.reference?'—':!diff?'同じ':(row.slower?'低下 ':'')+(diff>0?'+':'−')+duration(Math.abs(diff));
   for(const label of [row.label,row.count,duration(row.median),duration(row.p95),result]){
    const td=document.createElement('td');td.textContent=label;tr.append(td);
   }
   const note=document.createElement('small');note.textContent=row.range+(row.motion?' ・描画ごと':'');tr.firstChild.append(note);
   if(row.reference){
    const base=document.createElement('small');base.textContent=(row.saved?'基準 ':'直近10回 '+duration(row.comparisonMedian)+' ／ 前10回 ')+duration(row.reference);
    tr.lastChild.append(base);
   }
   return tr;
  }));
  clear.disabled=!rows.length&&!workLog.list().length;
 }
 q('baseline').onclick=()=>{if(!clicks.save())q('comparison').textContent='このブラウザーに基準を保存できません。';};
 q('forget').onclick=()=>{if(!clicks.forget())q('comparison').textContent='基準を削除できません。';};
 const render=()=>{
  const rows=workLog.list(),max=Math.max(1,...rows.map(r=>r.ms));
  if(sort.value==='slow')rows.sort((a,b)=>b.ms-a.ms);
  record.checked=workLog.enabled;
  clear.disabled=!rows.length&&!clicks.rows().length;
  q('empty').hidden=!!rows.length;
  q('empty').textContent=workLog.enabled?'モデルを開いたり加工したりすると、ここに時間が表示されます。':'記録を停止しています。';
  const list=document.createDocumentFragment();
  for(const row of rows){
   const item=document.createElement('div');
   item.className='work-row'+(row.slow?' work-slow':'');
   const label=document.createElement('span'),rail=document.createElement('span'),bar=document.createElement('i'),time=document.createElement('span');
   label.textContent=row.label+(row.state==='error'?'（失敗）':row.state==='cancelled'?'（中止）':'');
   time.textContent=duration(row.ms);
   rail.className='work-rail';bar.style.width=(100*row.ms/max)+'%';rail.append(bar);
   item.append(label,rail,time);list.append(item);
  }
  q('items').replaceChildren(list);
 };
 async function storage(action){
  const request=++refresh;
  persist.disabled=remove.disabled=true;
  q('space').textContent='使用量を確認中…';
  try{
   if(action){
    await displayStore.change(action);
    if(action.clear||action.enabled===false)displayMemory.clear();
   }
   const result=await displayStore.status();
   if(request!==refresh)return;
   persist.checked=result.enabled;persist.disabled=false;remove.disabled=!result.count;
   q('space').textContent=(action?.clear?'削除しました。':'')+result.count+' / '+result.limits.entries+' 件　'+(result.bytes/1048576).toFixed(1)+' / '+result.limits.bytes/1048576+' MiB'+(result.limits.bytes?'（上限は自動調整）':'（空き容量不足のため保存を休止）');
  }catch{q('space').textContent='保存領域を利用できません。必要なときに再計算します。';}
 }
 view.addEventListener('close',()=>{release?.();release=null;});
 record.onchange=()=>{clicks.invalidate();workLog.setEnabled(record.checked);};
 sort.onchange=render;clear.onclick=()=>{workLog.clear();clicks.clear();};
 persist.onchange=()=>storage({enabled:persist.checked});
 remove.onclick=()=>storage({clear:true});
 return {open(){
  release?.();
  const off=workLog.subscribe(render),stop=clicks.subscribe(renderResponses);
  release=()=>{off();stop();};render();renderResponses();view.showModal();void storage();
 }};
}
