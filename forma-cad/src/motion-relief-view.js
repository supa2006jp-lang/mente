import {button,card,el,field,input,note,row,select,stack,heading} from './design-controls.js';
import {rounded,boxCenter} from './trial-core.js';
import {trialSession,legend} from './trial-session.js';
import {orbitStage} from './trial-view.js';
import {designId} from './design-revisions.js';
import {poseMatrix} from './motion-pose.js';
import {applyProduction} from './production-apply.js';

const triple=(label,list)=>stack(el('strong',label),row(...list.map((e,k)=>field('XYZ'[k],e))));
const inputs=()=>[0,1,2].map(()=>input('number',0,{step:'any',min:-100000,max:100000}));
const read=a=>a.map(e=>e.valueAsNumber);
export async function reliefPane(scope){
 const {api,view,status,run,detail}=scope,session=trialSession(scope);
 view.append(heading('可動範囲の逃げ加工','動く部品が通る範囲にすき間を加えて、指定した相手だけを削ります。加工前後を確認してから設計に反映します。'));
 session.explain();
 const parts=await session.load();session.check();
 if(parts.length<2)throw Error('動かす部品と、削る相手の2部品が必要です。');
 const opts=parts.map(p=>[p.id,p.name]);
 const moving=select(opts,detail?.target||api.ids()[0]),target=select(opts,parts.find(p=>p.id!==moving.value)?.id);
 const motion=select([['rotate','回転'],['slide','直線移動']]),amount=input('number',90,{min:-360,max:360,step:'any'});
 const gap=input('number',api.profile().clearance,{step:'any',min:0,max:100});
 const axis=select([['hinge','ヒンジ軸'],['Z','Z 軸'],['X','X 軸'],['Y','Y 軸'],['custom','方向を指定']]);
 const origin=inputs(),direction=inputs(),oRow=triple('回転軸が通る点（mm）',origin),dRow=triple('方向ベクトル',direction);
 const unit=field('角度 °',amount),help=el('small'),result=stack();
 const slider=input('range',0,{min:0,max:100,step:1}),position=el('b');
 slider.setAttribute('aria-label','動く部品の位置');
 const scrub=row(field('動きを確認',slider),position,button('始点',()=>scrubTo(0)),button('終点',()=>scrubTo(100)));
 const stage=orbitStage(scope,{height:275,fitProjection:true,onPick:(_,point)=>{
  if(slider.valueAsNumber)return;
  if(motion.value==='rotate'&&axis.value!=='hinge'){fill(origin,point);reset(false);}
 }});
 let ticket=0,prepared,visible=true;
 const part=id=>parts.find(p=>p.id===id);
 const fill=(fields,v)=>fields.forEach((e,i)=>e.value=String(v[i]));
 const hinge=()=>[...session.source].reverse().find(f=>f.analysis?.offsetHinge?.axis&&f.analysis.offsetHinge.pivot&&f.outputs?.some(o=>o.id===moving.value))?.analysis.offsetHinge;
 const frame=()=>{
  const h=hinge();
  axis.options[0].disabled=!h;
  if(h)axis.value='hinge';else if(axis.value==='hinge')axis.value='Z';
  align();
 };
 function align(){
  const h=axis.value==='hinge'?hinge():null;
  fill(origin,h?.pivot||boxCenter(part(moving.value)));
  if(axis.value!=='custom')fill(direction,h?.axis||[...'XYZ'].map(k=>Number(k===axis.value)));
  dRow.hidden=axis.value!=='custom';oRow.hidden=motion.value!=='rotate';
  for(const f of origin)f.disabled=!!h;
  help.textContent=h?'設計に記録したヒンジの軸を使います。':motion.value==='rotate'?'負の値で逆回転します。始点でモデルをクリックすると回転中心を変更できます。':'負の値で反対方向に移動します。';
 }
 function path(){
  return {motion:motion.value,axisVector:read(direction),
   ...(motion.value==='rotate'?{origin:read(origin),angle:amount.valueAsNumber}:{travel:amount.valueAsNumber})};
 }
 function scrubTo(value){
  const operation=path(),valid=moving.value!==target.value&&poseMatrix(operation,value/100);
  slider.disabled=!valid;
  slider.value=valid?String(value):'0';
  const text=rounded(amount.valueAsNumber*value/100,2)+(motion.value==='rotate'?'°':' mm');
  slider.setAttribute('aria-valuetext',valid?text:'設定を確認');
  position.textContent=valid?text:'設定を確認';
  stage.pose(moving.value,valid||null);
 }
 slider.oninput=()=>scrubTo(slider.valueAsNumber);
 function show(fit=true){
  const geometry=part(target.value),arm=part(moving.value);
  if(!geometry||!arm)return;
  const shape=prepared?.data.outputs.find(o=>o.id===target.value);
  const stock=shape&&visible?{...shape,tint:0x278776}:{...geometry,tint:0xbe8736};
  stage.show([{...stock,outline:true},{...arm,tint:0x2271ac,opacity:.60,outline:true}],{fit});
  scrubTo(slider.valueAsNumber);
 }
 function reset(fit=true){
  ticket++;prepared=null;slider.value='0';result.replaceChildren();status('');visible=true;show(fit);
 }
 const compute=button('削る範囲をプレビュー',()=>run(compute,async()=>{
  if(target.value===moving.value)throw Error('動く部品と削る相手は別に指定してください。');
  reset(false);const at=ticket;
  const operation={id:designId(),type:'motionRelief',sourceBody:moving.value,target:target.value,...path(),clearance:gap.valueAsNumber};
  stop.hidden=false;
  try{
   const data=await session.calculate(operation);
   if(ticket!==at)return;
   const report=data.analysis.motionRelief;
   prepared={operation,data};show(false);
   const toggle=button('加工前を表示',()=>{visible=!visible;toggle.textContent=visible?'加工前を表示':'加工後を表示';show(false);});
   const apply=button('比較して適用',()=>run(apply,()=>applyProduction(scope,session,'可動範囲の逃げ加工',operation,()=>at===ticket,prepared)));
   const gapText=Number.isFinite(report.gap)?rounded(report.gap)+' mm':rounded(report.verified)+' mm以上（体積で確認）';
   result.append(row(toggle,apply),note('削る体積　'+rounded(report.removed,2)+' mm³　／　残り '+rounded((1-report.removed/report.original)*100,1)+' %　／　すき間 '+gapText,report.removed/report.original>.4));
   status('緑は加工後の相手です。残る壁の厚みも確認してください。');
   stage.pane.scrollIntoView({block:'center'});
  }finally{stop.hidden=true;}
 }),'primary');
 const stop=button('中止',()=>{session.cancel();reset();});stop.hidden=true;
 for(const c of [...origin,...direction,amount,gap])c.oninput=()=>reset(false);
 axis.onchange=()=>{align();reset(false);};
 motion.onchange=()=>{
  const rotate=motion.value==='rotate';amount.value=rotate?90:10;
  unit.firstChild.nodeValue=rotate?'角度 °':'移動量 mm';
  amount.min=rotate?-360:-10000;amount.max=rotate?360:10000;align();reset(false);
 };
 moving.onchange=()=>{
  if(target.value===moving.value)target.value=parts.find(p=>p.id!==moving.value).id;
  frame();reset();
 };
 target.onchange=()=>reset();
 view.append(row(field('動かす部品',moving),field('削る相手',target)),stage.pane,
  legend([['#2271ac','動く部品'],['#be8736','加工前'],['#278776','加工後']]),scrub,result,
  card(row(field('動き',motion),field('軸',axis),unit,field('すき間 mm',gap)),dRow,oRow,help,row(compute,stop)),
  el('small','相手が消える場合や分離する場合は反映できません。複雑な曲面で範囲を作れない場合は、動く部品を簡略化してください。'));
 frame();reset();
}
