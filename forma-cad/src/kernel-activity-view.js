import {hingeCommandName} from './tool-catalog.js';
import {subscribeKernelActivity} from './kernel-client.js';
import {workLog} from './work-timings.js';
const names={sculpt:'スカルプトの確定',sculptPreview:'スカルプトのプレビュー',printSupport:'連結リブサポートの作成',assemblyMate:'部品の位置合わせ・固定',assemblyInfo:'位置合わせの基準面',assemblyRelease:'固定の解除',join:'結合・切り取り',fillet:'フィレット',chamfer:'面取り',replay:'履歴の再計算',compactProject:'保存データの整理',extrusionBatch:'押し出し',barrierPreparedPreview:'バリア押し出しのプレビュー・確定準備',extrusion:'押し出し',move:'移動／回転',shell:'シェル',enclose:'囲み形成',coilJoint:'コイル接合',stepImport:'STEP読込',coil:'コイル',revolve:'回転体',pipe:'パイプ',loft:'ロフト',thread:'ねじ',offset:'オフセット平面',circular:'円形状パターン',rectangular:'矩形状パターン',printLayout:'印刷配置',qrCode:'QRコード'};
Object.assign(names,{offsetHinge:hingeCommandName,stlMeshes:'STL出力',threadDisplayMeshes:'ねじの軽量表示'});
Object.assign(names,{legacyDisplayRebuild:'保存モデルの形状を再構築',repairProjectDisplay:'保存モデルの表示を確認'});
Object.assign(names,{machiningValueTrial:'加工できる寸法を検査',exactExtrusionPreview:'加工後のCADプレビュー'});
Object.assign(names,{interiorEdges:'内側の辺の選択'});
Object.assign(names,{selectionTemplateExport:'選択部品の保存',selectionTemplateImport:'選択部品の読み込み'});
Object.assign(names,{geometryGapRepair:'隙間の修正プレビュー',geometryHealth:'形状の精度・微小箇所の検査',resize:'サイズ変更・寸法維持',bodyComponents:'離れた部品の検査',compareShapes:'加工前後の比較'});
export function installKernelActivityView({host,onFailure,onSuccess,getBodyName,getFeatures}){
 const panel=document.createElement('section');panel.id='kernel-activity-panel';panel.className='workspace-panel';panel.hidden=true;panel.innerHTML='<strong id="kernel-activity-title"></strong><p id="kernel-activity-status" role="status" aria-live="polite"></p><progress id="kernel-activity-progress" style="width:100%"></progress><p id="kernel-activity-time"></p><button id="kernel-activity-cancel" type="button">この処理を中止</button>';
 panel.setAttribute('popover','manual');host.parentElement.append(panel);const q=name=>panel.querySelector('#kernel-activity-'+name),jobs=new Map();let clientIndex=0;const clients=new WeakMap();let timer=null,active=null;
 const records=[],aiClient={cancel:id=>jobs.get('ai:'+id)?.cancel?.()};
 const historyButton=document.createElement('button');historyButton.type='button';historyButton.id='task-history';historyButton.textContent='処理履歴';document.querySelector('.navigation').append(historyButton);
 const history=document.createElement('dialog');history.className='workspace-hub';history.id='task-history-dialog';history.innerHTML='<h3>処理履歴</h3><p>直近20件。失敗した加工は問題箇所を確認して再試行できます。</p><div data-rows></div><button data-close>閉じる</button>';document.body.append(history);history.querySelector('[data-close]').onclick=()=>history.close();
 function renderHistory(){const list=history.querySelector('[data-rows]');list.replaceChildren();for(const row of records){const el=document.createElement('p');el.textContent=row.name+' ／ '+({completed:'完了',cancelled:'中止',error:'失敗'})[row.state]+' ／ '+row.seconds+'秒'+(row.target?' ／ '+row.target:'')+(row.error?'\n'+row.error:'');if(row.state==='error'&&row.spec&&row.features&&(!getFeatures||row.features===getFeatures())){const retry=document.createElement('button');retry.textContent='問題箇所・修正候補を見る';retry.onclick=()=>{history.close();onFailure?.(row.failure,row.spec,row.features);};el.append(retry);}list.append(el);}if(!records.length)list.textContent='処理履歴はまだありません。';}
 historyButton.onclick=()=>{renderHistory();history.showModal();};
 function remember(job){
  const op=job.spec?.type==='preview'?job.spec.operation:job.spec;
  const ids=op?.targets||op?.targetBodies||[op?.target].filter(Boolean);
  const row={name:job.name||names[op?.type]||'形状計算',state:job.state,
   seconds:Math.max(0,Math.round((Date.now()-(job.started||job.created||Date.now()))/1000)),
   target:ids.map(id=>getBodyName?.(id)||id).join('、'),error:job.error?.message||''};
  // Request payloads can contain full meshes or imported files. Only the
  // most recent failure offers a retry; completed items need just the text.
  if(job.state==='error'){
   for(const old of records){delete old.features;delete old.spec;delete old.failure;}
   Object.assign(row,{features:job.features,spec:job.spec,failure:job.error});
  }
  records.unshift(row);records.splice(20);if(history.open)renderHistory();
 }
 window.addEventListener('forma-task-progress',({detail:e})=>{const id='ai:'+e.id,job={...jobs.get(id),...e,name:'AIモデリング',progress:{stage:e.stage},client:aiClient,spec:{type:'ai'}};if(['completed','error','cancelled'].includes(e.state)){remember({...job,spec:null});jobs.delete(id);}else jobs.set(id,job);render();});
 const key=event=>{if(!clients.has(event.client))clients.set(event.client,++clientIndex);return clients.get(event.client)+':'+event.id;};
 function render(){
  active=[...jobs.values()].find(job=>job.state!=='queued')||[...jobs.values()][0];panel.hidden=!active;if(!active){try{panel.hidePopover();}catch{}clearInterval(timer);timer=null;return;}
  const operation=active.spec?.type==='preview'?active.spec.operation:active.spec,type=operation?.type||'形状計算';q('title').textContent=(active.spec?.type==='preview'?'プレビュー：':'')+(active.name||names[type]||'形状計算');q('status').textContent=active.progress?.stage||(active.state==='queued'?'前の計算を待っています':'形状を計算しています…');
  const p=active.progress;if(Number.isFinite(p?.current)&&Number.isFinite(p?.total)&&p.total>0){q('progress').max=p.total;q('progress').value=Math.max(0,Math.min(p.total,p.current));}else q('progress').removeAttribute('value');
  q('time').textContent='経過 '+Math.floor((Date.now()-(active.started||active.created))/1000)+' 秒'+(jobs.size>1?' ／ 他に '+(jobs.size-1)+' 件':'');
  const dialog=document.querySelector('dialog[open]');if(dialog&&!dialog.contains(panel)){panel.style.cssText='';dialog.append(panel);}else if(!dialog&&panel.parentElement!==host.parentElement){panel.style.cssText='';host.parentElement.append(panel);}
  try{if(!panel.matches(':popover-open'))panel.showPopover();}catch{}
  if(!timer)timer=setInterval(render,1000);
 }
 const timers=new Map();
 subscribeKernelActivity(event=>{
  if(event.spec&&event.state==='started'){
   const preview=event.spec.type==='preview',op=preview?event.spec.operation:event.spec;
   const name=op?.type==='drawingCoordinates'?'作図用の精密な座標':names[op?.type]||'形状計算';
   timers.set(key(event),workLog.begin(preview?name+'のプレビュー':name));
  }else if(['completed','error','cancelled'].includes(event.state)){
   const id=key(event);
   timers.get(id)?.(event.state==='completed'?'done':event.state);
   timers.delete(id);
  }
  if(event.state==='deferred'||['drawingCoordinates','printLayoutInfo','geometryHistoryTrace','assemblyAudit','assemblyAuditPair'].includes(event.spec?.type)||!event.spec)return;
  const id=key(event);
  if(['completed','error','cancelled'].includes(event.state)){remember({...jobs.get(id),...event});jobs.delete(id);if(['machiningValueTrial','repairProjectDisplay','legacyDisplayRebuild'].includes(event.spec.type)){render();return;}if(event.state==='error'&&(event.error?.code!=='timeout'||event.started))onFailure?.(event.error,event.spec,event.features);if(event.state==='completed')onSuccess?.(event);}
  else jobs.set(id,{...(jobs.get(id)||{}),...event});render();
 });
 q('cancel').onclick=()=>{if(active)active.client.cancel(active.id);};
 return {get busy(){return jobs.size>0;}};
}
