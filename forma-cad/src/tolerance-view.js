import {button,card,el,field,note,row,select,stack,heading} from './design-controls.js';
import {measure,readings} from './workshop-ui.js';
import {rounded} from './trial-core.js';
import {fitEnvelope} from './fit-envelope.js';

const mm=n=>rounded(n,5)+' mm';
export function describeBand(config){
 const {smallest,largest,tight,loose,hit,shift,excess}=fitEnvelope(config);
 const alert=tight||loose;
 return stack(readings([['最もきつい場合',mm(smallest),tight?'dd-alert':'dd-ok'],['最も緩い場合',mm(largest),loose?'dd-alert':'dd-ok']]),
  note([hit?'食い込みの可能性があります。':'',tight?'下限を下回ります。':'',loose?'上限を超えます。':'',
   shift===null?'寸法の移動だけでは収まりません。ばらつきの合計幅を '+mm(excess)+' 以上減らすか、許容範囲を見直してください。':
   shift?'設計上のすき間を '+mm(Math.abs(shift))+(shift>0?' 増やす':' 減らす')+'と範囲内に収まります。':'指定の許容範囲内です。'].join(''),alert||hit));
}
export function render(scope){
 const {view,open,api}=scope;
 view.append(heading('印刷誤差とはめ合い','穴が小さく、軸が太くなる場合と、その逆の両方を確認します。'));
 view.append(row(button('複数部品の累積公差',()=>open('workshop',{tool:'stack'}))));
 const mode=select([['diameter','穴と軸（直径の差）'],['distance','向かい合う面のすき間']]);
 const a=measure('穴の直径 mm',4.3,.001),b=measure('軸の直径 mm',4,.001);
 const gap=measure('すき間 mm',.25),errorA=measure('穴の誤差 ±mm',.1,0),errorB=measure('軸の誤差 ±mm',.1,0);
 const min=measure('許容する最小値 mm',.1),max=measure('許容する最大値 mm',.45);
 const diameters=row(field('穴の直径 mm',a),field('軸の直径 mm',b)),distance=row(field('すき間 mm',gap));
 const first=field(' ',errorA),second=field(' ',errorB),help=el('small'),result=stack();
 const paint=()=>{
  const dia=mode.value==='diameter';diameters.hidden=!dia;distance.hidden=dia;
  const labels=dia?['穴の誤差','軸の誤差']:['面① の位置誤差','面② の位置誤差'];
  for(const [i,c] of [first,second].entries()){
   c.firstChild.nodeValue=labels[i]+' ±mm';
   c.querySelector('input').setAttribute('aria-label',labels[i]+' ±mm');
  }
  help.textContent=dia?'径の差が0.2 mmのとき、同心なら片側のすき間は0.1 mmです。誤差と許容値も直径で入力します。':'各面が相手側と反対側にずれる量を入力します。';
  if([...(dia?[a,b]:[gap]),errorA,errorB,min,max].some(v=>!v.value||!v.checkValidity())){
   result.replaceChildren(note('寸法と誤差を確認してください。',true));return;
  }
  const low=dia?a.valueAsNumber-b.valueAsNumber:gap.valueAsNumber;
  try{
   const data={low,errorA:errorA.valueAsNumber,errorB:errorB.valueAsNumber,min:min.valueAsNumber,max:max.valueAsNumber};
   const {smallest,largest}=fitEnvelope(data);
   result.replaceChildren(el('strong',(dia?'設計上の直径差　':'設計上のすき間　')+mm(low)),describeBand(data));
   if(dia)result.append(el('small','同心の片側換算　'+mm(smallest/2)+' 〜 '+mm(largest/2)));
  }catch(e){result.replaceChildren(note(e.message,true));}
 };
 mode.onchange=paint;
 for(const f of [a,b,gap,errorA,errorB,min,max])f.oninput=paint;
 view.append(card(field('検査方法',mode),diameters,distance,row(first,second),help,row(field('許容最小 mm',min),field('許容最大 mm',max))),
  result,el('small','初期値は試算用です。材料や印刷方向ごとに実測した誤差を指定してください。負の値は食い込みです。'));
 if(api.meshes().size>=2)view.append(row(button('モデルの2面を選んで検査',()=>open('assembly',{gap:true,tolerance:true}),'primary'),button('テスト片を作る',()=>open('sample'))));
 paint();
}
