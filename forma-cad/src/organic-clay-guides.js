import {Vector3} from 'three';
import {followed} from './organic-follow.js';
import {spanLength} from './organic-clay-span.js';

const num=n=>Number(n.toFixed(3));
const pos=(p,v)=>{
 const q=v.clone().project(p.camera);
 return [(q.x+1)*p.width/2,(1-q.y)*p.height/2];
};
export const guideFields='<div class="oc-field" data-curve-tools hidden><label>線<select data-curve-index></select></label>'+
 '<small>丸い点をドラッグして元の線を直します。矢印キーで0.1 mmずつ動かせます。</small></div>'+
 '<div class="oc-field" data-fold-tools hidden><label>形<select data-fold-kind><option value="wrinkle">しわ（両側がふくらむ）</option><option value="crease">折り目（鋭い谷）</option><option value="ridge">盛り上げ（山）</option></select></label></div>'+
 '<div class="oc-field" data-span-tools hidden><strong data-span-read>始点を選択</strong>'+
 '<label>目標<input type="number" min=".05" max="10000" step="any" data-span-mm>mm</label>'+
 '<label>固定<select data-span-origin><option value="-1">始点 A</option><option value="1">終点 B</option><option value="0">中央</option></select></label>'+
 '<div class="od-angles"><button type="button" data-span-set>長さを変更</button><button type="button" data-span-clear>選び直す</button></div></div>';
export const influenceFields='<div class="oc-field oc-depth"><label class="oc-check"><input type="checkbox" data-depth-on>奥行きを制限</label>'+
 '<label data-depth-row hidden>深さ<input type="number" min=".05" max="10000" step="any" data-depth-mm>mm</label>'+
 '<small data-depth-hint hidden>触れた表面を基準に、見ている方向の前後を制限します。</small></div>'+
 '<label class="oc-check"><input type="checkbox" data-heat checked>変形量を色で確認</label>'+
 '<div class="oc-legend" data-legend><span>変化なし</span><span class="oc-spectrum"></span><span>大</span><output data-peak></output></div>';

function makeLine(p,kind){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),line=document.createElementNS(svg.namespaceURI,'polyline');
 svg.classList.add('oc-guide');svg.dataset.guide=kind;svg.append(line);
 const root=document.createElement('div');root.className='oc-knots';root.append(svg);p.box.append(root);
 return {root,line,p};
}
function place(el,[x,y]){
 el.style.left=x+'px';el.style.top=y+'px';
}
export function spanGuide(el,view,preview,commit,clear){
 const tools=el('[data-span-tools]'),mm=el('[data-span-mm]'),origin=el('[data-span-origin]'),apply=el('[data-span-set]');
 let picks=[],stroke,markers=[];
 function draw(){
  if(!picks.length)return;
  for(const {line,p,root} of markers){
   const path=picks.map(pick=>pos(p,pick.point));
   line.setAttribute('points',path.map(q=>q.join(',')).join(' '));
   path.forEach((pt,i)=>place(root.children[i+1],pt));
  }
 }
 function update(){
  if(!stroke)return;
  const length=spanLength(stroke.path),target=mm.valueAsNumber,k=target/length;
  stroke.clay.target=target;stroke.clay.anchor=+origin.value;
  apply.disabled=!mm.validity.valid||!Number.isFinite(k)||k<.25-1e-6||k>3+1e-6||Math.abs(target-length)<.00051;
  if(!preview(apply.disabled?null:stroke,length,k))apply.disabled=true;
 }
 function reset(){
  picks=[];stroke=null;tools.hidden=true;
  for(const {root} of markers)root.remove();
  markers=[];mm.value='';mm.disabled=origin.disabled=apply.disabled=true;
 }
 mm.oninput=origin.onchange=update;
 mm.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'){e.preventDefault();apply.click();}};
 el('[data-span-clear]').onclick=clear;apply.onclick=()=>{if(!apply.disabled)commit();};
 return {draw,update,clear:reset,get active(){return picks.length>0;},get pair(){return !!stroke;},
  pick(p,hit){
   if(picks.length===2)clear();
   if(!picks.length){
    reset();tools.hidden=false;
    markers=view.panes.map(q=>makeLine(q,'span'));
    el('[data-span-read]').textContent='A を選択済み ・ 次は B';
   }else if(hit.point.distanceTo(picks[0].point)<.05)throw Error('もう少し離れた点を選んでください。');
   picks.push(hit);
   for(const {root} of markers){
    const label=document.createElement('b');label.textContent=picks.length===1?'A':'B';root.append(label);
   }
   draw();
   if(picks.length===1)return;
   const path=picks.map(h=>[...h.point.toArray(),...h.normal.toArray()]),length=spanLength(path);
   stroke={name:'輪郭 ・ 2点間の長さ',brush:'smooth',clay:{action:'span',keep:false,target:length,anchor:-1},
    path,radius:1,strength:1,mirror:false,reproject:true};
   const axis=new Vector3().setFromMatrixColumn(p.camera.matrixWorld,2).normalize().toArray();
   el('[data-span-read]').textContent='A → B　'+num(length)+' mm';
   mm.disabled=origin.disabled=false;mm.value=num(length);return axis;
  }
 };
}

// Change offsets only: no cumulative strokes, no screen coordinates in
// the file. A cubic blend has zero slope at adjoining control points.
export function shiftKnot(stroke,keys,k,mm){
 const i=keys[k],lo=keys[k-1]??i,hi=keys[k+1]??i;
 const offsets=stroke.offsets.map((d,j)=>{
  if(j<lo||j>hi)return d;
  const t=j===i?1:j<i?(j-lo)/(i-lo):(hi-j)/(hi-i);
  return Math.max(-.55,Math.min(.55,d+t*t*(3-2*t)*mm/(stroke.radius*stroke.strength)));
 });
 return {...stroke,offsets};
}
export function curveGuide(el,view,shape,changed,notice){
 const field=el('[data-curve-tools]'),select=el('[data-curve-index]');
 let rows=[],index=-1,markers=[],keys=[],base,current,shown,gesture;
 function remove(){
  for(const {root} of markers)root.remove();
  markers=[];index=-1;gesture=null;
 }
 function draw(){
  if(index<0)return;
  const points=shown.path.map((a,i)=>new Vector3(...a).addScaledVector(new Vector3(...a.slice(3)),current.offsets[i]*current.radius*current.strength));
  for(const {root,line,p} of markers){
   if(p.box.hidden)continue;
   const pts=points.map(q=>pos(p,q));
   line.setAttribute('points',pts.map(pt=>pt.join(',')).join(' '));
   let prev;
   keys.forEach((i,k)=>{
    const button=root.children[k+1],a=pts[i];
    place(button,a);
    const n=new Vector3(...shown.path[i].slice(3));
    const facing=Math.abs(n.dot(p.direction));
    button.hidden=facing>.95||!!prev&&Math.hypot(a[0]-prev[0],a[1]-prev[1])<14;
    if(!button.hidden)prev=a;
   });
  }
 }
 function submit(){
  if(!current.offsets.some((v,i)=>Math.abs(v-base.offsets[i])>1e-7)){current=base;draw();return;}
  return changed(index,current);
 }
 function handle(p,k){
  const b=document.createElement('button');b.dataset.curveKnot=k;b.type='button';
  b.title='制御点 '+(k+1)+' ・ ドラッグか矢印キーで調整';b.setAttribute('aria-label',b.title);
  b.onpointerdown=e=>{
   if(gesture||!e.isPrimary||e.button!==0)return;
   e.stopPropagation();e.preventDefault();
   const n=new Vector3(...shown.path[keys[k]].slice(3));
   const x=n.dot(new Vector3().setFromMatrixColumn(p.camera.matrixWorld,0));
   const y=-n.dot(new Vector3().setFromMatrixColumn(p.camera.matrixWorld,1));
   gesture={x,y,sx:e.clientX,sy:e.clientY,id:e.pointerId};b.setPointerCapture(e.pointerId);
  };
  b.onpointermove=e=>{
   if(!gesture||gesture.id!==e.pointerId)return;
   const {x,y,sx,sy}=gesture,d=((e.clientX-sx)*x+(e.clientY-sy)*y)*p.mm/(x*x+y*y||1);
   current=shiftKnot(base,keys,k,d*(e.shiftKey?.2:1));draw();
   const amount=(current.offsets[keys[k]]-base.offsets[keys[k]])*base.radius*base.strength;
   notice('制御点 '+(k+1)+'　'+num(amount)+' mm ・ 離すと形を確認');
  };
  b.onpointerup=e=>{if(gesture?.id===e.pointerId){b.onpointermove(e);gesture=null;submit();}};
  b.onpointercancel=b.onlostpointercapture=()=>{if(gesture){gesture=null;current=base;draw();}};
  b.onkeydown=async e=>{
   const sign={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];
   if(!sign||gesture||e.isComposing||e.repeat)return;
   e.preventDefault();e.stopPropagation();
   const pane=p.box,selected=index;
   current=shiftKnot(base,keys,k,sign*(e.shiftKey?.01:.1));
   await submit();
   if(index===selected&&pane.isConnected)pane.querySelector('[data-curve-knot="'+k+'"]:not([hidden])')?.focus({preventScroll:true});
  };
  return b;
 }
 function selectRow(i){
  remove();index=i;select.value=String(i);
  if(i<0)return;
  current=base=rows[i];shown=followed(shape,base);
  const last=base.path.length-1,n=Math.min(last,Math.max(2,Math.min(6,Math.ceil(last/3))));
  keys=Array.from({length:n+1},(_,j)=>Math.round(last*j/n));
  markers=view.panes.map(p=>{
   const g=makeLine(p,'curve');keys.forEach((_,k)=>g.root.append(handle(p,k)));return g;
  });
  draw();
 }
 select.onchange=()=>selectRow(+select.value);
 return {show(surface,selected){
  rows=surface;
  const choices=rows.map((s,i)=>s.brush==='trace'&&!s.hidden&&s.path.length>=2?new Option((i+1)+' ・ '+(s.name||'輪郭線'),String(i)):null).filter(Boolean);
  field.hidden=!choices.length;
  select.replaceChildren(new Option('新しく描く','-1'),...choices);
  selectRow(choices.some(o=>+o.value===selected)?selected:choices.length?+choices.at(-1).value:-1);
 },clear(){remove();field.hidden=true;},draw,
 cancel(){if(!gesture)return false;gesture=null;current=base;draw();return true;}};
}
