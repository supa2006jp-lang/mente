import {metricThreadPitchOptions,defaultMetricThreadPitch} from './metric-thread-pitches.js';
import {rememberedDistance,rememberDistance} from './thread-pull-preference.js';
import {allThreadPullSpec} from './thread-pull-spec.js';
import {nearestPipeSize,pipeProfile,pipeThreadFields,pipeThreadSize} from './pipe-thread.js';
import {threadTypeOptions,pipeThreadOptions,pipeSummary} from './pipe-thread-ui.js';
const $=id=>document.getElementById(id);
export function renderThreadDialog(surface){
 const diameter=surface?.radius?Number((surface.radius*2).toFixed(4)):0;
 const pitch=defaultMetricThreadPitch(diameter);
 $('cad-fields').innerHTML=`<div class="thread-settings">
  <label>面<output id="thread-face"></output></label>
  <label>選択した直径<output id="thread-size"></output></label>
  <label>ねじの規格<select id="thread-type">${threadTypeOptions}</select></label>
  <label><span id="thread-designation-label">表示記号</span><select id="thread-designation"></select></label>
  <p id="thread-pipe-info" role="status" style="white-space:pre-line" hidden></p>
  <label>全体の長さ<input id="thread-full" type="checkbox" checked></label>
  <label>オフセット (mm)<input id="thread-offset" type="number" value="0" min="0" step="any" disabled></label>
  <label>長さ (mm)<input id="thread-length" type="number" value="10" min="0.1" step="any" disabled></label>
  <label>方向<select id="thread-direction"><option value="right">右手</option><option value="left">左手</option></select></label>
  <label>モデル化<output>常に実行</output></label><label>クラス<output>基本形状 / 公差指定なし</output></label>
  <p>オフセットは、面をクリックした位置に近い端から内側へ測ります。そこから指定した長さのねじを作ります。「全体の長さ」ではオフセットは0です。</p>
  <p id="thread-metric-help">メートルねじは簡易形状です。オネジは指定径の円柱から溝を削り、最大外径を保ちます。メネジは同径の穴の内側に対応する山を作ります。同じ径・ピッチ・方向で組み合わせ、必要な余裕はプルで調整してください。</p></div>`;
 $('thread-face').textContent=surface?'1 選択済み'+(surface.internal?'（穴の内壁）':'（円柱側面）'):'未選択：先に円筒面を選択してください';
 $('thread-size').textContent=diameter?diameter+' mm':surface?'円筒面から自動判定':'面を選択';
 const type=$('thread-type'),designation=$('thread-designation'),info=$('thread-pipe-info');
 const last=new Map([['metric60',String(pitch)],[pipeProfile,nearestPipeSize(diameter,!!surface?.internal).size]]);
 function refresh(){
  const pipe=type.value===pipeProfile;
  last.set(type.value,designation.value);
  info.hidden=!pipe;$('thread-metric-help').hidden=pipe;
  $('thread-designation-label').textContent=pipe?'管の呼び':'表示記号';
  if(!pipe)return;
  const item=pipeThreadSize(designation.value);
  info.textContent=pipeSummary(item,!!surface?.internal)+'\n指定した長さだけ、この呼びの'+(surface?.internal?'めねじ':'おねじ')+'に加工します。';
 }
 type.oninput=()=>{
  designation.replaceChildren(...(type.value===pipeProfile?pipeThreadOptions():
   metricThreadPitchOptions(diameter).map(p=>new Option((diameter?'M'+diameter:'選択径')+' × '+p,String(p)))));
  designation.value=last.get(type.value);
  if(designation.selectedIndex<0)designation.selectedIndex=0;
  refresh();
 };
 designation.oninput=refresh;type.oninput();
 $('thread-full').onchange=()=>{for(const id of ['thread-offset','thread-length'])$(id).disabled=$('thread-full').checked;};
 const options=document.createElement('div');options.className='thread-settings';
 options.innerHTML='<label>作成時に自動プル<input id="thread-auto-pull" type="checkbox"></label><label>プル距離 (mm)<input id="thread-pull-distance" type="number" min="-1000" max="1000" step="any" disabled></label><p>チェックすると、ねじの両側面と山頂面をまとめて調整してから作成します。マイナスで山を引っ込め、かみ合わせに余裕を付けます。距離は「プレス／プル」と共通で記憶します。</p>';
 $('thread-direction').closest('label').after(options);
 const checkbox=$('thread-auto-pull'),distance=$('thread-pull-distance');distance.value=rememberedDistance();
 if(surface?.internal){
  const note=document.createElement('p');
  note.id='thread-fit-note';
  note.textContent='メネジは自動プルをオンにし、距離をマイナスにします。オフで印刷すると、同じ径のボルトでもはまらないことがあります。';
  options.prepend(note);
  checkbox.setAttribute('aria-describedby',note.id);
  distance.setAttribute('aria-describedby',note.id);
 }
 checkbox.onchange=()=>{distance.disabled=!checkbox.checked;distance.required=checkbox.checked;if(checkbox.checked){distance.value=rememberedDistance();distance.focus();distance.select();}};
 distance.addEventListener('input',()=>{if(checkbox.checked)rememberDistance(distance.value);});
}
export function threadDialogSpec(surface){
 if(!surface)throw Error('穴の内壁または円柱の側面を先に選択してください');
 const pipe=$('thread-type').value===pipeProfile,fullLength=$('thread-full').checked;
 const value=$('thread-designation').value,pitch=pipe?pipeThreadSize(value).pitch:Number(value);
 const length=Number($('thread-length').value),offset=Number($('thread-offset').value);
 if(!(pitch>0)||(!fullLength&&(!(length>0)||offset<0||!Number.isFinite(length+offset))))throw Error('長さとオフセットを確認してください');
 const spec={target:surface.bodyId,surfacePoint:surface.point,pitch,fullLength,length,offset:fullLength?0:offset,leftHand:$('thread-direction').value==='left',modeled:true,profile:'metric60',threadVersion:2,designation:$('thread-designation').selectedOptions[0].textContent};
 if(pipe)Object.assign(spec,pipeThreadFields(value),surface.radius>0?{stockDiameter:Number((surface.radius*2).toFixed(4))}:{});
 if(!$('thread-auto-pull').checked)return spec;
 const distance=Number($('thread-pull-distance').value),adjusted=allThreadPullSpec(spec,distance);rememberDistance(distance);return adjusted;
}
