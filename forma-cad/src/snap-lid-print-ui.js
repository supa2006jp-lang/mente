import {saveStl} from './save-stl.js';
import {sampleSettings,replacementSpec} from './snap-lid-replacement.js';

export function snapPrintControls({$,kernel,checkedGeneratedStl,download,show,current,notify,choose}){
 const box=document.createElement('fieldset');
 box.dataset.skipDraft='';
 box.style.cssText='margin:12px 0;min-width:0;border-radius:7px;border:1px solid #497182;padding:10px 12px';
 box.innerHTML=`<legend>はめ合いテスト・蓋の印刷</legend>
 <strong style="display:block;margin:4px 0 8px">実寸の縁だけ試し刷り</strong>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:end">
  <label style="margin:0">残す壁の高さ (mm)<input id="snap-lid-rimDepth" form="snap-lid-trial" type="number" min=".5" max="10" step=".1" value="3" required></label>
  <label style="margin:0">試し刷りの対象<select id="snap-lid-rimPart" form="snap-lid-trial">
   <option value="both">本体と蓋</option><option value="body">本体の縁だけ</option><option value="lid">蓋の縁だけ</option>
  </select></label>
  <button type="button" id="snap-lid-rimPreview">縁をプレビュー</button>
  <button type="button" id="snap-lid-saveRim">縁をSTL保存</button>
 </div>
 <small style="display:block;line-height:1.6;margin-top:8px">差し込み部に指定の高さの壁を残します。外周は原寸のまま、底・天井・仕切りを除くため、たわみ方は製品と異なります。</small>
 <small id="snap-lid-rimInfo" style="display:block;line-height:1.6;color:#9ce6ef;margin:6px 0" aria-live="polite"></small>
 <strong style="display:block;margin:12px 0 8px;padding-top:12px;border-top:1px solid #497182">小さなテスト片で比較</strong>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center">
  <label style="margin:0">刻み (mm)<input id="snap-lid-sampleStep" form="snap-lid-trial" type="number" min=".01" max=".5" step=".01" value=".05"></label>
  <button type="button" id="snap-lid-samplePreview">3組をプレビュー</button>
 </div>
 <div id="snap-lid-sampleTable" style="font-size:13px;line-height:1.6;margin:10px 0"></div>
 <small>試し刷りで合った穴数を押すと、製品の蓋に反映します。本体と溝の寸法を維持し、すき間が変わる場合は掛かり量の固定を解除します。</small><br>
 <small>山を含む接合部を切り出します。同じ穴数の本体と蓋を組み合わせてください。実物とたわみ方が異なるため、きつさの比較用です。</small>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
  <button type="button" id="snap-lid-saveSamples">3組をSTL保存</button>
  <button type="button" id="snap-lid-saveLid">蓋だけSTL保存</button>
 </div>
 <small id="snap-lid-printStatus" role="status" style="display:block;margin-top:6px;line-height:1.5"></small>`;
 $('section').after(box);
 const step=$('sampleStep'),preview=$('samplePreview'),lid=$('saveLid'),save=$('saveSamples'),table=$('sampleTable'),status=$('printStatus');
 const depth=$('rimDepth'),part=$('rimPart'),rimPreview=$('rimPreview'),saveRim=$('saveRim'),rimInfo=$('rimInfo');
 let state=null,job=0,visible=false,working=false,calculating=false,ready=null,rim=null;
 // Keep the tested series anchored at the original two-hole setting.
 // Selecting 1, then 3, must not shift the reference by another step.
 let chosen=0;
 function start(p){
  depth.value=3;part.value='both';
  const last=p?.testedPair;
  chosen=[1,2,3].includes(last?.holes)?last.holes:0;
  step.value=Number.isFinite(last?.step)&&last.step>=.01&&last.step<=.5?last.step:.05;
 }
 function reference(spec){
  if(!chosen)return spec;
  const clearance=Number((spec.clearance+(chosen-2)*step.valueAsNumber).toFixed(9));
  return replacementSpec(spec,{...spec,clearance});
 }
 function forSave(spec){
  const {testedPair,...clean}=spec;
  if(step.checkValidity()&&step.valueAsNumber>0&&(chosen||step.valueAsNumber!==.05))
   clean.testedPair={step:step.valueAsNumber,holes:chosen};
  return clean;
 }
 function update(){
  preview.textContent=visible==='samples'?'製品に戻る':'3組をプレビュー';
  rimPreview.textContent=visible==='rim'?'製品に戻る':'縁をプレビュー';
  rimPreview.disabled=saveRim.disabled=working||!state||!depth.checkValidity();
  if(!depth.checkValidity())rimInfo.textContent='壁の高さは0.5〜10 mmの範囲で、0.1 mm刻みで指定してください。';
  else if(rim){
   const {size,height,depth:actual,choice}=rim.analysis;
   const large=size.some(n=>n>180.0001);
   rimInfo.textContent='印刷寸法 '+size.map(n=>n.toFixed(1)).join(' × ')+' mm、高さ '+height.toFixed(2)+' mm。'+
    (actual<depth.valueAsNumber?'底や天井を避けて壁を '+actual.toFixed(2)+' mmに短縮。':'')+
    (large?'A1 miniの180 mmを超えます。'+(choice==='both'?'本体と蓋を別々に保存してください。':'印刷できる向きや機種を確認してください。'):'');
  }else rimInfo.textContent='';
  lid.disabled=working||!state;save.disabled=preview.disabled=true;
  table.replaceChildren();table.style.color='';
  if(!state)return;
  try{
   if(!step.checkValidity())throw Error('刻みは0.01〜0.50 mmで指定してください。');
   const spec=reference(state.spec);
   const tests=sampleSettings(spec,step.valueAsNumber);
   const grid=document.createElement('div');
   grid.style.cssText='display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;text-align:center';
   tests.forEach((t,i)=>{
    const cell=document.createElement('button'),active=chosen===i+1;
    cell.type='button';cell.disabled=working;cell.dataset.sampleHoles=String(i+1);
    cell.setAttribute('aria-pressed',String(active));
    cell.title=(i+1)+'穴の片側すき間 '+t.clearance.toFixed(2)+' mmを製品に反映';
    cell.onclick=()=>{
     if(working||!state||!current(state))return;
     chosen=i+1;choose(t);
    };
    cell.style.cssText='padding:7px 0;display:block;min-width:0;line-height:1.65;font-size:13px;color:#f5fbff;cursor:pointer;border:1px solid '+(active?'#63e3e8':'#49738b')+';background:'+(active?'#156272':'#21394a')+';border-radius:6px;font-variant-numeric:tabular-nums';
    const title=document.createElement('div');title.textContent=(i+1)+'穴・'+['緩め','基準','きつめ'][i];
    const value=document.createElement('strong');value.textContent=t.clearance.toFixed(2)+' mm';
    const action=document.createElement('div');action.style.color='#98f2f9';
    action.textContent=active?'✓ 反映中':'反映';
    cell.append(title,value,action);grid.append(cell);
   });
   table.append('製品の片側すき間 '+state.spec.clearance.toFixed(2)+' mm'+(chosen?'（'+chosen+'穴を反映）':''),grid);save.disabled=preview.disabled=working;
  }catch(e){table.textContent=e.message;table.style.color='#ffb295';}
 }
 function reset(next=null){
  job++;if(calculating)kernel.reset();
  calculating=working=visible=false;state=next;ready=rim=null;status.textContent='';update();
 }
 step.addEventListener('input',e=>{
  e.stopPropagation();if(visible)show(null);chosen=0;reset(state);
 });
 for(const el of [depth,part])el.addEventListener('input',e=>{
  e.stopPropagation();if(visible)show(null);reset(state);
 });
 function report(message,bad=false){status.style.color=bad?'#ffb295':'#8be2ef';status.textContent=message;}
 async function run(kind,previewOnly=false){
  if(working||!state||!current(state))return;
  if(previewOnly&&visible){
   const back=visible===kind;visible=false;show(null);
   if(back){report('製品のプレビューに戻りました。');update();return;}
  }
  const target=state,token=++job,{spec,result,history}=state;
  const valid=()=>token===job&&current(target);
  working=true;update();
  const samples=kind==='samples',isRim=kind==='rim';
  report(isRim?'実寸の縁を切り出しています…':samples?'3組の接合部を計算中…':'蓋を印刷方向に配置しています…');
  async function outputs(){
   if(!valid())throw Error('モデルが変更されました。');
   calculating=true;
   try{
    if(isRim){
     const data=rim??await kernel.run(history,{...spec,type:'snapLidRim',rimDepth:depth.valueAsNumber,rimPart:part.value});
     if(!valid())throw Error('設定が変更されました。');
     rim=data;update();return data.outputs;
    }
    if(samples){
     const data=ready??await kernel.run(history,{...reference(spec),type:'snapLidSamples',sampleStep:step.valueAsNumber});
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
   if(previewOnly){
    const data=await outputs();if(!valid())return;
    visible=kind;show(data,isRim&&part.value==='lid');
    report(isRim?({both:'水色が本体、橙色が蓋の縁です。',body:'水色は本体の縁です。',lid:'橙色は蓋の縁です。'})[part.value]:
     '手前が本体、奥が蓋です。水色と橙色で同じ穴数を組み合わせます。');return;
   }
   const suggestedName=isRim?'snap-rim-'+part.value+'.stl':samples?'snap-fit-3pairs.stl':'snap-lid-only.stl';
   const message=await saveStl(async()=>{
    const data=await outputs();if(!valid())throw Error('設定が変更されました。');
    report('印刷する形状を検査中…');
    return checkedGeneratedStl(data,{isCurrent:valid});
   },download,{suggestedName,isCurrent:valid});
   if(!valid())return;
   if(!message){report('保存をキャンセルしました。');return;}
   report((isRim?'実寸の縁を'+rim.outputs.length+'点':samples?'テスト片を3組・6点':'蓋を1点')+'保存しました。');notify(message);
  }catch(e){if(valid())report(e.message,true);}
  finally{if(token===job){working=false;update();}}
 }
 rimPreview.onclick=()=>run('rim',true);saveRim.onclick=()=>run('rim');
 preview.onclick=()=>run('samples',true);save.onclick=()=>run('samples');lid.onclick=()=>run('lid');
 reset();
 return {reset,start,forSave,forget(){chosen=0;},get visible(){return visible;},get working(){return working;}};
}
