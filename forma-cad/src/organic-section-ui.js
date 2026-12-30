import {applyColorFixes,checkColorFixes,colorFindings} from './organic-color-repair.js';
import {sectionModel,layerAt,layerZ,readSection,scanSections} from './organic-slices.js';
import {safe,button,group,note,range,select,block} from './organic-fields.js';

export function sectionPanel(s,t){
 return block('色の断面を上から確認',group(select('slicePitch','積層ピッチ',t.slicePitch,[...new Set([.08,.1,.12,.16,.2,.24,.28,.32,.36,t.slicePitch])].sort((a,b)=>a-b).map(v=>[v,v+' mm']))+
  select('sliceNozzle','ノズル径',t.sliceNozzle,[.2,.4,.6,.8].map(v=>[v,v+' mm'])))+
  '<div data-section-controls></div>')+
  block('目の欠け・色の浮き',group(button('sliceScan','全層を検査')+button('proofScan','加工後の形で検査'))+
   '<div data-section-scan aria-live="polite"></div>'+
   note('編集中は色の範囲で計算します。「加工後の形で検査」は実際に色や関節を分割して選択したプレートを確認します。モデルには確定しません。')+
   note('層の中央を調べる目安です。印刷前にスライサーで線幅とサポートを確認してください。'));
}
const mm=v=>Number(v.toFixed(2))+' mm';
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
export function sectionViewer(t,ui){
 let fixes=[],again=false,model,stage,report,job=0,layer=0,chosen='',element;
 function hide(){
  stage?.remove();stage=null;job++;element=null;
 }
 function reset(){hide();model=null;report=null;fixes=[];again=false;}
 function draw(){
  if(!stage||!model)return;
  const {width:w,height:h,items,size,step}=model;
  const canv=stage.querySelector('canvas'),ctx=canv.getContext('2d');
  const ids=readSection(model,layer),pic=ctx.createImageData(w,h),data=pic.data;
  const palette=items.map(a=>a&&rgb(a.color)),counts=new Map();
  for(let p=0;p<ids.length;p++){
   const id=ids[p];if(!id)continue;
   const color=items[id].color;
   counts.set(color,(counts.get(color)||0)+1);
   const q=4*((h-1-Math.floor(p/w))*w+p%w);
   data.set(palette[id],q);data[q+3]=!chosen||color===chosen?255:34;
  }
  ctx.putImageData(pic,0,0);
  const z=layerZ(model,layer);
  stage.querySelector('b').textContent=(model.exact?'加工後':'編集中')+'　'+layer+' / '+model.count+' 層　Z '+mm(z);
  stage.querySelector('small').textContent='上から　X '+mm(size[0])+' × Y '+mm(size[1])+'　検査間隔 約 '+mm(step);
  stage.querySelector('[data-section-colors]').innerHTML=Array.from(counts,([c,n])=>
   '<span><i style="background:'+safe(c)+'"></i>'+Number((n*step*step).toFixed(2))+' mm²</span>').join('')||'この層には材料がありません';
  const input=ui.el('[data-opt=sliceLayer]');
  if(input){
   input.value=layer;ui.el('[data-out=sliceLayer]').textContent=layer+' / '+model.count+' 層';
   input.setAttribute('aria-valuetext',layer+' 層　Z '+mm(z));
  }
 }
 function jump(i){if(!model)return;layer=Math.max(1,Math.min(model.count,Math.round(i)));draw();}
 function renderReport(){
  const host=ui.el('[data-section-scan]');if(!host||!report)return;
  const {problems,marks}=report;
  host.innerHTML=note((model.exact?'加工後':'編集中')+' ・ '+model.count+' 層を検査　'+(problems.length?'要確認 '+problems.length+' 件':marks.length?'欠け・浮きの候補なし':'別色の部位はありません'))+
   problems.map((p,i)=>button('sliceIssue-'+i,safe(p.name)+'　'+p.layer+' 層<br>'+safe(p.reason),false,'data-layer-warning')).join('')+
   (fixes.length?block('食い込み・色の厚みを自動補正',fixes.map(a=>note(safe(a.name)+'　'+safe(a.lines.join(' ／ ')))).join('')+
     group(button('sliceFix','補正して全層を再検査'))+note('配色はそのままです。反対側の壁と、周囲の色への影響を確認してから変更します。')):'');
 }
 async function scan(){
  if(!model)return;
  const stamp=++job,active=()=>stamp===job&&t.panel==='slices';
  const host=ui.el('[data-section-scan]');if(!host)return;
  report=null;fixes=[];
  host.innerHTML=note('断面を確認中…')+button('sliceCancel','検査を中止');
  try{
   const result=await scanSections(model,{active,progress:(a,b)=>{if(active())host.querySelector('p').textContent=a+' / '+b+' 層を確認中…';}});
   if(!active()||!result)return;
   fixes=colorFindings(ui.shape(),ui.mesh(),model,result,ui.state().motion);
   report=result;renderReport();jump(report.problems[0]?.layer||layer);
   ui.note('断面の検査が終わりました。'+(report.problems.length?'気になる部位を押すと、その層が見られます。':''));
  }catch(e){if(active()){host.textContent='';ui.note(e.message,true);}}
  finally{if(active()&&host.querySelector('[data-extra=sliceCancel]'))host.textContent='';}
 }
 async function fix(){
  if(!model||!report||!fixes.length||!ui.state().ready)return;
  const stamp=++job,mesh=ui.mesh(),list=fixes,host=ui.el('[data-section-scan]');
  const active=()=>job===stamp&&mesh===ui.mesh()&&t.panel==='slices';
  const opts={layerHeight:t.slicePitch,nozzle:t.sliceNozzle,motion:ui.state().motion};
  host.innerHTML=note('変更前と補正後の色を検査中…')+button('sliceCancel','検査を中止');
  try{
   const approved=await checkColorFixes(ui.shape(),mesh,list,opts,active);
   if(!active())return;
   if(!approved.length){renderReport();ui.note('ほかの色への影響か残る欠けがあるため、変更を見送りました。「色分け」で位置と範囲を確認してください。',true);return;}
   if(ui.change(s=>applyColorFixes(s,approved)))again=true;
  }catch(e){if(active()){renderReport();ui.note(e.message,true);}}
 }
 function show(proof){
  const host=ui.el('[data-section-controls]');
  if(!host||!ui.mesh())return;
  if(element===host&&stage)return;
  hide();element=host;
  try{
   if(!model){
    const opts={plate:t.slicePlate,nozzle:t.sliceNozzle,layerHeight:t.slicePitch,proof,motion:ui.state().motion};
    model=sectionModel(ui.shape(),ui.mesh(),opts);
    layer=layerAt(model,model.items.find(a=>a?.ink&&/目|眼|eye/i.test(a.name))?.z??(model.box.min[2]+model.box.max[2])/2);
    chosen='';
   }
   const inks=Array.from(new Set(model.items.slice(1).map(a=>a.color)));
   const tabs=model.items.slice(1).filter(a=>a.ink);
   host.innerHTML=(model.plates>1?select('slicePlate','プレート',model.plate,Array.from({length:model.plates},(_,i)=>[i,(i+1)+' 枚目'])):'')+
    range('sliceLayer','層番号',layer,1,model.count,1,' 層')+
    group(button('slicePrev','前の層')+button('sliceNext','次の層'))+
    select('sliceInk','強調する色',chosen,[['','すべて'],...inks.map((c,i)=>[c,'色 '+(i+1)+'　'+c])])+
    (tabs.length?note('確認したい部位の層に移動')+group(tabs.map(a=>button('slicePart-'+a.code,safe(a.name))).join('')):'')+
    (proof?button('proofBack','編集中の形に戻す'):'');
   stage=document.createElement('div');stage.className='og-horizontal';
   stage.innerHTML='<b></b><div class="og-layer-box"><canvas aria-label="色別の水平断面"></canvas></div><div data-section-colors></div><small></small>';
   ui.el('.og-view').append(stage);
   const c=stage.querySelector('canvas');c.width=model.width;c.height=model.height;
   draw();renderReport();
   if(again){again=false;scan();}
  }catch(e){host.textContent=e.message;ui.note(e.message,true);}
 }
 function option(k,v){
  if(k==='sliceLayer')jump(+v);
  else if(k==='sliceInk'){chosen=v;draw();}
  else if(['slicePitch','sliceNozzle','slicePlate'].includes(k)){
   const z=model&&layerZ(model,layer);t[k]=+v;reset();ui.repaint();
   if(model&&z!=null&&k!=='slicePlate')jump(layerAt(model,z));
  }else return false;
  return true;
 }
 function action(k){
  if(k==='sliceScan')scan();
  else if(k==='sliceFix')fix();
  else if(k==='sliceCancel'){job++;ui.el('[data-section-scan]').textContent='検査を中止しました。';}
  else if(k==='slicePrev'||k==='sliceNext')jump(layer+(k==='slicePrev'?-1:1));
  else if(k.startsWith('slicePart-')){
   const code=+k.split('-')[1],a=model.items[code];
   jump(report?.marks.find(m=>m.code===code)?.layer||layerAt(model,a.z));
  }else if(k.startsWith('sliceIssue-')){
   const p=report?.problems[+k.split('-')[1]];if(p)jump(p.layer);
  }else return false;
  return true;
 }
 return {action,option,show,scan,hide,reset};
}
