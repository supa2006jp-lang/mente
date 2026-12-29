import {button,card,el,field,input,note,row,select,stack,heading} from './design-controls.js';
import {rounded} from './trial-core.js';
import {trialSession,legend} from './trial-session.js';
import {orbitStage} from './trial-view.js';

import {describeBand} from './tolerance-view.js';
const palette=[0xdc3a38,0x10875e,0x236fcc];
export function gapColors({values,points},min,max){
 if(![min,max].every(v=>Number.isFinite(v)&&v>=0&&v<=1000)||min>max)throw Error('すき間の最小・最大を0〜1000 mmの範囲で指定してください。');
 const layers=palette.map((tint,i)=>({id:'gap'+i,tint,layer:'removed',flatColor:true,vertices:[],triangles:[],readings:[]}));
 for(const [i,v] of values.entries()){
  const item=layers[v<min-1e-6?0:v>max+1e-6?2:1];
  const n=item.vertices.length/3;
  item.vertices.push(...points.slice(i*9,i*9+9));item.triangles.push(n,n+1,n+2);item.readings.push(v);
 }
 return layers.filter(x=>x.readings.length);
}

export async function gapPane(scope){
 const {view,detail,api,status,run}=scope,session=trialSession(scope),prior=detail?.prior;
 view.append(heading('面のすき間を色で確認','① 基準の面、② 相手の面の順にクリックします。選ぶ部品だけを濃く表示します。'));
 const mix=prior?{previous:prior.previous,editions:prior.editions,retained:prior.retained}:{};
 const parts=prior?(await session.calculate({type:'trialParts',...mix,targets:prior.targets})).parts.map((p,i)=>({...p,name:prior.names.get(p.id)||session.name(p.id,i)})):await session.load();
 session.check();
 const choices=parts.map(p=>[p.id,p.name]);
 if(choices.length<2)throw Error('2個以上の部品が必要です。');
 const current=api.ids().find(id=>parts.some(p=>p.id===id)),first=prior?prior.targets.find(id=>!prior.retained.includes(id)):current||parts[0].id;
 const a=select(choices,first),b=select(choices,prior?.retained[0]||parts.find(p=>p.id!==first).id);
 const low=input('number',detail?.min??.15,{min:0,max:1000,step:'any'}),high=input('number',detail?.max??.35,{min:0,max:1000,step:'any'});
 const errorA=input('number',.1,{min:0,max:100,step:'any'}),errorB=input('number',.1,{min:0,max:100,step:'any'});
 const display=select([['nominal','設計値'],['low','最もきつい場合'],['high','最も緩い場合']]);
 const band=el('details'),range=stack();
 band.open=!!detail?.tolerance;
 band.append(el('summary','印刷誤差を含めて確認'),row(field('面① ±mm',errorA),field('面② ±mm',errorB),field('色の基準',display)),range);
 const faces=[null,null],pickers=[button('① 基準の面',()=>pick(0)),button('② 相手の面',()=>pick(1))];
 const info=el('p','','dd-readout'),readout=el('strong'),summary=stack();
 let active=0,result=null,layers=[],serial=0;
 const showPart=input('checkbox','',{checked:true});
 const stage=orbitStage(scope,{height:320,onPick:(id,point,normal,index)=>{
  if(active<0){
   const value=layers.find(l=>l.id===id)?.readings[index];
   if(value!=null)readout.textContent='クリック位置の近く　'+rounded(value)+' mm';
   return;
  }
  if(id!==[a,b][active].value)return;
  faces[active]={bodyId:id,point,normal};result=null;summary.replaceChildren();serial++;
  if(!faces[1-active])pick(1-active);else ready();
 }});
 const check=button('すき間を測る',()=>run(check,async()=>{
  const ticket=++serial;
  if(!faces.every(Boolean)||a.value===b.value)throw Error('異なる2部品の面を選択してください。');
  stop.hidden=false;
  let data;
  try{data=await session.calculate({type:'trialGap',...mix,faceA:faces[0],faceB:faces[1]});}
  finally{stop.hidden=true;}
  if(ticket!==serial)return;
  result=data;active=-1;status('');paint(true);
 }),'primary');
 function mark(){
  pickers.forEach((btn,i)=>{btn.classList.toggle('primary',active===i);btn.textContent=['① 基準の面','② 相手の面'][i]+(faces[i]?' ✓':'');});
  check.disabled=!faces.every(Boolean)||a.value===b.value;
 }
 function pick(i){
  serial++;active=i;mark();range.replaceChildren();readout.textContent='';summary.replaceChildren();
  info.textContent=(i?'② 相手':'① 基準')+' の面をクリックしてください。';
  const id=[a,b][i].value;
  stage.show(parts.filter(p=>p.id===id).map(p=>({...p,tint:i?0xd39642:0x258ca6})));
 }
 function ready(){
  active=-1;mark();layers=[];
  info.textContent='2面を選びました。「すき間を測る」を押してください。';
  stage.show(parts.filter(p=>[a.value,b.value].includes(p.id)).map(p=>({...p,opacity:.65,pickable:false})));
 }
 function paint(fit=false){
  if(!result||active>=0)return;
  try{
   const config={low:Math.min(result.low,result.nearest.distance),high:result.high,errorA:errorA.valueAsNumber,errorB:errorB.valueAsNumber,min:low.valueAsNumber,max:high.valueAsNumber};
   const shift=band.open?({nominal:0,low:-1,high:1}[display.value])*(config.errorA+config.errorB):0;
   if(band.open)range.replaceChildren(describeBand(config),el('small','入力した2面の位置誤差を合算します。最小は最短距離と測定点、最大は測定点からの目安です。'));
   layers=gapColors(shift?{...result,values:result.values.map(v=>v+shift)}:result,config.min,config.max);
   readout.textContent='';status('');
  }
  catch(e){status(e.message,true);stage.show([]);summary.replaceChildren();range.replaceChildren();readout.textContent='';return;}
  mark();
  info.textContent='選択面同士の最短距離　'+rounded(result.nearest.distance)+' mm';
  const bg=showPart.checked?parts.filter(p=>[a.value,b.value].includes(p.id)).map(p=>({...p,pickable:false,opacity:.12})):[];
  stage.show([...bg,...layers],{fit});
  summary.replaceChildren(legend([['#dc3a38','狭い・食い込み'],['#10875e','指定範囲内'],['#236fcc','広い']]),
   note('基準面上の '+result.values.length+' 点　'+rounded(result.low)+' 〜 '+rounded(result.high)+' mm。色の付いた面をクリックすると近くの値を表示します。'),
   el('small','最短距離は選択した2面のCAD形状で計測します。色は各区画の中心から相手面への距離の目安です。相手の内部は負で表示します。'));
 }
 for(const [i,c] of [a,b].entries())c.onchange=()=>{
  const other=[b,a][i];
  if(other.value===c.value){other.value=parts.find(p=>p.id!==c.value).id;faces[1-i]=null;}
  faces[i]=null;result=null;pick(i);
 };
 for(const c of [low,high,errorA,errorB])c.oninput=()=>paint();
 band.ontoggle=display.onchange=()=>paint();
 showPart.onchange=()=>paint(true);
 const stop=button('中止',()=>{serial++;session.cancel();status('計算を中止しました。');});stop.hidden=true;
 view.append(card(row(field('基準',a),pickers[0]),row(field('相手',b),pickers[1])),stage.pane,info,
  row(field('最小 mm',low),field('最大 mm',high),check,stop),row(field('部品を薄く重ねる',showPart),readout),band,summary);
 pick(0);
}
