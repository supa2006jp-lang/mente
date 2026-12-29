import {button,card,field,row,heading,stack,note,select,el} from './design-controls.js';
import {trialSession,cancelControl} from './trial-session.js';
import {applyProduction} from './production-apply.js';
import {designId} from './design-revisions.js';
import {orbitStage} from './trial-view.js';
import {measure,numbers,vector,axes,readings} from './workshop-ui.js';
import {rounded} from './trial-core.js';
import {driveTransforms} from './transmission-view.js';
import {recalculate,confirmEdit} from './review-dimensions.js';
import {planGears} from './gear-pair.js';

export function render(scope){
 const {view,run,status,api}=scope,s=trialSession(scope),nozzle=api.profile().nozzleDiameter||.4;
 const previous=s.source.filter(f=>f.spec?.type==='spurGears');
 const pick=select([['new','新しく作る'],...previous.map(f=>[f.id,(s.source.indexOf(f)+1)+'　'+f.name])]);
 const countA=measure('入力歯数',20,12,120,1),countB=measure('出力歯数',40,12,120,1);
 const holeA=measure('入力軸穴径 mm',5,0,4000),holeB=measure('出力軸穴径 mm',5,0,4000);
 const module=measure('モジュール mm',1.5,.25,25),thick=measure('歯幅 mm',6,.2,500),clear=measure('バックラッシ mm',.2,0,18);
 const position=vector('入力中心（底面 mm）',[0,0,0],-10000,10000),axis=select(axes.map(a=>[a,a+' 軸']),'Z');
 const report=stack(),result=stack(),stage=orbitStage(scope,{fitProjection:true,height:300});
 const tag=designId(),controls=[countA,countB,holeA,holeB,module,thick,clear];
 let version=0;
 function read(){
  const [teethA,teethB,boreA,boreB,m,thickness,backlash]=numbers(controls);
  return {type:'spurGears',id:pick.value==='new'?tag:pick.value,teethA,teethB,boreA,boreB,module:m,thickness,backlash,axis:axis.value,center:position.read()};
 }
 function update(){
  version++;result.replaceChildren();report.replaceChildren();stage.pane.hidden=true;status('');
  try{
   const spec=read(),{a,b,spacing}=planGears(spec);
   const land=Math.min(a.land,b.land),web=Math.min(a.wall,b.wall);
   report.append(readings([['軸間距離',rounded(spacing)+' mm'],['出力 1 回転に必要な入力',rounded(b.z/a.z)+' 回転'],
    ['外径（入力 ／ 出力）',rounded(2*a.tip)+' ／ '+rounded(2*b.tip)+' mm'],['細い方の歯先',rounded(land)+' mm',land<nozzle?'dd-alert':'dd-ok'],
    ['軸穴から歯底の最小肉厚',rounded(web)+' mm',web<2*nozzle?'dd-alert':'dd-ok']]));
   if(Math.min(a.z,b.z)<18)report.append(note('少ない歯数では歯元で干渉することがあります。歯元は簡略形状です。回転範囲を検査してください。',true));
   if(land<nozzle||web<nozzle*2)report.append(note('ノズル径 '+nozzle+' mm に対して細い部分があります。モジュールや穴径を調整し、スライス結果も確認してください。',true));
  }catch(e){report.append(note(e.message,true));}
 }
 const build=button('歯車をプレビュー',()=>run(build,async()=>{
  update();const stamp=version,spec=read(),valid=()=>stamp===version&&s.current(),existing=previous.find(f=>f.id===pick.value);
  const {drive}=planGears(spec);
  status('2個の歯車を計算しています…');
  let data,after;
  if(existing){
   const start=s.source.indexOf(existing),next=s.source.slice();
   next[start]={...existing,spec};
   after=await recalculate(s,{next,start});data=after[start];
  }else data=await s.calculate(spec);
  if(!valid())return;
  status('');stage.pane.hidden=false;
  stage.show(data.outputs.map((p,i)=>({...p,tint:i?0xdd8928:0x1686a5,outline:true})));
  const angle=el('input'),text=el('strong');
  Object.assign(angle,{type:'range',min:-360,max:360,value:0,step:.5});
  angle.setAttribute('aria-label','歯車の回転角');
  (angle.oninput=()=>{
   const p=driveTransforms(drive,+angle.value);
   stage.poseMany(p.matrices);text.textContent='入力 '+rounded(+angle.value)+'°　出力 '+rounded(p.output)+'°';
  })();
  const name='平歯車 '+spec.teethA+'・'+spec.teethB+' 歯';
  const add=go=>{const b=button(go?'作成して連動を確認':'比較して歯車を作成',()=>run(b,()=>applyProduction(scope,s,name,spec,valid,{
   operation:spec,data,bodyNames:{[drive.driver]:'入力歯車 '+drive.teethA+' 歯',[drive.follower]:'出力歯車 '+drive.teethB+' 歯'},
   thenOpen:go?['workshop',{tool:'drive',pairId:spec.id}]:undefined
  })),go?'':'primary');return b;};
  result.append(card(text,angle,note('スライダーは回転の見本です。作成時は 0° の位置に戻ります。')),
   existing?confirmEdit(scope,s,'歯車の変更',after,valid,{detached:true}):row(add(false),add(true)));
 }),'primary');
 for(const n of [...controls,...position.controls,axis])n.oninput=update;
 pick.onchange=()=>{
  const p=previous.find(f=>f.id===pick.value)?.spec;
  const defaults=[20,40,5,5,1.5,6,.2];
  for(const [i,k] of ['teethA','teethB','boreA','boreB','module','thickness','backlash'].entries())controls[i].value=p?.[k]??defaults[i];
  axis.value=p?.axis||'Z';position.write(p?.center||[0,0,0]);update();
 };
 view.append(heading('歯車の自動生成','圧力角 20° の平歯車をかみ合う位置に作ります。軸穴径 0 は穴なしです。'),
  card(...previous.length?[field('作成・再編集',pick)]:[],row(field('入力歯数',countA),field('出力歯数',countB),field('モジュール mm',module)),
   row(field('入力軸穴径 mm',holeA),field('出力軸穴径 mm',holeB),field('歯幅 mm',thick)),
   row(field('バックラッシ mm',clear),field('回転軸',axis)),position.pane,
   el('small','ピッチ円での周方向の遊びを両歯車に半分ずつ配分します。出力軸は ＋X 側（X 軸回転では ＋Y 側）です。')),
  report,row(build,cancelControl(scope,s)),stage.pane,result);
 update();
}
