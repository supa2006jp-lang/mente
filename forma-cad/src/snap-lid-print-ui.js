import {saveStl} from './save-stl.js';
import {sampleSettings} from './snap-lid-replacement.js';

export function snapPrintControls({$,kernel,checkedGeneratedStl,download,show,current,notify}){
 const box=document.createElement('fieldset');
 box.style.cssText='margin:12px 0;min-width:0;border-radius:7px;border:1px solid #497182;padding:10px 12px';
 box.innerHTML=`<legend>はめ合いテスト・蓋の印刷</legend>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center">
  <label style="margin:0">刻み (mm)<input id="snap-lid-sampleStep" form="snap-lid-trial" type="number" min=".01" max=".5" step=".01" value=".05"></label>
  <button type="button" id="snap-lid-samplePreview">3組をプレビュー</button>
 </div>
 <div id="snap-lid-sampleTable" style="font-size:13px;line-height:1.6;margin:10px 0"></div>
 <small>山を含む接合部を切り出します。同じ穴数の本体と蓋を組み合わせてください。実物とたわみ方が異なるため、きつさの比較用です。</small>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
  <button type="button" id="snap-lid-saveSamples">3組をSTL保存</button>
  <button type="button" id="snap-lid-saveLid">蓋だけSTL保存</button>
 </div>
 <small id="snap-lid-printStatus" role="status" style="display:block;margin-top:6px;line-height:1.5"></small>`;
 $('section').after(box);
 const step=$('sampleStep'),preview=$('samplePreview'),lid=$('saveLid'),save=$('saveSamples'),table=$('sampleTable'),status=$('printStatus');
 let state=null,job=0,visible=false,working=false,calculating=false,ready=null;
 function update(){
  preview.textContent=visible?'製品に戻る':'3組をプレビュー';
  lid.disabled=working||!state;save.disabled=preview.disabled=true;
  table.replaceChildren();table.style.color='';
  if(!state)return;
  try{
   const spec=state.spec;
   const tests=sampleSettings(spec,step.valueAsNumber);
   const grid=document.createElement('div');
   grid.style.cssText='display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;text-align:center';
   tests.forEach((t,i)=>{
    const cell=document.createElement('div');
    cell.style.cssText='padding:6px 0;border:1px solid '+(i===1?'#48c6de':'#426074')+';background:#21394a;border-radius:5px;font-variant-numeric:tabular-nums';
    const title=document.createElement('div');title.textContent=(i+1)+'穴・'+['緩め','現在','きつめ'][i];
    const value=document.createElement('strong');value.textContent=t.clearance.toFixed(2)+' mm';
    cell.append(title,value);grid.append(cell);
   });
   table.append('片側のすき間',grid);save.disabled=preview.disabled=working;
  }catch(e){table.textContent=e.message;table.style.color='#ffb295';}
 }
 function reset(next=null){
  job++;if(calculating)kernel.reset();
  calculating=working=visible=false;state=next;ready=null;status.textContent='';update();
 }
 step.addEventListener('input',e=>{
  e.stopPropagation();if(visible)show(null);reset(state);
 });
 function report(message,bad=false){status.style.color=bad?'#ffb295':'#8be2ef';status.textContent=message;}
 async function run(kind){
  if(working||!state||!current(state))return;
  if(kind==='preview'&&visible){visible=false;show(null);report('製品のプレビューに戻りました。');update();return;}
  const target=state,token=++job,{spec,result,history}=state;
  const valid=()=>token===job&&current(target);
  working=true;update();
  const samples=kind!=='lid';
  report(samples?'3組の接合部を計算中…':'蓋を印刷方向に配置しています…');
  async function outputs(){
   if(!valid())throw Error('モデルが変更されました。');
   calculating=true;
   try{
    if(samples){
     const data=ready??await kernel.run(history,{...spec,type:'snapLidSamples',sampleStep:step.valueAsNumber});
     if(!valid())throw Error('設定が変更されました。');
     ready=data;return data.outputs;
    }
    const data=spec.pose==='print'?result:await kernel.run(history,{...spec,pose:'print'});
    const out=data.outputs.find(o=>o.id===spec.lidTarget);
    if(!out)throw Error('蓋の形状が見つかりません。');
    return [out];
   }finally{if(token===job)calculating=false;}
  }
  try{
   if(kind==='preview'){
    const data=await outputs();if(!valid())return;
    visible=true;show(data);report('手前が本体、奥が蓋です。水色と橙色で同じ穴数を組み合わせます。');return;
   }
   const suggestedName=samples?'snap-fit-3pairs.stl':'snap-lid-only.stl';
   const message=await saveStl(async()=>{
    const data=await outputs();if(!valid())throw Error('設定が変更されました。');
    report('印刷する形状を検査中…');
    return checkedGeneratedStl(data,{isCurrent:valid});
   },download,{suggestedName,isCurrent:valid});
   if(!valid())return;
   if(!message){report('保存をキャンセルしました。');return;}
   report((samples?'テスト片を3組・6点':'蓋を1点')+'保存しました。');notify(message);
  }catch(e){if(valid())report(e.message,true);}
  finally{if(token===job){working=false;update();}}
 }
 preview.onclick=()=>run('preview');save.onclick=()=>run('samples');lid.onclick=()=>run('lid');
 reset();
 return {reset,get visible(){return visible;},get working(){return working;}};
}
