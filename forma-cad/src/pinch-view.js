import {jobFeature} from './design-jobs.js';
import {row,field,card,el,button,stack,heading,note,input,select} from './design-controls.js';
import {measure,numbers,axisVector,axes,vector,readings,rod} from './workshop-ui.js';
import {trialSession,cancelControl} from './trial-session.js';
import {boxCenter,rounded} from './trial-core.js';
import {orbitStage} from './trial-view.js';
import {designId} from './design-revisions.js';
import {poseMatrix} from './motion-pose.js';
import {applyProduction} from './production-apply.js';
import {pinchStatus,reversePass} from './pinch-motion.js';

export async function render(scope){
 const {view,api,status,run}=scope,s=trialSession(scope);
 view.append(heading('配線の挟み込み検査','配線を固定し、ふたやレバーの回転・移動中に重なる箇所を赤く表示します。'));
 s.explain();
 const parts=await s.load();s.check();
 if(parts.length<2)throw Error('固定する配線と、動かす部品の2点が必要です。');
 const options=parts.map(p=>[p.id,p.name]),cables=s.source.filter(f=>f.spec?.type==='cablePath').map(f=>f.id);
 const wire=select(options,parts.find(p=>cables.includes(p.id))?.id||parts[1].id);
 const moving=select(options,api.ids().find(id=>id!==wire.value)||parts.find(p=>p.id!==wire.value).id);
 const part=id=>parts.find(p=>p.id===id);
 const mode=select([['rotate','回転'],['slide','直線移動']]);
 const axis=select([['hinge','記録したヒンジ軸'],...axes.map(a=>[a,a+' 軸']),['custom','軸を数値で指定']]);
 const pivot=vector('軸を通る点 mm',[0,0,0]),dir=vector('方向',[0,0,1]);
 const amount=measure('角度 °',90,-360,360),unit=field('角度 °',amount),gap=measure('必要なすき間 mm',.3,0,100);
 const count=measure('検査位置数',17,2,181,1);
 const slider=input('range',0,{min:0,max:100,step:1}),info=el('strong'),summary=stack(),list=stack(),advice=stack(),tip=el('small');
 const label={hit:'干渉',close:'接触・余裕不足',ok:'指定範囲内',unknown:'未確認'};
 const poseHint=el('small');
 slider.setAttribute('aria-label','検査する位置');
 let version=0,report=null,cut=null,shown=null,positions=null;
 const stage=orbitStage(scope,{fitProjection:true,height:295,onPick:(_,point)=>{
  if(mode.value!=='rotate'||axis.value==='hinge'||+slider.value)return;
  pivot.write(point);clear();
 }});
 const recorded=()=>[...s.source].reverse().find(f=>f.analysis?.offsetHinge?.pivot&&f.analysis.offsetHinge.axis&&f.outputs?.some(o=>o.id===moving.value))?.analysis.offsetHinge;
 function read(){
  if(wire.value===moving.value)throw Error('配線と動かす部品は別々に選びます。');
  const [travel,samples,clearance]=numbers([amount,count,gap]);
  const d=dir.read();
  if(!travel||Math.hypot(...d)<1e-7)throw Error('移動量と軸を 0 以外にしてください。');
  return {type:'cablePinch',motion:mode.value,axisVector:d,pivot:mode.value==='rotate'?pivot.read():[0,0,0],amount:travel,
   moving:moving.value,wire:wire.value,samples,gap:clearance};
 }
 function show(fit=false){
  const item=report?.rows[+slider.value],pos=report?item.value:+amount.value*(+slider.value)/100;
  if(positions)positions.value=slider.value;
  const tag=item?pinchStatus(item,+gap.value):null;
  const hit=tag==='hit',visual=[];
  const fmt=mode.value==='slide'?' mm':'°';
  info.textContent=rounded(pos)+fmt+(item?'　'+label[tag]+(hit?'　重なり '+rounded(item.volume,4)+' mm³':Number.isFinite(item.distance)?'　距離 '+rounded(item.distance,4)+' mm':''):'　検査前');
  if(hit&&item.highlight)visual.push({...item.highlight,id:'red',tint:0xe01a2b,flatColor:true,pickable:false});
  if(tag==='close'&&item.points&&item.points.length===2&&item.distance>.0001)visual.push(rod(...item.points,.14,'gap',0xf09d06));
  const models=[{...part(wire.value),tint:hit&&!item.highlight?0xeb3030:0x00837b,opacity:hit?.36:1,outline:true},
   {...part(moving.value),...cut,tint:cut?0x29a164:0x517398,opacity:hit?.3:.68,outline:true}];
  // Slider motion on clear intervals only changes the moving part's pose.
  const identity=visual.length?null:[wire.value,moving.value,!!cut,hit].join('/');
  if(fit||!identity||identity!==shown)stage.show([...models,...visual],{fit});
  shown=identity;
  const spec=read();
  const matrix=poseMatrix({...spec,origin:spec.pivot,angle:spec.amount,travel:spec.amount},pos/spec.amount);
  stage.pose(moving.value,matrix);
 }
 function clear(fit=false){
  version++;report=null;cut=null;shown=null;positions=null;tip.textContent='';
  slider.max=100;slider.value=0;summary.replaceChildren();list.replaceChildren();advice.replaceChildren();status('');
  try{read();show(fit);}catch(e){info.textContent=e.message;}
 }
 function axisChanged(reset=false){
  const turn=mode.value==='rotate',hinge=recorded();
  if(reset)axis.value=hinge&&turn?'hinge':'Z';
  axis.options[0].disabled=!hinge||!turn;
  if(axis.value==='hinge'&&axis.options[0].disabled)axis.value='Z';
  const h=axis.value==='hinge'?hinge:null;
  if(reset||h)pivot.write(h?.pivot||boxCenter(part(moving.value)));
  if(axis.value!=='custom')dir.write(h?.axis||axisVector(axis.value));
  dir.pane.hidden=axis.value!=='custom';pivot.pane.hidden=!turn;
  for(const c of pivot.controls)c.disabled=!!h;
  amount.min=turn?-360:-10000;amount.max=turn?360:10000;
  unit.firstChild.nodeValue=turn?'角度 °':'移動量 mm';amount.setAttribute('aria-label',unit.firstChild.nodeValue);
  poseHint.textContent=h?'ヒンジ接合の軸を使います。':turn?'始点で部品をクリックすると軸の位置が変わります。逆回転はマイナスです。':'逆方向の移動はマイナスです。';
  clear(reset);
 }
 function showReport(result,spec){
  report=result;summary.replaceChildren();list.replaceChildren();positions=null;
  const rows=report.rows,find=kind=>rows.filter(r=>pinchStatus(r,spec.gap)===kind);
  const hit=find('hit'),near=find('close'),missing=find('unknown');
  const gaps=rows.filter(r=>r.complete&&Number.isFinite(r.distance)).map(r=>r.distance);
  summary.append(el('strong',cut?'加工後の再検査':'加工前の検査'));
  if(gaps.length)summary.append(el('small','確認した位置の最小すき間　'+rounded(Math.min(...gaps),4)+' mm'));
  summary.append(readings([['検査位置',rows.length+' か所'],['干渉',hit.length+' か所',hit.length?'dd-alert':'dd-ok'],['余裕不足',near.length+' か所'],['未確認位置',missing.length+' か所']]));
  if(result.unresolved.length)summary.append(note('位置の間に未確認の区間が '+result.unresolved.length+' 件あります。必要に応じて検査位置数を増やしてください。',true));
  const alerts=rows.filter(r=>pinchStatus(r,spec.gap)!=='ok');
  const selectPosition=i=>{slider.value=i;show();};
  slider.max=rows.length-1;
  selectPosition(rows.indexOf(hit.find(r=>r.highlight)||hit[0]||alerts[0]||rows[0]));
  if(alerts.length){
   positions=select(alerts.map(r=>[rows.indexOf(r),rounded(r.value)+(spec.motion==='slide'?' mm':'°')+'　'+label[pinchStatus(r,spec.gap)]]),slider.value);
   positions.onchange=()=>selectPosition(positions.value);list.append(field('注意が必要な位置に移動',positions));
  }
  return hit.length+near.length;
 }
 const check=button('動かして検査',()=>run(check,async()=>{
  clear();const spec=read(),token=version;
  const result=await s.calculate(spec);if(token!==version)return;
  const problems=showReport(result,spec);
  if(problems){
   const proposal=button('可動部品の逃げ加工を試す',()=>run(proposal,async()=>{
    const operation=reversePass(spec,designId());
    status('配線の通過範囲をふた側から削れるか確認中…');
    const data=await s.calculate(operation);
    if(token!==version)return;
    const report=data.analysis.motionRelief;
    const valid=()=>token===version;
    const apply=button('比較して逃げ加工を反映',()=>run(apply,()=>applyProduction(scope,s,'配線の逃げ加工',operation,valid,{operation,data})),'primary');
    let after=null;
    const preview=button('加工後を表示',()=>{
     cut=cut?null:data.outputs.find(p=>p.id===moving.value);
     preview.textContent=cut?'加工前を表示':'加工後を表示';
     if(after)showReport(cut?after:result,spec);else show();
     tip.textContent=cut&&!after?'緑が加工後です。検査結果と赤い部分は加工前の位置です。「加工後を再検査」で更新できます。':'';
    });
    const recheck=button('加工後を再検査',()=>run(recheck,async()=>{
     const features=[...s.source,jobFeature({name:'配線の逃げ加工',spec:operation},data)];
     status('加工後のふたと配線を同じ動作範囲で再検査しています…');
     const checked=await s.client.request({features,spec},240000);
     s.check();if(!valid())return;
     after=checked;cut=data.outputs.find(p=>p.id===moving.value);
     preview.textContent='加工前を表示';tip.textContent='';
     const remaining=showReport(after,spec);
     const unknown=after.rows.filter(r=>!r.complete).length;
     status('加工後の検査　干渉・余裕不足 '+remaining+' か所 ／ 未確認 '+unknown+' か所・'+after.unresolved.length+' 区間',!!(remaining||unknown||after.unresolved.length));
    }));
    advice.replaceChildren(note('可動部品を '+rounded(report.removed)+' mm³ 削る案です。残りの肉厚や接合部を確認してください。',true),row(preview,recheck,apply),tip);
    status('');
   }));
   advice.append(note('配線を固定したまま、相手部品だけに逃げを設けます。配線の位置を変える方法もあります。'),row(proposal));
  }
  status('検査が終わりました。スライダーで各位置を確認できます。');
 }),'primary');
 moving.onchange=()=>axisChanged(true);
 wire.onchange=()=>clear(true);mode.onchange=()=>axisChanged(true);axis.onchange=()=>axisChanged();
 for(const c of [gap,count,amount,...dir.controls,...pivot.controls])c.oninput=()=>clear();
 slider.oninput=()=>{try{show();}catch(e){status(e.message,true);}};
 view.append(card(row(field('固定する配線・チューブ',wire),field('動かすふた・部品',moving)),stage.pane,info,slider,list,
  row(field('動き',mode),field('軸',axis),unit),dir.pane,pivot.pane,poseHint,
  row(field('必要なすき間 mm',gap),field('検査位置数',count)),row(check,cancelControl(scope,s))),
  summary,advice,note('2部品を剛体として、指定した位置と追加の中間位置を検査します。配線の変形や全角度の接触を保証するものではありません。赤は重なった部分で、細部を取得できない場合は配線全体を赤く示します。'));
 axisChanged(true);
}
