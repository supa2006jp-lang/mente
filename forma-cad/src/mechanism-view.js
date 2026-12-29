import {Box3,Vector3} from 'three';
import {el,field,button,select,card,row,stack,note,input,heading} from './design-controls.js';
import {readSequence} from './workshop-settings.js';
import {savedProduction,setProduction} from './production-records.js';
import {trialSession} from './trial-session.js';
import {orbitStage,diagramColor} from './trial-view.js';
import {partBounds,rounded,boxCenter} from './trial-core.js';
import {axisVector,measure,vector,targetSelect,details,numbers} from './workshop-ui.js';
import {poseSequence,stopPositions} from './sequence-poses.js';

export async function render(scope){
 const {view,api,status,run}=scope,s=trialSession(scope);
 view.append(heading('連動動作','動きを1つずつ登録します。前の工程が終わった姿勢から次の部品が動きます。'));
 view.append(row(button('回転・直線を同時に連動',()=>scope.open('workshop',{tool:'drive'}))));
 s.explain();
 const parts=await s.load();s.check();
 if(parts.length<2)throw Error('動かす部品と、固定する部品が必要です。');
 let steps=savedProduction().sequence||[],reports=[],serial=0,editing=-1,frame,request=0,position=0;
 const part=id=>parts.find(p=>p.id===id),label=id=>part(id)?.name||'削除された部品';
 const known=()=>steps.every(x=>x.targets.every(id=>part(id)));
 const labelText=input('text','',{maxLength:60,placeholder:'例　ロックを外す'});
 const target=targetSelect(parts,api),motion=select([['slide','スライド'],['rotate','回転']]);
 const axis=select([['X','X 軸'],['Y','Y 軸'],['Z','Z 軸'],['custom','任意の向き'],['hinge','記録したヒンジ軸']]);
 const origin=vector('回転中心 mm',boxCenter(part(target.value))),direction=vector('方向',[1,0,0]);
 const amount=measure('移動量 mm',10,-10000,10000),unit=field('移動量 mm',amount);
 const group=parts.map(p=>{
  const c=input('checkbox','');c.dataset.body=p.id;return {c,field:field(p.name,c),id:p.id};
 });
 const list=stack(),line=el('strong'),result=stack(),stage=orbitStage(scope,{height:260,fitProjection:true,onPick:(id,point)=>{
  if(motion.value==='rotate'&&axis.value!=='hinge'){origin.write(point);status('クリックした位置に回転中心を合わせました。');}
 }});
 const slider=input('range',0,{min:0,max:1,step:.001});
 slider.setAttribute('aria-label','連動動作の位置');
 const checkStop=input('checkbox','',{checked:true});
 const boxes=new Map(parts.map(p=>{const b=partBounds(p);return [p.id,new Box3(new Vector3(...b.min),new Vector3(...b.max))];}));
 const pause=()=>{cancelAnimationFrame(request);request=0;play.textContent='再生';};
 scope.onLeave(pause);scope.onSuspend(pause);
 function seek(t,fit=false){
  position=Math.max(0,Math.min(t,steps.length));slider.value=position;
  stage.poseMany(poseSequence(steps,position),fit?frame:null);
  const i=Math.max(0,Math.ceil(position)-1),step=steps[i];
  line.textContent=position===0?'開始位置':(i+1)+'　'+step.label+'　'+rounded((step.angle??step.travel)*(position-i),2)+(step.angle?'°':' mm');
 }
 function go(t){pause();seek(t);}
 slider.oninput=()=>go(slider.valueAsNumber);
 const play=button('再生',()=>{
  if(request){pause();return;}
  if(position>=steps.length-.0001)seek(0);
  const start=performance.now(),at=position,stops=checkStop.checked?stopPositions(steps,reports):[];
  const hit=stops.find(v=>v>at+.00001||v===0&&at===0);
  function tick(now){
   const to=at+(now-start)/1900;
   if(hit!=null&&to>=hit){go(hit);status('検出した干渉位置で停止しました。');return;}
   if(to>=steps.length){go(steps.length);return;}
   seek(to);request=requestAnimationFrame(tick);
  }
  play.textContent='一時停止';request=requestAnimationFrame(tick);
 },'primary');
 function hinge(){return [...s.source].reverse().find(f=>f.analysis?.offsetHinge?.axis&&f.outputs?.some(o=>o.id===target.value))?.analysis.offsetHinge;}
 function setup(init){
  const id=target.value,rotate=motion.value==='rotate',h=hinge();
  for(const g of group){g.field.hidden=id===g.id;if(g.field.hidden||init)g.c.checked=false;}
  axis.options[4].disabled=!h||!rotate;
  if(axis.value==='hinge'&&(!rotate||!h))axis.value='Z';
  if(init&&rotate&&h)axis.value='hinge';
  const fixed=axis.value==='hinge';
  if(init)origin.write(boxCenter(part(id)));
  if(fixed)origin.write(h.pivot);
  for(const f of origin.controls)f.disabled=fixed;
  if(axis.value!=='custom')direction.write(fixed?h.axis:axisVector(axis.value));
  origin.pane.hidden=!rotate;direction.pane.hidden=axis.value!=='custom';
  unit.firstChild.nodeValue=rotate?'回転角 °':'移動量 mm';
  amount.setAttribute('aria-label',unit.firstChild.nodeValue);
  amount.min=rotate?-360:-10000;amount.max=-Number(amount.min);
 }
 target.onchange=()=>setup(true);axis.onchange=()=>setup(false);
 motion.onchange=()=>{amount.value=motion.value==='rotate'?90:10;setup(true);};
 const stop=button('中止',()=>{s.cancel();serial++;status('検査を中止しました。');});stop.hidden=true;
 const save=button('動作を保存',()=>run(save,async()=>{
  setProduction({sequence:steps});status('動作を記録しました。設計ファイルも保存してください。');
 }));
 const test=button('全工程の干渉を検査',()=>run(test,async()=>{
  const id=++serial;pause();stop.hidden=false;reports=[];result.replaceChildren();
  try{
   const data=await s.calculate({type:'motionSequence',steps});
   if(id!==serial)return;
   reports=data.reports;
   reports.forEach((r,i)=>{
    const step=steps[i],hit=r.first!=null,unclear=r.unknown||r.unresolved;
    const jump=button((i+1)+'　'+step.label,()=>go(hit?i+r.first/(step.angle??step.travel):i+1));
    result.append(row(jump,note((hit?'干渉 '+rounded(r.first,3)+(step.angle?'°':' mm')+'　相手 '+r.obstacles.map(label).join('、'):r.count+' 位置で干渉なし')+(unclear?'（未確認の区間あり）':''),hit||!!unclear)));
   });
   const first=stopPositions(steps,reports)[0];
   go(first??0);status(first==null?'各工程の結果を確認してください。':'最初に検出した干渉位置を表示しています。');
  }finally{stop.hidden=true;}
 }),'primary');
 const add=button('動きを追加',()=>run(add,async()=>{
  const targets=[target.value,...group.filter(g=>g.c.checked&&g.id!==target.value).map(g=>g.id)];
  if(targets.length>=parts.length)throw Error('固定する部品を1点以上残してください。');
  const [n]=numbers([amount]);
  const step={label:labelText.value.trim()||label(target.value),targets,motion:motion.value,axisVector:direction.read(),
   ...(motion.value==='rotate'?{origin:origin.read(),angle:n}:{travel:n})};
  const next=[...steps];next[editing<0?next.length:editing]=step;
  const position=editing<0?next.length:editing+1;
  steps=readSequence(next);labelText.value='';update(position);
  status('動きの終点を表示しています。続けて登録するか「動作を保存」を押します。');
 }),'primary');
 const cancel=button('編集を中止',()=>{reset();go(steps.length);});
 function reset(){editing=-1;labelText.value='';add.textContent='動きを追加';cancel.hidden=true;setup(true);}
 function edit(i){
  go(i);const step=steps[i];editing=i;labelText.value=step.label;
  if(part(step.targets[0]))target.value=step.targets[0];
  motion.value=step.motion;amount.value=step.angle??step.travel;axis.value='custom';
  if(step.origin)origin.write(step.origin);direction.write(step.axisVector);setup(false);
  group.forEach(g=>g.c.checked=step.targets.slice(1).includes(g.id)&&target.value!==g.id);
  cancel.hidden=false;add.textContent=(i+1)+' 番目を更新';labelText.focus();
 }
 function swap(i,j){[steps[i],steps[j]]=[steps[j],steps[i]];update(j+1);}
 function update(t){
  pause();serial++;reports=[];list.replaceChildren();result.replaceChildren();reset();
  play.disabled=test.disabled=slider.disabled=!steps.length||!known();save.disabled=!known();
  slider.max=steps.length||1;
  for(const [i,step] of steps.entries()){
   const up=button('↑',()=>swap(i,i-1)),down=button('↓',()=>swap(i,i+1));
   up.disabled=!i;down.disabled=i===steps.length-1;
   up.title='前へ移動';down.title='後ろへ移動';
   list.append(row(button((i+1)+'　'+step.label,()=>go(i+1)),
    el('small',step.targets.map(label).join('・')+'　'+(step.angle!=null?step.angle+'°':step.travel+' mm'),'dd-grow'),up,down,
    button('編集',()=>edit(i)),button('削除',()=>{steps.splice(i,1);update(i);})));
  }
  if(!known())list.prepend(note('見つからない部品の工程を編集または削除してください。',true));
  frame=new Box3();
  for(const box of boxes.values())frame.union(box);
  for(let i=0;i<steps.length;i++){
   const n=steps[i].angle?Math.ceil(Math.abs(steps[i].angle)/30):1;
   for(let j=1;j<=n;j++){
    const poses=poseSequence(steps,i+j/n);
    for(const id of steps[i].targets)if(boxes.has(id))frame.union(boxes.get(id).clone().applyMatrix4(poses.get(id)));
   }
  }
  seek(t,true);
 }
 view.append(stage.pane,row(play,button('始点',()=>go(0)),slider,button('終点',()=>go(steps.length)),line),
  list,card(row(field('動かす部品',target),field('動き',motion),field('方向',axis),unit),origin.pane,direction.pane,
   details('一緒に動かす部品',row(...group.map(g=>g.field))),row(field('動きの名前',labelText),add,cancel),
   el('small','回転中心は画面の部品をクリックしても指定できます。位置と方向は組立座標です。逆方向は負の値を使います。')),
  row(test,stop,field('検出した干渉で停止',checkStop),save),result,
  el('small','固定側と移動側の間を複数の姿勢で検査します。位置の間には見落としがあり得ます。同時に動かす部品同士と弾性変形は対象外です。設計の部品位置は変更しません。'));
 stage.show(parts.map((p,i)=>({...p,tint:diagramColor(i),outline:true})));update(0);
}
