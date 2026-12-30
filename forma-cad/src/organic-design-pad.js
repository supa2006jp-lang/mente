import {lineFrame,traceOutline} from './organic-contour-line.js';
import {attachLayers} from './organic-follow.js';
import {organicProfile} from './organic-profile.js';
import {trackInks} from './organic-ink-motion.js';

// Use the same orthographic projection and millimetre mapping as the stroke.
// Fill triangles with consistent winding: back faces may otherwise cancel
// front faces (and holes in the silhouette would not be reliable).
function silhouette(c,m,f,css,subset){
 const {vertices:v,triangles:t}=m,path=new Path2D();
 const x=i=>256+(v[i+f.i]-f.cx)*f.scale,y=i=>256+(f.cz-v[i+2])*f.scale;
 const triangle=j=>{
  let a=t[j]*3,b=t[j+1]*3,d=t[j+2]*3;
  if((x(b)-x(a))*(y(d)-y(a))<(x(d)-x(a))*(y(b)-y(a)))[b,d]=[d,b];
  path.moveTo(x(a),y(a));path.lineTo(x(b),y(b));path.lineTo(x(d),y(d));path.closePath();
 };
 if(subset)subset.forEach(triangle);
 else for(let j=0;j<t.length;j+=3)triangle(j);
 c.fillStyle=css;c.fill(path);
}
// A ray touches material inside the clipping box iff the number of front
// crossings before the far plane exceeds back crossings before the near
// plane. Let nonzero canvas winding do the signed count. Simply cropping
// the front image would incorrectly include props outside the depth range.
function cutProjection(c,m,f,clip){
 const {vertices:v,triangles:t}=m,depth=1-f.i;
 const path=new Path2D();
 for(let j=0;j<t.length;j+=3){
  const points=[0,1,2].map(k=>{
   const i=3*t[j+k];return [...f.point(v[i+f.i],v[i+2]),v[i+depth]];
  });
  const [a,b,d]=points,cross=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);
  if(!cross)continue;
  const at=cross<0?clip.hi[depth]:clip.lo[depth];
  const poly=[];
  let prev=d;
  for(const pt of points){
   if((prev[2]<at)!==(pt[2]<at)){
    const k=(at-prev[2])/(pt[2]-prev[2]);
    poly.push([prev[0]+k*(pt[0]-prev[0]),prev[1]+k*(pt[1]-prev[1])]);
   }
   if(pt[2]<at)poly.push(pt);
   prev=pt;
  }
  if(poly.length<3)continue;
  path.moveTo(poly[0][0],poly[0][1]);
  for(let i=1;i<poly.length;i++)path.lineTo(poly[i][0],poly[i][1]);
  path.closePath();
 }
 c.fillStyle='#146469';c.fill(path,'nonzero');
}
export function projection(canvas,m,view='front',warning=null,clip=null){
 const c=canvas.getContext('2d'),f=lineFrame(m,view);
 c.save();c.setTransform(canvas.width/512,0,0,canvas.height/512,0,0);
 c.fillStyle='#f2f8f8';c.fillRect(0,0,512,512);
 if(canvas.width>=512){
  c.strokeStyle='#dfeaea';c.lineWidth=1;c.beginPath();
  for(let i=16;i<512;i+=30){
   c.moveTo(i,0);c.lineTo(i,512);c.moveTo(0,i);c.lineTo(512,i);
  }
  c.stroke();
 }
 silhouette(c,m,f,clip?'#bfced1':'#367a7e');
 if(warning)silhouette(c,m,f,'#e99434',warning);
 if(clip){
  const {lo,hi}=clip;
  const [x,y]=f.point(lo[f.i],hi[2]),[right,btm]=f.point(hi[f.i],lo[2]);
  c.lineWidth=3;c.setLineDash([9,6]);c.strokeStyle='#97631b';
  c.beginPath();
  if(clip.loop){
   for(const p of clip.loop)c.lineTo(...f.point(...p));
   c.closePath();
  }else c.rect(x,y,right-x,btm-y);
  c.stroke();c.clip();cutProjection(c,m,f,clip);
 }
 c.restore();return f;
}
export function tracePad(host,m,prefs,ui){
 const el=sel=>host.querySelector(sel),pad=el('[data-outline]'),c=pad.getContext('2d');
 const background=document.createElement('canvas');background.width=background.height=512;
 const view=prefs.view;
 projection(background,m,view);
 const clear=el('[data-line="clear"]'),apply=el('[data-line="apply"]'),note=el('[data-line-note]');
 let pointer=null,points=[];
 function redraw(){
  c.drawImage(background,0,0);c.lineJoin=c.lineCap='round';
  if(points.length){
   c.beginPath();c.moveTo(...points[0]);
   for(const p of points.slice(1))c.lineTo(...p);
   c.lineWidth=9;c.strokeStyle='#fffdf8';c.stroke();
   c.lineWidth=5;c.strokeStyle='#dd6f1e';c.stroke();
  }
  clear.disabled=!points.length;apply.disabled=points.length<2||pointer!=null;
 }
 function add(e){
  const b=pad.getBoundingClientRect();
  const p=[e.clientX-b.left,e.clientY-b.top].map((x,i)=>Math.min(512,Math.max(0,x*512/(i?b.height:b.width))));
  const prev=points.at(-1);
  if(prev&&Math.hypot(prev[0]-p[0],prev[1]-p[1])<1.25)return;
  if(points.length>=1000)points=points.filter((_,i)=>i%2===0);
  points.push(p);redraw();
 }
 pad.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||ui.unavailable())return;
  e.preventDefault();pointer=e.pointerId;points=[];note.textContent='';pad.setPointerCapture(pointer);add(e);
 };
 pad.onpointermove=e=>{if(pointer===e.pointerId)add(e);};
 pad.onpointerup=e=>{
  if(pointer!==e.pointerId)return;
  add(e);pointer=null;redraw();note.textContent=points.length<2?'輪郭に沿ってドラッグします。':'描き直すと、オレンジの線が入れ替わります。';
 };
 pad.onpointercancel=pad.onlostpointercapture=e=>{
  if(pointer===e.pointerId){pointer=null;points=[];redraw();}
 };
 clear.onclick=()=>{points=[];redraw();note.textContent='';};
 apply.onclick=()=>{
  if(ui.unavailable()||ui.read().mesh!==m||!ui.read().ready)return;
  try{
   const stroke=traceOutline(m,view,points,Number(el('[data-radius]').value),Number(el('[data-power]').value),!!el('[data-trace-pair]')?.checked);
   ui.operation(s=>{
    trackInks(s,{},stroke);(s.surface??=[]).push(stroke);
    attachLayers(s,organicProfile(s));
   });
  }catch(e){note.textContent=e.message;}
 };
 redraw();
}
