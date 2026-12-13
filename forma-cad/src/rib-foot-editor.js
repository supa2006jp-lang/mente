import {footStation,footProblem} from './rib-opposite-feet.js';
import {paintBedSection} from './rib-bed-section-ui.js';

const mm=x=>Number(x.toFixed(3));
const sample=(track,pt)=> (pt.x-track.a[0])*track.dx+(pt.y-track.a[1])*track.dy;
function relative(station,pt){
 const dx=pt.x-station.start[0],dy=pt.y-station.start[1],r=station.angle*Math.PI/180;
 return [dx*Math.cos(r)+dy*Math.sin(r),dy*Math.cos(r)-dx*Math.sin(r)];
}
const editOf=({lane,u,length,width})=>({lane,u,length,width});
export function bedInspector(view,{apply,render,normal,busy}){
 const q=s=>view.querySelector(s),box=q('[data-bed-inspector]'),hint=q('[data-band-hint]');
 const add=q('[data-add-foot]'),reset=q('[data-reset-feet]'),values=q('[data-foot-values]'),error=q('[data-foot-error]');
 const canvas=q('[data-bed-plan]'),diagram=q('[data-bed-section]'),zoom=q('[data-section-zoom]');
 let f,selection=null,drag=null,ghost=null,adding=false,full=false;
 const field=key=>q('[data-edit-foot-'+key+']');
 const edits=()=>f.feet.map(editOf);
 const footprint=()=>selection?.kind==='foot'?f.feet[selection.index]:null;
 function toggle(active){
  adding=active;add.textContent=active?'追加をやめる':'＋補助足';add.setAttribute('aria-pressed',String(active));
  if(active)hint.textContent='緑の点線上をクリックして補助足を配置します。';
 }
 function show(){
  const row=!selection?null:selection.kind==='foot'?footprint():f.links[selection.index];
  box.hidden=!row?.section;
  if(box.hidden){selection=null;return;}
  const {kind,index}=selection,isFoot=kind==='foot';
  const notch=f.notches.find(v=>v.kind===kind&&v.index===index);
  const section=row.section;
  q('[data-section-title]').textContent=(isFoot?'補助足 ':'帯 ')+(index+1)+' ／ '+(full?'全体断面':'根元の拡大');
  zoom.textContent=full?'根元を拡大':'全体を見る';
  paintBedSection(diagram,section,f.height,full);
  q('[data-section-measure]').textContent='重なり 約'+mm(section.depth)+' mm'+(notch?'　つなぎ幅 '+mm(notch.neck)+' mm':f.releaseNotches?'　切れ込みなし':'');
  q('[data-section-note]').textContent='第1層の中央（高さ '+mm(f.height/2)+' mm）での重なり。横軸の0は'+(isFoot?'接地辺です。':'帯の本体側の端です。');
  values.hidden=!isFoot;
  error.textContent='';
  if(isFoot)for(const key of ['length','width','u']){
   field(key).value=String(mm(row[key]));field(key).dataset.exact=String(row[key]);
  }
 }
 function select(kind,index){
  selection=kind?{kind,index}:null;
  full=false;show();render();
  if(kind)box.scrollIntoView({block:'nearest'});
 }
 function focus(frame){
  if(f?.target!==frame.target)selection=null;
  f=frame;drag=null;ghost=null;toggle(false);
  add.hidden=!f.oppositeFeet||!f.tracks?.length;
  reset.hidden=!f.oppositeFeet||!f.manualFeet;
  show();
 }
 function hit(pt){
  let best=-1,min=Infinity;
  f.feet.forEach((foot,i)=>{
   const [u,v]=relative(foot,pt);
   if(u<-.05)return;
   const distance=Math.hypot(Math.max(0,u-foot.length),Math.max(0,Math.abs(v)-foot.width/2));
   if(distance<min&&distance<=pt.slop*.7){min=distance;best=i;}
  });
  return best;
 }
 function problem(v,index){
  return footProblem(f.tracks,f.feet.filter((_,i)=>i!==index),v,f.lineWidth);
 }
 function propose(pt){
  const i=drag?.index??-1,foot=f.feet[i];
  let closest=null,min=Infinity;
  f.tracks.forEach((track,lane)=>{
   if(foot&&foot.lane!==lane)return;
   const width=foot?.width??f.tabWidth,length=foot?.length??f.footLength;
   const left=track.left+width/2,right=track.right-width/2;
   const u=Math.max(left,Math.min(right,Math.round((sample(track,pt)-(drag?.offset||0))*10)/10));
   const v=footStation(track,{lane,u,width,length}),[x,y]=relative(v,pt);
   const d=Math.hypot(Math.max(-x,x-length,0),y);
   if(d>=min||(!foot&&d>pt.slop+width/2))return;
   min=d;closest={...v,message:problem(v,i)};
  });
  return closest;
 }
 function commit(rows,index){
  if(busy())return;
  if(rows&&index>=0){
   const message=problem(rows[index],index);
   if(message){error.textContent=hint.textContent=message;return;}
  }
  selection=index<0?null:{kind:'foot',index};
  toggle(false);
  apply(undefined,{oppositeFootEdits:rows});
 }
 function erase(i){
  const rows=edits();rows.splice(i,1);commit(rows,-1);
 }
 function down(e,pt){
  const index=hit(pt);
  if(!adding&&index<0)return false;
  e.preventDefault();
  if(e.button===2){if(index>=0)erase(index);return true;}
  const i=adding?-1:index,foot=f.feet[i];
  drag={index:i,id:e.pointerId,x:e.clientX,y:e.clientY,offset:foot?sample(f.tracks[foot.lane],pt)-foot.u:0};
  canvas.setPointerCapture(e.pointerId);
  return true;
 }
 function move(e,pt){
  if(!drag&&!adding){
   if(hit(pt)<0)return false;
   canvas.style.cursor='grab';return true;
  }
  ghost=propose(pt);canvas.style.cursor=drag?'grabbing':'crosshair';
  hint.textContent=!ghost?'接地辺の反対側を選んでください。':ghost.message||'始点から '+mm(ghost.u)+' mm';
  render();return true;
 }
 function up(e,pt){
  if(!drag||drag.id!==e.pointerId)return false;
  const {index,x,y}=drag,v=propose(pt);
  drag=null;ghost=null;canvas.releasePointerCapture(e.pointerId);
  if(index>=0&&Math.hypot(e.clientX-x,e.clientY-y)<3){select('foot',index);return true;}
  render();
  if(!v||v.message){hint.textContent=v?.message||'補助足を置ける範囲を選んでください。';return true;}
  const rows=edits(),i=index<0?rows.length:index;
  rows[i]=editOf(v);commit(rows,i);return true;
 }
 function cancel(){
  drag=null;ghost=null;toggle(false);render();
 }
 function draw(ctx,scale){
  if(adding)for(const track of f.tracks){
   if(track.left>=track.right)continue;
   const [a,b]=[track.left,track.right].map(u=>footStation(track,{u}));
   const at=foot=>{
    const r=foot.angle*Math.PI/180,t=f.footLength*.6;
    return [foot.start[0]+t*Math.cos(r),foot.start[1]+t*Math.sin(r)];
   };
   ctx.save();ctx.lineWidth=4/scale;ctx.setLineDash([9/scale,6/scale]);ctx.strokeStyle='#72f1b1';
   ctx.beginPath();ctx.moveTo(...at(a));ctx.lineTo(...at(b));ctx.stroke();ctx.restore();
  }
  if(ghost){
   ctx.save();ctx.translate(...ghost.start.slice(0,2));ctx.rotate(ghost.angle*Math.PI/180);
   ctx.fillStyle=ghost.message?'#ff6653dc':'#66edb7cf';ctx.fillRect(0,-ghost.width/2,ghost.length,ghost.width);ctx.restore();
  }
  if(!selection)return;
  ctx.save();
  const foot=footprint(),link=f.links[selection.index];
  if(foot){
   ctx.translate(...foot.start.slice(0,2));ctx.rotate(foot.angle*Math.PI/180);
  }else if(link){
   ctx.rotate(link.side*Math.PI/2);ctx.translate(link.from,link.tangent);
  }else{ctx.restore();return;}
  const length=foot?foot.length:link.to-link.from,width=foot?foot.width:f.width;
  ctx.lineWidth=3/scale;ctx.strokeStyle='#fff';ctx.strokeRect(0,-width/2,length,width);
  ctx.lineWidth=2/scale;ctx.strokeStyle='#14456c';ctx.setLineDash([5/scale,3/scale]);
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(length,0);ctx.stroke();ctx.restore();
 }
 for(const event of ['input','change'])values.addEventListener(event,e=>e.stopPropagation());
 values.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();q('[data-apply-foot]').click();}});
 q('[data-apply-foot]').onclick=()=>{
  if(busy()||!f||!footprint())return;
  const rows=edits(),i=selection.index;
  for(const key of ['length','width','u']){
   const el=field(key),exact=Number(el.dataset.exact);
   rows[i][key]=el.valueAsNumber===mm(exact)?exact:el.valueAsNumber;
  }
  commit(rows,i);
 };
 q('[data-delete-foot]').onclick=()=>{if(!busy()&&footprint())erase(selection.index);};
 reset.onclick=()=>commit(null,-1);
 add.onclick=()=>{if(!busy()){normal();toggle(!adding);select(null);}};
 zoom.onclick=()=>{full=!full;show();};
 q('[data-section-close]').onclick=()=>select(null);
 return {focus,draw,down,move,up,cancel,select,dragging:()=>!!drag,adding:()=>adding};
}
