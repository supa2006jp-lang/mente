import {splitSpan,splitLengths,fromSplitEnd,nudgePosition} from './split-position.js';

const styles=`
#split-distance{box-sizing:border-box;width:220px;padding:9px 10px;box-shadow:0 3px 12px #143c5621}
#split-distance .split-head,#split-distance .split-inline,#split-distance .split-ends{display:flex;align-items:center;gap:5px}
#split-distance .split-head{justify-content:space-between;margin-bottom:6px}
#split-distance .split-head label{margin:0;font-size:12px}
#split-distance button{padding:0 7px;min-height:25px;border:1px solid #abc6d6;background:#eff7fb;color:#205572;font-size:12px;border-radius:5px;white-space:nowrap}
#split-distance .split-inline button{min-width:30px;height:30px;padding:0;font-size:18px;line-height:1}
#split-distance button:hover:not(:disabled){background:#d5edf8;border-color:#317aa0}
#split-distance button:active:not(:disabled){background:#b8e3f6}
#split-distance :is(input,button):focus-visible,#split-offset-handle:focus-visible{outline:2px solid #0b829e;outline-offset:1px}
#split-distance .split-inline input{flex:1;min-width:0;font-weight:600;font-size:14px;height:30px}
#split-distance input{font-variant-numeric:tabular-nums;appearance:textfield;box-sizing:border-box}
#split-distance input::-webkit-inner-spin-button,#split-distance input::-webkit-outer-spin-button{appearance:none;margin:0}
#split-distance .split-ends{gap:8px;margin-top:7px}
#split-distance .split-ends label{flex:1;min-width:0;font-size:11px;line-height:1.4;margin:0;color:#175875}
#split-distance .split-ends label:last-child{color:#76470f}
#split-distance .split-ends input{width:100%;padding:3px 6px;font-size:13px;height:26px;margin:2px 0 0}
#split-distance .split-ends label:last-child input{border-color:#c3a275}
#split-distance .split-bar{display:block;height:4px;border-radius:3px;margin:5px 0 0;background:linear-gradient(to right,#288aad var(--cut),#dea044 var(--cut))}
#split-distance small{display:block;font-size:11px;line-height:1.4;margin-top:6px;color:#43677c}
#split-distance .split-keys{color:#43677c;font-size:11px;line-height:1.4;margin-top:2px}
#split-distance .split-keys b{color:#21536a}
#split-distance [hidden]{display:none!important}
#split-distance[data-outside] small{color:#914410;font-weight:600}
#split-distance[data-outside] .split-head button{background:#fff0dc;border-color:#cb8332;color:#814000}
#split-distance[data-outside] .split-bar{background:#e4aa7e}
#split-distance .split-ends input:invalid{border-color:#b35722}
#split-offset-handle[data-outside]{background:#a85310}
.tree-panel>#split-distance{position:sticky;top:4px;margin:5px auto 8px;width:calc(100% - 10px);max-width:none;flex:none;padding:8px}
.tree-panel>#split-distance .split-head label{line-height:1.35}
.tree-panel>#split-distance .split-ends label{font-size:11px}
.tree-panel>#split-distance .split-inline button{min-width:26px}
.tree-panel>#split-distance input{padding-inline:4px}
@media(min-width:801px) and (max-width:1152px){
 #tools-dialog[open][data-split-controls]{width:364px;padding:12px}
 #tools-dialog[open][data-split-controls] #tools-form{max-height:calc(100dvh - 46px);padding:0 3px;overflow:auto;scroll-padding:4px 0 54px;scrollbar-width:thin}
 #tools-dialog[open][data-split-controls] #cad-fields{overflow:visible;max-height:none}
 #tools-dialog[open][data-split-controls] #tools-form>.editor-actions{bottom:0;padding:8px 0 0;background:#142232}
 #canvas-host[data-split-preview]~.viewport-title,
 #canvas-host[data-split-preview]~#reference-plane-control,
 #canvas-host[data-split-preview]~#measurement,
 #canvas-host[data-split-preview]~#snap-controls :is(#grid-scale,label:has(input:disabled)){display:none!important}
 #canvas-host[data-split-preview]~#snap-controls{top:6px;left:6px;right:auto;max-width:calc(100% - 124px);padding:4px 6px}
 #canvas-host[data-split-preview]~#enclosure-hinge-status{top:76px!important;max-width:calc(100% - 150px)!important}
}
@media(max-width:1000px){#canvas-host[data-split-preview]~.navigation[data-collapsed]{left:6px;transform:none}}
`;

function sideLabels(state){
 if(state.enclose)return ['本体','蓋'];
 if(state.plane==='XY')return ['下側','上側'];
 if(state.plane==='XZ')return ['−Y側','＋Y側'];
 if(state.plane==='YZ')return ['−X側','＋X側'];
 return ['マイナス側','プラス側'];
}

// The panel stays within the canvas, including when the command window
// is floating over its right or left edge. Don't move a field under the pointer
// during repeated +/- clicks or while typing a dimension.
export function positionSplitPanel({x,y,width,height,host,avoid,plane}){
 const bound=(p,extent,size)=>Math.max(6,Math.min(p,extent-size-6));
 const obstacles=plane?[...avoid,plane]:avoid;
 const positions=[[x+32,y+12],[x-width-32,y+12],[x+32,y-height-12],[x-width-32,y-height-12],
  [x-width/2,y-height-32],[x-width/2,y+32],[6,y-height/2],[host.width-width-6,y-height/2],
  [6,y-height-22],[6,y+22],[6,6],[6,host.height-height-6]];
 // Keep the side of the model clear of the title, status box and bottom toolbar.
 // Include an alternative right below/above each even when the model is zoomed in.
 for(const r of avoid){
  if(r.left<width+6)positions.unshift([6,r.bottom+6],[6,r.top-height-6]);
 }
 if(plane)positions.unshift([plane.right+8,y-height/2],[plane.left-width-8,y-height/2]);
 let best=null;
 for(const [px,py] of positions){
  const left=bound(px,host.width,width),top=bound(py,host.height,height);
  let cost=0;
  for(const r of obstacles){
   const dx=Math.min(left+width,r.right)-Math.max(left,r.left);
   const dy=Math.min(top+height,r.bottom)-Math.max(top,r.top);
   if(dx>0&&dy>0)cost+=dx*dy*r.weight;
  }
  if(x>=left-24&&x<=left+width+24&&y>=top-24&&y<=top+height+24)cost+=width*height*2;
  if(!best||cost<best.cost)best={left,top,cost};
  if(!cost)break;
 }
 return best;
}

export function installSplitControls({host,panel,handle,dialog,getStep,write}){
 const style=document.createElement('style');style.textContent=styles;document.head.append(style);
 const label=panel.querySelector('label'),line=panel.querySelector('.split-inline'),hint=panel.querySelector('small');
 const offset=line.querySelector('input');
 const head=document.createElement('div');head.className='split-head';label.before(head);head.append(label);
 const button=(caption,description)=>{
  const b=document.createElement('button');b.type='button';b.textContent=caption;b.title=description;b.setAttribute('aria-label',description);return b;
 };
 const center=button('中央へ','分割面を対象の中央へ移動');
 const minus=button('−','分割位置をマイナス方向に移動'),plus=button('＋','分割位置をプラス方向に移動');
 center.id='split-to-center';head.append(center);line.prepend(minus);line.append(plus);
 const ends=document.createElement('div');ends.className='split-ends';
 const bar=document.createElement('div');bar.className='split-bar';bar.setAttribute('aria-hidden','true');
 hint.before(ends,bar);
 const keys=document.createElement('div');keys.className='split-keys';
 keys.innerHTML='<b>Shift</b> 微調整　<b>Alt</b> 吸着解除';hint.after(keys);
 hint.setAttribute('role','status');
 const fields=['lower','upper'].map(side=>{
  const container=document.createElement('label'),caption=document.createTextNode(''),input=document.createElement('input');
  input.id='split-'+side+'-length';input.type='number';input.step='any';input.min='0';input.inputMode='decimal';
  container.append(caption,input);ends.append(container);
  input.addEventListener('input',()=>{
   const position=fromSplitEnd(span,side,input.valueAsNumber);
   if(position!==null)write(position);
  });
  input.addEventListener('blur',()=>{input.value=values?.inside?values[side]:'';});
  input.addEventListener('keydown',e=>{
   if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();input.blur();}
  });
  return {caption,input,side};
 });
 let span=null,values=null,source=null,lastInfo='',lastLayout='';
 const nudge=(sign,fine)=>{
  if(!source)return;
  const value=source.valueAsNumber;
  if(Number.isFinite(value))write(nudgePosition(value,sign,getStep(),fine));
  else if(span)write(span.center);
 };
 center.onclick=()=>{if(span)write(span.center);};
 minus.onclick=e=>nudge(-1,e.shiftKey);plus.onclick=e=>nudge(1,e.shiftKey);
 const onKey=e=>{
  if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||panel.hidden)return;
  if(e.key==='Enter'&&e.target===offset){e.preventDefault();e.stopPropagation();offset.blur();return;}
  if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;
  e.preventDefault();e.stopPropagation();nudge(e.key==='ArrowUp'?1:-1,e.shiftKey);
 };
 handle.addEventListener('keydown',onKey);offset.addEventListener('keydown',onKey);
 handle.setAttribute('aria-keyshortcuts','ArrowUp ArrowDown');
 const navigation=document.getElementById('fit')?.closest('.navigation'),snaps=document.getElementById('snap-controls');
 const tree=document.querySelector('.tree-panel'),viewport=panel.parentElement;
 const toggle=document.getElementById('viewport-navigation-toggle');
 let folded=false,checkedNav=false,treeScroll=0;
 function dock(active){
  if(!tree||active===(panel.parentElement===tree))return;
  const parent=active?tree:viewport;
  const before=active?tree.querySelector('.panel-title')?.nextSibling:handle.nextSibling;
  if(active)treeScroll=tree.scrollTop;
  if(parent.moveBefore)parent.moveBefore(panel,before||null);
  else parent.insertBefore(panel,before||null);
  panel.style.left=panel.style.top='';
  if(active)tree.scrollTop=0;
  else if(tree.scrollTop===0)tree.scrollTop=treeScroll;
  lastLayout='';
 }
 function layout(x,y,dragging,outline,hinged){
  const rect=host.getBoundingClientRect(),menu=dialog.getBoundingClientRect();
  const overlap=Math.max(0,Math.min(rect.right,menu.right)-Math.max(rect.left,menu.left));
  const narrow=rect.width-overlap<720||rect.height<430;
  const sidebar=narrow&&tree?.getBoundingClientRect();
  dock(!!sidebar&&sidebar.width>=162&&sidebar.right<=rect.left+1&&sidebar.right<=menu.left+1);
  // Collapse only for the duration of the split. Respect manual changes.
  if(!checkedNav&&toggle&&navigation&&navigation.offsetHeight>rect.height*.25){
   checkedNav=true;
   if(!navigation.hasAttribute('data-collapsed')){toggle.click();folded=true;}
  }
  if(panel.parentElement===tree)return;
  const width=panel.offsetWidth,height=panel.offsetHeight;
  const status=document.getElementById('enclosure-hinge-status');
  const statusHeight=Math.max(hinged?76:0,status?.offsetHeight||0);
  const stable=[rect.x,rect.y,rect.width,rect.height,menu.x,menu.y,menu.width,menu.height,width,height,statusHeight].join(',');
  if(!dragging&&lastLayout===stable&&(panel.contains(document.activeElement)||panel.matches(':hover')))return;
  lastLayout=stable;
  const avoid=[];
  for(const el of [dialog,navigation,snaps,viewport.querySelector('.viewport-title')]){
   if(!el)continue;
   const r=el===dialog?menu:el.getBoundingClientRect();
   if(r.width&&r.height)avoid.push({left:r.left-rect.left-3,right:r.right-rect.left+3,top:r.top-rect.top-3,bottom:r.bottom-rect.top+3,weight:el===dialog?4:1});
  }
  // The hinge message appears asynchronously after the precise preview.
  // Reserve its space as soon as the hinge is enabled, before the user starts typing.
  if(statusHeight){
   const r=status?.getBoundingClientRect();
   const left=r?.width?r.left-rect.left:14,top=r?.height?r.top-rect.top:55;
   avoid.push({left:left-3,right:left+Math.max(330,r?.width||0)+3,top:top-3,bottom:top+statusHeight+3,weight:3});
  }
  const xs=outline.map(p=>p.x),ys=outline.map(p=>p.y);
  const plane={left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys),weight:.25};
  const pos=positionSplitPanel({x,y,width,height,host:rect,avoid,plane});
  panel.style.left=pos.left+'px';panel.style.top=pos.top+'px';
 }
 function update(state,x,y,drag,outline){
  if(source!==state.offsetInput){
   source=state.offsetInput;lastLayout='';
   dialog.toggleAttribute('data-split-controls',true);
  }
  const box=state.enclose&&document.getElementById('cad-boxMode')?.checked;
  const hinged=box&&document.getElementById('cad-hinge')?.checked;
  const seam=hinged?Number(document.getElementById('cad-seamGap')?.value)||0:0;
  const automatic=hinged&&document.getElementById('cad-autoExpandMotion')?.checked;
  const step=getStep(),fine=!!drag?.fine,free=!!drag?.free;
  const signature=[state.key,source.value,seam,box,automatic,step,!!drag,fine,free].join('|');
  if(signature!==lastInfo){
   lastInfo=signature;
   span=splitSpan(state.limits,state.baseOffset,state.rim,seam);
   values=splitLengths(span,source.valueAsNumber);
   const valid=!!values?.inside,empty=!Number.isFinite(source.valueAsNumber);
   const outside=!!values&&!valid;
   center.disabled=!span;ends.hidden=bar.hidden=!span;
   const titles=sideLabels(state);
   for(const [i,{caption,input,side}] of fields.entries()){
    const title=titles[i]+(state.enclose?'の目安':'')+' (mm)';
    if(caption.nodeValue!==title)caption.nodeValue=title;
    input.title=titles[i]+'の端から残す長さを入力'+(state.enclose?'。突起を除く外寸'+(seam?'。合わせ目を差し引いた値':'')+(automatic?'。自動拡大前の目安':''):'');
    input.placeholder='—';
    if(document.activeElement!==input)input.value=valid?values[side]:'';
   }
   const fraction=valid?values.lower/(values.lower+values.upper):.5;
   bar.style.setProperty('--cut',(fraction*100).toFixed(2)+'%');
   panel.toggleAttribute('data-outside',outside);handle.toggleAttribute('data-outside',outside);
   keys.hidden=!step||outside||empty;
   const unit=step&&!free?step/(fine?10:1)+' mm刻み':'吸着なし';
   const stepHint=(step||1)+' mmずつ移動。Shiftで'+(step||1)/10+' mmずつ移動';
   minus.title='−方向に'+stepHint;plus.title='＋方向に'+stepHint;
   hint.textContent=empty?'位置を入力するか「中央へ」を押します':outside?'範囲外です。「中央へ」で戻せます':drag?
     unit+' ・ Escで元の位置へ':'矢印か外枠をドラッグ（'+unit+'）';
   hint.title='Shiftで細かく、Altで一時的に吸着を解除。Escでドラッグを取り消します。';
   if(automatic&&valid)hint.textContent+=' ／ 自動拡大前';
  }
  if(offset.value!==source.value)offset.value=source.value;
  layout(x,y,!!drag,outline,hinged);
 }
 return {update,reset(){
  dock(false);dialog.removeAttribute('data-split-controls');
  if(folded&&navigation.hasAttribute('data-collapsed'))toggle.click();
  folded=checkedNav=false;lastInfo=lastLayout='';source=null;span=values=null;
 }};
}
