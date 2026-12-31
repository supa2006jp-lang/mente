import {brushNames,detailBrushes} from './organic-brush.js';
import {patterns} from './organic-relief.js';

const supported=new Set(['bend','restore','grab','inflate','deflate','smooth','scale',...detailBrushes,...patterns]);
// All preview calculations use the worker mesh from before the stroke.
// There is no topology change until the stroke is accepted.
export function brushDelta(mesh,positions){
 const {vertices,triangles}=mesh;
 if(vertices.length!==positions.length)throw Error('ブラシを使う前の形を確認できません。');
 const change=new Float32Array(vertices.length/3),selected=[];
 let max=0;
 for(let i=0;i<vertices.length;i+=3){
  const d=Math.hypot(positions[i]-vertices[i],positions[i+1]-vertices[i+1],positions[i+2]-vertices[i+2]);
  change[i/3]=d;max=Math.max(max,d);
 }
 const eps=Math.max(1e-5,max*.012);
 for(let i=0;i<triangles.length;i+=3){
  const a=triangles[i],b=triangles[i+1],c=triangles[i+2];
  if(Math.max(change[a],change[b],change[c])>eps)selected.push(a,b,c);
 }
 return {max,selected};
}
export function brushReview(d,view,ui){
 const tray=document.createElement('div');
 tray.className='og-stroke';tray.hidden=true;
 tray.innerHTML='<button type="button" data-stroke="toggle" aria-pressed="false" title="一筆ごとに変化を確認してから適用します">一筆ずつ確認</button>'+
 '<div role="group" aria-label="ブラシのプレビュー" hidden><output></output><div>'+
 '<button type="button" data-stroke="compare" aria-pressed="false">変更前を見る</button>'+
 '<button type="button" data-stroke="cancel">取り消す</button>'+
 '<button type="button" data-stroke="apply" class="og-primary">適用</button></div></div>';
 view.canvas.parentNode.append(tray);
 const toggle=tray.firstElementChild,box=tray.lastElementChild,compare=tray.querySelector('[data-stroke=compare]');
 let on=false,pending=null,blocked=[],prior;
 const open=()=>!!pending;
 function sync(mode,brush){
  if(!pending)tray.hidden=mode!=='shape'||!supported.has(brush);
 }
 function render(before){
  const {base,vertices,delta,stroke,preview}=pending;
  preview(base,stroke,before?base.vertices:vertices);
  view.strokeSurface(before?null:vertices,delta.selected);
  compare.textContent=before?'変更後を見る':'変更前を見る';
  compare.setAttribute('aria-pressed',String(before));
  box.firstElementChild.textContent=before?'変更前の形':delta.selected.length?
   brushNames[stroke.brush]+'　最大 約 '+Number(delta.max.toFixed(3))+' mm':'変化なし ・ 保護範囲や太さを確認';
 }
 function review(data){
  if(!on||!supported.has(data.stroke.brush))return false;
  const delta=brushDelta(data.base,data.vertices);
  pending={...data,delta};prior=document.activeElement;
  blocked=Array.from(d.querySelectorAll('.og-title,.og-tabs,.og-edit,.og-steps,.og-quick,.og-foot,.og-direct')).filter(x=>!x.inert);
  for(const el of blocked)el.inert=true;
  d.dataset.reviewStroke='true';
  render(false);toggle.hidden=true;box.hidden=false;tray.hidden=false;
  const apply=box.querySelector('[data-stroke=apply]');apply.disabled=!delta.selected.length;
  (apply.disabled?box.querySelector('[data-stroke=cancel]'):apply).focus({preventScroll:true});
  ui.note('オレンジが変わる範囲です。回転して確認できます。Enter で適用 ・ Esc で取り消し');
  return true;
 }
 function finish(apply){
  if(!pending||apply&&!pending.delta.selected.length)return;
  const {base,stroke,vertices,preview}=pending;
  pending=null;
  view.strokeSurface(null);
  delete d.dataset.reviewStroke;
  for(const el of blocked)el.inert=false;
  blocked=[];box.hidden=true;toggle.hidden=false;
  if(prior?.isConnected&&d.contains(prior))prior.focus({preventScroll:true});
  preview(base,stroke,apply?vertices:base.vertices);
  if(apply){if(!ui.commit(stroke))preview(base,stroke,base.vertices);}
  else ui.note('この一筆を取り消しました。');
 }
 tray.addEventListener('click',e=>{
  const op=e.target.closest('button')?.dataset.stroke;
  if(!op)return;
  e.stopPropagation();
  if(op==='toggle'){
   if(ui.unavailable())return;
   on=!on;toggle.setAttribute('aria-pressed',String(on));toggle.textContent='一筆ずつ確認'+(on?' ✓':'');
  }else if(pending){
   if(op==='compare')render(compare.getAttribute('aria-pressed')!=='true');
   else finish(op==='apply');
  }
 });
 function key(event,k){
  if(!pending)return false;
  if(k==='escape'||k==='enter'||((event.ctrlKey||event.metaKey)&&k==='z')){
   if(k==='enter'&&event.target.closest('button')&&!event.target.matches('[data-stroke=apply]'))return true;
   event.preventDefault();event.stopImmediatePropagation();finish(k==='enter');
  }
  return true;
 }
 return {open,sync,review,finish,key};
}
