import {fillRectangleGap} from './extrusion-gap.js';

// The editor and the floating distance panel edit the same temporary choice.
// Preserve the two source selections so that turning it off is lossless.
export function createGapFillControls({getElement,changed,busy}){
 const style=document.createElement('style');
 style.textContent=`
 :is(#editor,#extrude-distance) label.extrusion-fill-gap:not([hidden]){
  display:grid;grid-template-columns:17px minmax(0,1fr) auto;gap:3px 6px;
  align-items:center;margin:5px 0 7px;padding:7px 8px;border:1px solid #479eb17a;
  background:#368fa412;border-radius:5px;font-size:12px;line-height:1.45;cursor:pointer}
 :is(#editor,#extrude-distance) label.extrusion-fill-gap:has(:checked){
  background:#2198ac20;border-color:#2b9aaa}
 :is(#editor,#extrude-distance) label.extrusion-fill-gap input{
  width:16px;height:16px;min-height:0;margin:0;accent-color:#087e90;cursor:pointer}
 :is(#editor,#extrude-distance) label.extrusion-fill-gap span{
  color:inherit;font-size:12px;font-weight:650;line-height:1.45}
 #extrude-distance label.extrusion-fill-gap{color:#124056;color-scheme:light}
 #editor #profile-selection label.extrusion-fill-gap{margin-bottom:0}
 .extrusion-fill-gap b{white-space:nowrap;font-size:11px;font-variant-numeric:tabular-nums}
 .extrusion-fill-gap small{grid-column:2/-1;font-size:11px;line-height:1.45}
 `;
 document.head.append(style);
 let anchor=null,a=null,b=null,profile=null,enabled=false;
 const views=['','viewport-'].map(prefix=>{
  const label=document.createElement('label'),input=document.createElement('input');
  label.id=prefix+'fill-gap-label';label.hidden=true;label.className='extrusion-fill-gap';
  input.id=prefix+'fill-gap';input.type='checkbox';
  const title=document.createElement('span'),size=document.createElement('b'),hint=document.createElement('small');
  title.textContent='間の隙間を埋める';title.id=input.id+'-title';
  hint.textContent='押し出す部分だけつなぎます。';hint.hidden=true;
  size.id=input.id+'-size';
  input.setAttribute('aria-labelledby',title.id);input.setAttribute('aria-describedby',size.id);
  label.append(input,title,size,hint);
  const location=prefix?getElement('viewport-operation').closest('label'):getElement('region-selection');
  location.after(label);
  input.onchange=()=>{
   if(!profile||busy()){input.checked=enabled;return;}
   enabled=input.checked;
   changed();
  };
  return {label,input,hint,size};
 });
 function sync(regions,source){
  const eligible=source&&regions.length===2;
  if(!eligible&&!anchor)return;
  if(!eligible||source!==anchor||a!==regions[0]||b!==regions[1]){
   anchor=eligible?source:null;a=eligible?regions[0]:null;b=eligible?regions[1]:null;
   enabled=false;
   profile=eligible?fillRectangleGap(regions,source):null;
   for(const {label,size} of views){
    label.hidden=!profile;
    if(!profile)continue;
    const mm=n=>Number(n.toFixed(4))+' mm';
    size.textContent=mm(profile.gapFill.width);
    label.title='隙間 '+mm(profile.gapFill.width)+'、向かい合う長さ '+mm(profile.gapFill.span)+' の範囲をつなぎ、1つの輪郭で押し出します。元の形は変わりません。';
   }
  }
  for(const {input,hint} of views){
   if(input.checked!==enabled)input.checked=enabled;
   if(hint.hidden===enabled)hint.hidden=!enabled;
   if(input.disabled!==busy())input.disabled=busy();
  }
 }
 return {sync,get region(){return enabled?profile:null;}};
}
