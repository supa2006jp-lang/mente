import {coverKey} from './snap-lid-fields.js';
import {ridgeColor} from './snap-lid-ridge-view.js';
export const defaultRoundingExtra=.3;

// Extra controls use the same spec in the standalone and hinge dialogs.
export function profileEditor(anchor,hinged){
 const key=k=>hinged?coverKey(k):k,prefix=hinged?'hinge-cover-':'snap-lid-';
 const box=document.createElement('div');
 const pair='display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center';
 box.style.cssText='grid-column:1/-1;min-width:0';
 box.innerHTML=`
 <label class="${hinged?'workshop-check':'snap-lid-check'}"><input type="checkbox" id="${prefix}angles">山の上下の角度を別々に指定</label>
 <div data-angles hidden>
  <div style="${pair}">
   <label>閉める側・上 (°)<input type="number" id="${prefix}closeAngle" min="5" max="80" step="0.1" required></label>
   <label>開ける側・下 (°)<input type="number" id="${prefix}openAngle" min="5" max="80" step="0.1" required></label>
  </div>
  <div style="display:flex;align-items:center;gap:12px;margin:4px 0 10px">
   <svg viewBox="0 0 84 72" style="width:84px;flex:none;border-radius:6px;background:#eef6fa" aria-label="固定山の断面"><path fill="#96d5e8" stroke="#176681" stroke-width="1.5"/></svg>
   <small data-angle-info style="line-height:1.6"></small>
  </div>
 </div>
 <label class="${hinged?'workshop-check':'snap-lid-check'}"><input type="checkbox" id="${prefix}roundRidge">山先を丸める<small data-round-extra></small></label>
 <div data-round hidden>
  <div style="${pair}">
   <label>山先のR (mm)<input type="number" id="${prefix}ridgeRadius" min="0.01" step="0.01" required></label>
   <label data-extra-field>高さの補正量 (mm)<input type="number" id="${prefix}roundingExtra" min="0" step="0.01" value="${defaultRoundingExtra.toFixed(2)}" required></label>
  </div>
  <small data-radius-info style="display:block;line-height:1.6;margin-bottom:6px" aria-live="polite"></small>
 </div>
 <label>固定山の配置<select id="${prefix}ridgeLayout">
  <option value="all">全周</option><option value="corners">四隅・各頂点（円は4か所）</option>
  <option value="opposite">対向する2面</option><option value="face">指定した面のみ</option>
 </select></label>
 <label data-corner hidden>角からの長さ (mm)<input type="number" id="${prefix}ridgeReach" step="0.1" min="1" max="1000" required></label>
 <div data-direction hidden>
  <div style="${pair}">
   <label>面の方向 (°)<input type="number" id="${prefix}ridgeDirection" step="0.1" min="-360" max="360" required></label>
   ${hinged?'<small>0° は軸に沿う向き、−90° はヒンジの反対側です。</small>':'<button type="button" id="snap-lid-pick-ridge">本体の面を選ぶ</button>'}
  </div>
  <small data-direction-help></small>
 </div>
 <small data-layout-help style="display:block;line-height:1.55;margin:5px 0 8px"></small>
 <div data-skip-draft style="margin-bottom:8px">
  <label class="${hinged?'workshop-check':'snap-lid-check'}"><input type="checkbox" id="${prefix}ridgeColor" checked><span aria-hidden="true" style="width:12px;height:12px;border-radius:3px;background:${ridgeColor};box-shadow:inset 0 0 0 1px #0002"></span>固定山を色分け表示</label>
  <small style="line-height:1.5">本体の固定山をピンクで表示します。色はプレビュー専用です。</small>
 </div>
 <div data-replace-fit hidden>
  <div style="${pair}">
   <label>蓋の溝の深さ (mm)<input type="number" id="${prefix}grooveDepth" min=".05" step="any" required></label>
   <label>蓋の溝の幅 (mm)<input type="number" id="${prefix}grooveWidth" min=".05" step="any" required></label>
  </div>
  <small>固定山の頂点と溝の中心位置を保ち、溝の上下を同じ比率で調整します。</small>
 </div>`;
 anchor.after(box);
 const el=k=>box.querySelector('#'+prefix+k),row=k=>box.querySelector('[data-'+k+']');
 const angled=el('angles'),mode=el('ridgeLayout'),direction=el('ridgeDirection');
 const numbers=['closeAngle','openAngle','ridgeReach','ridgeDirection'];
 function read(){
  const v=el('roundRidge').checked?{ridgeRadius:el('ridgeRadius').valueAsNumber}:{};
  if(angled.checked){v.closeAngle=el('closeAngle').valueAsNumber;v.openAngle=el('openAngle').valueAsNumber;}
  if(mode.value!=='all'){
   v.ridgeLayout=mode.value;
   if(mode.value==='corners')v.ridgeReach=el('ridgeReach').valueAsNumber;
   else v.ridgeDirection=direction.valueAsNumber;
  }
  return v;
 }
 function write(p){
  el('roundRidge').checked=p[key('ridgeRadius')]!==undefined;
  el('ridgeRadius').value=p[key('ridgeRadius')]??.15;
  angled.checked=p[key('closeAngle')]!==undefined;
  mode.value=p[key('ridgeLayout')]??'all';
  for(const [i,k]of numbers.entries())el(k).value=p[key(k)]??[30,55,6,hinged?-90:0][i];
 }
 function sync(disabled,replacing,d,automatic,beforeRounding){
  const corners=mode.value==='corners',pickable=['opposite','face'].includes(mode.value);
  angled.disabled=mode.disabled=el('roundRidge').disabled=disabled;
  row('round').hidden=!el('roundRidge').checked;
  el('ridgeRadius').disabled=disabled||row('round').hidden;
  const extra=el('roundingExtra'),amount=extra.valueAsNumber;
  extra.disabled=disabled||row('round').hidden||automatic;
  row('extra-field').style.display=automatic||replacing?'none':'';
  row('round-extra').hidden=automatic||replacing||!row('round').hidden;
  row('round-extra').textContent=extra.validity.valid&&Number.isFinite(amount)?'（オンで高さ＋'+amount.toFixed(2)+' mm）':'';
  const adjustment=replacing?'本体の山は変更しません。':automatic?'掛かり量を優先し、山の高さを自動調整します。':
   !extra.validity.valid?'補正量は0以上、0.01 mm刻みで入力してください。':
   beforeRounding!==null&&amount>0?'元の高さ '+beforeRounding.toFixed(2)+' mm に '+amount.toFixed(2)+' mm を加算済みです。':'指定した高さで丸めます。';
  row('radius-info').textContent=adjustment+(d.tip&&d.height>0?'丸め後の高さ '+d.height.toFixed(2)+' mm。':'山先のRを確認してください。');
  row('angles').hidden=!angled.checked;
  row('corner').hidden=!corners;row('corner').style.display=corners?'block':'none';
  row('direction').hidden=!pickable;
  el('closeAngle').disabled=el('openAngle').disabled=disabled||!angled.checked;
  el('ridgeReach').disabled=disabled||!corners;
  direction.disabled=disabled||!pickable;
  if(!hinged){
   el('pick-ridge').disabled=disabled||!pickable;
   row('direction-help').textContent='上から見て右が0°、奥が90°。円柱は指定方向を中心に90°分です。';
  }
  row('layout-help').textContent=mode.value==='all'?(hinged?'ヒンジ側を含む全周に、本体の固定山と蓋の溝を作ります。印刷の向きを変えても山は残ります。':''):
   (corners?'長さは短い辺に合わせて自動で制限します。':'最も近い向きの面に山を残します。')+'蓋の溝は全周です。';
  row('replace-fit').hidden=!replacing;
  el('grooveDepth').disabled=el('grooveWidth').disabled=!replacing;
  if(angled.checked&&Number.isFinite(d.width)&&d.width>0&&d.height>0){
   const h=d.height+(d.tip?.loss??0),scale=Math.min(53/h,56/d.width);
   let crest='L'+(19+h*scale)+' '+(8+d.top*scale);
   if(d.tip&&d.tip.radius<d.tip.limit){
    const rad=d.tip.radius*scale,x=19+d.height*scale-rad,y=8+(d.top-d.tip.offset)*scale;
    const a=Math.atan2(h,d.top),b=Math.atan2(h,d.bottom);
    crest='L'+(x+rad*Math.cos(a))+' '+(y-rad*Math.sin(a))+' A'+rad+' '+rad+' 0 0 1 '+(x+rad*Math.cos(b))+' '+(y+rad*Math.sin(b));
   }
   box.querySelector('path').setAttribute('d','M6 3 H19 V8 '+crest+' L19 '+(8+d.width*scale)+' V69 H6 Z');
   row('angle-info').textContent='差し込み方向を0°として、小さい角度ほど緩い斜面になります。根元幅 '+d.width.toFixed(2)+' mm';
  }
 }
 return {read,write,sync,el,angled};
}
