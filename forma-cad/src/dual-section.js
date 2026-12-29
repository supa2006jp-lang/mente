import * as T from 'three';
import {sliceAxes,crossSection,sliceSnapshot} from './dual-slice.js';

const css=`
.dual-viewport{min-width:0;min-height:0;display:grid;grid-template-columns:minmax(0,57fr) minmax(0,43fr);grid-template-rows:minmax(0,1fr);position:relative}
.dual-viewport>.viewport{min-height:0;height:auto;min-width:0}
.dual-viewport.stacked{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,3fr) minmax(0,2fr)}
.dual-viewport.stacked>.viewport{min-height:0}
.dual-viewport.mobile{height:max(88dvh,590px);order:0}
#live-section{background:#f4f9fc;color:#1a3d51;border-left:1px solid #b7ccd9;display:flex;flex-direction:column;min-width:0;min-height:0;overflow:hidden;font-size:12px;color-scheme:light}
#live-section>div{display:flex;gap:5px;padding:5px 8px;align-items:center;flex-wrap:wrap}
#live-section>div:first-child{background:#163549;color:white}
#live-section strong{margin-right:auto;font-size:13px}
#live-section button,#live-section select,#live-section input[type=number]{background:white;color:#184965;border:1px solid #9bbccd;border-radius:5px;font:inherit;padding:4px 6px;line-height:1.45;min-height:27px}
#live-section button:hover{background:#ceeff7}
#live-section label{display:inline-flex;align-items:center;gap:5px;margin:0;color:#17455c;font:inherit;white-space:nowrap}
#live-section label span{font-weight:700;color:inherit}
#live-section select{width:auto;flex:0 0 auto}
#live-section input[type=number]{width:77px;margin:0}
#live-section input[type=range]{min-height:28px;padding:0;margin:0}
#live-section input[type=range]{margin:0;flex:1;min-width:54px;width:76px;accent-color:#007b8c}
#live-section .cs-plot{display:block;min-height:50px;flex:1;position:relative;background:#fff;padding:0}
#live-section canvas{position:absolute;inset:0;width:100%;height:100%;cursor:grab;touch-action:none}
#live-section canvas:active{cursor:grabbing}
#live-section output{position:absolute;left:6px;top:5px;background:#fffef0dc;color:#913e0c;pointer-events:none}
#live-section .cs-readout{font-variant-numeric:tabular-nums;overflow-wrap:anywhere;font-size:11px;line-height:1.5}
`;
const rounded=v=>+v.toFixed(5);
export function showDual({host,toggle,requestRender,onClose}){
 const area=host.parentElement,shell=document.createElement('div'),panel=document.createElement('section'),style=document.createElement('style');
 style.textContent=css;document.head.append(style);shell.className='dual-viewport';panel.id='live-section';
 panel.setAttribute('aria-label','連動する断面図');
 panel.innerHTML=`<div><strong>断面図</strong><button data-fit>全体</button><button data-center>中央</button><button data-close aria-label="2画面表示を終了">閉じる</button></div>
 <div><select aria-label="断面の向き"><option>XY</option><option>XZ</option><option>YZ</option></select><label><span data-normal>Z</span> <input aria-label="断面位置 mm" type="number" step="any"> mm</label>
 <input type="range" aria-label="断面を移動" step="any"></div>
 <div class="cs-plot"><canvas aria-label="断面図　ホイールで拡大、ドラッグで移動"></canvas><output></output></div>
 <div class="cs-readout"></div>`;
 area.before(shell);shell.append(area,panel);
 const get=s=>panel.querySelector(s),plane=get('select'),input=get('[type=number]'),slide=get('[type=range]'),canvas=get('canvas'),hint=get('output'),readout=get('.cs-readout');
 const bounds=new T.Box3(),ctx=canvas.getContext('2d');
 let snapshot=null,dirty=0,offset=null,zoom=1,pan=[0,0],drag=null,closed=false,view,hover=null;
 function redraw(){
  if(dirty||closed)return;
  dirty=requestAnimationFrame(()=>{
   dirty=0;
   try{draw();}catch(error){hint.textContent='断面を描画できませんでした。位置を変えてください。';console.error(error);}
  });
 }
 function render(){
  if(!view)return;
  const {x,y,scale,cx,cy,w,h}=view;
  const axis=hover?[x.toUpperCase()+' '+((hover[0]-w/2-pan[0])/scale+cx).toFixed(2),y.toUpperCase()+' '+((h/2+pan[1]-hover[1])/scale+cy).toFixed(2)].join('　')+' mm':'ホイールで拡大・ドラッグで移動';
  readout.textContent=axis;
 }
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const ratio=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
  hint.textContent='';
  if(!snapshot?.length||bounds.isEmpty()){
   hint.textContent='立体を作成するとここに断面が表示されます。';view=null;readout.textContent='';return;
  }
  const [x,y,z]=sliceAxes[plane.value],a=bounds.min,b=bounds.max,cx=(a[x]+b[x])/2,cy=(a[y]+b[y])/2;
  get('[data-normal]').textContent=z.toUpperCase();
  const center=offset===null;
  if(center)offset=rounded((a[z]+b[z])/2);
  slide.min=String(a[z]);slide.max=String(b[z]);slide.value=String(offset);
  if(center||document.activeElement!==input)input.value=String(offset);
  const scale=zoom*Math.max(1e-6,Math.min((w-42)/Math.max(.01,b[x]-a[x]),(h-48)/Math.max(.01,b[y]-a[y])));
  view={x,y,scale,cx,cy,w,h};render();
  const px=u=>(u-cx)*scale+w/2+pan[0],py=v=>-(v-cy)*scale+h/2+pan[1];
  const step=Math.pow(10,Math.floor(Math.log10(55/scale))),grid=step*scale<11?step*5:step*scale<24?step*2:step;
  ctx.lineWidth=.65;ctx.strokeStyle='#d9e6ed';ctx.beginPath();
  for(let i=px(0)%(grid*scale);i<w;i+=grid*scale){ctx.moveTo(i,0);ctx.lineTo(i,h);}
  for(let j=py(0)%(grid*scale);j<h;j+=grid*scale){ctx.moveTo(0,j);ctx.lineTo(w,j);}
  ctx.stroke();
  let count=0,proposal=false;
  for(const row of snapshot){
   const cut=crossSection(row,plane.value,offset);
   if(!cut?.lines.length)continue;
   count++;proposal||=row.preview;
   const {lines,triangles}=cut;
   ctx.fillStyle=row.preview?'#e6a13866':'#77bdcacc';ctx.strokeStyle=row.preview?'#a75a08':'#145570';
   ctx.beginPath();
   for(let i=0;i<triangles.length;i+=6){
    ctx.moveTo(px(triangles[i]),py(triangles[i+1]));
    ctx.lineTo(px(triangles[i+2]),py(triangles[i+3]));
    ctx.lineTo(px(triangles[i+4]),py(triangles[i+5]));ctx.closePath();
   }
   ctx.fill();
   ctx.beginPath();ctx.lineWidth=row.preview?1.8:1.3;
   for(let i=0;i<lines.length;i+=4){ctx.moveTo(px(lines[i]),py(lines[i+1]));ctx.lineTo(px(lines[i+2]),py(lines[i+3]));}
   ctx.stroke();
  }
  if(!count)hint.textContent='断面なし　「中央」で位置を合わせられます。';
  else if(proposal)hint.textContent='橙色は編集中の形状です';
  ctx.fillStyle='#fffffff2';ctx.fillRect(5,h-28,Math.min(w-10,190),25);ctx.fillStyle='#214761';ctx.font='12px system-ui';
  ctx.fillText(x.toUpperCase()+' →　'+y.toUpperCase()+' ↑　1目盛 '+Number(grid.toPrecision(5))+' mm',10,h-11);
 }
 function layout(){
  shell.classList.toggle('mobile',getComputedStyle(shell.parentElement).flexDirection==='column'&&getComputedStyle(shell.parentElement).display==='flex');
  shell.classList.toggle('stacked',shell.clientWidth<740);
  redraw();
 }
 const observer=new ResizeObserver(layout);observer.observe(shell);observer.observe(canvas);layout();
 if(shell.classList.contains('mobile'))requestAnimationFrame(()=>{if(!closed)shell.scrollIntoView({block:'center'});});
 function reset(){zoom=1;pan=[0,0];redraw();}
 get('[data-fit]').onclick=reset;
 get('[data-center]').onclick=()=>{offset=null;redraw();};
 plane.onchange=()=>{offset=null;reset();};
 input.oninput=()=>{if(Number.isFinite(input.valueAsNumber)){offset=input.valueAsNumber;redraw();}};
 input.onblur=()=>{if(offset!==null)input.value=String(offset);};
 slide.oninput=()=>{offset=rounded(slide.valueAsNumber);redraw();};
 canvas.onwheel=e=>{
  e.preventDefault();if(!view)return;
  const next=Math.min(80,Math.max(.2,zoom*(e.deltaY>0?1/1.17:1.17))),r=next/zoom;
  pan=[e.offsetX-view.w/2,e.offsetY-view.h/2].map((n,i)=>n-(n-pan[i])*r);zoom=next;redraw();
 };
 canvas.onpointerdown=e=>{if(e.button===0){drag=[e.clientX-pan[0],e.clientY-pan[1]];canvas.setPointerCapture(e.pointerId);}};
 canvas.onpointermove=e=>{
  hover=[e.offsetX,e.offsetY];if(drag){pan=[e.clientX-drag[0],e.clientY-drag[1]];redraw();}else render();
 };
 canvas.onpointerleave=()=>{hover=null;render();};
 canvas.onlostpointercapture=()=>{drag=null;};
 canvas.ondblclick=reset;
 function replaceDesign(){
  offset=null;snapshot=null;bounds.makeEmpty();input.value='';reset();requestRender();
 }
 window.addEventListener('forma-design-replaced',replaceDesign);
 const close=()=>{
  if(closed)return;
  window.removeEventListener('forma-design-replaced',replaceDesign);
  closed=true;observer.disconnect();cancelAnimationFrame(dirty);snapshot=null;
  shell.replaceWith(area);style.remove();toggle.setAttribute('aria-pressed','false');onClose();
 };
 get('[data-close]').onclick=close;
 toggle.setAttribute('aria-pressed','true');
 return {close,sync(meshes,previews){
  const next=sliceSnapshot(snapshot,meshes,previews);
  if(next===snapshot)return;
  snapshot=next;bounds.makeEmpty();for(const r of next)bounds.union(r.box);
  if(!next.length){offset=null;reset();}
  redraw();
 }};
}
