import {canAddThinFloor} from './thin-floor.js';

export function createThinFloorControls(onInput){
 const copies=[];
 function mount(anchor,prefix=''){
  const row=document.createElement('div');
  row.hidden=true;
  row.innerHTML=`<label style="display:flex;align-items:center;gap:6px;margin:7px 0;cursor:pointer"><input type="checkbox" style="width:auto;margin:0" id="${prefix}thin-floor">壁の内側に底を付ける</label>
   <div hidden><label for="${prefix}thin-floor-depth">底の厚さ</label>
    <div style="display:flex;align-items:center;gap:7px"><input type="number" id="${prefix}thin-floor-depth" aria-label="底の厚さ（mm）" style="width:100px;max-width:75%" min="0.1" step="any" value="1" required><span>mm</span></div>
    <small style="display:block;line-height:1.5;margin:4px 0 6px"></small></div>`;
  anchor.before(row);
  const [enable,depth]=row.querySelectorAll('input'),options=row.querySelector('div'),hint=row.querySelector('small');
  copies.push({row,enable,depth,options,hint});
  enable.addEventListener('change',()=>{
   for(const copy of copies)copy.enable.checked=enable.checked;
   onInput();
  });
  depth.addEventListener('input',()=>{
   for(const copy of copies)if(copy.depth!==depth)copy.depth.value=depth.value;
   onInput();
  });
 }
 function load(f){
  for(const copy of copies){
   copy.enable.checked=f.thinFloor!==undefined;
   copy.depth.value=f.thinFloor??1;
  }
 }
 function apply(f){
  const [main]=copies;
  if(f.kind==='extrusion'&&canAddThinFloor(f)&&main.enable.checked)f.thinFloor=main.depth.valueAsNumber;
 }
 function sync(f,active,busy){
  const show=active&&canAddThinFloor(f);
  for(const {row,enable,depth,options,hint} of copies){
   row.hidden=!show;
   enable.disabled=!show||busy;
   depth.disabled=enable.disabled||!enable.checked;
   options.hidden=!enable.checked;
   if(!show||!enable.checked)continue;
   const h=Math.abs(f.depth),t=depth.valueAsNumber,span=f.symmetric?2*h:h;
   const valid=t>=.1&&t<span;
   const value=x=>Number(x.toFixed(6));
   hint.textContent=f.symmetric
    ?'スケッチ面の両側に半分ずつ埋めます。'+(valid?' 片側の内深さ '+value(h-t/2)+' mm':'')
    :'スケッチ面から埋めます。'+(valid?' 内深さ '+value(h-t)+' mm':'');
  }
  return show&&copies[0].enable.checked;
 }
 return {mount,load,apply,sync};
}
