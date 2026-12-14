import {entryEditor} from './snap-lid-entry-ui.js';
import {checkRidgeFit,ridgeDimensions} from './snap-lid-ridge.js';
import {coverKey} from './snap-lid-fields.js';

// Both commands keep the same optional dimensions. An empty width deliberately
// stays empty in the saved spec so that it continues to follow the height.
export function ridgeEditor(height,clearance,hinged=false){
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
 let fixed=null;
 function values(){
  return {ridge:height.valueAsNumber,clearance:clearance.valueAsNumber,
   ...(width.value===''?{}:{ridgeWidth:width.valueAsNumber})};
 }
 lock.addEventListener('input',()=>{
  if(!lock.checked){fixed=null;return;}
  const {grooveDepth,grooveWidth}=ridgeDimensions(values());
  if(!(grooveDepth>0&&grooveWidth>0)){lock.checked=false;return;}
  fixed={grooveDepth,grooveWidth};
 });
 function read(){
  const options=entry.read();
  if(width.value!=='')options[key('ridgeWidth')]=width.valueAsNumber;
  if(fixed){
   options[key('grooveDepth')]=fixed.grooveDepth;
   options[key('grooveWidth')]=fixed.grooveWidth;
  }
  return options;
 }
 function sync(){
  width.disabled=lock.disabled=height.disabled;
  const params={...values(),...fixed,insertion:dimension('insertion'),lidWall:dimension('lidWall'),bodyWall:dimension('bodyWall')};
  const d=ridgeDimensions(params);
  entry.sync(height.disabled,params,d);
  const fmt=n=>Number.isFinite(n)?n.toFixed(2):'—';
  width.placeholder=fmt(2*(d.height+.15))+'（自動）';
  const valid=Number.isFinite(d.tipGap)&&Number.isFinite(d.retention)&&!width.validity.badInput;
  info.textContent=valid?'山の掛かり '+fmt(d.retention)+' mm　山先のすき間 '+fmt(d.tipGap)+' mm':'';
  info.style.color='';
  if(valid){
   try{checkRidgeFit(params);}
   catch(e){info.textContent=e.message;info.style.color=hinged?'#a73d10':'#ffb295';}
  }
  hint.textContent=(fixed?'固定中':'山に連動')+'　蓋の溝は深さ '+fmt(d.grooveDepth)+' mm、幅 '+fmt(d.grooveWidth)+' mm。'+
   '根元幅は差し込み方向の寸法です。空欄で自動に戻ります。'+
   (fixed?'':'今の蓋を使うときは、山を変える前に溝を固定します。');
 }
 function write(p={}){
  entry.write(p);
  width.value=p[key('ridgeWidth')]??'';
  const grooveDepth=p[key('grooveDepth')],grooveWidth=p[key('grooveWidth')];
  fixed=grooveDepth===undefined?null:{grooveDepth,grooveWidth};
  lock.checked=!!fixed;
  sync();
 }
 return {read,write,sync};
}
