import {snapHandle} from './organic-track.js';
import {side,planeOf,onPlane,axes,mirrorRow} from './organic-shapes.js';
import {keyOf,kinds,fixed,rowsOf,isBranch,anchored} from './organic-edit.js';
import {Vector3} from 'three';
import {pathSamples} from './organic-profile.js';
import {currentRow,hitSpan,strokePoints,resized,rounded,limit} from './organic-edit.js';

const dist=([x,y],[u,v])=>Math.hypot(x-u,y-v);
import {endpoint} from './organic-reach.js';
const same=(a,b)=>a?.kind===b.kind&&a?.i===b.i;
const fmt=x=>Number(x.toFixed(2));
const route=pts=>pts.map(p=>p.slice(0,2).map(fmt).join(',')).join(' ');
const circle=([x,y],r,attr)=>'<circle cx="'+fmt(x)+'" cy="'+fmt(y)+'" r="'+r+'" '+attr+'/>';
const line=(a,b,attr)=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" '+attr+'/>';
const good=row=>row?.every(Number.isFinite);
function pathRows(s){
 if(s.points.length<2||s.equations)return [];
 try{return pathSamples(s);}catch{return [];}
}
// Choose the closest clear place for the diameter label, even when many
// projected control points share a small screen. No DOM reads while dragging.
function diameterLabel([x,y],width,handles,w,h){
 const top=h>170?48:5,bottom=h>170?h-69:h-27;
 let result,score=Infinity;
 for(const d of [29,55,85]){
  for(const [dx,dy] of [[0,-1],[0,1],[1,0],[-1,0],[1,-1],[-1,-1],[1,1],[-1,1]]){
   const cx=limit(x+dx*(width/2+d-13),width/2+4,w-width/2-4),cy=limit(y+d*dy,top+11,bottom+11);
   let cost=Math.hypot(cx-x,cy-y);
   if(Math.abs(cx-x)<width/2+9&&Math.abs(cy-y)<20)cost+=500;
   for(const {p} of handles){
    const a=Math.max(0,Math.abs(cx-p[0])-width/2),b=Math.max(0,Math.abs(cy-p[1])-11);
    if(a*a+b*b<144)cost+=240;
   }
   if(cost<score){score=cost;result=[cx-width/2,cy-11];}
   if(cost<=29)return result;
  }
 }
 return result;
}
// Orthographic work planes. A drag changes the two in-plane coordinates only.
export function editCanvas(view,api){
 const {camera,canvas,controls}=view;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('class','og-overlay');svg.setAttribute('aria-hidden','true');
 canvas.after(svg);
 const signals=new AbortController();
 const on=(name,fn)=>canvas.addEventListener(name,fn,{signal:signals.signal,capture:true,passive:false});
 let handles=[],ring=null,drag=null,spans=[],arrows=[];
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
  const {s,sel,draw,guides,tool,grow,place}=api.state();
  handles=[];ring=null;spans=[];arrows=[];
  if(grow||place){svg.replaceChildren();canvas.style.cursor='crosshair';return;}
  if(!s||(!draw&&!guides)){svg.replaceChildren();canvas.style.cursor='';return;}
  const w=canvas.clientWidth,h=canvas.clientHeight,px=scale();
  if(!w||!h||!Number.isFinite(px))return;
  const content=[];
  if(s.symmetric||s.branches?.some(b=>b.mirror)){
   const axis=new Vector3(...planeOf(s).n).cross(camera.getWorldDirection(new Vector3()));
   if(axis.lengthSq()>.00001){
    const o=new Vector3(...onPlane(s,controls.target.toArray()));
    axis.normalize().multiplyScalar((w+h)/px);
    content.push(line(screen(o.clone().add(axis).toArray()),screen(o.sub(axis).toArray()),'stroke="#7c67ae" stroke-width="1.7" stroke-dasharray="7 5"'));
   }
  }
  if(draw){
   canvas.style.cursor='crosshair';
   if(tool.ink==='drawBranch'){
    const start=drag?.ink?.[0]||currentRow(s,sel);
    if(start)content.push(circle(screen(start),7.5,'fill="#e77817" stroke="#fff" stroke-width="2.5" data-ink-origin=""'));
   }
   if(drag?.ink)content.push('<polyline fill="none" stroke="#dd681a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="'+route(drag.ink.map(screen))+'"/>');
  }else{
   if(!drag)canvas.style.cursor='';
   for(const kind of kinds(s)){
    if(kind==='blobs')continue;
    let rows;
    try{rows=isBranch(kind)?pathSamples({points:rowsOf(s,kind),roundness:s.roundness}):pathRows(s);}catch{continue;}
    if(!rows.length)continue;
    const samples=rows.map(screen),path=route(samples);
    if(isBranch(kind)&&(s.branches[+kind.slice(6)].mirror??s.symmetric)){
     const line=route(rows.map(p=>screen(mirrorRow(s,p))));
     content.push('<polyline points="'+line+'" fill="none" stroke="#8763b4" stroke-width="2" stroke-dasharray="3 4" data-linked=""/>');
    }
    spans.push({kind,rows,samples});
    content.push('<polyline points="'+path+'" fill="none" stroke="#fff" stroke-width="3.6" opacity=".93"/>',
     '<polyline points="'+path+'" fill="none" stroke="#14474d" stroke-width="1.8" stroke-dasharray="5 4" data-centerline=""/>');
   }
   for(const kind of kinds(s))rowsOf(s,kind).forEach((row,i)=>{
    const link=anchored(s,{kind,i});
    if(good(row)&&(!link||link.offset))handles.push({kind,i,p:screen(row),row});
   });
   const a=handles.find(h=>same(sel,h));
   if(a&&!fixed(s,a)){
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
    const txt=(a.kind==='blobs'?'X径 ':'径 ')+fmt(a.row[3])+' mm';
    const tw=txt.length*7.1+16,[l,top]=diameterLabel(grip,tw,handles,w,h);
    content.push('<g transform="translate('+l+' '+top+')"><rect width="'+tw+'" height="22" rx="6" fill="#71350f" opacity=".95"/><text x="'+tw/2+'" y="15" fill="#fff" text-anchor="middle" font-size="12" font-weight="600">'+txt+'</text></g>');
   }
   if(a&&tool.panel==='move'&&tool.axis&&!fixed(s,a)){
    const center=a.p,colors=['#ca3357','#228458','#236cc8'];
    axes.forEach((unit,i)=>{
     const q=screen(a.row.slice(0,3).map((v,j)=>v+unit[j]/px));
     let dx=q[0]-center[0],dy=q[1]-center[1],len=Math.hypot(dx,dy);
     const depth=len<.08;
     if(depth){dx=-.74;dy=-.67;len=1;}
     const dir=[dx/len,dy/len],r=Math.min(94,Math.max(60,(ring?.rad||0)+27));
     const valid=(d)=>[center[0]+dir[0]*d,center[1]+dir[1]*d];
     const quality=p=>Math.min(42,p[0]-10,w-p[0]-10,p[1]-39,h-p[1]-12,...handles.map(h=>dist(p,h.p)),...arrows.map(h=>dist(p,h.p)),ring?dist(p,ring.grip):50);
     const end=[r,-r,r+22,-r-20].map(valid).sort((a,b)=>quality(b)-quality(a))[0];
     arrows.push({p:end,axis:i,dir:depth?[0,-1]:dir,sel:{kind:a.kind,i:a.i},depth});
     content.push(line(center,end,'stroke="'+colors[i]+'" stroke-width="2.1"'+(depth?' stroke-dasharray="3 3"':'')),
      circle(end,11,'data-axis="'+i+'" fill="'+colors[i]+'" stroke="white" stroke-width="1.5"'),
      '<text x="'+end[0]+'" y="'+(end[1]+4)+'" font-weight="700" font-size="12" fill="white" text-anchor="middle">'+'XYZ'[i]+'</text>');
    });
   }
   handles.sort((a,b)=>Number(same(sel,a))-Number(same(sel,b)));
   for(const v of handles){
    const active=same(sel,v),locked=fixed(s,v),group=tool.group.some(h=>same(h,v));
    const color=locked?'#44485a':active?'#d76015':group?'#9853c8':v.kind==='blobs'?'#435d98':isBranch(v.kind)?'#2d7793':'#0b5254';
    if(tool.ik&&tool.panel==='move'&&endpoint(s,v))
     content.push(circle(v.p,14,'fill="none" stroke="#008d80" stroke-dasharray="5 3" stroke-width="2.6" data-tip="'+v.kind+'.'+v.i+'"'));
    if(group||locked)content.push(circle(v.p,12,'fill="none" stroke="'+color+'" stroke-width="1.7"'));
    const r=active?9:7;
    content.push(circle(v.p,r,'fill="'+color+'" stroke="white" stroke-width="2" data-handle="'+v.kind+'.'+v.i+'"'));
    if(locked)content.push('<path d="M-3 0V-2A3 3 0 0 1 3-2V0M-3 0H3V4H-3Z" transform="translate('+v.p.join(' ')+')" stroke="white" stroke-width="1.6" fill="none"/>');
    else if(v.kind==='blobs')content.push('<rect x="'+(v.p[0]-3)+'" y="'+(v.p[1]-3)+'" width="6" height="6" rx="1" fill="white"/>');
    else content.push(circle(v.p,active?3.4:2.6,'fill="white"'));
   }
  }
  svg.innerHTML=content.join('');
 }
 function hit(p,touch=false){
  const r=touch?18:11;
  const arrow=arrows.find(t=>dist(p,t.p)<r+2);if(arrow)return arrow;
  const sel=api.state().sel;
  const near=handles.filter(h=>dist(p,h.p)<r).sort((a,b)=>dist(p,a.p)-dist(p,b.p)||Number(same(sel,b))-Number(same(sel,a)));
  if(near.length)return {sel:{kind:near[0].kind,i:near[0].i}};
  if(ring&&(dist(p,ring.grip)<r+1||Math.abs(dist(p,ring.p)-ring.rad)<(touch?9:5)))return {sel:api.state().sel,size:true};
 }
 function span(p){
  const s=api.state().s;
  if(!s||!spans.length)return;
  const match=spans.map(({kind,rows,samples})=>({...hitSpan(rows,samples,rowsOf(s,kind).length,...p),kind})).sort((a,b)=>a.distance-b.distance)[0];
  if(match?.distance<12&&handles.every(a=>a.kind==='blobs'||dist(p,a.p)>6))return match;
 }
 function consume(e){e.preventDefault();e.stopImmediatePropagation();}
 function inkPoint(p){
  const pt=world(p,drag.base);
  if(dist(p,screen(drag.ink.at(-1)))<1.8)return;
  drag.ink.push(pt);
  if(drag.ink.length>1024)drag.ink=drag.ink.filter((_,i)=>i%2===0);
  try{
   const {s,tool}=api.state();
   const points=strokePoints(drag.ink,drag.diameter,drag.tolerance,tool.ink==='new'&&s.symmetric,s);
   api.ink(points);drag.drawn=points;drag.error='';sync();
  }catch(err){drag.drawn=null;drag.error=err.message;sync();}
 }
 function end(e,cancelled=false){
  if(!drag||e&&drag.pointer!==e.pointerId)return;
  if(e)consume(e);
  const d=drag;drag=null;controls.enabled=true;canvas.style.cursor='';
  if(canvas.hasPointerCapture(d.pointer))canvas.releasePointerCapture(d.pointer);
  if(d.ink&&!d.drawn)cancelled=true;
  api.finish(cancelled,d.moved||!!d.ink,!!d.ink,d.error);sync();
 }
 on('pointerdown',e=>{
  if(drag){consume(e);return;}
  const {s,sel,draw,guides,busy,grow,place,width}=api.state();
  if(!s||busy||(!draw&&!guides&&!grow&&!place)||e.button!==0||!e.isPrimary)return;
  const p=pos(e),h=hit(p,e.pointerType==='touch');
  if(place){consume(e);api.place(world(p,controls.target.toArray()));return;}
  if(grow){consume(e);api.sprout(view.hit(p));return;}
  if(!draw&&!h)return;
  consume(e);controls.enabled=false;canvas.setPointerCapture(e.pointerId);
  if(draw){
   const base=currentRow(s,sel),origin=base?.slice(0,3)??controls.target.toArray();
   if(!base)origin[2]=8;
   const anchor=api.state().tool.ink==='drawBranch'&&base?origin:world(p,origin);
   drag={pointer:e.pointerId,ink:[anchor],base:anchor,diameter:width||base?.[3]||12,tolerance:Math.max(.04,3.5/scale())};
   api.begin(null);sync();return;
  }
  const v=currentRow(s,h.sel);
  drag={pointer:e.pointerId,sel:h.sel,start:p,row:v.slice(),size:h.size,axis:h.axis,dir:h.dir,locked:fixed(s,h.sel),r:dist(p,screen(v))};
  api.begin(h.sel,e.shiftKey||e.ctrlKey);canvas.style.cursor=h.size?'ew-resize':'grabbing';sync();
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
  if(drag.locked||!drag.moved&&dist(p,drag.start)<1.35)return;
  drag.moved=true;
  const {row,start,sel}=drag;
  const v=drag.size?resized(row,row[3]+(dist(p,screen(row))-drag.r)*2/scale()):
   [...offset(row,p[0]-start[0],p[1]-start[1]),...row.slice(3)];
  if(drag.axis!=null){
   const i=drag.axis;
   v.splice(0,3,...row.slice(0,3));
   v[i]=rounded(row[i]+((p[0]-start[0])*drag.dir[0]+(p[1]-start[1])*drag.dir[1])/scale());
  }
  const step=e.altKey?0:e.shiftKey?.1:api.state().tool.snap;
  api.move(sel,snapHandle(row,v,step,drag.size));
 });
 on('pointerup',e=>end(e));
 on('pointercancel',e=>end(e,true));
 on('lostpointercapture',e=>end(e,true));
 on('dblclick',e=>{
  const {s,guides,draw,busy}=api.state();
  if(!s||busy||draw||!guides||drag)return;
  const match=span(pos(e));
  if(match){consume(e);api.insert(match.index,match.row,match.kind);}
 });
 on('wheel',e=>{
  const {s,sel,draw,guides,busy}=api.state();
  if(drag){consume(e);return;}
  if(!s||busy||draw||!guides||!e.deltaY)return;
  const p=pos(e);
  const target=hit(p)?.sel||(ring&&dist(p,ring.p)<=ring.rad?sel:null);
  const v=currentRow(s,target);
  if(!v)return;
  consume(e);if(fixed(s,target))return;
  const step=e.altKey?0:e.shiftKey?.1:api.state().tool.snap;
  const sign=Math.sign(e.deltaY);
  const next=step?(sign>0?Math.ceil(v[3]/step-1e-8)-1:Math.floor(v[3]/step+1e-8)+1)*step:
   v[3]-sign*Math.max(.5,Math.round(v[3]*.03*2)/2);
  api.wheel(target,resized(v,step?Math.max(step,next):next));
 });
 view.watch(sync);
 return {sync,onGuide:p=>!!(hit(p)||span(p)),cancel:()=>end(null,true),dragging:()=>!!drag,dispose(){signals.abort();view.watch(null);svg.remove();}};
}
