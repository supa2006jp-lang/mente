import {layoutFootResultText} from './rib-foot-result.js';
import {ribFold,ribStepUI} from './rib-step-ui.js';
export function layoutSimpleUI(dialog){
 const form=dialog.querySelector('form'),q=s=>dialog.querySelector(s),panels=Array.from({length:4},()=>document.createElement('section'));
 const summary=document.createElement('p');summary.dataset.layoutSummary='';summary.setAttribute('role','status');let steps;
 const label=name=>q('[name='+name+']')?.closest('label');
 return {
 organize({compute,hasResult,isBusy}){
  for(const selector of ['[data-six-settings]','[data-layout-workflow]']){const p=q(selector).parentElement;if(p!==form&&p.tagName==='DIV')p.replaceWith(...p.children);}
  q('[data-compare-layouts]').nextElementSibling.hidden=true;
  for(const p of form.querySelectorAll(':scope > p'))if(p.textContent.startsWith('細長い部品を中央寄りに集め、'))p.remove();
  const children=[...form.children],keep='.dialog-heading,[data-layout-edit-history],[data-status],[data-error],.editor-actions';
  form.append(...panels);const [base,settings,review,output]=panels;
  const pitch=label('pitch');pitch.firstChild.textContent='横つなぎの高さ間隔の目安（mm）';q('[name=pitch]').step='any';settings.append(pitch);
  const pitchNote=document.createElement('p');pitchNote.textContent='8～50 mm。穴や段差、積層ピッチに合わせて各段の位置を調整します。';settings.append(pitchNote);
  // Preserve legacy form values for saved layouts without exposing the retired tools.
  const retired=document.createElement('div');retired.dataset.ribRetiredControls='';retired.hidden=true;retired.inert=true;form.append(retired);
  const advanced=ribFold(settings,'配置と補強の詳細設定'),editing=document.createElement('div'),inspection=document.createElement('div'),recovery=document.createElement('div');retired.append(editing,inspection,recovery);
  let target=base;
  for(const child of children){
   if(child.matches(keep)||child===pitch)continue;
   if(child.matches('[data-parts]')||child.querySelector('[name=bedX]'))target=base;
   else if(child.matches('[data-wall-quick]')){child.hidden=true;target=settings;}
   else if(child.matches('[data-foot-results],[data-optimization],[data-calculate],[data-pause-calculation],[data-resume-calculation]')||child.querySelector('[data-before],[data-layout-plate]'))target=review;
   else if(child.matches('[data-print-packet],[data-layout-reprint]'))target=retired;
   else if(child.matches('[data-export-rib-plates],[data-export-all-rib-plates]'))target=output;
   else if(child.matches('[data-foot-extension],[data-rib-contact-size],[data-first-layer]'))target=settings;
   else if(child.matches('[data-layout-resume]'))target=recovery;
   else if(child.matches('[data-layout-contact],[data-layout-groups],[data-wall-groups],[data-lock-panel],[data-repair-pins],[data-pin-repair],[data-rotate-layout],[data-drag-selection]')||child.querySelector('[data-layout-drag]'))target=editing;
   else if(child.matches('[data-layout-gcode],[data-layout-animation],[data-results]'))target=inspection;
   else if(child.matches('[data-compare-layouts],[data-layout-candidates]')){child.hidden=true;target=advanced;}
   else if(child.tagName!=='P')target=advanced;
   target.append(child);
  }
  // Common options stay visible; duplicate quick controls and the old comparison entry are retired.
  for(const name of ['sharedWallPlacement','sharedWallStyle','multiPlate','addRibs']){const l=label(name);if(l)settings.insertBefore(l,advanced);}
  for(const selector of ['[data-rib-contact-size]','[data-foot-extension]'])settings.insertBefore(q(selector),advanced);
  pitchNote.after(q('[data-first-layer]'));
  base.prepend(q('[data-parts]'));const info=document.createElement('p');info.textContent='「配置」をチェックした部品を並べ、その中で「補強」をチェックした部品にリブを付けます。';base.prepend(info);
  ribFold(base,'補強対象を細長さから選び直す',[label('slenderRatio'),q('[data-detect]')]);
  ribFold(review,'現在の条件で1案だけ計算する',[q('[data-calculate]')]);q('[data-calculate]').textContent='現在の条件で計算・プレビュー';
  const opt=q('[data-optimization]');review.prepend(opt);opt.querySelector('legend').textContent='配置候補を計算';q('[data-opt-start]').textContent='リブ使用量が少ない配置を探す';
  const optOptions=ribFold(opt,'探索条件を調整');
  for(const selector of ['[data-opt-time]','[data-opt-candidate-time]','[data-opt-multi]','[data-opt-stalled]','[data-opt-bridges]'])optOptions.append(q(selector).closest('label'));
  q('[data-opt-speed]').closest('label').after(optOptions);
  const optExtra=ribFold(opt,'候補の比較・追加探索・データ保存');optExtra.dataset.optExtras='';
  for(const selector of ['[data-opt-more]','[data-opt-retry]','[data-opt-sort]','[data-opt-filter-panel]','[data-opt-compare]','[data-opt-bundle]','[data-opt-split-export]','[data-opt-export-estimate]','[data-opt-export-files]','[data-opt-deferred-panel]','[data-opt-routes-clear]','[data-opt-saved]']){const n=q(selector);if(n)optExtra.append(n.matches('input,select')?n.closest('label'):n);}
  review.prepend(summary,q('[data-first-layer-view]'));
  steps=ribStepUI(dialog,{labels:['対象・印刷条件','補強の設定','計算・確認','適用・保存'],hints:['配置する部品と印刷範囲を確認します。','横つなぎの間隔と共有壁の形を決めます。','配置を計算し、画面の形と検査結果を確認します。','確認できた配置をモデルに適用、または印刷用に保存します。'],panels,confirm:q('[data-apply]'),isBusy,nextLabel:i=>i===1?(hasResult()?'結果を確認':'この条件で計算'):null,onAdvance:async i=>{if(i===1){if(hasResult())steps.go(2);else await compute();return false;}}});
  q('.editor-actions').before(q('[data-status]'),q('[data-error]'));
 },
 report(a){const links=a.groups?.reduce((n,g)=>n+(g.firstLayerCount||0),0);summary.textContent=a.plateCount+'枚 ／ '+a.sourceCount+'部品'+(links?' ／ 第1層の帯 '+links+'本':'')+(a.footExtension?.enabled?' ／ '+layoutFootResultText(a):'');},
 status(text){summary.textContent=text;},sync(){steps?.sync();},jump(selector){const el=q(selector);if(!el||el.closest('[data-rib-retired-controls]'))return;steps.reveal(el);el.scrollIntoView({block:'center'});(el.matches('input,select,button')?el:el.querySelector('input,select,button'))?.focus({preventScroll:true});},detail(){steps?.go(1,false);},reset(){steps?.reset();},calculating(){steps?.go(2,false);}
 };
}
