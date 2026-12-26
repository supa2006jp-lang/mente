import {workLog} from './work-timings.js';
import {displayStore} from './display-store.js';

const duration=ms=>ms<1000?Math.round(ms)+' ms':(ms/1000).toFixed(2)+' 秒';
export function installSpeedPanel(bar,dialog){
 const open=document.createElement('button');
 open.id='workspace-speed-open';open.type='button';
 open.textContent='処理時間';open.title='遅い操作の確認と計算結果の保存設定';
 bar.append(open);
 let panel;
 open.onclick=()=>{
  panel??=makePanel(dialog);
  panel.open();
 };
}
function makePanel(dialog){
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
 </style>
 <div class="work-options">
  <label><input type="checkbox" data-record>処理時間を記録</label>
  <select data-sort aria-label="記録の並べ方"><option value="slow">時間が長い順</option><option value="new">新しい順</option></select>
  <button type="button" data-clear>記録を消す</button>
 </div>
 <p class="work-note">オレンジの棒は0.2秒以上の処理です。裏で動く計算も含むため、時間が重なることがあります。</p>
 <div class="work-list" tabindex="0" aria-label="操作ごとの処理時間"><div data-items></div><div data-empty></div></div>
 <p class="work-note">記録はこのタブだけに残ります。ファイル名や形状は記録せず、再読込で消えます。</p>
 <h3>次に開くときの高速化</h3>
 <div class="work-options">
  <label><input type="checkbox" data-persist disabled>計算結果をこのブラウザーに保存</label>
  <button type="button" data-remove disabled>計算結果を削除</button>
 </div>
 <p data-space class="work-note" role="status"></p>
 <p class="work-note">対応するモデルの表示用の形状や確認結果を再利用します。削除しても、保存したファイルと下書きはそのまま残ります。</p>`);
 view.id='workspace-speed';view.setAttribute('aria-label','処理時間');
 view.dataset.skipDraft='';
 const q=key=>view.querySelector('[data-'+key+']');
 const record=q('record'),sort=q('sort'),clear=q('clear'),persist=q('persist'),remove=q('remove');
 let release,refresh=0;
 const render=()=>{
  const rows=workLog.list(),max=Math.max(1,...rows.map(r=>r.ms));
  if(sort.value==='slow')rows.sort((a,b)=>b.ms-a.ms);
  record.checked=workLog.enabled;
  clear.disabled=!rows.length;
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
   if(action)await displayStore.change(action);
   const result=await displayStore.status();
   if(request!==refresh)return;
   persist.checked=result.enabled;persist.disabled=false;remove.disabled=!result.count;
   q('space').textContent=(action?.clear?'削除しました。':'')+result.count+' 件　'+(result.bytes/1048576).toFixed(1)+' / 64 MiB';
  }catch{q('space').textContent='保存領域を利用できません。必要なときに再計算します。';}
 }
 view.addEventListener('close',()=>{release?.();release=null;});
 record.onchange=()=>workLog.setEnabled(record.checked);
 sort.onchange=render;clear.onclick=()=>workLog.clear();
 persist.onchange=()=>storage({enabled:persist.checked});
 remove.onclick=()=>storage({clear:true});
 return {open(){
  release?.();release=workLog.subscribe(render);render();view.showModal();void storage();
 }};
}
