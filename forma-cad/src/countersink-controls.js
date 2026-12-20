import {countersinkDepth,countersinkPreset,countersinkSize,countersinkSizes} from './countersink.js';

const style=document.createElement('style');
style.textContent=`
body #hole-panel{width:min(276px,calc(100% - 32px))}
body #hole-panel .sink-options,body #hole-edit-options .sink-options{display:block;margin:7px 0}
.sink-options [hidden],#hole-counterbore-fields[hidden],#hole-edit-options label[hidden]{display:none!important}
body :is(#hole-panel,#hole-edit-options) .sink-options label{display:block;font-size:13px;margin:0;min-width:0}
body :is(#hole-panel,#hole-edit-options) .sink-options .sink-toggle{display:flex;align-items:center;gap:7px;cursor:pointer;font-weight:650;font-size:14px}
body :is(#hole-panel,#hole-edit-options) .sink-options input[type=checkbox]{width:18px;height:18px;accent-color:#087c97;margin:0}
.sink-options .sink-settings{display:grid;grid-template-columns:1fr 1fr;gap:6px 8px;margin-top:6px;border:1px solid #70a4b466;border-radius:7px;background:#69bdd41a;padding:8px}
body :is(#hole-panel,#hole-edit-options) .sink-options .sink-size{display:flex;grid-column:1/-1;align-items:center;justify-content:space-between;gap:5px}
body :is(#hole-panel,#hole-edit-options) .sink-options select{width:auto;min-width:0;max-width:60%;height:32px;padding:2px 5px;font-weight:600;font-size:14px}
body #hole-panel .sink-options select{border:1px solid #8dadbf;background:#fff;color:#16465b;border-radius:5px}
body :is(#hole-panel,#hole-edit-options) .sink-options input[type=number]{display:block;margin:3px 0 0;width:100%;height:31px;padding:4px 6px;font-size:14px}
.sink-options .sink-result{display:flex;align-items:center;grid-column:1/-1;gap:8px;font-size:12px;line-height:1.4}
.sink-options .sink-result svg{flex:none;width:56px;height:36px}
.sink-options .sink-result output{display:block;font-weight:700;font-variant-numeric:tabular-nums}
body #hole-panel:has(#hole-countersink:checked)>label:has(input[type=number]){display:flex;justify-content:space-between;gap:4px;align-items:center;font-size:13px}
body #hole-panel:has(#hole-countersink:checked)>label input[type=number]{width:44%;margin:0}
`;
document.head.append(style);

// Share the same settings between the placement panel and the history editor.
// Only the dimensions are stored. A custom angle/diameter always survives a reload.
export function installCountersink({prefix,diameter,before,counterbore,clearLinks,onChange}){
 const panel=document.createElement('section'),id=prefix+'-countersink';
 panel.className='sink-options';
 panel.innerHTML=`
  <label class="sink-toggle"><input type="checkbox" id="${id}">皿ねじ穴（皿もみ）</label>
  <div class="sink-settings" id="${id}-fields" hidden>
   <label class="sink-size" title="JIS B 1017 の基準寸法を使用。ねじの頭径と角度に合わせて手動調整できます。">ねじサイズ<select id="${id}-size">
    ${Object.keys(countersinkSizes).map(size=>'<option>'+size+'</option>').join('')}
    <option value="">手動設定</option>
   </select></label>
   <label>皿径 (mm)<input id="${id}-diameter" type="number" min="0.1" max="10000" step="any" required></label>
   <label>皿角度 (°)<input id="${id}-angle" type="number" min="1" max="179" step="any" required></label>
   <div class="sink-result">
    <svg viewBox="0 0 56 36" aria-hidden="true"><path fill="currentColor" fill-opacity=".15" d="M1 3h7l12 12v18H1ZM55 3h-7L36 15v18h19Z"/><path d="M1 3h7l12 12v18M55 3h-7L36 15v18" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 16h46" stroke="currentColor" stroke-dasharray="2 2"/></svg>
    <div><output id="${id}-depth" aria-live="polite"></output><span>選んだ面に頭を沈めます</span></div>
   </div>
  </div>`;
 before.before(panel);
 const get=suffix=>panel.querySelector('#'+id+suffix);
 const enabled=get(''),fields=get('-fields'),size=get('-size'),rim=get('-diameter'),angle=get('-angle'),out=get('-depth');
 const value=()=>enabled.checked?{countersink:true,countersinkDiameter:rim.valueAsNumber,countersinkAngle:angle.valueAsNumber}:{};
 let plainDiameter,seatDiameter,busy=false;
 function sync(){
  fields.hidden=!enabled.checked;
  enabled.disabled=busy;
  for(const el of [size,rim,angle])el.disabled=busy||!enabled.checked;
  if(!enabled.checked)return;
  const params={...value(),diameter:diameter.valueAsNumber},h=countersinkDepth(params);
  const valid=params.diameter>0&&h>=.001&&Number.isFinite(h)&&params.countersinkAngle>=1&&params.countersinkAngle<=179;
  out.textContent='皿の深さ '+(valid?Number(h.toFixed(3))+' mm':'—');
 }
 function load(f){
  const preset=f.countersink?f:countersinkPreset('M3');
  enabled.checked=!!f.countersink;
  size.value=countersinkSize(preset);
  rim.value=preset.countersinkDiameter;
  angle.value=preset.countersinkAngle;
  plainDiameter=diameter.value;
  seatDiameter=String(preset.diameter);
  sync();
 }
 function toggle(){
  if(enabled.checked){
   counterbore.checked=false;
   plainDiameter=diameter.value;
   diameter.value=seatDiameter;
  }else{
   seatDiameter=diameter.value;
   diameter.value=plainDiameter;
  }
  sync();
 }
 enabled.addEventListener('input',toggle);
 counterbore.addEventListener('input',()=>{
  if(counterbore.checked&&enabled.checked){enabled.checked=false;toggle();}
 });
 size.addEventListener('input',()=>{
  if(size.value){
   const p=countersinkPreset(size.value);
   clearLinks();
   diameter.value=p.diameter;
   rim.value=p.countersinkDiameter;
   angle.value=p.countersinkAngle;
  }
  sync();
 });
 for(const input of [diameter,rim,angle])input.addEventListener('input',()=>{
  if(!enabled.checked)return;
  size.value=countersinkSize({...value(),diameter:diameter.valueAsNumber});
  sync();
 });
 panel.addEventListener('input',onChange);
 load({});
 return {value,load,setBusy(state){busy=state;sync();}};
}
