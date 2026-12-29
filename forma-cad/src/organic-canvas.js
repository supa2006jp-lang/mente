import {Vector3} from 'three';
import {organicProfile} from './organic-profile.js';
import {currentRow,hitSpan,strokePoints,resized,rounded,limit} from './organic-edit.js';

const dist=([x,y],[u,v])=>Math.hypot(x-u,y-v);
const same=(a,b)=>a?.kind===b.kind&&a?.i===b.i;
const fmt=x=>Number(x.toFixed(2));
const route=pts=>pts.map(p=>p.slice(0,2).map(fmt).join(',')).join(' ');
const circle=([x,y],r,attr)=>'<circle cx="'+fmt(x)+'" cy="'+fmt(y)+'" r="'+r+'" '+attr+'/>';
const line=(a,b,attr)=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" '+attr+'/>';
const good=row=>row?.every(Number.isFinite);
function pathRows(s){
 if(s.points.length<2||s.equations)return [];
 try{return organicProfile({...s,blobs:[],targets:[]}).path;}catch{return [];}
}
// Orthographic work planes. A drag changes the two in-plane coordinates only.
export function editCanvas(view,api){
 const {camera,canvas,controls}=view;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('class','og-overlay');svg.setAttribute('aria-hidden','true');
 canvas.after(svg);
 const signals=new AbortController();
 const on=(name,fn)=>canvas.addEventListener(name,fn,{signal:signals.signal,capture:true,passive:false});
 let handles=[],ring=null,drag=null,rows=[],samples=[];
 function pos(e){const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
 function screen(row){
  const p=new Vector3().fromArray(row).project(camera);
  return [(1+p.x)*canvas.clientWidth/2,(1-p.y)*canvas.clientHeight/2];
 }
 function scale(){return canvas.clientWidth*camera.zoom/(camera.right-camera.left);}
 function offset(base,dx,dy){
  const v=new Vector3(dx/scale(),-dy/scale(),0).applyQuaternion(camera.quaternion);
  return v.add(new Vector3().fromArray(base)).toArray().map((x,j)=>rounded(Math.abs(x-base[j])<.0006?base[j]:limit(x,-10000,10000)));
 }
 function world(p,base){const a=screen(base);return offset(base,p[0]-a[0],p[1]-a[1]);}
 function sync(){
  const {s,sel,draw,guides}=api.state();
  handles=[];ring=null;rows=[];samples=[];
  if(!s||(!draw&&!guides)){svg.replaceChildren();canvas.style.cursor='';return;}
  const w=canvas.clientWidth,h=canvas.clientHeight,px=scale();
  if(!w||!h||!Number.isFinite(px))return;
  const content=[];
  if(s.symmetric){
   const axis=new Vector3(1,0,0).cross(camera.getWorldDirection(new Vector3()));
   if(axis.lengthSq()>.00001){
    const o=controls.target.clone();o.x=0;
    axis.normalize().multiplyScalar((w+h)/px);
    content.push(line(screen(o.clone().add(axis).toArray()),screen(o.sub(axis).toArray()),'stroke="#7c67ae" stroke-width="1.7" stroke-dasharray="7 5"'));
   }
  }
  if(draw){
   canvas.style.cursor='crosshair';
   if(drag?.ink)content.push('<polyline fill="none" stroke="#dd681a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="'+route(drag.ink.map(screen))+'"/>');
  }else{
   if(!drag)canvas.style.cursor='';
   rows=pathRows(s);samples=rows.map(screen);
   if(rows.length){
    const path=route(samples);
    content.push('<polyline points="'+path+'" fill="none" stroke="#fff" stroke-width="3.6" opacity=".93"/>',
     '<polyline points="'+path+'" fill="none" stroke="#14474d" stroke-width="1.8" stroke-dasharray="5 4" data-centerline=""/>');
   }
   for(const kind of ['points','blobs'])s[kind].forEach((row,i)=>{
    if(good(row))handles.push({kind,i,p:screen(row),row});
   });
   const a=handles.find(h=>same(sel,h));
   if(a){
    const rad=Math.max(18,a.row[3]*px/2),p=a.p;
    let grip,score=-Infinity;
    for(let k=0;k<16;k++){
     const ang=-Math.PI/2+k*Math.PI/8;
     const q=[p[0]+rad*Math.cos(ang),p[1]+rad*Math.sin(ang)];
     const space=Math.min(46,q[0]-6,w-q[0]-6,q[1]-35,h-q[1]-15,...handles.filter(n=>n!==a).map(n=>dist(n.p,q)));
     if(space>score){grip=q;score=space;}
    }
    ring={p,rad,grip};
    content.push(circle(p,rad,'fill="none" stroke="#fff" stroke-width="4.6" opacity=".88"'),
     circle(p,rad,'fill="none" stroke="#db691e" stroke-width="2" data-og-ring=""'),
     line(p,grip,'stroke="#ce5715" stroke-width="1.4" stroke-dasharray="3 3"'),
     circle(grip,7.5,'fill="#f58537" stroke="#fff" stroke-width="2.4" data-og-grip=""'));
    const txt=(a.kind==='points'?'径 ':'X径 ')+fmt(a.row[3])+' mm';
    const tw=txt.length*7.1+16,l=limit(grip[0]-tw/2,6,w-tw-6),dy=grip[1]<70?17:-37;
    content.push('<g transform="translate('+l+' '+limit(grip[1]+dy,4,h-28)+')"><rect width="'+tw+'" height="22" rx="6" fill="#71350f" opacity=".95"/><text x="'+tw/2+'" y="15" fill="#fff" text-anchor="middle" font-size="12" font-weight="600">'+txt+'</text></g>');
   }
   handles.sort((a,b)=>Number(same(sel,a))-Number(same(sel,b)));
   for(const v of handles){
    const active=same(sel,v),color=active?'#d76015':v.kind==='points'?'#0b5254':'#435d98';
    const r=active?9:7;
    content.push(circle(v.p,r,'fill="'+color+'" stroke="white" stroke-width="2" data-handle="'+v.kind+'.'+v.i+'"'));
    if(v.kind==='blobs')content.push('<rect x="'+(v.p[0]-3)+'" y="'+(v.p[1]-3)+'" width="6" height="6" rx="1" fill="white"/>');
    else content.push(circle(v.p,active?3.4:2.6,'fill="white"'));
   }
  }
  svg.innerHTML=content.join('');
 }
 function hit(p,touch=false){
  const r=touch?18:11;
  const sel=api.state().sel;
  const near=handles.filter(h=>dist(p,h.p)<r).sort((a,b)=>dist(p,a.p)-dist(p,b.p)||Number(same(sel,b))-Number(same(sel,a)));
  if(near.length)return {sel:{kind:near[0].kind,i:near[0].i}};
  if(ring&&(dist(p,ring.grip)<r+1||Math.abs(dist(p,ring.p)-ring.rad)<(touch?9:5)))return {sel:api.state().sel,size:true};
 }
 function span(p){
  const s=api.state().s;
  if(!s||!rows.length)return;
  const match=hitSpan(rows,samples,s.points.length,...p);
  if(match?.distance<12&&handles.every(a=>a.kind!=='points'||dist(p,a.p)>6))return match;
 }
 function consume(e){e.preventDefault();e.stopImmediatePropagation();}
 function inkPoint(p){
  const pt=world(p,drag.base);
  if(dist(p,screen(drag.ink.at(-1)))<1.8)return;
  drag.ink.push(pt);
  if(drag.ink.length>1024)drag.ink=drag.ink.filter((_,i)=>i%2===0);
  try{
   const points=strokePoints(drag.ink,drag.diameter,drag.tolerance,api.state().s.symmetric);
   drag.drawn=points;api.ink(points);sync();
  }catch{drag.drawn=null;sync();}
 }
 function end(e,cancelled=false){
  if(!drag||e&&drag.pointer!==e.pointerId)return;
  if(e)consume(e);
  const d=drag;drag=null;controls.enabled=true;canvas.style.cursor='';
  if(canvas.hasPointerCapture(d.pointer))canvas.releasePointerCapture(d.pointer);
  if(d.ink&&!d.drawn)cancelled=true;
  api.finish(cancelled,d.moved||!!d.ink,!!d.ink);sync();
 }
 on('pointerdown',e=>{
  if(drag){consume(e);return;}
  const {s,sel,draw,guides,busy}=api.state();
  if(!s||busy||(!draw&&!guides)||e.button!==0||!e.isPrimary)return;
  const p=pos(e),h=hit(p,e.pointerType==='touch');
  if(!draw&&!h)return;
  consume(e);controls.enabled=false;canvas.setPointerCapture(e.pointerId);
  if(draw){
   const base=currentRow(s,sel),origin=controls.target.toArray();
   origin[2]=base?.[2]??8;
   const anchor=world(p,origin);
   drag={pointer:e.pointerId,ink:[anchor],base:anchor,diameter:base?.[3]||12,tolerance:Math.max(.04,3.5/scale())};
   api.begin(null);sync();return;
  }
  const v=currentRow(s,h.sel);
  drag={pointer:e.pointerId,sel:h.sel,start:p,row:v.slice(),size:h.size,r:dist(p,screen(v))};
  api.begin(h.sel);canvas.style.cursor=h.size?'ew-resize':'grabbing';sync();
 });
 on('pointermove',e=>{
  if(!drag){
   const {s,guides,draw,busy}=api.state();
   if(s&&guides&&!draw&&!busy&&!e.buttons){
    const p=pos(e),v=hit(p);
    canvas.style.cursor=v?.size?'ew-resize':v?'grab':span(p)?'copy':'';
   }
   return;
  }
  if(e.pointerId!==drag.pointer)return;
  consume(e);
  const p=pos(e);
  if(drag.ink)return inkPoint(p);
  if(!drag.moved&&dist(p,drag.start)<1.35)return;
  drag.moved=true;
  const {row,start,sel}=drag;
  const v=drag.size?resized(row,row[3]+(dist(p,screen(row))-drag.r)*2/scale()):
   [...offset(row,p[0]-start[0],p[1]-start[1]),...row.slice(3)];
  api.move(sel,v);
 });
 on('pointerup',e=>end(e));
 on('pointercancel',e=>end(e,true));
 on('lostpointercapture',e=>end(e,true));
 on('dblclick',e=>{
  const {s,guides,draw,busy}=api.state();
  if(!s||busy||draw||!guides||drag)return;
  const match=span(pos(e));
  if(match){consume(e);api.insert(match.index,match.row);}
 });
 on('wheel',e=>{
  const {s,sel,draw,guides,busy}=api.state();
  if(drag){consume(e);return;}
  if(!s||busy||draw||!guides||!e.deltaY)return;
  const p=pos(e);
  const target=hit(p)?.sel||(ring&&dist(p,ring.p)<=ring.rad?sel:null);
  const v=currentRow(s,target);
  if(!v)return;
  consume(e);
  const delta=e.shiftKey?.1:Math.max(.5,Math.round(v[3]*.03*2)/2);
  api.wheel(target,resized(v,v[3]-Math.sign(e.deltaY)*delta));
 });
 view.watch(sync);
 return {sync,cancel:()=>end(null,true),dragging:()=>!!drag,dispose(){signals.abort();view.watch(null);svg.remove();}};
}
