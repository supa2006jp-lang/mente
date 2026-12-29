import {button,card,row,field,note,select,stack,heading,el} from './design-controls.js';
import {measure,numbers,targetSelect,readings,marker} from './workshop-ui.js';
import {trialSession,cancelControl} from './trial-session.js';
import {editableFields,setSize} from './mate-dimensions.js';
import {recalculate,inspectPart,confirmEdit} from './review-dimensions.js';
import {orbitStage} from './trial-view.js';
import {partBounds,rounded} from './trial-core.js';
import {suggestSizeDriver,solveTarget,measureSpan} from './size-target.js';

export async function render(scope){
 const {api,view,run,status}=scope,s=trialSession(scope);
 view.append(heading('目標寸法からの逆算','仕上げたい内寸・外寸・肉厚を選び、どの工程の寸法を動かすか指定します。'));
 const fields=editableFields(s.source).filter(f=>!f.follow&&!f.signed);
 if(!fields.length){view.append(note('元の寸法を変更できる円・長方形・押し出し・シェルなどを用意してください。式で決まる寸法は対象外です。'));return;}
 s.explain();
 const parts=await s.load({precise:true});s.check();
 const target=targetSelect(parts,api),axis=select([['0','X 方向'],['1','Y 方向'],['2','Z 方向']]);
 const mode=select([['inside','内寸（線上で最大の空間）'],['outside','外寸（全体）'],['skin','肉厚（マイナス側の最初の壁）']]);
 const u=measure('測定位置 1 %',50,.01,99.99),v=measure('測定位置 2 %',50,.01,99.99);
 const loc=row(field('Y 位置 %',u),field('Z 位置 %',v));
 const desired=measure('目標寸法 mm',50,.001,20000),key=select(fields.map(f=>[f.tag,f.description+'　'+rounded(f.value,5)+' mm']));
 const hint=stack(),output=stack(),stage=orbitStage(scope,{fitProjection:true,height:235});
 const part=()=>parts.find(p=>p.id===target.value);
 let version=0,span;
 function clear(){version++;output.replaceChildren();status('');}
 function show(p,dim,first){
  const asset={...p,tint:0x2289a7,opacity:.46,outline:true};
  const dots=dim?[dim.a,dim.b].map((x,i)=>marker(x,Math.min(1,Math.max(.15,dim.value*.017)),i,0xda482d)):[];
  stage.show([asset,...dots],{fit:first});stage.highlightSegments(dim?new Float32Array([...dim.a,...dim.b]):[]);
 }
 function refresh(first=false,recommend=false){
  clear();span=null;
  const i=+axis.value;
  loc.hidden=mode.value==='outside';
  for(const [k,f] of [...loc.children].entries())f.firstChild.nodeValue='XYZ'[(i+k+1)%3]+' 位置 %';
  const p=part();
  if(recommend)key.value=suggestSizeDriver(s.source,fields,p.id,i,mode.value).tag;
  try{
   span=measureSpan(p,i,mode.value,loc.hidden?[50,50]:numbers([u,v]));
   const b=partBounds(p);
   hint.replaceChildren(readings([['現在の測定値',rounded(span.value,5)+' mm'],['全体の外寸',rounded(b.max[i]-b.min[i],4)+' mm']]));
  }catch(e){hint.replaceChildren(note(e.message,true));}
  show(p,span,first);
 }
 const compute=button('寸法を逆算',()=>run(compute,async()=>{
  clear();const token=version;
  if(!span)throw Error('測定方向と位置を確認してください。');
  const source=fields.find(f=>f.tag===key.value),[goal]=numbers([desired]),id=part().id;
  const initial=span,kind=mode.value,index=+axis.value,uv=loc.hidden?[50,50]:numbers([u,v]);
  const valid=()=>token===version&&s.current();
  const answer=await solveTarget(source.value,goal,initial.value,async(value,k)=>{
   if(!valid())throw Object.assign(Error('入力が変わりました。'),{code:'cancelled'});
   const next=s.source.slice();next[source.index]=setSize(next[source.index],source,value);
   status('再計算 '+k+' 回目　'+source.title+' '+rounded(value,5)+' mm を確認中…');
   const features=await recalculate(s,{next,start:source.index});
   const p=await inspectPart(s,features,id);
   const dim=measureSpan(p,index,kind,uv);
   if(dim.crossings!==initial.crossings)throw Error('測定線が通る壁の数が変わりました。別の断面を指定してください。');
   return {...dim,p,features};
  },{min:source.gap?0:source.native ? .001 : .1});
  if(!valid())return;
  status('');show(answer.p,answer,false);
  output.append(card(readings([['変更前',rounded(initial.value,5)+' mm'],['再計算後',rounded(answer.value,5)+' mm','dd-ok'],['目標との差',rounded(answer.value-goal,5)+' mm']]),
   note('赤線が再計算後の測定範囲です。元の設計はまだ変更していません。')),
   confirmEdit(scope,s,'目標寸法からの逆算',answer.features,valid,{detached:true}));
 }),'primary');
 view.append(card(row(field('測定部品',target),field('測定する長さ',mode),field('測定方向',axis)),loc,stage.pane,hint,
  el('small','赤線の位置は部品の外形に対する割合です。内寸は指定した断面の最も広い空間を測ります。曲面は表示用メッシュに基づく近似値です。')),
  card(row(field('変更する寸法',key),field('目標寸法 mm',desired)),row(compute,cancelControl(scope,s))),output);
 for(const v of [axis,mode,target])v.onchange=()=>refresh(v===target,true);
 u.oninput=v.oninput=desired.oninput=key.onchange=()=>refresh();
 try{measureSpan(part(),0,'inside');}catch{mode.value='outside';}
 refresh(true,true);
}
