import {restorePose} from './organic-pose-library.js';
import {travelPath,travelAlerts} from './organic-pose-travel.js';

export function posePlayer(node,parts,feet,spec,service,{read,lock,frame,apply,close,payload}){
 node.innerHTML='<strong>ポーズをつなぐ</strong><small>保存した姿勢を順に再生します。閉じると元の姿勢に戻ります。</small>'+
  '<div data-show-player hidden>'+
   '<div class="om-options"><button type="button" data-play>再生</button><label>一区間<select data-speed><option value="1">1秒</option><option value="2" selected>2秒</option><option value="4">4秒</option></select></label>'+
   '<label class="om-option"><input type="checkbox" data-repeat>繰り返す</label></div>'+
   '<b data-between></b><div data-track></div><input data-time aria-label="再生位置" type="range" min="0" step="any" value="0">'+
   '<label class="om-option"><input type="checkbox" data-auto-pause checked>接触・転倒の恐れで一時停止</label>'+
   '<p data-instant></p><div class="om-options"><button type="button" data-next-risk>次の注意点</button>'+
   '<button type="button" data-take-frame>この姿勢を使う</button></div>'+
  '</div><p data-scan-note role="status"></p>'+
  '<div data-travel-options><div class="om-options"><button type="button" data-check-travel>途中を検査して再生</button>'+
   '<button type="button" data-cancel-travel hidden>検査中止</button></div>'+
   '<details data-order><summary>再生順を変更</summary><div data-track-list></div>'+
   '<div class="om-options"><select aria-label="追加するポーズ" data-which></select><button type="button" data-add-frame>追加</button></div></details>'+
   '<small>各関節は最大1°、腰は最大1 mm刻みで確認します。点検した時点の目安で、連続した動作の保証ではありません。</small></div>';
 const q=s=>node.querySelector(s),play=q('[data-play]'),seek=q('[data-time]'),track=q('[data-track]'),note=q('[data-scan-note]');
 const check=q('[data-check-travel]'),cancel=q('[data-cancel-travel]'),source=q('[data-which]'),order=q('[data-order]'),list=q('[data-track-list]');
 const player=q('[data-show-player]'),next=q('[data-next-risk]'),instant=q('[data-instant]');
 let active=false,checking=false,original,choices,sequence,path,frames,alerts,current,raf=0,start;
 const pause=()=>{cancelAnimationFrame(raf);raf=0;play.textContent='再生';};
 function move(t){
  const n=path.end;
  t=Math.min(n,Math.max(0,t));
  seek.value=t;
  const i=Math.min(n-1,Math.floor(t)),s=path.segments[i];
  q('[data-between]').textContent=s.a.name+' → '+s.b.name+'　'+Math.round((t-i)*100)+'%';
  current=s.at(t-i);
  let lo=0,hi=frames.length-1;
  while(lo+1<hi){const k=(lo+hi)>>1;if(frames[k].t<=t)lo=k;else hi=k;}
  const hit=frames[t-frames[lo].t<=frames[hi].t-t?lo:hi];
  const r=frame(current);
  const status=(!r.stable?'転倒の恐れ':r.angle<6?'余裕小':'接地範囲内')+
   (r.margin==null?'':' ・ 余裕 '+Number(r.margin.toFixed(2))+' mm');
  instant.textContent=status+'。'+(hit.hits.length?'接触候補　'+hit.hits.join('、'):'近くの検査点で接触なし。');
  instant.dataset.warn=String(!r.stable||!!hit.hits.length);
 }
 function show(t){
  try{move(t);return true;}catch(e){pause();note.textContent=e.message;return false;}
 }
 function step(now){
  if(!active||!raf)return;
  if(start==null)start=now;
  const t=+seek.value,at=t+Math.min(.15,(now-start)/1000)/+q('[data-speed]').value;
  start=now;
  const risk=q('[data-auto-pause]').checked&&alerts.find(a=>a.danger&&a.t>t+.000001&&a.t<=at);
  if(risk){pause();show(risk.t);return;}
  if(at>=path.end){
   if(!q('[data-repeat]').checked){pause();show(path.end);return;}
   if(!show(0))return;
  }else if(!show(at))return;
  raf=requestAnimationFrame(step);
 }
 function run(){
  if(raf){pause();return;}
  if(+seek.value>=path.end&&!show(0))return;
  start=null;play.textContent='一時停止';raf=requestAnimationFrame(step);
 }
 play.onclick=run;seek.oninput=()=>{pause();show(+seek.value);};
 track.onclick=e=>{pause();const b=track.getBoundingClientRect();show((e.clientX-b.left)/b.width*path.end);};
 next.onclick=()=>{pause();if(alerts.length)show((alerts.find(a=>a.t>+seek.value+.000001)||alerts[0]).t);};
 q('[data-take-frame]').onclick=()=>{
  if(!current||checking)return;
  const p=current;close();apply(p);
 };
 function busy(on){
  checking=on;cancel.hidden=!on;check.hidden=on;order.inert=on;
 }
 function reset(){
  pause();if(checking)service.cancel();busy(false);
  if(!player.hidden&&active)frame(original);
  player.hidden=true;current=null;frames=null;track.replaceChildren();
 }
 function drawOrder(){
  reset();list.replaceChildren();
  sequence.forEach((k,i)=>{
   const line=document.createElement('div'),title=document.createElement('span');line.className='om-options';
   title.textContent=(i+1)+'. '+choices[k].name;line.append(title);
   for(const [label,dir] of [['↑',-1],['↓',1],['×',0]]){
    const b=document.createElement('button');b.type='button';b.textContent=label;
    b.disabled=i+dir<0||i+dir>=sequence.length;b.title=dir<0?'前に移動':dir>0?'後ろに移動':'再生順から外す';
    b.setAttribute('aria-label',title.textContent+'を'+b.title);
    b.onclick=()=>{if(dir)[sequence[i+dir],sequence[i]]=[sequence[i],sequence[i+dir]];else sequence.splice(i,1);drawOrder();};
    line.append(b);
   }
   list.append(line);
  });
  check.disabled=sequence.length<2;q('[data-add-frame]').disabled=sequence.length>=17;
  order.querySelector('summary').textContent='再生順を変更（'+sequence.length+'姿勢）';
  note.textContent=choices.length<2?'「ポーズ保存」で姿勢を記録すると、今の姿勢とつなげます。':check.disabled?'姿勢を2つ以上追加してください。':
   sequence.map(k=>choices[k].name).join(' → ');
 }
 q('[data-add-frame]').onclick=()=>{sequence.push(+source.value);drawOrder();};
 function complete(result){
  if(!active||!checking)return;
  busy(false);frames=result.frames;alerts=travelAlerts(frames);
  seek.max=path.end;track.replaceChildren();
  const mark=f=>f.hits.length?'hit':f.risk||'ok';
  for(let i=0;i<frames.length;){
   const state=mark(frames[i]);let j=i+1;
   while(j<frames.length&&mark(frames[j])===state)j++;
   if(state!=='ok'){
    const span=document.createElement('i');span.dataset.state=state;
    span.style.left=100*frames[i].t/path.end+'%';
    span.style.width=100*((frames[j]?.t??path.end)-frames[i].t)/path.end+'%';
    track.append(span);
   }
   i=j;
  }
  const count=predicate=>frames.filter(predicate).length;
  const total=count(f=>f.hits.length),risk=count(f=>f.risk==='fall'),near=count(f=>f.risk==='near');
  note.textContent=frames.length+'点を確認。赤は接触 '+total+'点、紫は転倒の恐れ '+risk+'点、黄は余裕小 '+near+'点。'+
   (path.segments.some(s=>s.released)?'固定位置が異なる区間は途中の固定を解除します。':'');
  next.disabled=!alerts.length;player.hidden=false;order.open=false;
  if(show(0)&&!(q('[data-auto-pause]').checked&&alerts.some(a=>a.t===0&&a.danger)))run();
 }
 function failed(msg){if(active){reset();note.textContent=msg;}}
 check.onclick=()=>{
  reset();
  try{
   const poses=sequence.map(k=>({...choices[k],limits:original.limits}));
   path=travelPath(parts,poses,feet);
   note.textContent='接触と重心を確認しています…';busy(true);
   service.travel(poses,spec.partWeights,{progress:v=>note.textContent='接触と重心を確認中　'+v+'%',apply:complete,error:failed},payload?.());
  }catch(e){failed(e.message);}
 };
 cancel.onclick=()=>failed('検査を中止しました。');
 function open(){
  original=read();
  const saved=[],omitted=[];
  for(const p of Array.isArray(spec.jointPoses)?spec.jointPoses.slice(0,16):[]){
   try{saved.push(restorePose(p,parts,feet,original.limits));}catch(e){omitted.push(e.message);}
  }
  if(!saved.length){
   note.textContent=omitted[0]||'「ポーズ保存」で名前を付けて姿勢を記録してください。現在の関節と同じ構成のポーズが必要です。';
   q('[data-travel-options]').hidden=true;return;
  }
  q('[data-travel-options]').hidden=false;
  lock(true);active=true;choices=[{...original,name:'今の姿勢'},...saved];
  source.replaceChildren(...choices.map((p,i)=>new Option(p.name,String(i))));
  sequence=choices.map((_,i)=>i).filter(i=>i||saved.length===1);
  order.open=false;drawOrder();
  if(omitted.length)note.textContent+='　'+omitted.length+'件を除外しました。'+omitted[0];
 }
 return {open,close(){
  if(!active)return;
  active=false;reset();lock(false);apply(original);
 },dispose(){active=false;pause();}};
}
