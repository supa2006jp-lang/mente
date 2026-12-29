import {button,card,el,field,input,note,row,select,stack} from './design-controls.js';
import {setProduction,savedProduction} from './production-records.js';
import {partSignature} from './production-guide.js';
import {rounded} from './trial-core.js';
import {applyProduction} from './production-apply.js';
import {fitModes,fitOperation,fitSeries} from './fit-series-plan.js';

export function fitPanel(scope,session,parts,old,ids,changed,include){
 const enabled=input('checkbox',''),mode=select(Object.entries(fitModes)),step=input('number','.10',{min:.01,max:2,step:.01}),
 value=input('number','0',{min:-5,max:5,step:.01}),initialGap=input('number','.20',{min:0,max:5,step:.01}),
 count=select([[5,'5 種類'],[3,'3 種類']]),mark=input('checkbox','',{checked:true});
 const targets=parts.filter(p=>!old.has(p.id)),selected=targets.find(p=>ids.has(p.id))||targets[0];
 const target=select(targets.map(p=>[p.id,p.name]),selected?.id);
 const pick=el('strong'),hint=el('small'),preview=el('p','','dd-readout');
 const gapField=field('元の片側すき間 mm',initialGap);
 const setup=stack(row(field('調整する部品',target),field('基準',mode)),pick,hint,
  row(gapField,field('中心値 mm',value),field('間隔 mm',step),field('候補',count)),preview,
  field('切り口に A〜E を刻印する',mark),el('small','切り口に刻印の余白がない場合は、ファイル名と配置表で識別します。相手の部品は共通で1点分です。'));
 const box=card(field('はめ合いをまとめて試す',enabled),setup);
 let face=null;
 function settings(){
  return {mode:mode.value,centerValue:value.valueAsNumber,initialGap:mode.value==='gap'?initialGap.valueAsNumber:0,
   step:step.valueAsNumber,count:+count.value,face,mark:mark.checked};
 }
 function describe(){
  setup.hidden=!enabled.checked;
  gapField.hidden=mode.value!=='gap';
  hint.textContent=({inside:'内径を広げるときはプラス。補正の半分だけ内壁を移動します。',outside:'外径を太くするときはプラス。補正の半分だけ外壁を移動します。',gap:'入力した元のすき間を基準に、相手は固定して選択した面を動かします。',face:'プラスで材料を増やし、マイナスで削ります。'})[mode.value];
  pick.textContent=face?'調整面を選択済み　'+face.point.map(x=>rounded(x,2)).join(', ')+' mm':'上の部品で調整する面をクリックしてください。';
  try{preview.textContent=fitSeries(settings()).map(c=>c.code+'　'+rounded(c.value)+' mm').join('　／　');}
  catch(e){preview.textContent=e.message;}
 }
 const change=()=>{describe();changed(true);};
 function selectTarget(){
  if(enabled.checked&&target.value)include(target.value);
  describe();changed();
 }
 enabled.onchange=selectTarget;
 target.onchange=()=>{face=null;selectTarget();};
 mode.onchange=()=>{const gap=mode.value==='gap';value.value=gap?'.2':'0';step.value=gap?'.05':'.1';count.value=gap?'3':'5';change();};
 for(const control of [step,count,value,initialGap,mark])control.oninput=change;
 function pickFace(bodyId,point,normal){
  if(!enabled.checked)return true;
  if(bodyId!==target.value)return false;
  face={bodyId,point,normal};describe();return true;
 }
 function validate(){
  if(!enabled.checked)return;
  const series=settings();fitSeries(series);
  if(!ids.has(target.value))throw Error('調整する部品を「部品を選ぶ」でチェックしてください。');
  if(!face)throw Error('調整面をクリックしてください。');
  return series;
 }
 function resultCard(spec,valid,restored=false){
  const options=fitSeries(spec),which=select(options.map(c=>[c.code,c.code+'　'+rounded(c.value)+' mm']),options[Math.floor(options.length/2)].code);
  const label=el('small'),part=parts.find(p=>p.id===spec.face.bodyId);
  const apply=button('形を比較して設計に反映',()=>scope.run(apply,async()=>{
   const choice=options.find(c=>c.code===which.value);
   if(!valid())throw Error('条件が変わりました。試験片を作り直してください。');
   if(!choice.distance)return;
   which.disabled=true;
   try{
    await applyProduction(scope,session,'はめ合い '+choice.code+'・'+fitModes[spec.mode]+' '+rounded(choice.value)+' mm',
     fitOperation(null,spec.face,choice,spec.mode),valid);
   }finally{which.disabled=false;update();}
  }),'primary');
  const update=()=>{
   const c=options.find(o=>o.code===which.value);apply.disabled=!c.distance;
   label.textContent=c.distance?'元の部品の選択面を '+rounded(c.distance,4)+' mm 移動します。刻印は試験片だけです。':'元の形と同じです。変更の必要はありません。';
  };
  which.onchange=update;update();
  const result=card(el('h4',part.name+'　／　'+fitModes[spec.mode]),row(field(restored?'記録した候補':'最適な候補',which),apply),label);
  if(!restored){
   const feedback=el('small','前回の試し刷り1件を設計に記録できます。印刷後、選んだ値を反映できます。');
   const save=button('試し刷りを記録',()=>scope.run(save,async()=>{
    if(!valid())throw Error('試験片を作り直してください。');
    setProduction({fit:{...spec,signature:partSignature(part)}});
    feedback.textContent='記録しました。設計をファイル保存すると、開き直して「テスト片」から値を反映できます。';
    previous();
   }));
   result.append(row(save,feedback));
  }
  return result;
 }
 const memory=stack();
 function previous(){
  memory.replaceChildren();
  const {fit}=savedProduction();
  if(!fit||old.size)return;
  const part=parts.find(p=>p.id===fit.face.bodyId),history=el('details');
  history.append(el('summary','記録した試し刷りから反映'+(part?'　'+part.name:'')));
  if(part&&fit.signature===partSignature(part)){
   const match=()=>JSON.stringify(savedProduction().fit)===JSON.stringify(fit);
   history.append(el('small','前回の試し刷りと同じ形です。相手の部品や印刷条件に変更がないかご確認ください。'),resultCard(fit,match,true));
  }else history.append(note('調整した部品がないか、形状または位置が変わっています。もう一度試し刷りの面を指定してください。',true));
  history.append(button('記録を消す',()=>{setProduction({fit:null});previous();}));
  memory.append(history);
 }
 function winner(data,valid){
  const spec=validate(),result=resultCard(spec,valid);
  const missing=data.parts.filter(p=>p.code&&!p.marked);
  if(spec.mark&&missing.length)result.prepend(note('刻印スペース不足　'+missing.map(p=>p.code).join('、')+'。印刷配置の対応表を参照してください。',true));
  return result;
 }
 previous();
 describe();
 const followSelection=()=>{
  if(enabled.checked&&!ids.has(target.value)){
   const next=targets.find(p=>ids.has(p.id));
   if(next)target.value=next.id;
   face=null;describe();
  }
 };
 return {box,memory,validate,pickFace,winner,followSelection,focus:id=>!enabled.checked||target.value===id};
}
