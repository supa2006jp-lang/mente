export function createSurfacePaintTools(host,change){
 const tools=document.createElement('div');tools.className='four-color-surface-tools';
 tools.innerHTML='<button type="button" id="four-color-brush">部分ブラシ</button><button type="button" id="four-color-eraser">消しゴム</button>'+
  '<label>印刷時の直径 <input type="number" id="four-color-diameter" min="0.1" max="100" step="0.1"> mm</label>'+
  '<label><input type="checkbox" id="four-color-mirror"> 左右対称に塗る</label>'+
  '<label>対称面 <select id="four-color-mirror-axis"><option value="-1">自動（左右の部品から）</option><option value="0">X軸に垂直（YZ面）</option><option value="1">Y軸に垂直（XZ面）</option><option value="2">Z軸に垂直（XY面）</option></select></label>'+
  '<label>モデル座標 <input type="number" id="four-color-mirror-plane" step="any" placeholder="中央"> mm</label>';
 host.append(tools);
 const [brush,erase]=tools.querySelectorAll('button'),[size,mirror,plane]=tools.querySelectorAll('input'),axis=tools.querySelector('select');
 brush.onclick=()=>change('tool','brush');erase.onclick=()=>change('tool','erase');
 size.onchange=()=>{if(size.value&&size.validity.valid)change('diameter',size.valueAsNumber);else size.reportValidity();};
 mirror.onchange=()=>change('mirror',mirror.checked);axis.onchange=()=>change('axis',Number(axis.value));
 plane.onchange=()=>{if(plane.validity.valid)change('plane',plane.value===''?null:plane.valueAsNumber);};
 return state=>{
  brush.setAttribute('aria-pressed',String(state.tool==='brush'));erase.setAttribute('aria-pressed',String(state.tool==='erase'));
  size.parentElement.hidden=!state.tool;size.value=state.diameter;mirror.checked=state.mirror;
  axis.value=state.axis;plane.value=state.plane??'';axis.parentElement.hidden=plane.parentElement.hidden=!state.mirror;
  for(const el of [brush,erase,size,mirror,axis,plane])el.disabled=state.disabled;
 };
}
