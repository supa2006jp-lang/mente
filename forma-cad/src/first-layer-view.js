import {heading,button,row,select,note,field,card,stack,el} from './design-controls.js';
import {pickParts,selectedParts} from './trial-poses.js';
import {trialSession} from './trial-session.js';
import {orbitStage} from './trial-view.js';
import {rounded,transformPart} from './trial-core.js';
import {printOrientations,printPlacementMatrix} from './print-layout.js';
import {measure,numbers} from './workshop-ui.js';
import {designId} from './design-revisions.js';
import {applyProduction} from './production-apply.js';

export async function render(scope){
 const {api,status,run,view}=scope,s=trialSession(scope);
 view.append(heading('第1層の広がり補正','接地する輪郭だけを面取りして、底の広がりで部品がはまりにくくなるのを防ぎます。'));
 s.explain();
 const items=await s.load();s.check();
 const selected=selectedParts(api,items,true);
 const stage=orbitStage(scope,{height:250,fitProjection:true});
 const target=select([]),mode=select([['both','外周と内周'],['outside','外周だけ'],['inside','穴などの内周だけ']]);
 const up=select(printOrientations);
 const overrides=new Map(),distance=measure('補正幅 mm',.2,.01,2),result=stack();
 const picker=pickParts(items,selected,reset);
 const orientation=id=>overrides.get(id)||s.plan?.orientations?.[id]||'z+';
 let ticket=0,prepared,after=false;
 const show=()=>{
  const src=items.find(p=>p.id===target.value);
  if(!src){stage.show([]);return;}
  up.value=orientation(src.id);
  const object=after&&prepared?prepared.data.outputs.find(p=>p.id===src.id):src;
  const m=printPlacementMatrix({orientation:up.value,pivot:[0,0,0],translation:[0,0,0],rotation:0});
  stage.show([{...transformPart(object,m),tint:after?0x148174:0x3683a8,outline:true}]);
  stage.frame('bottom');
 };
 function reset(){
  const current=target.value;ticket++;prepared=null;after=false;result.replaceChildren();status('');
  target.replaceChildren(...items.filter(p=>selected.has(p.id)).map(p=>new Option(p.name,p.id)));
  if(selected.has(current))target.value=current;
  make.disabled=up.disabled=target.disabled=!selected.size;
  show();
 }
 target.onchange=show;
 up.onchange=()=>{overrides.set(target.value,up.value);reset();};
 mode.onchange=distance.oninput=reset;
 const stop=button('中止',()=>{s.cancel();reset();});stop.hidden=true;
 const make=button('補正をプレビュー',()=>run(make,async()=>{
  const at=++ticket,targets=[...selected];
  const operation={type:'bedCompensation',targets,id:designId(),mode:mode.value,distance:numbers([distance])[0],
   orientations:Object.fromEntries(targets.map(id=>[id,orientation(id)]))};
  stop.hidden=false;result.replaceChildren();
  try{
   const data=await s.calculate(operation);if(ticket!==at)return;
   prepared={data,operation};after=true;show();
   const rows=data.analysis.bedCompensation;
   const toggle=button('補正前を表示',()=>{after=!after;toggle.textContent=after?'補正前を表示':'補正後を表示';show();});
   const apply=button('比較して補正を適用',()=>run(apply,()=>applyProduction(scope,s,'第1層の広がり補正',operation,()=>at===ticket,prepared)),'primary');
   result.append(row(toggle,apply),note(rows.length+' 部品 ／ '+rows.reduce((n,v)=>n+v.edges,0)+' 辺 ／ 削除 '+rounded(rows.reduce((n,v)=>n+v.removed,0))+' mm³'));
   status('印刷時の下側から表示しています。ドラッグで傾けると面取りを確認できます。');
  }finally{stop.hidden=true;}
 }),'primary');
 view.append(picker.pane,row(field('プレビューする部品',target),field('この部品の印刷方向',up)),stage.pane,
  card(row(field('補正する輪郭',mode),field('補正幅 mm',distance),make,stop),result),
  el('small','補正幅は底面と側面に沿った距離です。印刷方向を選んでも設計上の向きは変えません。底に平面が必要です。スライサーの象の足補正と重複しないようにしてください。'));
 reset();
}
