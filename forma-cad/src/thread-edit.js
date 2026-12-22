import {pipeProfile} from './pipe-thread.js';
// A standalone thread owns its own history step. Threads produced for
// mating holes must instead be edited through their parent drill operation.
export function editableThread(feature){
 const spec=feature?.spec;
 if(feature?.kind!=='cadop'||feature.suppressed||feature.holeBatch||spec?.type!=='thread'||
  !['metric60',pipeProfile].includes(spec.profile)||spec.threadVersion!==2||!spec.target||!Array.isArray(spec.surfacePoint))return null;
 const source=feature.outputs?.find(o=>o.id===spec.target)?.threadSource?.spec;
 const diameter=spec.profile===pipeProfile?(spec.stockDiameter??spec.diameter):Number(/^M([\d.]+)/.exec(spec.designation||'')?.[1])||0;
 const distance=spec.threadCylinderOffset||0,faces=spec.threadFaceOffsets||[0,0,0,0];
 const custom=faces.slice(0,3).some(value=>value!==distance)||!!faces[3];
 const surface={bodyId:spec.target,point:[...spec.surfacePoint],radius:diameter/2,
  internal:source?.threadInternal??spec.threadInternal};
 return {id:feature.id,spec,surface,custom,distance};
}

export function restoreThreadEdit(edit){
 const el=id=>document.getElementById('thread-'+id);
 const {spec,surface,custom,distance}=edit;
 const pitch=el('designation');
 if(spec.profile===pipeProfile){
  el('type').value=pipeProfile;el('type').oninput();
  pitch.value=spec.pipeSize;pitch.oninput();
 }else{
  if(![...pitch.options].some(o=>Number(o.value)===spec.pitch))
   pitch.add(new Option(spec.designation||('ピッチ '+spec.pitch),String(spec.pitch)));
  pitch.value=String(spec.pitch);
 }
 el('full').checked=!!spec.fullLength;
 el('offset').value=spec.offset??0;el('length').value=spec.length??10;
 el('offset').disabled=el('length').disabled=!!spec.fullLength;
 el('direction').value=spec.leftHand?'left':'right';
 const automatic=el('auto-pull'),input=el('pull-distance');
 automatic.checked=!custom&&!!distance;automatic.disabled=custom;
 input.disabled=!automatic.checked;input.required=automatic.checked;
 if(automatic.checked)input.value=distance;
 if(surface.internal==null)el('face').textContent='元の円筒面';
 document.getElementById('cad-help').textContent='元の円筒面のねじ規格・長さ・方向を変更します。'+
  (custom?'個別に調整したプル距離は保持します。':'');
 document.querySelector('#tools-dialog h2').textContent='ねじの変更';
 document.getElementById('cad-apply').textContent='ねじを変更';
}

export function changedThreadSpec(edit,values){
 const spec={...edit.spec};
 if(spec.profile===pipeProfile&&values.profile==='metric60'){
  delete spec.pipeSize;delete spec.stockDiameter;delete spec.diameter;
 }
 if(edit.custom&&values.profile===pipeProfile)throw Error('個別にプルしたねじは、プルを戻してから管用平行ねじに変更してください');
 if(!edit.custom){
  delete spec.threadFaceOffsets;
  delete spec.threadCylinderOffset;
 }
 return {...spec,...values,id:edit.spec.id||edit.id,target:edit.spec.target,surfacePoint:[...edit.spec.surfacePoint]};
}
