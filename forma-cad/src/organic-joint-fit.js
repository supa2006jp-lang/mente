import {ballSizes,dimensions} from './organic-articulation-plan.js';

const localKey='forma.organic.joint-repair.1';
const props=['adjust','depth','wall','stem'];
const fmt=n=>Number(n.toFixed(5));
const name=/^(?:neck|tailJoint|(?:shoulder|hip|elbow|knee|frontAnkle|rearAnkle)[LR])$/;
export const symptoms={loose:'緩い',tight:'きつい',escape:'抜ける',broken:'根元が折れる'};
export const unitLabels={mouth:'受け口径',depth:'受けの深さ',wall:'受けの肉厚',stem:'根元径'};
export const mm=v=>Number(v.toFixed(3));
export function readTuning(rows){
 const valid=v=>v&&typeof v==='object'&&!Array.isArray(v);
 if(!valid(rows)||Object.keys(rows).length>14)throw Error('個別の関節設定を確認してください。');
 const out={};
 for(const [key,p] of Object.entries(rows)){
  if(!name.test(key)||!valid(p)||!Object.keys(p).length)throw Error('調整する関節を選び直してください。');
  out[key]={};
  for(const [k,v] of Object.entries(p)){
   if(!props.includes(k)||!Number.isFinite(v)||(k==='adjust'?Math.abs(v)>.35:v<=0||v>35))throw Error('関節の調整値を確認してください。');
   out[key][k]=v;
  }
 }
 return out;
}
export function tuneJoints(rows,tuning){
 if(tuning==null)return;
 for(const [key,values] of Object.entries(readTuning(tuning))){
  const r=rows.find(r=>r.key===key);
  if(!r)throw Error('現在の姿勢にない関節が含まれています。分割設定で部位を選び直してください。');
  try{const spec={...r.spec,...values};dimensions(spec);r.spec=spec;}
  catch(e){throw Error(r.label+'　'+e.message);}
 }
}
export function setJointField(j,k,v){
 if(!Number.isFinite(v)||!Object.hasOwn(unitLabels,k))throw Error('寸法を mm で入力してください。');
 if(k==='mouth'){
  const [,D,,M]=ballSizes[j.kind];
  return {...j,adjust:fmt(v-M*(j.diameter??D)/D)};
 }
 return {...j,[k]:v};
}
export function jointPatch(j){
 const result={};
 for(const k of props)if(j[k]!=null)result[k]=j[k];
 return result;
}
export function describeRepair(before,after){
 const prev=dimensions(before),next=dimensions(after),text=[];
 for(const [k,name] of Object.entries(unitLabels)){
  if(mm(prev[k])!==mm(next[k]))text.push(name+' '+mm(prev[k])+' → '+mm(next[k])+' mm');
 }
 return text.join(' ／ ')||'同じ寸法です';
}
export function proposeRepair(j,symptom){
 const q=dimensions(j);
 if(!Object.hasOwn(symptoms,symptom))throw Error('印刷したパーツの状態を選んでください。');
 // Preserve the ball and try smaller increments near a retaining limit.
 for(const f of [1,.8,.6,.4,.2]){
  let next={...j};
  if(symptom==='broken')next.stem=fmt(q.stem+f*.2);
  else if(symptom==='escape')next.depth=fmt(q.depth+f*.2);
  else next.adjust=fmt((j.adjust||0)+(symptom==='loose'?-1:1)*f*.05);
  try{dimensions(next);return next;}catch{}
 }
 throw Error('保持できる寸法の限界です。試験片で寸法を確認してください。');
}
function signature(j,part,{material,nozzle}){
 const q=dimensions(j);
 if(!['PETG','PLA','ABS','ASA','TPU','その他'].includes(material)||![.2,.4,.6,.8].includes(+nozzle))throw Error('材料とノズル径を選んでください。');
 return JSON.stringify(['A1 mini',material,+nozzle,part,q.kind,fmt(q.diameter),q.window,q.slits]);
}
function read(db){
 const v=JSON.parse(db.getItem(localKey)||'[]');
 return Array.isArray(v)?v.slice(0,128).filter(a=>a&&typeof a.id==='string'):[];
}
export function storeRepair(j,part,profile,store){
 try{
  const id=signature(j,part,profile),db=store||localStorage;
  const data=read(db).filter(a=>a.id!==id);
  const q=dimensions(j),patch={adjust:j.adjust??0,wall:q.wall,depth:q.depth,stem:q.stem};
  db.setItem(localKey,JSON.stringify([{id,patch},...data].slice(0,128)));
  return true;
 }catch{return false;}
}
export function recallRepair(j,part,profile,store){
 try{
  const id=signature(j,part,profile),r=read(store||localStorage).find(a=>a.id===id);
  if(!r?.patch||props.some(p=>!Number.isFinite(r.patch[p])))return;
  const next={...j,...jointPatch(r.patch)};dimensions(next);return next;
 }catch{}
}
