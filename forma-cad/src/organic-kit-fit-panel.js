import {updateMountFields} from './organic-mount-panel.js';
import {fitOf,fitSteps,mountGroup,mountNames} from './organic-kit-fit.js';
import {saveStl} from './save-stl.js';
import {download} from './organic-proof.js';

export function fitFields(k,parts,marks,{num,esc}){
 const rows=Object.entries(mountNames).filter(([id])=>Object.hasOwn(parts,mountGroup(id)));
 const body=[...rows,...marks.map(m=>['ink'+m.id,m.name])].map(([id,title])=>{
  const f=fitOf(k,id),pin=Object.hasOwn(mountNames,id);
  return '<div class="od-fit-row" data-fit-id="'+id+'"><label class="od-tick"><input type="checkbox" data-own-fit'+(k.fits?.[id]?' checked':'')+'> '+esc(title)+'だけ変更</label>'+
   '<div class="od-choices" data-fit-values>'+ (pin?num(id+'-pin','軸径',f.pin,2,6)+num(id+'-depth','軸長さ',f.depth,1.5,7):'')+
   num(id+'-gap','片側すき間',f.gap,.05,.6,.05)+'</div></div>';
 }).join('');
 const options=values=>values.map(v=>'<option>'+v+'</option>').join('');
 return '<details class="od-fits" data-individual><summary>部位ごとの調整'+(k.fits?' ・ '+Object.keys(k.fits).length+'件':'')+'</summary>'+
  '<small>上で分割したい部位を選び、変更する所だけオンにします。左右は正面から見た向きです。オフにすると共通の値に戻ります。</small>'+body+
  '<p data-fit-empty>まだ部位が選ばれていません。</p></details>'+
  '<details class="od-fits" data-key-trial><summary>D形の軸と穴を試し刷り</summary>'+
  '<p>1本の軸と、片側すき間を0.05 mmずつ変えた穴を並べます。平らな側を突起に合わせて差し込みます。</p>'+
  '<label class="od-inline">試す部位<select data-trial-key><option value="common">共通の寸法</option></select></label>'+
  '<div class="od-duo"><label>材料<select data-trial-mat>'+options(['PETG','PLA','ABS','ASA','TPU','その他'])+'</select></label>'+
  '<label>ノズル径 (mm)<select data-trial-tip>'+options([0.6,0.4,0.2,0.8])+'</select></label></div>'+
  '<p data-fit-size></p><div class="od-choices"><button type="button" data-key-act="trial">試験片をSTLで保存</button></div>'+
  '<label class="od-inline">選んだ穴<select data-trial-n></select></label>'+
  '<small>穴の手前の突起の数が番号です。印刷するときは作品と同じ材料・設定を使ってください。</small>'+
  '<div class="od-choices"><button type="button" data-key-act="remember">このすき間を記録して反映</button>'+
  '<button type="button" data-key-act="recall">記録を使う</button></div><small data-fit-status role="status"></small></details>';
}
function readRow(row){
 const val=k=>row.querySelector('[data-val$="-'+k+'"]')?.valueAsNumber;
 return {gap:val('gap'),...(Object.hasOwn(mountNames,row.dataset.fitId)?{pin:val('pin'),depth:val('depth')}:{})};
}
export function collectFits(body,k){
 const out={};
 for(const row of body.querySelectorAll('[data-fit-id]')){
  const id=row.dataset.fitId;
  if(!row.querySelector('[data-own-fit]').checked)continue;
  if(k.parts.includes(mountGroup(id))||k.inlays.some(i=>'ink'+i===id))out[id]=readRow(row);
 }
 if(Object.keys(out).length)k.fits=out;
}
export function fitPanel(body,ui,prefs){
 const el=q=>body.querySelector(q),trial=el('[data-key-trial]'),select=el('[data-trial-key]'),slot=el('[data-trial-n]');
 const mat=el('[data-trial-mat]'),tip=el('[data-trial-tip]'),status=el('[data-fit-status]'),recall=el('[data-key-act=recall]');
 const rows=[...body.querySelectorAll('[data-fit-id]')];
 const val=k=>el('[data-val="'+k+'"]');
 const common=()=>({pin:val('kitPin').valueAsNumber,depth:val('kitDepth').valueAsNumber,gap:val('kitGap').valueAsNumber});
 const row=()=>rows.find(r=>r.dataset.fitId===select.value);
 const actual=()=>row()?.querySelector('[data-own-fit]').checked?readRow(row()):common();
 const key=f=>['forma.organic.key.v1',mat.value,tip.value,Number(f.pin.toFixed(4)),Number(f.depth.toFixed(4))].join(':');
 const prior=f=>{try{const p=JSON.parse(localStorage.getItem(key(f)));if(Number.isFinite(p)&&p>=.05&&p<=.6)return p;}catch{}};
 const series=f=>{try{const p=JSON.parse(localStorage.getItem(key(f)+'.trial'));if(p?.pin===f.pin&&p?.depth===f.depth&&p.gap>=.05&&p.gap<=.6)return p;}catch{}};
 let working=false;
 function refresh(){
  const f=actual(),recorded=series(f),stored=prior(f);
  prefs.trialMaterial=mat.value;prefs.trialNozzle=tip.value;prefs.trialPart=select.value;
  recall.disabled=!stored;
  slot.replaceChildren();
  try{
   const options=fitSteps(f),last=recorded?fitSteps(recorded):options;
   last.forEach((v,i)=>slot.add(new Option((i+1)+'番 ・ '+v.toFixed(3).replace(/0$/,'')+' mm',String(i))));
   slot.selectedIndex=last.indexOf(stored)>=0?last.indexOf(stored):2;
   el('[data-fit-size]').textContent='軸径 '+f.pin+'、長さ '+f.depth+' mm ／ 新しく作る穴 '+options[0]+'〜'+options[4]+' mm';
   status.textContent=(recorded?'前回の試験片の番号を表示中。':'')+(stored?' 記録済み　片側 '+stored+' mm':'');
  }catch(e){status.textContent=e.message;}
 }
 function sync(){
  const active=select.value,chosen=new Set(Array.from(body.querySelectorAll('[data-kit-part]:checked'),b=>b.value));
  updateMountFields(el,body,chosen,ui.read().s);
  const inlays=new Set(Array.from(body.querySelectorAll('[data-kit-ink]:checked'),b=>'ink'+b.value));
  let total=0;select.replaceChildren(new Option('共通の寸法','common'));
  for(const r of rows){
   const id=r.dataset.fitId;
   r.hidden=!chosen.has(mountGroup(id))&&!inlays.has(id);
   const own=r.querySelector('[data-own-fit]').checked;
   r.querySelector('[data-fit-values]').hidden=!own;
   if(!own){
    for(const [k,v] of Object.entries(common())){
     const t=val(id+'-'+k);if(t&&Number.isFinite(v))t.value=v;
    }
   }
   if(r.hidden)continue;
   if(Object.hasOwn(mountNames,id))select.add(new Option(mountNames[id],id));
   total++;
  }
  el('[data-fit-empty]').hidden=total>0;
  select.value=active;if(!select.value)select.value='common';
  refresh();
 }
 tip.value=prefs.trialNozzle||'0.6';mat.value=prefs.trialMaterial||'PETG';
 const lastPart=prefs.trialPart;sync();
 if(lastPart&&[...select.options].some(o=>o.value===lastPart)){select.value=lastPart;refresh();}
 body.oninput=e=>{if(!trial.isConnected)return;if(!e.target.closest('[data-key-trial],[data-kit-result]'))sync();};
 for(const b of [select,mat,tip])b.onchange=refresh;
 trial.oninput=e=>e.stopPropagation();trial.onchange=e=>e.stopPropagation();
 for(const btn of trial.querySelectorAll('[data-key-act]'))btn.onclick=async e=>{
  e.stopPropagation();
  if(working||ui.unavailable())return;
  const f=actual(),id=select.value,op=btn.dataset.keyAct;
  try{
   status.dataset.petError='false';
   const steps=fitSteps(f);
   if(op==='trial'){
    working=true;btn.disabled=true;status.textContent='試験片を作っています…';
    const ctl=new AbortController(),signature=key(f),current=()=>trial.isConnected&&id===select.value&&key(actual())===signature&&actual().gap===f.gap;
    const run=(input,cmd)=>ui.stl(input,cmd,ctl.signal);
    const result=await saveStl(async()=>{
     const spec={type:'organic',mode:'fit',keyTrial:f,id:crypto.randomUUID()};
     const {outputs}=await run([],spec);
     if(outputs.length!==6||outputs.some(o=>!o.brep||o.shapeMetrics?.solids!==1))throw Error('試験片の立体を作れません。');
     const {createPreciseStl}=await import('./stl-export-mesh.js');
     return createPreciseStl(outputs.map(({id,brep})=>({id,brep})),run,{isCurrent:current});
    },download,{suggestedName:'FORMA-D形-'+mat.value+'-'+tip.value+'mm-軸'+f.pin+'x'+f.depth+'-片側'+steps[0]+'〜'+steps[4]+'.stl',isCurrent:current});
    if(!current()||!result){status.textContent='保存を取り消しました。';return;}
    let ok=true;
    try{localStorage.setItem(signature+'.trial',JSON.stringify(f));}catch{ok=false;}
    refresh();
    status.textContent='1〜5番　'+steps.join(' / ')+' mm。'+(ok?'':'端末に記録できないため値を控えてください。');return;
   }
   const gap=op==='recall'?prior(f):fitSteps(series(f)||f)[+slot.value];
   if(!(gap>=.05&&gap<=.6))throw Error('穴の番号を選んでください。');
   let ok=true;
   if(op==='remember')try{localStorage.setItem(key(f),JSON.stringify(gap));}catch{ok=false;}
   if(id==='common')val('kitGap').value=gap;
   else{
    row().querySelector('[data-own-fit]').checked=true;
    val(id+'-gap').value=gap;el('[data-individual]').open=true;
   }
   sync();
   if(el('[data-kit-part]:checked, [data-kit-ink]:checked'))el('[data-design="kit:set"]').click();
   const message=(mountNames[id]||'共通')+'　片側 '+gap+' mm を入力しました。'+(ok?'':'端末には記録できません。');
   status.textContent=message;
   if(!trial.isConnected)ui.message(message);
  }catch(err){status.textContent=err.message;status.dataset.petError='true';}
  finally{working=false;btn.disabled=false;}
 };
}
