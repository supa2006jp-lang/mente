import {capBoltPreset,capBoltSize,capBoltSizes} from './cap-bolt.js';
import {countersinkDepth,countersinkPreset,countersinkSize,countersinkSizes} from './countersink.js';

const style=document.createElement('style');
style.textContent=`
body #hole-panel{width:min(276px,calc(100% - 32px))}
body #hole-panel .sink-options,body #hole-edit-options .sink-options{display:block;margin:7px 0}
.sink-options [hidden],#hole-counterbore-fields[hidden],#hole-edit-options label[hidden]{display:none!important}
body :is(#hole-panel,#hole-edit-options) .sink-options label{display:block;font-size:13px;margin:0;min-width:0}
body :is(#hole-panel,#hole-edit-options) .sink-options .sink-toggle{display:flex;align-items:center;gap:7px;cursor:pointer;font-weight:650;font-size:14px}
body :is(#hole-panel,#hole-edit-options) .sink-options input[type=checkbox]{width:18px;height:18px;accent-color:#087c97;margin:0}
.sink-options .sink-settings+.sink-toggle{margin-top:7px!important}
.sink-options .sink-settings{display:grid;grid-template-columns:1fr 1fr;gap:6px 8px;margin-top:6px;border:1px solid #70a4b466;border-radius:7px;background:#69bdd41a;padding:8px}
body :is(#hole-panel,#hole-edit-options) .sink-options .sink-size{display:flex;grid-column:1/-1;align-items:center;justify-content:space-between;gap:5px}
body :is(#hole-panel,#hole-edit-options) .sink-options select{width:auto;min-width:0;max-width:60%;height:32px;padding:2px 5px;font-weight:600;font-size:14px}
body #hole-panel .sink-options select{border:1px solid #8dadbf;background:#fff;color:#16465b;border-radius:5px}
body :is(#hole-panel,#hole-edit-options) .sink-options input[type=number]{display:block;margin:3px 0 0;width:100%;height:31px;padding:4px 6px;font-size:14px}
.sink-options .sink-result{display:flex;align-items:center;grid-column:1/-1;gap:8px;font-size:12px;line-height:1.4}
.sink-options .sink-result svg{flex:none;width:56px;height:36px}
.sink-options .sink-result output{display:block;font-weight:700;font-variant-numeric:tabular-nums}
body #hole-panel:has(.sink-toggle input:checked)>label:has(input[type=number]){display:flex;justify-content:space-between;gap:4px;align-items:center;font-size:13px}
body #hole-panel:has(.sink-toggle input:checked)>label input[type=number]{width:44%;margin:0}
body #hole-panel:has(#hole-cap-bolt:checked):has(#hole-through:checked)>label:has(#hole-depth){display:none}
`;
document.head.append(style);

// Share the same settings between the placement panel and the history editor.
// Only the dimensions are stored. A custom angle/diameter always survives a reload.
export function installHoleSeats({prefix,diameter,before,counterbore,clearLinks,onChange}){
 const panel=document.createElement('section'),id=prefix+'-countersink',cap=prefix+'-cap-bolt';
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
  </div>
  <label class="sink-toggle" title="六角穴付きボルトの円筒形の頭を平底の座ぐりに収めます"><input type="checkbox" id="${cap}">キャップボルト穴</label>
  <div class="sink-settings" id="${cap}-fields" hidden>
   <label class="sink-size">ボルトサイズ<select id="${cap}-size">
    ${Object.keys(capBoltSizes).map(size=>'<option>'+size+'</option>').join('')}
    <option value="">手動設定</option>
   </select></label>
   <label>座ぐり径 (mm)<input id="${cap}-diameter" type="number" min="0.1" max="10000" step="any" required></label>
   <label>座ぐり深さ (mm)<input id="${cap}-depth" type="number" min="0.1" max="10000" step="any" required></label>
   <div class="sink-result">
    <svg viewBox="0 0 56 36" aria-hidden="true"><path fill="currentColor" fill-opacity=".15" d="M1 3h7v14h12v16H1ZM55 3h-7v14H36v16h19Z"/><path d="M1 3h7v14h12v16M55 3h-7v14H36v16" fill="none" stroke="currentColor" stroke-width="2"/><path d="M11 5h34v10H11ZM23 15h10v18H23Z" fill="currentColor" fill-opacity=".42"/></svg>
    <div><output id="${cap}-result" aria-live="polite"></output><span>六角穴付きボルト用の平底</span></div>
   </div>
  </div>`;
 before.before(panel);
 const get=id=>panel.querySelector('#'+id);
 const sink={
  id,preset:countersinkPreset,match:countersinkSize,
  fields:{countersinkDiameter:get(id+'-diameter'),countersinkAngle:get(id+'-angle')},
  flags:{countersink:true}
 };
 const bolt={
  id:cap,preset:capBoltPreset,match:capBoltSize,
  fields:{counterboreDiameter:get(cap+'-diameter'),counterboreDepth:get(cap+'-depth')},
  flags:{counterbore:true,capBolt:true}
 };
 const seats=[sink,bolt];
 let active,plainDiameter,busy=false;
 // The main diameter and depth are measured from the entry face. Distinguish
 // them from the two dimensions of the recess without changing the editor.
 const labels=prefix==='hole'?[
  [before.firstChild,'軸穴の直径 (mm)'],
  [document.getElementById('hole-depth').closest('label').firstChild,'穴全体の深さ (mm)'],
  [document.getElementById('hole-through').nextSibling,'貫通（軸穴のみ）']
 ].filter(([node])=>node?.nodeType===Node.TEXT_NODE).map(([node,label])=>[node,label,node.data]):[];
 function value(){
  if(!active)return {};
  const result={...active.flags};
  for(const [key,input] of Object.entries(active.fields))result[key]=input.valueAsNumber;
  return result;
 }
 function sync(){
  for(const [node,label,original] of labels){
   const text=active===bolt?label:original;
   if(node.data!==text)node.data=text;
  }
  for(const seat of seats){
   seat.toggle.checked=active===seat;
   seat.toggle.disabled=busy;
   get(seat.id+'-fields').hidden=active!==seat;
   for(const el of [seat.size,...Object.values(seat.fields)])el.disabled=busy||active!==seat;
  }
  if(!active)return;
  const params={...value(),diameter:diameter.valueAsNumber};
  if(active===bolt){
   const size=bolt.size.value,offset=params.counterboreDepth-Number(size.slice(1));
   get(cap+'-result').textContent=!size?'手動設定':offset>0?'頭が約 '+Number(offset.toFixed(2))+' mm 沈みます':'頭が面とほぼ同じ高さ';
  }else{
   const h=countersinkDepth(params);
   const valid=params.diameter>0&&h>=.001&&Number.isFinite(h)&&params.countersinkAngle>=1&&params.countersinkAngle<=179;
   get(id+'-depth').textContent='皿の深さ '+(valid?Number(h.toFixed(3))+' mm':'—');
  }
 }
 function populate(seat,f){
  seat.diameter=String(f.diameter);
  seat.size.value=seat.match(f);
  for(const [key,input] of Object.entries(seat.fields))input.value=f[key];
 }
 function load(f){
  active=f.countersink?sink:f.capBolt&&f.counterbore?bolt:null;
  counterbore.checked=!!f.counterbore&&!active;
  plainDiameter=diameter.value;
  for(const seat of seats)populate(seat,active===seat?f:seat.preset('M3'));
  sync();
 }
 function select(next){
  // Remember the shaft separately for the plain, conical and flat seats.
  if(active)active.diameter=diameter.value;
  else plainDiameter=diameter.value;
  active=next;
  if(active)counterbore.checked=false;
  diameter.value=active?active.diameter:plainDiameter;
  sync();
 }
 function dimensionsChanged(){
  if(!active)return;
  active.size.value=active.match({...value(),diameter:diameter.valueAsNumber});
  sync();
 }
 for(const seat of seats){
  seat.toggle=get(seat.id);
  seat.size=get(seat.id+'-size');
  seat.toggle.addEventListener('input',()=>select(seat.toggle.checked?seat:null));
  seat.size.addEventListener('input',()=>{
   if(seat.size.value){
    clearLinks();
    populate(seat,seat.preset(seat.size.value));
    diameter.value=seat.diameter;
   }
   sync();
  });
  for(const field of Object.values(seat.fields))field.addEventListener('input',dimensionsChanged);
 }
 diameter.addEventListener('input',dimensionsChanged);
 counterbore.addEventListener('input',()=>{if(counterbore.checked&&active)select(null);});
 panel.addEventListener('input',onChange);
 load({});
 return {value,load,setBusy(state){busy=state;sync();}};
}
