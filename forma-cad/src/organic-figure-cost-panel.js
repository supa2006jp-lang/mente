import {printFaces,activeCount} from './organic-figure-cost.js';
import {inspectPrint} from './organic-statue-save.js';

export const costFields='<details data-cost><summary>色替えを減らす</summary>'+
 '<small>6方向に置いて、同じ層に出る色を比較します。作品のポーズは変わりません。</small>'+
 '<div class="om-options"><button type="button" data-check-cost>色替えを調べる</button><button type="button" data-cost-cancel hidden>中止</button></div>'+
 '<small role="status" data-cost-note></small>'+
 '<div data-cost-result hidden><strong data-cost-totals></strong>'+
 '<label>プレート<select data-cost-plate></select></label>'+
 '<svg viewBox="0 0 256 60" data-cost-layers role="img" aria-label="各層で使う色の数。横軸は下層から上層"></svg>'+
 '<input type="range" data-cost-height min="1" aria-label="確認する層" step="1"><small data-cost-inks></small><div class="om-options" data-cost-hot></div>'+
 '<b>印刷方向の比較</b><small>枚数、次に色替えの推定回数の順です。押すと出力の向きに反映します。</small>'+
 '<div data-cost-choices></div><small data-cost-skip></small>'+
 '<b>色をまとめる候補</b><small>押すと配色に反映します。印刷色の項目から個別にも変更できます。</small>'+
 '<div data-combine-inks></div></div><button type="button" hidden data-cost-undo>配色を1つ戻す</button>'+
 '<small>外面の色と積層ピッチを使った目安です。色の順序、内部、サポート、パージ量はスライサーで変わります。時間と使用量はスライス後に確認してください。</small></details>'+
 '<label>印刷時の向き<select data-print-side></select></label><small data-side-note hidden></small>';

const number=x=>Number(x.toFixed(2));
const badge=color=>'<i class="om-chip" style="background:'+color+'"></i>';
const button=(parent,attr,key,click)=>{
 const b=document.createElement('button');b.type='button';b.dataset[attr]=key;b.onclick=click;parent.append(b);return b;
};
export function costPanel(node,parts,read,options,merge){
 const q=s=>node.querySelector(s),side=q('[data-print-side]'),run=q('[data-check-cost]'),cancel=q('[data-cost-cancel]');
 const output=q('[data-output="3mf"]');
 const result=q('[data-cost-result]'),note=q('[data-cost-note]'),plate=q('[data-cost-plate]'),bar=q('[data-cost-height]'),undo=q('[data-cost-undo]');
 const chart=q('[data-cost-layers]'),hot=q('[data-cost-hot]'),warning=q('[data-side-note]');
 side.replaceChildren(...Object.entries(printFaces).map(([k,v])=>new Option(v,k)));
 let report,sheet,request,previous=[],key;
 function sourceKey(){
  const p=read(),angles=Object.fromEntries(Object.entries(p.angles).filter(([,a])=>a.some(v=>v!==0)));
  return JSON.stringify([angles,p.lower,options()]);
 }
 function layer(){
  const i=+bar.value-1,mask=sheet.masks[i],{first,pitch}=report.heights;
  const where=number(i===0?0:first+(i-1)*pitch)+'〜'+number(first+i*pitch)+' mm';
  q('[data-cost-inks]').innerHTML=(i+1)+' 層　'+where+'　'+activeCount(mask)+'色 '+
   report.palette.map((c,k)=>mask&(1<<k)?badge(c):'').join('');
  chart.querySelector('line').setAttribute('transform','translate('+((i+.5)*256/sheet.count)+' 0)');
 }
 function current(){
  return report.choices.find(r=>r.side===side.value);
 }
 function drawPlate(){
  sheet=(current()||report.choices[0]).plates[+plate.value||0];bar.max=sheet.count;bar.value=sheet.hot[0]?.start||1;
  const colors=['#dae6e8','#a6ccc7','#349689','#e09828','#cd4737'];
  let svg='';
  for(let i=0;i<sheet.count;){
   const n=activeCount(sheet.masks[i]);let j=i+1;
   while(j<sheet.count&&activeCount(sheet.masks[j])===n)j++;
   const h=n*13+1;
   svg+='<rect fill="'+colors[n]+'" x="'+i*256/sheet.count+'" width="'+((j-i)*256/sheet.count+.08)+'" y="'+(57-h)+'" height="'+h+'"/>';
   i=j;
  }
  chart.innerHTML=svg+'<line x1="0" x2="0" y1="0" y2="60" stroke="#142f49" stroke-width="1.6"/>';
  hot.replaceChildren();layer();
  for(const {n,start,end} of sheet.hot){
   const b=button(hot,'costBand',start,()=>{bar.value=start;layer();});
   b.textContent=start+(end===start?'':'〜'+end)+'層 ・ '+n+'色';
  }
  if(!sheet.hot.length)hot.textContent='色替えが集中する層はありません。';
 }
 chart.onclick=e=>{const b=chart.getBoundingClientRect();bar.value=Math.floor((e.clientX-b.left)/b.width*sheet.count)+1;layer();};
 bar.oninput=layer;plate.onchange=drawPlate;
 function orient(){
  const name=printFaces[side.value];
  warning.hidden=side.value==='base';
  warning.textContent='出力のみ「'+name+'」に変更。接地とサポートを確認してください。';
  if(!report)return;
  const selected=current(),base=report.choices.find(c=>c.side==='base'),best=report.choices[0],row=selected||best;
  result.hidden=false;output.dataset.outOfBed=String(!selected);
  output.disabled=!selected||!!node.closest('[data-checking=true]');
  if(!selected){
   warning.hidden=false;warning.textContent='この向きの色付き3MFはA1 miniに収まりません。別の印刷方向を選んでください。';
   note.textContent='比較用に「'+printFaces[best.side]+'」の結果を表示しています。印刷方向はまだ変更していません。';
  }else note.textContent=best.changes<row.changes?'「'+printFaces[best.side]+'」で約 '+(row.changes-best.changes)+' 回削減できる見込みです。':
   '現在の向きは、同じ枚数以下の候補で色替えが最少です。';
  q('[data-cost-totals]').textContent=printFaces[row.side]+' ・ 推定 '+row.changes+' 回 ／ 複数色 '+row.multi+' 層';
  plate.replaceChildren(...row.plates.map((s,i)=>new Option((i+1)+' 枚目 ・ '+s.count+' 層 ／ 約 '+s.changes+' 回',String(i))));
  plate.parentElement.hidden=row.plates.length===1;drawPlate();
  const choices=q('[data-cost-choices]'),inks=q('[data-combine-inks]');choices.replaceChildren();inks.replaceChildren();
  for(const c of report.choices){
   const b=button(choices,'costSide',c.side,()=>{side.value=c.side;orient();});
   b.setAttribute('aria-pressed',String(selected===c));
   const caution=c.bedArea<10||base&&c.bedArea<base.bedArea*.4?'接地が小さい':
    base&&c.overhang>1.2*base.overhang?'サポート増の恐れ':'';
   b.innerHTML='<span>'+printFaces[c.side]+'</span><b>'+c.plates.length+'枚 ・ '+c.changes+'回</b>'+
    (caution?'<small>'+caution+'</small>':'');
   b.title='第1層付近の下面 '+Math.round(c.bedArea)+' mm² ・ 45°を超える張り出しの投影 '+Math.round(c.overhang)+' mm²';
  }
  q('[data-cost-skip]').textContent=report.skipped.length?'配置できない向き　'+report.skipped.map(c=>printFaces[c.side]).join('、'):'';
  if(!row.merges.length)inks.textContent='これ以上、色替えを減らせる組み合わせはありません。';
  for(const item of row.merges.slice(0,3)){
   const opt=options();
   const names=parts.filter((_,i)=>opt.colors[i]===item.from).map(p=>p.name);
   const b=button(inks,'costMerge',item.from,()=>{
    previous.push(merge(item));undo.hidden=false;
    invalidate();note.textContent='配色を変更しました。色を確認し、もう一度調べてください。';
   });
   const index=c=>opt.filamentOrder.indexOf(c)+1;
   b.innerHTML='<span>'+badge(item.from)+index(item.from)+' → '+badge(item.to)+index(item.to)+'</span><b>約 '+item.saved+' 回減</b><small></small>';
   b.lastElementChild.textContent=names.slice(0,3).join('、')+(names.length>3?' ほか'+(names.length-3)+'部品':'');
   b.title=names.join('、')+' の色を変更します';
  }
 }
 side.onchange=orient;
 function invalidate(message='姿勢・配色・関節の変更後はもう一度調べてください。'){
  if(!report&&!request&&!key)return;
  request?.abort();request=null;report=null;key=null;
  result.hidden=true;run.disabled=false;cancel.hidden=true;note.textContent=message;
  delete output.dataset.outOfBed;output.disabled=!!node.closest('[data-checking=true]');orient();
 }
 undo.onclick=()=>{
  const restore=previous.pop();if(restore)restore();
  undo.hidden=!previous.length;invalidate();note.textContent='1つ前の配色に戻しました。';
 };
 run.onclick=async()=>{
  if(request)return;
  const ctl=new AbortController();request=ctl;key=sourceKey();
  result.hidden=true;run.disabled=true;cancel.hidden=false;note.textContent='面の色と置き方を調べています…';
  try{
   const out=await inspectPrint(parts,read(),ctl.signal,msg=>{if(request===ctl)note.textContent=msg;},options());
   if(request!==ctl)return;
   if(key!==sourceKey()){invalidate();return;}
   report=out;orient();
  }catch(e){if(request===ctl)invalidate(e.message);}
  finally{if(request===ctl){request=null;run.disabled=false;cancel.hidden=true;}}
 };
 cancel.onclick=()=>invalidate('色替えの検査を中止しました。');
 const update=()=>{if(key&&key!==sourceKey())invalidate();};
 return {update,side:()=>side.value,close(){if(request)invalidate('検査を中止しました。');},dispose(){invalidate();}};
}
