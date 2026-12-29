import {Box3} from 'three';
import {KernelClient} from './kernel-client.js';
import {designCompute} from './design-compute.js';
import {el,button,row,stack,card,select,field,note,heading,input,table} from './design-controls.js';

const directions=['+Z','-Z','+X','-X','+Y','-Y'];
export const axisVector=d=>[...'XYZ'].map(k=>k===d[1]?d[0]==='+'?1:-1:0);
const one=n=>Number(n.toFixed(2));
export function routePlan(item,items,direction){
 const axis=axisVector(direction),j=axis.findIndex(n=>n),sign=axis[j];
 const distance=Math.max(0,...items.map(o=>sign>0?o.high[j]-item.low[j]:item.high[j]-o.low[j]))+2;
 const blockers=items.filter(o=>o.id!==item.id&&axis.every((n,k)=>n===0?
  Math.min(o.high[k],item.high[k])-Math.max(o.low[k],item.low[k])>.001:
  sign>0?o.high[k]>item.low[k]+.001:item.high[k]>o.low[k]+.001)).map(o=>o.id);
 return {direction,axis,travel:Math.ceil(distance*10)/10,blockers};
}
export function assemblyOrder(items,baseId){
 // Remove the least obstructed part until a cycle remains. Reversing that
 // order gives an insertion candidate; a cycle is never labelled impossible.
 const remaining=new Map(items.map(i=>[i.id,directions.map(d=>routePlan(i,items,d))]));
 const order=[];
 while(remaining.size){
  let best=null;
  for(const [id,paths] of remaining){
   const path=paths.find(p=>p.blockers.every(other=>!remaining.has(other)));
   if(!path)continue;
   // Keep the preferred support in place until all removable parts are off.
   if(!best||best.id===baseId||id!==baseId&&path.travel<best.travel)best={id,...path};
  }
  if(!best)break;
  order.push(best);remaining.delete(best.id);
 }
 return {steps:order.reverse(),unresolved:[...remaining.keys()]};
}

// Head overlap is radial: half the difference in diameters. The stored
// boss engagement is a preset name, not a distance. For a rounded lid
// ridge, use the generated profile after rounding rather than its input.
export function measuredRetention(feature){
 const a=feature.analysis||{},s=feature.spec||{};
 if(s.type==='bossJoint'&&a.b4?.sockets?.length){
  const sockets=a.b4.sockets.map(socket=>(a.b4.head-socket.width)/2);
  if(sockets.every(Number.isFinite))return {name:'B4角ピンの片側の掛かり',value:Math.min(...sockets)};
 }
 if(s.type==='bossJoint'&&s.pinStyle==='snap'){
  const neck=a.holeDiameter??s.diameter+2*s.clearance;
  const value=(a.snap?.headDiameter-neck)/2;
  if(Number.isFinite(value))return {name:'割りボスの片側の掛かり',value};
 }
 if(s.type==='snapLid'&&s.ridge>0){
  const value=a.ridgeFit?.retention??a.retention??s.ridge-s.clearance;
  if(Number.isFinite(value))return {name:'被せ蓋の山の掛かり',value};
 }
 return null;
}
export function retentionWarnings(features,ids,profile){
 const warnings=[];
 for(const f of features){
  if(!(f.outputs||[]).some(o=>ids.has(o.id)))continue;
  const h=f.analysis?.offsetHinge,s=f.spec||{};
  const add=text=>warnings.push((f.name||s.type)+'　'+text);
  if(h){
   if(h.foundation==='side'&&(!h.retention||!(h.overlap>0)))add('軸の抜け止めの掛かりを確認できません。');
   else if(h.overlap>0&&h.overlap<profile.nozzleDiameter*.5)add('軸の抜け止めが '+one(h.overlap)+' mm です。ノズル径の半分未満のため、造形を確認してください。');
   if(h.latch&&Number.isFinite(h.latch.overlap)&&h.latch.overlap<=Math.max(h.axialClearance||0,profile.nozzleDiameter))add('爪の掛かり '+one(h.latch.overlap)+' mm が小さく、横ずれで外れるおそれがあります。');
   if(h.poseGap<h.minGap-.002)add('現在の開き角で指定したすき間を確保できません。');
  }
  const fit=measuredRetention(f);
  if(fit&&fit.value<=0)add(fit.name+'がありません。すき間や突起の寸法を確認してください。');
  else if(fit&&fit.value<profile.nozzleDiameter*.25)add(fit.name+'が '+one(fit.value)+' mm です。ノズル径の 1/4 未満のため、試し刷りで保持を確認してください。');
  if(s.type==='ballJoint'&&s.wall<profile.minWall)add('球受けが印刷条件の最小肉厚を下回ります。');
 }
 return warnings;
}
export function motionStatus(result,suffix){
 const hit=result.rows.find(r=>r.status==='interference');
 if(hit)return {text:'干渉あり　'+one(hit.value)+suffix,warning:true,ids:hit.rows?.filter(r=>r.status==='interference').map(r=>r.target)};
 if(result.rows.some(r=>!r.complete))return {text:'検査できない箇所あり',warning:true};
 const n=result.adaptive?.unresolved?.length||0;
 return {text:result.rows.length+' 位置で干渉なし'+(n?' ／ 未確認区間 '+n+' 件':''),warning:!!n};
}
function meshItems(api){
 const result=[];
 for(const [id,mesh] of api.meshes()){
  const bounds=new Box3().setFromObject(mesh);
  if(!bounds.isEmpty())result.push({id,low:bounds.min.toArray(),high:bounds.max.toArray()});
 }
 return result;
}
export function renderAssembly({api,view,status,run,alive,onLeave,close,open}){
 const source=api.features(),items=meshItems(api),ids=items.map(o=>o.id),name=id=>api.bodyName(id)||id;
 view.append(heading('組み立てを確認','非表示を含む全ボディを現在の組み付け位置で調べます。印刷用に並べ替えている場合は、先に組み付け位置へ戻してください。'));
 if(open&&items.length)view.append(row(...(items.length>1?[button('面のすき間を色分け',()=>open('assembly',{gap:true}))]:[]),button('組立説明書を作る',()=>open('guide')),button('旧部品との互換性を確認',()=>open('exchange'))));
 if(open&&items.length)view.append(row(button('重心・転倒チェック',()=>open('workshop',{tool:'balance'})),...(items.length>1?['fit','sequence'].map((tool,i)=>button(['印刷誤差とはめ合い','連動動作'][i],()=>open('workshop',{tool}))):[])));
 const warnings=retentionWarnings(source,new Set(ids),api.profile());
 if(warnings.length)view.append(note(warnings.join('\n'),true));
 if(items.length<2||items.length>250){view.append(note('組み立て検査には2〜250個のボディが必要です。'));return;}
 const retention=source.filter(f=>f.outputs?.some(o=>ids.includes(o.id))).flatMap(f=>{
  const a=f.analysis?.offsetHinge,fit=measuredRetention(f),rows=[];
  if(fit)rows.push([fit.name,fit.value]);
  if(a?.retention&&Number.isFinite(a.overlap))rows.push(['軸の抜け止め',a.overlap]);
  if(Number.isFinite(a?.latch?.overlap))rows.push(['ロック爪',a.latch.overlap]);
  return rows.map(([kind,value])=>[f.name||name(f.outputs[0].id),kind,one(value)+' mm']);
 });
 const order=assemblyOrder(items),choice=api.ids().find(id=>ids.includes(id))||order.steps.at(-1)?.id||ids.at(-1);
 const target=select(ids.map(id=>[id,name(id)]),choice);
 const direction=select(directions.map(d=>[d,d+' 側から']));
 const diameter=input('number','12',{min:1,max:100,step:.5}),angle=input('number',30,{min:-360,max:360,step:1});
 const help=el('small'),result=stack(),fields=[target,direction,diameter,angle];
 function hinge(){
  const op=source.slice().reverse().find(f=>f.outputs?.some(o=>o.id===target.value));
  return op?.analysis?.offsetHinge;
 }
 function describe(){
  const path=routePlan(items.find(i=>i.id===target.value),items,direction.value);
  const label=path.blockers.length?'外形の重なる部品　'+path.blockers.slice(0,4).map(name).join('、'):'外形上は直線で差し込み可能';
  help.textContent=label+'。回転は'+(hinge()?'記録されたヒンジ軸':'部品の外形中心を通る検査軸')+'で確認します。';
 }
 function updateDirection(){
  const current=items.find(i=>i.id===target.value);
  direction.value=directions.map(d=>routePlan(current,items,d)).sort((a,b)=>a.blockers.length-b.blockers.length)[0].direction;
  describe();
 }
 target.onchange=updateDirection;direction.onchange=describe;
 for(const f of fields)f.addEventListener('input',()=>result.replaceChildren());
 updateDirection();
 const selectBodies=ids=>button('場所を表示',()=>{close();api.selectBodies([...new Set(ids.filter(Boolean))]);});
 let controller;
 onLeave(()=>controller?.abort());
 const stop=button('中止',()=>controller?.abort());stop.hidden=true;
 const check=button('干渉と経路を検査',()=>run(check,async()=>{
  if(!angle.reportValidity()||!diameter.reportValidity()||!angle.value||!diameter.value)throw Error('検査する角度と直径を確認してください。');
  const id=target.value,path=routePlan(items.find(i=>i.id===id),items,direction.value),client=new KernelClient();
  controller=new AbortController();
  const signal=controller.signal,current=()=>api.features()===source&&alive()&&!signal.aborted;
  const request=(spec,progress)=>designCompute.run(()=>client.run(source,spec,{signal,onProgress:e=>status(progress+'　'+(e.stage||''))}),{signal,latest:current});
  fields.forEach(f=>f.disabled=true);stop.hidden=false;result.replaceChildren();
  try{
   status('部品同士の接触を調べています…');
   const audit=await request({type:'assemblyAudit',targets:ids,gapLimit:api.profile().clearance},'全体の検査');
   if(!current())return;
   const hits=audit.rows.filter(r=>r.status==='interference');
   result.append(note('現在位置の干渉　'+hits.length+' 組'+(audit.complete?'':'（未検査の組があります）'),!!hits.length||!audit.complete));
   if(hits.length)result.append(table(['干渉した部品','相手側',''],hits.slice(0,20).map(h=>[name(h.source),name(h.target),selectBodies([h.source,h.target])])));
   if(audit.unavailableIds?.length)throw Error('精密形状がないため経路を確認できません。対象　'+audit.unavailableIds.map(name).join('、'));
   const frame=hinge();
   const report=await request({type:'assemblyRoute',target:id,axis:path.axis,travel:path.travel,diameter:diameter.valueAsNumber,
    angle:angle.valueAsNumber,hinge:frame&&{axis:frame.axis,pivot:frame.pivot}},'経路の検査');
   if(!current())return;
   function detail(label,summary){
    const line=row(el('strong',label),el('span',summary.text,'dd-grow'));
    if(summary.ids?.length)line.append(selectBodies([id,...summary.ids]));
    line.classList.add(summary.warning?'dd-warn':'dd-note');result.append(line);
   }
   detail('差し込み',motionStatus(report.insertion,' mm'));
   if(report.rotation)detail('回転',motionStatus(report.rotation,'°'));
   const blocked=report.tool.rows.filter(r=>['contact','interference'].includes(r.status));
   detail('工具・指',{warning:blocked.length||!report.tool.complete,
    text:blocked.length?'接触・干渉あり':report.tool.complete?'検査用の円柱に干渉なし':'未検査の組あり',ids:blocked.map(r=>r.target)});
   status('検査を終了しました。固定側と接触するだけの箇所は、経路の干渉に含めません。');
  }catch(error){if(signal.aborted)status('検査を中止しました。');else throw error;}
  finally{client.reset();fields.forEach(f=>f.disabled=false);stop.hidden=true;}
 }),'primary');
 view.append(card(field('動かす部品',target),row(field('差し込み方向',direction),field('組立後の回転 (°)',angle)),
  field('工具・指の直径 (mm)',diameter),help,row(check,stop,...(open?[button('可動範囲の逃げ加工',()=>open('assembly',{relief:true,target:target.value}))]:[]))),result);
 if(retention.length)view.append(card(el('h4','抜け止めと爪の掛かり'),table(['工程','確認箇所','掛かり'],retention),
  el('small','接合を作成した時点の寸法です。後から削った箇所や、印刷後のたわみや保持力は実物で確認してください。')));
 const orderText=order.steps.map((s,i)=>(i+1)+'. '+name(s.id)+(i===0&&!order.unresolved.length?' を置く':'　'+s.direction+' 側から')).join('\n');
 view.append(card(el('h4','組み立て順の候補（外形による概算）'),
  ...(order.unresolved.length?[note('順番を決められない部品　'+order.unresolved.map(name).join('、')+'。個別に経路を確認してください。',true)]:[]),
  el('p',orderText||'外形同士が重なるため順番を特定できません。')),
  el('small','工具と指は、差し込み側の外形中心から長さ30 mmの円柱で確認します。移動・回転は複数位置での検査です。位置の間、ねじ込み、爪のたわみ、保持力は別途確認してください。'));
}
