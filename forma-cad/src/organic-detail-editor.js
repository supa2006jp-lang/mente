import {Vector3} from 'three';
import {organicView} from './organic-view.js';
import {organicProfile} from './organic-profile.js';
import {faceKnobs,dragFace,detailNames} from './organic-face.js';
import {combStroke,combUnit} from './organic-comb.js';
import {setFur} from './organic-pet-pose-panel.js';

const slider=(id,name,a,b,x,unit)=>'<label>'+name+'<input type="range" min="'+a+'" max="'+b+'" value="'+x+'" data-comb="'+id+'" step="'+(id==='width'?1:5)+'"><output data-unit="'+unit+'">'+x+unit+'</output></label>';
const instructions={brow:'上下で高さ、外側へ引くと眉尻が上がります。',lid:'上へ引くと目が開き、下へ引くと閉じます。',corner:'上へ引くと笑顔、下へ引くと困った顔になります。',puff:'外側へ引くとふっくら、内側へ戻すと小さくなります。'};
export function detailEditor(ui,mode,signal){
 const source=ui.read(),face=mode==='face';
 if(face)faceKnobs(source.s);
 let spec=structuredClone(source.s),mesh=source.mesh,viewer,gesture,working=false;
 if(!face&&!spec.fur)setFur(spec,'soft');
 const unit=face?1:combUnit(organicProfile(spec));
 const d=document.createElement('dialog');d.className='od-detail';d.setAttribute('aria-label',face?'表情の細部調整':'毛並みブラシ');
 const controls=face?
  '<p>顔の丸い印をドラッグします。両側が一緒に動きます。</p><div data-facial>'+Object.entries(detailNames).map(([k,label])=>'<button type="button" data-pick-knob="'+k+'">'+label+'</button>').join('')+'</div><p data-hint></p>':
  '<p>頬の外側・胴体・しっぽを、毛を流したい方向になぞります。</p>'+
  '<div><button type="button" data-reset-comb>手描きの毛並みを消す</button></div>'+
  slider('width','幅',4,26,12,'')+slider('length','長さ',30,175,115,'%')+slider('density','密度',0,200,115,'%')+
  '<small>密度を0%にすると、なぞった範囲の毛を除けます。目や服の下は保護されます。小さい毛束には「精細」がおすすめです。</small>';
 d.innerHTML='<header><strong>'+(face?'表情の細部調整':'毛並みブラシ')+'</strong><button type="button" data-quit>取り消す</button></header>'+
 '<section><svg data-line aria-hidden="true"></svg><div data-points></div></section><div class="od-side-controls">'+
 '<div class="od-angles"><button type="button" data-aim="draw" aria-pressed="true">'+(face?'表情を動かす':'とかす')+'</button><button type="button" data-aim="orbit">回して見る</button></div>'+
 '<div class="od-angles"><button type="button" data-angle="front">正面</button><button type="button" data-angle="side">右</button><button type="button" data-angle="back">背面</button><button type="button" data-angle="top">上</button></div>'+
 controls+'<p role="status" data-detail-note></p><footer><button type="button" data-detail-back disabled>1つ戻す</button>'+
 '<button type="button" data-detail-use disabled>作品に反映</button></footer></div>';
 ui.host.append(d);
 const el=sel=>d.querySelector(sel),panel=el('section'),points=el('[data-points]'),line=el('[data-line]'),note=el('[data-detail-note]');
 const back=el('[data-detail-back]'),apply=el('[data-detail-use]'),history=[];
 const abort=new AbortController();let draw=true,chosen='brow',closed=false;
 mesh={...mesh,inkMotion:source.info?.inkMotion};
 const active=()=>!closed&&!signal.aborted&&d.open&&ui.read().s===source.s;
 function close(){
  if(closed)return;
  closed=true;abort.abort();signal.removeEventListener('abort',close);
  viewer?.dispose();if(d.open)d.close();d.remove();
 }
 el('[data-quit]').onclick=close;
 d.oncancel=e=>{e.preventDefault();close();};
 d.onkeydown=d.oninput=d.onclick=d.onchange=e=>e.stopPropagation();
 const xy=e=>{const b=panel.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top];};
 function at(p){
  const v=new Vector3(...p).project(viewer.camera);
  return [(1+v.x)*panel.clientWidth/2,(1-v.y)*panel.clientHeight/2];
 }
 function pitch(){
  const c=viewer.camera;return (c.top-c.bottom)/c.zoom/panel.clientHeight;
 }
 function place(){
  if(!face||!draw||gesture||closed)return;
  const list=points.children;
  for(const b of list){
   const [x,y]=at(b.knob.p);b.style.left=x+'px';b.style.top=y+'px';
   b.dataset.active=String(b.knob.k===chosen);
  }
 }
 function choose(k){
  chosen=k;el('[data-hint]').textContent=detailNames[k]+'　'+instructions[k];
  for(const b of d.querySelectorAll('[data-pick-knob]'))b.setAttribute('aria-pressed',String(b.dataset.pickKnob===k));
  place();
 }
 function knobs(){
  if(!face)return;
  points.replaceChildren();
  for(const knob of faceKnobs(spec).knobs){
   const b=document.createElement('button');b.type='button';b.dataset.knob=knob.k;b.dataset.side=knob.sign;
   b.knob=knob;b.title=(knob.sign<0?'左':'右')+detailNames[knob.k];b.setAttribute('aria-label',b.title);
   b.onfocus=()=>choose(knob.k);
   b.onkeydown=e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
    if(!d||working)return;
    e.preventDefault();e.stopPropagation();
    revise(s=>dragFace(s,mesh,knob,d.map(n=>n*faceKnobs(s).width*.09)),detailNames[knob.k]).then(()=>{
     el('[data-knob="'+knob.k+'"][data-side="'+knob.sign+'"]')?.focus({preventScroll:true});
    });
   };
   points.append(b);
  }
  choose(chosen);
 }
 function aim(v,angle){
  draw=v;viewer.controls.enabled=!v;line.replaceChildren();
  for(const b of d.querySelectorAll('[data-aim]'))b.setAttribute('aria-pressed',String((b.dataset.aim==='draw')===draw));
  points.hidden=!v;line.hidden=!v;
  if(face&&v){
   const f=faceKnobs(spec);viewer.frame('front');viewer.focusPoint(f.center,Math.max(f.span,f.span*panel.clientHeight/panel.clientWidth),true);place();
  }else if(angle)viewer.frame(angle);
  panel.dataset.draw=String(draw);
 }
 function refresh(reset=false){
  viewer.show([mesh],reset,'front');viewer.painted(spec,mesh.inkMotion);
  knobs();if(reset)aim(true);
  back.disabled=!history.length;
  apply.disabled=JSON.stringify(spec)===JSON.stringify(source.s);
 }
 async function revise(change,title,undo=false,initial=false){
  if(!active()||working||gesture)return;
  working=true;d.setAttribute('aria-busy','true');panel.inert=true;el('.od-side-controls').inert=true;
  try{
   const next=undo?history.at(-1):structuredClone(spec);if(!next)return;
   if(!undo)change(next);
   note.textContent=title+'を立体に反映しています…';
   const result=await ui.preview(next,abort.signal);
   if(!active())return;
   if(undo)history.pop();else if(!initial){history.push(spec);if(history.length>24)history.shift();}
   spec=next;mesh={...result.outputs[0],inkMotion:result.info?.inkMotion};refresh();
   note.textContent=face?title+'を更新しました。':(spec.fur?.strokes?.length||0)+'本のブラシを適用。ドラッグして続けられます。';
  }catch(e){if(active())note.textContent=e.message||'少し短くドラッグしてください。';}
  finally{
   working=false;d.removeAttribute('aria-busy');panel.inert=false;el('.od-side-controls').inert=false;
   if(active())place();
  }
 }
 for(const b of d.querySelectorAll('[data-aim]'))b.onclick=()=>aim(b.dataset.aim==='draw');
 for(const b of d.querySelectorAll('[data-angle]'))b.onclick=()=>aim(!face||b.dataset.angle==='front',b.dataset.angle);
 for(const b of d.querySelectorAll('[data-pick-knob]'))b.onclick=()=>{choose(b.dataset.pickKnob);aim(true);};
 for(const b of d.querySelectorAll('[data-comb]')){
  b.oninput=()=>{
   const text=b.dataset.comb==='width'?+(b.value*unit).toFixed(1)+' mm':b.value+b.nextElementSibling.dataset.unit;
   b.nextElementSibling.textContent=text;b.setAttribute('aria-valuetext',text);
  };
  b.oninput();
 }
 const ring=([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="'+(el('[data-comb=width]').value*unit/(2*pitch()))+'" fill="#85fff833" stroke="#0d525e" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="'+(el('[data-comb=width]').value*unit/(2*pitch()))+'" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="4 3"/>';
 panel.onpointerleave=()=>{if(!gesture)line.replaceChildren();};
 if(!face)el('[data-reset-comb]').onclick=()=>revise(s=>{delete s.fur.strokes;},'毛並み');
 panel.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||!draw||gesture||working)return;
  const knob=e.target.closest('[data-knob]'),pos=xy(e);
  if(face&&!knob)return;
  const point=face?null:viewer.hit(pos);
  if(!face&&!point){note.textContent='立体の表面から描き始めます。';return;}
  e.preventDefault();panel.setPointerCapture(e.pointerId);
  if(knob)choose(knob.knob.k);
  gesture={id:e.pointerId,knob,start:pos,last:pos,points:[pos],hits:[point],scale:pitch()};
  if(knob)knob.dataset.held='true';
 };
 function move(e){
  const a=gesture;
  if(!a){if(!face&&draw&&!working&&e.pointerType!=='touch')line.innerHTML=ring(xy(e));return;}
  if(a.id!==e.pointerId)return;
  const p=xy(e);
  if(a.knob){
   a.knob.style.transform='translate(calc(-50% + '+(p[0]-a.start[0])+'px),calc(-50% + '+(p[1]-a.start[1])+'px))';
  }else{
   const dist=Math.hypot(...p.map((x,i)=>x-a.last[i]));
   if(dist<2||a.hits.length>=360)return;
   const n=Math.min(20,Math.ceil(dist/6));
   for(let j=1;j<=n;j++){
    const pos=a.last.map((x,i)=>x+(p[i]-x)*j/n),hit=viewer.hit(pos);
    if(hit){a.hits.push(hit);a.points.push(pos);}
   }
   const path=a.points.map(p=>p.join(',')).join(' ');
   line.innerHTML=ring(p)+'<polyline points="'+path+'" fill="none" stroke="#073f4a" stroke-width="6" stroke-linecap="round"/><polyline points="'+path+'" fill="none" stroke="#ffcd62" stroke-width="3"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="6" fill="#fcffbf" stroke="#145b63" stroke-width="2"/>';
  }
  a.last=p;
 }
 panel.onpointermove=move;
 function end(e,cancel){
  const a=gesture;if(!a||a.id!==e.pointerId)return;
  if(!cancel)move(e);
  gesture=null;line.replaceChildren();
  if(a.knob){a.knob.style.transform='';a.knob.dataset.held='false';}
  const [dx,dy]=a.last.map((x,i)=>x-a.start[i]);
  if(cancel||Math.hypot(dx,dy)<2){place();return;}
  if(face){
   const k=a.knob.knob;
   revise(s=>dragFace(s,mesh,k,[dx*a.scale,-dy*a.scale]),detailNames[k.k]);return;
  }
  const opts=Object.fromEntries([...d.querySelectorAll('[data-comb]')].map(b=>[b.dataset.comb,+b.value]));
  revise(s=>{const comb=combStroke(s,organicProfile(s),a.hits,opts);(s.fur.strokes??=[]).push(comb);},'毛並み');
 }
 panel.onpointerup=e=>end(e,false);
 panel.onpointercancel=panel.onlostpointercapture=e=>end(e,true);
 back.onclick=()=>revise(null,'直前の形',true);
 apply.onclick=()=>{
  if(!active()||working||ui.unavailable())return;
  close();ui.operation(s=>{for(const k of Object.keys(s))delete s[k];Object.assign(s,spec);},true);
 };
 try{
  d.showModal();signal.addEventListener('abort',close,{once:true});
  viewer=organicView(panel,{inspect:true});viewer.watch(place);
  refresh(true);
  if(!face&&!source.s.fur)revise(()=>{},'ふんわりした毛',false,true);
 }catch(e){close();throw e;}
}
