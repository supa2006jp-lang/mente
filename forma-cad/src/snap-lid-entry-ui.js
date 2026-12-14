import {entrySettings} from './snap-lid-entry.js';
import {coverKey} from './snap-lid-fields.js';

export function entryEditor(anchor,hinged){
 const key=k=>hinged?coverKey(k):k,prefix=hinged?'hinge-cover-':'snap-lid-';
 const box=document.createElement('div');
 box.style.cssText='grid-column:1/-1;min-width:0;margin:4px 0 10px;border-block:1px solid #809aaa77;padding:6px 0';
 const check=hinged?'workshop-check':'snap-lid-check';
 box.innerHTML=`
 <label class="${check}"><input id="${prefix}leadIn" type="checkbox">差し込み口を45°面取り</label>
 <div data-lead-fields hidden><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
  <label>面取りする側<select id="${prefix}entrySide"><option value="both">本体と蓋</option><option value="body">本体のみ</option><option value="lid">蓋のみ</option></select></label>
  <label>面取り C (mm)<input type="number" id="${prefix}entryChamfer" min="0.01" step="0.01" required></label>
 </div></div>
 <label class="${check}"><input type="checkbox" id="${prefix}playPads">突起で横ガタを抑える</label>
 <div data-pad-fields hidden><div style="display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:10px">
  <label>突起の出幅 (mm)<input type="number" id="${prefix}playPadHeight" min="0.01" step="0.01" required></label>
  <small data-pad-gap style="font-weight:600" aria-live="polite"></small>
 </div></div>
 ${hinged?'<label class="'+check+'"><input type="checkbox" id="'+prefix+'frontRidge">ヒンジ側の山を省く</label><small data-keep-front></small>':''}
 <small data-fit-warning role="alert" hidden></small>`;
 anchor.after(box);
 const el=k=>box.querySelector('#'+prefix+k),lead=el('leadIn'),amount=el('entryChamfer'),side=el('entrySide');
 const pads=el('playPads'),height=el('playPadHeight'),front=el('frontRidge');
 const warning=box.querySelector('[data-fit-warning]');
 warning.style.color=hinged?'#a73d10':'#ffb295';
 const read=()=>({
  ...(lead.checked?{[key('entryChamfer')]:amount.valueAsNumber,[key('entrySide')]:side.value}:{}),
  ...(pads.checked?{[key('playPadHeight')]:height.valueAsNumber}:{}),
  ...(front?.checked?{[key('frontRidge')]:true}:{})
 });
 function write(p){
  lead.checked=p[key('entryChamfer')]>0;
  amount.value=p[key('entryChamfer')]||.30;side.value=p[key('entrySide')]??'both';
  pads.checked=p[key('playPadHeight')]>0;
  height.value=p[key('playPadHeight')]||.12;
  // Existing full-ring hinges must replay as saved; only new covers opt in.
  if(front)front.checked=p.cover?p.coverFrontRidge===true:true;
 }
 function sync(disabled,spec,fit){
  lead.disabled=pads.disabled=disabled;
  amount.disabled=side.disabled=disabled||!lead.checked;
  height.disabled=disabled||!pads.checked;
  box.querySelector('[data-lead-fields]').hidden=!lead.checked;
  box.querySelector('[data-pad-fields]').hidden=!pads.checked;
  if(front){
   const partial=spec.ridgeLayout&&spec.ridgeLayout!=='all';
   front.disabled=disabled||!!partial;
   front.closest('label').style.display=partial?'none':'';
   box.querySelector('[data-keep-front]').hidden=!!partial;
   box.querySelector('[data-keep-front]').textContent=front.checked?'反対側から奥行きの約1/3に固定山を残します。蓋の溝は全周です。':'本体の固定山と蓋の溝を全周に作ります。';
  }
  const gap=spec.clearance-height.valueAsNumber;
  box.querySelector('[data-pad-gap]').textContent=gap>0?'突起部の片側すき間 '+gap.toFixed(2)+' mm':'';
  warning.hidden=true;
  if(disabled||!lead.checked&&!pads.checked)return;
  try{entrySettings({...spec,entryChamfer:lead.checked?amount.valueAsNumber:0,entrySide:side.value,playPadHeight:pads.checked?height.valueAsNumber:0},fit,hinged);}
  catch(error){warning.textContent=error.message;warning.hidden=false;}
 }
 return {read,write,sync};
}
