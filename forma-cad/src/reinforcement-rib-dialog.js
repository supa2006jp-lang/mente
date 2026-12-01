import * as THREE from 'three';
import {draggableDialog} from './draggable-dialog.js';
import {getPrintProfile} from './project-session.js';
import {parseRibExclusions,reinforcementBrimWidth,reinforcementRibDefaults,reinforcementRibSettings,suggestedRibThickness} from './reinforcement-rib-settings.js';
import {showReinforcementBrim} from './reinforcement-brim.js';

export function createReinforcementRibDialog({scene,meshes,kernel,getFeatures,bodyName,apply,notify}) {
  const dialog=document.createElement('dialog');
  dialog.id='reinforcement-rib-dialog';
  dialog.setAttribute('aria-labelledby','reinforcement-rib-title');
  dialog.innerHTML='<div class="dialog-heading"><h2 id="reinforcement-rib-title">補強リブサポート</h2><button type="button" data-action="close" aria-label="閉じる">×</button></div>'+
    '<form><label>縦置きの部品<select name="target" required></select></label>'+
    '<label>リブを置く側<select name="direction"><option value="0">+X・+Y</option><option value="90">−X・+Y</option><option value="180">−X・−Y</option><option value="270">+X・−Y</option></select></label>'+
    '<label>段の間隔の目安（mm）<input name="pitch" type="number" min="8" max="50" step="any" required></label>'+
    '<label>横つなぎの厚さ（mm）<input name="tabHeight" type="number" min="0.4" max="1.6" step="any" aria-describedby="rib-thickness-suggestion" required></label>'+
    '<p id="rib-thickness-suggestion"></p><button type="button" data-action="suggest">提案値を使う</button>'+
    '<label>接合禁止範囲（底面からの高さ・mm）<input name="excludedRanges" placeholder="例 10–18, 42–48" aria-describedby="rib-range-hint"></label>'+
    '<p id="rib-range-hint">複数の区間は読点で区切れます。各境界から積層1層分（<span data-range-pitch></span> mm）以上離して接合します。</p>'+
    '<details><summary>横つなぎの幅・間隔・段の高さ</summary>'+
    '<label>部品とリブの間隔（mm）<input name="gap" type="number" min="3" max="15" step="any" required></label>'+
    '<label>横つなぎの幅（mm）<input name="tabWidth" type="number" min="0.6" max="2.4" step="any" required></label>'+
    '<label>底面から各段までの高さ（mm）<input name="levels" placeholder="自動　例 15, 33, 52"></label>'+
    '<p>穴や摺動面を避けるときは高さを低い順に入力します。直角のもう一方の横つなぎは少し上に付きます。</p></details>'+
    '<label class="rib-print-setting"><input type="checkbox" name="disableAutoSupport">Bambu Studio用3MFで、この部品の自動サポートをオフにする</label>'+
    '<p class="rib-print-note">チェック時は外周ブリムを'+reinforcementBrimWidth+' mmに設定します。紫線は接地面から見積もったブリムの外周です。</p>'+
    '<p data-status role="status"></p><p data-error role="alert"></p>'+
    '<div class="editor-actions"><button type="button" data-action="cancel">キャンセル</button><button type="submit" class="accent" disabled>作成</button></div></form>';
  document.body.append(dialog);draggableDialog(dialog);
  const form=dialog.querySelector('form'), fields=form.elements;
  const confirm=form.querySelector('[type=submit]'), status=form.querySelector('[data-status]'), error=form.querySelector('[data-error]');
  const dimensions=['pitch','gap','tabWidth','tabHeight'];
  const useSuggestion=form.querySelector('[data-action=suggest]'), suggestion=form.querySelector('#rib-thickness-suggestion');
  let followProfile=false, exclusionPitch;
  let original,history,editing,id,timer,revision=0,pending=false,saving=false,cached,preview,hidden;
  function clearPreview() {
    if(hidden){if(meshes.get(hidden.id)===hidden.mesh)hidden.mesh.visible=hidden.visible;hidden=null;}
    if(preview){
      preview.removeFromParent();
      preview.traverse(object=>{object.geometry?.dispose();object.material?.dispose();});
      preview=null;
    }
  }
  function invalidate() {
    ++revision; clearTimeout(timer);
    if(pending){kernel.reset();pending=false;}
    cached=null;clearPreview();confirm.disabled=true;
  }
  function close() { invalidate();saving=false;if(dialog.open)dialog.close(); }
  dialog.querySelector('[data-action=close]').onclick=form.querySelector('[data-action=cancel]').onclick=close;
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  dialog.addEventListener('close',()=>{if(!dialog.open)invalidate();});
  function getInput() {
    const raw=fields.levels.value.trim(),levels=raw ? raw.split(/[,、，\s]+/u).map(Number) : [];
    const excludedRanges=parseRibExclusions(fields.excludedRanges.value);
    return reinforcementRibSettings({type:'reinforcementRibSupport',id,target:fields.target.value,
      direction:Number(fields.direction.value),...Object.fromEntries(dimensions.map(key=>[key,fields[key].valueAsNumber])),
      ...(levels.length?{levels}:{}),...(excludedRanges.length?{excludedRanges,exclusionLayerHeight:exclusionPitch}:{}),disableAutoSupport:fields.disableAutoSupport.checked});
  }
  function refreshSuggestion() {
    const {layerHeight}=getPrintProfile(), proposed=suggestedRibThickness(layerHeight);
    if(followProfile || !editing?.spec.exclusionLayerHeight) exclusionPitch=layerHeight;
    form.querySelector('[data-range-pitch]').textContent=exclusionPitch;
    suggestion.textContent=proposed?'印刷条件からの提案　'+layerHeight+' mm × '+proposed.layers+'層 = '+proposed.thickness+' mm':
      'この積層ピッチでは、厚さの設定範囲内に2層以上を確保できません。';
    useSuggestion.disabled=saving||!proposed;
    if (followProfile && proposed) fields.tabHeight.value=proposed.thickness;
  }
  function display(result,spec) {
    preview=new THREE.Group();
    for(const [data,isAid] of [[result.outputs[0],false],[result.ribPreview,true]]){
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(data.vertices,3));g.setIndex(data.triangles);
      if(data.normals?.length===data.vertices.length)g.setAttribute('normal',new THREE.Float32BufferAttribute(data.normals,3));
      else g.computeVertexNormals();
      const material=new THREE.MeshStandardMaterial({color:isAid?0xe4aa52:0x729999,roughness:0.76,
        polygonOffset:isAid,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
      const solid=new THREE.Mesh(g,material);
      preview.add(solid);
      if(!isAid && spec.disableAutoSupport) showReinforcementBrim(solid);
    }
    const mesh=meshes.get(spec.target);
    if(mesh){hidden={id:spec.target,mesh,visible:mesh.visible};mesh.visible=false;}
    scene.add(preview);
  }
  function schedule() {
    if(saving)return;
    invalidate();error.textContent='';status.textContent='';
    const token=revision, current=()=>dialog.open&&revision===token;
    let spec;
    try{spec=getInput();}catch(e){error.textContent=e.message;return;}
    fields.pitch.disabled=!!spec.levels?.length;
    status.textContent='接合位置を計算しています…';
    timer=setTimeout(async()=>{
      if(!current())return;
      try{
        pending=true;
        const {ribPreview,...result}=await kernel.run(history,{...spec,previewRib:true},{automaticPreview:true,document:original});
        if(!current())return;
        if(getFeatures()!==original)throw Error('モデルが変わりました。部品を選び直してください。');
        display({...result,ribPreview},spec);
        cached={spec,result};confirm.disabled=false;
        status.textContent=result.analysis.levels.length+'段・'+result.analysis.contacts+'か所で接合します。黄土色の部分は印刷後に切り離します。';
      }catch(e){if(current()){clearPreview();cached=null;confirm.disabled=true;status.textContent='';error.textContent=e.message;}}
      finally{if(current())pending=false;}
    },180);
  }
  form.addEventListener('input',event=>{if(event.target===fields.tabHeight)followProfile=false;schedule();});
  useSuggestion.onclick=()=>{if(saving)return;followProfile=true;refreshSuggestion();schedule();};
  window.addEventListener('forma-project-settings',()=>{if(dialog.open&&!saving){refreshSuggestion();schedule();}});
  dialog.addEventListener('forma-preview-retry',schedule);
  form.onsubmit=async event=>{
    event.preventDefault();if(saving||!cached)return;
    const {spec,result}=cached, token=revision;
    const current=()=>dialog.open&&revision===token&&getFeatures()===original;
    if(!current()||JSON.stringify(spec)!==JSON.stringify(getInput()))return;
    saving=true;confirm.disabled=true;useSuggestion.disabled=true;
    for(const f of form.querySelectorAll('input,select'))f.disabled=true;
    try{
      await apply(spec,result,editing,original,current);
      if(token===revision){close();notify(editing?'補強リブサポートを更新しました。':'補強リブサポートを追加しました。');}
    }catch(e){if(token===revision)error.textContent=e.message;}
    finally{if(token===revision){saving=false;for(const f of form.querySelectorAll('input,select'))f.disabled=false;fields.target.disabled=!!editing;fields.pitch.disabled=!!spec.levels?.length;confirm.disabled=!cached;refreshSuggestion();}}
  };
  return {close,open(selected,feature=null){
    if(dialog.open)close();original=getFeatures();editing=feature;id=feature?.id||crypto.randomUUID();
    const index=feature?original.indexOf(feature):-1;
    if(feature&&index<0)return;
    history=feature?original.slice(0,index):original;
    const ids=feature?[feature.spec.target]:[...meshes.keys()];
    if(!ids.length){notify('補強する縦置きのソリッドを用意してください。');return;}
    for(const f of form.querySelectorAll('input,select'))f.disabled=false;
    fields.target.replaceChildren(...ids.map(key=>new Option(bodyName(key),key)));
    fields.target.value=feature?.spec.target||(ids.includes(selected)?selected:ids[0]);fields.target.disabled=!!feature;
    const values={...reinforcementRibDefaults,...feature?.spec};
    for(const key of [...dimensions,'direction'])fields[key].value=values[key];
    followProfile=!feature;exclusionPitch=feature?.spec.exclusionLayerHeight;refreshSuggestion();
    fields.levels.value=(values.levels||[]).join(', ');
    fields.excludedRanges.value=(values.excludedRanges||[]).map(([start,end])=>start+'–'+end).join(', ');
    fields.disableAutoSupport.checked=values.disableAutoSupport;form.querySelector('details').open=!!values.levels?.length;
    confirm.textContent=feature?'変更を適用':'作成';dialog.show();schedule();
  }};
}
