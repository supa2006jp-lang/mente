import {savedProduction,productionRevision} from './production-records.js';
import {limitJudgments,savedLimits,limitRevision} from './trial-limits.js';
import {assemblySource,rounded} from './trial-core.js';
import {KernelClient} from './kernel-client.js';
import {el,button,table,row,note} from './design-controls.js';

function explicitWall(feature){
 const spec=feature?.spec;
 if(spec?.type==='shell'||spec?.type==='enclose')return spec.thickness;
 if(spec?.type==='form')return spec.form?.wall?.thickness;
 if(feature?.kind==='extrusion'&&feature.mode==='thin')return feature.wall;
}
export function wallChanges(before,after,minWall){
 const previous=new Map(before.map(f=>[f.id,explicitWall(f)])),warnings=[];
 for(const item of after){
  const value=explicitWall(item),from=previous.get(item.id);
  if(Number.isFinite(value)&&value>0&&value<minWall-1e-6&&value!==from){
   warnings.push({label:(item.name||'加工')+' の設定壁厚',from,value,min:minWall,state:'below'});
  }
 }
 return warnings;
}
export function changedViolations(before,after){
 const previous=new Map(before.map(row=>[row.id,row]));
 return after.filter(row=>{
  if(row.state==='ok')return false;
  const prior=previous.get(row.id);
  return !prior||row.state!==prior.state||Math.abs(prior.value-row.value)>1e-6||row.error!==prior.error;
 }).map(row=>({...row,from:previous.get(row.id)?.value}));
}
async function readMeasurements(features,values,rules,client){
 const named=rules.filter(r=>r.kind==='named').map(r=>({id:r.id,value:values[r.key]}));
 const geometry=rules.filter(r=>r.kind!=='named');
 if(!geometry.length)return limitJudgments(rules,named);
 const {readings}=await client.request({features:assemblySource(features).source,spec:{type:'trialMeasure',rules:geometry,values}},90000);
 return limitJudgments(rules,[...named,...readings]);
}
function warningDialog(rows,current){
 return new Promise(resolve=>{
  const guard=rows.some(r=>r.zone);
  const dialog=el('dialog'),title=el('h2',guard?'加工禁止領域を確認':'変更前に寸法を確認'),list=el('div');
  dialog.id='production-precheck';dialog.setAttribute('aria-labelledby',title.id='precheck-title');
  const back=button('戻って修正',()=>dialog.close()),accept=button('確認して変更',()=>dialog.close('apply'),'primary');
  const mm=v=>Number.isFinite(v)?rounded(v,4)+' mm':'—';
  if(guard)list.append(table(['保護した場所','変更の内容'],rows.filter(r=>r.zone).map(r=>[r.label,r.error])));
  if(rows.some(r=>!r.zone))list.append(table(['確認箇所','変更前','変更後','許容範囲'],rows.filter(r=>!r.zone).map(r=>[r.label,mm(r.from),
   r.state==='missing'?r.error||'再測定が必要':mm(r.value),
   r.min==null&&r.max==null?'—':r.min==null?mm(r.max)+' 以下':r.max==null?mm(r.min)+' 以上':mm(r.min)+' 〜 '+mm(r.max)])));
  dialog.append(title,note(guard?'保護した範囲に影響する可能性があります。戻って修正するか、この変更だけ許可してください。':'まだ設計は変更されていません。設定した限界や計測できない箇所を確認してください。',true),list,row(back,accept));
  dialog.onclose=()=>{dialog.remove();resolve(dialog.returnValue==='apply'&&current());};
  document.body.append(dialog);dialog.showModal();back.focus();
 });
}
export async function beforeDimensionChange({before,after,oldValues,values,minWall,current}){
 const revision=limitRevision(),rules=savedLimits(),warnings=wallChanges(before,after,minWall);
 const serial=productionRevision(),guards=(savedProduction().guards||[]).filter(r=>r.enabled);
 const valid=()=>current()&&limitRevision()===revision&&productionRevision()===serial;
 if(guards.length){
  const client=new KernelClient();
  try{
   const report=await client.request({features:assemblySource(before).source,spec:{type:'protectedVolumes',after:assemblySource(after).source,guards}},90000);
   if(!valid())return false;
   const amount=x=>x>0&&x<.0001?'0.0001 未満':rounded(x,4);
   for(const r of report.warnings)warnings.push({zone:true,label:r.label,error:r.missing?'保護した部品がなくなります':r.unknown?'領域内の変化を未確認':
    [r.loss>1e-7?'削除 '+amount(r.loss)+' mm³':'',r.gain>1e-7?'追加 '+amount(r.gain)+' mm³':''].filter(Boolean).join(' ／ ')});
  }catch{warnings.push({zone:true,label:'加工禁止領域',error:'形状を照合できませんでした。'});}
  finally{client.reset();}
 }
 if(rules.length){
  const client=new KernelClient();
  try{
   const proposed=await readMeasurements(after,values,rules,client);
   if(!valid())return false;
   const bad=proposed.filter(r=>r.state!=='ok');
   if(bad.length){
    const earlier=await readMeasurements(before,oldValues,bad,client);
    warnings.push(...changedViolations(earlier,bad));
   }
  }catch(error){
   warnings.push({label:'重要寸法の検査',state:'missing',error:error.message||'未確認'});
  }finally{client.reset();}
 }
 if(!valid())return false;
 return warnings.length?warningDialog(warnings,valid):true;
}
