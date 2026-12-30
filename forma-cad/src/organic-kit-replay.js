import {organicView} from './organic-view.js';
import {motionFrame,insertion} from './organic-kit-motion.js';

export function playAssembly(layer,scene,leave,inspect){
 layer.classList.add('od-movie');
 layer.innerHTML='<div><select aria-label="組み立てる部位"><option value="-1">順番に組み立てる</option></select>'+
  '<button type="button" data-motion="reset">視点を戻す</button><button type="button" data-motion="parts">部品一覧</button><button type="button" data-leave>編集へ戻る</button></div>'+
  '<section></section><div class="od-playback"><div><button type="button" data-motion="out">分解</button><button type="button" data-motion="play">▶ 再生</button>'+
  '<input type="range" min="0" max="1000" value="0" step="1" aria-label="差し込みの進み具合"><button type="button" data-motion="in">完成</button></div>'+
  '<strong data-stage></strong><span data-impact></span></div>';
 const el=k=>layer.querySelector(k),select=el('select'),bar=el('input'),play=el('[data-motion=play]'),note=el('[data-impact]');
 const snapping=scene.parts.some(p=>p.joint);
 const view=organicView(el('section'),{inspect:true});
 let frame=0,prior=0,progress=0,disposed=false;
 try{
  view.show(scene.parts,true,'exploded');
  for(const [i,p] of scene.order.entries())select.add(new Option((i+1)+'　'+p.name,String(p.i)));
 }catch(e){view.dispose();throw e;}
 function display(reset=false){
  const only=+select.value,{active,shifts,hits}=motionFrame(scene,progress,only);
  const n=scene.order.indexOf(active),step=(n+1)+' / '+scene.order.length;
  const distance=Math.hypot(...shifts[active.i]);
  const alert=hits.find(h=>h.part===active)||hits[0];
  const prefix=progress===1?'完成位置':step+'　'+active.name+'を'+insertion(active.normal)+'差し込む';
  el('[data-stage]').textContent=prefix+(progress===1?'':'　残り '+distance.toFixed(1)+' mm');
  note.dataset.blocked=String(!!alert);
  note.textContent=alert?'要確認　'+alert.part.name+'と'+alert.other.name+'が、取付位置から約 '+alert.d.toFixed(1)+' mm で干渉します。'+
    (only>=0&&scene.waits.includes(alert)?'「順番に組み立てる」を選んでください。':'部位か寸法を調整してください。'):
    (snapping?'差し込み方向で干渉候補はありません。球を押し込むときの弾性変形は検査に含めません。':'差し込み方向で干渉は見つかりませんでした（約0.1〜0.8 mm刻みの簡易検査）。');
  bar.value=String(Math.round(progress*1000));
  view.moveParts(shifts,progress===1?-1:active.i,alert?[alert.part.i,alert.other.i]:[],reset?'exploded':null);
 }
 function pause(){cancelAnimationFrame(frame);frame=0;play.textContent='▶ 再生';}
 function tick(now){
  if(disposed)return;
  progress=Math.min(1,progress+Math.min(80,now-prior)/(+select.value===-1?scene.order.length*1250:2700));
  prior=now;display();
  if(progress<1)frame=requestAnimationFrame(tick);else pause();
 }
 layer.oninput=e=>e.stopPropagation();
 layer.onchange=e=>e.stopPropagation();
 select.onchange=()=>{pause();progress=0;display(true);};
 bar.oninput=()=>{pause();progress=+bar.value/1000;display();};
 layer.onclick=e=>{
  e.stopPropagation();
  if(e.target.hasAttribute('data-leave'))return leave();
  const k=e.target.dataset.motion;
  if(k==='parts')return inspect();
  if(k==='reset'){view.frame('exploded');return;}
  if(k==='in'||k==='out'){pause();progress=k==='in'?1:0;display();return;}
  if(k==='play'){
   if(frame)return pause();
   if(progress>=1)progress=0;
   prior=performance.now();frame=requestAnimationFrame(tick);play.textContent='Ⅱ 停止';
  }
 };
 try{display(true);}catch(e){view.dispose();throw e;}
 return {dispose(){disposed=true;pause();view.dispose();}};
}
