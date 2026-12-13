import {ribFold,ribStepUI} from './rib-step-ui.js';
export function installRibWorkflowUI(dialog,{compute,hasResult,isBusy}){
 const form=dialog.querySelector('form'),q=s=>dialog.querySelector(s);
 const groups=Object.fromEntries(['basic','connections','inspection','records'].map(key=>{const group=document.createElement('section');group.dataset.ribStep=key;return [key,group];}));
 const connectionSelectors='[data-local-support],[data-contact-editor],[data-rib-segments],[data-level-editor],[data-rib-follow]',inspectionSelectors='[data-print-review],[data-gcode-review],[data-root-check],[data-tool-check],[data-rib-repairs],[data-check-settings],[data-checks],[data-rib-reduction],[data-rib-animation],[data-rib-feedback],[data-rib-structures]',recordSelectors='[data-rib-observations],[data-trials],[data-local-coupon],[data-linked-trials]';
 // Flatten extension containers, then move existing controls without replacing their listeners.
 for(const div of [...form.children])if(div.tagName==='DIV'&&div.children.length&&[...div.children].every(n=>n.tagName==='DETAILS'))div.replaceWith(...div.children);
 let last='basic';for(const child of [...form.children]){
  if(child.matches('[data-status],[data-error],.editor-actions'))continue;let key='basic';
  if(child.matches('[data-rib-contact-size]')||child.matches(connectionSelectors)||child.querySelector('[name=removal],[name=toolClearance],[name=gap],[data-pick]'))key='connections';
  else if(child.matches(inspectionSelectors))key='inspection';else if(child.matches(recordSelectors))key='records';else if(child.tagName==='P')key=last;
  groups[key].append(child);last=key;
 }
 form.prepend(...Object.values(groups));
 // The old scrolling navigation is replaced by one task at a time.
 const label=name=>q('[name='+name+']')?.closest('label'),settings=groups.connections,output=document.createElement('section');form.append(output);
 const print=label('material').closest('fieldset');
 const printExtra=ribFold(print,'押出線数・層数を調整');for(const name of ['sizing','lines','layers'])printExtra.append(label(name));printExtra.append(q('[data-preset]'));
 for(const name of ['toolClearance','removal','wallStyle','direction','pitch']){const n=label(name);if(n)settings.prepend(n);}
 label('pitch').after(q('[data-first-layer]'));
 const basic=groups.basic,advanced=ribFold(settings,'壁・接続の詳細設定');
 for(const child of [...basic.children])if(!child.contains(q('[name=target]'))&&child!==print)advanced.append(child);
 for(const child of [...settings.children])if(child!==advanced&&!child.matches('[data-rib-contact-size]')&&child.tagName==='DETAILS')advanced.append(child);
 ribFold(output,'試し刷り・実物の記録',[...groups.records.children]);groups.records.remove();
 const inspection=groups.inspection;
 for(const [title,selectors] of [
  ['接続・強度の目安を詳しく確認','[data-root-check],[data-rib-repairs],[data-print-review],[data-tool-check]'],
  ['リブの材料を減らす案を比較','[data-rib-reduction],[data-rib-structures]'],
  ['G-code・取り外し手順を確認','[data-gcode-review],[data-rib-animation],[data-rib-feedback]']
 ])ribFold(inspection,title,[...inspection.querySelectorAll(selectors)]);
 
 const steps=ribStepUI(dialog,{labels:['対象・印刷条件','補強の設定','確認・調整','モデルに適用'],hints:['補強する部品と材料・ノズル径を確認します。','横つなぎの高さ間隔とリブの向きを決めます。変更するとプレビューを更新します。','画面の形状と検査結果を確認します。','確認した補強リブをモデルへ反映します。'],panels:[basic,settings,groups.inspection,output],confirm:q('[type=submit]'),isBusy,nextLabel:i=>i===1?(hasResult()?'結果を確認':'この条件で計算'):null,onAdvance:async i=>{if(i===1){steps.go(2);await compute();return false;}}});
 q('.editor-actions').before(q('[data-status]'),q('[data-error]'));
 const style=document.createElement('style');style.textContent='#reinforcement-rib-dialog [data-rib-workflow]{display:flex;flex-wrap:wrap;gap:4px}#reinforcement-rib-dialog [data-rib-step]{min-width:0;scroll-margin-top:75px;border-top:1px solid #526777;margin-top:12px;padding-top:4px}#reinforcement-rib-dialog [data-rib-step] h3{font-size:15px;color:#8cdae9;margin:9px 0}#reinforcement-rib-dialog [data-contact-edit]{padding:8px;border:1px solid #536c80;border-radius:6px;margin:8px 0}#reinforcement-rib-dialog [data-root-results] button,#reinforcement-rib-dialog [data-head-results] button{white-space:normal;max-width:100%;margin:3px}#reinforcement-rib-dialog [data-root-status=thin]{border-color:#f7a658}#reinforcement-rib-dialog [data-rib-step] p{overflow-wrap:anywhere}';document.head.append(style);
 function jump(selector){const el=q(selector);if(!el)return;steps.reveal(el);for(let p=el;p&&p!==dialog;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;el.scrollIntoView({block:'center',behavior:'smooth'});(el.matches('input,select,button')?el:el.querySelector('input,select,button'))?.focus({preventScroll:true});}
 return {jump,reset:steps.reset,sync:steps.sync,issue(code){const suffix=code.split(':').at(-1),selector=/unmatched-contact|thin-neck|few-layers|layer-rounding/.test(suffix)?'[data-contact-editor]':/source-thin|source-root/.test(suffix)?'[data-root-check]':/bed-contact-source|first-layer/.test(suffix)?'[name=firstLayerLink]':/bed-contact/.test(suffix)?'[name=footWidth]':/bed|floating|below/.test(suffix)?'[data-check-settings]':/tool|removal-blocked/.test(suffix)?'[data-tool-check]':/print-.*gap/.test(suffix)?'[data-local-support]':/segment/.test(suffix)?'[data-rib-segments]':'[data-rib-repairs]';jump(selector);}};
}
