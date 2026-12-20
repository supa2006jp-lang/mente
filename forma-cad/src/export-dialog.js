import {repairPolicy,setRepairPolicy} from './export-repair-state.js';
import {featureEnabled} from './feature-switches.js';
import {exportScopeReview} from './export-scope-review.js';
import {colorChoiceRgb} from './color-choice.js';
import {createColorDetailCheck} from './four-color-detail-check.js';
import {createFourColorLayerView} from './four-color-layer-view.js';
export function createExportDialog({createPreview}={}){
 const dialog=document.createElement('dialog');
 dialog.id='export-dialog';
 dialog.setAttribute('aria-labelledby','export-title');
 dialog.innerHTML='<h2 id="export-title">出力</h2>'+
  '<label>形式<select id="export-format"></select></label><button type="button" id="export-model-repair" hidden>印刷用に修復</button>'+
  '<button type="button" id="export-four-colors" hidden>4色にまとめる</button>'+
  '<label id="export-repair-label">修復方針<select id="export-repair-policy"><option value="preserve">形状をできるだけ維持</option><option value="print">印刷を優先（小さな平面の穴も補完）</option></select></label>'+
  '<label id="export-target-label">対象<select id="export-target"></select></label>'+
  '<div id="export-options" hidden></div>'+
  '<div id="export-paint-tools" hidden></div>'+
  '<div class="export-review"><section><h3 id="export-contents-title">ファイルに含まれる内容</h3>'+
  '<div id="export-paint-list" hidden><input type="search" id="export-part-search" aria-label="部品名で検索" placeholder="部品名で検索">'+
  '<div><label><input type="checkbox" id="export-check-visible">表示中を選択</label><button type="button" id="export-clear-checks">チェック解除</button></div>'+
  '<small id="export-part-count" role="status"></small></div><ul id="export-contents" aria-live="polite"></ul></section>'+
  '<section id="export-preview" hidden><div class="export-preview-controls" role="group" aria-label="プレビューの視点">'+
  '<button type="button" id="export-preview-all">全体表示</button><button type="button" id="export-preview-selected" title="選んだ部品を拡大し、回転の中心にします" hidden disabled>ここを拡大</button>'+
  [['iso','斜め'],['front','正面'],['back','背面'],['left','左側面'],['right','右側面'],['top','上から見る'],['bottom','底面']].map(([key,label])=>
   '<button type="button" id="export-preview-'+key+'" data-preview-view="'+key+'" aria-pressed="false">'+label+'</button>').join('')+
  '<button type="button" id="export-color-compare" aria-pressed="false" hidden>元の色と比較</button></div>'+
  '<div id="export-viewport"><div id="export-color-wipe" hidden><span>元の色</span><span>変換後</span>'+
  '<button type="button" id="export-wipe-handle" role="slider" aria-label="元の色と変換後の境界" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" title="左右にドラッグ"></button></div></div>'+
  '<div id="export-print-colors"></div><div id="export-print-layers"></div><label id="export-auto-faces" hidden>自動サポートに任せる面<select id="export-auto-face"></select></label>'+
  '<p id="export-view-help"><span class="preview-mouse-help">左ドラッグで回転（Shift併用可）・右ドラッグで移動・ホイールでズーム</span>'+
  '<span class="preview-touch-help">1本指で回転・2本指で移動とズーム</span></p>'+
  '<p id="export-preview-status" role="status"></p></section></div>'+
  '<p id="export-detail" role="status"></p><button type="button" id="export-compare" hidden>修復前後を比較</button><div class="export-actions">'+
  '<button type="button" id="export-cancel">閉じる</button>'+
  '<button type="button" id="export-alternate" hidden></button>'+
  '<button type="button" id="export-confirm" class="accent"></button></div>';
 document.body.append(dialog);
 const find=id=>dialog.querySelector('#export-'+id);
 const format=find('format'),target=find('target'),contents=find('contents'),detail=find('detail'),confirm=find('confirm');
 const preview=find('preview'),previewStatus=find('preview-status'),autoSelect=find('auto-face');
 const excluded=document.createElement('div');excluded.id='export-excluded';contents.after(excluded);
 let formats=[],current=()=>true,revision=0,ready=false,payload,autoFaces=[],scopeSource=null,loadController=null;
 const paintTools=find('paint-tools');
 const paintList=find('paint-list'),search=find('part-search'),checkVisible=find('check-visible'),clearChecks=find('clear-checks');
 let painter=null,paintState=null,paintDetail='',cameraEntry=null,previousCamera=null;
 const directions=preview.querySelectorAll('[data-preview-view]');
 const fitPart=find('preview-selected');
 const view=createPreview?.(find('viewport'),(id,sourceColor,index,face,hit)=>pickPart(id,undefined,sourceColor,index,face,hit),name=>{
  for(const button of directions)button.setAttribute('aria-pressed',String(name===button.dataset.previewView));
 });
 const entries=()=>formats.find(item=>item.id===format.value)?.entries??[];
 const entry=()=>entries()[Number(target.value)];
 function pickPart(id,label,sourceColor,index,face,hit){
  if(painter)painter.pick(id,sourceColor,index,face,hit);
  else selectPart(view?.focused===id?null:id,label);
 }
 search.oninput=()=>painter?.search(search.value);
 checkVisible.onchange=()=>painter?.check(paintState.visibleIds,checkVisible.checked);
 clearChecks.onclick=()=>painter?.check([...paintState.checked],false);
 const compareColors=find('color-compare'),wipe=find('color-wipe'),handle=find('wipe-handle');
 let detailCheck=null,layerView=null,split=50,previousTools=null,paintSpace;
 function position(value){
  split=Math.max(0,Math.min(100,Math.round(value)));wipe.style.setProperty('--split',split+'%');
  wipe.firstElementChild.hidden=split===0;wipe.children[1].hidden=split===100;
  handle.setAttribute('aria-valuenow',String(split));handle.setAttribute('aria-valuetext','元の色 '+split+'%');
  view?.compare?.(wipe.hidden?null:split/100);
 }
 function comparison(on){
  wipe.hidden=!on;compareColors.setAttribute('aria-pressed',String(on));position(split);
  if(paintState)view?.recolor(paintState.palette,paintState.bodyColors,!on&&paintState.sampling,!on&&paintState.inspectSlot!==null?paintState:null,paintState);
 }
 compareColors.onclick=()=>comparison(wipe.hidden);
 function moveHandle(e){const box=wipe.getBoundingClientRect();if(box.width)position((e.clientX-box.left)*100/box.width);}
 handle.onpointerdown=e=>{if(e.button!==0)return;handle.setPointerCapture(e.pointerId);moveHandle(e);};
 handle.onpointermove=e=>{if(handle.hasPointerCapture(e.pointerId))moveHandle(e);};
 handle.onkeydown=e=>{
  const n=e.shiftKey?10:1,values={ArrowLeft:split-n,ArrowRight:split+n,Home:0,End:100,PageDown:split-10,PageUp:split+10};
  if(Object.hasOwn(values,e.key)){e.preventDefault();position(values[e.key]);}
 };
 function updatePaint(state){
  const selectionChanged=state.selected!==paintState?.selected;
  if(!wipe.hidden&&paintState&&(state.sampling!==paintState.sampling||state.inspectSlot!==paintState.inspectSlot))comparison(false);
  paintState=state;
  view?.refine?.(state.surfaceParts,paintSpace?.placement);
  view?.surfaceInput?.(state.surfaceInput);
  const help=find('view-help');
  help.querySelector('.preview-mouse-help').textContent=state.surfaceInput?.draw?'左ドラッグで塗る・Shift＋左ドラッグで回転・右ドラッグで移動・ホイールでズーム':'左ドラッグで回転（Shift併用可）・右ドラッグで移動・ホイールでズーム';
  help.querySelector('.preview-touch-help').textContent=state.surfaceInput?.draw?'1本指で塗る・使用中のブラシをもう一度押すと視点を操作':'1本指で回転・2本指で移動とズーム';
  view?.recolor(state.palette,state.bodyColors,wipe.hidden&&state.sampling,wipe.hidden&&state.inspectSlot!==null?state:null,state);
  view?.regionPreview?.(state.canPreview?painter.hoverRegion:null,state.previewRegion);
  detailCheck?.update(state);layerView?.update(state);
  if(view&&view.focused!==state.selected)view.focus(state.selected);
  fitPart.disabled=state.selected===null||!view?.has(state.selected);
  let visibleChecked=0;
  for(const button of contents.querySelectorAll('button[data-export-part]')){
   const id=button.exportPartId,color=state.rowColors.get(id);
   const item=button.parentElement,visible=state.visibleIds.has(id),checked=state.checked.has(id);
   item.hidden=!visible;
   if(item.paintCheck)item.paintCheck.checked=checked;
   if(visible&&checked)visibleChecked++;
   button.setAttribute('aria-pressed',String(id===state.selected));
   button.style.setProperty('--part-color',color?colorChoiceRgb(color):'transparent');
   if(selectionChanged&&visible&&id===state.selected){
    const row=button.getBoundingClientRect(),list=contents.getBoundingClientRect();
    if(row.top<list.top)contents.scrollTop+=row.top-list.top;
    else if(row.bottom>list.bottom)contents.scrollTop+=row.bottom-list.bottom;
   }
  }
  if(search.value!==state.query)search.value=state.query;
  checkVisible.disabled=state.visibleIds.size===0;checkVisible.checked=visibleChecked>0&&visibleChecked===state.visibleIds.size;
  checkVisible.indeterminate=visibleChecked>0&&!checkVisible.checked;clearChecks.disabled=!state.checked.size;
  find('part-count').textContent=state.visibleIds.size+' / '+state.bodyCount+' 部品　チェック '+state.checked.size+' 件';
  const native=entry().paintModel;
  const summary='変換前 '+state.originalCount+'色 → '+(native?'変換後 ':'出力 ')+state.count+'色 ／ '+state.bodyCount+' 部品。';
  const action=native?(state.changed?'適用すると部品と面の色を変更します。「元に戻す」で元の配色に戻せます。':'現在の色と同じです。'):'この配色で3MFを保存します。';
  detail.textContent=[summary,action,paintDetail].filter(Boolean).join(' ');
  ready=!native||state.changed;confirm.disabled=!ready;
 }
 function selectPart(id,label){
  view?.focus(id);
  const autoIndex=autoFaces.findIndex(face=>face.id===id),autoFace=autoFaces[autoIndex];
  autoSelect.value=autoFace?String(autoIndex):'';
  previewStatus.textContent=autoFace?autoFace.detail:id===null?
   (autoFaces.length?'青い面をクリックすると、自動サポートに任せる理由を確認できます。':'一覧の名前を選ぶと、その部品を強調します。'):
   label+'を強調しています。';
  for(const button of contents.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.exportPartId===id));
 }
 find('preview-all').onclick=()=>{if(painter)painter.pick(null);else selectPart(null);view?.fit();};
 fitPart.onclick=()=>view?.fitSelected();
 window.addEventListener('keydown',event=>{
  if(!dialog.open||!painter||(!dialog.contains(event.target)&&event.target!==document.body)||
   event.isComposing||event.altKey||!(event.ctrlKey||event.metaKey))return;
  const key=event.key.toLowerCase();
  if(key!=='z'&&key!=='y')return;
  if(event.target.closest?.('textarea,input[type=text],input[type=search],[contenteditable=true]'))return;
  event.preventDefault();event.stopPropagation();painter.travel(key==='y'||event.shiftKey);
 },{capture:true});
 for(const button of directions)button.onclick=()=>view?.view(button.dataset.previewView);
 autoSelect.onchange=()=>selectPart(autoSelect.value===''?null:autoFaces[Number(autoSelect.value)]?.id??null);
 function clearPreview(nextEntry=null){
  if(!nextEntry||cameraEntry!==nextEntry)previousTools=null;
  else if(detailCheck)previousTools={painter,check:detailCheck.preferences(),layers:layerView?.preferences(),compare:!wipe.hidden,split};
  previousCamera=nextEntry&&cameraEntry===nextEntry?(view?.cameraState?.()??previousCamera):null;
  cameraEntry=nextEntry;
  find('alternate').hidden=true;
  loadController?.abort();loadController=null;
  payload=undefined;paintSpace=null;view?.clear();preview.hidden=true;excluded.replaceChildren();find('compare').hidden=true;find('compare').onclick=null;
  detailCheck?.dispose();detailCheck=null;layerView?.dispose();layerView=null;wipe.hidden=true;compareColors.hidden=true;compareColors.setAttribute('aria-pressed','false');split=50;
  painter=null;paintState=null;paintDetail='';paintTools.replaceChildren();paintTools.hidden=true;paintList.hidden=true;previewStatus.hidden=false;fitPart.hidden=true;fitPart.disabled=true;
  find('view-help').querySelector('.preview-mouse-help').textContent='左ドラッグで回転（Shift併用可）・右ドラッグで移動・ホイールでズーム';
  find('view-help').querySelector('.preview-touch-help').textContent='1本指で回転・2本指で移動とズーム';
  autoFaces=[];autoSelect.replaceChildren();find('auto-faces').hidden=true;
  dialog.classList.remove('has-model-preview');
 }
 function drawRows(rows){
  contents.replaceChildren(...rows.map(row=>{
   const item=document.createElement('li'),interactive=!!painter||view?.has(row.id);
   const text=interactive?document.createElement('button'):item;
   text.textContent=row.label;
   if(row.detail){const small=document.createElement('small');small.textContent=row.detail;text.append(small);}
   if(interactive){
    text.type='button';text.exportPartId=row.id;text.dataset.exportPart=String(row.id);
    if(row.color)text.style.setProperty('--part-color',row.color);
    text.setAttribute('aria-pressed','false');
    text.onclick=()=>pickPart(row.id,row.label);
    if(painter){
     const check=document.createElement('input');check.type='checkbox';check.dataset.checkPart=String(row.id);
     check.setAttribute('aria-label',row.label+' をまとめ塗りに選択');check.onchange=()=>painter.check([row.id],check.checked);
     item.className='four-color-part-row';item.paintCheck=check;item.append(check);
    }
    item.append(text);
   }
   return item;
  }));
 }
 async function showEntry(){
  const token=++revision,item=entry();
  const currentEntry=()=>token===revision&&dialog.open&&current();
  clearPreview(item);
  ready=!item?.load&&!item?.scopeIds;
  confirm.textContent=item?.action??'保存する';confirm.disabled=!item||!ready;
  drawRows(item?.rows??[]);
  detail.textContent=item?.load?'出力対象を確認しています…':item?.detail??'';
  if(!item?.load&&!item?.scopeIds)return;
  try{
   loadController=new AbortController();
   const loaded=item.load?await item.load(currentEntry,{signal:loadController.signal,progress:message=>{if(currentEntry())detail.textContent=message;}}):{rows:item.rows};
   let {rows,parts,plateSize,data,detail:loadedDetail,action,compare,autoFaces:faces=[]}=loaded;
   if(!currentEntry())return;
   painter=loaded.painter??null;
   if(painter){
    paintSpace=loaded.printCheck;painter.configureSpace(paintSpace);
    paintTools.hidden=false;paintList.hidden=false;previewStatus.hidden=true;fitPart.hidden=false;
    painter.mount(paintTools,state=>{if(currentEntry())updatePaint(state);});
   }
   if(item.scopeIds&&scopeSource){const review=exportScopeReview(scopeSource(),item.scopeIds,parts,loaded.scopePlacement);parts=review.parts;loadedDetail=[loadedDetail,review.summary].filter(Boolean).join(' ');rows=(rows||[]).map(row=>({...row,detail:[row.detail,review.hiddenIncluded.includes(row.id)?'非表示ですが保存されます':''].filter(Boolean).join(' ／ ')}));if(review.excluded.length){const h=document.createElement('h4');h.textContent='保存しない部品';excluded.append(h);for(const row of review.excluded){const p=document.createElement('p');p.dataset.excludedBody=row.id;p.textContent=row.label+'：'+row.reason;excluded.append(p);}}}
   let warning='';
   if(view&&parts?.length){
    preview.hidden=false;dialog.classList.add('has-model-preview');
    if(view.show(parts,plateSize,{paint:!!painter,cameraState:previousCamera})){
     if(painter){
      compareColors.hidden=false;
      const restore=previousTools?.painter===painter?previousTools:null;
      detailCheck=createColorDetailCheck(find('print-colors'),painter,loaded.printCheck,(id,box)=>{
       painter.selectDetail(id);view.fitRegion(box);
      },restore?.check);
      layerView=createFourColorLayerView(find('print-layers'),painter,loaded.printCheck,restore?.layers);
      if(restore?.compare){split=restore.split;comparison(true);}
     }
     autoFaces=faces.filter(face=>view.has(face.id));
     find('auto-faces').hidden=!autoFaces.length;
     if(autoFaces.length)autoSelect.replaceChildren(new Option('すべての面（'+autoFaces.length+'面）',''),
      ...autoFaces.map((face,i)=>new Option(face.label,String(i))));
     if(!painter)selectPart(null);
    }
    else{
     preview.hidden=true;dialog.classList.remove('has-model-preview');
     warning='3Dプレビューを表示できませんでした。';
    }
   }
   drawRows(rows);detail.textContent=[loadedDetail??item.detail,warning].filter(Boolean).join(' ');
   if(action)confirm.textContent=action;
   if(compare){find('compare').hidden=false;find('compare').onclick=compare;}
   payload=data;confirm.disabled=!!item.blocked;ready=!item.blocked;
   if(painter){paintDetail=detail.textContent;updatePaint(painter.state());}
   if(ready&&loaded.alternateLabel&&item.alternate){find('alternate').textContent=loaded.alternateLabel;find('alternate').hidden=false;}
  }catch(error){
   if(token!==revision||!dialog.open)return;
   detail.textContent=error.message;
   const index=Number(target.value),repair=formats.find(f=>f.id==='repairModel')?.entries[index];
   if(error.code==='color3mf-geometry'&&item.repairInFourColors?.()&&repair?.useFourColors){
    const button=document.createElement('button');button.type='button';button.id='export-four-color-repair';button.textContent='4色で一体修復を確認';
    button.onclick=()=>{if(currentEntry()){repair.useFourColors();format.value='repairModel';showFormat(index);}};
    detail.append(' 印刷用に重なる部品を一体化できます。 ',button);
   }
  }
 }
 function selectEntry(){
  const options=find('options'),item=entry();
  options.replaceChildren();options.hidden=!item?.controls;
  item?.controls?.(options,showEntry);showEntry();
 }
 function showFormat(initialTarget=0){
  find('contents-title').textContent=format.value==='fourColors'?'対象の部品':'ファイルに含まれる内容';
  find('model-repair').hidden=format.value==='repairModel'||!formats.some(c=>c.id==='repairModel');
  find('four-colors').hidden=format.value==='fourColors'||!formats.some(c=>c.id==='fourColors');
  find('repair-label').hidden=!featureEnabled('repairPolicy')||!['stl','color3mf','bambu3mf'].includes(format.value);find('repair-policy').value=repairPolicy();
  const choices=entries();
  target.replaceChildren(...choices.map((item,i)=>new Option(item.label,String(i))));
  if(choices[initialTarget])target.value=String(initialTarget);
  find('target-label').hidden=choices.length<2;
  selectEntry();
 }
 find('cancel').onclick=()=>dialog.close();
 find('model-repair').onclick=()=>{const index=Number(target.value);format.value='repairModel';showFormat(index);};
 find('four-colors').onclick=()=>{format.value='fourColors';showFormat();};
 find('repair-policy').onchange=()=>{setRepairPolicy(find('repair-policy').value);showEntry();};
 format.onchange=()=>showFormat();target.onchange=selectEntry;
 function runEntry(alternate=false){
  const item=entry();
  if(!item||!ready)return;
  if(!current()){
   detail.textContent='出力対象が変わりました。閉じて出力を開き直してください。';
   confirm.disabled=true;return;
  }
  const data=payload,paint=paintState;dialog.close();
  if(alternate)item.alternate(data);else if(paint)item.run(data,paint);else item.run(data);
 }
 confirm.onclick=()=>runEntry();
 find('alternate').onclick=()=>runEntry(true);
 dialog.addEventListener('close',()=>{if(!dialog.open){revision++;clearPreview();formats=[];contents.replaceChildren();detail.replaceChildren();find('options').replaceChildren();scopeSource=null;current=()=>true;}});
 return {
  get active(){return dialog.open;},
  cancel(){if(dialog.open)dialog.close();},
  open({choices,initial,initialTarget,isCurrent=()=>true,title='出力',scope=null}){
   find('title').textContent=title;
   formats=choices.filter(choice=>choice.entries.length);
   if(!formats.length)return;
   current=isCurrent;scopeSource=scope;
   format.replaceChildren(...formats.map(item=>new Option(item.label,item.id)));
   if(formats.some(item=>item.id===initial))format.value=initial;
   if(!dialog.open)dialog.showModal();
   showFormat(initialTarget);format.focus();
  },
 };
}
