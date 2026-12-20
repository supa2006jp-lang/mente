import {canAddThinFloor} from './thin-floor.js';

export function createThinFloorControls(onInput){
 const copies=[];
 let customDepth;
 function mount(anchor,prefix=''){
  const row=document.createElement('div');
  row.hidden=true;
  row.innerHTML=`<label style="display:flex;align-items:center;gap:6px;margin:7px 0;cursor:pointer"><input type="checkbox" style="width:auto;margin:0" id="${prefix}thin-floor">壁の内側に底を付ける</label>
   <div hidden>
    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:6px 0">
     <label style="margin:0" for="${prefix}thin-floor-depth">底の厚さ</label>
     <label style="display:flex;align-items:center;gap:4px;margin:0;cursor:pointer"><input type="checkbox" style="width:auto;margin:0" id="${prefix}thin-floor-linked" checked>壁と同じ</label>
    </div>
    <div style="display:flex;align-items:center;gap:7px"><input type="number" id="${prefix}thin-floor-depth" aria-label="底の厚さ（mm）" style="width:100px;max-width:75%" min="0.1" step="any" required><span>mm</span></div>
    <small style="display:block;white-space:pre-line;line-height:1.5;margin:4px 0 6px"></small></div>`;
  anchor.before(row);
  const [enable,linked,depth]=row.querySelectorAll('input'),options=row.querySelector('div'),hint=row.querySelector('small');
  copies.push({row,enable,linked,depth,options,hint});
  enable.addEventListener('change',()=>{
   for(const copy of copies)copy.enable.checked=enable.checked;
   onInput();
  });
  linked.addEventListener('change',()=>{
   for(const copy of copies){
    copy.linked.checked=linked.checked;
    if(!linked.checked&&customDepth!==undefined)copy.depth.value=customDepth;
   }
   onInput();
  });
  depth.addEventListener('input',()=>{
   customDepth=depth.value;
   for(const copy of copies)if(copy.depth!==depth)copy.depth.value=depth.value;
   onInput();
  });
 }
 function load(f){
  // Numeric floors saved before linking was available are explicit dimensions.
  const linked=f.thinFloor===undefined||f.thinFloorLinked===true;
  customDepth=linked?undefined:f.thinFloor;
  for(const copy of copies){
   copy.enable.checked=f.thinFloor!==undefined;
   copy.linked.checked=linked;
   copy.depth.value=linked?(f.wall??''):f.thinFloor;
  }
 }
 function apply(f){
  const [main]=copies;
  if(f.kind!=='extrusion'||!canAddThinFloor(f)||!main.enable.checked)return;
  if(main.linked.checked)f.thinFloorLinked=true;
  f.thinFloor=main.linked.checked?f.wall:main.depth.valueAsNumber;
 }
 function sync(f,active,busy){
  const show=active&&canAddThinFloor(f);
  for(const {row,enable,linked,depth,options,hint} of copies){
   row.hidden=!show;
   enable.disabled=!show||busy;
   linked.disabled=enable.disabled||!enable.checked;
   depth.disabled=linked.disabled||linked.checked;
   options.hidden=!enable.checked;
   if(!show||!enable.checked)continue;
   if(linked.checked)depth.value=Number.isFinite(f.wall)?f.wall:'';
   const h=Math.abs(f.depth),t=depth.valueAsNumber,span=f.symmetric?2*h:h;
   const valid=t>=.1&&t<span;
   const value=x=>Number(x.toFixed(6));
   hint.textContent=f.symmetric
    ?'スケッチ面の両側に半分ずつ埋めます。'+(valid?'\n片側の深さ '+value(h-t/2)+' mm':'')
    :'スケッチ面から埋めます。'+(valid?'\n内側の深さ '+value(h-t)+' mm':'');
  }
  return show&&copies[0].enable.checked;
 }
 return {mount,load,apply,sync};
}
