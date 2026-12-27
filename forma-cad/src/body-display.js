import {slideLidBodyIds,setSlideLidTransparency} from './slide-lid-transparency.js';
import * as THREE from 'three';
import {isSectionSplit} from './section-split.js';
import {acceleratedRaycast} from 'three-mesh-bvh';
export function splitDisplayOffsets(features,gap=20){
 const offsets=new Map();
 for(const f of features){const result=f.cadResult||(f.kind==='cadop'?f:null);if(!result)continue;const hasInherited=offsets.has(f.spec?.target),inherited=offsets.get(f.spec?.target)?.clone()||new THREE.Vector3();for(const id of result.remove||[])offsets.delete(id);
  if(isSectionSplit(f)&&(f.spec.keep??'both')==='both'){
   const direction=new THREE.Vector3(...(f.spec.splitFrame?.n||{XY:[0,0,1],XZ:[0,1,0],YZ:[1,0,0]}[f.spec.plane])).normalize();
   for(const o of result.outputs)offsets.set(o.id,inherited.clone().addScaledVector(direction,o.id===f.spec.target?-gap/2:gap/2));
  }else for(const o of result.outputs)if(hasInherited)offsets.set(o.id,inherited.clone());
 }
 return offsets;
}
export function createBodyDisplay({meshes,scene,host,hiddenBodies,getFeatures,getSelected,canChange,onChange,onAutoColor,onSelectionColor,onFourColors}){
 let exploded=false,isolation=null,gap=20,offsets=new Map(),transformed=false,lidTransparent=false;
 const tools=document.createElement('div');tools.className='body-display-tools';tools.innerHTML='<button id="transparent-slide-lids" type="button" aria-pressed="false" hidden>蓋を半透明にする</button><button id="explode-bodies" type="button" aria-pressed="false" hidden>離して表示</button><button id="isolate-selection" type="button" disabled>選択だけ表示</button><button id="body-auto-color" type="button" title="配色テーマと色数を指定し、適用前に確認します">自動彩色</button><button id="body-selection-color" type="button" disabled>選択ボディの色</button><button id="restore-isolation" type="button" hidden>単独表示を解除</button><label id="explode-gap-row" hidden>表示の間隔 <input id="explode-gap" type="number" min="1" max="200" step="1" value="20"> mm</label>';
 document.getElementById('body-count').parentElement.after(tools);
 const q=id=>tools.querySelector('#'+id),notice=document.createElement('div');notice.id='body-display-notice';notice.hidden=true;host.parentElement.append(notice);
 const fourColors=document.createElement('button');fourColors.id='body-four-colors';fourColors.type='button';fourColors.textContent='4色にまとめる';fourColors.hidden=!onFourColors;
 fourColors.onclick=()=>{if(canChange())onFourColors?.();};q('body-auto-color').after(fourColors);
 let lids=[],hasSplit=false,lastSource,lastSettings;
 function available(){return hasSplit;}
 function update(force=false){
  const source=getFeatures();
  if(force===true||lastSource!==source){
   lastSource=source;
   const ids=slideLidBodyIds(source);
   lids=[...ids].filter(id=>meshes.has(id));
   for(const [id,mesh] of meshes)setSlideLidTransparency(mesh,lidTransparent&&ids.has(id));
   hasSplit=[...offsets.keys()].filter(id=>meshes.has(id)).length>=2;
   lastSettings=null;
  }
  const allowed=canChange(),chosen=getSelected().some(id=>meshes.has(id));
  const settings=[allowed,chosen,isolation,exploded,lidTransparent,offsets,meshes.size];
  if(lastSettings&&settings.every((v,i)=>lastSettings[i]===v))return;
  lastSettings=settings;
  q('transparent-slide-lids').hidden=!lids.length;
  q('transparent-slide-lids').disabled=!allowed;
  q('transparent-slide-lids').textContent=lidTransparent?'蓋を不透明に戻す':'蓋を半透明にする';
  q('transparent-slide-lids').setAttribute('aria-pressed',String(lidTransparent));
  host.dataset.transparentSlideLids=JSON.stringify(lidTransparent?lids:[]);
  q('explode-bodies').hidden=!available();q('explode-bodies').disabled=!allowed;
  q('explode-bodies').textContent=exploded?'元の位置で表示':'離して表示';
  q('explode-bodies').setAttribute('aria-pressed',String(exploded));
  q('explode-bodies').title='表示だけを離します。保存・出力の位置は変わりません。編集開始時に通常表示へ戻ります。';
  q('isolate-selection').disabled=!allowed||!chosen;q('body-selection-color').disabled=!allowed||!chosen;
  q('body-auto-color').disabled=!allowed||!meshes.size;q('restore-isolation').hidden=!isolation;
  q('restore-isolation').disabled=!allowed;q('explode-gap-row').hidden=!exploded;q('explode-gap').disabled=!allowed;
  fourColors.disabled=!allowed||!meshes.size;
  const text=[exploded?'離して表示中（表示のみ）':'',isolation?'単独表示中':''].filter(Boolean).join(' / ');notice.hidden=!text;if(notice.textContent!==text)notice.textContent=text;
  host.dataset.exploded=String(exploded);host.dataset.isolatedBodies=JSON.stringify(isolation?[...isolation]:[]);host.dataset.displayOffsets=JSON.stringify(exploded?Object.fromEntries([...offsets].filter(([id])=>meshes.has(id)).map(([id,v])=>[id,v.toArray()])):{});
 }
 const isVisible=id=>isolation?isolation.has(id):!hiddenBodies.has(id);
 function applyVisibility(){if(isolation&&![...isolation].some(id=>meshes.has(id)))isolation=null;for(const [id,mesh] of meshes)mesh.visible=isVisible(id);}
 function stopExploded(silent=false){if(!exploded)return;exploded=false;update();if(!silent)onChange();}
 function attach(mesh){
  if(mesh.userData.displayRaycast)return;
  // Only exploded views shift the ray away from the projected mesh bounds.
  mesh.userData.displayMoved=()=>!!(exploded&&!transformed&&offsets.has(mesh.userData.bodyId));
  const original=mesh.raycast;
  mesh.userData.displayRaycast=function(raycaster,hits){const pick=this.geometry.boundsTree?acceleratedRaycast:original;const offset=exploded&&!transformed?offsets.get(mesh.userData.bodyId):null;if(!offset)return pick.call(this,raycaster,hits);const previous=raycaster.ray;raycaster.ray=previous.clone();raycaster.ray.origin.sub(offset);try{return pick.call(this,raycaster,hits);}finally{raycaster.ray=previous;}};mesh.raycast=mesh.userData.displayRaycast;
 }
 function rebuild(){exploded=false;offsets=splitDisplayOffsets(getFeatures(),gap);applyVisibility();for(const mesh of meshes.values())attach(mesh);update(true);}
 function isolate(ids){if(!canChange())return;const selected=ids.filter(id=>meshes.has(id));if(!selected.length)return;isolation=new Set(selected);applyVisibility();update();onChange();}
 function restoreIsolation(silent=false){if(!isolation)return false;isolation=null;applyVisibility();update();if(!silent)onChange();return true;}
 function withDisplay(action){
  if(!exploded||transformed)return action();const changed=[];transformed=true;
  const move=(object,id)=>{const offset=offsets.get(id);if(!offset)return;changed.push([object,object.position.clone()]);object.position.add(offset);object.updateMatrixWorld(true);};
  try{for(const [id,mesh] of meshes)move(mesh,id);scene.traverse(object=>{if(object.userData.displayBodyId)move(object,object.userData.displayBodyId);});return action();}
  finally{for(const [object,position] of changed){object.position.copy(position);object.updateMatrixWorld(true);}transformed=false;}
 }
 function setLidTransparent(enabled){lidTransparent=!!enabled;for(const id of lids)setSlideLidTransparency(meshes.get(id),lidTransparent);update();}
 q('transparent-slide-lids').onclick=()=>{if(canChange())setLidTransparent(!lidTransparent);};
 q('explode-bodies').onclick=()=>{if(!canChange()||!available())return;exploded=!exploded;update();onChange();};q('body-auto-color').onclick=()=>{if(canChange())onAutoColor();};q('body-selection-color').onclick=()=>{if(canChange())onSelectionColor();};q('isolate-selection').onclick=()=>isolate(getSelected());q('restore-isolation').onclick=()=>restoreIsolation();
 q('explode-gap').oninput=()=>{const value=Number(q('explode-gap').value);q('explode-gap').setCustomValidity(value>=1&&value<=200?'':'表示の間隔は1〜200 mmです');if(value<1||value>200||!Number.isFinite(value))return;gap=value;offsets=splitDisplayOffsets(getFeatures(),gap);update();};
 rebuild();return {update,rebuild,setLidTransparent,get lidTransparent(){return lidTransparent;},withDisplay,isolate,restoreIsolation,stopExploded,isVisible,hasVisible(){for(const id of meshes.keys())if(isVisible(id))return true;return false;},visibleIds(){return [...meshes.keys()].filter(isVisible);},reset(){setLidTransparent(false);stopExploded(true);restoreIsolation(true);update();},get exploded(){return exploded;},offset(id){return exploded?offsets.get(id)||new THREE.Vector3():new THREE.Vector3();}};
}
