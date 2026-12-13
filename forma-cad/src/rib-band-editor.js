import {bedInspector} from './rib-foot-editor.js';
// Bands are stored in the local frame of each part and side. Both the
// arrows on the plan and pointer hits use the same transform as the mesh.
function local(frame,side,x,y){
 const dx=x-frame.anchor[0],dy=y-frame.anchor[1];
 switch((frame.direction/90+side)%4){
  case 0:return [dx,dy];
  case 1:return [dy,-dx];
  case 2:return [-dx,-dy];
  case 3:return [-dy,dx];
 }
}
function inFrame(ctx,f,side,draw){
 ctx.save();
 ctx.translate(f.anchor[0],f.anchor[1]);
 ctx.rotate((f.direction+side*90)*Math.PI/180);
 draw();ctx.restore();
}
function entries(a){
 if(a.groups)return a.addRibs===false?[]:a.groups.flatMap(g=>(g.firstLayerParts||[]).map(part=>({...part,plate:g.plate,offset:a.plates[g.plate].offset})));
 return (a.parts||[{target:a.firstLayer?.target,analysis:a}]).filter(p=>p.analysis.firstLayer).map(p=>({target:p.target,firstLayer:p.analysis.firstLayer}));
}
export function ribBandEditor(view,drawContact,bodyName,onChange){
 const q=s=>view.querySelector(s),canvas=q('[data-bed-plan]'),ctx=canvas.getContext('2d');
 const select=q('[data-band-part]'),hint=q('[data-band-hint]'),remove=q('[data-band-delete]'),reset=q('[data-band-auto]');
 const plan=document.createElement('canvas');plan.width=canvas.width;plan.height=canvas.height;
 const back=plan.getContext('2d');
 let rows=[],current,frame,meshes,aidMeshes,scale=1,drag=null,busy=false,deleting=false;
 const inspector=bedInspector(view,{apply,render,busy:()=>busy||!frame,normal:()=>mode(false)});
 const localPoint=pt=>{
  const [x,y]=local(frame,0,pt.x,pt.y);
  return {x,y,slop:pt.slop};
 };
 function mode(value){
  deleting=value;
  remove.setAttribute('aria-pressed',String(value));
  remove.textContent=value?'削除を終了':'帯を削除';
  hint.textContent=value?'削除する帯をクリックしてください。':'帯や補助足をクリックで断面表示、ドラッグで移動。点線内をクリックで帯を追加。';
  canvas.style.cursor=value?'pointer':'crosshair';
 }
 function render(ghost){
  if(!frame)return;
  ctx.save();ctx.resetTransform();ctx.drawImage(plan,0,0);ctx.restore();
  for(const lane of frame.lanes)inFrame(ctx,frame,lane.side,()=>{
   ctx.strokeStyle='rgba(153,228,255,.8)';ctx.lineWidth=1.6/scale;ctx.setLineDash([6/scale,5/scale]);
   ctx.strokeRect(lane.from,lane.left,lane.to-lane.from,lane.right-lane.left);
  });
  for(const foot of frame.feet||[])inFrame(ctx,frame,0,()=>{
   ctx.translate(foot.start[0],foot.start[1]);ctx.rotate(foot.angle*Math.PI/180);
   ctx.strokeStyle='#194845';ctx.lineWidth=2.6/scale;
   ctx.beginPath();ctx.moveTo(foot.length*.54,0);ctx.lineTo(foot.length*.84,0);ctx.stroke();
  });
  for(const cut of frame.notches||[])inFrame(ctx,frame,0,()=>{
   ctx.translate(cut.at[0],cut.at[1]);ctx.rotate(cut.angle*Math.PI/180);
   ctx.fillStyle='#ff816e';
   for(const sign of [1,-1]){
    ctx.beginPath();ctx.moveTo(0,sign*cut.neck/2);ctx.lineTo(-3.6/scale,sign*(cut.neck/2+5/scale));
    ctx.lineTo(3.6/scale,sign*(cut.neck/2+5/scale));ctx.closePath();ctx.fill();
   }
  });
  for(const b of frame.braces)inFrame(ctx,frame,b.side,()=>{
   ctx.fillStyle='#995328';ctx.fillRect(b.from,b.tangent-b.width/2,b.to-b.from,b.width);
   const x=b.from+.35;
   ctx.lineWidth=4/scale;ctx.strokeStyle='#ff5555';
   ctx.beginPath();ctx.moveTo(x,b.tangent-frame.width/2-2/scale);ctx.lineTo(x,b.tangent+frame.width/2+2/scale);ctx.stroke();
  });
  for(const link of frame.links)inFrame(ctx,frame,link.side,()=>{
   const center=frame.braces.some(b=>b.side===link.side&&b.tangent===link.tangent)?link.from+(link.to-link.from)*.3:(link.from+link.to)/2;
   ctx.beginPath();ctx.arc(center,link.tangent,7/scale,0,Math.PI*2);
   ctx.fillStyle=deleting?'#c43736':'#173149';ctx.fill();ctx.lineWidth=2.5/scale;ctx.strokeStyle='#fff';ctx.stroke();
  });
  inFrame(ctx,frame,0,()=>inspector.draw(ctx,scale));
  if(ghost)inFrame(ctx,frame,ghost.side,()=>{
   ctx.fillStyle=ghost.invalid?'#ff625dcc':'#7ce7c8cc';
   ctx.fillRect(ghost.from,ghost.tangent-frame.width/2,ghost.to-ghost.from,frame.width);
  });
 }
 function focus(){
  current=rows.find(r=>r.target===select.value)||rows[0];drag=null;
  const f=current.firstLayer,off=current.offset||[0,0,0];
  frame={...f,anchor:f.anchor.map((x,i)=>x+off[i])};
  const bounds=rows.length>1?f.bounds.map(pt=>pt.map((x,i)=>x+off[i])):null;
  drawContact(plan,meshes,aidMeshes,bounds);
  ctx.setTransform(back.getTransform());scale=ctx.getTransform().a;
  const note=['帯 '+f.count+'本'+(f.manual?'（手動）':'（自動）')];
  if(f.mouseEars)note.push(f.ears.length?'円 '+f.ears.length+'枚':'円を置ける接地辺なし');
  if(f.diagonalBraces)note.push('斜め補強 '+f.braces.length+'本');
  if(f.oppositeFeet)note.push('補助足 '+f.feet.length+'本');
  if(f.releaseNotches)note.push('切れ込み '+f.notches.length+'か所');
  const cut=q('[data-band-cut]');
  const details=[];
  if(f.oppositeFeet&&!f.feet.length&&!f.manualFeet)details.push('片側が空き、補助足が収まる接地辺はありません。');
  if(f.releaseNotches)details.push(f.notches.length?'赤い三角は切れ込みです。':'切れ込みを入れる余裕がありません。');
  if(f.braces.length)details.push('赤線は印刷後に切り離す先端です。');
  if(f.diagonalBraces&&f.braces.length<f.count)details.push('余裕のない帯は斜め補強を省きます。');
  cut.hidden=!details.length;cut.textContent=details.join('');
  const advice=f.advice;
  q('[data-bed-advice]').hidden=!advice;
  if(advice){
   const matched=f.mouseEars&&f.ears.length>0&&f.ears.every(e=>e.diameter===advice.diameter)&&f.count===advice.bands.length&&advice.bands.every(b=>f.links.some(link=>link.side===b.side&&Math.abs(link.tangent-b.tangent)<.001));
   q('[data-bed-reason]').textContent='接地辺 '+advice.edgeLength+' mm・高さ '+advice.bodyHeight+' mm からの提案';
   q('[data-bed-values]').textContent='帯 '+advice.bands.length+'本 ／ 円の直径 '+advice.diameter+' mm';
   q('[data-use-advice]').hidden=matched;
   q('[data-bed-note]').textContent=matched?'提案と同じ設定です。帯はドラッグで微調整できます。':'適用すると、この部品の帯を並べ直し、両端に円を付けます。';
  }
  q('[data-band-count]').textContent=note.join(' ／ ');
  reset.hidden=!f.manual;
  mode(false);inspector.focus(frame);render();
 }
 select.oninput=e=>{e.stopPropagation();focus();};
 select.onchange=e=>e.stopPropagation();
 function preview(result){
  rows=result?entries(result.analysis).filter(r=>r.firstLayer?.lanes?.length):[];
  frame=null;drag=null;view.hidden=!rows.length;
  meshes=result?.outputs;aidMeshes=result?.analysis?.ribPreviews??result?.ribPreviews??(result?.ribPreview?[result.ribPreview]:[]);
  if(!rows.length)return;
  const last=select.value;
  select.replaceChildren(...rows.map(r=>new Option((r.plate!=null?'P'+(r.plate+1)+'　':'')+bodyName(r.target),r.target)));
  if(rows.some(r=>r.target===last))select.value=last;
  select.closest('label').hidden=rows.length===1;
  focus();
 }
 function point(e){
  const r=canvas.getBoundingClientRect(),screen=new DOMPoint((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height);
  const {x,y}=screen.matrixTransform(ctx.getTransform().inverse());
  return {x,y,slop:5*canvas.width/r.width/scale};
 }
 function hit({x,y,slop}){
  let index=-1,best=Infinity;
  frame.links.forEach((l,i)=>{
   const [u,v]=local(frame,l.side,x,y),distance=Math.hypot(Math.max(l.from-u,0,u-l.to),v-l.tangent);
   if(distance<=Math.max(frame.width/2,slop)&&distance<best){index=i;best=distance;}
  });
  return index;
 }
 function candidate({x,y,slop},index,offset=0){
  const link=frame.links[index];
  let choice,best=Infinity;
  for(const lane of frame.lanes){
   if(link&&lane.side!==link.side)continue;
   const [u,v]=local(frame,lane.side,x,y);
   const tangent=Math.min(lane.right,Math.max(lane.left,Math.round((v-offset)*10)/10));
   const distance=Math.hypot(Math.max(lane.from-u,0,u-lane.to),v-offset-tangent);
   if((!link&&distance>slop)||distance>=best)continue;
   best=distance;
   const invalid=frame.links.some((other,i)=>i!==index&&other.side===lane.side&&Math.abs(other.tangent-tangent)<frame.minSpacing-1e-6);
   choice={...lane,tangent,invalid};
  }
  return choice;
 }
 async function apply(rows,patch){
  if(busy||!frame)return;
  busy=true;hint.textContent='接地を確認中…';
  try{await onChange(current,rows,patch);}
  catch(e){hint.textContent=e.message;}
  finally{busy=false;}
 }
 const positions=()=>frame.links.map(({side,tangent})=>({side,tangent}));
 function erase(index){
  if(index<0||frame.count===1){hint.textContent=index<0?'帯の上を選んでください。':'最後の1本です。すべて外すには第1層の接続をオフにしてください。';return;}
  const next=positions();next.splice(index,1);apply(next);
 }
 remove.onclick=()=>{if(!busy&&frame){inspector.cancel();mode(!deleting);render();}};
 reset.onclick=()=>apply(null);
 q('[data-use-advice]').onclick=()=>{
  const a=frame?.advice;
  if(a)apply(a.bands,{mouseEars:true,earDiameter:a.diameter});
 };
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerdown=e=>{
  if(busy||!frame||drag||!e.isPrimary||![0,2].includes(e.button))return;
  e.preventDefault();
  const pt=point(e),index=hit(pt),link=frame.links[index];
  if(!deleting&&inspector.down(e,localPoint(pt)))return;
  if(deleting||e.button===2){erase(index);return;}
  const offset=link?local(frame,link.side,pt.x,pt.y)[1]-link.tangent:0;
  drag={index,offset,id:e.pointerId,start:e.clientY,startX:e.clientX};
  canvas.setPointerCapture(e.pointerId);
  canvas.style.cursor=link?'grabbing':'crosshair';
 };
 canvas.onpointermove=e=>{
  if(!frame||busy||!e.isPrimary||deleting)return;
  const pt=point(e);
  if(!drag&&inspector.move(e,localPoint(pt)))return;
  if(!drag){canvas.style.cursor=hit(pt)>=0?'grab':'crosshair';return;}
  const c=candidate(pt,drag.index,drag.offset);render(c);
  hint.textContent=!c?'点線の範囲に置いてください。':c.invalid?'隣の帯に近すぎます。':'支持側 '+(c.side+1)+'　中心から '+c.tangent.toFixed(1)+' mm';
 };
 canvas.onpointerup=e=>{
  if(!frame||inspector.up(e,localPoint(point(e))))return;
  if(!drag||e.pointerId!==drag.id)return;
  const {index,offset,start,startX}=drag;drag=null;
  canvas.releasePointerCapture(e.pointerId);mode(false);render();
  if(index>=0&&Math.hypot(start-e.clientY,startX-e.clientX)<3){inspector.select('band',index);return;}
  const c=candidate(point(e),index,offset);
  if(!c||c.invalid){hint.textContent=!c?'点線の範囲に置いてください。':'隣の帯に近すぎます。位置をずらしてください。';return;}
  const next=positions();
  next[index<0?next.length:index]={side:c.side,tangent:c.tangent};
  apply(next);
 };
 canvas.onpointerleave=()=>{if(frame&&!inspector.dragging()&&inspector.adding())render();};
 canvas.onlostpointercapture=()=>{if(inspector.dragging()){inspector.cancel();mode(false);}if(drag){drag=null;mode(false);render();}};
 return preview;
}
