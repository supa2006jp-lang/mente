import {activeMold,quickNames,forming,icon} from './organic-clay-palette.js';

const hints={...quickNames,clayPuff:'輪郭',clayTube:'線で足す'};
const slider=(key,label,value,max,unit='mm',min=1,step=1)=>
 '<label class="og-local-value"><span>'+label+'</span><input type="range" aria-label="'+label+'" data-local="'+key+'" min="'+min+'" max="'+Math.max(max,value)+'" value="'+value+'" step="'+step+'"><output>'+value+unit+'</output></label>';

// Keep the same tool state as the side inspector. A right drag still pans;
// a stationary right click or Shift+F10 opens this keyboard-friendly palette.
export function clayMenu(d,view,t,ui){
 const host=view.canvas.parentElement,box=document.createElement('div'),abort=new AbortController();
 box.className='og-brush-menu';box.setAttribute('role','group');box.setAttribute('aria-label','手元のブラシ設定');box.hidden=true;
 host.append(box);
 const on=(target,key,cb,capture=false)=>target.addEventListener(key,cb,{capture,signal:abort.signal});
 let point,anchor,previous;
 function render(){
  const active=hints[t.brush]?t.brush:'',builder=forming(active),shape=activeMold(t);
  const size=active==='clayPuff'?['puffDepth','厚み']:active==='clayTube'?['rootWidth','根元']:
   ['formSize',shape==='box'?'一辺':'直径'];
  box.innerHTML='<div class="og-local-title"><b>ブラシ'+(active?'　'+hints[active]:'を選ぶ')+'</b><button type="button" data-local-close aria-label="ブラシ設定を閉じる">×</button></div>'+
   '<div class="og-local-tools">'+Object.entries(quickNames).map(([k,label])=>
    '<button type="button" data-local-brush="'+k+'" aria-pressed="'+(k===active)+'">'+icon(k)+label+'</button>').join('')+'</div>'+
   (builder?slider(...size,t[size[0]],60,'mm',active==='clayPuff'?1:.5,.5)+slider('softJoin','丸み',t.softJoin,20,'mm',0,.5):
    slider('radius','半径',t.radius,Math.max(40,Math.ceil(t.radius)),'mm',.5,.5)+slider('power','強さ',t.power,100,'%',1))+
   '<label class="og-local-mirror"><input type="checkbox" data-local="brushMirror" '+(t.brushMirror?'checked':'')+'>左右同時に加工</label>';
  const x=anchor[0]+10,y=anchor[1]+8;
  box.style.left=Math.max(4,Math.min(x,host.clientWidth-box.offsetWidth-4))+'px';
  box.style.top=Math.max(4,Math.min(y,host.clientHeight-box.offsetHeight-4))+'px';
 }
 function close(focus=false){
  if(box.hidden)return false;
  box.hidden=true;box.replaceChildren();
  if(focus&&previous?.isConnected)previous.focus({preventScroll:true});
  previous=null;return true;
 }
 function open(x,y){
  if(!ui.allowed())return;
  ui.hide();
  if(box.hidden)previous=document.activeElement;
  anchor=[x,y];box.hidden=false;render();
  (box.querySelector('[aria-pressed=true]')||box.querySelector('[data-local-brush]')).focus({preventScroll:true});
 }
 on(d,'pointerdown',e=>{
  if(!box.hidden&&!box.contains(e.target)){
   close();
   if(e.button===0&&e.target===view.canvas){e.preventDefault();e.stopImmediatePropagation();}
  }
  if(e.button===2)point=[e.clientX,e.clientY];
 },true);
 on(view.canvas,'contextmenu',e=>{
  if(!ui.allowed())return;
  e.preventDefault();e.stopImmediatePropagation();
  if(point&&Math.hypot(point[0]-e.clientX,point[1]-e.clientY)>5)return;
  const b=host.getBoundingClientRect();open(e.clientX-b.left,e.clientY-b.top);
 },true);
 on(host,'wheel',e=>{if(!box.contains(e.target))close();},true);
 on(window,'resize',()=>close());
 on(box,'click',e=>{
  e.stopPropagation();
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.hasAttribute('data-local-close'))return close(true);
  const brush=btn.dataset.localBrush;if(!brush)return;
  if(t.brush!==brush)ui.start(brush);
  render();box.querySelector('[data-local-brush="'+brush+'"]')?.focus({preventScroll:true});
 });
 on(box,'input',e=>{
  e.stopPropagation();
  const k=e.target.dataset.local;
  if(k==='brushMirror')t[k]=e.target.checked;
  else{
   t[k]=e.target.valueAsNumber;
   e.target.nextElementSibling.textContent=t[k]+(k==='power'?'%':'mm');
  }
  ui.refresh();
 });
 on(box,'change',e=>e.stopPropagation());
 on(box,'contextmenu',e=>e.preventDefault());
 function key(e,k){
  if(k==='f10'&&e.shiftKey&&ui.allowed()){
   open(host.clientWidth/2,host.clientHeight/2);e.preventDefault();e.stopImmediatePropagation();return true;
  }
  if(box.hidden)return false;
  if(k==='escape'){close(true);e.preventDefault();e.stopImmediatePropagation();}
  return true;
 }
 on(box,'focusout',e=>{if(e.relatedTarget&&!box.contains(e.relatedTarget))close();});
 return {key,close,dispose(){abort.abort();box.remove();}};
}

export function moldEdit(t,input,ui){
 const k=input.dataset.mold;
 if(!k)return false;
 if(input.type==='checkbox')t[k]=input.checked;
 else if(k==='formInk'){
  t[k]=input.value;t.useInk=true;
  input.closest('.og-ink-choice').querySelector('input[type=checkbox]').checked=true;
 }
 else if(k==='moldAxis')t[k]=input.value;
 else if(!input.validity.valid||!Number.isFinite(input.valueAsNumber)){
  ui.note('「'+(input.getAttribute('aria-label')||'寸法')+'」は '+input.min+'〜'+input.max+' で指定してください。',true);return true;
 }else{
  t[k]=input.valueAsNumber;
  if(k==='moldShift'||k==='steady')input.closest('label').querySelector('output').textContent=t[k]+'%';
  ui.note('設定を変更しました。立体の上で位置を確認してください。');
 }
 ui.hide();
 if(k==='pierce'||k==='warnThin')ui.refresh();
 if(k==='warnThin'||k==='warnMm')ui.thickness();
 return true;
}
export function moldChoice(t,k,ui){
 const brush=k==='line'?'clayTube':k==='pillow'?'clayPuff':t.brush==='clayRemove'?'clayRemove':'clayAdd';
 if(!['line','pillow'].includes(k))t[brush==='clayRemove'?'negative':'positive']=k;
 if(t.brush!==brush)ui.start(brush);
 else{ui.hide();ui.refresh();}
}
