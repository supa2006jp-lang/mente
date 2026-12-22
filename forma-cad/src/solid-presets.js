import {pipeProfile,checkedPipeThread} from './pipe-thread.js';
import {mm} from './hole-layout.js';
import {drillName} from './hole-plan.js';

const storageKey='forma.solid-presets.v1';
const size=v=>Number.isFinite(v)&&v>0&&v<=10000;
const short=v=>typeof v==='string'?v.trim().slice(0,56):'';
// A reusable operation must never retain a previous project's body, plane,
// partner, links, picked edges, output geometry or measured exit location.
function fields(source,numbers=[],flags=[],strings=[]){
 const clean={};
 for(const k of numbers)if(Number.isFinite(source?.[k]))clean[k]=source[k];
 for(const k of flags)if(typeof source?.[k]==='boolean')clean[k]=source[k];
 for(const k of strings)if(short(source?.[k]))clean[k]=short(source[k]);
 return clean;
}
export function presetSettings(input){
 const {type,value,options:o,spec:s}=input||{};
 if(type==='fillet'||type==='chamfer')return size(value)?{type,value}:null;
 if(type==='thread'&&s?.type==='thread'&&typeof input.internal==='boolean'&&size(input.diameter)&&size(s.pitch)){
  const spec={type:'thread',...fields(s,
   ['threadVersion','pitch','length','offset','threadCylinderOffset','tipChamfer','diameter','stockDiameter'],
   ['modeled','fullLength','leftHand'],['profile','designation','pipeSize'])};
  if(spec.profile===pipeProfile){
   try{spec.designation=checkedPipeThread(spec).designation;}catch{return null;}
  }
  if(s.threadFaceOffsets!=null){
   if(!Array.isArray(s.threadFaceOffsets)||s.threadFaceOffsets.length!==4||!s.threadFaceOffsets.every(Number.isFinite))return null;
   spec.threadFaceOffsets=s.threadFaceOffsets.slice();
  }
  spec.designation||='M'+mm(input.diameter)+' × '+mm(s.pitch);
  return {type,diameter:input.diameter,internal:input.internal,spec};
 }
 if(type!=='hole'||!size(o?.diameter)||typeof o.through!=='boolean'||(!o.through&&!size(o.depth)&&!size(o.floor)))return null;
 const seat=fields(o.seat,['countersinkDiameter','countersinkAngle','counterboreDiameter','counterboreDepth'],
  ['countersink','counterbore','capBolt']);
 if(seat.counterbore&&(!size(seat.counterboreDiameter)||!size(seat.counterboreDepth))||
  seat.countersink&&!size(seat.countersinkDiameter))return null;
 const options={shaft:0,rim:0,...fields(o,['diameter','depth','floor','shaft','rim','length'],
  ['through','preview','chooseLength'],['size','up','stock']),seat,modifiers:{}};
 if(o.chamfer)options.chamfer=fields(o.chamfer,['entry','exit']);
 if(o.insert)options.insert=fields(o.insert,['outer','length','fit','extra']);
 if(o.tool)options.tool=fields(o.tool,['diameter','length']);
 if(o.modifiers?.holeSlot)options.modifiers.holeSlot=fields(o.modifiers.holeSlot,['travel','angle']);
 if(o.modifiers?.holePrint)options.modifiers.holePrint=fields(o.modifiers.holePrint,['layer'],[],['type','up']);
 return {type,options,label:drillName({...seat,...options.modifiers,holeInsert:options.insert,diameter:options.diameter})};
}
export function presetDescription(s){
 if(s.type==='hole'){
  const o=s.options,b=o.seat,seat=b.counterbore?'　座ぐり Ø'+mm(b.counterboreDiameter)+' × '+mm(b.counterboreDepth):
   b.countersink?'　皿 Ø'+mm(b.countersinkDiameter)+' / '+mm(b.countersinkAngle??90)+'°':'';
  const length=o.through?'貫通':o.floor?'底厚 '+mm(o.floor):'深さ '+mm(o.depth);
  const correction=o.shaft||o.rim?'　径補正あり':'';
  return s.label+'　'+length+seat+correction;
 }
 if(s.type==='thread')return (s.internal?'めねじ ':'おねじ ')+s.spec.designation+(s.spec.leftHand?' 左ねじ':'');
 return (s.type==='fillet'?'フィレット R':'面取り ')+mm(s.value)+' mm';
}

export function machiningPresets(storage){
 const store=()=>storage||globalThis.localStorage;
 function list(){
  try{
   const rows=JSON.parse(store().getItem(storageKey)||'[]');
   if(!Array.isArray(rows))return [];
   const found=new Map();
   for(const row of rows){
    const settings=presetSettings(row?.settings),label=short(row?.label);
    if(!settings||!label||found.has(label))continue;
    found.set(label,{settings,label,detail:presetDescription(settings),keywords:'★ 固定 加工条件 お気に入り 連続加工'});
   }
   return [...found.values()];
  }catch{return [];}
 }
 function write(items){
  try{store().setItem(storageKey,JSON.stringify(items.map(({label,settings})=>({label,settings}))));}
  catch{throw Error('このブラウザーに保存できませんでした。保存領域の設定を確認してください。');}
 }
 function save(name,input,replace=false){
  const settings=presetSettings(input);
  if(!settings)throw Error('加工の寸法と種類を確認してください。');
  const label=short(name)||short(presetDescription(settings)),all=list();
  if(all.some(a=>a.label===label)&&!replace)return {label,duplicate:true};
  write([{label,settings},...all.filter(a=>a.label!==label)]);
  return {label,duplicate:false};
 }
 function remove(label){write(list().filter(item=>item.label!==label));}
 return {list,save,remove};
}
