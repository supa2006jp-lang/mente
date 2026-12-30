import {scanPhoto,photoViews} from './organic-photo-scan.js';
import {alignPhotos,anatomy,labels,photoStroke} from './organic-photo-register.js';

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const inks={ear:'#f5ad33',leg:'#8ef0ae',tail:'#ef8deb',nose:'#51ccfe',gap:'#ef5851'};
function reduce(points){
 if(points.length<3)return points;
 const size=Math.min(32,Math.ceil(points.length/2)+1);
 return Array.from({length:size},(_,i)=>points[Math.round(i*(points.length-1)/(size-1))]);
}
export function editPicture(host,bank,id,apply){
 const record=bank[id],{canvas:photo,image,limit,flip}=record,w=image.width,h=image.height;
 let edit=record.edit?structuredClone(record.edit):{matte:new Int8Array(w*h),anchors:{},parts:[]};
 const d=document.createElement('dialog');d.className='od-photo-editor';d.setAttribute('aria-label',photoViews[id]+'写真の編集');
 d.innerHTML='<header><strong>'+photoViews[id]+'の写真を整える</strong><button type="button" data-close>取り消す</button></header>'+
  '<section><div><canvas aria-label="写真の背景・目印・部位を編集"></canvas></div></section>'+
  '<div class="od-side-controls"><div class="od-edit-modes"><button type="button" data-mode="matte">背景</button><button type="button" data-mode="align">位置合わせ</button><button type="button" data-mode="parts">部位</button></div>'+
  '<p data-hint></p><div data-tools></div>'+
  '<label data-width>ブラシの幅<input data-diameter type="range" min="2" max="36" value="9" step="1"><output></output></label>'+
  '<label>表示倍率<input type="range" min="100" max="300" step="25" value="100" data-zoom><output>100%</output></label>'+
  '<button type="button" data-pan hidden aria-pressed="false">ドラッグで写真を移動</button><div class="od-edit-modes"><button type="button" data-undo>1つ戻す</button><button type="button" data-clear-mode>この項目を消す</button></div>'+
  '<small data-status role="status"></small><button type="button" data-save-edit>この写真に反映</button></div>';
 host.append(d);
 const el=k=>d.querySelector(k),canvas=el('canvas'),width=el('[data-diameter]'),zoom=el('[data-zoom]'),note=el('[data-status]');
 const scale=clamp(Math.ceil(720/Math.max(w,h)),2,6);
 canvas.width=w*scale;canvas.height=h*scale;
 const g=canvas.getContext('2d'),overlay=document.createElement('canvas');overlay.width=w;overlay.height=h;
 const layer=overlay.getContext('2d');
 const undo=[],choices={matte:'erase',align:'eye',parts:'ear'};
 let mode='matte',stroke,scan,queued,drag,pan=false;
 const view=el('section'),hand=el('[data-pan]');
 function panning(enabled){
  pan=enabled;drag=null;
  hand.setAttribute('aria-pressed',String(pan));
  hand.textContent=pan?'写真を移動中 ・ 編集に戻る':'ドラッグで写真を移動';
  canvas.style.cursor=pan?'grab':'crosshair';
 }
 hand.onclick=()=>panning(!pan);
 const radius=()=>Math.max(1,Math.min(w,h)*width.valueAsNumber/200);
 const tool=()=>choices[mode];
 const xform=([x,y])=>[flip?w-x:x,y];
 const locate=e=>{
  const r=canvas.getBoundingClientRect();
  return xform([clamp((e.clientX-r.left)/r.width*w,0,w),clamp((e.clientY-r.top)/r.height*h,0,h)]);
 };
 function save(){
  undo.push(structuredClone(edit));if(undo.length>24)undo.shift();
 }
 function draw(hover){
  el('[data-undo]').disabled=!undo.length;
  g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,w,h);
  const k=Math.max(w,h)/420;
  g.save();if(flip){g.translate(w,0);g.scale(-1,1);}
  g.drawImage(photo,0,0);
  const mask=layer.createImageData(w,h);
  for(let i=0;i<edit.matte.length;i++){
   const m=edit.matte[i];
   if(m===-1)mask.data.set([238,247,248,225],4*i);
   else if(!m&&!scan?.chosen[i])mask.data.set([17,55,72,73],4*i);
  }
  layer.putImageData(mask,0,0);g.drawImage(overlay,0,0);g.restore();
  g.lineCap='round';g.lineJoin='round';
  if(scan){
   g.beginPath();const {box}=scan;
   for(const [x,y] of scan.loop)g.lineTo((flip?w-box.x-box.w:box.x)+(.5+x)*box.w,box.y+(.5-y)*box.h);
   g.closePath();g.strokeStyle='#134556';g.lineWidth=3.4*k;g.stroke();g.lineWidth=1.8*k;g.strokeStyle='#6af9ff';g.stroke();
  }
  for(const p of [...edit.parts,...(stroke?.points?[stroke]:[])]){
   g.beginPath();for(const point of p.points)g.lineTo(...xform(point));
   g.globalAlpha=.48;g.strokeStyle=inks[p.kind];g.lineWidth=p.r*2;g.stroke();g.globalAlpha=1;
   g.strokeStyle='#192f31';g.lineWidth=2.6*k;g.stroke();g.strokeStyle=inks[p.kind];g.lineWidth=1.45*k;g.stroke();
  }
  for(const [key,p] of Object.entries(edit.anchors)){
   const [x,y]=xform(p);
   g.beginPath();g.arc(x,y,k*4.5,0,Math.PI*2);g.fillStyle='#ffcb37';g.fill();g.strokeStyle='#153952';g.lineWidth=1.6*k;g.stroke();
   g.font='bold '+(12*k)+'px sans-serif';g.textAlign=x>w*.68?'right':'left';
   const px=x+(x>w*.68?-7:7)*k,py=Math.max(y-6*k,14*k);
   g.lineWidth=3*k;g.strokeText(labels[key],px,py);g.fillStyle='#fff';g.fillText(labels[key],px,py);
  }
  if(hover&&mode!=='align'){
   const [x,y]=xform(hover);
   g.beginPath();g.arc(x,y,radius(),0,Math.PI*2);g.lineWidth=2.7*k;g.strokeStyle='#084251';g.stroke();g.lineWidth=1.2*k;g.strokeStyle='#fff';g.stroke();
  }
 }
 function update(){
  let status='';
  try{
   scan=scanPhoto(image,limit,flip,edit);
   const views=Object.fromEntries(Object.entries(bank).filter(([,b])=>b.scan).map(([key,b])=>[key,b.scan]));
   views[id]=scan;
   if(views.front){
    const aligned=alignPhotos(views);
    status=Object.entries(aligned).flatMap(([k,v])=>v.matches.length?[photoViews[k]+'と'+v.matches.length+'点一致']:[]).join(' ・ ');
    if(aligned[id].roll)status+=' 傾き補正 '+aligned[id].roll+'°';
   }
   status=(status?status+' ／ ':'')+'目印 '+Object.keys(edit.anchors).length+'点 ・ 部位 '+edit.parts.length+'本';
   el('[data-save-edit]').disabled=false;
  }catch(e){status=e.message;el('[data-save-edit]').disabled=!scan;}
  note.textContent=status;draw();
  for(const b of d.querySelectorAll('[data-tool]')){
   b.setAttribute('aria-pressed',String(b.dataset.tool===tool()));
   b.dataset.set=String(mode==='align'&&!!edit.anchors[b.dataset.tool]);
  }
 }
 function choose(k){
  panning(false);mode=k;
  const options=k==='matte'?{erase:'消す',keep:'戻す',auto:'自動に戻す'}:k==='align'?labels:anatomy;
  el('[data-hint]').textContent=k==='matte'?'水色の線が外周です。不要な影をなぞって消し、残したい所は「戻す」で塗ります。':
   k==='align'?'正面とほかの写真で同じ目印を選び、位置をタップします。横顔の目は1点、両目を指定すると傾きも補正します。':
   '脚や耳は付け根から先へ、鼻は中央を短くなぞります。立体プレビューで厚みと前後位置を調整できます。「すき間」は奥まで抜きます。';
  el('[data-width]').hidden=k==='align';
  if(k==='parts')width.value='14';if(k==='matte')width.value='9';
  width.nextElementSibling.textContent=width.value+'%';
  for(const b of d.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===k));
  const set=el('[data-tools]');set.replaceChildren();
  for(const [key,label] of Object.entries(options)){
   if(id==='side'&&key==='eye2')continue;
   const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.tool=key;
   if(inks[key]&&k==='parts')b.style.borderBottom='4px solid '+inks[key];
   b.onclick=()=>{panning(false);choices[mode]=key;update();};set.append(b);
  }
  update();
 }
 function move(e){
  if(pan){
   if(drag?.id===e.pointerId){
    view.scrollLeft=drag.x-e.clientX;view.scrollTop=drag.y-e.clientY;
   }
   return;
  }
  const p=locate(e);
  if(!stroke){if(!queued)queued=requestAnimationFrame(()=>{queued=0;if(!stroke)draw(p);});return;}
  if(e.pointerId!==stroke.id)return;
  if(mode==='matte')photoStroke(edit.matte,w,stroke.last,p,radius(),{erase:-1,keep:1,auto:0}[tool()]);
  else if(mode==='align')edit.anchors[tool()]=p;
  else if(Math.hypot(p[0]-stroke.last[0],p[1]-stroke.last[1])>=Math.max(1,Math.min(w,h)/160))stroke.points.push(p);
  else return;
  stroke.last=p;draw(p);
 }
 canvas.onpointerdown=e=>{
  if(stroke||e.button!==0||!e.isPrimary)return;
  if(pan){
   e.preventDefault();canvas.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,x:e.clientX+view.scrollLeft,y:e.clientY+view.scrollTop};
   canvas.style.cursor='grabbing';return;
  }
  if(mode==='parts'&&edit.parts.length>=8){note.textContent='1枚に8本まで指定できます。';return;}
  e.preventDefault();canvas.setPointerCapture(e.pointerId);save();
  const p=locate(e);
  stroke={id:e.pointerId,last:p,...(mode==='parts'?{kind:tool(),r:radius(),points:[p]}:{})};move(e);
 };
 canvas.onpointermove=move;
 canvas.onpointerleave=()=>{if(!stroke)draw();};
 canvas.onpointerup=e=>{
  if(drag?.id===e.pointerId){move(e);panning(true);return;}
  if(!stroke||e.pointerId!==stroke.id)return;
  move(e);
  if(stroke.points){
   const {kind,r,points}=stroke;
   if(kind==='nose'&&points.length===1)points.push(points[0].slice());
   if(points.length>1)edit.parts.push({kind,r,points:reduce(points)});
   else undo.pop();
  }
  stroke=null;scan=null;update();
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(drag?.id===e.pointerId)panning(true);
  if(stroke&&stroke.id===e.pointerId){edit=undo.pop();stroke=null;scan=null;update();}
 };
 for(const b of d.querySelectorAll('[data-mode]'))b.onclick=()=>choose(b.dataset.mode);
 width.oninput=()=>{width.nextElementSibling.textContent=width.value+'%';};
 function resize(){
  const bx=(view.scrollLeft+view.clientWidth*.5)/Math.max(1,view.scrollWidth);
  const by=(view.scrollTop+view.clientHeight*.5)/Math.max(1,view.scrollHeight);
  const k=Math.min((view.clientWidth-22)/w,(view.clientHeight-22)/h)*zoom.valueAsNumber/100;
  canvas.style.width=Math.max(1,w*k)+'px';canvas.style.height=Math.max(1,h*k)+'px';
  view.scrollLeft=bx*view.scrollWidth-view.clientWidth*.5;
  view.scrollTop=by*view.scrollHeight-view.clientHeight*.5;
  hand.hidden=zoom.valueAsNumber<=100;
  if(hand.hidden)panning(false);
 }
 zoom.oninput=()=>{zoom.nextElementSibling.textContent=zoom.value+'%';resize();};
 const observer=new ResizeObserver(resize);observer.observe(el('section'));
 el('[data-undo]').onclick=()=>{if(undo.length){edit=undo.pop();scan=null;update();}};
 el('[data-clear-mode]').onclick=()=>{save();if(mode==='matte')edit.matte.fill(0);else if(mode==='align')edit.anchors={};else edit.parts=[];scan=null;update();};
 function close(){if(queued)cancelAnimationFrame(queued);observer.disconnect();if(d.open)d.close();d.remove();}
 d.oncancel=e=>{e.preventDefault();close();};
 d.onkeydown=d.oninput=d.onchange=d.onclick=e=>e.stopPropagation();
 el('[data-close]').onclick=close;
 el('[data-save-edit]').onclick=()=>{if(!scan)return;close();apply(edit);};
 d.showModal();resize();choose('matte');
 return close;
}
