import {createExport3mfPreview} from './export-3mf-preview.js';
import {comparisonParts,meshBounds} from './export-repair-comparison.js';
import {exportRepairHistory,rememberExportRepair} from './export-repair-state.js';
import {featureEnabled} from './feature-switches.js';
import {stlIssueLabels} from './stl-inspection-view.js';
const dimensions=values=>values?.map(v=>v.toFixed(3)).join(' × ')||'—';
export function createExportRepairUI({getName=id=>id,selectBody,notify}){
 const dialog=document.createElement('dialog');dialog.id='export-repair-review';dialog.innerHTML='<h2>修復前後の比較</h2><p data-summary></p><label>部品<select data-body></select></label><div><button data-view="overlay">変更した面を重ねる</button><button data-view="before">修復前</button><button data-view="after">修復後</button></div><p>橙：除去・変更前の面 ／ 青：追加・変更後の面</p><div data-viewport style="height:360px"></div><p data-metrics></p><p>修復前の体積は、重なりや面の向きに問題がある場合の参考値です。元のモデルは変更しません。</p><div><button data-cancel>取り消す</button><button data-accept class="accent">この修復結果を使う</button></div>';
 dialog.style.cssText='width:min(850px,92vw);max-height:92vh;overflow:auto;background:#14222f;color:#e4f1f4;border:1px solid #426176;border-radius:12px;padding:20px';document.body.append(dialog);
 const q=s=>dialog.querySelector(s),preview=createExport3mfPreview(q('[data-viewport]'));let active=null,timer;
 function draw(){
  const c=active?.result.comparisons[Number(q('[data-body]').value)];if(!c)return;
  const cameraState=active.comparison===c?preview.cameraState():null;active.comparison=c;
  const box=meshBounds(c.after),shift=[(box.lo[0]+box.hi[0])/2,(box.lo[1]+box.hi[1])/2,box.lo[2]];
  const parts=comparisonParts(c,active.mode).map(p=>({...p,vertices:p.vertices.map((v,i)=>v-shift[i%3])}));
  preview.show(parts,undefined,{cameraState});
  const m=c.metrics;q('[data-metrics]').textContent='寸法：'+dimensions(m.beforeSize)+' → '+dimensions(m.afterSize)+' mm ／ 体積：'+m.beforeVolume.toFixed(2)+' → '+m.afterVolume.toFixed(2)+' mm³（'+m.volumePercent.toFixed(2)+'%） ／ 変更前 '+m.removedFaces+' 面・変更後 '+m.addedFaces+' 面';
 }
 function finish(accepted){if(!active)return;const a=active;active=null;clearInterval(timer);dialog.close();preview.clear();a.resolve(accepted&&a.isCurrent());}
 q('[data-body]').onchange=draw;for(const button of dialog.querySelectorAll('[data-view]'))button.onclick=()=>{if(active){active.mode=button.dataset.view;draw();}};
 q('[data-cancel]').onclick=()=>finish(false);q('[data-accept]').onclick=()=>finish(true);dialog.addEventListener('cancel',e=>{e.preventDefault();finish(false);});dialog.addEventListener('close',()=>finish(false));
 async function review(result,{isCurrent=()=>true,required=true}={}){
  if(active)finish(false);if(!isCurrent()||!result.comparisons?.length)return false;
  return new Promise(resolve=>{active={result,isCurrent,resolve,mode:'overlay'};q('[data-body]').replaceChildren(...result.comparisons.map((c,i)=>new Option(getName(c.sourceIds?.[0]||c.id),String(i))));q('[data-summary]').textContent=required?'体積が5%以上変わるか、欠落面を補完します。形状を確認してから保存してください。':'変更した面と寸法・体積を確認できます。';q('[data-accept]').hidden=!required;q('[data-cancel]').textContent=required?'保存を取り消す':'閉じる';dialog.showModal();draw();timer=setInterval(()=>{if(active&&!active.isCurrent())finish(false);},250);});
 }
 const history=document.createElement('dialog');history.id='export-repair-history';history.style.cssText='width:min(760px,92vw);max-height:85vh;overflow:auto;background:#14222f;color:#e4f1f4;border:1px solid #426176;border-radius:12px;padding:20px';document.body.append(history);
 function showHistory(){history.replaceChildren();const heading=document.createElement('h2');heading.textContent='出力検査・修復の履歴';history.append(heading);const rows=exportRepairHistory();if(!rows.length){const p=document.createElement('p');p.textContent='まだ記録がありません。STL・色付き3MFの出力検査後に記録します。';history.append(p);}for(const entry of rows.slice().reverse()){const section=document.createElement('section'),title=document.createElement('h3');title.textContent=(Number.isFinite(Date.parse(entry.at))?new Date(entry.at).toLocaleString('ja-JP'):entry.at)+' ／ '+entry.format.toUpperCase()+' ／ '+(entry.policy==='print'?'印刷優先':'形状維持')+' ／ '+(entry.ok?'検査合格':'未解決あり');section.append(title);for(const row of entry.rows.filter(r=>r.repaired||!r.ok)){const p=document.createElement('p');p.textContent=row.name+'：'+(row.reason||row.issues.map(i=>stlIssueLabels[i.code]||i.code).join('・'))+(row.metrics?' ／ 寸法 '+dimensions(row.metrics.beforeSize)+' → '+dimensions(row.metrics.afterSize)+' mm ／ 体積差 '+(row.metrics.volumePercent||0).toFixed(2)+'%':'');section.append(p);}history.append(section);}const close=document.createElement('button');close.textContent='閉じる';close.onclick=()=>history.close();history.append(close);history.showModal();}
 const button=document.createElement('button');button.id='export-repair-history-open';button.textContent='修復履歴';button.onclick=showHistory;(document.querySelector('#workspace-updates-open')?.parentElement||document.querySelector('header')).append(button);setTimeout(()=>document.querySelector('#workspace-updates-open')?.after(button),0);
 function ai(row){
  if(!featureEnabled('repairAi'))return;
  const targetId=row.modelBodyId||row.id;
  const prompt='出力検査で次の部品に問題が見つかりました。この部品だけを修正してください。他の部品・寸法・色・配置は変更しないでください。\n対象：'+getName(targetId)+'（ID: '+targetId+'）\n'+row.issues.map(i=>(stlIssueLabels[i.code]||i.code)+(i.count?' '+i.count+'件':'')).join('\n')+'\n自動修復：'+(row.autoRepairFailure||'解決できませんでした')+'\n閉じた立体として出力できるように直し、変更はプレビューで確認させてください。';
  selectBody(targetId);const detail={ids:[targetId],prompt,handled:false};window.dispatchEvent(new CustomEvent('forma-export-repair-ai',{detail}));
  if(detail.handled){notify('AIチャットに修正依頼を用意しました。内容を確認して送信してください。');return;}
  const fallback=document.createElement('dialog'),text=document.createElement('textarea'),close=document.createElement('button');text.value=prompt;text.readOnly=true;text.style.cssText='width:600px;max-width:80vw;height:230px';close.textContent='閉じる';close.onclick=()=>{fallback.close();fallback.remove();};fallback.append('AIチャット版で使う部分修正の依頼文',text,close);document.body.append(fallback);fallback.showModal();text.select();
 }
 return {review,compare:(result,isCurrent)=>featureEnabled('repairReview')?review(result,{isCurrent,required:false}):null,ai,record:(report,options)=>rememberExportRepair(report,{...options,name:getName}),showHistory};
}
