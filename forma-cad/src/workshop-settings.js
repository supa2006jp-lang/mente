import {assemblyDefinitions} from './assembly-values.js';
const scalar=v=>Number.isFinite(v)&&Math.abs(v)<=100000;
const vector=v=>Array.isArray(v)&&v.length===3&&v.every(scalar);
const name=s=>typeof s==='string'&&s.length>0&&s.length<=512&&!/[\x00-\x1f]/.test(s);
export function readGuards(rows=[]){
 if(!Array.isArray(rows)||rows.length>60||new Set(rows.map(r=>r?.id)).size!==rows.length)throw Error('加工禁止領域の登録数またはIDを確認してください。');
 return rows.map(r=>{
  if(!name(r?.id)||!name(r.target)||!name(r.label)||!vector(r.center)||!vector(r.size)||r.size.some(x=>x<.001)||
    !['box','X','Y','Z'].includes(r.shape)||!['cut','both'].includes(r.mode))throw Error('加工禁止領域の位置、寸法、対象を確認してください。');
  return {id:r.id,target:r.target,label:r.label,center:r.center.slice(),size:r.size.slice(),shape:r.shape,mode:r.mode,enabled:r.enabled!==false};
 });
}
export function readSequence(rows=[]){
 if(!Array.isArray(rows)||rows.length>40)throw Error('連動動作は40工程までです。');
 return rows.map((r,i)=>{
  const turn=r?.motion==='rotate';
  if(!name(r?.label)||!Array.isArray(r.targets)||!r.targets.length||r.targets.length>30||!r.targets.every(name)||new Set(r.targets).size!==r.targets.length||
   !['rotate','slide'].includes(r.motion)||!vector(r.axisVector)||Math.hypot(...r.axisVector)<1e-8||
   (turn?(!vector(r.origin)||!scalar(r.angle)||Math.abs(r.angle)>360||!r.angle):(!scalar(r.travel)||!r.travel||Math.abs(r.travel)>10000)))
   throw Error((i+1)+' 番目の動きの部品、軸、移動量を確認してください。');
  return {label:r.label,targets:r.targets.slice(),motion:r.motion,axisVector:r.axisVector.slice(),...(turn?{origin:r.origin.slice(),angle:r.angle}:{travel:r.travel})};
 });
}
export function readWorkshop(data){
 const guards=readGuards(data.guards),sequence=readSequence(data.sequence);
 return {...assemblyDefinitions(data),...(guards.length?{guards}:{}),...(sequence.length?{sequence}:{})};
}
