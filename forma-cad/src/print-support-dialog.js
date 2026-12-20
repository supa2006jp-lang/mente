import {installSupportGoals} from './print-support-goals.js';
import {installSurfaceTools} from './print-support-surface-tools.js';
import {installFinishing} from './print-support-finishing-view.js';
import {installSupportCoupon} from './print-support-coupon-view.js';
import {createSupportCoverageView} from './print-support-coverage-view.js';
import {createSupportGapComparison,supportComparisonKinds} from './print-support-gap-comparison.js';
import {createSupportBatchPanel,supportBatchPackage,supportHistoryFeature,supportPreviewExportable} from './print-support-batch.js';
import {createSupportClearanceView} from './print-support-clearance-view.js';
import {createSupportContactView} from './print-support-contact-view.js';
import {contactGapVariants} from './print-support-contact-settings.js';
import {savePrintSupport3mf,printSupport3mf} from './print-support-3mf.js';
import * as THREE from 'three';
import {printSupportDefaults,validatePrintSupport} from './print-support.js';
import {printSupportNewDefaults} from './print-support-new-defaults.js';
import {rebuild} from './geometry.js';
import {createSupportRoofView} from './print-support-roof-view.js';
import {createSupportRibView,supportPolicyLegend} from './print-support-rib-view.js';
import {remapRibExclusions,ribExclusionLocations} from './print-support-rib-remap.js';
import {supportPrintSettings} from './print-support-print-settings.js';
import {installSupportAdvice} from './print-support-advice-view.js';
import {installSupportMenu} from './print-support-menu.js';
import {installPrintSupportPresets} from './print-support-presets.js';
import {failureDocument,failureRecord} from './failure-recovery-store.js';
import {printSupportFailureContext,readPrintSupportFailure,supportCalculationLabel,supportRetryLabel} from './print-support-failure.js';
import {cadErrorAdvice} from './cad-error-advice.js';
import {supportExportPartName} from './print-support-preflight.js';
import {installSupportRemoval} from './print-support-removal-view.js';
import {createSupportSliceReview} from './print-support-slice-view.js';
import {supportSliceRepairApplied} from './print-support-slice-repair.js';
import {supportMaterialEstimate} from './print-support-material.js';
import {createSupportFaceView} from './print-support-face-view.js';
import {createSupportHoleView} from './print-support-hole-view.js';
import {cadPosition} from './cad-coordinates.js';
import {createSupportFastPreview} from './print-support-fast-preview.js';
import {cadFaceGroup} from './face-selection.js';
import {compareBridgeWidths} from './print-support-bridges.js';
import {adjustSupportPreview,sameSupportFace,supportAdjustmentFields} from './print-support-adjustments.js';
import {cancelledCadJob} from './cad-steps.js';
import {createSupportAdjustmentPermissions,createSupportAdjustmentReview} from './print-support-adjustment-view.js';
export function createPrintSupportDialog({supportExportName=()=>undefined,getControls=()=>null,scene,host,canvas,camera,meshes,kernel,getFeatures,bodyName,getFace,onStart,apply,applyBatch,notify,fitPreview,download,getSavedExportIds=()=>[],getBodyVisibility=()=>undefined,confirmOutput,recordFailure=(job,error)=>failureRecord({...job,error})}){
 const dialog=document.createElement('dialog');dialog.id='print-support-dialog';dialog.style.cssText='position:fixed;inset:80px 12px auto auto;margin:0;width:355px;max-width:calc(100vw - 48px);max-height:calc(100vh - 135px);overflow:auto;padding:18px;z-index:120;background:#f5fbff;color:#193a50;border:1px solid #83a8b9;border-radius:12px;box-shadow:0 8px 28px #152c4940';
 const fields=[['interfaceLineWidth','上面の接触線の幅',.4,1.5],['interfaceSpacing','上面の線の隙間',.1,1.5],['topContactRimWidth','上面の輪郭の帯の幅',.4,2],['edgeMargin','外周からの余白',.1,2],['sideGap','側壁との横すき間',0,2],['lineWidth','印刷の線幅',.2,1],['wallLines','薄壁の線数',1,8],['roofLayers','薄皮の層数',1,6],['roofSectionLength','分割の間隔の目安',10,60],['roofSeamWidth','分割線の幅',.4,1.2],['tieInterval','横つなぎの高さ間隔',8,60],['wallPitch','薄壁の間隔',2,15],['wallThickness','薄壁の厚み',.4,2],['layerHeight','積層ピッチ',.06,.4],['spacing','支柱の間隔の目安',8,100],['footDiameter','足の直径',6,50],['footThickness','足の厚み',.4,3],['postDiameter','支柱の直径',2,12],['tipDiameter','先端の直径',.6,6],['topGap','上側のすき間',.05,1.5],['bottomGap','土台側のすき間',.05,1.5],['braceDiameter','斜め補強の直径',1,5],['bedZ','ベッド高さ',-10000,10000],['maxSupports','生成する本数の上限',1,36]];
 fields.push(['bottomSkinLayers','底面の薄皮の層数',1,6],['bottomSectionLength','底面の分割間隔',10,60],['bottomSeamWidth','底面の分割線の幅',.4,1.2]);
 fields.push(['bottomInterfaceLineWidth','底面の接触線の幅',.4,1.5],['bottomInterfaceSpacing','底面の線の隙間',.1,1.5],['bottomContactInset','底面の端の逃げ',0,2]);
 fields.push(['filamentDiameter','フィラメント径',1,3.5],['materialDensity','材料の密度',.5,3]);
 fields.push(['fallbackDiameter','補完用の柱径',.8,6]);
 dialog.innerHTML='<form><div style="display:flex;justify-content:space-between"><strong>連結リブサポート</strong><button type="button" data-id="close" aria-label="閉じる">×</button></div><p>下向きの面を、ベッドや下側のモデルから支えます。リブ型では斜面・曲面の高さに合わせて薄壁を作れます。本体とは別ボディで作成します。STLでは普通の形状として扱われ、自動サポートが追加される場合があります。印刷する向きを決めてから追加してください。</p><label>サポートの形<select data-id="style"><option value="walls">リブ型（薄壁）</option><option value="posts">柱型（従来）</option></select></label><label>対象ボディ<select data-id="target"></select></label><label>配置する範囲<select data-id="mode"><option value="auto">平面の下面を自動で探す</option><option value="face">選んだ下面だけ（複数可）</option></select></label><label>支え始める場所<select data-id="baseMode"><option value="bedOrModel">ベッドとモデルの上面</option><option value="bed">ベッドのみ</option></select></label><div data-id="face-row" hidden><button type="button" data-id="pick">下面を選ぶ</button><button type="button" data-id="face-clear">選択をすべて解除</button><small data-id="face-info"></small><div data-id="face-list"></div><small>下面をクリックで追加・解除します。同じボディ内で32面まで選べます。選び終えたら「選択を終了してプレビュー」を押してください。</small></div><div class="support-fields">'+fields.map(([key,label,min,max])=>'<label data-field="'+key+'">'+label+(key==='roofLayers'?' (層)':key==='wallLines'?' (本)':key==='maxSupports'?'':' (mm)')+'<input data-id="'+key+'" type="number" min="'+min+'" max="'+max+'" step="'+(['maxSupports','roofLayers','wallLines'].includes(key)?'1':'any')+'" required></label>').join('')+'</div><label><input type="checkbox" data-id="wallRoof">上面を薄皮でつなぐ</label><small data-id="roof-note"></small><details data-id="roof-removal"><summary>上面の分割線・つまみ</summary><label><input type="checkbox" data-id="roofSeams">薄皮に分割線を入れる</label><small>分割線は薄皮だけに入れ、リブと横つなぎを残します。</small></details><label><input type="checkbox" data-id="wallWindows">中央を窓抜きして節約</label><small data-id="windows-note">根元・上端・横つなぎの接続部を残します。削減率はCAD体積の比較です。実際の使用量と強度・外しやすさはスライスと試し刷りで確認してください。</small><label><input type="checkbox" data-id="wallTies">一定の高さごとに薄壁を横につなぐ</label><label><input type="checkbox" data-id="connectFeet">足同士をつなぐ</label><label><input type="checkbox" data-id="braces">支柱間に斜め補強を入れる</label><label><input type="checkbox" data-id="lockToModel">本体・土台とまとめて移動する</label><p data-id="info" role="status"></p><p data-id="error" role="alert" style="color:#ba4420"></p><div class="editor-actions"><button type="button" data-id="cancel">キャンセル</button><button type="submit" data-id="apply" class="accent" disabled>連結リブサポートを作成</button></div><p data-id="wall-note">横つなぎは薄壁同士をつなぎ、接続部を細くしています。取り外すときは接続部を切り離してください。水平面同士の薄壁は土台に接触します。Bambu Studioでは下の3MFを「プロジェクト」として開いてください。対応範囲だけ自動サポートを除外し、他の箇所の設定は変えません。</p><button type="button" data-id="export3mf" disabled>プレビューを3MF出力（本体＋薄壁）</button><details><summary>印刷時の確認</summary><p>このサポートは通常のモデルとして出力されます。接点のすき間は積層高さに合わせて調整し、スライス後に接点の層と自動サポートとの重なりを確認してください。薄壁型は積層ピッチ0.3 mm・上側のすき間0.3 mmが初期値です。スライサーの積層ピッチと合わせてください。</p><p>本体や別のボディにぶつかる支柱・補強は配置しません。柱型でモデルの上面から支えるときは、下側にも接点のすき間を残します。曲面の下面・土台には対応していません。</p></details></form>';
 const style=document.createElement('style');style.textContent='#print-support-dialog label{display:block;color:#193a50;margin:8px 0}#print-support-dialog input:not([type="checkbox"]),#print-support-dialog select{width:100%;box-sizing:border-box}#print-support-dialog .support-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 10px}#print-support-dialog button{background:#e2f0f7;color:#193a50;border:1px solid #8aaaba;border-radius:6px;padding:8px}#print-support-dialog button.accent{background:#078baa;color:white;border-color:#08778b}#print-support-dialog button:disabled{opacity:.5}#print-support-dialog input[type="checkbox"]{width:auto;display:inline;margin-right:7px}#print-support-dialog .editor-actions{background:transparent;display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}#print-support-dialog [hidden]{display:none!important}#print-support-dialog small{display:block;font-size:12px;line-height:1.5}';dialog.append(style);document.body.append(dialog);const $=id=>dialog.querySelector('[data-id="'+id+'"]');
 const followRow=document.createElement('div');
 followRow.style.cssText='padding:8px 12px 10px;margin:8px 0;border:1px solid #abcbd2;border-radius:7px;background:#eff8fa';
 followRow.innerHTML='<label style="font-weight:600;margin:2px 0 5px"><input type="checkbox" data-id="followSurfaces">斜面・曲面に追従</label><small data-id="follow-guide" style="line-height:1.55"></small><div data-id="follow-status" role="status" style="font-size:12px;color:#11637a;font-weight:600;margin-top:4px"></div>';
 $('style').closest('label').after(followRow);
 const surfaceTools=installSurfaceTools({$,anchor:followRow,canvas,camera,schedule});
 const finishing=installFinishing({$,anchor:followRow,change:key=>{
  stopPicking();if(key==='angleEnabled'||key==='ribAngle')resetStructure();schedule(false,null,[key]);
 }});
 const surfaceDefaults={supportAngle:45,roofTabLength:6,normalGap:false,limitSlope:false,surfaceTabs:false,adaptivePitch:false};
 const surfaceKeys=Object.keys(surfaceDefaults);
 const savedExportPanel=document.createElement('div');
 savedExportPanel.hidden=true;savedExportPanel.style.marginTop='8px';
 savedExportPanel.innerHTML='<div class="editor-actions"><button type="button" class="accent" data-id="export-saved-and-preview-3mf" hidden></button>'+
  '<button type="button" class="accent" data-id="export-saved-3mf"></button></div>'+
  '<label data-id="saved-export-hidden-label" hidden><input type="checkbox" data-id="saved-export-include-hidden" checked><span data-id="saved-export-hidden-text"></span></label>'+
  '<small data-id="saved-export-status" role="status"></small>';
 dialog.querySelector('form').firstElementChild.after(savedExportPanel);
 const savedExportButton=$('export-saved-3mf'),savedExportStatus=$('saved-export-status');
 $('sideGap').title='側壁から端のリブの外側までの距離です。壁に沿う列はこの距離を起点に等間隔に配置します。';
 const savedAndPreviewButton=$('export-saved-and-preview-3mf');
 const includeHidden=$('saved-export-include-hidden');
 $('roof-note').before($('roofLayers').closest('label'));$('roofSeams').closest('label').after($('roofSectionLength').closest('label'),$('roofSeamWidth').closest('label'));
 const legend=document.createElement('div');legend.dataset.id='roof-legend';legend.style.cssText='font-size:12px;line-height:1.7;margin:8px 0';$('roof-note').after(legend);
 const printOptions=document.createElement('div');printOptions.dataset.id='rib-options';printOptions.innerHTML='<label><input type="checkbox" data-id="fitLineWidth">線幅×線数で薄壁の厚みを決める</label><small data-id="print-settings-note"></small><label>薄壁を伸ばす向き<select data-id="wallDirection"><option value="auto">自動</option><option value="x">横方向（X）</option><option value="y">縦方向（Y）</option></select></label><button type="button" data-id="rib-rotate">向きを90°切り替える</button><details data-id="rib-selection"><summary>不要なリブを除外する</summary><button type="button" data-id="rib-pick">画面でリブを除外／復帰</button><button type="button" data-id="rib-reset">除外をすべて解除</button><small data-id="rib-status"></small><div data-id="rib-list" style="max-height:160px;overflow:auto"></div><small>赤い半透明のリブは生成しません。除外したリブごとに3MFの自動サポートを設定できます。除外した範囲の上下の薄皮と、支えが足りない上面の薄皮も省きます。</small></details>';$('wallRoof').closest('label').before(printOptions);$('lineWidth').closest('label').before($('fitLineWidth').closest('label'));
 const edgeLabel=document.createElement('label');edgeLabel.innerHTML='<input type="checkbox" data-id="edgeRibs">開口側の端までリブを配置';const edgeNote=document.createElement('small');edgeNote.dataset.id='edge-ribs-note';edgeNote.textContent='最初と最後のリブを指定した外周の余白まで寄せます。上面・底面の薄皮にも同じ余白を使い、穴の周囲は0.5 mmを保ちます。余白を小さくすると端を支えやすくなりますが、取り外しやすさは試し刷りで確認してください。';$('wallRoof').closest('label').before(edgeLabel,edgeNote);edgeLabel.before($('edgeMargin').closest('label'));
 const exteriorLabel=document.createElement('label');
 exteriorLabel.innerHTML='<input type="checkbox" data-id="skipSmallExterior">外側の小さなリブを省く<small>自動配置では、外へ開いた幅3 mm以下の細い張り出しや、下面まで届かないリブ片を省きます。色分けでは、省いた張り出しを灰色で表示します。</small>';
 const boreLabel=document.createElement('label');
 boreLabel.innerHTML='<input type="checkbox" data-id="skipSmallBores">丸穴・ねじ穴の小片を省く<small>直径8 mm以下の丸穴の底や段差、ねじ穴の入口に残る小さな面と穴の縁の細いリブ片を自動配置で省きます。</small>';
 boreLabel.querySelector('input').defaultChecked=printSupportNewDefaults.skipSmallBores;
 edgeNote.after(exteriorLabel,boreLabel);
 const bottomSkinLabel=document.createElement('label');bottomSkinLabel.innerHTML='<input type="checkbox" data-id="wallBottomSkin">底面も薄皮でつなぐ';const bottomSkinNote=document.createElement('small');bottomSkinNote.dataset.id='bottom-skin-note';bottomSkinLabel.append(bottomSkinNote);legend.after(bottomSkinLabel,$('bottomSkinLayers').closest('label'));$('bottomSkinLayers').setAttribute('step','1');$('bottomSkinLayers').closest('label').firstChild.textContent='底面の薄皮の層数 (層)';$('roofLayers').closest('label').firstChild.textContent='上面の薄皮の層数 (層)';
 const bottomRemoval=document.createElement('details');bottomRemoval.dataset.id='bottom-removal';bottomRemoval.innerHTML='<summary>底面の分割線</summary><label><input type="checkbox" data-id="bottomSeams">底面薄皮に分割線を入れる</label><small>底面の薄皮だけを区切ります。リブ・横つなぎと土台への接触は残します。リブの位置では切れ目が途切れます。</small>';bottomSkinLabel.after(bottomRemoval);bottomRemoval.append($('bottomSectionLength').closest('label'),$('bottomSeamWidth').closest('label'));
 const contact=document.createElement('div');contact.dataset.id='contact-interface';contact.innerHTML='<label><input type="checkbox" data-id="contactLines">薄皮の本体側を線状にして剥がしやすくする</label><label><input type="checkbox" data-id="topContactLines">上面を線状にする</label><label><input type="checkbox" data-id="topContactRim">上面の輪郭を帯で支える</label><small data-id="top-rim-note">外周付近の最上層を細い帯として残し、中央は線状にします。上面の余白と縦すき間は保ちます。幅を広げると接触面積も増えるため、外しやすさは試し刷りで確認してください。</small><label><input type="checkbox" data-id="bottomContactLines">底面を線状にする</label><small data-id="contact-note"></small>';bottomRemoval.after(contact);$('topContactLines').closest('label').after($('interfaceLineWidth').closest('label'),$('interfaceSpacing').closest('label'));$('topContactRim').closest('label').after($('topContactRimWidth').closest('label'));$('bottomContactLines').closest('label').after($('bottomInterfaceLineWidth').closest('label'),$('bottomInterfaceSpacing').closest('label'),$('bottomContactInset').closest('label'));
 const contactTools=document.createElement('details');contactTools.dataset.id='contact-tools';contactTools.innerHTML='<summary>接触層の確認・試験片</summary><label><input type="checkbox" data-id="contact-highlight">接触層を色分けして強調</label><small>ピンク：上面 ／ 青：底面。拡大する面を選べます。</small><div data-id="contact-focus-list"></div><button type="button" data-id="contact-all">すべて表示・元の視点に戻す</button><p data-id="trial-chart"></p><button type="button" data-id="trial-export">比較試験片3種類を3MF出力</button><small>上下の薄皮を付けた小さなコの字です。上下面のオン・オフ、線幅、上面の輪郭の帯、底面の端の逃げ、積層ピッチ、縦すき間を引き継ぎ、リブ間隔は8 mmに固定します。A／B／Cは本体前側の溝1／2／3本で区別します。元のモデルは変更しません。</small>';contact.after(contactTools);
 const strength=document.createElement('div');strength.dataset.id='strength-status';$('wallTies').closest('label').after(strength);const autoLabel=document.createElement('label');autoLabel.innerHTML='<input type="checkbox" data-id="autoReinforce">高さ・壁厚に応じて横つなぎを増やす';$('wallTies').closest('label').after(autoLabel,$('tieInterval').closest('label'),strength);
 const material=document.createElement('details');material.dataset.id='material-estimate';material.innerHTML='<summary>フィラメント量の概算</summary><p data-id="material-info"></p><small>CAD体積を全充填した場合の換算です。材料の密度は製品仕様に合わせて変更してください。実際の使用量・時間は、インフィル・壁数・流量などを設定したスライサーで確認してください。</small>';$('info').before(material);material.querySelector('summary').after($('filamentDiameter').closest('label'),$('materialDensity').closest('label'));$('materialDensity').closest('label').firstChild.textContent='材料の密度 (g/cm³)';
 const failurePanel=document.createElement('div');failurePanel.dataset.id='support-failure';failurePanel.hidden=true;failurePanel.innerHTML='<small data-id="failure-note">失敗時のモデルと設定を記録しました。上部の「失敗時の記録」からも復元できます。</small><small data-id="failure-calculation" role="status" hidden></small><button type="button" data-id="failure-save">失敗時のモデルと設定を保存</button>';$('error').after(failurePanel);
 const retry=document.createElement('button');retry.type='button';retry.dataset.id='preview-retry';retry.textContent='この設定でプレビュー';retry.hidden=true;$('info').before(retry);
 const autoSettings=document.createElement('div');
 autoSettings.innerHTML='<label><input type="checkbox" data-id="auto-adjust" checked>作成できる設定に自動調整</label>'+
  '<small data-id="auto-adjust-status" role="status"></small><button type="button" data-id="auto-adjust-undo" hidden>自動調整前の設定に戻す</button>';
 $('baseMode').closest('label').after(autoSettings);
 const columnSettings=document.createElement('div');
 columnSettings.innerHTML='<label><input type="checkbox" data-id="fallbackPosts">リブを置けない下面を柱型で補う</label><small data-id="column-status" role="status"></small>'+
  '<label><input type="checkbox" data-id="fillGaps">同じ下面の支え不足を自動補完</label><small data-id="gap-fill-status" role="status"></small>';
 autoSettings.after(columnSettings);
 $('fallbackPosts').closest('label').after($('fallbackDiameter').closest('label'));
 const adjustmentPermissions=createSupportAdjustmentPermissions(autoSettings,()=>{
  if(dialog.open&&$('auto-adjust').checked)schedule();
 });
 const adjustmentReview=createSupportAdjustmentReview({anchor:autoSettings,scene,host,bodyName,fitPreview,
  onPreview:previewTrial,onAdopt:adoptTrial,async loadFace(selection){
  const entry=batching()?batchEntries.get(selection.bodyId):cached;
  const row=entry?.result?.supportPreview?.coverage?.find(item=>sameSupportFace(item.selection,selection));
  if(row)return row.face;
  const result=await kernel.run(history,{type:'printSupportFaces',style:'posts',target:selection.bodyId,
   faces:[selection],bedZ:0,topGap:0},{document:original});
  return result.selectedFaces[0];
 }});
 let autoAdjustment=null,trialPreview=null;
 const previewHint=document.createElement('small');previewHint.hidden=true;$('info').after(previewHint);
 const exportState=document.createElement('div');exportState.dataset.id='export-state';exportState.setAttribute('role','status');exportState.style.cssText='padding:10px;border:1px solid #8aaaba;border-radius:6px;margin:10px 0';$('export3mf').before(exportState);
 const autoFaceButton=document.createElement('button');
 autoFaceButton.type='button';autoFaceButton.dataset.id='auto-support-faces';autoFaceButton.hidden=true;
 exportState.before(autoFaceButton);
 const reviewExport=document.createElement('button');
 reviewExport.type='button';reviewExport.dataset.id='review3mf';reviewExport.textContent='3MFの出力対象を確認';
 $('export3mf').before(reviewExport);
 const policyPanel=document.createElement('div');
 policyPanel.innerHTML='<label><input type="checkbox" data-id="rib-print-policies">3MFのサポート範囲を色分け</label><small data-id="rib-policy-legend"></small>';
 exportState.after(policyPanel);
 for(const {key,label,color} of supportPolicyLegend){
  const entry=document.createElement('span');entry.dataset.policy=key;entry.style.cssText='display:inline-block;margin:0 10px 4px 0';
  const swatch=document.createElement('span');swatch.style.cssText='display:inline-block;width:.8em;height:.8em;margin-right:.3em;border-radius:2px;background:'+color;
  entry.append(swatch,label);$('rib-policy-legend').append(entry);
 }
 $('rib-print-policies').onchange=()=>controls();
 const quick=document.createElement('button');quick.id='print-support-selected-face';quick.type='button';quick.textContent='この下面に連結リブサポート';quick.hidden=true;quick.style.cssText='pointer-events:auto;width:100%;margin-top:6px;background:#e2f7fb;color:#17475a;border-color:#79b1c8';document.getElementById('measurement').append(quick);
 let original=null,history=null,editing=null,id=null,selectedFaces=[],selectionBusy=false,revision=0,timer=null,inflight=false,busy=false,picking=false,cached=null,preview=null,hidden=[],fitted=false,exportFocus=false;
 let trialBusy=false,excludedRibs=[],excludedRibBlockers=[],ribPicking=false,lastFailure=null,materialInvalid=false,restoredBatch=null;
 const ribUndo=[],ribRedo=[];
 const planPanel=document.createElement('details');
 planPanel.dataset.id='rib-layout-plans';
 planPanel.innerHTML='<summary>リブ配置を比較</summary><small data-id="rib-active-offset"></small><small>橋渡し幅・リブ本体の材料量・横方向の空きの概算です。リブ片の除外、薄皮、補強は採用後の精密プレビューで確認します。</small><button type="button" data-id="rib-compare">配置案を比較</button><div data-id="rib-plan-list"></div>';
 $('rib-rotate').after(planPanel);
 let wallOffset=0,layoutPlans=[];
 $('rib-compare').onclick=()=>{
  try{
   layoutPlans=fastView.compare(validatePrintSupport(completeSpec()));
   showLayoutPlans();
  }catch(error){$('error').textContent=error.message;}
 };
 let ribLayout=[],ribLayoutTarget=null,remapPending=false,ribReview=[],reviewSource=null,ribBatch=false,ribBatchSelection=new Set();
 const ribEditControls=document.createElement('div');
 ribEditControls.innerHTML='<button type="button" data-id="rib-undo">除外を元に戻す</button> <button type="button" data-id="rib-redo">除外をやり直す</button><div data-id="rib-review" role="status"></div>';
 $('rib-reset').after(ribEditControls);
 const ribBatchControls=document.createElement('div');
 ribBatchControls.innerHTML='<button type="button" data-id="rib-batch">複数のリブを選択</button><div data-id="rib-batch-actions"><small data-id="rib-batch-count" role="status"></small><button type="button" data-id="rib-exclude-selected">選択を除外</button> <button type="button" data-id="rib-restore-selected">選択を復帰</button> <button type="button" data-id="rib-cancel-selection">選択を解除</button></div>';
 $('rib-pick').after(ribBatchControls);
 let faceOverrides=new Map(),batchEntries=new Map(),batchIds=new Map(),batchAdjustments=new Map(),batchGroup,targetCount=0,batchPending=false;
 const batchPanel=createSupportBatchPanel({anchor:$('target').closest('label'),bodyName,onChange:()=>schedule(),onRetry:()=>schedule(true),
  onAdjust(target,values){
   const before=batchPending?[]:currentBatch(),fields=changedFields(batchAdjustments.get(target),values);
   batchAdjustments.set(target,values);batchEntries.delete(target);schedule(false,null,fields,before);
  }});
 const batchAvailable=()=>!editing&&targetCount>1&&$('style').value==='walls'&&$('mode').value==='auto';
 const batching=()=>batchAvailable()&&batchPanel.selected.size>0;
 const currentBatch=()=>[...batchPanel.selected].map(target=>batchEntries.get(target)).filter(entry=>entry?.result);
 const batchExportCount=()=>currentBatch().filter(supportPreviewExportable).length;
 const overridesFor=target=>faceOverrides.get(target)||[];
 let changeBaseline=null;
 const supportComparison=createSupportGapComparison({anchor:previewHint,scene,onRestore:value=>{
  $('sideGap').value=value;resetStructure();schedule();
 }});
 function changedFields(before={},after={}){
  return [...new Set([...Object.keys(before),...Object.keys(after)])].filter(key=>before[key]!==after[key]);
 }
 function updateSupportComparison(entries){
  if(!changeBaseline)return;
  if(!entries.length){supportComparison.fail();return;}
  try{supportComparison.show(changeBaseline,entries);}
  catch(error){supportComparison.fail();console.warn('変更前後の比較を表示できませんでした',error);}
 }
 const comparisonPanel=document.createElement('div');
 comparisonPanel.dataset.id='rib-reinforcement-comparison';
 comparisonPanel.innerHTML='<strong>補強前後の比較</strong><small data-id="rib-comparison-summary" role="status"></small><button type="button" data-id="rib-comparison-before">補強前</button> <button type="button" data-id="rib-comparison-after">補強後</button> <button type="button" data-id="rib-comparison-undo">補強を元に戻す</button>';
 comparisonPanel.hidden=true;
 $('info').after(comparisonPanel);
 let reinforcementComparison=null;
 $('rib-comparison-before').onclick=()=>setComparisonView(true);
 $('rib-comparison-after').onclick=()=>setComparisonView(false);
 $('rib-comparison-undo').onclick=()=>{
  if(busy||inflight||batchPending||!reinforcementComparison)return;
  if(reinforcementComparison.undoDepth&&ribUndo.length===reinforcementComparison.undoDepth){
   restoreRibEdit(ribUndo,ribRedo);return;
  }
  const {target,overrides}=reinforcementComparison;
  faceOverrides.set(target,overrides);resetStructure();schedule();
 };
 const coverageView=createSupportCoverageView({anchor:exportState,host,canvas,camera,scene,bodyName,onSave(row,values,message,comparisonBands){
  const target=row.selection.bodyId;
  const same=selection=>JSON.stringify(selection.point)===JSON.stringify(row.selection.point);
  const rows=overridesFor(target).filter(entry=>!same(entry.selection));
  const settings=Object.fromEntries(Object.entries(values).filter(([key,value])=>['noSupport','allowAutoSupport','localRibs','ribWidths'].includes(key)?value?.length:key==='edgeAssist'?value===true:value!=null));
  if(Object.keys(settings).length)rows.push({selection:row.selection,...settings});
  try{validatePrintSupport({...spec(),target,mode:'auto',faceOverrides:rows});}
  catch(error){$('error').textContent=error.message;return;}
  const previous=overridesFor(target).find(entry=>same(entry.selection));
  const before=(batching()?batchEntries.get(target):cached)?.result;
  const comparison=comparisonBands?.length&&before?.analysis.printSupport.material?{
   target,row,before,areas:comparisonBands,overrides:overridesFor(target)
  }:null;
  if($('target').value===target&&['noSupport','allowAutoSupport','localRibs'].some(key=>JSON.stringify(previous?.[key])!==JSON.stringify(settings[key])))rememberRibEdit();
  if(comparison&&$('target').value===target)comparison.undoDepth=ribUndo.length;
  const placementChanged=['noSupport','wallPitch','wallThickness','topGap','bottomGap','edgeAssist','localRibs','wallBottomSkin'].some(key=>JSON.stringify(previous?.[key])!==JSON.stringify(settings[key]));
  if(placementChanged||$('target').value!==target)resetStructure();
  faceOverrides.set(target,rows);$('target').value=target;
  schedule(false,comparison,changedFields(previous,settings));
  if(message)notify(message);
 },onReset(target){
  if($('target').value===target)rememberRibEdit();
  const fields=overridesFor(target).flatMap(Object.keys);
  faceOverrides.delete(target);resetStructure();schedule(false,null,fields);
 }});
 autoFaceButton.onclick=()=>coverageView.showAutoFaces();
 const faceView=createSupportFaceView({scene,host,meshes,camera});
 let holeTarget=null;
 const holeOpenings=new Map();
 const holeView=createSupportHoleView({anchor:boreLabel,scene,host,canvas,camera,bodyName,onStart:beginHolePick,onFinish:finishHolePick});
 function pickingObjects(){
  return [faceView.pickMesh,...[...meshes.values()].filter(mesh=>mesh.visible)].filter(Boolean);
 }
 const ribView=createSupportRibView({host,canvas,camera,onToggle:pickRib});
 const roofView=createSupportRoofView({host,canvas,camera,onSelect(sectionId){if(!dialog.open||busy)return;roofView.setSelected(sectionId);controls();}});
 const contactView=createSupportContactView({scene,host,camera,fitPreview,getControls});
 const clearRibHover=()=>ribView.hover(null);
 canvas.addEventListener('pointerleave',()=>{clearRibHover();if(holeTarget)holeView.hover(null);});
 canvas.addEventListener('pointermove',event=>{
  if(holeTarget){holeView.hover(event.buttons?null:event,pickingObjects());return;}
  if(!cached||busy||picking||coupon.picking||surfaceTools.picking||contactView.active||removal.active||reinforcementComparison?.showBefore||host.hasAttribute('data-support-zone-picking')||event.buttons){clearRibHover();return;}
  ribView.hover(ribView.pick(event,{near:false,reviewOnly:ribReview.length>0}));
 });
 const clearanceView=createSupportClearanceView({anchor:$('info'),host,camera});
 const fastView=createSupportFastPreview({scene,host});let activeRun=null,pendingPreview=null;
 const ray=new THREE.Raycaster(),keys=fields.map(([key])=>key),toggles=['followSurfaces','topContactRim','topContactLines','bottomContactLines','contactLines','bottomSeams','wallBottomSkin','edgeRibs','skipSmallExterior','skipSmallBores','fallbackPosts','fillGaps','fitLineWidth','wallRoof','roofSeams','wallWindows','wallTies','autoReinforce','connectFeet','braces','lockToModel'];
 function removalState(){
  if(!dialog.open||trialPreview||materialInvalid||inflight||batchPending)return null;
  const ready=batching()?currentBatch():cached?[cached]:[];
  const entries=ready.flatMap(({input,result})=>result.outputs.map(output=>({
   target:input.target,result,output:result.supportPackage?.bodies.find(body=>body.id===output.id)||output,brep:output.brep,wallThickness:input.wallThickness,bedZ:input.bedZ,cutCount:input.supportCuts?.length||0,
  })));
  return entries.length?{entries,history,preview,...(!batching()?{applyCuts:surfaceTools.addCuts,cutWidth:$('cut-width').valueAsNumber}:{})}:null;
 }
 const removal=installSupportRemoval({anchor:material,host,scene,meshes,kernel,bodyName,getState:removalState,onChange:controls});
 const sliceReview=createSupportSliceReview({anchor:$('export3mf'),scene,host,kernel,fitPreview,bodyName,onChange:controls,
  previewRepair:previewSliceRepair,adoptRepair:adoptSliceRepair,getEntries(){
  if(!dialog.open||inflight||batchPending||getFeatures()!==original)return [];
  return (batching()?currentBatch():cached?[cached]:[]).filter(supportPreviewExportable);
 }});
 function applyRibSettings(patch){
  const before=spec();
  stopPicking();resetStructure();
  for(const [name,value]of Object.entries(patch)){
   const el=$(name);if(!el)throw Error('設定欄が見つかりません。'+name);
   el[el.type==='checkbox'?'checked':'value']=value;
  }
  alignWidth();schedule(false,null,changedFields(before,spec()));
 }
 const goals=installSupportGoals({$,anchor:followRow,apply:applyRibSettings});
 const coupon=installSupportCoupon({$,anchor:followRow,host,canvas,camera,scene,meshes,download,fitPreview,applySettings:applyRibSettings,
  state:()=>({preview,input:cached?.input,trial:trialPreview?.kind==='coupon'?trialPreview:null}),
  stopPick:surfaceTools.end,show:trial=>{trialPreview=trial;controls();},restore:()=>{
   const refit=trialPreview?.comparison;clearTrialPreview();controls();
   if(refit&&preview)fitPreview(new THREE.Box3().setFromObject(preview));
  },
  async run(spec){
   if(!canExportPreview()||batching())return;
   const current=previewOutputIsCurrent();busy=true;trialBusy=true;controls();
   try{const data=await kernel.run(history,spec,{document:original});if(current())return data;}
   finally{if(current()){busy=false;trialBusy=false;controls();}}
  },
  async save(exportFile){
   if(busy||trialPreview?.kind!=='coupon')return;
   const current=previewOutputIsCurrent();busy=true;controls();
   try{if(await exportFile(current))notify(trialPreview?.comparison?'比較用の3種類を1枚の3MFに出力しました':'実モデルの試験片を3MF出力しました');}
   catch(error){if(current())$('coupon-status').textContent=error.message;}
   finally{if(current()){busy=false;controls();}}
  }
 });
 $('cut-pick').addEventListener('click',coupon.end);
 function clear(){coupon.clear();surfaceTools.clear();clearTrialPreview();sliceReview.reset();autoFaceButton.hidden=true;adjustmentReview.clearFocus();coverageView.clear();clearanceView.clear();contactView.clear();fastView.clear();removal.reset();faceView.clear();ribView.clear();roofView.clear();$('roof-legend').replaceChildren();for(const [mesh,visible]of hidden)mesh.visible=getBodyVisibility(mesh.userData.bodyId)??visible;hidden=[];if(preview){scene.remove(preview);preview.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});preview=null;}delete host.dataset.printSupport;delete host.dataset.supportExportStatus;exportState.replaceChildren();}
 function invalidate({preserveWorker=false}={}){
  advice.clear();
  revision++;batchPending=false;clearTimeout(timer);pendingPreview=null;
  if(inflight||selectionBusy||trialBusy){
   if(preserveWorker&&inflight&&!selectionBusy&&!trialBusy)activeRun?.supersede?.();
   else{activeRun=null;kernel.reset();inflight=false;selectionBusy=false;trialBusy=false;}
  }
  cached=null;supportComparison.clear();adjustmentReview.clear();clear();$('apply').disabled=true;
  return revision;
 }
 function queuePreview(calculate){
  timer=setTimeout(()=>{if(inflight)pendingPreview=calculate;else calculate();},450);
 }
 function startPreview(request){
  const job={request,supersede:null};
  activeRun=job;inflight=true;
  return job;
 }
 function finishPreview(job,isBatch=false){
  if(activeRun!==job)return;
  activeRun=null;inflight=false;
  if(isBatch&&job.request===revision)batchPending=false;
  const next=pendingPreview;pendingPreview=null;
  if(dialog.open){if(next)next();else controls();}
 }
 function stopPicking(){
  faceView.endPick();picking=false;
  if(holeTarget){holeTarget=null;holeView.end();}
 }
 function finishHolePick(changed){
  stopPicking();
  if(changed)resetStructure();
  schedule();
 }
 function resolvedHoles(target){
  const entry=batching()?batchEntries.get(target):cached;
  return entry?.input.target===target?entry.result?.analysis.printSupport.holeProtections:null;
 }
 async function beginHolePick(target,index){
  if(busy||picking||selectionBusy||!target||removal.active)return;
  const opening=index===undefined?null:resolvedHoles(target)?.[index];
  ribPicking=false;endRibBatch();ribView.setDisplay();
  const request=invalidate({preserveWorker:true});
  try{
   faceView.beginPick(history,target,editing?.id);
   picking=true;holeTarget=target;holeView.open(target,index,opening);
   $('info').textContent=$('error').textContent='';
   if(index!==undefined){controls();return;}
   selectionBusy=true;controls();
   let openings=holeOpenings.get(target);
   if(!openings){
    const result=await kernel.run(history,{type:'printSupportHoleOpenings',target});
    if(request!==revision||!dialog.open||holeTarget!==target||getFeatures()!==original)return;
    openings=result.openings;holeOpenings.set(target,openings);
   }
   holeView.showOpenings(openings);
  }catch(error){
   if(request===revision&&dialog.open){
    selectionBusy=false;stopPicking();schedule();holeView.message(error.message);
   }
  }finally{
   if(request===revision){selectionBusy=false;controls();}
  }
 }
 function close(){changeBaseline=null;reinforcementComparison=null;comparisonPanel.hidden=true;batchEntries.clear();stopPicking();holeView.reset('');holeOpenings.clear();endRibBatch();ribPicking=false;ribView.setDisplay();invalidate();busy=false;if(dialog.open)dialog.close();}
 const savedExportIds=visibleOnly=>dialog.open&&original===getFeatures()?getSavedExportIds(visibleOnly):[];
 function previewOutputs(){
  const entries=batching()?currentBatch():cached?[cached]:[];
  return entries.filter(supportPreviewExportable).map(({input,result})=>({id:input.id,target:input.target,pkg:result.supportPackage}));
 }
 function newSupportPreviews(){
  if(editing||batchPending||picking||removal.active||trialPreview||materialInvalid||ribPicking||ribBatch||ribReview.length)return [];
  return previewOutputs();
 }
 function syncSavedExport(){
  const total=savedExportIds(false).length;
  savedExportPanel.hidden=!total;
  if(!total)return;
  const visible=savedExportIds(true).length,hiddenCount=total-visible;
  const count=includeHidden.checked?total:visible;
  const previews=count?newSupportPreviews().length:0;
  savedExportButton.disabled=busy||picking||removal.active||!count;
  savedExportButton.classList.toggle('accent',!previews);
  savedAndPreviewButton.hidden=!previews;
  savedAndPreviewButton.disabled=savedExportButton.disabled;
  if(previews)savedAndPreviewButton.textContent='作成済み＋プレビューを一括3MF出力（'+(count+previews)+'件）';
  $('saved-export-hidden-label').hidden=!hiddenCount;
  $('saved-export-hidden-text').textContent='非表示のリブも含める（'+hiddenCount+'件）';
  const label='設定済みのリブと本体を一括3MF出力（'+count+'件）';
  if(savedExportButton.textContent!==label)savedExportButton.textContent=label;
 }
 includeHidden.onchange=()=>{savedExportStatus.textContent='';syncSavedExport();};
 function confirmSavedSelection(includePreview){
  if(busy||picking||removal.active)return;
  const ids=savedExportIds(!includeHidden.checked);
  if(!ids.length)return;
  const previews=includePreview?newSupportPreviews():[];
  if(includePreview&&!previews.length)return;
  const snapshot=original,request=revision;
  const current=()=>dialog.open&&request===revision&&getFeatures()===snapshot;
  confirmOutput({original:snapshot,ids,previews,isCurrent:current,run:pkg=>saveSavedSelection(pkg,current,request)});
 }
 async function saveSavedSelection(pkg,current,request){
  if(!current()||busy)return;
  busy=true;controls();savedExportStatus.textContent='一括3MFを準備しています…';
  try{
   const saved=await savePrintSupport3mf(pkg,download,current,supportExportName());
   if(current())savedExportStatus.textContent=saved?'現在の配置で一括3MFを出力しました。':'';
  }catch(error){
   if(current())savedExportStatus.textContent=error.code==='cancelled'?'':'一括3MFを保存できませんでした。'+error.message;
  }finally{if(dialog.open&&request===revision){busy=false;controls();}}
 }
 savedAndPreviewButton.onclick=()=>confirmSavedSelection(true);
 savedExportButton.onclick=()=>confirmSavedSelection(false);
 const skinAvailable=key=>$(key).checked||overridesFor($('target').value).some(row=>row[key]===true);
 function controls(){const walls=$('style').value==='walls',roof=walls&&skinAvailable('wallRoof');$('sideGap').closest('label').hidden=!walls;$('roof-removal').hidden=!roof;$('roofSeams').closest('label').hidden=!roof;for(const key of ['roofSectionLength','roofSeamWidth'])$(key).closest('label').hidden=!roof||!$('roofSeams').checked;$('wallRoof').closest('label').hidden=!walls;$('roofLayers').closest('label').hidden=!walls||!$('wallRoof').checked;$('roof-note').hidden=!walls||!$('wallRoof').checked;$('roof-note').textContent='厚さ '+Number((Number($('roofLayers').value)*Number($('layerHeight').value)).toFixed(4))+' mm。本体との上側のすき間は維持し、両端のリブの間だけをつなぎます。';$('wallWindows').closest('label').hidden=!walls;$('windows-note').hidden=!walls;$('wallTies').closest('label').hidden=!walls;$('tieInterval').closest('label').hidden=!walls||!$('wallTies').checked;for(const key of ['edgeMargin','wallPitch','wallThickness','layerHeight'])$(key).closest('label').hidden=!walls;for(const key of ['spacing','footDiameter','postDiameter','tipDiameter','bottomGap','braceDiameter','maxSupports'])$(key).closest('label').hidden=walls;$('braces').closest('label').hidden=walls;$('wall-note').hidden=$('export3mf').hidden=!walls;for(const el of dialog.querySelectorAll('input,select,button'))el.disabled=busy;$('apply').disabled=busy||!cached;$('export3mf').disabled=busy||!cached?.result.supportPackage?.complete;$('face-row').hidden=$('mode').value!=='face';$('braceDiameter').disabled=busy||!$('braces').checked;$('bottomGap').disabled=busy||$('baseMode').value==='bed';faceControls();placementControls(roof);ribControls(walls,roof);presets.sync(busy);failurePanel.hidden=!lastFailure;exportControls();improvementControls(walls);exteriorLabel.hidden=!walls||$('mode').value!=='auto';
  const following=walls&&$('followSurfaces').checked;
  const normalGap=following&&$('normalGap').checked;
  followRow.hidden=!walls;
  $('mode').options[0].textContent=following?'下向きの面を自動で探す':'平面の下面を自動で探す';
  $('follow-guide').textContent=following?'面に沿ってリブの高さを変え、'+(normalGap?'面に垂直な':'上下方向の')+'すき間を保ちます。「ベッドとモデルの上面」では、土台の斜面をクリックして真上の下面を選べます。':'水平な下面だけにリブを作ります。';
  finishing.sync(walls,cached?.result.analysis.printSupport,busy);
  const surfaces=cached?.result.analysis.printSupport.following?.filter(row=>row.angle!==0||row.base)||[];
  $('follow-status').textContent=following&&surfaces.length?'追従 '+surfaces.length+'面 ／ リブ '+surfaces.reduce((s,row)=>s+row.ribs,0)+'枚 ／ '+(normalGap?'面に垂直':'上下方向')+' ／ 上 '+[...new Set(surfaces.map(s=>s.topGap))].join('・')+' mm'+(surfaces.some(s=>s.base)?'・土台側 '+[...new Set(surfaces.filter(s=>s.base).map(s=>s.bottomGap))].join('・')+' mm':''):'';
  surfaceTools.sync({walls,following,roof,batch:batching(),blocked:busy||inflight||picking||removal.active||ribPicking||ribBatch||!!trialPreview||contactView.active});
  boreLabel.hidden=exteriorLabel.hidden;
  autoSettings.hidden=!walls;
  columnSettings.hidden=!walls;
  const useColumns=walls&&($('fallbackPosts').checked||$('fillGaps').checked);
  $('fallbackDiameter').closest('label').hidden=!useColumns;
  $('bottomGap').closest('label').hidden=walls&&!((useColumns||following)&&$('baseMode').value==='bedOrModel');
  const columns=(batching()?currentBatch():cached?[cached]:[]).map(entry=>entry.result.analysis.printSupport.columnFallback).filter(Boolean);
  const columnCount=columns.reduce((sum,stats)=>sum+stats.count,0);
  $('column-status').textContent=columnCount?columnCount+'本を配置 ／ '+columns.reduce((sum,stats)=>sum+stats.faces,0)+'面を補完':
   $('fallbackPosts').checked&&columns.length?'補完した柱はありません。':'';
  const fills=(batching()?currentBatch():cached?[cached]:[]).map(entry=>entry.result.analysis.printSupport.gapFill).filter(Boolean);
  const totals=fills.reduce((sum,stats)=>({ribs:sum.ribs+stats.ribs,columns:sum.columns+stats.columns,faces:sum.faces+stats.faces}),{ribs:0,columns:0,faces:0});
  $('gap-fill-status').textContent=totals.faces?totals.faces+'面を補完 ／ 短いリブ '+totals.ribs+'枚・柱 '+totals.columns+'本':
   fills.length?'指定の条件で追加できる補完はありません。':'';
  $('auto-adjust').disabled=busy||picking;
  $('auto-adjust-undo').hidden=!autoAdjustment;
  adjustmentPermissions.controls({enabled:walls&&$('auto-adjust').checked,disabled:busy||picking});
  const batch=batching();
  batchPanel.sync({available:batchAvailable(),disabled:busy||picking,entries:batchEntries,calculating:batch&&batchPending,adjustments:batchAdjustments});
  holeView.sync({enabled:walls,locked:busy||selectionBusy||picking&&!holeTarget||removal.active||!!trialPreview||sliceReview.checking,
   batchTargets:batch?[...batchPanel.selected]:[],activeTarget:$('target').value,resolve:resolvedHoles});
  const coverageTarget=$('target').value;
  coverageView.controls({available:walls,blocked:busy||picking||inflight||batchPending,masked:removal.active||ribPicking||ribBatch||contactView.active||!!ribReview.length,
   activeTarget:coverageTarget,hasOverrides:overridesFor(coverageTarget).length>0});
  comparisonControls();
  const blocked=busy||picking||inflight||batchPending;
  const masked=removal.active||ribPicking||ribBatch||contactView.active||!!ribReview.length;
  goals.sync(walls,busy||masked||picking||!!trialPreview||sliceReview.checking);
  coupon.sync(walls&&!batch,blocked||masked||!!trialPreview&&trialPreview.kind!=='coupon'||sliceReview.checking||!cached?.result.supportPreview?.exportStatus?.ok);
  sliceReview.panel.hidden=!walls;
  sliceReview.sync(blocked||masked||!!trialPreview,!blocked&&!masked&&trialPreview?.kind==='slice');
  if(masked)sliceReview.clearFocus();
  adjustmentReview.controls(blocked||masked);
  $('auto-adjust-undo').disabled=blocked||masked||!!trialPreview;
  autoFaceButton.disabled=blocked||masked;
  supportComparison.controls({blocked,masked});
  $('target').disabled=busy||batch;
  $('apply').textContent=batch?'成功分をまとめて作成（'+currentBatch().length+'）':editing?'変更を適用':'連結リブサポートを作成';
  $('export3mf').textContent=batch?'成功分をまとめて3MF出力（'+batchExportCount()+'）':'プレビューを3MF出力（本体＋薄壁）';
  if(batch){
   $('apply').disabled=busy||picking||batchPending||removal.active||!currentBatch().length;
   $('export3mf').disabled=busy||picking||batchPending||removal.active||!batchExportCount();
   contactTools.hidden=true;
   const count=batchExportCount();
   exportState.dataset.state=count&&!batchPending?'ready':batchPending?'checking':'unavailable';
   exportState.textContent=batchPending?'3MF：対象ごとに検査中…':count?'3MF出力可能：'+count+'ボディ。出力可能な対象・リブと必要な土台をまとめます。':'3MF出力可能なボディはありません。';
  }
  // Leave the trial output controls unobstructed by the full-model footer.
  $('apply').parentElement.style.position=trialPreview?.kind==='coupon'?'static':'';
  if(trialPreview||sliceReview.checking){
   for(const control of [$('apply'),$('export3mf'),$('rib-pick'),$('rib-batch'),$('contact-highlight'),$('trial-export')])control.disabled=true;
  }
  reviewExport.hidden=!walls;
  reviewExport.disabled=$('export3mf').disabled||picking;
  menu.sync({walls,forceDetail:batch||masked||!!holeTarget||!!trialPreview&&trialPreview.kind!=='coupon'||sliceReview.checking,
   locked:busy||picking||!!trialPreview||surfaceTools.picking||coupon.picking,
   analysis:cached?.result.analysis.printSupport,overrides:overridesFor(coverageTarget).length>0});
  advice.sync(!walls||batch||blocked||masked||!!trialPreview||surfaceTools.picking||coupon.picking||sliceReview.checking);
  syncSavedExport();
 }
 function comparisonControls(){
  const state=reinforcementComparison;
  comparisonPanel.hidden=!state;
  if(!state)return;
  const after=(batching()?batchEntries.get(state.target):cached)?.result;
  const row=after?.supportPreview?.coverage?.find(item=>item.selection.bodyId===state.target&&
   item.selection.point.every((v,i)=>Math.abs(v-state.row.selection.point[i])<1e-5));
  const spans=compareBridgeWidths({axis:state.row.bridges.axis,areas:state.areas},row?.bridges);
  const ready=!!after&&!!spans;
  $('rib-comparison-before').disabled=$('rib-comparison-after').disabled=!ready||busy||inflight||batchPending||picking||ribPicking||ribBatch||removal.active||contactView.active;
  if(state.showBefore&&$('rib-comparison-before').disabled)setComparisonView(false);
  $('rib-comparison-undo').disabled=busy||inflight||batchPending;
  if(!ready){
   $('rib-comparison-summary').textContent=inflight||batchPending?'補強後の精密プレビューを計算中…':'補強後の幅を比較できません。形状や計算結果を確認してください。';
   return;
  }
  const a=after.analysis.printSupport.material,b=state.before.analysis.printSupport.material;
  const delta=Number((a.lengthM-supportMaterialEstimate(b.volume,a).lengthM).toFixed(3));
  const mm=value=>Number(value.toFixed(1))+' mm';
  $('rib-comparison-summary').textContent='選んだ区間の最大幅 '+mm(spans.before)+' → '+mm(spans.after)+'（目安） ／ フィラメント '+(delta>0?'+':'')+delta+' m（CAD体積から概算）';
  if(state.after!==after){
   state.after=after;
   setComparisonView(false);
  }
 }
 function setComparisonView(before){
  const state=reinforcementComparison;
  if(!state?.after||!preview)return;
  state.showBefore=before;
  if(before&&!state.ghost){
   state.ghost=new THREE.Group();
   for(const out of state.before.outputs)state.ghost.add(supportOutputMesh(out));
   preview.add(state.ghost);
  }
  if(state.ghost)state.ghost.visible=before;
  const ids=new Set(state.after.outputs.map(out=>out.id));
  for(const mesh of preview.children)if(ids.has(mesh.userData.supportOutputId))mesh.visible=!before;
  ribView.setComparisonHidden(before);
  if(before)host.querySelector('[data-support-roof-labels]').style.visibility='hidden';
  else host.querySelector('[data-support-roof-labels]').style.visibility=ribPicking||ribBatch||$('rib-print-policies').checked?'hidden':'';
  coverageView.compareWith(state.row,before);
  $('rib-comparison-before').setAttribute('aria-pressed',String(before));
  $('rib-comparison-after').setAttribute('aria-pressed',String(!before));
 }
 function faceControls(){
  $('pick').textContent=holeTarget?'下面を選ぶ・追加する':selectionBusy?'下面を確認中…':picking?'選択を終了してプレビュー':'下面を選ぶ・追加する';$('pick').disabled=busy||selectionBusy||!!holeTarget;$('face-clear').disabled=busy||selectionBusy||!!holeTarget||!selectedFaces.length;$('face-info').textContent=selectedFaces.length?'選択済み：'+selectedFaces.length+'面 ／ '+bodyName($('target').value):'下面を1面以上選択してください';$('face-list').replaceChildren(...selectedFaces.map((face,index)=>{const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:8px;margin:4px 0';const label=document.createElement('span');label.textContent='下面 '+(index+1);const remove=document.createElement('button');remove.type='button';remove.textContent='外す';remove.dataset.supportFaceRemove=index;remove.disabled=busy||selectionBusy||!!holeTarget;remove.onclick=()=>removeFace(index);row.append(label,remove);return row;}));
 }
 function removeFace(index){if(busy||selectionBusy)return;selectedFaces=selectedFaces.filter((_,i)=>i!==index);const items=faceView.items.filter((_,i)=>i!==index);resetStructure();if(picking){faceView.show(items);controls();$('error').textContent='';}else schedule();}
 function improvementControls(walls){contactControls(walls);const rim=walls&&$('contactLines').checked&&$('topContactLines').checked&&skinAvailable('wallRoof');$('topContactRim').closest('label').hidden=$('top-rim-note').hidden=!rim;$('topContactRim').disabled=busy;for(const key of ['topContactRimWidth'])$(key).closest('label').hidden=!rim||!$('topContactRim').checked;contact.hidden=!walls;$('contactLines').disabled=busy||!(skinAvailable('wallRoof')||skinAvailable('wallBottomSkin'));for(const [flag,skin,keys]of [['topContactLines','wallRoof',['interfaceLineWidth','interfaceSpacing']],['bottomContactLines','wallBottomSkin',['bottomInterfaceLineWidth','bottomInterfaceSpacing','bottomContactInset']]]){const on=walls&&$('contactLines').checked;$(flag).closest('label').hidden=!on;$(flag).disabled=busy||!skinAvailable(skin);for(const key of keys)$(key).closest('label').hidden=!on||!$(flag).checked||!skinAvailable(skin);}$('contact-note').textContent='本体側1層を上下別の線幅・隙間にします。上面の縦すき間は維持し、底面は本体に線で接触します。「底面の端の逃げ」で接触する1層だけ外周から離し、剥がし始めを作ります。0で従来の形です。ベッド上は広いまま残します。';bottomRemoval.hidden=!walls||!skinAvailable('wallBottomSkin');for(const key of ['bottomSectionLength','bottomSeamWidth'])$(key).closest('label').hidden=!walls||!skinAvailable('wallBottomSkin')||!$('bottomSeams').checked;$('wallBottomSkin').closest('label').hidden=!walls;$('bottomSkinLayers').closest('label').hidden=!walls||!$('wallBottomSkin').checked;$('footThickness').disabled=$('connectFeet').disabled=busy||walls&&$('wallBottomSkin').checked;$('bottom-skin-note').textContent='底面のリブを '+Number((Number($('bottomSkinLayers').value)*Number($('layerHeight').value)).toFixed(4))+' mmの薄皮でまとめます。従来の足の代わりになり、土台との接触は維持します。外しやすさは試し刷りで確認してください。';$('edgeRibs').closest('label').hidden=$('edge-ribs-note').hidden=!walls;faceView.setHidden(removal.active||contactView.active||$('mode').value!=='face');
  $('autoReinforce').closest('label').hidden=!walls||!$('wallTies').checked;strength.hidden=!walls;const a=cached?.result.analysis.printSupport,risks=a?.strength?.ribs||[],warnings=risks.filter(r=>r.severity!=='low');strength.replaceChildren();if(walls){const note=document.createElement('small');note.textContent=($('autoReinforce').checked&&$('wallTies').checked?'自動補強：指定間隔を上限に横つなぎを増やします。':$('wallTies').checked?'手動の補強間隔を使います。':'横つなぎはオフです。')+(a?.wallTies?.intervals?.length?' 配置間隔の目安 '+a.wallTies.intervals.join(' / ')+' mm。':'')+' 紫：補強要確認／黄：注意。高さと壁厚・実際に作れた横つなぎからの目安です。材料強度や揺れを保証しません。';strength.append(note);if(warnings.length){const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='補強を確認したいリブ（'+warnings.length+'枚）';details.append(summary);for(const r of warnings){const line=document.createElement('small');line.textContent='リブ '+r.number+'：'+r.message+'（補強のない高さ '+r.unsupportedSpan.toFixed(1)+' mm／壁厚 '+Number($('wallThickness').value)+' mm）';details.append(line);}strength.append(details);}}
  const m=a?.material,n=v=>Number(v.toFixed(2));$('material-info').textContent=m?'サポート '+n(m.volume/1000)+' cm³ ／ 約 '+n(m.lengthM)+' m ／ 約 '+n(m.massG)+' g'+(a.bottomSkin?.enabled?'（底面薄皮を含む）':'')+(a.windows?.enabled?'。窓抜き前 '+n(m.beforeWindows.massG)+' g → '+n(m.massG)+' g（約 '+n(m.saved.massG)+' g・'+n(m.saved.lengthM)+' m削減）':''):'プレビュー後に体積から換算します。';removal.sync(busy||picking||ribPicking||ribBatch||contactView.active||sliceReview.checking||!!trialPreview);$('apply').disabled||=removal.active||materialInvalid;$('export3mf').disabled||=removal.active||materialInvalid;if(materialInvalid)$('material-info').textContent='フィラメント径と材料の密度を範囲内で入力してください。';
 }
 function contactControls(walls){
  contactTools.hidden=!walls||batching();const available=!!cached&&contactView.items.length>0,counts={upper:0,lower:0};$('contact-highlight').disabled=busy||removal.active||!available;$('contact-highlight').checked=contactView.active;$('contact-all').disabled=busy||!available;$('contact-focus-list').replaceChildren(...contactView.items.map(item=>{const button=document.createElement('button');button.type='button';button.dataset.contactFocus=item.id;button.textContent=(item.role==='upper'?'上面 ':'底面 ')+(++counts[item.role])+'を拡大';button.disabled=busy||removal.active;button.onclick=()=>{contactView.focus(item.id);controls();};return button;}));
  $('trial-export').disabled=busy||inflight||!cached||materialInvalid||removal.active||!$('contactLines').checked||!($('topContactLines').checked||$('bottomContactLines').checked);try{const upper=contactGapVariants(Number($('interfaceSpacing').value)),lower=contactGapVariants(Number($('bottomInterfaceSpacing').value));$('trial-chart').textContent=upper.map((v,i)=>String.fromCharCode(65+i)+'（溝'+(i+1)+'本）：上 '+($('topContactLines').checked?v:'オフ')+'／下 '+($('bottomContactLines').checked?lower[i]:'オフ')+' mm').join(' ・ ');}catch{$('trial-chart').textContent='線の隙間を確認してください';$('trial-export').disabled=true;}if(trialBusy)$('cancel').disabled=$('close').disabled=false;
 }
 $('contact-highlight').onchange=()=>{contactView.all();contactView.setActive($('contact-highlight').checked);controls();};$('contact-all').onclick=()=>{contactView.all();controls();};
 $('trial-export').onclick=async()=>{if($('trial-export').disabled)return;const request=revision;let settings;try{settings=validatePrintSupport(completeSpec());}catch(error){$('error').textContent=error.message;return;}busy=true;trialBusy=true;controls();try{const result=await kernel.run([],{type:'printSupportTrial',settings});if(!dialog.open||request!==revision||getFeatures()!==original)return;download(printSupport3mf(result.trialPackage),'contact-layer-test.3mf','model/3mf');notify('比較試験片3種類を出力しました。溝1／2／3本で区別できます');}catch(error){if(dialog.open&&request===revision)$('error').textContent=error.message;}finally{if(request===revision){trialBusy=false;busy=false;controls();}}};
 function placementControls(roof){const sections=roofView.sections;$('roof-legend').hidden=!roof||!sections.length;$('roof-legend').textContent=sections.length?'上面薄皮 '+sections.length+'区画':'';}
 function showLayoutPlans(){
  const list=$('rib-plan-list');list.replaceChildren();
  if(!layoutPlans.length){list.textContent='概算できる水平な下面がありません。';return;}
  const mm=value=>Number(value.toFixed(1))+' mm';
  for(const plan of layoutPlans){
   const row=document.createElement('p'),button=document.createElement('button'),note=document.createElement('small');
   const shift=plan.wallOffset*100,label=plan.wallDirection.toUpperCase()+'方向 ／ '+(shift?(shift>0?'+':'')+shift+'%ずらす':'ずらしなし');
   button.type='button';button.textContent=label+'を採用';
   button.onclick=()=>{
    $('wallDirection').value=plan.wallDirection;wallOffset=plan.wallOffset;
    resetStructure();schedule();
   };
   const filament=supportMaterialEstimate(plan.volume,{filamentDiameter:Number($('filamentDiameter').value),materialDensity:Number($('materialDensity').value)});
   note.textContent='最大橋渡し '+mm(plan.max)+' ／ 片側・両側の支えなし '+mm(plan.unbraced)+' ／ 約 '+Number(filament.lengthM.toFixed(2))+' m ／ 横に抜けそうな方向 '+(plan.open.join('・')||'候補なし');
   row.append(button,note);list.append(row);
  }
 }
 function alignWidth(){if($('fitLineWidth').checked){const value=Number($('lineWidth').value)*Number($('wallLines').value);if(Number.isFinite(value))$('wallThickness').value=Number(value.toFixed(6));}}
 function clearRibEdits(){
  ribUndo.length=ribRedo.length=0;
  ribLayout=[];ribLayoutTarget=null;remapPending=false;ribReview=[];reviewSource=null;endRibBatch();
 }
 function endRibBatch(){ribBatch=false;ribBatchSelection.clear();}
 function resetStructure(){
  ribPicking=false;endRibBatch();
  if(ribLayoutTarget&&ribLayoutTarget!==$('target').value){
   clearRibEdits();excludedRibs=[];excludedRibBlockers=[];
  }else if(ribLayout.length&&(excludedRibs.length||ribReview.length||ribUndo.length||ribRedo.length)){
   remapPending=true;
  }
 }
 function ribSnapshot(){
  return {ids:excludedRibs,blockers:excludedRibBlockers,review:ribReview,overrides:overridesFor($('target').value)};
 }
 function rememberRibEdit(){
  ribUndo.push(ribSnapshot());if(ribUndo.length>50)ribUndo.shift();ribRedo.length=0;
 }
 function restoreRibEdit(from,to){
  if(busy||picking||!from.length)return;
  endRibBatch();reviewSource=null;
  to.push(ribSnapshot());
  const {ids,blockers,review,overrides}=from.pop();
  const target=$('target').value;
  if(JSON.stringify(overrides)!==JSON.stringify(overridesFor(target))){
   faceOverrides.set(target,overrides);
   resetStructure();
  }
  excludedRibs=ids;excludedRibBlockers=blockers;ribReview=review;
  schedule();
 }
 $('rib-undo').onclick=()=>restoreRibEdit(ribUndo,ribRedo);
 $('rib-redo').onclick=()=>restoreRibEdit(ribRedo,ribUndo);
 function expandRibExclusion(rib){
  const group=rib.exclusionId;
  if(group===rib.id||!excludedRibs.includes(group))return;
  const pieces=ribLayout.filter(item=>item.ribId===group).map(item=>item.id);
  excludedRibs=[...new Set([...excludedRibs.filter(id=>id!==group),...pieces])];
  if(excludedRibBlockers.includes(group))excludedRibBlockers=[...new Set([...excludedRibBlockers.filter(id=>id!==group),...pieces])];
 }
 function toggleRib(ribId){
  if(busy||!cached)return;
  const rib=ribLayout.find(item=>item.id===ribId);
  if(!rib)return;
  rememberRibEdit();expandRibExclusion(rib);
  excludedRibs=rib.excluded?excludedRibs.filter(id=>id!==ribId):[...excludedRibs,ribId];
  excludedRibBlockers=excludedRibBlockers.filter(id=>id!==ribId);
  schedule();
 }
 function pickRib(ribId,event){
  if(busy||!cached)return;
  if(ribReview.length){
   const matches=ribReview.filter(item=>item.candidates.includes(ribId));
   const match=reviewSource?matches.find(item=>item.location.id===reviewSource):matches.length===1?matches[0]:null;
   if(match)acceptRibReview(match,ribId);
   else if(matches.length)$('error').textContent=reviewSource?'選んだ元の除外に対応する紫の候補をクリックしてください。':'候補が重なっています。右の一覧から元の除外を選んでください。';
   return;
  }
  if(ribBatch||event?.ctrlKey||event?.metaKey){
   ribBatch=true;ribPicking=false;
   if(ribBatchSelection.has(ribId))ribBatchSelection.delete(ribId);
   else ribBatchSelection.add(ribId);
   controls();return;
  }
  toggleRib(ribId);
 }
 function applyRibBatch(exclude){
  if(!cached||busy)return;
  const changes=ribLayout.filter(rib=>ribBatchSelection.has(rib.id)&&rib.excluded!==exclude);
  if(!changes.length)return;
  rememberRibEdit();
  for(const rib of changes)expandRibExclusion(rib);
  const changed=new Set(changes.map(rib=>rib.id));
  excludedRibs=exclude?[...new Set([...excludedRibs,...changed])]:excludedRibs.filter(id=>!changed.has(id));
  excludedRibBlockers=excludedRibBlockers.filter(id=>!changed.has(id));
  endRibBatch();schedule();
 }
 $('rib-batch').onclick=()=>{ribPicking=false;if(ribBatch)endRibBatch();else ribBatch=true;controls();};
 $('rib-exclude-selected').onclick=()=>applyRibBatch(true);
 $('rib-restore-selected').onclick=()=>applyRibBatch(false);
 $('rib-cancel-selection').onclick=()=>{ribBatchSelection.clear();controls();};
 function acceptRibReview(item,ribId){
  if(busy||!cached||!item.candidates.includes(ribId))return;
  const rib=ribLayout.find(candidate=>candidate.id===ribId);
  if(!rib)return;
  rememberRibEdit();expandRibExclusion(rib);
  excludedRibs=[...new Set([...excludedRibs,rib.id])];
  excludedRibBlockers=excludedRibBlockers.filter(id=>id!==rib.id);
  if(item.location.blocked)excludedRibBlockers.push(rib.id);
  ribReview=ribReview.filter(entry=>entry!==item);reviewSource=null;schedule();
 }
 function reviewRibExclusions(ribs){
  const panel=$('rib-review');
  panel.hidden=!ribReview.length;
  panel.replaceChildren();
  if(!ribReview.length)return;
  const heading=document.createElement('strong');
  heading.textContent='配置変更後の除外を確認（'+ribReview.length+'件）';panel.append(heading);
  const hint=document.createElement('small');hint.textContent='点線は元の除外位置です。紫の候補を画面でクリックして引き継げます。';panel.append(hint);
  for(const [index,item] of ribReview.entries()){
   const {location,candidates}=item;
   const row=document.createElement('div'),select=document.createElement('select');
   const [low,high]=location.bounds;
   const label=document.createElement('div');
   label.textContent='除外 '+(index+1)+' ／ 高さ '+Number(location.ceiling.toFixed(2))+' mm'+(location.blocked?' ／ 自動サポートも禁止':'');
   row.append(label);
   const choices=ribs.filter(rib=>candidates.includes(rib.id));
   if(choices.length){
    const choose=document.createElement('button');choose.type='button';choose.textContent='画面で引き継ぎ先を選ぶ';
    choose.classList.toggle('accent',reviewSource===location.id);choose.disabled=busy||!cached;
    choose.onclick=()=>{reviewSource=location.id;controls();};row.append(choose);
    select.setAttribute('aria-label','除外 '+(index+1)+' の引き継ぎ先');
    select.add(new Option('紫の候補から選ぶ',''));
    for(const rib of choices)select.add(new Option('リブ '+rib.number,rib.id));
   select.disabled=busy||!cached;select.onchange=()=>{ribView.hover(select.value||null);apply.disabled=busy||!cached||!select.value;};
    const apply=document.createElement('button');apply.type='button';apply.textContent='ここに引き継ぐ';apply.disabled=true;
    apply.onclick=()=>acceptRibReview(item,select.value);
    row.append(select,apply);
   }else label.textContent+=' ／ 近くに候補なし（X '+Number(((low[0]+high[0])/2).toFixed(1))+'、Y '+Number(((low[1]+high[1])/2).toFixed(1))+' mm）';
   const dismiss=document.createElement('button');dismiss.type='button';dismiss.textContent='引き継がない';dismiss.disabled=busy||!cached;
   dismiss.onclick=()=>{rememberRibEdit();ribReview=ribReview.filter((_,i)=>i!==index);reviewSource=null;schedule();};
   row.append(dismiss);panel.append(row);
  }
 }
 function ribControls(walls,roof){
  planPanel.hidden=!walls||batching()||$('angleEnabled').checked;
  const {sideGapAlignedCeilings:aligned,sideGapSections:sections}=cached?.result.analysis.printSupport||{};
  const offset=wallOffset?(wallOffset>0?'+':'')+Number((wallOffset*100).toFixed(1)):0;
  $('rib-active-offset').textContent=aligned?'設定したずらし '+offset+'% ／ '+(sections?'側壁の形に合わせた '+sections+' 区画で等間隔':'側壁に沿う面は等間隔'):'現在のずらし '+offset+'%';
  $('rib-compare').disabled=busy||picking||!cached||ribPicking||ribBatch||!!ribReview.length;
  for(const button of $('rib-plan-list').querySelectorAll('button'))button.disabled=$('rib-compare').disabled;
  printOptions.hidden=!walls;for(const key of ['lineWidth','wallLines','fitLineWidth'])$(key).closest('label').hidden=!walls||(key==='wallLines'&&!$('fitLineWidth').checked);$('wallThickness').readOnly=walls&&$('fitLineWidth').checked;
  const settings=supportPrintSettings({lineWidth:Number($('lineWidth').value),wallThickness:Number($('wallThickness').value),roofLayers:Number($('roofLayers').value),layerHeight:Number($('layerHeight').value)}),number=n=>Number.isFinite(n)?Number(n.toFixed(3)):'—';$('print-settings-note').textContent='薄壁 '+number(settings.wallLines)+'本分（線幅 '+number(settings.lineWidth)+' mm）'+(roof?' ／ 薄皮'+' '+settings.roofLayers+'層（'+number(settings.roofThickness)+' mm）':'')+'。線数は目安です。スライサーの線幅・積層ピッチと合わせてください。'+settings.warnings.join('。');
  const ribs=cached?.result.supportPreview?.ribs||[],a=cached?.result.analysis.printSupport.ribs;$('rib-pick').disabled=busy||!cached||!ribs.length;$('rib-pick').textContent=ribPicking?'リブの選択を終了':'画面でリブを除外／復帰';$('rib-pick').classList.toggle('accent',ribPicking);$('rib-reset').disabled=busy||!cached||!(excludedRibs.length||ribReview.length);$('rib-rotate').disabled=busy;
  $('rib-undo').disabled=busy||picking||!ribUndo.length;$('rib-redo').disabled=busy||picking||!ribRedo.length;
  const selectedRibs=ribs.filter(rib=>ribBatchSelection.has(rib.id));
  $('rib-batch').textContent=ribBatch?'複数選択を終了':'複数のリブを選択';
  $('rib-batch').classList.toggle('accent',ribBatch);
  $('rib-batch').disabled=busy||!cached||picking||!!ribReview.length||!ribs.length;
  $('rib-batch-actions').hidden=!ribBatch;
  $('rib-batch-count').textContent=selectedRibs.length+'片を選択 ／ クリックで追加・解除、ドラッグで範囲選択（Ctrl＋ドラッグで追加）';
  $('rib-exclude-selected').disabled=busy||!selectedRibs.some(rib=>!rib.excluded);
  $('rib-restore-selected').disabled=busy||!selectedRibs.some(rib=>rib.excluded);
  $('rib-cancel-selection').disabled=busy||!selectedRibs.length;
  reviewRibExclusions(ribs);
  const preserved=cached?.result.analysis.printSupport.contactInterface?.topRim?.preserved||0;
  previewHint.hidden=!ribs.length;
  previewHint.textContent='リブをクリックすると除外し、赤いリブをクリックすると復帰します。'+(preserved?' 上面の輪郭帯が収まらない '+preserved+' 面は、薄皮の最上層を残しました。':'');
  $('rib-status').textContent=ribs.length?'生成 '+ribs.filter(r=>!r.excluded).length+'枚 ／ 除外 '+ribs.filter(r=>r.excluded).length+'枚'+(ribPicking?'。リブの面・縁・番号をクリックで切り替えます。':'。プレビューのリブをクリックで除外、赤いリブをクリックで復帰。'):'プレビューで配置候補を確認します。';
  $('rib-list').replaceChildren(...ribs.map(r=>{
   const row=document.createElement('div'),label=document.createElement('label'),input=document.createElement('input');
   input.type='checkbox';input.checked=!r.excluded;input.disabled=busy;input.dataset.ribId=r.id;
   input.disabled||=!!ribReview.length;
   if(ribBatch)input.checked=ribBatchSelection.has(r.id);
   input.onchange=()=>ribBatch?pickRib(r.id):toggleRib(r.id);label.append(input,'リブ '+r.number+(r.local?'（短いリブ）':r.id!==r.ribId?'（分割片）':'')+(r.excluded?' ／ 支えなし 約 '+Number(r.unsupportedWidth.toFixed(1))+' mm':''));
   label.onpointerenter=()=>ribView.hover(r.id);label.onpointerleave=clearRibHover;row.append(label);
   if(r.excluded){
    const mode=document.createElement('select');
    mode.add(new Option('自動サポートに任せる','allow'));mode.add(new Option('自動サポートも禁止','block'));
    mode.value=r.autoBlocked?'block':'allow';mode.disabled=busy||ribBatch||!!ribReview.length;mode.dataset.ribAutoSupport=r.id;
    mode.setAttribute('aria-label','リブ '+r.number+' の3MF自動サポート');
    mode.onchange=()=>{rememberRibEdit();expandRibExclusion(r);excludedRibBlockers=excludedRibBlockers.filter(id=>id!==r.id);if(mode.value==='block')excludedRibBlockers.push(r.id);schedule();};
    row.append(mode);
   }
   return row;
  }));
  const selecting=ribPicking||ribBatch;
  const policies=$('rib-print-policies');
  policyPanel.hidden=!walls;
  policies.disabled=busy||selecting||picking||!!ribReview.length||!(ribs.length||currentBatch().length&&batching());
  const showPolicies=policies.checked&&!policies.disabled;
  $('rib-policy-legend').hidden=!showPolicies;
  ribView.setDisplay({picking:selecting,selection:ribBatchSelection,policies:showPolicies,source:reviewSource});
  host.querySelector('[data-support-roof-labels]').style.visibility=selecting||showPolicies?'hidden':'';
  for(const mesh of preview?.children||[])if(mesh.material?.transparent&&mesh.material.color?.getHex()===0x6caec0)mesh.material.opacity=(selecting||showPolicies)?.2:roofView.sections.length?.25:.6;
  if(a?.issues.length)$('error').textContent=a.issues.join('。');$('apply').disabled||=selecting||!!a?.issues.length||!!ribReview.length;$('export3mf').disabled||=selecting||!!ribReview.length;
 }
 $('wallDirection').onchange=()=>{resetStructure();schedule();};$('rib-rotate').onclick=()=>{const axis=cached?.result.supportPreview?.ribs[0]?.axis,current=$('wallDirection').value;$('wallDirection').value=axis===0?'x':axis===1?'y':current==='x'?'y':'x';resetStructure();schedule();};
 $('rib-pick').onclick=()=>{if(!cached)return;endRibBatch();ribPicking=!ribPicking;$('error').textContent='';controls();};$('rib-reset').onclick=()=>{rememberRibEdit();endRibBatch();excludedRibs=[];excludedRibBlockers=[];ribReview=[];reviewSource=null;schedule();};
 const batchSpec=()=>{
  const source=editing?.spec??restoredBatch;
  return source?.batch===true?{batch:true,...(source.batchGroup?{batchGroup:source.batchGroup}:{})}:{};
 };
 function holeSpec(input){
  const holes=input.style==='walls'?holeView.selections(input.target):[];
  if(holes.length)input.holeProtections=holes;
  else delete input.holeProtections;
  return input;
 }
 const spec=()=>holeSpec({type:'printSupport',id,style:$('style').value,...($('style').value==='walls'&&Number($('sideGap').value)>0?{keepRibThickness:true,alignSideGapRibs:true,sectionSideGapRibs:true}:{}),target:$('target').value,mode:$('mode').value,...batchSpec(),...surfaceTools.spec(batching()),...(overridesFor($('target').value).length?{faceOverrides:overridesFor($('target').value)}:{}),baseMode:$('baseMode').value,faces:$('mode').value==='face'?selectedFaces.map(f=>structuredClone(f)):[],wallDirection:$('wallDirection').value,...finishing.spec(),...(wallOffset?{wallOffset}:{}),excludedRibs:[...excludedRibs],excludedRibBlockers:[...excludedRibBlockers],roofTabs:false,roofTabPlacements:[],...Object.fromEntries(keys.filter(key=>!$(key).closest('label').hidden).map(key=>[key,$(key).value.trim()?Number($(key).value):NaN])),...Object.fromEntries(toggles.map(key=>[key,$(key).checked])),...Object.fromEntries(['interfaceLineWidth','interfaceSpacing','bottomInterfaceLineWidth','bottomInterfaceSpacing','bottomContactInset','topContactRimWidth'].map(key=>[key,$(key).value.trim()?Number($(key).value):NaN]))});
 function exportControls(phase='unavailable'){
  exportState.hidden=$('style').value!=='walls';const report=cached?.result.supportPreview?.exportStatus,state=report?.state||phase;exportState.dataset.state=state;host.dataset.supportExportStatus=JSON.stringify(report||{ok:false,state});exportState.replaceChildren();
  const title=document.createElement('strong');title.textContent=state==='ready'?'3MF：出力可能':state==='blocked'?'3MF：要確認':state==='checking'?'3MF：面の接続を検査中…':'3MF：未検査';title.style.color=state==='ready'?'#14704f':state==='blocked'?'#b43b24':'#31566b';exportState.append(title);
  if(report?.issues.length){const list=document.createElement('ul');for(const issue of report.issues.slice(0,10)){const item=document.createElement('li');item.textContent=supportExportPartName(issue,bodyName)+'：'+issue.message;list.append(item);}exportState.append(list);}
  if(report?.parts.length){const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='検査した部品（'+report.parts.length+'件）';details.append(summary);for(const part of report.parts){const line=document.createElement('small');line.textContent=(part.ok?'✓ ':'要確認：')+supportExportPartName(part,bodyName);details.append(line);}exportState.append(details);}
  $('export3mf').disabled||=!report?.ok;
 }
 function readAllFields(){return Object.fromEntries([...keys,...toggles,'style','mode','baseMode','wallDirection','target'].map(key=>[key,toggles.includes(key)?$(key).checked:$(key).value]));}
 function completeSpec(){return {...spec(),...Object.fromEntries(keys.map(key=>[key,$(key).value.trim()?Number($(key).value):NaN]))};}
 $('face-clear').onclick=()=>{if(busy||selectionBusy)return;selectedFaces=[];resetStructure();if(picking){faceView.clear();controls();$('error').textContent='';}else schedule();};
 const presets=installPrintSupportPresets($('style').closest('label'),{read:completeSpec,download,apply:values=>{
  const before=spec();
  const settings={followSurfaces:false,...surfaceDefaults,fallbackPosts:printSupportDefaults.fallbackPosts,fillGaps:printSupportDefaults.fillGaps,
   fallbackDiameter:printSupportDefaults.fallbackDiameter,...values};
  stopPicking();resetStructure();
  for(const key of keys)if(settings[key]!==undefined)$(key).value=settings[key];
  for(const key of toggles)if(settings[key]!==undefined)$(key).checked=settings[key];
  for(const key of surfaceKeys)$(key)[$(key).type==='checkbox'?'checked':'value']=settings[key];
  if($('style').value!==settings.style){clearRibEdits();excludedRibs=[];excludedRibBlockers=[];}
  for(const key of ['style','baseMode','wallDirection'])$(key).value=settings[key];
  goals.reset();finishing.load(settings);wallOffset=settings.wallOffset||0;alignWidth();schedule(false,null,changedFields(before,spec()));
 }});
 const menu=installSupportMenu(dialog,$);
 const advice=installSupportAdvice({dialog,$,menu,apply:applyRibSettings});
 function showFailureDetails(record){
  const calculation=record.calculation,stage=supportCalculationLabel(calculation),retryResult=supportRetryLabel(calculation?.retry);
  const details=$('failure-calculation');
  details.hidden=!stage&&!retryResult;
  details.textContent=[stage&&'最後の処理 '+stage+'。',retryResult].filter(Boolean).join(' ');
 }
 function rememberFailure(phase,error,input,result=null,{calculation,requestHistory=history}={}){
  if(!input||error?.code==='cancelled'||error?.name==='AbortError')return;
  try{
   const ids=[...new Set([input.target,...(result?.analysis.printSupport.baseBodyIds||[])])],fields=readAllFields();
   if(batching())for(const key of Object.keys(fields))if(input[key]!==undefined)fields[key]=typeof input[key]==='boolean'?input[key]:String(input[key]);
   const context=printSupportFailureContext({features:requestHistory===history?original:requestHistory,history:requestHistory,input,fields,featureId:editing?.id||null,
    phase,calculation,analysis:result?.analysis.printSupport||null,bodyNames:Object.fromEntries(ids.map(id=>[id,bodyName(id)])),build:new URL(import.meta.url).searchParams.get('v')||'development'});
   const record=recordFailure(context,error);
   if(record){
    lastFailure=record;failurePanel.hidden=false;showFailureDetails(record);
    $('failure-note').textContent='記録 '+new Date(record.createdAt).toLocaleString('ja-JP')+'（'+({preview:'プレビュー',export3mf:'3MF出力',apply:'確定',preflight:'3MF事前検査'}[phase])+'）。';
    $('failure-save').disabled=false;
   }
  }
  catch(e){failurePanel.hidden=false;$('failure-note').textContent='失敗状態を記録できませんでした。'+e.message;$('failure-save').disabled=true;}
 }
 $('failure-save').onclick=()=>{if(!lastFailure)return;try{download(JSON.stringify(failureDocument(lastFailure)),'support-failure-'+lastFailure.createdAt+'.forma.json','application/json');}catch(e){$('failure-note').textContent='ファイル保存できませんでした。'+e.message;}};
 retry.onclick=()=>schedule(false,reinforcementComparison);
 function supportOutputMesh(out){
  const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(out.vertices,3)).setIndex(out.triangles);
  geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:0xe4a755,roughness:.7}));
  mesh.userData.supportOutputId=out.id;
  return mesh;
 }
 function show(result){
  clear();preview=new THREE.Group();if(!result.outputs.length){const live=meshes.get(id);if(live){hidden.push([live,live.visible]);live.visible=false;}}for(const out of result.outputs){preview.add(supportOutputMesh(out));const live=meshes.get(out.id);if(live){hidden.push([live,live.visible]);live.visible=false;}}
  const bodies=result.supportPreview?.bodies||(result.supportPreview?.body?[result.supportPreview.body]:[]);for(const body of bodies){const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(body.vertices,3)).setIndex(body.triangles);geometry.computeVertexNormals();preview.add(new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:0x6caec0,roughness:.6,transparent:true,opacity:result.supportPreview?.roof?.parts.length ? .25 : .6,depthWrite:false})));const live=meshes.get(body.id);if(live){hidden.push([live,live.visible]);live.visible=false;}}
  const a=result.analysis.printSupport,points=a.contacts.flatMap(c=>[new THREE.Vector3(...c.point),new THREE.Vector3(...c.tip),...(c.base?.kind==='model'?[new THREE.Vector3(...c.base.point),new THREE.Vector3(...c.base.tip)]:[])]),line=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0x186aad,depthTest:false}));line.renderOrder=12;preview.add(line);scene.add(preview);if(result.supportPreview?.selectedFaces){selectedFaces=result.supportPreview.selectedFaces.map(item=>structuredClone(item.selection));faceView.show(result.supportPreview.selectedFaces);}if(result.supportPreview?.ribs)ribView.show(result.supportPreview.ribs,preview,result.supportPreview.skins,{review:batching()?[]:ribReview,printRegions:result.supportPreview.printRegions,showMarkers:!batching()});if(result.supportPreview?.roof)roofView.show(result.supportPreview.roof,preview);contactView.show(result.supportPreview?.contact||[],preview);host.dataset.printSupport=JSON.stringify(a);
  const coverage=result.supportPreview?.coverage||[];
  coverageView.show(coverage);
  if(!batching())surfaceTools.show(result,preview);
  const autoFaces=coverage.filter(row=>row.autoSupportReason).length;
  autoFaceButton.hidden=!autoFaces;
  autoFaceButton.textContent='斜面・曲面を表示（'+autoFaces+'面）';
  clearanceView.show(a.clearanceRegions||[],preview);
  if(!fitted){fitPreview(new THREE.Box3().setFromObject(preview));fitted=true;}
 }
 function updateMaterial(){
  clearTrialPreview();
  sliceReview.reset();
  removal.reset();if(!cached||inflight||busy){schedule();return;}try{const input=validatePrintSupport({...cached.input,...Object.fromEntries(['filamentDiameter','materialDensity'].map(key=>[key,$(key).value.trim()?Number($(key).value):NaN]))}),a=cached.result.analysis.printSupport,m=a.material;if(!m){schedule();return;}cached={input,result:{...cached.result,analysis:{...cached.result.analysis,printSupport:{...a,material:supportMaterialEstimate(m.volume,input,m.beforeWindows.volume)}}}};materialInvalid=false;$('error').textContent='';host.dataset.printSupport=JSON.stringify(cached.result.analysis.printSupport);}catch(e){materialInvalid=true;$('error').textContent=e.message;}controls();
 }
 dialog.addEventListener('forma-preview-retry',()=>schedule(false,reinforcementComparison));
 $('auto-adjust').onchange=()=>{if($('auto-adjust').checked||inflight||batchPending||batching())schedule();else controls();};
 function applyAutoSettings(before,after){
  for(const key of supportAdjustmentFields)if(before[key]!==after[key]){
   const field=$(key);
   if(field.type==='checkbox')field.checked=after[key];
   else field.value=after[key];
  }
  if(JSON.stringify(before.faceOverrides??[])!==JSON.stringify(after.faceOverrides??[]))
   faceOverrides.set(after.target,structuredClone(after.faceOverrides??[]));
 }
 function clearTrialPreview(){
  if(!trialPreview)return;
  trialPreview.group.removeFromParent();
  trialPreview.group.traverse(mesh=>{mesh.geometry?.dispose();mesh.material?.dispose();});
  for(const [mesh,visible] of trialPreview.hidden)mesh.visible=visible;
  for(const [label,value] of trialPreview.labels)label.hidden=value;
  const {kind}=trialPreview;trialPreview=null;
  if(kind==='coupon')coupon.clear();
  else if(kind==='slice')sliceReview.setRepairPreview(false);
  else adjustmentReview.setPreview(null);
 }
 function canPreviewSupportVariant(){
  return !busy&&!inflight&&!batchPending&&!picking&&!ribPicking&&!ribBatch&&!removal.active&&!contactView.active&&!sliceReview.checking;
 }
 function previewTrial(target,trial){
  if(!canPreviewSupportVariant())return;
  if(!trial){clearTrialPreview();controls();return;}
  if(trial.settings)return previewSupportVariant(target,trial.settings,{kind:'trial',number:trial.number});
 }
 function previewSliceRepair(plan){
  if(!canPreviewSupportVariant())return;
  if(!plan){clearTrialPreview();controls();return;}
  return previewSupportVariant(plan.target,plan.settings,{kind:'slice',plan});
 }
 async function previewSupportVariant(target,settings,variant){
  const current=previewOutputIsCurrent(),batch=batching();
  const previous=batch?currentBatch().filter(entry=>entry.input.target!==target).map(entry=>supportHistoryFeature(entry.input,entry.result)):[];
  clearTrialPreview();busy=true;trialBusy=true;controls();
  sliceReview.clearFocus();
  $('error').textContent='';
  const repair=variant.kind==='slice';
  if(repair)sliceReview.repairMessage('すき間と干渉を確認しています…');
  try{
   const input=validatePrintSupport({...settings,filamentDiameter:Number($('filamentDiameter').value),materialDensity:Number($('materialDensity').value)});
   const result=await kernel.run([...history,...previous],{...input,preview:true},{document:original});
   if(!current())return;
   if(!result.supportPreview?.exportStatus?.ok||result.analysis.printSupport.ribs?.issues.length)
    throw Error('現在の配置では、この候補の検査に通りませんでした。');
   if(repair&&!supportSliceRepairApplied(variant.plan,result))
    throw Error('指定のすき間と配置を保てる修正形状が作れませんでした。');
   const group=new THREE.Group(),hidden=[],labels=[];
   for(const mesh of preview?.children||[])if(mesh.userData.supportOutputId===input.id){hidden.push([mesh,mesh.visible]);mesh.visible=false;}
   for(const label of host.querySelectorAll('[data-support-rib-labels],[data-support-roof-labels]')){
    labels.push([label,label.hidden]);label.hidden=true;
   }
   for(const output of result.outputs)group.add(supportOutputMesh(output));
   scene.add(group);
   trialPreview={target,input,result,group,hidden,labels,...variant};
   if(repair)sliceReview.setRepairPreview(true);
   else adjustmentReview.setPreview(trialPreview);
  }catch(error){if(current()){if(repair)sliceReview.repairMessage(error.message);else $('error').textContent=error.message;}}
  finally{if(current()){busy=false;trialBusy=false;controls();}}
 }
 function adoptTrial(target,trial){
  if(!canPreviewSupportVariant()||trialPreview?.kind!=='trial'||target!==trialPreview.target||trial.number!==trialPreview.number)return;
  adoptSupportVariant();
 }
 function adoptSliceRepair(plan){
  if(!canPreviewSupportVariant()||trialPreview?.kind!=='slice'||trialPreview.plan!==plan)return;
  adoptSupportVariant();
 }
 function adoptSupportVariant(){
  const {input,result,target,number,kind,plan}=trialPreview,batch=batching(),repair=kind==='slice';
  const previous=batch?batchEntries.get(target):cached;
  clearTrialPreview();changeBaseline=null;supportComparison.clear();
  if(batch){
   if(repair)faceOverrides.set(target,structuredClone(input.faceOverrides));
   batchEntries.set(target,{...previous,input,result,error:null,coverage:[],clearance:[],adjustment:null,
    trialReport:repair?null:{...previous.trialReport,selected:number}});
   if(repair)showBatchTrialReports();
   else adjustmentReview.select(target,number);
   renderBatchPreview();
  }else{
   const before=validatePrintSupport(spec());
   applyAutoSettings(before,input);
   autoAdjustment=repair?null:{before,after:input};
   if(result.supportPreview?.ribs){ribLayout=result.supportPreview.ribs;ribLayoutTarget=target;}
   cached={input,result};
   if(repair)adjustmentReview.clear();
   else adjustmentReview.select(target,number);
   show(result);
   showPreviewInfo(result.analysis.printSupport);
  }
  $('error').textContent='';
  $('auto-adjust-status').textContent=repair?plan.title+'を採用しました。':
   (number?'候補 '+number:'調整前の配置')+'を採用しました。';
  controls();
 }
 $('auto-adjust-undo').onclick=()=>{
  if(!autoAdjustment||busy||inflight||picking)return;
  applyAutoSettings(autoAdjustment.after,autoAdjustment.before);
  $('auto-adjust').checked=false;
  resetStructure();schedule();
 };
 function scheduleBatch(request,retryFailed){
  batchPending=true;
  const targets=[...batchPanel.selected],source=spec();
  const tasks=targets.map(target=>{
   if(!batchIds.has(target))batchIds.set(target,crypto.randomUUID());
   const input=holeSpec({...source,...batchAdjustments.get(target),id:batchIds.get(target),target,batch:true,batchGroup,faces:[],excludedRibs:[],excludedRibBlockers:[],faceOverrides:overridesFor(target)});
   return {input,key:JSON.stringify([$('auto-adjust').checked,adjustmentPermissions.value(),Object.keys(input).sort().map(key=>[key,input[key]])])};
  });
  const keys=new Map(tasks.map(({input,key})=>[input.target,key]));
  for(const [target,entry] of batchEntries)if(keys.get(target)!==entry.key||retryFailed&&entry.error)batchEntries.delete(target);
  $('info').textContent='選んだボディの下面を調べています…';controls();
  const calculate=async()=>{
   const job=startPreview(request);controls();
   const current=()=>request===revision&&dialog.open&&getFeatures()===original;
   const preceding=[];
   try{
    for(const task of tasks){
     const {input,key}=task;
     if(!current())return;
     const dependencies=preceding.flatMap(entry=>entry.result.outputs.map(({id,brep})=>({id,brep})));
     const saved=batchEntries.get(input.target);
     if(saved&&saved.dependencies?.length===dependencies.length&&saved.dependencies.every((output,i)=>
      output.id===dependencies[i].id&&output.brep===dependencies[i].brep)){
      if(saved.result)preceding.push(saved);
      continue;
     }
     batchEntries.delete(input.target);
     $('info').textContent='計算中：'+bodyName(input.target);
     let trialReport;
     try{
      const previous=preceding.map(entry=>supportHistoryFeature(entry.input,entry.result));
      const checked=validatePrintSupport(input);
      const preview=await prepareSupportPreview(checked,request,previous.length?[...history,...previous]:history,false,report=>{trialReport=report;});
      if(!current())return;
      const {result,adjustment}=preview;
      const issues=result.analysis.printSupport.ribs?.issues||[];
      if(!result.outputs.length||issues.length)throw Error(issues.join('。')||'リブを配置できませんでした');
      const entry={input:preview.input,key,result,adjustment,trialReport,dependencies};
      batchEntries.set(input.target,entry);
      preceding.push(entry);
     }catch(error){
      if(!current())return;
      batchEntries.set(input.target,{input,key,error:error.message,coverage:error.supportCoverage||[],clearance:error.supportClearanceRegions||[],trialReport,dependencies});
     }
     controls();
    }
    const prepared=currentBatch();
    renderBatchPreview();
    updateSupportComparison(prepared);
    showBatchTrialReports();
    const adjusted=prepared.filter(entry=>entry.adjustment).length;
    $('auto-adjust-status').textContent=adjusted?adjusted+'ボディを自動調整しました。「複数ボディに一括配置」で変更内容を確認できます。':'';
   }finally{finishPreview(job,true);}
  };
  queuePreview(calculate);
 }
 function showBatchTrialReports(){
  adjustmentReview.show([...batchEntries].filter(([,entry])=>entry.trialReport)
   .map(([target,entry])=>({target,report:entry.trialReport})));
 }
 function renderBatchPreview(){
  const results=currentBatch().map(entry=>entry.result);
  const failedCoverage=[...batchEntries.values()].flatMap(entry=>entry.coverage||[]);
  const failedClearance=[...batchEntries.values()].flatMap(entry=>entry.clearance||[]);
  if(results.length){
   show({outputs:results.flatMap(result=>result.outputs),supportPreview:{
    bodies:results.map(result=>result.supportPreview.body),
    ribs:results.flatMap(result=>(result.supportPreview.ribs||[]).map(rib=>({...rib,id:result.supportPreview.body.id+':'+rib.id}))),
    columns:results.flatMap(result=>result.supportPreview.columns||[]),
    printRegions:results.flatMap(result=>result.supportPreview.printRegions||[]),
    coverage:[...results.flatMap(result=>result.supportPreview.coverage||[]),...failedCoverage]},
    analysis:{printSupport:{contacts:[],clearanceRegions:[...results.flatMap(result=>result.analysis.printSupport.clearanceRegions||[]),...failedClearance]}}});
  }else{coverageView.show(failedCoverage);clearanceView.show(failedClearance,scene);}
  $('info').textContent=results.length?'橙色：作成できた連結リブサポート。ボディごとの結果は「複数ボディに一括配置」で確認できます。':'連結リブサポートを作成できませんでした。各ボディの結果を確認してください。';
 }
 async function runSupportPreview(input,request,requestHistory,failures){
  const current=()=>request===revision&&dialog.open&&getFeatures()===original;
  if(!current())throw cancelledCadJob();
  const previewSpec={...input,preview:true};
  let calculation;
  const task=kernel.startSupportPreview(requestHistory,previewSpec,{document:original,
   onProgress:update=>{if(current()&&update.stage)$('info').textContent=supportCalculationLabel(update);},
   onCalculation:trace=>{calculation=trace;},
  });
  const job=activeRun?.request===request?activeRun:null;
  if(job)job.supersede=task.supersede;
  try{
   const result=await task.result;
   if(current()&&calculation?.retry?.outcome==='succeeded')
    rememberFailure('preview',cadErrorAdvice(calculation.retry.message,previewSpec),input,result,{calculation,requestHistory});
   return result;
  }catch(error){
   failures.set(error,{input,calculation});
   throw error;
  }finally{if(job?.supersede===task.supersede)job.supersede=null;}
 }
 async function prepareSupportPreview(input,request,requestHistory=history,remap=false,onReport){
  const current=()=>request===revision&&dialog.open&&getFeatures()===original;
  const failures=new Map(),run=settings=>runSupportPreview(settings,request,requestHistory,failures);
  let attempts=0;
  try{
   return await adjustSupportPreview(input,{
    initial:remap?settings=>calculateRibPreview(settings,request,run):run,
    run:settings=>run(validatePrintSupport(settings)),
    enabled:$('auto-adjust').checked,allowedFields:adjustmentPermissions.value(),current:()=>current()&&(!remap||!ribReview.length),
    onReport:report=>{if(current())onReport?.(report);},
    onTrial:number=>{
     attempts=number;
     $('auto-adjust-status').textContent='作成できる設定を試しています（'+number+'回目）';
    },
   });
  }catch(error){
   if(current()){
    const failure=failures.get(error);
    if(attempts&&!batching())$('auto-adjust-status').textContent='試した設定では改善を確認できませんでした。';
    if(failure&&error?.code!=='preview-manual')rememberFailure('preview',error,failure.input,null,{calculation:failure.calculation,requestHistory});
   }
   throw error;
  }
 }
 async function calculateRibPreview(input,request,run){
  const isCurrent=()=>request===revision&&dialog.open&&getFeatures()===original;
  if(input.style!=='walls')return run(input);
  let sourceLayout=ribLayout;
  const previous=editing?.spec;
  if(input.sectionSideGapRibs&&input.excludedRibs.length&&!sourceLayout.length&&
     previous?.target===input.target&&previous.sideGap>0&&!previous.sectionSideGapRibs){
   const result=await run(previous);
   if(!isCurrent())return result;
   const legacyLayout=result.supportPreview?.ribs||[];
   if(input.excludedRibs.every(id=>legacyLayout.some(rib=>rib.id===id||rib.ribId===id)))sourceLayout=legacyLayout;
  }
  if(!remapPending&&sourceLayout===ribLayout)return run(input);
  const draft={...input,excludedRibs:[],excludedRibBlockers:[]};
  const first=await run(draft);
  if(!isCurrent())return first;
  const ribs=first.supportPreview?.ribs||[];
  const transfer=snapshot=>{
   const known=ribExclusionLocations(sourceLayout,snapshot.ids,snapshot.blockers);
   const remembered=new Map([...known,...snapshot.review.map(item=>item.location)].map(location=>[location.id,location]));
   return {...remapRibExclusions([...remembered.values()],ribs),overrides:snapshot.overrides};
  };
  const next=transfer(ribSnapshot());
  const result=next.ids.length?await run({...draft,excludedRibs:next.ids,excludedRibBlockers:next.blockers}):first;
  if(!isCurrent())return result;
  for(const stack of [ribUndo,ribRedo])stack.splice(0,stack.length,...stack.map(transfer));
  excludedRibs=input.excludedRibs=next.ids;
  excludedRibBlockers=input.excludedRibBlockers=next.blockers;
  ribReview=next.review;reviewSource=null;remapPending=false;
  if(ribReview.length)$('rib-selection').open=true;
  return result;
 }
 function showPreviewInfo(a){
  const skinLayers=skin=>skin.perFace?'（下面ごとの設定）':'（'+skin.layers+'層・'+Number(skin.thickness.toFixed(4))+' mm）';
  $('info').textContent='橙色：連結リブサポート '+a.count+(a.style==='walls'?'枚（薄壁・間隔 '+a.wallPitch+' mm） ／ 積層ピッチ '+a.layerHeight+' mm。'+(a.following?.length?'斜面・曲面への追従 '+a.following.length+'面。上側のすき間 '+[...new Set(a.following.map(s=>s.topGap))].join('・')+' mm。'+(a.bottomGap?'土台側 '+a.bottomGap+' mm。':''):'下端は土台に接触します。'):'本（ベッド上 '+a.bedBasedCount+'本・モデル上 '+a.modelBasedCount+'本） ／ ベッドの足 Ø'+a.footDiameter+' mm ／ 支柱 Ø'+a.postDiameter+' mm ／ 接点の縦すき間 '+a.topGap+' mm。'+(a.modelBasedCount?' モデル上の接点の縦すき間 '+a.bottomGap+' mm。':'')+(a.limited?' 本数の上限で配置を止めました。':'')+(a.skipped?' '+a.skipped+'候補を見送りました。':''))+(a.style==='walls'&&a.wallTies?.enabled?' 横つなぎ '+a.wallTies.count+'箇所（'+(a.wallTies.auto?'自動調整・指定上限 ':'高さ間隔 ')+a.wallTies.interval+' mm）。':'')+(a.style==='walls'&&a.skipped?' 土台に遮られた配置があります。対象面または支え始める場所を見直してください。':'')+(a.nonHorizontalFaces?' 斜面・曲面 '+a.nonHorizontalFaces+'面は薄壁を配置していません。3MFではこの近傍に自動サポートを使えます。':'')+(a.roof?.enabled?(a.roof.count?' 上面の薄皮 '+a.roof.count+'面'+skinLayers(a.roof)+'。':' 薄皮：つなぐリブが2枚以上ある面はありません。'):'')+(a.roof?.seams?.enabled?' 分割線 '+a.roof.seams.count+'本・薄皮 '+a.roof.seams.sections+'区画'+(a.roof.seams.skipped?'（'+a.roof.seams.skipped+'本見送り）':'')+'。':'')+(a.windows?.enabled?(a.windows.count?' 窓抜き '+a.windows.count+'箇所・サポート体積 約'+a.windows.savedPercent.toFixed(1)+'%削減。':' 根元・接続部の保護条件に合う窓がないため、形状を維持しました。')+(a.windows.limited?' 窓の数の上限で一部を見送りました。':''):'')+(a.bottomSkin?.enabled?' 底面の薄皮 '+a.bottomSkin.count+'面'+skinLayers(a.bottomSkin)+'。':'')+(a.contactInterface?.enabled?' 線状接触層：上面 '+a.contactInterface.upper+'面・底面 '+a.contactInterface.lower+'面（線幅 '+a.contactInterface.width+' mm・隙間 '+a.contactInterface.spacing+' mm）。':'')+(a.bottomSkin?.seams?.enabled?' 底面分割線 '+a.bottomSkin.seams.count+'本（見送り '+a.bottomSkin.seams.skipped+'本）。':'')+(a.omittedReinforcement?' 干渉する補強 '+a.omittedReinforcement+'箇所を省きました。':'');
  if(a.skippedCeilings?.length){const heights=[...new Set(a.skippedCeilings.map(face=>Number(face.height.toFixed(2))))].sort((x,y)=>x-y);$('info').textContent+=' 薄皮が収まらない下面 '+a.skippedCeilings.length+'面（高さ '+heights.slice(0,4).join('、')+(heights.length>4?' など':'')+' mm）は自動配置を見送りました。3MFでもこの範囲は自動サポートを使えます。';}if(a.clearanceRegions?.some(region=>region.partial))$('info').textContent+=' 薄皮が干渉する範囲を省き、残りに配置しました。3MFでも省いた範囲は自動サポートを使えます。';
  if(a.omittedExterior){const omitted=[a.omittedExterior.faces?'外側の張り出し '+a.omittedExterior.faces+'面':'',a.omittedExterior.ribPieces?'下面に届かないリブ片 '+a.omittedExterior.ribPieces+'個':''].filter(Boolean);$('info').textContent+=' '+omitted.join('・')+'を省きました。';}if(a.contactInterface?.skippedDisconnected)$('info').textContent+=' 分断を防ぐため、接触線を作れない薄皮 '+a.contactInterface.skippedDisconnected+' 面を平らなまま残しました。';
  if(a.sideGapAlignedCeilings&&!a.adaptivePitch)$('info').textContent+=' 側壁のすき間を起点にリブを等間隔に配置しました。';
  if(a.omittedBoreFaces)$('info').textContent+=' 小さな丸穴の底・段差 '+a.omittedBoreFaces+'面を省きました。';
  if(a.omittedThreadFaces)$('info').textContent+=' ねじ穴の入口の小面 '+a.omittedThreadFaces+'面を省きました。';
  if(a.omittedHoleFragments)$('info').textContent+=' 穴の縁の細いリブ片 '+a.omittedHoleFragments+'個を省きました。';
  if(a.holeProtections?.length)$('info').textContent+=' 丸穴・ねじ穴 '+a.holeProtections.length+'件を保護しています。';
  if(a.reusedStructure)$('info').textContent+=' リブ本体と横つなぎを再利用しました。';
  if(a.ceilingReuse)$('info').textContent+=' 下面 '+a.ceilingReuse.reused+'面分のリブと薄皮を再利用しました。';
  if(a.ceilingScopeReuse)$('info').textContent+=' 下面 '+a.ceilingScopeReuse.reused+'面の配置範囲と横すき間を再利用しました。';
  if(a.ceilingLayoutReuse)$('info').textContent+=' 下面 '+a.ceilingLayoutReuse.reused+'面分の同じリブ配置を再利用しました。';
 }
 function schedule(retryFailed=false,comparison=null,fields=[],beforeComparison){
  if(reinforcementComparison?.showBefore)setComparisonView(false);
  if(comparison){comparison.ghost=null;comparison.after=null;}
  reinforcementComparison=comparison;
  endRibBatch();layoutPlans=[];$('rib-plan-list').replaceChildren();materialInvalid=false;
  if(busy||picking)return;
  autoAdjustment=null;$('auto-adjust-status').textContent='';
  const kinds=supportComparisonKinds(fields);
  if(kinds.length){
   const ready=beforeComparison??(batching()?(batchPending?[]:currentBatch()):cached?[cached]:[]);
   const entries=ready.filter(entry=>entry.input.style==='walls');
   if(entries.length)changeBaseline={entries,kinds,value:entries[0].input.sideGap};
   else if(changeBaseline)changeBaseline={...changeBaseline,kinds:[...new Set([...changeBaseline.kinds,...kinds])]};
  }else changeBaseline=null;
  retry.hidden=true;
  const request=invalidate({preserveWorker:true});
  if(changeBaseline)supportComparison.pending(changeBaseline);
  controls();$('error').textContent='';$('info').textContent='';
  if(batching()){scheduleBatch(request,retryFailed);return;}
  let raw,input;
  try{raw=spec();input=validatePrintSupport(raw);}catch(e){$('error').textContent=e.message;advice.show(raw,e);supportComparison.fail();return;}
  const draft=!input.ribAngle&&!input.protectHinge&&fastView.show(input);
  if(draft){
   const live=meshes.get(id);
   if(live){hidden.push([live,live.visible]);live.visible=false;}
  }
  $('info').textContent=draft?'簡易プレビュー：配置の目安です。操作が止まると精密形状を計算します。':'支えられる下面と土台を探しています…';
  exportControls('checking');
  const calculate=async()=>{
   const job=startPreview(request);
   try{
    const prepared=await prepareSupportPreview(input,request,history,true,
     report=>adjustmentReview.show([{target:input.target,report}]));
    if(request!==revision||!dialog.open||getFeatures()!==original)return;
    const {result,adjustment}=prepared;
    input=prepared.input;
    if(adjustment){
     applyAutoSettings(adjustment.before,input);
     autoAdjustment={...adjustment,after:input};
     $('auto-adjust-status').textContent='自動調整しました。'+adjustment.changes.join(' ／ ');
    }else if(prepared.attempts)$('auto-adjust-status').textContent='試した設定では改善を確認できませんでした。';
    if(result.supportPreview?.ribs){ribLayout=result.supportPreview.ribs;ribLayoutTarget=input.target;}
    show(result);
    if(input.mode==='face')input.faces=selectedFaces.map(f=>structuredClone(f));
    cached={input,result};
    updateSupportComparison([cached]);
    const check=result.supportPreview?.exportStatus;
    if(check?.parts.some(part=>!part.ok))rememberFailure('preflight',Error(check.issues.map(issue=>supportExportPartName(issue,bodyName)+' ／ '+issue.message).join('。')),input,result);
    showPreviewInfo(result.analysis.printSupport);
    controls();
    if(exportFocus&&!$('export3mf').disabled){exportFocus=false;$('export3mf').scrollIntoView({block:'center'});$('export3mf').focus();}
   }catch(e){
    if(request!==revision||!dialog.open)return;
    if(e.code!=='preview-manual')clear();
    if(e.supportClearanceRegions)clearanceView.show(e.supportClearanceRegions,scene);
    if(e.supportCoverage)coverageView.show(e.supportCoverage);
    $('info').textContent=e.code==='preview-manual'?'簡易表示中・精密確認待ち':'';
    $('error').textContent=e.message;
    advice.show(input,e,true);
    supportComparison.fail();
   }finally{finishPreview(job);}
  };
  queuePreview(calculate);
 }
 function canExportPreview(){
  const batch=batching();
  return !busy&&!picking&&!removal.active&&!trialPreview&&!sliceReview.checking&&!materialInvalid&&
   (batch?!batchPending&&batchExportCount()>0:!ribReview.length&&!ribBatch&&!ribPicking&&!!cached?.result.supportPreview?.exportStatus?.ok);
 }
 async function savePreviewOutput(pkg,current){
  if(!pkg?.complete||!current()||busy)return;
  busy=true;controls();
  try{
   if(await savePrintSupport3mf(pkg,download,current,supportExportName()))notify('3MFを出力しました。Bambu Studioでプロジェクトとして開いてください');
  }catch(error){
   if(current()){$('error').textContent=error.message;if(!batching())rememberFailure('export3mf',error,cached?.input,cached?.result);}
  }finally{if(current()){busy=false;controls();}}
 }
 function previewOutputIsCurrent(){
  const snapshot=original,request=revision;
  return ()=>dialog.open&&request===revision&&getFeatures()===snapshot;
 }
 reviewExport.onclick=()=>{
  if(!canExportPreview())return;
  const current=previewOutputIsCurrent();
  confirmOutput({original,previews:previewOutputs(),isCurrent:current,run:pkg=>savePreviewOutput(pkg,current)});
 };
 $('export3mf').onclick=async()=>{
  if(!canExportPreview())return;
  const current=previewOutputIsCurrent();
  try{await savePreviewOutput(batching()?supportBatchPackage(currentBatch()):cached.result.supportPackage,current);}
  catch(error){if(current())$('error').textContent=error.message;}
 };
 $('style').onchange=()=>{stopPicking();clearRibEdits();excludedRibs=[];excludedRibBlockers=[];ribPicking=false;$('topGap').value=$('style').value==='walls'?$('layerHeight').value:printSupportDefaults.topGap;schedule();};$('layerHeight').oninput=()=>{if($('style').value==='walls')$('topGap').value=$('layerHeight').value;resetStructure();schedule();};$('target').onchange=()=>{fastView.target=$('target').value;stopPicking();selectedFaces=[];$('mode').value='auto';clearRibEdits();excludedRibs=[];excludedRibBlockers=[];ribPicking=false;schedule();};$('mode').onchange=$('baseMode').onchange=()=>{stopPicking();resetStructure();schedule();};
 for(const key of surfaceKeys)$(key).addEventListener('input',()=>{
  stopPicking();resetStructure();schedule(false,null,[key]);
 });
 for(const key of [...keys,...toggles])$(key).addEventListener('input',()=>{
  if(['filamentDiameter','materialDensity'].includes(key)){updateMaterial();return;}
  ribPicking=false;
  if(['followSurfaces','bottomGap','edgeMargin','sideGap','edgeRibs','skipSmallExterior','skipSmallBores','wallPitch','wallThickness','bedZ','topGap','footThickness','fillGaps','fallbackDiameter',
   'wallBottomSkin','connectFeet','fitLineWidth'].includes(key)||(['wallLines','lineWidth'].includes(key)&&$('fitLineWidth').checked)){
   alignWidth();resetStructure();
  }
  schedule(false,null,[key]);
 });
 $('pick').onclick=()=>{if(busy||selectionBusy||holeTarget)return;if(picking){stopPicking();schedule();return;}const items=faceView.items;ribPicking=false;ribView.setDisplay();invalidate();try{faceView.beginPick(history,$('target').value,editing?.id);faceView.show(items);picking=true;controls();$('error').textContent=$('style').value==='walls'&&$('followSurfaces').checked&&$('baseMode').value==='bedOrModel'?'対象ボディの下面か、真下の土台の斜面をクリックで追加・解除します。Shift＋ドラッグで回転できます。':'対象ボディの下面をクリックで追加・解除します。Shift＋ドラッグで回転できます。';}catch(e){picking=false;controls();$('error').textContent=e.message;}};
 $('close').onclick=$('cancel').onclick=close;dialog.addEventListener('cancel',event=>{event.preventDefault();close();});dialog.addEventListener('close',()=>{if(dialog.open)return;stopPicking();holeView.reset('');holeOpenings.clear();ribPicking=false;ribView.setDisplay();invalidate();busy=false;});
 dialog.querySelector('form').onsubmit=async event=>{event.preventDefault();if(trialPreview||sliceReview.checking)return;if(batching()){if(busy||batchPending||removal.active||!currentBatch().length||!dialog.querySelector('form').reportValidity())return;const request=revision,entries=currentBatch();busy=true;controls();try{await applyBatch(entries,original,()=>request===revision&&dialog.open);if(request===revision){close();notify(entries.length+'ボディに連結リブサポートを追加しました');}}catch(error){if(request===revision)$('error').textContent=error.message;}finally{if(request===revision){busy=false;controls();}}return;}if(busy||removal.active||materialInvalid||ribPicking||ribBatch||ribReview.length||!cached||cached.result.analysis.printSupport.ribs?.issues.length||!dialog.querySelector('form').reportValidity())return;const request=revision,{input,result}=cached,{supportPreview,supportPackage,...stored}=result;busy=true;controls();try{await apply(input,stored,editing,original,()=>request===revision&&dialog.open);if(request===revision){close();notify(editing?'連結リブサポートを更新しました':'連結リブサポートを別ボディとして追加しました');}}catch(e){if(request===revision){$('error').textContent=e.message;if(getFeatures()===original)rememberFailure('apply',e,input,result);}}finally{if(request===revision){busy=false;controls();}}};
 function open(target=null,feature=null,selection=null,restored=null,initialTargets=[]){
  changeBaseline=null;
  autoAdjustment=null;$('auto-adjust').checked=true;$('auto-adjust-status').textContent='';
  restoredBatch=restored?.input?.batch===true?{batch:true,batchGroup:restored.input.batchGroup}:null;
  includeHidden.checked=true;
  savedExportStatus.textContent='';
  reinforcementComparison=null;comparisonPanel.hidden=true;
  onStart();original=getFeatures();editing=feature;const index=feature?original.findIndex(f=>f.id===feature.id):-1;if(feature&&index<0)return;history=feature?original.slice(0,index):original;
  stopPicking();holeOpenings.clear();
  const rendered=rebuild(history);let ids;try{ids=[...rendered.keys()];fastView.prepare(rendered,restored?.input.target||feature?.spec.target||target||ids[0]);}finally{rendered.forEach(b=>b.geometry.dispose());}if(!ids.length){notify('先にソリッドを作成してください');return;}
  $('target').replaceChildren(...ids.map(bodyId=>new Option(bodyName(bodyId),bodyId)));$('target').value=restored?.input.target||feature?.spec.target||target||ids[0];if(!$('target').value)$('target').value=ids[0];id=feature?.id||restored?.input.id||crypto.randomUUID();selectedFaces=structuredClone(restored?.input.faces||feature?.spec.faces||(selection?[selection]:[]));const values=restored?.input||feature?.spec||{...printSupportDefaults,...printSupportNewDefaults};goals.reset();coupon.reset();surfaceTools.load(values);finishing.load(values);
  for(const key of surfaceKeys)$(key)[$(key).type==='checkbox'?'checked':'value']=values[key]??surfaceDefaults[key];
  $('style').value=restored?values.style||'posts':feature?(feature.spec.style||'posts'):printSupportNewDefaults.style;for(const key of keys){const legacy={bottomInterfaceLineWidth:'interfaceLineWidth',bottomInterfaceSpacing:'interfaceSpacing'}[key];$(key).value=values[key]??(legacy?values[legacy]??printSupportDefaults[legacy]:printSupportDefaults[key]);}for(const key of toggles)$(key).checked=['wallTies','autoReinforce'].includes(key)&&feature&&!restored?!!feature.spec[key]:values[key]??(key==='skipSmallExterior'?!restored:key==='skipSmallBores'?printSupportNewDefaults.skipSmallBores:printSupportDefaults[key]);$('mode').value=restored?values.mode:feature?feature.spec.mode:selectedFaces.length?'face':'auto';$('baseMode').value=restored?values.baseMode||'bed':feature?(feature.spec.baseMode||'bed'):values.baseMode;$('wallDirection').value=values.wallDirection||'auto';wallOffset=values.wallOffset||0;planPanel.open=false;clearRibEdits();ribLayoutTarget=$('target').value;excludedRibs=[...(values.excludedRibs||[])];excludedRibBlockers=[...(values.excludedRibBlockers||[])];faceOverrides=new Map();if(values.faceOverrides?.length)faceOverrides.set($('target').value,structuredClone(values.faceOverrides));batchEntries=new Map();batchIds=new Map();batchAdjustments=new Map();batchGroup=crypto.randomUUID();targetCount=ids.length;batchPanel.init(ids,initialTargets.filter(id=>ids.includes(id)).slice(0,12));coverageView.resetDisplay();$('rib-print-policies').checked=false;ribPicking=false;ribView.setDisplay();roofView.setSelected(null);busy=false;picking=false;cached=null;fitted=false;exportFocus=false;$('apply').textContent=feature?'変更を適用':'連結リブサポートを作成';lastFailure=null;materialInvalid=false;failurePanel.hidden=true;presets.reload();if(restored)for(const key of [...keys,...toggles,'style','mode','baseMode','wallDirection','target']){const value=restored.fields[key];if(value!==undefined){if(toggles.includes(key))$(key).checked=value===true;else if(key!=='target'||ids.includes(value))$(key).value=value;}}holeView.reset($('target').value,values.holeProtections);menu.open(!!restored||batching()||$('style').value!=='walls');dialog.show();if(restored){invalidate();controls();retry.hidden=false;$('info').textContent='失敗した設定を復元しました。値を変更するか「この設定でプレビュー」を押してください。';$('error').textContent='';}else schedule();
 }
 quick.onclick=()=>{const selection=getFace();if(selection)open(selection.bodyId,null,selection);};
 return {open,restoreFailure(record,{fromFile=false}={}){const saved=readPrintSupportFailure(record),feature=getFeatures().find(f=>f.id===saved.featureId&&f.spec?.type==='printSupport')||null;open(saved.input.target,feature,null,saved);lastFailure=structuredClone(record);failurePanel.hidden=false;showFailureDetails(lastFailure);if(fromFile)$('failure-note').textContent='ファイルから失敗時のモデルと設定を復元しました。計算・出力は自動実行しません。';},openForExport(feature){open(feature.spec.target,feature);exportFocus=true;},close,sync(){coverageView.sync();clearanceView.sync();faceView.sync();ribView.sync();roofView.sync();removal.sync(busy||picking||ribPicking||ribBatch||contactView.active);if(dialog.open&&getFeatures()!==original)close();const face=getFace();quick.hidden=dialog.open||!!document.querySelector('dialog[open]')||!face||face.normal[2]>=-1e-5;},get active(){return dialog.open;},get ribRangeActive(){return dialog.open&&ribBatch&&!!cached&&!busy&&!removal.active;},selectRibRange(rect){
  if(!this.ribRangeActive)return;
  if(!rect.add)ribBatchSelection.clear();
  for(const ribId of ribView.range(rect))ribBatchSelection.add(ribId);
  controls();
 },syncSavedExport,async pick(event){
  if(!dialog.open||busy||removal.active)return;
  if(holeTarget){if(!selectionBusy)holeView.pick(event,pickingObjects());return;}
  if(!picking&&coupon.pick(event))return;
  if(!picking&&surfaceTools.pick(event))return;
  if(coverageView.pick(event))return;
  if(!picking){
   if(!cached||inflight||contactView.active)return;
   const ribId=ribView.pick(event,{near:ribPicking||ribBatch||!!ribReview.length,reviewOnly:!!ribReview.length});
   if(ribId)pickRib(ribId,event);
   else if(ribPicking||ribBatch)$('error').textContent='リブの面か番号をクリックしてください';
   return;
  }
  if(selectionBusy)return;
  const rect=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2),camera);
  let hit=faceView.pickMesh?ray.intersectObject(faceView.pickMesh,false)[0]:null;
  if($('style').value==='walls'&&$('followSurfaces').checked&&$('baseMode').value==='bedOrModel'){
   // Picking an exposed sloping landing selects the underside directly above it.
   // Stop at the first obstruction so an intervening body cannot be skipped.
   const objects=pickingObjects(),first=ray.intersectObjects(objects,false)[0];
   const up=first?.face?.normal.clone().transformDirection(first.object.matrixWorld).z;
   if(up>1e-5&&up<.999999){
    const upward=new THREE.Raycaster(first.point.clone(),new THREE.Vector3(0,0,1),.0001);
    const roof=upward.intersectObjects(objects,false)[0];
    if(!roof||roof.object!==faceView.pickMesh||roof.face.normal.clone().transformDirection(roof.object.matrixWorld).z>=-1e-5){
     $('error').textContent='この斜面の真上に対象ボディの下面がありません。支えたい下面か、その真下の斜面を選んでください。';return;
    }
    hit=roof;
   }
  }
  if(!hit){$('error').textContent='対象ボディの下面を選択してください';return;}
  const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
  const followSurfaces=$('style').value==='walls'&&$('followSurfaces').checked;
  if(followSurfaces?normal.z>=-1e-5:normal.z>-.5){
   $('error').textContent=followSurfaces?'下向きの面を選択してください。土台の斜面は「ベッドとモデルの上面」で自動検出します。':'下向きの平面を選択してください';return;
  }
  const geometry=hit.object.geometry,group=cadFaceGroup(geometry,hit.faceIndex);
  const curved=!!(group?.cylinder||geometry.userData.planarFaces&&group&&!geometry.userData.planarFaces.includes(group.faceId));
  if(!followSurfaces&&(curved||geometry.userData.planarFaces&&!group||$('style').value==='walls'&&normal.z>-.999999)){
   $('error').textContent=$('style').value==='walls'?'斜面・曲面は「斜面・曲面に追従」をオンにしてください。':'平面の下面を選択してください';return;
  }
  const position=cadPosition(geometry),indices=[hit.face.a,hit.face.b,hit.face.c],point=new THREE.Vector3();for(const index of indices)point.add(new THREE.Vector3().fromBufferAttribute(position,index));point.multiplyScalar(1/3).applyMatrix4(hit.object.matrixWorld);const toggle={...(curved?{curved:true}:{}),bodyId:hit.object.userData.bodyId,point:point.toArray(),normal:normal.toArray()},request=revision;selectionBusy=true;controls();$('error').textContent='';try{const result=await kernel.run(history,{type:'printSupportFaces',followSurfaces,target:$('target').value,style:$('style').value,faces:selectedFaces,toggle,bedZ:Number($('bedZ').value),topGap:Number($('topGap').value)});if(request!==revision||!dialog.open||!picking||getFeatures()!==original)return;selectedFaces=result.faces;resetStructure();faceView.show(result.selectedFaces);}catch(e){if(request===revision&&dialog.open)$('error').textContent=e.message;}finally{if(request===revision){selectionBusy=false;controls();}}
 }};
}
