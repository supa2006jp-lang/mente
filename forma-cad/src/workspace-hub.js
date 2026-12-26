import {commandRows,installCommandSearch} from './command-search.js';
import {commandSearchStyle} from './command-search-style.js';
export {searchCommands,commandSearchText,commandCategory} from './command-search.js';
import {getPrintProfile} from './project-session.js';
import {deferredTool} from './deferred-tool.js';
import {measureProjectSize} from './project-size.js';
import {installSpeedPanel} from './workspace-speed.js';

export function installWorkspaceHub(api){
 const style=document.createElement('style');style.textContent='.workspace-hub{width:min(720px,92vw);max-height:86vh;overflow:auto;padding:20px}.workspace-hub header{display:flex;justify-content:space-between;align-items:center;background:none;height:auto;padding:0}.workspace-hub input,.workspace-hub select{max-width:100%;box-sizing:border-box}.workspace-hub button{white-space:normal}.workspace-hub .hub-row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.workspace-hub .hub-results{display:grid;gap:6px}.workspace-hub .hub-results button{text-align:left}.workspace-hub table{width:100%;border-collapse:collapse}.workspace-hub td{padding:7px;border-bottom:1px solid #40596c}.workspace-hub .hub-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}#workspace-support{flex-shrink:0;display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:12px;padding:5px 9px;background:#112532}#workspace-support button{font-size:12px;padding:4px 9px}#workspace-support [aria-pressed=true]{background:#25798a}#workspace-target{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:360px}.hub-note{font-size:12px;line-height:1.6;color:#accbd4}@media(max-width:700px){#workspace-target{max-width:190px}.workspace-hub .hub-grid{grid-template-columns:1fr}}'+commandSearchStyle;document.head.append(style);
 const bar=document.createElement('div');bar.id='workspace-support';bar.innerHTML='<button data-search>コマンド検索 <small>Ctrl+K</small></button><button data-size>容量を確認</button><button data-profile>印刷条件</button><span>選択：</span><span data-modes></span><span id="workspace-target" role="status"></span><button data-target>対象を強調</button>';(api.anchor.closest('.workspace-tabs')||api.anchor).after(bar);
 const dialogs=[];function dialog(title,html){const d=document.createElement('dialog');d.className='workspace-hub';d.innerHTML='<header><strong>'+title+'</strong><button data-close aria-label="閉じる">×</button></header>'+html;document.body.append(d);d.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();d.close();}});d.addEventListener('keyup',e=>e.stopPropagation());d.querySelector('[data-close]').onclick=()=>d.close();dialogs.push(d);return d;}
 installSpeedPanel(bar,dialog);
 const commands=dialog('コマンド検索',`
  <div class="hub-row">
   <input data-query type="search" role="combobox" aria-label="目的やコマンド名" placeholder="例：箱、ふた、分割、角を丸く" autocomplete="off" aria-controls="command-results" aria-expanded="true" aria-autocomplete="list">
   <select data-category aria-label="作業の種類"></select>
  </div>
  <div class="command-count"><span data-count role="status"></span><button type="button" data-clear-recent hidden>最近の一覧を消去</button></div>
  <div class="hub-results" data-results id="command-results" role="listbox" aria-label="検索結果"></div>
  <div class="command-keys"><span><kbd>↑</kbd> <kbd>↓</kbd> 選択</span><span><kbd>Enter</kbd> 実行</span><span><kbd>Esc</kbd> 閉じる</span></div>`);
 commands.id='workspace-commands';commands.setAttribute('aria-label','コマンド検索');
 const cat=commands.querySelector('[data-category]');for(const text of ['すべて','作図','立体編集','スカルプト','組立','印刷','表示・確認','管理'])cat.add(new Option(text,text));
 const openSearch=installCommandSearch(commands,()=>commandRows(document,type=>api.command(type)));
 bar.querySelector('[data-search]').onclick=openSearch;window.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();e.stopPropagation();openSearch();}},{capture:true});
 const size=dialog('モデルの容量','<p data-status role="status"></p><progress data-progress style="width:100%"></progress><p class="hub-note">形状・履歴・下書きを含む圧縮前の容量です。軽量保存は形状を変えません。</p><div class="hub-row"><button data-refresh>再集計</button><button data-cancel>集計を中止</button><button data-heavy>重い部品を詳しく</button><button data-save>軽量保存</button></div><table><tbody data-rows></tbody></table>');size.id='workspace-capacity';let measuring=0;
 async function measure(){const run=++measuring,source=api.source(),p=size.querySelector('[data-progress]'),status=size.querySelector('[data-status]');size.querySelector('[data-rows]').replaceChildren();status.textContent='容量を集計中…';try{const snapshot=await api.document();const r=await measureProjectSize(snapshot,{current:()=>run===measuring&&size.open&&source===api.source(),progress:(n,total)=>{p.max=total||1;p.value=n;}});if(run!==measuring)return;p.max=r.limit;p.value=r.bytes;status.textContent=(r.bytes/1e6).toFixed(1)+' / '+r.limit/1e6+' MB'+(r.ratio>=.8?' — 容量上限に近づいています':'')+' ／ 保存した版 '+(r.historyBytes/1e6).toFixed(1)+' MB ／ 参考画像など '+(r.imageBytes/1e6).toFixed(1)+' MB';for(const row of r.rows.slice(0,20)){const tr=document.createElement('tr'),name=document.createElement('td'),value=document.createElement('td');name.textContent=row.name;value.textContent=(row.bytes/1e6).toFixed(2)+' MB';tr.append(name,value);size.querySelector('[data-rows]').append(tr);}}catch(e){status.textContent=e.name==='AbortError'?'集計を中止しました。':e.message;}}
 bar.querySelector('[data-size]').onclick=()=>{size.showModal();void measure();};size.querySelector('[data-refresh]').onclick=measure;size.querySelector('[data-cancel]').onclick=()=>{measuring++;size.querySelector('[data-status]').textContent='集計を中止しました。';};size.addEventListener('close',()=>measuring++);size.querySelector('[data-heavy]').onclick=()=>{size.close();document.getElementById('body-complexity-tool')?.click();};size.querySelector('[data-save]').onclick=()=>{size.close();document.getElementById('save-compressed')?.click();};
 const profile=deferredTool('印刷条件',()=>import('./print-profile-dialog.js'),m=>m.printProfileDialog(dialog,api),
  {notify:api.notify,context:api.source});
 bar.querySelector('[data-profile]').onclick=()=>profile.run('open');
 const modes=bar.querySelector('[data-modes]');for(const [mode,text]of [['auto','自動'],['body','部品'],['face','面'],['edge','辺'],['point','点']]){const b=document.createElement('button');b.dataset.mode=mode;b.textContent=text;b.onclick=()=>{const select=document.getElementById('selection-mode');if([...select.options].some(o=>o.value===mode)){select.value=mode;select.dispatchEvent(new Event('change',{bubbles:true}));}};modes.append(b);}
 bar.querySelector('[data-target]').onclick=api.highlight;
 function sync(){const s=api.selection(),target=bar.querySelector('#workspace-target');target.textContent=s.text;target.title=s.text;for(const b of modes.children)b.setAttribute('aria-pressed',String(b.dataset.mode===s.mode));bar.querySelector('[data-target]').disabled=!s.count;const p=getPrintProfile();bar.querySelector('[data-profile]').textContent=p.material+'・'+p.nozzleDiameter+'mm ／ 印刷条件';}
 const timer=setInterval(sync,600);window.addEventListener('pagehide',()=>clearInterval(timer),{once:true});sync();
 return {sync,openSearch};
}
