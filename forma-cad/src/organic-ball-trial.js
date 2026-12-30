import {ballSizes,dimensions,jointName} from './organic-articulation-plan.js';
import {expander,group,button,select,note,safe} from './organic-fields.js';

const round=x=>Math.round(x*1000000)/1000000;
const mm=x=>Number(x.toFixed(4));
export function trialSteps(j){
 dimensions(j);
 // Stay on the user's grid. At the tight/loose end move the set towards
 // usable fits, never round all five to the same limiting dimension.
 const valid=[];
 for(let n=-5;n<=5;n++){
  const adjust=round((j.adjust??0)+n*.05);
  try{const q=dimensions({...j,adjust});valid.push({adjust,q});}catch{}
 }
 const at=valid.findIndex(p=>p.adjust===round(j.adjust??0));
 if(valid.length<2||at<0)throw Error('比較できる受け口がありません。球径と肉厚を確認してください。');
 const off=Math.max(0,Math.min(valid.length-5,at-2));
 return valid.slice(off,off+5);
}
export function trialLayout(j){
 const q=dimensions(j);
 const base=trialSteps(j);
 const side=Math.ceil(Math.max(...base.map(a=>a.q.outer))*2+2.6),pitch=side+4;
 const cols=Math.min(base.length+1,Math.floor(172/pitch));
 const place=i=>[(i%cols-(cols-1)/2)*pitch,Math.floor(i/cols)*pitch];
 return {side,ball:place(0),steps:base.map((a,i)=>({...a,at:place(i+1),number:i+1})),q};
}
const materials=['PETG','PLA','ABS','ASA','TPU','その他'];
const key='forma.organic.ball-coupons.1';
function signature(j,t){
 const q=dimensions(j);
 const values=[q.kind,mm(q.diameter),mm(q.wall),q.slits,q.window,t.trialMaterial,t.sliceNozzle];
 if(j.stem!=null||j.depth!=null)values.push(j.stem,j.depth);
 return values.join(':');
}
function read(store){
 try{const data=JSON.parse(store.getItem(key)||'[]');if(Array.isArray(data))return data.slice(0,64).filter(a=>a&&typeof a.id==='string');}catch{}
 return [];
}
export function recallTrial(j,t,store){
 const id=signature(j,t);
 let old;
 try{old=read(store||localStorage).find(a=>a.id===id);}catch{}
 const valid=n=>{try{if(!Number.isFinite(n))return false;dimensions({...j,adjust:n});return true;}catch{return false;}};
 const list=old?.list;
 const saved=Array.isArray(list)&&list.length>=2&&list.length<=5&&list.every((n,i)=>valid(n)&&(!i||Math.abs(n-list[i-1]-.05)<1e-6));
 return {id,saved,values:saved?list:trialSteps(j).map(a=>a.adjust),best:valid(old?.best)?old.best:null};
}
export function rememberTrial(j,t,update,store){
 try{
  const db=store||localStorage,id=signature(j,t);
  const rows=read(db),old=rows.find(a=>a.id===id);
  const data=[{...old,id,...update},...rows.filter(a=>a.id!==id)].slice(0,64);
  db.setItem(key,JSON.stringify(data));return true;
 }catch{return false;}
}
export function trialSpec(s,t){
 const joint=s.articulations?.[t.ballIndex];dimensions(joint);
 const ballTrial={kind:joint.kind,axis:'z+',center:[0,0,0],facing:'y+'};
 for(const k of ['diameter','adjust','window','slits','wall','reach','stem','depth'])if(joint[k]!=null)ballTrial[k]=joint[k];
 return {type:'organic',mode:'fit',id:crypto.randomUUID(),ballTrial,material:t.trialMaterial,nozzle:t.sliceNozzle};
}
export function downloadTrial(spec,data,t){
 const {ballTrial:j}=spec,steps=trialSteps(j);
 if(data.outputs?.length!==steps.length+1||data.outputs.some(o=>!o.brep||o.shapeMetrics?.solids!==1))throw Error('試験片のソリッドを確認できませんでした。');
 const name=jointName(j)+' ・ 球と受け口の比較（0.05 mm刻み）';
 const f={id:spec.id,kind:'cadop',name,spec,...data};
 const json=JSON.stringify({format:'forma-cad',version:1,units:'mm',features:[f]},(_,v)=>ArrayBuffer.isView(v)?Array.from(v):v);
 const href=URL.createObjectURL(new Blob([json],{type:'application/json'}));
 try{
  const link=document.createElement('a');link.href=href;
  link.download='FORMA-'+j.kind+'-D'+mm(dimensions(j).diameter)+'-'+spec.material+'-'+spec.nozzle+'mm.forma.json';
  document.body.append(link);try{link.click();}finally{link.remove();}
 }finally{setTimeout(()=>URL.revokeObjectURL(href),30000);}
 return rememberTrial(j,t,{list:steps.map(a=>a.adjust)});
}
export function trialPanel(t,j){
 let trial;
 try{trial=recallTrial(j,t);}
 catch(e){return note('試し刷り　'+safe(e.message));}
 const {values,best,saved}=trial;
 const entries=values.map((v,i)=>[i,i+1+' 番　Ø '+mm(dimensions({...j,adjust:v}).mouth)+' mm']);
 const middle=Math.max(0,values.indexOf(best??j.adjust??0));
 const at=t.trialIndex!=null&&entries[t.trialIndex]?t.trialIndex:middle;
 return expander(t,'trial','この関節だけ試し刷り',group(
  select('trialMaterial','材料',t.trialMaterial,materials.map(v=>[v,v]))+
  select('trialNozzle','ノズル径',t.sliceNozzle,[.2,.4,.6,.8].map(v=>[v,v+' mm'])))+
  note('球1個と、受け口を0.05 mm刻みで変えた試験片を別のFORMAファイルにします。元の人形は残ります。')+
  group(button('trialSave','試験片を保存（.forma.json）'))+
  note((saved?'直近に保存した試験片。':'現在の寸法で作る試験片。')+'台の手前の突起の数が番号です。小さい番号ほどきつくなります。')+
  select('trialIndex','ちょうどよかった番号',at,entries)+
  group(button('trialUse','この関節に適用して記憶'))+
  (best!=null?note('この端末の記録　'+safe(ballSizes[j.kind][0])+'　受け口 Ø'+mm(dimensions({...j,adjust:best}).mouth)+' mm')+
    group(button('trialRecall','記録した寸法を適用')):note('球径・肉厚・切り欠き・スリット・印刷条件ごとにこの端末に記憶します。')));
}
