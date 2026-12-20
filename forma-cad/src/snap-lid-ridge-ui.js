import {profileEditor,defaultRoundingExtra} from './snap-lid-profile-ui.js';
import {ridgePreview} from './snap-lid-ridge-view.js';
import {fixedGroove} from './snap-lid-replacement.js';
import {entryEditor} from './snap-lid-entry-ui.js';
import {checkRidgeFit,ridgeDimensions,resolveRidge} from './snap-lid-ridge.js';
import {coverKey} from './snap-lid-fields.js';

// Keep the unrounded profile from the editor, including a locked groove
// whose original depth is intentionally absent from the editable fields.
const currentFit=new WeakMap();
export function liveRidgeFit(root){return currentFit.get(root.querySelector('[data-ridge-fit]'));}

// Both commands keep the same optional dimensions. An empty width deliberately
// stays empty in the saved spec so that it continues to follow the height.
export function ridgeEditor(height,clearance,hinged,previewBody){
 const key=k=>hinged?coverKey(k):k;
 const row=height.closest('label');
 const dimension=k=>height.form.querySelector(hinged?'[data-key="'+key(k)+'"]':'#snap-lid-'+k).valueAsNumber;
 const widthRow=document.createElement('label'),width=document.createElement('input');
 width.type='number';width.min='0.05';width.step='0.01';
 width.id=hinged?'hinge-cover-ridgeWidth':'snap-lid-ridgeWidth';
 width.title='差し込み方向に測った三角形の底辺です。空欄で山の高さに連動します。';
 widthRow.append('山の根元幅 (mm)',width);
 height.step='0.01';
 height.title='本体の差し込み部から外側に突き出す距離です。';
 const label=document.createElement('label'),lock=document.createElement('input');
 label.className=hinged?'workshop-check':'snap-lid-check';
 label.style.alignSelf='center';
 lock.type='checkbox';lock.id=hinged?'hinge-cover-lockGroove':'snap-lid-lockGroove';
 label.append(lock,'蓋の溝寸法を固定');
 const info=document.createElement('small'),hint=document.createElement('small');
 for(const el of [info,hint])el.style.cssText='display:block;grid-column:1/-1;line-height:1.55;font-size:12px;overflow-wrap:anywhere';
 info.style.fontVariantNumeric='tabular-nums';info.style.fontWeight='600';
 info.dataset.ridgeFit='';info.setAttribute('aria-live','polite');
 hint.style.marginBottom='8px';
 row.before(label);row.after(widthRow,info,hint);
 const entry=entryEditor(hint,hinged);
 const profile=profileEditor(widthRow,hinged);
 const paint=ridgePreview(profile.el('ridgeColor'),previewBody);
 const prefix=hinged?'hinge-cover-':'snap-lid-';
 const targetRow=document.createElement('div');
 targetRow.style.cssText='grid-column:1/-1;min-width:0;margin:4px 0 8px';
 targetRow.innerHTML=`<label class="${label.className}"><input type="checkbox" id="${prefix}lockRetention">山の掛かり量を固定</label>
 <div hidden><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center">
  <label>目標の掛かり量 (mm)<input type="number" min=".01" max="1000" step="any" required id="${prefix}targetRetention"></label>
  <small style="line-height:1.55">すき間と山先の丸みに合わせ、山の高さを自動で調整します。</small>
 </div></div>`;
 widthRow.after(targetRow);
 const keep=targetRow.querySelector('input'),target=targetRow.querySelector('input[type=number]');
 const automatic=()=>keep.checked&&!replacing;
 const goal=()=>automatic()?{targetRetention:target.valueAsNumber}:{};
 let fixed=null,replacing=false,corrected=null,beforeRounding=null;
 const round=profile.el('roundRidge'),extra=profile.el('roundingExtra');
 const raised=h=>Number((h+extra.valueAsNumber).toFixed(10));
 // Always adjust the original height. Changing the radius, reloading a
 // preset or refreshing the preview must not accumulate compensation.
 function updateHeight(){
  if(replacing||automatic()||!round.checked)return;
  const h=beforeRounding??height.valueAsNumber;
  if(!Number.isFinite(h)||h<Number(height.min)||!Number.isFinite(extra.valueAsNumber)||extra.valueAsNumber<0)return;
  beforeRounding=h;
  height.value=raised(h);
 }
 extra.addEventListener('input',updateHeight);
 round.addEventListener('input',()=>{
  if(replacing||automatic())return;
  if(round.checked)updateHeight();
  else if(beforeRounding!==null){
   height.value=beforeRounding;
   beforeRounding=null;
  }
 });
 function manualHeight(){
  beforeRounding=null;
  if(round.checked)extra.value='0.00';
 }
 height.addEventListener('input',manualHeight);
 const withPrefix=options=>Object.fromEntries(Object.entries(options).map(([k,n])=>[key(k),n]));
 function values(){
  return {ridge:height.valueAsNumber,clearance:clearance.valueAsNumber,...profile.read(),...goal(),
   ...(!profile.angled.checked&&width.value!==''?{ridgeWidth:width.valueAsNumber}:{})};
 }
 keep.addEventListener('input',()=>{
  beforeRounding=null;
  if(!keep.checked){if(corrected!==null)height.value=corrected;manualHeight();return;}
  const fit=ridgeDimensions({...values(),targetRetention:undefined});
  target.value=fit.retention>=.01?Number(fit.retention.toFixed(6)):.15;
 });
 lock.addEventListener('input',()=>{
  if(!lock.checked){fixed=null;return;}
  const next=fixedGroove(values());
  if(!(next.grooveDepth>0&&next.grooveWidth>0)){lock.checked=false;return;}
  fixed=next;
 });
 function groove(){
  if(!replacing)return fixed;
  const grooveDepth=profile.el('grooveDepth').valueAsNumber,grooveWidth=profile.el('grooveWidth').valueAsNumber;
  return {grooveDepth,grooveWidth,...(fixed.grooveTop===undefined?{}:{grooveTop:fixed.grooveTop*(grooveWidth/fixed.grooveWidth)})};
 }
 function read(){
  const options={...entry.read(),...withPrefix(profile.read()),...withPrefix(goal()),...withPrefix(groove()??{})};
  if(round.checked&&!automatic()&&!replacing){
   options[key('roundingExtra')]=extra.valueAsNumber;
   if(beforeRounding!==null)options[key('ridgeBeforeRounding')]=beforeRounding;
  }
  if(automatic()&&corrected!==null)options[key('ridge')]=corrected;
  if(!profile.angled.checked&&width.value!=='')options[key('ridgeWidth')]=width.valueAsNumber;
  return options;
 }
 function sync(){
  const disabled=height.disabled||replacing;
  width.disabled=disabled||profile.angled.checked;lock.disabled=disabled;
  keep.disabled=disabled;target.disabled=disabled||!automatic();
  targetRow.querySelector('div').hidden=!automatic();
  height.readOnly=automatic();
  height.style.opacity=automatic()?'.75':'';
  height.step=automatic()||!Number.isInteger(height.valueAsNumber*100)?'any':'0.01';
  const params=resolveRidge({...values(),...groove(),insertion:dimension('insertion'),lidWall:dimension('lidWall'),bodyWall:dimension('bodyWall')});
  // Round only the read-only display. Keep the full value in the spec
  // so locking the groove or replacing a lid cannot shift the body.
  corrected=automatic()&&Number.isFinite(params.ridge)?params.ridge:null;
  if(corrected!==null)height.value=Number(corrected.toFixed(4));
  const d=ridgeDimensions(params);
  currentFit.set(info,d);
  profile.sync(disabled,replacing,d,automatic(),beforeRounding);
  entry.sync(disabled,params,d);
  const fmt=n=>Number.isFinite(n)?n.toFixed(2):'—';
  width.placeholder=fmt(profile.angled.checked?d.width:2*(params.ridge+.15))+'（自動）';
  if(profile.angled.checked){if(width.value)width.dataset.manualWidth=width.value;width.value='';}
  const valid=Number.isFinite(d.tipGap)&&Number.isFinite(d.retention)&&!width.validity.badInput;
  info.textContent=valid?'山の掛かり '+fmt(d.retention)+' mm　山先のすき間 '+fmt(d.tipGap)+' mm':'';
  info.style.color='';
  if(valid){
   try{checkRidgeFit(params);}
   catch(e){info.textContent=e.message;info.style.color=hinged?'#a73d10':'#ffb295';}
  }
  hint.textContent=(replacing?'本体固定中は山の高さを維持します。':automatic()?'補正後の山の高さ '+params.ridge.toFixed(4)+' mm。':'')+(fixed?'固定中':'山に連動')+'　蓋の溝は深さ '+fmt(d.grooveDepth)+' mm、幅 '+fmt(d.grooveWidth)+' mm。'+
   (profile.angled.checked?'根元幅は角度から自動計算します。':'根元幅は差し込み方向の寸法です。空欄で自動に戻ります。')+
   (fixed?'':'今の蓋を使うときは、山を変える前に溝を固定します。');
 }
 profile.angled.addEventListener('input',()=>{if(!profile.angled.checked)width.value=width.dataset.manualWidth??'';});
 function write(p={},only=false){
  replacing=only;
  keep.checked=!only&&p[key('targetRetention')]!==undefined;
  target.value=p[key('targetRetention')]??.15;
  if(!hinged&&p.ridge!==undefined)height.value=resolveRidge(p).ridge;
  entry.write(p);profile.write(p);
  const prior=p[key('ridgeBeforeRounding')];
  extra.value=Number(p[key('roundingExtra')]??defaultRoundingExtra).toFixed(2);
  beforeRounding=round.checked&&!automatic()&&Number.isFinite(prior)&&prior>=Number(height.min)&&
   raised(prior)===height.valueAsNumber?prior:null;
  // Older manual profiles already contain their final height.
  if(round.checked&&beforeRounding===null&&!automatic())extra.value='0.00';
  width.value=p[key('ridgeWidth')]??'';width.dataset.manualWidth=width.value;
  const grooveDepth=p[key('grooveDepth')],grooveWidth=p[key('grooveWidth')],grooveTop=p[key('grooveTop')];
  fixed=only?fixedGroove(p):grooveDepth===undefined?null:{grooveDepth,grooveWidth,...(grooveTop===undefined?{}:{grooveTop})};
  lock.checked=!!fixed;
  if(only){
   profile.el('grooveDepth').value=fixed.grooveDepth;
   profile.el('grooveWidth').value=Number(fixed.grooveWidth.toFixed(9));
  }
  sync();
 }
 return {read,write,sync,paint};
}
