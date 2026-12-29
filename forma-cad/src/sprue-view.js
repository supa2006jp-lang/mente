import {button,field,row,card,select,el,note,stack,table,heading} from './design-controls.js';
import {trialSession} from './trial-session.js';
import {pickedNumbers} from './sprue-labels.js';
import {orbitStage,diagramColor} from './trial-view.js';
import {printOrientations} from './print-layout.js';
import {selectedParts,pickParts} from './trial-poses.js';
import {measure,numbers} from './workshop-ui.js';
import {designId} from './design-revisions.js';
import {previewPlates} from './workshop-output.js';

export async function render(scope){
 const {view,api,status,run}=scope,s=trialSession(scope);
 view.append(heading('ランナー生成','部品をプレート上に並べ、切り離すための細い接続部を前後に作ります。枠の数字で各部品を確認できます。'));
 s.explain();
 const parts=await s.load();s.check();
 const profile=api.profile(),bed=profile.bed||[180,180,180],ids=selectedParts(api,parts,true);
 const gate=measure('接続部の幅 mm',Math.max(.8,profile.nozzleDiameter||.4),.3,3);
 const height=measure('接続部の厚さ mm',.6,.2,2),space=measure('部品間隔 mm',3,1.5,10),margin=measure('端の余白 mm',3,0,20);
 const picker=pickParts(parts,ids,reset),target=select([]),up=select(printOrientations);
 const orient=new Map(),stage=orbitStage(scope,{height:255,fitProjection:true});
 const result=stack(),direction=id=>orient.get(id)||s.plan?.orientations?.[id]||'z+';
 let revision=0;
 function reset(){
  revision++;result.replaceChildren();status('');
  const selected=parts.filter(p=>ids.has(p.id)),previous=target.value;
  target.replaceChildren(...selected.map(p=>new Option(p.name,p.id)));
  if(ids.has(previous))target.value=previous;
  up.value=direction(target.value);target.disabled=up.disabled=make.disabled=!ids.size;
  stage.show(selected.map((p,i)=>({...p,tint:diagramColor(i),outline:true})));
 }
 target.onchange=()=>up.value=direction(target.value);
 up.onchange=()=>{orient.set(target.value,up.value);reset();};
 for(const c of [space,gate,height,margin])c.oninput=reset;
 const stop=button('中止',()=>{s.cancel();reset();});stop.hidden=true;
 const make=button('番号付きの枠を作る',()=>run(make,async()=>{
  const [w,h,d,m]=numbers([gate,height,space,margin]),targets=parts.map(p=>p.id).filter(id=>ids.has(id));
  const at=++revision,valid=()=>s.current()&&revision===at;
  const operation={id:designId(),type:'sprueFrame',bed,targets,space:d,width:w,height:h,margin:m,
   orientations:Object.fromEntries(targets.map(id=>[id,direction(id)]))};
  result.replaceChildren();stop.hidden=false;
  try{
   const data=await s.calculate(operation);if(!valid())return;
   const {groups,plates}=data.analysis.sprueFrame;
   const names=new Map(targets.map(id=>[id,s.name(id)])),colors=new Set(targets.map(id=>s.style.color(id)));
   const records=pickedNumbers(groups,names);
   const made=data.outputs.map((p,i)=>({...p,name:'ランナー '+String(i+1).padStart(2,'0'),color:s.style.color(groups[i].members[0].id)}));
   const bodyNames=Object.fromEntries(made.map(p=>[p.id,p.name]));
   const layout=previewPlates(scope,s,stage,{title:'ランナー',parts:made,layout:{plates},meta:{members:records},valid,operation,data,bodyNames});
   result.append(layout,table(['枠','番号','元の部品','接続 幅 × 厚み mm'],records.map(r=>[r.frame+'',r.code,r.name,r.width+' × '+r.height])));
   result.prepend(note('1枠を単色の1部品にします。設計に反映すると選んだ部品が枠付きに置き換わります。組立位置を残すには出力だけを使ってください。',colors.size>1));
   if(w<(profile.nozzleDiameter||0))result.prepend(note('接続部の幅がノズル径より細くなっています。スライス結果を確認してください。',true));
   status(targets.length+' 部品 ／ '+groups.length+' 枠。切り離す位置を確認してください。');
   stage.pane.scrollIntoView({block:'center'});
  }finally{stop.hidden=true;}
 }),'primary');
 view.append(picker.pane,row(field('部品',target),field('印刷時の向き',up)),stage.pane,result,
  card(row(field('接続部の幅 mm',gate),field('接続部の厚さ mm',height)),row(field('部品間隔 mm',space),field('端の余白 mm',margin)),row(make,stop)),
  el('small','枠は1枚ずつ造形範囲に合わせます。低い位置に2本の接続部が付けられる小物向けです。はめ合い面を避けて向きを決めてください。'));
 reset();
}
