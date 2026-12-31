import {Vector3,Box3} from 'three';
import {drawOutline} from './organic-clay-outline.js';
import {measureWindow} from './organic-clay-dimension.js';
import {measureFields,measureControls,outlineOverlay,transformGrip,gripMotion} from './organic-clay-controls.js';
import {clayHit,clayView,onScreen} from './organic-clay-view.js';
import {clayBrush,skinVolume} from './organic-clay.js';
import {paintPair,readGestures,surfaceData} from './organic-brush.js';
import {organicProfile} from './organic-profile.js';
import {retainMask,brushMask} from './organic-mask.js';
import {trackInks} from './organic-ink-motion.js';
import {attachLayer} from './organic-follow.js';

const names={pull:'輪郭をつかむ',outline:'輪郭を描き直す',grip:'変形つまみ',measure:'寸法を指定',press:'押し込む',puff:'ふくらます',smooth:'滑らかに',sharpen:'くっきり'};
const tips={outline:'ふちに沿って、変えたい輪郭を一筆で描きます。線の両端は元の輪郭に寄せてください。',grip:'表面をクリックし、移動・回転・拡縮のつまみをドラッグ。半径で範囲を決めます。Shiftで微調整。',measure:'変えたい部分をドラッグで囲みます。奥まで選択するので別の方向も確認してください。半径は枠の外のなじませ幅です。',pull:'形のふちや表面をつかんで、動かしたい方向へドラッグします。',press:'頬などをクリックするとくぼみます。体積を保つと周囲がふくらみます。',puff:'お腹などをクリックすると、表面がふくらみます。',smooth:'丸めたい部分をクリックします。広い面には半径を大きくします。',sharpen:'耳の先などをクリックすると、近くの凹凸が際立ちます。半径は小さめがおすすめです。'};
const buttons=Object.entries(names).map(([k,n])=>'<button type="button" data-clay="'+k+'">'+n+'</button>').join('');

export function editClay(ui,signal){
 const source=ui.read(),s=source.s;
 const shape=organicProfile(s),mask=brushMask(s,shape);
 const guards=[...shape.guards,...mask?[mask]:[]];
 let mesh=source.mesh;
 const span=new Box3().setFromArray(mesh.vertices).getSize(new Vector3());
 const size=Math.max(span.x,span.y,span.z);
 const min=Math.min(250,Math.max(.5,Math.ceil((mesh.pitch||size*.01)*2)/2));
 const max=Math.min(1000,Math.ceil(Math.max(min*2,size*.62)));
 const radius=Math.max(min,Math.min(max,Math.round(size*.18*2)/2));
 const panel=document.createElement('dialog');panel.className='od-detail od-clay';panel.setAttribute('aria-label','輪郭を4画面で編集');
 panel.innerHTML='<header><strong>輪郭を4画面で編集</strong><label class="oc-link"><input type="checkbox" data-link checked>4画面の十字</label><button type="button" data-quit>取り消す</button></header>'+
  '<section aria-label="4つの角度から形を編集"></section><div class="od-side-controls">'+
  '<div class="oc-palette">'+buttons+'</div><p data-tip></p>'+
  measureFields+'<label>半径<input type="range" min="'+min+'" step=".5" max="'+max+'" value="'+radius+'" data-radius><output></output></label>'+
  '<label>強さ<input type="range" min="5" step="5" max="100" value="75" data-power><output></output></label>'+
  '<label class="oc-check"><input type="checkbox" data-volume checked>体積を保つ</label>'+
  '<label class="oc-check"><input type="checkbox" data-mirror>左右一緒に加工</label>'+
  '<div class="oc-gauge"><strong>本体の体積</strong><output data-size></output><small>開始時からの変化</small><span data-diff></span></div>'+
  '<p role="status"></p><div class="od-angles"><button type="button" data-fit>全体表示</button><button type="button" data-back>戻す</button><button type="button" data-ahead>やり直す</button></div>'+
  '<small>各画面の名前を押すと拡大します。ホイールで拡大縮小、右ドラッグで移動。立体は余白をドラッグして回転します。</small>'+
  '<footer><button type="button" data-detail-use disabled>作品に反映</button></footer></div>';
 ui.host.append(panel);
 const el=q=>panel.querySelector(q),r=el('[data-radius]'),power=el('[data-power]'),stage=el('section'),note=el('[role=status]'),side=el('.od-side-controls');
 const previous=el('[data-back]'),next=el('[data-ahead]'),apply=el('[data-detail-use]');
 const abort=new AbortController(),base=Math.abs(skinVolume(mesh));
 const states=[{mesh,info:source.info}],steps=[];
 let view,grip,measure,step=0,boxed=null,action='pull',pending=false,closed=false,drag=null,frame=0,hover=null;
 const active=()=>!closed&&panel.open&&!signal.aborted&&s===ui.read().s;
 function close(){
  if(closed)return;
  closed=true;abort.abort();signal.removeEventListener('abort',close);cancelAnimationFrame(frame);
  view?.dispose();panel.close();panel.remove();
 }
 panel.oninput=panel.onchange=panel.onclick=e=>e.stopPropagation();
 panel.oncancel=e=>{e.preventDefault();if(drag)stop(null,true);else if(boxed||grip?.visible)clearTool();else close();};
 el('[data-quit]').onclick=close;
 signal.addEventListener('abort',close,{once:true});
 panel.showModal();
 try{view=clayView(stage);}catch(e){close();throw e;}
 const canvas=view.canvas,overlay=outlineOverlay();
 el('[data-link]').onchange=e=>{stage.dataset.cross=String(e.target.checked);};
 stage.dataset.cross='true';
 const check=el('[data-volume]'),twin=el('[data-mirror]');
 const resetMesh=()=>{view.live(mesh.vertices);present(mesh);};
 function clearTool(){
  if(boxed){resetMesh();boxed=null;}
  overlay.clear();grip.clear();measure.clear();view.cursor(null);hover=null;
  note.textContent='';sync();
 }
 function previewMeasure(stroke,span,ratio){
  if(!boxed)return;
  if(!stroke){
   boxed.preview=null;resetMesh();
   note.textContent=Number.isFinite(ratio)&&(ratio<.25-1e-7||ratio>3+1e-7)?'一度に指定できる寸法は元の25〜300%です。':
    '枠の中の幅・奥行・高さを「方向」で選び、目標を入力します。';sync();return;
  }
  stroke.radius=+r.value;
  const g={stroke,data:boxed.data};
  try{
   readGestures([stroke]);
   g.result=paintPair(mesh,stroke,s,guards,g.data,shape.floor);
   view.live(g.result.vertices);present(g.result);
   boxed.preview=g;
   note.textContent=Number(span.toFixed(3))+' → '+stroke.clay.target+' mm　「この寸法に変更」で形を確認します。';
  }catch(e){boxed.preview=null;resetMesh();note.textContent=e.message;}
  sync();
 }
 measure=measureControls(el,previewMeasure,()=>{
  if(!boxed?.preview)return;
  const g=boxed.preview;clearTool();finish(g);
 },clearTool);
 grip=transformGrip(view,()=>+r.value,(e,kind,{p,hit})=>{
  if(drag||pending)return;
  cancelAnimationFrame(frame);frame=0;hover=null;
  const {x,y}=view.locate(e,p);
  const stroke=startStroke(hit,kind);
  drag={id:e.pointerId,kind,x,y,dx:0,dy:0,hit,p,stroke,data:surfaceData(mesh)};
  canvas.setPointerCapture(e.pointerId);view.lock(e.pointerId);sync();
 });
 view.watch(()=>{
  if(boxed){
   const {p,start,end}=boxed;
   const toScreen=q=>{const v=q.clone().project(p.camera);return [(v.x+1)*p.width/2,(1-v.y)*p.height/2];};
   overlay.draw(p,[toScreen(start),toScreen(end)],true);
  }
  grip.draw();
 });
 const present=v=>{
  const volume=Math.abs(skinVolume(v)),diff=base?100*(volume/base-1):0;
  el('[data-size]').textContent=(volume/1000).toLocaleString('ja-JP',{maximumFractionDigits:3})+' cm³';
  el('[data-diff]').textContent=(diff>.0005?'+':'')+(Math.abs(diff)<.0005?0:diff).toFixed(3)+'%';
 };
 function sync(){
  previous.disabled=!step;next.disabled=step>=steps.length;apply.disabled=!step||!!boxed?.preview;
  side.inert=pending||!!drag;stage.inert=pending;panel.setAttribute('aria-busy',String(pending));
 }
 function show(i){
  clearTool();step=i;mesh=states[step].mesh;
  view.show(mesh,s,states[step].info?.inkMotion);view.cursor(null);present(mesh);sync();
 }
 function choose(k){
  clearTool();action=k;
  power.parentElement.hidden=k==='measure'||k==='grip';
  check.parentElement.hidden=k==='measure'||k==='outline';
  twin.parentElement.hidden=k==='measure';
  el('[data-tip]').textContent=tips[k];
  for(const b of panel.querySelectorAll('[data-clay]'))b.setAttribute('aria-pressed',String(k===b.dataset.clay));
 }
 for(const b of panel.querySelectorAll('[data-clay]'))b.onclick=()=>choose(b.dataset.clay);
 for(const slider of [r,power]){
  slider.oninput=()=>{
   if(slider===r){grip.draw();if(boxed)measure.update();}
   const label=slider.value+(slider===r?' mm':'%');
   slider.nextElementSibling.textContent=label;slider.setAttribute('aria-valuetext',label);
  };slider.oninput();
 }
 const travel=i=>{if(!pending&&!drag&&states[i]){show(i);note.textContent=step+' 回目の形';}};
 previous.onclick=()=>travel(step-1);next.onclick=()=>travel(step+1);
 panel.onkeydown=e=>e.stopPropagation();
 // The browser can move focus back to body while inputs are inert for a
 // validation pass. Keep shortcuts in the modal even after a canvas drag.
 window.addEventListener('keydown',e=>{
  if(!active()||e.isComposing)return;
  if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
   e.preventDefault();e.stopImmediatePropagation();travel(step+(e.key.toLowerCase()==='z'&&!e.shiftKey?-1:1));
  }
 },{capture:true,signal:abort.signal});
 el('[data-fit]').onclick=()=>{view.cursor(null);view.fit();};
 apply.onclick=()=>{
  if(!active()||pending||drag||!step)return;
  const list=steps.slice(0,step);
  close();
  ui.operation(o=>{(o.surface??=[]).push(...list);},true);
 };
 function prepared(stroke){
  attachLayer(shape,stroke);trackInks(s,{},stroke);retainMask(s,stroke);return stroke;
 }
 function startStroke(hit,kind=action){
  const name=names[kind]||{turn:'回転',move:'移動',resize:'拡縮'}[kind];
  const stroke={brush:clayBrush(kind),name:'輪郭 ・ '+name,clay:{action:kind,keep:check.checked},
   strength:action==='grip'?1:+power.value/100,radius:+r.value,mirror:twin.checked,path:[[...hit.point.toArray(),...hit.normal.toArray()]],reproject:true};
  if(kind==='pull'||kind==='move')stroke.delta=[0,0,0];
  return prepared(stroke);
 }
 async function finish(g){
  if(!g.result?.moved){view.live(mesh.vertices);present(mesh);note.textContent='変形できませんでした。半径を広げるか、保護範囲を確認してください。';return;}
  pending=true;sync();note.textContent='面の重なりと変形量を確認中…';
  try{
   const surface=[...s.surface||[],...steps.slice(0,step),g.stroke];readGestures(surface);
   const result=await ui.preview({...s,surface},abort.signal);
   if(!active())return;
   const after=result.outputs[0],info=result.info,old=states[step].info;
   if(!after||info?.jointError||info?.keyError)throw Error(info?.jointError||info?.keyError||'表面を更新できません。');
   if((info?.finish?.unchanged||0)>(old?.finish?.unchanged||0))throw Error('範囲に加工できる面がありません。半径か位置を変えてください。');
   steps.splice(step,steps.length,g.stroke);states.splice(step+1,states.length,{mesh:after,info});show(step+1);
   const scale=info?.finish?.clayScale,actual=info?.finish?.measuredMm;
   if(g.stroke.clay?.action==='measure'&&Number.isFinite(actual)){
    const target=g.stroke.clay.target;
    note.textContent=step+' 回目 ・ '+Number(actual.toFixed(3))+' mm に変更しました。'+(Math.abs(actual-target)>.001?'目標は '+target+' mm です。保護範囲・床・面の折り返しを考慮して制限しました。':'');
    return;
   }
   note.textContent=scale<1?'面の折り返しを防ぐため、変形を'+(100*scale).toFixed(1)+'%に抑えました。':step+' 回の操作を確認しました。'+(g.clipped?'半径に合わせて輪郭の移動量を一部制限しました。':'続けて別の場所も直せます。');
  }catch(e){if(active()){show(step);note.textContent=e.message;}}
  finally{pending=false;if(active())sync();}
 }
 function preview(){
  const g=drag;
  if(g?.line){overlay.draw(g.p,g.line,g.kind==='measure');return;}
  if(!g?.stroke)return;
  const {stroke,p,hit,dx,dy}=g,delta=onScreen(p.camera,dx,dy,p.mm);
  const liveGrip=action==='grip'&&gripMotion(g,g.slow);
  if(action==='pull')stroke.delta=delta.clampLength(0,stroke.radius*1.25).toArray();
  const changed=paintPair(mesh,stroke,s,guards,g.data,shape.floor);
  g.result=changed;view.live(changed.vertices);present(changed);
  const point=hit.point.clone();
  if(liveGrip){
   point.lerp(liveGrip.point,changed.factor||1);
   note.textContent=liveGrip.text+' ・ 離すと確認、Escで取り消し';
  }
  if(action==='pull'){
   point.addScaledVector(delta,stroke.strength*(changed.factor||1));
   note.textContent=(hit.outline?'輪郭':'表面')+'を移動中 ・ 離すと確認、Escで取り消し';
  }
  view.cursor(point,stroke.radius);
 }
 function flush(){
  frame=0;
  if(drag)return preview();
  if(hover&&!pending&&!grip.visible&&!boxed){
   const {p,x,y}=hover,at=clayHit(mesh,p.camera,x,y,p.width,p.height,['pull','outline','grip'].includes(action)?8:0);
   canvas.style.cursor=at||['measure','outline'].includes(action)?'crosshair':p.index===3?'grab':'move';
   view.cursor(at?.point,action==='measure'?0:+r.value);
  }
 }
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onwheel=e=>{
  e.preventDefault();if(pending||drag)return;
  const {p,x,y}=view.locate(e);view.cursor(null);hover=null;view.zoom(p,x,y,Math.exp(-clampWheel(e.deltaY)*.0015));
 };
 canvas.onpointerdown=e=>{
  if(pending||drag||!e.isPrimary)return;
  e.preventDefault();cancelAnimationFrame(frame);frame=0;hover=null;
  const {p,x,y}=view.locate(e),left=e.button===0&&!e.shiftKey;
  if(left&&['measure','outline'].includes(action)){
   clearTool();drag={id:e.pointerId,x,y,dx:0,dy:0,p,kind:action,line:[[x,y]]};
   canvas.setPointerCapture(e.pointerId);view.lock(e.pointerId);sync();
   note.textContent=action==='measure'?'範囲を選択中 ・ 離すと寸法を表示':'新しい輪郭を描画中 ・ 離すと形を確認';
   return;
  }
  if(left&&action==='grip')clearTool();
  const hit=left&&clayHit(mesh,p.camera,x,y,p.width,p.height,['pull','grip'].includes(action)?10:0);
  if(action==='grip'&&hit){grip.show(p,hit);note.textContent='移動は上下左右、回転は円周、拡縮は左右にドラッグします。';return;}
  if(boxed&&p.index===3&&left)clearTool();
  drag={id:e.pointerId,x,y,p,hit,dx:0,dy:0,orbit:!hit&&p.index===3&&!e.shiftKey&&e.button===0};
  canvas.setPointerCapture(e.pointerId);view.lock(e.pointerId);sync();view.cursor(null);
  if(hit){drag.stroke=startStroke(hit);drag.data=surfaceData(mesh);preview();}
 };
 function move(e){
  const g=drag;if(!g||e.pointerId!==g.id)return;
  const {x,y}=view.locate(e,g.p),dx=x-g.x,dy=y-g.y;
  g.slow=e.shiftKey;
  if(g.line){
   const row=g.line.at(-1);
   if(g.kind==='measure')g.line[1]=[x,y];
   else if(Math.hypot(x-row[0],y-row[1])>=1){
    if(g.line.length>=1024)g.line=g.line.filter((_,i)=>!(i%2));
    g.line.push([x,y]);
   }
  }else if(g.orbit)view.orbit(dx-g.dx,dy-g.dy);
  else if(!g.hit)view.pan(g.p,dx-g.dx,dy-g.dy);
  g.dx=dx;g.dy=dy;
 }
 canvas.onpointermove=e=>{
  if(pending)return;
  if(drag)move(e);else hover=view.locate(e);
  if(!frame)frame=requestAnimationFrame(flush);
 };
 canvas.onpointerleave=()=>{hover=null;if(!drag&&!grip.visible)view.cursor(null);};
 function stop(e,cancel=false){
  if(!drag||e&&drag.id!==e.pointerId)return;
  const g=drag;cancelAnimationFrame(frame);frame=0;
  if(!cancel){move(e);preview();}
  drag=null;view.lock(-1);canvas.releasePointerCapture(g.id);view.cursor(null);sync();
  if(g.line){
   overlay.clear();
   if(cancel){note.textContent='操作を取り消しました。';return;}
   try{
    if(g.kind==='measure'){
     const {p,x,y,dx,dy}=g,range=measureWindow(mesh,p,x,y,x+dx,y+dy);
     prepared(range.stroke);
     const at=(u,v)=>new Vector3(2*u/p.width-1,1-2*v/p.height,0).unproject(p.camera);
     boxed={data:surfaceData(mesh),p,start:at(x,y),end:at(x+dx,y+dy)};
     overlay.draw(p,g.line,true);measure.show(range,p);
    }else{
     const {stroke,clipped}=drawOutline(mesh,g.p,g.line,+r.value,+power.value,twin.checked);
     prepared(stroke);
     const result=paintPair(mesh,stroke,s,guards,undefined,shape.floor);
     view.live(result.vertices);present(result);finish({stroke,result,clipped});
    }
   }catch(e){clearTool();note.textContent=e.message;}
   return;
  }
  if(!g.hit){grip.draw();return;}
  if(action==='grip')grip.clear();
  if(cancel||['pull','grip'].includes(action)&&Math.hypot(g.dx,g.dy)<1){
   view.live(mesh.vertices);present(mesh);note.textContent=cancel?'操作を取り消しました。':tips[action];return;
  }
  finish(g);
 }
 canvas.onpointerup=e=>stop(e);canvas.onpointercancel=canvas.onlostpointercapture=e=>stop(e,true);
 show(0);choose('pull');view.fit();
}
const clampWheel=n=>Math.max(-480,Math.min(480,n));
