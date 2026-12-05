import {installRibComparisonUI} from './reinforcement-rib-comparison-ui.js';
import {headDefaults,reviewConfig,ribReviewModelKey,makeRibReport,restoreRibReview,ribReportStale} from './reinforcement-rib-report.js';
export function installRibReportUI({dialog,showRegions,metadataChanged}){
 const q=s=>dialog.querySelector(s),block=document.createElement('div');
 block.innerHTML=`<fieldset data-head-settings><legend>印刷ヘッドの接近確認</legend><label><input type="checkbox" data-head-enabled data-no-preview>ヘッド外形を指定して確認する</label><div data-head-dimensions></div><p>ノズル中心を軸とする円筒で外形を指定します。半径はファン等を含む最大張り出し、下面はノズル先端からの高さです。初期値は実機に合わせてください。</p></fieldset><p data-report-state role="status"></p><div data-head-results></div><details data-saved-report><summary>保存する検査結果の詳細</summary><p data-report-summary></p><div data-saved-contacts></div></details><button type="button" data-report-clear>保存する検査結果を解除</button><p>検査結果・位置合わせ・ヘッド寸法は「作成／変更を適用」の後、モデルファイルに保存されます。モデルや検査条件が変わると再検査が必要になります。G-code本体と経路表示は保存しません。再検査にはファイルを選び直してください。</p>`;
 q('[data-gcode-run]').before(block);
 for(const [name,label,min,max]of [['radius','ヘッド外形の半径（mm）',.5,150],['clearance','ノズル先端からヘッド下面まで（mm）',.1,150],['height','円筒外形の高さ（mm）',1,300],['margin','接近の余裕（mm）',0,10]]){const l=document.createElement('label'),input=document.createElement('input');l.textContent=label;Object.assign(input,{type:'number',step:'any',value:headDefaults[name],min,max});input.dataset.head=name;input.dataset.noPreview='';l.append(input);q('[data-head-dimensions]').append(l);}
 let state={config:reviewConfig(),report:null},modelKey=null;
 const comparison=installRibComparisonUI({host:block,current:()=>({report:state.report,modelKey,config:config()}),metadataChanged});
 function config(){return reviewConfig({offset:['x','y','z'].map(k=>Number(q(`[data-alignment=${k}]`).value)),rotation:Number(q('[data-alignment=angle]').value),confirmed:q('[data-gcode-confirm]').checked,extrusionMode:q('[data-gcode-extrusion]').value,head:{enabled:q('[data-head-enabled]').checked,...Object.fromEntries([...q('[data-head-dimensions]').querySelectorAll('input')].map(i=>[i.dataset.head,i.valueAsNumber]))}});}
 function write(c){for(const [i,k]of ['x','y','z'].entries())q(`[data-alignment=${k}]`).value=c.offset[i];q('[data-alignment=angle]').value=c.rotation;q('[data-gcode-confirm]').checked=c.confirmed;q('[data-gcode-extrusion]').value=c.extrusionMode;q('[data-head-enabled]').checked=c.head.enabled;for(const input of q('[data-head-dimensions]').querySelectorAll('input'))input.value=c.head[input.dataset.head];}
 function status(){const el=q('[data-report-state]');if(!state.report){el.textContent='保存する検査結果：なし';el.dataset.stale='none';return;}let stale=true;try{stale=ribReportStale(state.report,modelKey,config());}catch{}el.dataset.stale=String(stale);el.textContent=(stale?'再検査が必要：モデル・条件が変更されたか、形状確認中です。':'保存する検査結果：現在のモデル・条件と一致。')+' ／ '+state.report.file.name+' ／ '+new Date(state.report.checkedAt).toLocaleString('ja-JP');}
 function render(){
  status();const host=q('[data-saved-contacts]'),head=q('[data-head-results]'),summary=q('[data-report-summary]');host.replaceChildren();head.replaceChildren();summary.textContent='';const r=state.report?.result;if(!r)return;
  summary.textContent=`押出経路 ${r.total} 区間・高さ ${r.layers} 種類。${r.confirmed?'位置確認済み。':'位置未確認。'}${(r.warnings||[]).join(' ／ ')}`;
  for(const [i,c]of r.contacts.entries()){const b=document.createElement('button');b.type='button';b.dataset.savedContact=String(i);b.dataset.connection=c.connection?.status||c.status;b.textContent=`接続 ${i+1}：`+({connected:'連続推定',disconnected:'経路の途切れ',unknown:'判定不可',unaligned:'位置未確認',missing:'付近の経路なし',nearby:'付近に経路あり'}[b.dataset.connection]||'未確認')+` ／ 押出幅 ${c.widths.join(', ')||'不明'}・層厚 ${c.heights.join(', ')||'不明'}`;b.onclick=()=>showRegions(c.connection?.layers?.some(l=>l.gap)?c.connection.layers.filter(l=>l.gap).map(l=>l.gap):[[c.point.map(n=>n-1),c.point.map(n=>n+1)]]);host.append(b);}
  if(r.head){const h=r.head,p=document.createElement('p');p.dataset.headStatus=h.status;p.textContent='ヘッド接近：'+({disabled:'確認OFF',unaligned:'位置未確認',unknown:'未確認の経路あり',near:'接近候補 '+h.conflictCount+' 移動',checked:'検査した経路で接近候補なし'}[h.status]||'未確認')+' ／ 積層経路 '+h.deposited+' 区間。'+(h.warnings||[]).join(' ／ ');head.append(p);for(const c of h.conflicts||[]){const b=document.createElement('button');b.type='button';b.textContent=`G-code ${c.line}行：${c.printedLine}行で積層した部分に接近`;b.onclick=()=>showRegions([c.bounds]);head.append(b);}const note=document.createElement('p');note.textContent=h.note;head.append(note);}
 }
 function changed(){status();try{state.config=config();}catch{}metadataChanged();}
 for(const input of dialog.querySelectorAll('[data-alignment],[data-gcode-confirm],[data-gcode-extrusion],[data-head-settings] input')){input.addEventListener('input',changed);input.addEventListener('change',changed);}
 q('[data-gcode-center]').addEventListener('click',changed);q('[data-gcode-file]').addEventListener('change',()=>{state.report=null;render();changed();});
 q('[data-report-clear]').onclick=()=>{state.report=null;render();metadataChanged();};
 return {
  options:config,read(){return {...structuredClone(state),config:config(),comparison:comparison.read()};},
  invalidate(){modelKey=null;status();},
  reset(saved){modelKey=null;state=restoreRibReview(saved)||{config:reviewConfig(),report:null};write(state.config);comparison.reset(saved?.comparison);render();},
  inspect(a,target){modelKey=ribReviewModelKey(a,target);status();metadataChanged();},
  result(result,file){state={config:config(),report:makeRibReport(result,file,modelKey,config())};render();metadataChanged();}
 };
}
