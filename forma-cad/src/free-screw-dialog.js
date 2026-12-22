import * as THREE from 'three';
import {pipeProfile,pipeThreadFields,pipeThreadSize} from './pipe-thread.js';
import {threadTypeOptions,pipeThreadOptions,pipeSummary} from './pipe-thread-ui.js';
import {draggableDialog} from './draggable-dialog.js';
import {createFreeScrewFitView} from './free-screw-fit-view.js';
import {installFreeScrewPresets} from './free-screw-presets.js';
import {freeHexNutSettings,freeScrewSettings,recommendedCrossDepth,screwCoarsePitches,screwDriveDefaults,screwDriveTypes,screwHeadDefaults,screwHeadTypes,screwNutDefaults,screwNutShapes,screwWorldZ} from './free-screw-settings.js';

const options=items=>Object.entries(items).map(([value,label])=>'<option value="'+value+'">'+label+'</option>').join('');

export function createFreeScrewDialog({kernel,scene,host,getFeatures,getBody,place,placeNut,apply,fit,notify,canMakePocket,openPocket}){
 const section=createFreeScrewFitView(host);
 const dialog=document.createElement('dialog');
 dialog.id='free-screw-dialog';
 dialog.setAttribute('aria-labelledby','free-screw-title');
 dialog.innerHTML=`<form id="free-screw-form">
 <div class="dialog-heading"><h2 id="free-screw-title">ねじを新規作成</h2>
 <button type="button" id="free-screw-close" aria-label="閉じる">×</button></div>
 <p id="free-screw-pocket-fit" hidden></p>
 <fieldset><legend>首下</legend><div class="screw-fields">
 <label style="grid-column:1 / -1">ねじの規格<select id="free-screw-type">${threadTypeOptions}</select></label>
 <label><span id="free-screw-size-label">Mサイズ</span><select id="free-screw-diameter"></select></label>
 <label>ピッチ (mm)<input id="free-screw-pitch" type="number" min="0.001" step="any" required></label>
 <p id="free-screw-pipe-info" role="status" style="white-space:pre-line;grid-column:1 / -1" hidden></p>
 <label>首下の長さ (mm)<input id="free-screw-length" type="number" min="0.1" step="any" required></label>
 <label>方向<select id="free-screw-hand"><option value="right">右ねじ</option><option value="left">左ねじ</option></select></label>
 <label>ねじ山の範囲<select id="free-screw-thread-mode"><option value="full">首下全体</option><option value="partial">先端側だけ</option></select></label>
 <label>先端からのねじ山の長さ (mm)<input id="free-screw-thread-length" type="number" min="0.1" step="any" required></label>
 <label>先端の面取り C (mm)<input id="free-screw-chamfer" type="number" min="0" step="any" required></label>
 </div></fieldset>
 <fieldset><legend>頭部</legend><div class="screw-fields">
 <label>形状<select id="free-screw-head">${options(screwHeadTypes)}</select></label>
 <label><span id="free-screw-head-size-label">頭部の外径 (mm)</span><input id="free-screw-head-size" type="number" min="0.1" step="any" required></label>
 <label>頭部の高さ (mm)<input id="free-screw-head-height" type="number" min="0.2" step="any" required></label>
 <label>横棒の太さ (mm)<input id="free-screw-bar-thickness" type="number" min="0.2" step="any" required></label>
 </div><p id="free-screw-countersunk-note" hidden>皿頭の傾斜部分は頭部の高さに含まれます。</p></fieldset>
 <fieldset><legend>工具穴</legend><div class="screw-fields">
 <label>締め付け方式<select id="free-screw-drive">${options(screwDriveTypes)}</select></label>
 <label><span id="free-screw-drive-size-label">溝の長さ (mm)</span><input id="free-screw-drive-size" type="number" min="0.1" step="any" required></label>
 <label><span id="free-screw-drive-depth-label">工具穴の深さ (mm)</span><input id="free-screw-drive-depth" type="number" min="0.05" step="any" required></label>
 </div>
 <button type="button" id="free-screw-cross-depth" hidden></button></fieldset>
 <label>置く向き<select id="free-screw-placement"><option value="tip-down">先端を下にする</option><option value="head-down">頭部を下にする（上下反転）</option></select></label>
 <fieldset><legend>相手ナット</legend>
 <label class="screw-check"><input id="free-screw-nut-enabled" type="checkbox">ねじとナットを一緒に作成</label>
 <div id="free-screw-nut-fields" hidden>
 <div class="screw-fields">
 <label>外形<select id="free-screw-nut-shape">${options(screwNutShapes)}</select></label>
 <label>ナットの高さ (mm)<input id="free-screw-nut-height" type="number" min="0.1" step="any" required></label>
 <label>ナットの肉厚 (mm)<input id="free-screw-nut-wall" type="number" min="0.1" step="any" required></label>
 <label>逃がし量 (mm)<input id="free-screw-nut-clearance" type="number" min="0.001" step="any" required></label>
 </div>
 <label class="screw-check"><input id="free-screw-nut-auto" type="checkbox">ナット側を自動プル</label>
 <button type="button" id="free-screw-section" disabled>組み合わせを断面で確認</button>
 <button type="button" id="free-screw-pocket" hidden disabled>作成して埋め込み穴へ</button>
 <button type="button" id="free-screw-nut-first" hidden>ナットを先に埋め込む</button>
 </div></fieldset>
 <p id="free-screw-error" role="status"></p>
 <div class="editor-actions">
 <button type="button" id="free-screw-fit" disabled>プレビューにフィット</button>
 <button type="submit" class="accent" id="free-screw-apply" disabled>作成</button>
 </div></form>`;
 document.body.append(dialog);
 draggableDialog(dialog);
 const $=name=>dialog.querySelector('#free-screw-'+name),form=$('form');
 const presets=installFreeScrewPresets(form.querySelector('fieldset'),{
  read:draft,
  apply(spec){fillSettings(spec);schedule();},
 });
 let original=null,editing=null,id=null,busy=false,timer=null,revision=0,preview=null,needsFit=false,prepared=null,nutInitialized=false;
 const hiddenBodies=[];

 function clearPreview(){
  if(preview){
   preview.removeFromParent();
   preview.traverse(object=>{object.geometry?.dispose();object.material?.dispose();});
   preview=null;
  }
  for(const body of hiddenBodies.splice(0))body.visible=true;
  $('fit').disabled=true;
 }
 const lastDiameters=new Map();
 function sizes(profile,diameter){
  const pipe=profile===pipeProfile,input=$('diameter');
  $('type').value=pipe?pipeProfile:'metric60';
  $('size-label').textContent=pipe?'管の呼び':'Mサイズ';
  input.replaceChildren(...(pipe?pipeThreadOptions(true):[...screwCoarsePitches.keys()].map(d=>new Option('M'+d,d))));
  input.value=String(diameter??lastDiameters.get($('type').value));
  if(input.selectedIndex<0)input.value=String(pipe?pipeThreadSize('1/2').diameter:6);
 }
 function standard(){
  return $('type').value===pipeProfile?pipeThreadFields($('diameter').selectedOptions[0].dataset.pipeSize):{};
 }
 function setPitch(){
  const {pipeSize}=standard(),item=pipeSize&&pipeThreadSize(pipeSize);
  lastDiameters.set($('type').value,$('diameter').value);
  $('pitch').readOnly=!!item;
  $('pitch').value=item?item.pitch.toFixed(4):screwCoarsePitches.get(Number($('diameter').value));
  $('pipe-info').hidden=!item;
  $('pipe-info').textContent=item?pipeSummary(item):'';
 }
 function draft(){
  return {id,diameter:Number($('diameter').value),pitch:$('pitch').valueAsNumber,...standard(),length:$('length').valueAsNumber,
   threadLength:$('thread-mode').value==='full'?$('length').valueAsNumber:$('thread-length').valueAsNumber,
   tipChamfer:$('chamfer').valueAsNumber,
   head:$('head').value,headSize:$('head-size').valueAsNumber,headHeight:$('head-height').valueAsNumber,
   barThickness:$('bar-thickness').valueAsNumber,headDown:$('placement').value==='head-down',
   drive:$('drive').value,driveSize:$('drive-size').valueAsNumber,driveDepth:$('drive-depth').valueAsNumber,
   leftHand:$('hand').value==='left',
   ...($('nut-enabled').checked?{nut:{id:editing?.spec.nut?.id??id+'-nut',shape:$('nut-shape').value,
    height:$('nut-height').valueAsNumber,wall:$('nut-wall').valueAsNumber,autoPull:$('nut-auto').checked,
    clearance:$('nut-clearance').valueAsNumber}}:{})};
 }
 function read(){
  const input=draft();
  return freeScrewSettings({...input,origin:editing?.spec.origin??place(input)});
 }
 function resetHead(){
  const values=screwHeadDefaults(Number($('diameter').value),$('head').value);
  $('head-size').value=values.headSize;$('head-height').value=values.headHeight;
  $('bar-thickness').value=values.barThickness??'';
 }
 function resetDrive(){
  if($('drive').value==='none')return;
  const values=screwDriveDefaults(draft());
  $('drive-size').value=values.driveSize;$('drive-depth').value=values.driveDepth;
 }
 function resetNut(saved){
  const defaults=screwNutDefaults(draft()),values={...defaults,...saved};
  $('nut-shape').value=values.shape;$('nut-height').value=values.height;$('nut-wall').value=values.wall;
  $('nut-auto').checked=values.autoPull;$('nut-clearance').value=values.clearance;
 }
 function syncFields(){
  const head=$('head').value,bar=head==='bar',full=$('thread-mode').value==='full';
  $('thread-length').disabled=full;
  $('thread-length').max=$('length').value;
  if(full)$('thread-length').value=$('length').value;
  $('head-size-label').textContent=head==='hex'?'頭部の対辺 (mm)':bar?'横棒の全長 (mm)':head==='knob'?'ノブの外径 (mm)':'頭部の外径 (mm)';
  $('bar-thickness').disabled=!bar;$('bar-thickness').closest('label').hidden=!bar;
  $('countersunk-note').hidden=head!=='countersunk';
  const drive=$('drive').value,none=drive==='none';
  $('drive-size-label').textContent=drive==='hex'?'六角穴の対辺 (mm)':'溝の長さ (mm)';
  $('drive-depth-label').textContent=drive==='cross'?'十字溝の深さ (mm)':'工具穴の深さ (mm)';
  for(const name of ['drive-size','drive-depth']){
   $(name).disabled=none;
   $(name).closest('label').hidden=none;
  }
  const recommended=drive==='cross'?recommendedCrossDepth(draft()):null;
  const crossDepth=$('cross-depth');
  crossDepth.hidden=recommended===null;
  crossDepth.disabled=recommended===$('drive-depth').valueAsNumber;
  crossDepth.textContent=recommended===null?'':'推奨深さ '+recommended+' mm を適用';
  const nut=$('nut-enabled').checked;
  $('nut-fields').hidden=!nut;
  for(const name of ['nut-shape','nut-height','nut-wall','nut-auto'])$(name).disabled=!nut;
  $('nut-clearance').disabled=!nut||!$('nut-auto').checked;
  $('nut-clearance').closest('label').hidden=!$('nut-auto').checked;
  $('pocket').hidden=!!editing||!nut||$('nut-shape').value!=='hex'||!canMakePocket();
  $('nut-first').hidden=$('pocket').hidden;
  const limit=(standard().pitch??$('pitch').valueAsNumber)*.4;
  $('nut-clearance').max=Number.isFinite(limit)?String(limit):'';
 }
 function fitPreview(){
  if(preview)fit(new THREE.Box3().setFromObject(preview));
 }
 function showPreview(outputs,settings,exact=false){
  clearPreview();
  preview=new THREE.Group();
  for(const output of outputs){
   const geometry=new THREE.BufferGeometry();
   geometry.setAttribute('position',new THREE.Float32BufferAttribute(output.vertices,3));
   geometry.setIndex(output.triangles);
   if(output.normals?.length===output.vertices.length)geometry.setAttribute('normal',new THREE.Float32BufferAttribute(output.normals,3));
   else geometry.computeVertexNormals();
   preview.add(new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:output.id===settings.id?0x69b4c6:0xd89b54,roughness:.75})));
  }
  if(!exact&&settings.threadLength<settings.length){
   const [cx,cy]=settings.origin,z=screwWorldZ(settings,settings.threadLength);
   const radius=settings.diameter/2+.015;
   const points=Array.from({length:64},(_,i)=>{
    const angle=i*Math.PI/32;
    return new THREE.Vector3(cx+radius*Math.cos(angle),cy+radius*Math.sin(angle),z);
   });
   preview.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0xe28219})));
  }
  for(const output of editing?.outputs??[]){
   const body=getBody(output.id);
   if(body?.visible){hiddenBodies.push(body);body.visible=false;}
  }
  preview.userData.commandAid={command:'free-screw-dialog',settings};scene.add(preview);$('fit').disabled=false;
  if(needsFit){needsFit=false;fitPreview();}
 }
 function schedule(){
  clearTimeout(timer);
  const token=++revision;
  prepared=null;
  if(!$('nut-enabled').checked)section.close();
  else if(section.active)section.pending('設定を変更しました。「組み合わせを断面で確認」で更新できます。');
  $('section').disabled=$('pocket').disabled=true;
  let settings;
  try{settings=read();}catch(error){clearPreview();$('error').textContent=error.message;$('apply').disabled=true;return;}
  $('apply').disabled=false;
  $('section').disabled=!settings.nut;
  $('pocket').disabled=$('pocket').hidden;
  $('error').textContent='軸・頭部・工具穴をプレビューしています…';
  timer=setTimeout(async()=>{
   try{
    const result=await kernel.run([],{type:'freeScrewPreview',...settings});
    if(!dialog.open||token!==revision||getFeatures()!==original)return;
    showPreview(result.outputs,settings);
    $('error').textContent=settings.threadLength<settings.length?'オレンジの輪が、先端からのねじ山の終点です。':'ねじ山は作成時に反映されます。';
   }catch(error){if(dialog.open&&token===revision){clearPreview();$('error').textContent=error.message;}}
  },150);
 }
 form.oninput=event=>{
  if(busy)return;
  if(event.target===$('type'))sizes($('type').value);
  if(event.target===$('type')||event.target===$('diameter')){
   setPitch();resetHead();resetDrive();
   if(nutInitialized)resetNut();
  }else if(event.target===$('head')){
   if(['knob','bar'].includes($('head').value))$('drive').value='none';
   resetHead();resetDrive();
  }
  else if(event.target===$('nut-enabled')&&$('nut-enabled').checked&&!nutInitialized){resetNut();nutInitialized=true;}
  else if(event.target===$('drive'))resetDrive();
  syncFields();schedule();
 };
 $('cross-depth').onclick=()=>{
  const depth=recommendedCrossDepth(draft());
  if(depth===null)return;
  $('drive-depth').value=depth;
  syncFields();schedule();
 };
 $('fit').onclick=fitPreview;
 $('close').onclick=()=>dialog.close();
 function lock(working){
  busy=working;$('apply').disabled=working;$('section').disabled=working||!$('nut-enabled').checked;
  $('placement').disabled=working;
  form.querySelectorAll('fieldset').forEach(field=>{field.disabled=working;});
 }
 async function calculate(spec,current,onProgress){
  const key=JSON.stringify(spec);
  if(prepared?.key===key)return prepared;
  const item={key,result:await kernel.run([],spec,{onProgress})};
  if(current())prepared=item;
  return item;
 }
 $('section').onclick=async()=>{
  if(busy||$('section').disabled)return;
  clearTimeout(timer);
  const token=++revision;
  const current=()=>dialog.open&&revision===token&&getFeatures()===original;
  lock(true);section.pending('組み合わせた形状の断面を計算しています…');
  const progress=info=>{if(current())$('error').textContent=(info.stage||'形状を計算しています')+'…';};
  try{
   const spec={type:'freeScrew',...read()},item=await calculate(spec,current,progress);
   if(!current())return;
   const {result}=item,[screw,nut]=result.outputs;
   item.section??=await kernel.run([],{type:'freeScrewFitSection',settings:spec,screwBrep:screw.brep,
    nutBrep:nut.brep,nutPosition:result.analysis.nut.position},{onProgress:progress});
   if(!current())return;
   showPreview(result.outputs,spec,true);fitPreview();
   if(section.active)section.show(item.section,spec);
   $('error').textContent='組み合わせを断面で確認できます。作成時は2つのボディを横に並べます。';
  }catch(error){
   if(current()){
    if(section.active)section.pending(error.message);
    $('error').textContent=error.message;
   }
  }finally{if(dialog.open&&revision===token)lock(false);}
 };
 async function submit(makePocket=false){
  if(busy||$('apply').disabled||(makePocket&&$('pocket').hidden))return;
  clearTimeout(timer);
  const token=++revision,before=original,feature=editing;
  const current=()=>dialog.open&&revision===token&&getFeatures()===before;
  lock(true);
  const progress=info=>{if(current())$('error').textContent=(info.stage||'形状を計算しています')+'…';};
  try{
   const spec={type:'freeScrew',...read()};
   progress({stage:'ねじ山を計算しています'});
   const {result}=await calculate(spec,current,progress);
   if(!current())return;
   clearPreview();
   await apply(spec,result,feature,before,current,kernel,progress);
   if(!dialog.open||revision!==token)return;
   dialog.close();
   notify(feature?'ねじと後続工程を更新しました':spec.nut?'ねじとナットを作成しました':(spec.designation??'M'+spec.diameter)+'のねじを作成しました');
   if(makePocket)openPocket(spec.nut.id);
  }catch(error){if(current())$('error').textContent=error.message;}
  finally{
   if(dialog.open&&revision===token)lock(false);
  }
 }
 form.onsubmit=event=>{event.preventDefault();void submit();};
 $('pocket').onclick=()=>{if(form.reportValidity())void submit(true);};
 $('nut-first').onclick=()=>{
  if(busy||$('nut-first').hidden)return;
  try{
   const {diameter,pitch,leftHand,nut}=draft(),input={...nut,diameter,pitch,leftHand,...standard()};
   // Only the nut parameters are needed before the stock and pocket are selected.
   const settings=freeHexNutSettings({...input,origin:placeNut(input)});
   clearPreview();dialog.close();openPocket(settings);
  }catch(error){
   clearTimeout(timer);revision++;
   $('error').textContent=error.message;
  }
 };
 dialog.addEventListener('close',()=>{
  if(dialog.open)return;
  revision++;clearTimeout(timer);clearPreview();section.close();kernel.reset();busy=false;prepared=null;
 });
 function fillSettings(spec){
  const length=spec?.length??12,threadLength=spec?.threadLength??length;
  lastDiameters.clear();sizes(spec?.profile,spec?.diameter);setPitch();
  if(spec?.profile!==pipeProfile&&spec?.pitch!=null)$('pitch').value=spec.pitch;
  $('length').value=length;$('hand').value=spec?.leftHand?'left':'right';
  $('thread-length').value=threadLength;$('thread-mode').value=threadLength===length?'full':'partial';
  $('chamfer').value=spec?.tipChamfer??0;
  $('placement').value=spec?.headDown?'head-down':'tip-down';
  $('head').value=spec?.head??'hex';$('drive').value=spec?.drive??'cross';
  resetHead();
  if(spec){
   $('head-size').value=spec.headSize??$('head-size').value;$('head-height').value=spec.headHeight??$('head-height').value;
   if(spec.head==='bar')$('bar-thickness').value=spec.barThickness;
  }
  resetDrive();
  if(spec&&spec.drive!=='none'){
   $('drive-size').value=spec.driveSize??$('drive-size').value;
   $('drive-depth').value=spec.driveDepth??$('drive-depth').value;
  }
  $('nut-enabled').checked=!!spec?.nut;nutInitialized=!!spec?.nut;resetNut(spec?.nut);
  syncFields();
 }
 return {open(feature=null,bolt=null){
  if(dialog.open)return;
  original=getFeatures();editing=feature;id=feature?.id??crypto.randomUUID();needsFit=true;
  lock(false);section.close();
  fillSettings(feature?.spec??bolt);presets.open();
  $('title').textContent=feature?'ねじを再編集':bolt?'埋め込み穴に合うボルトを作成':'ねじを新規作成';
  $('pocket-fit').hidden=!bolt;
  if(bolt){
   const mm=value=>Number(value.toFixed(3));
   $('pocket-fit').textContent='埋め込み穴から設定した首下 '+mm(bolt.length)+' mm（座面からナットまで '+mm(bolt.grip)+' mm ＋ ナット厚 '+mm(bolt.nutHeight)+' mm）。';
  }
  $('apply').textContent=feature?'更新':'作成';
  dialog.show();$('diameter').focus();schedule();
 }};
}
