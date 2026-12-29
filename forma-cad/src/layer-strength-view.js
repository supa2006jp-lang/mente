import {button,field,el,table,note,select,row,card,heading,stack} from './design-controls.js';
import {vector,readings,axisVector,targetSelect,marker,rod,details} from './workshop-ui.js';
import {trialSession} from './trial-session.js';
import {orbitStage} from './trial-view.js';
import {printOrientations} from './print-layout.js';
import {partBounds,rounded} from './trial-core.js';
import {screenLayers,sectionOverlay} from './layer-strength.js';

export async function render(scope){
 const {api,status,view,run,open}=scope,s=trialSession(scope);
 view.append(heading('印刷方向と折れやすさ','固定位置と力をかける位置を結んだ部材を、片持ちの棒に見立てて比較します。'));
 s.explain();
 const parts=await s.load();s.check();
 const selectPart=targetSelect(parts,api),up=select(printOrientations);
 const anchor=vector('固定位置',[0,0,0]),point=vector('力をかける位置',[0,0,0]);
 const pick=select([['anchor','固定位置'],['point','力をかける位置']]);
 const direction=select(['-Z','+Z','-Y','+Y','-X','+X'].map(id=>[id,id+' 方向']));
 const reportPane=stack(),explanation=el('small'),stage=orbitStage(scope,{height:278,fitProjection:true,onPick:(_,p)=>{
  (pick.value==='anchor'?anchor:point).write(p);pick.value=pick.value==='anchor'?'point':'anchor';reset();
 }});
 let part,report,token=0,d,fit=true;
 const force=()=>axisVector(direction.value[1]).map(n=>n*(direction.value[0]==='-'?-1:1));
 function show(opt){
  const a=anchor.read(),b=point.read(),f=force(),tip=b.map((v,i)=>v+f[i]*.22*d);
  const extra=opt?sectionOverlay(report,opt):[];
  const dir=axisVector(up.value[0].toUpperCase()).map(x=>x*(up.value[1]==='-'?-1:1));
  const end=a.map((v,i)=>v+dir[i]*d*.18);
  stage.show([{...part,opacity:opt?.32:.75,tint:0x5594bb,outline:true},...extra,
   marker(a,.024*d,'a',0x0863b3),marker(b,.024*d,'b',0x7c309d),rod(b,tip,.009*d,'force',0x7c309d),
   marker(tip,.016*d,'tip',0x7c309d),rod(a,end,.008*d,'z',0x07864b),marker(end,.012*d,'up',0x07864b)],{fit});
  fit=false;
 }
 function reset(){
  token++;report=null;reportPane.replaceChildren();status('');explanation.textContent='';
  try{show();}catch(e){status(e.message);}
 }
 function change(){
  part=parts.find(x=>x.id===selectPart.value);
  const {min,max}=partBounds(part),size=max.map((v,i)=>v-min[i]),k=size.indexOf(Math.max(...size));d=Math.max(...size);
  anchor.write(min.map((v,i)=>k===i?v:(v+max[i])/2));point.write(max.map((v,i)=>k===i?v:(v+min[i])/2));
  direction.value=k===2?'+X':'-Z';
  up.value=s.plan?.orientations?.[part.id]||'z+';fit=true;reset();
 }
 function summary(){
  if(!report){reset();return;}
  const current=report.options.find(r=>r.up===up.value),best=report.options.find(r=>r.fits);
  const less=best?100*(1-best.index/current.index):0;
  const {area,z}=current.worst;
  const choices=report.options.map(r=>{
   const b=button(r.label,()=>{up.value=r.up;summary();},r===current?'primary':'');
   return [b,rounded(r.index,3),r.fits?(r.index-best.index<1e-5?'候補':'範囲内'):'範囲外'];
  });
  const use=button('この向きで印刷配置を確認',()=>open('poses',{ids:[part.id],print:true,preferred:up.value}),'primary');
  use.disabled=!current.fits;
  reportPane.replaceChildren(readings([['注意断面の面積',rounded(area,2)+' mm²'],['固定位置から',rounded(z,2)+' mm'],['調べた断面',report.checked+' / '+report.count]]),
   note(!best?'造形範囲に収まる向きがありません。':!current.fits?'指定した向きでは造形範囲を超えます。':
    less>.05?best.label+' などで層の向きによる影響を抑えられる可能性があります。':'選んだ向きは候補の一つです。支持と接地も確認してください。',!current.fits),
   table(['上向きにする面','相対指標 ↓','外形'],choices),use,
   el('small','赤は指標が最大の断面、橙は最大の7割以上の断面です。指標は同じ条件で小さいほど層間に負担が集中しにくい目安です。上下反転した組は同じ指標です。'));
  if(report.checked<report.count)reportPane.append(note('断面を取得できない位置があります。複数の部材や空間をまたぐ場合は部材ごとに確認してください。',true));
  explanation.textContent='組立座標で約 '+rounded(report.step,3)+' mm ごとに検査。部品をドラッグすると視点を変更できます。';
  show(current);
 }
 const runCheck=button('6方向を比較',()=>run(runCheck,async()=>{
  const at=++token;report=null;reportPane.replaceChildren();
  const result=await screenLayers(part,{anchor:anchor.read(),point:point.read(),force:force(),bed:api.profile().bed},async(i,count)=>{
   status('断面を確認中　'+i+' / '+count);await new Promise(resolve=>setTimeout(resolve,0));s.check();
   if(at!==token)throw Error('条件が変わりました。もう一度比較してください。');
  });
  if(at!==token)return;report=result;status('');summary();
 }),'primary');
 selectPart.onchange=change;up.onchange=summary;
 for(const c of [...anchor.controls,...point.controls,direction])c.onchange=reset;
 view.append(row(field('部品',selectPart),field('印刷方向',up)),stage.pane,
  el('small','青は固定位置、紫は力をかける位置と方向、緑は積層方向です。'),explanation,
  card(row(field('クリックで指定',pick),field('力の向き',direction)),details('位置を数値指定',anchor.pane,point.pane),runCheck),reportPane,
  note('単一部材の断面と荷重方向による簡易比較です。材質・充填・ねじり・接着・局所的な切り欠きは評価しません。耐荷重や安全性は判定できません。'));
 change();
}
