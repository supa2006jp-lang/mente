import {patternModes,patternDefaults,patternPlan} from './solid-hole-pattern.js';
import {mm} from './hole-layout.js';

export const fields={
 mirrorU:['cu'],mirrorV:['cv'],corners:['cu','cv'],line:['count','pitch','angle'],
 matrix:['cols','du','rows','dv'],circle:['units','cu','cv']
};
export const names={cu:'中心 U',cv:'中心 V',cols:'列数',rows:'行数',du:'列の間隔',dv:'行の間隔',
 count:'個数',units:'個数',pitch:'間隔',angle:'角度'};

export function createPatternControls({host,banner,grid,history,meshes,preview,apply,onChange}){
 const doc=host.ownerDocument;
 const bar=doc.createElement('div');bar.className='solid-pattern-bar';bar.hidden=true;
 bar.innerHTML='<label>配置 <select aria-label="穴の配置方法"></select></label><label title="元の穴の中心から指定間隔で吸着します"><input type="checkbox"> 元穴基準</label>';
 const select=bar.querySelector('select'),relative=bar.querySelector('input');
 relative.dataset.gridOrigin='';select.dataset.layout='';
 for(const [value,label] of patternModes)select.add(new doc.defaultView.Option(label,value));
 banner.append(bar);
 const panel=doc.createElement('section');panel.className='solid-pattern-panel';panel.hidden=true;
 panel.setAttribute('aria-label','穴の配置設定');
 panel.innerHTML='<div class="layout-title"><strong></strong><button type="button" data-layout-back>自由配置へ</button></div>'+
  '<p></p><div class="solid-pattern-fields"></div><button type="button" data-layout-reset>面の中央に戻す</button>'+
  '<div role="status"></div><button type="button" data-layout-apply></button>';
 host.append(panel);
 const box=panel.querySelector('.solid-pattern-fields'),hint=panel.querySelector('p'),message=panel.querySelector('[role=status]');
 const reset=panel.querySelector('[data-layout-reset]'),confirm=panel.querySelector('[data-layout-apply]');
 let settings=null,source=null,busy=false,plans=null,params=null;
 const multiple=()=>!!settings&&!panel.hidden;
 function disable(value){
  busy=value;
  for(const el of [...bar.querySelectorAll('input,select'),...panel.querySelectorAll('input,button')])el.disabled=value;
  confirm.disabled=value||!plans?.length;
 }
 function refresh(){
  if(!multiple())return;
  plans=null;confirm.disabled=true;confirm.textContent='配置を確定';
  preview.clear();
  message.removeAttribute('data-error');
  try{
   for(const input of box.querySelectorAll('input')){
    if(!input.checkValidity())throw Error(input.getAttribute('aria-label')+'を範囲内で入力してください。');
    params[input.dataset.param]=input.valueAsNumber;
   }
   const mode=select.value;
   const r=patternPlan(source,settings.options,mode,params,meshes,history().length);
   preview.pattern(source,r.entries,mode,params);
   if(r.error)throw Error(r.error);
   plans=r.plans;
   const extra=mode==='circle'?'　半径 '+mm(Math.hypot(source.uv[0]-params.cu,source.uv[1]-params.cv))+' mm ・ '+mm(360/params.units)+'° 刻み':'';
   message.textContent='元穴を含め '+(plans.length+1)+' 個'+extra;
   confirm.textContent=plans.length+' 個を追加';confirm.disabled=busy;
  }catch(e){
   message.dataset.error='';message.textContent=e.message;
  }
 }
 function build(){
  const mode=select.value;
  plans=null;preview.clear();grid.unpoint();box.replaceChildren();
  panel.hidden=mode==='single'||!source?.face;
  bar.querySelectorAll('label')[1].hidden=!panel.hidden;
  if(panel.hidden){select.value='single';onChange();return;}
  grid.showSource();
  params=patternDefaults(source,grid.getStep());
  panel.querySelector('strong').textContent=select.selectedOptions[0].text+'に配置';
  reset.hidden=!fields[mode].some(k=>k==='cu'||k==='cv');
  const [x,y]=source.uv.map(mm);
  const help={line:'元穴を含む個数です。0° は ＋U、90° は ＋V。',matrix:'元穴を含む行数と列数です。負の間隔で反転できます。',circle:'中心から元穴までを半径にして一周します。個数には元穴を含みます。',
   mirrorU:'面の中央を通る縦軸で左右に反転します。',mirrorV:'面の中央を通る横軸で上下に反転します。',corners:'元穴を縦横に反転して残りの3か所を作ります。'};
  hint.textContent=help[mode]+'　元穴 U '+x+' / V '+y+' mm';
  for(const key of fields[mode]){
   const label=doc.createElement('label'),input=doc.createElement('input');
   const count=['count','units','cols','rows'].includes(key);
   input.type='number';input.required=true;input.value=params[key];input.dataset.param=key;
   input.step=count?'1':'any';
   input.min=count?['cols','rows'].includes(key)?1:2:key==='angle'?-360:key==='pitch'?.001:-1e6;
   input.max=count?150:key==='angle'?360:1e6;
   input.setAttribute('aria-label',names[key]);input.oninput=refresh;
   label.append(names[key],input,key==='rows'?'行':key==='cols'?'列':count?'個':key==='angle'?'°':'mm');box.append(label);
  }
  onChange();refresh();
 }
 reset.onclick=()=>{
  const defaults=patternDefaults(source,grid.getStep());
  for(const input of box.querySelectorAll('input'))if(['cu','cv'].includes(input.dataset.param))input.value=defaults[input.dataset.param];
  refresh();
 };
 panel.querySelector('[data-layout-back]').onclick=()=>{select.value='single';build();};
 select.onchange=build;
 relative.onchange=()=>{grid.setRelative(relative.checked);onChange();};
 confirm.onclick=()=>{
  if(!busy&&plans?.length)apply(plans,{sourceId:source.hole.id,mode:select.value,
   params:Object.fromEntries(fields[select.value].map(k=>[k,params[k]]))});
 };
 panel.onkeydown=e=>{
  if(e.key==='Enter'&&e.target.type==='number'&&!e.isComposing){e.preventDefault();e.stopPropagation();confirm.click();}
 };
 function close(){
  bar.hidden=panel.hidden=true;settings=source=params=plans=null;select.value='single';
  box.replaceChildren();disable(false);
 }
 function connect(s){
  close();settings=s;source=grid.source;
  bar.hidden=!source?.face;relative.checked=grid.relative;relative.parentElement.hidden=false;
 }
 return {connect,close,disable,refresh,multiple};
}
