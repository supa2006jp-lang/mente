import {projection} from './organic-design-pad.js';
import {cropArea,customCut} from './organic-crop.js';
import {measureBox} from './organic-products.js';

export function cropPad(container,mesh,prefs,ui){
 const el=k=>container.querySelector(k),canvas=el('[data-crop]'),g=canvas.getContext('2d');
 const mode=prefs.cropMode,view=prefs.cropView,depth=el('[data-crop-depth]'),note=el('[data-crop-note]');
 const buttons=[el('[data-design=download]'),el('[data-design=stl]')];
 const toggle=v=>buttons.forEach(b=>b.disabled=!v);
 const {min,max}=measureBox(mesh);
 let path=[],id=null;
 function base(){
  const clip=prefs.clip;
  const frame=projection(canvas,mesh,view);
  if(clip){
   const plan=customCut(clip,min,max),loop=clip.loop.map(p=>frame.point(...p));
   g.save();g.beginPath();loop.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.clip();
   projection(canvas,mesh,view,null,plan);g.restore();
   g.beginPath();loop.forEach(([x,y])=>g.lineTo(x,y));g.closePath();
   g.strokeStyle='#ec790a';g.lineWidth=4;g.stroke();
   note.textContent='範囲　'+[frame.i,2].map(j=>(plan.hi[j]-plan.lo[j]).toFixed(1)).join(' × ')+' mm';
  }
  toggle(clip);
 }
 function add(e){
  const b=canvas.getBoundingClientRect();
  const p=[(e.clientX-b.left)*512/b.width,(e.clientY-b.top)*512/b.height].map(v=>Math.max(0,Math.min(512,v)));
  if(path.length&&Math.hypot(...p.map((x,i)=>x-path.at(-1)[i]))<1.6)return;
  if(path.length>800)path=path.filter((_,i)=>i%2===0);
  path.push(p);
 }
 const bg=document.createElement('canvas');bg.width=bg.height=512;projection(bg,mesh,view);
 function draw(){
  g.drawImage(bg,0,0);g.lineWidth=4;g.fillStyle='#18a09b38';g.strokeStyle='#ea730f';g.beginPath();
  const [x,y]=path[0];
  if(mode==='box')g.rect(x,y,path.at(-1)[0]-x,path.at(-1)[1]-y);
  else{for(const p of path)g.lineTo(...p);g.closePath();}
  g.fill();g.stroke();
 }
 canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||ui.unavailable())return;
  id=e.pointerId;canvas.setPointerCapture(id);e.preventDefault();path=[];prefs.clip=null;note.textContent='';toggle(false);add(e);
 };
 canvas.onpointermove=e=>{if(id===e.pointerId){add(e);draw();}};
 canvas.onpointerup=e=>{
  if(id!==e.pointerId)return;
  add(e);id=null;
  try{prefs.clip=cropArea(mesh,view,path,mode,prefs.depth);base();}
  catch(e){prefs.clip=null;base();note.textContent=e.message;}
 };
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(id===e.pointerId){id=null;base();}};
 depth.oninput=()=>{
  prefs.depth=+depth.value;el('[data-depth-label]').textContent=prefs.depth+'%';
  if(prefs.clip){prefs.clip.depth=prefs.depth;base();}
 };
 base();
}
