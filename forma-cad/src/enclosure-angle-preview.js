import {enclosureAngleMatrix,enclosureAngleValue} from './enclosure-hinge-state.js';
export function createEnclosureAnglePreview({fields,host,onSuspend,onFinish,onAxis,notify}){
 const input=fields.querySelector('#cad-hingeAngle'),row=document.createElement('div');row.className='enclose-face-actions';row.innerHTML='<label style="width:100%">開閉角度 <output id="enclose-angle-value">0°</output><input id="enclose-angle-slider" type="range" min="0" max="180" step="1" value="0" style="width:100%;padding:0" aria-label="蓋の開閉角度"></label><small>0°・90°・180°に吸着。Altで解除。離すと精密計算します。</small><label><input id="enclose-show-hinge-axis" type="checkbox" checked>ヒンジ軸を表示</label>';input.closest('label').after(row);
 const slider=row.querySelector('input[type=range]'),output=row.querySelector('output'),show=row.querySelector('#enclose-show-hinge-axis');let source=null,gesture=null,needsCheck=false,free=false,keyboard=false;
 show.style.width='auto';show.closest('label').style.cssText='display:flex;flex-direction:row;align-items:center;gap:6px;white-space:nowrap';
 input.addEventListener('input',()=>{if(input.value!==''&&Number.isFinite(Number(input.value))){slider.value=input.value;output.value=input.value+'°';}});
 function value(){return Number(input.value);}
 function apply(angle){if(!source)return;source.lid.matrixAutoUpdate=false;source.lid.matrix.copy(enclosureAngleMatrix(source.frame,source.angle,angle));source.lid.matrixWorldNeedsUpdate=true;onAxis(show.checked?source.frame:null,true);host.dataset.encloseAnglePreview=JSON.stringify({angle,from:source.angle,pivot:source.frame.point,fast:true});}
 function begin(){if(gesture)return;gesture={initial:value()};needsCheck=true;onSuspend();}
 function finish(cancel=false){if(!gesture)return;const old=gesture;gesture=null;if(cancel){input.value=String(old.initial);slider.value=input.value;output.value=input.value+'°';apply(old.initial);}onFinish();}
 slider.addEventListener('pointerdown',event=>{event.stopPropagation();free=event.altKey;keyboard=false;if(event.button===0){begin();slider.setPointerCapture(event.pointerId);}});
 slider.addEventListener('pointermove',event=>{free=event.altKey;});slider.addEventListener('keydown',event=>{free=event.altKey;keyboard=true;});
 slider.addEventListener('input',event=>{event.stopPropagation();if(!source)return;begin();const angle=enclosureAngleValue(Number(slider.value),free||keyboard);input.value=slider.value=String(angle);output.value=angle+'°';apply(angle);});
 for(const name of ['pointerup','pointercancel'])slider.addEventListener(name,event=>{event.stopPropagation();finish(name==='pointercancel');if(slider.hasPointerCapture(event.pointerId))slider.releasePointerCapture(event.pointerId);});
 slider.addEventListener('change',event=>{event.stopPropagation();finish();});slider.addEventListener('keyup',()=>finish());slider.addEventListener('blur',()=>finish());
 show.oninput=event=>event.stopPropagation();show.onchange=()=>onAxis(show.checked?source?.frame:null,!!gesture||needsCheck);
 function clear(){gesture=null;source=null;needsCheck=false;slider.disabled=true;delete host.dataset.encloseAnglePreview;onAxis(null);}
 slider.disabled=true;
 return {clear,escape(){if(!gesture)return false;finish(true);return true;},get dragging(){return !!gesture;},get pending(){return needsCheck;},check(){if(!needsCheck)return true;notify('開閉角度の精密プレビューが完了してから確定してください');return false;},setSource(group,frame,angle){source=frame&&group?.children.find(mesh=>mesh.userData.encloseLid)?{lid:group.children.find(mesh=>mesh.userData.encloseLid),frame,angle}:null;needsCheck=false;gesture=null;slider.disabled=!source;slider.value=String(angle);output.value=angle+'°';delete host.dataset.encloseAnglePreview;onAxis(show.checked?source?.frame:null,false);}};
}
