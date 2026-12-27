import {snapPrintControls} from './snap-lid-print-ui.js';
import {replacementSpec} from './snap-lid-replacement.js';
import * as THREE from 'three';
import {ridgeEditor} from './snap-lid-ridge-ui.js';
import {snapLidFields as fields} from './snap-lid-fields.js';
import {installSnapLidPresets,snapLidPresetFields} from './snap-lid-presets.js';
import {draggableDialog} from './draggable-dialog.js';
import {createSnapLidSection,unposeSnapPoint,poseSnapPoint,unposeSnapNormal} from './snap-lid-section.js';
export function snapLidDialog({scene,meshes,camera,canvas,host,kernel,getFeatures,getSelection,bodyName,fitPreview,apply,notify,download,checkedGeneratedStl}){
 const dialog=document.createElement('dialog');dialog.id='snap-lid-dialog';Object.assign(dialog.style,{position:'fixed',margin:'0',width:'min(420px, calc(100vw - 32px))',maxHeight:'85vh',overflow:'auto'});
 const style=document.createElement('style');style.textContent='#snap-lid-dialog{z-index:100;background:#192733;color:#dce6ef;border:1px solid #63849b;border-radius:10px;padding:18px;box-shadow:0 10px 30px #0006}#snap-lid-dialog p{font-size:13px;line-height:1.6}#snap-lid-dialog label{display:block;font-size:13px;margin:10px 0}#snap-lid-dialog input,#snap-lid-dialog select{display:block;width:100%;margin-top:5px;padding:9px;background:#243649;color:#fff;border:1px solid #486071;border-radius:5px}#snap-lid-dialog .snap-lid-dimensions{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}#snap-lid-dialog .snap-lid-check{display:flex;align-items:center;gap:8px}#snap-lid-dialog .snap-lid-check input{width:16px;margin:0;accent-color:#46cbe0}#snap-lid-dialog .dialog-heading{cursor:grab;touch-action:none}#snap-lid-dialog .dialog-heading h2{font-size:17px}#snap-lid-dialog .editor-actions{position:sticky;bottom:-18px;background:#192733;padding:10px 0}#snap-lid-error{color:#ffb295}@media(max-width:480px){#snap-lid-dialog .snap-lid-dimensions{display:block}}';document.head.append(style);
 const openingFields={openingWidth:['溝の幅 (mm)',24],openingHeight:['溝の高さ (mm)',3],openingDepth:['溝の深さ (mm)',.8]};
 dialog.innerHTML='<form id="snap-lid-form"><div class="dialog-heading"><h2>分割ボディを被せ蓋にする</h2><button type="button" id="snap-lid-close" aria-label="閉じる">×</button></div><p>下を中空の本体、上を被せる蓋にします。内側の山と溝で保持します。</p><label>下の本体<select id="snap-lid-target"></select></label><label>上の蓋<select id="snap-lid-lidTarget"></select></label><div class="snap-lid-dimensions">'+Object.entries(fields).map(([key,[label,value]])=>'<label>'+label+'<input id="snap-lid-'+key+'" type="number" step="0.05" min="0.05" required value="'+value+'" style="width:100%;padding:9px;background:#243649;color:white;border:1px solid #486071;border-radius:5px"></label>').join('')+'</div><fieldset><legend>仕切り（オプション）</legend><label class="snap-lid-check"><input id="snap-lid-divider" type="checkbox">本体に仕切りを入れる</label><label>仕切りの向き<select id="snap-lid-dividerDirection" disabled><option value="short">短い辺に平行（長い方向を分割）</option><option value="long">長い辺に平行（短い方向を分割）</option></select></label><label>収納部分の数<select id="snap-lid-dividerCompartments" disabled><option value="2">2分割（仕切り1枚）</option><option value="3">3分割（仕切り2枚）</option><option value="4">4分割（仕切り3枚）</option></select></label><div id="snap-lid-divider-offsets"></div><button type="button" id="snap-lid-divider-equal">均等配置に戻す</button><label>仕切りの厚さ (mm)<input id="snap-lid-dividerThickness" type="number" value="2.4" min="1.2" step="0.05" required disabled></label><p>0 mmは均等配置です。各仕切りの数値を変えると個別に移動し、部屋の幅を変えられます。位置①から順に並び、＋と−で逆方向へ動きます。仕切りは底・側壁と一体になり、内壁の最上端まで伸びます。</p><p id="snap-lid-divider-info" role="status"></p></fieldset><fieldset><legend>自動フィレット（オプション）</legend><div class="snap-lid-dimensions"><div><label class="snap-lid-check"><input id="snap-lid-filletInside" type="checkbox">本体の内面だけを丸める</label><label>本体内面の半径 (mm)<input id="snap-lid-innerFilletRadius" type="number" value="1" min="0.05" max="1000" step="0.05" required disabled></label></div><div><label class="snap-lid-check"><input id="snap-lid-filletOutside" type="checkbox">外側の角を丸める</label><label>外側の半径 (mm)<input id="snap-lid-outerFilletRadius" type="number" value="1" min="0.05" max="1000" step="0.05" required disabled></label></div></div><p>本体内壁と仕切りの接合部の角は差し込み先端まで、底との角も丸めます。蓋の内面・蓋と接する外周・固定する山と溝の形は保ちます。外側は本体と蓋の外角を丸めます。</p><p id="snap-lid-fillet-info"></p></fieldset><fieldset><legend>爪を掛けて開ける（オプション）</legend><label class="snap-lid-check"><input id="snap-lid-openingGroove" type="checkbox">蓋に爪掛け溝を作る</label><p>面を選んで合わせ目に溝を作ります。クリック指定では長い側面も選べます。引っ張る側を水平にし、反対側を斜面にします。蓋の縁と固定溝の裏に1.2 mm以上の肉厚を残します。</p><label>爪掛けを入れる面<select id="snap-lid-openingMode"><option value="both">短い側面の両側（2か所）</option><option value="single">短い側面の片側（1か所）</option><option value="selected">クリックした側面（1か所）</option></select></label><label id="snap-lid-side-row">片側の位置<select id="snap-lid-openingSide"><option value="0">短い面①</option><option value="1">反対の短い面②</option></select></label><div id="snap-lid-face-row"><p id="snap-lid-face-status" role="status"></p><button type="button" id="snap-lid-pick-face">面を選び直す</button></div><div class="snap-lid-dimensions">'+Object.entries(openingFields).map(([key,[label,value]])=>'<label>'+label+'<input id="snap-lid-'+key+'" type="number" step="0.05" min="0.05" max="1000" required disabled value="'+value+'"></label>').join('')+'</div><p id="snap-lid-opening-info"></p></fieldset><label>配置<select id="snap-lid-pose"><option value="print">印刷用に並べる（蓋を裏返す）</option><option value="assembled">組み付け位置で表示</option></select></label><button type="button" id="snap-lid-section">接合部の拡大断面を見る</button><p id="snap-lid-info"></p><p style="font-size:13px">0.6 mmノズルを想定しています。保持力は材料で変わるため、試し刷りですき間を調整してください。履歴の「被せ蓋」から再編集できます。</p><p id="snap-lid-error" role="status" aria-live="polite"></p><div class="editor-actions"><button type="button" id="snap-lid-cancel">キャンセル</button><button type="submit" id="snap-lid-apply" class="accent" disabled>作成</button></div></form>';
 document.body.append(dialog);draggableDialog(dialog);const $=key=>document.getElementById('snap-lid-'+key);let original,history,editing,id,version=0,timer=null,inflight=false,busy=false,cached=null,preview=null,hidden=[],lastPose=null,selectedFace=null,pickDown=null,previewResult=null;const section=createSnapLidSection(host);
 const ridge=ridgeEditor($('ridge'),$('clearance'),false,()=>preview?.children[0]);
 $('ridge').closest('.snap-lid-dimensions').after($('section'));
 const replaceRow=document.createElement('div');
 replaceRow.innerHTML='<label class="snap-lid-check"><input id="snap-lid-replaceOnly" type="checkbox">本体を固定して蓋だけ調整</label><small id="snap-lid-replace-help">保存済みの本体に合わせます。切り替えると編集中の寸法は保存時の値に戻ります。</small>';
 $('form').querySelector('.dialog-heading').after(replaceRow);
 const only=$('replaceOnly'),direction=$('ridgeDirection');
 let pickRidge=false;
 const prints=snapPrintControls({$,kernel,checkedGeneratedStl,download,notify,
  current:state=>dialog.open&&getFeatures()===original&&state.result===cached?.result&&!busy,
  show:showSamples,choose:p=>{
   // Adopt the same groove (including its asymmetric spans) used by the
   // physical pair. The current wall plus clearance is the fixed inset.
   $('clearance').value=p.clearance;$('lidWall').value=p.lidWall;
   ridge.write(p,only.checked);schedule();
  }});
 const fixedControls=['target','lidTarget','bodyWall','lidWall','floor','insertion','ridge','filletInside','filletOutside','innerFilletRadius','outerFilletRadius','divider','dividerThickness','dividerDirection','dividerCompartments','divider-equal','pose','preset-apply'];
 function lockBody(){
  for(const name of fixedControls)if(only.checked||!['dividerThickness','dividerDirection','dividerCompartments','divider-equal','innerFilletRadius','outerFilletRadius'].includes(name))$(name).disabled=busy||only.checked;
  if(only.checked){
   const wall=replacementSpec(editing.spec,{clearance:$('clearance').valueAsNumber}).lidWall;
   $('lidWall').value=Number.isFinite(wall)?wall:'';
   for(const el of $('divider-offsets').querySelectorAll('input'))el.disabled=true;
   $('replace-help').textContent='本体と山の位置を固定中。片側のすき間を変えると蓋の壁厚が連動します。溝の深さ・幅、爪掛けも調整できます。';
  }else $('replace-help').textContent='保存済みの本体に合わせます。切り替えると編集中の寸法は保存時の値に戻ります。';
  $('clearance').step=$('lidWall').step='0.01';
  $('apply').textContent=only.checked?'蓋だけ更新':editing?'変更を適用':'作成';
  ridge.sync();
 }
 // Fit against the portion of the viewport not covered by the floating
 // editor and bottom tool strip. The world geometry itself stays untouched.
 function framePreview(group){
  const box=new THREE.Box3().setFromObject(group),area=host.getBoundingClientRect(),panel=dialog.getBoundingClientRect();
  if(!camera.isOrthographicCamera||!area.width||!area.height){fitPreview(box);return;}
  const onRight=panel.left>=area.left+area.width/2;
  const overlap=onRight?area.right-panel.left:panel.right-area.left;
  const inset=Math.min(.35,Math.max(0,overlap/area.width)),foot=Math.min(.23,155/area.height);
  const scale=1/Math.min(1-inset,1-foot);
  box.expandByVector(box.getSize(new THREE.Vector3()).multiplyScalar((scale-1)/2));
  fitPreview(box);
  const x=(onRight?1:-1)*inset*(camera.right-camera.left)/(2*camera.zoom);
  const y=-foot*(camera.top-camera.bottom)/(2*camera.zoom);
  fitPreview(box.translate(new THREE.Vector3(x,y,0).applyQuaternion(camera.quaternion)));
 }
 function showSamples(outputs,lidOnly=false){
  if(!preview||!previewResult)return;
  if(outputs){
   section.close();
   for(const child of preview.children)child.visible=false;
   const group=new THREE.Group();group.name='snap-trial';
   for(const [i,o]of outputs.entries()){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(o.vertices,3));g.setIndex(o.triangles);g.computeVertexNormals();
    group.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:lidOnly||i%2?0xe4aa55:0x6cafd2,roughness:.7,side:THREE.DoubleSide})));
   }
   preview.add(group);framePreview(group);lastPose=null;
  }else{
   const g=preview.getObjectByName('snap-trial');
   if(g){preview.remove(g);g.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});}
   for(const child of preview.children)child.visible=true;
   framePreview(preview);
   section.update(previewResult,spec());
  }
  $('section').disabled=$('apply').disabled=!!outputs;
  $('error').textContent=outputs?'テスト片を表示中です。製品に戻ると変更を適用できます。':'製品の設定を確認してください。';
 }
 function prepareResult(result,input){
  if(!only.checked)return;
  const before=editing.analysis?.fillet?.outerRadius,after=result.analysis.fillet.outerRadius;
  if(before!==undefined&&Math.abs(before-after)>1e-6)
   throw Error('本体の外角が変わる設定です。蓋の肉厚を増やすか溝を浅くしてください。');
  const body=editing.outputs?.find(o=>o.id===input.target);
  if(!body?.brep)throw Error('本体の保存形状がないため固定できません。');
  result.outputs=result.outputs.map(o=>o.id===input.target?body:o);
 }
 $('pick-ridge').onclick=()=>{
  if(prints.visible||only.checked||busy||!previewResult)return;
  pickRidge=true;$('error').textContent='水色の本体の外側面をクリックしてください。Shift＋ドラッグで視点を変更できます。';
  $('pick-ridge').textContent='本体の外側面をクリック';
 };
 function populate(feature){
  selectedFace=feature?.spec.openingFace?structuredClone(feature.spec.openingFace):null;
  $('openingMode').value=feature?.spec.openingMode||'both';$('openingSide').value=String(feature?.spec.openingSide??0);
  if(feature)for(const k of ['target','lidTarget'])$(k).value=feature.spec[k];
  for(const [key,[,value]]of Object.entries(fields))$(key).value=feature?.spec[key]??value;for(const key of ['filletInside','filletOutside','openingGroove','divider'])$(key).checked=feature?.spec[key]===true;for(const [key,[,value]]of Object.entries(openingFields)){const saved=feature?.spec[key],legacy=feature?.spec.openingStyle!=='ledge';$(key).value=legacy&&((key==='openingWidth'&&saved===14)||(key==='openingHeight'&&saved===1))?value:saved??value;}for(const key of ['innerFilletRadius','outerFilletRadius'])$(key).value=feature?.spec[key]??1;$('dividerThickness').value=feature?.spec.dividerThickness??2.4;$('dividerDirection').value=feature?.spec.dividerDirection??'short';$('dividerCompartments').value=feature?.spec.dividerCompartments??2;dividerOffsets(feature?.spec.dividerOffsets);ridge.write(feature?.spec,only.checked);$('pose').value=feature?.spec.pose||'print';syncFillet();
 }
 function clear(){previewResult=null;if(preview){scene.remove(preview);preview.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});preview=null;}for(const [mesh,visible]of hidden)mesh.visible=visible;hidden=[];}
 function close(){prints.reset();clearTimeout(timer);version++;if(inflight||busy)kernel.reset();inflight=busy=false;cached=null;clear();section.close();}
 dialog.addEventListener('close',close);dialog.addEventListener('cancel',e=>{e.preventDefault();dialog.close();});$('close').onclick=$('cancel').onclick=()=>dialog.close();
 function spec(){const values={type:'snapLid',id,target:$('target').value,lidTarget:$('lidTarget').value,pose:$('pose').value,divider:$('divider').checked,dividerThickness:Number($('dividerThickness').value),dividerDirection:$('dividerDirection').value,dividerCompartments:Number($('dividerCompartments').value),dividerOffsets:[...$('divider-offsets').querySelectorAll('input')].map(el=>Number(el.value)),openingGroove:$('openingGroove').checked,openingStyle:'ledge',openingMode:$('openingMode').value,openingSide:Number($('openingSide').value),openingFace:selectedFace,...Object.fromEntries(Object.keys(openingFields).map(key=>[key,Number($(key).value)])),filletInside:$('filletInside').checked,filletOutside:$('filletOutside').checked,innerFilletRadius:Number($('innerFilletRadius').value),outerFilletRadius:Number($('outerFilletRadius').value),...Object.fromEntries(Object.keys(fields).map(key=>[key,Number($(key).value)])),...ridge.read()};return only.checked?replacementSpec(editing.spec,values):values;}
 function syncFillet(){for(const key of ['dividerThickness','dividerDirection','dividerCompartments','divider-equal'])$(key).disabled=busy||!$('divider').checked;for(const el of $('divider-offsets').querySelectorAll('input'))el.disabled=busy||!$('divider').checked;$('openingMode').disabled=busy||!$('openingGroove').checked;$('openingSide').disabled=busy||!$('openingGroove').checked;$('side-row').hidden=$('openingMode').value!=='single'||!$('openingGroove').checked;$('face-row').hidden=$('openingMode').value!=='selected'||!$('openingGroove').checked;$('face-status').textContent=selectedFace?'面を選択済み（緑色の枠）':'プレビューの蓋の外側面をクリックしてください。Shift＋ドラッグで視点を変えられます。';for(const key of Object.keys(openingFields))$(key).disabled=busy||!$('openingGroove').checked;$('innerFilletRadius').min='0.05';for(const [flag,key]of [['filletInside','innerFilletRadius'],['filletOutside','outerFilletRadius']])$(key).disabled=busy||!$(flag).checked;lockBody();}
 dialog.addEventListener('forma-preview-retry',()=>schedule());
 function schedule(){if(busy)return;prints.reset();pickRidge=false;$('pick-ridge').textContent='本体の面を選ぶ';$('section').disabled=false;syncFillet();$('divider-info').textContent='';$('fillet-info').textContent='';$('opening-info').textContent='';clearTimeout(timer);const request=++version;if(inflight){kernel.reset();inflight=false;}clear();section.pending();cached=null;$('apply').disabled=true;$('info').textContent='';$('error').textContent='';
 const input=spec();if(input.target===input.lidTarget||!input.target||!input.lidTarget){$('error').textContent='上下の別々のボディを選択してください';section.error($('error').textContent);return;}
 if(![...dialog.querySelectorAll('input[type=number]:not(:disabled):not([form="snap-lid-trial"])')].every(el=>(el.id==='snap-lid-ridgeWidth'||el.value.trim()!=='')&&el.checkValidity())){$('error').textContent='寸法を正しい数値で指定してください';section.error($('error').textContent);return;}
 $('error').textContent='本体と蓋の形状を計算中…';timer=setTimeout(async()=>{try{inflight=true;const needsFace=input.openingGroove&&input.openingMode==='selected'&&!input.openingFace;const result=await kernel.run(history,needsFace?{...input,openingGroove:false}:input,{automaticPreview:true,document:original});if(request!==version||!dialog.open)return;if(getFeatures()!==original)throw Error('モデルが変更されました。開き直してください');prepareResult(result,input);clear();preview=new THREE.Group();if(editing)for(const base of meshes.values()){hidden.push([base,base.visible]);base.visible=false;}for(const [index,o]of result.outputs.entries()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.vertices,3));g.setIndex(o.triangles);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:index?0xe4aa55:0x6cafd2,roughness:.7,side:THREE.DoubleSide}));preview.add(m);const base=meshes.get(o.id);if(base&&!editing){hidden.push([base,base.visible]);base.visible=false;}}preview.userData.commandAid={command:'snap-lid-dialog',analysis:result.analysis,settings:input};scene.add(preview);previewResult=result;highlight(input,result);section.update(result,input);if(lastPose!==input.pose){framePreview(preview);lastPose=input.pose;}cached=needsFace?null:{key:JSON.stringify(input),result};$('info').textContent='水色：本体 ／ 橙色：蓋。差し込みの肉厚 '+result.analysis.neckWall.toFixed(2)+' mm。組み付け位置の干渉なし。';const pad=result.analysis.entry?.pad;if(pad)$('info').textContent+=' 横ガタ防止の突起 '+pad.sites.length+' か所、片側すき間 '+pad.gap.toFixed(2)+' mm。';const d=result.analysis.divider;if(d)$('divider-info').textContent='収納部分を'+d.compartments+'分割：厚さ '+d.thickness.toFixed(2)+' mm ／ 高さ '+d.height.toFixed(2)+' mm。各部屋の幅 '+d.compartmentWidths.map(w=>w.toFixed(2)).join(' ／ ')+' mm。内壁の最上端まで伸びています。';const opening=result.analysis.opening;if(opening)$('opening-info').textContent=opening.count+'か所：幅 '+opening.width.toFixed(2)+' mm ／ 高さ '+opening.height.toFixed(2)+' mm ／ 深さ '+opening.depth.toFixed(2)+' mm。水平な爪掛け面あり。固定溝の裏の肉厚 '+opening.remainingWall.toFixed(2)+' mm。'+(opening.adjusted?'肉厚・蓋の高さ・斜面を守るため寸法を調整しました。':'');const q=result.analysis.fillet;if(q){const parts=[];if(input.filletInside)parts.push('本体内面'+(input.divider?'・仕切りの接合部':'')+'：縦角 R'+q.innerRadius.toFixed(2)+' mm ／ 底 R'+q.innerEndRadius.toFixed(2)+' mm');if(input.filletOutside)parts.push('外側：R'+q.outerRadius.toFixed(2)+' mm');const adjusted=q.innerRadius<q.requestedInnerRadius-1e-5||q.innerEndRadius<q.requestedInnerRadius-1e-5||q.outerRadius<q.requestedOuterRadius-1e-5;$('fillet-info').textContent=parts.join('。')+(adjusted?'。肉厚・差し込みを守るため半径を調整しました。':'');}$('error').textContent=needsFace?'プレビューの橙色の蓋の外側面をクリックしてください':'プレビューを確認して作成してください';$('apply').disabled=needsFace;if(cached)prints.reset({spec:input,result,history});}catch(error){if(request===version&&dialog.open){$('error').textContent=error.message;section.error(error.message);}}finally{if(request===version)inflight=false;}},300);
 }
 function dividerOffsets(values=[]){const count=Number($('dividerCompartments').value);$('divider-offsets').replaceChildren(...Array.from({length:count-1},(_,i)=>{const label=document.createElement('label');label.textContent='仕切り'+(i+1)+'の位置調整 (mm)';const input=document.createElement('input');input.id='snap-lid-dividerOffset'+i;input.type='number';input.step='0.5';input.min='-1000';input.max='1000';input.required=true;input.value=values[i]??0;label.append(input);return label;}));}
 $('divider-equal').onclick=()=>{dividerOffsets();schedule();};
 installSnapLidPresets($('form'),{read:()=>{if(busy)throw Error('処理が終わってから保存してください');return spec();},apply:values=>{if(only.checked)throw Error('本体の固定を解除してください。');if(busy)throw Error('処理が終わってから呼び出してください');for(const key of snapLidPresetFields){if(key==='dividerOffsets')continue;const el=$(key);if(el.type==='checkbox')el.checked=values[key];else el.value=values[key];}prints.start();ridge.write(values);dividerOffsets(values.dividerOffsets);selectedFace=null;schedule();}});
 $('form').addEventListener('input',e=>{if(e.target===only){prints.start(editing.spec);populate(editing);}else if(e.target!==$('pose'))prints.forget();if(e.target.id==='snap-lid-dividerCompartments')dividerOffsets();if(['snap-lid-target','snap-lid-lidTarget'].includes(e.target.id))selectedFace=null;schedule();});$('form').onsubmit=async e=>{e.preventDefault();if(prints.visible||prints.working||busy||!cached||$('apply').disabled)return;const input=spec(),current=version;if(cached.key!==JSON.stringify(input))return;busy=true;$('apply').disabled=true;for(const el of dialog.querySelectorAll('input,select'))el.disabled=true;try{await apply(prints.forSave(input),cached.result,editing,original,()=>current===version&&dialog.open);if(current!==version)return;busy=false;dialog.close();notify(only.checked?'本体を固定して蓋のみ更新しました':editing?'被せ蓋の寸法を更新しました':'本体と被せ蓋を作成しました');}catch(error){if(current===version&&dialog.open)$('error').textContent=error.message;}finally{busy=false;for(const el of dialog.querySelectorAll('input,select'))el.disabled=false;syncFillet();if(dialog.open&&cached)$('apply').disabled=false;}};

 function highlight(input,result){
  ridge.paint(result.outputs[0],result.analysis,input);
  const q=result.analysis.opening;if(!q)return;
  for(const side of q.sides){const tangent=[side.normal[1],-side.normal[0]],points=[];for(const [offset,z]of [[-q.width/2,q.lip],[q.width/2,q.lip],[q.width/2,q.lip+q.height],[-q.width/2,q.lip+q.height]])points.push(new THREE.Vector3(...poseSnapPoint([side.center[0]+tangent[0]*offset+side.normal[0]*.08,side.center[1]+tangent[1]*offset+side.normal[1]*.08,result.analysis.seam+z],1,result.analysis,input.pose)));const g=new THREE.BufferGeometry().setFromPoints(points),line=new THREE.LineLoop(g,new THREE.LineBasicMaterial({color:0x0ba94c,depthTest:false}));line.renderOrder=100;preview.add(line);}
 }
 $('section').onclick=()=>section.open();$('pick-face').onclick=()=>{selectedFace=null;schedule();};
 const raycaster=new THREE.Raycaster();
 function picking(e){return dialog.open&&!busy&&!inflight&&previewResult&&!prints.visible&&(pickRidge||$('openingGroove').checked&&$('openingMode').value==='selected')&&e.button===0&&!e.shiftKey&&!e.ctrlKey&&!e.altKey&&!e.metaKey;}
 canvas.addEventListener('pointerdown',e=>{if(!picking(e))return;pickDown={id:e.pointerId,x:e.clientX,y:e.clientY};e.stopImmediatePropagation();canvas.setPointerCapture(e.pointerId);},true);
 canvas.addEventListener('pointerup',e=>{if(!pickDown||pickDown.id!==e.pointerId)return;const start=pickDown;pickDown=null;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);e.stopImmediatePropagation();if(!picking(e)||Math.hypot(e.clientX-start.x,e.clientY-start.y)>4)return;
  const r=canvas.getBoundingClientRect();raycaster.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const models=preview.children.filter(o=>o.isMesh),hit=raycaster.intersectObjects(models,false)[0];
  if(pickRidge){
   if(!hit||hit.object!==models[0]||Math.abs(hit.face.normal.z)>.02){$('error').textContent='水色の本体の垂直な外側面を選んでください。';return;}
   const n=hit.face.normal;
   direction.value=(Math.atan2(n.y,n.x)*180/Math.PI).toFixed(1);
   schedule();return;
  }
  if(!hit||hit.object!==models[1]){$('error').textContent='橙色の蓋の外側面をクリックしてください';return;}
  const pose=$('pose').value,point=unposeSnapPoint(hit.point.toArray(),1,previewResult.analysis,pose),normal=unposeSnapNormal(hit.face.normal.toArray(),pose),sides=previewResult.analysis.sectionSides;
  const side=sides.find(s=>Math.abs(normal[2])<1e-5&&normal[0]*s.normal[0]+normal[1]*s.normal[1]>.99999&&Math.abs((point[0]-s.center[0])*s.normal[0]+(point[1]-s.center[1])*s.normal[1])<.05);
  if(!side||!Number.isFinite(side.length)){$('error').textContent='蓋の外側の平らな側面を選んでください。天井・内面・曲面は選べません';return;}
  selectedFace={point,normal:side.normal};schedule();
 },true);
 for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,()=>{pickDown=null;},true);

 return {open(feature=null,initialSelection=getSelection()){if(dialog.open)dialog.close();original=getFeatures();editing=feature;history=feature?original.slice(0,original.findIndex(f=>f.id===feature.id)):original;id=feature?.id||crypto.randomUUID();busy=false;lastPose=null;selectedFace=feature?.spec.openingFace?structuredClone(feature.spec.openingFace):null;$('openingMode').value=feature?.spec.openingMode||'both';$('openingSide').value=String(feature?.spec.openingSide??0);const entries=[...meshes].filter(([,m])=>m.visible).map(([id,m])=>{const b=new THREE.Box3().setFromObject(m);return {id,min:b.min.z,max:b.max.z};}).sort((a,b)=>a.min-b.min);if(feature)for(const bodyId of [feature.spec.target,feature.spec.lidTarget])if(!entries.some(e=>e.id===bodyId))entries.push({id:bodyId,min:0,max:1});if(entries.length<2){notify('XY平面で上下に分離した2つのボディが必要です');return;}
 const selected=initialSelection,picked=entries.filter(e=>selected.includes(e.id)),pair=picked.length===2?picked:entries;let lower=pair[0],upper=pair.find(e=>e.id!==lower.id&&Math.abs(e.min-lower.max)<.01)||pair[1];
 for(const key of ['target','lidTarget']){$(key).replaceChildren(...entries.map(e=>new Option(bodyName(e.id),e.id)));$(key).value=feature?.spec[key]||(key==='target'?lower.id:upper.id);}
 only.checked=false;replaceRow.hidden=!feature;prints.start(feature?.spec);populate(feature);dialog.querySelector('h2').textContent=feature?'被せ蓋を再編集':'分割ボディを被せ蓋にする';dialog.show();dialog.scrollTop=0;schedule();}};
}
