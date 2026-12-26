import {pipeProfile} from './pipe-thread.js';
import {drawingThreadGroups} from './drawing-thread-mode.js';

export const threadModes={slanted:'斜め簡略',parallel:'平行簡略',draft:'製図用',exact:'実形状'};
export const threadFamilies={metric:'メートルねじ',pipe:'管用ねじ'};
export const familyOf=profile=>profile===pipeProfile?'pipe':'metric';
export const threadTimeouts=[0,5,10,20,30,60];

export function validThreadDisplay(value){
 const mode=m=>typeof m==='string'&&Object.hasOwn(threadModes,m);
 return !!value&&mode(value.metric)&&mode(value.pipe)&&threadTimeouts.includes(value.timeout)&&
  Array.isArray(value.bodies)&&value.bodies.length<=10000&&
  value.bodies.every(b=>b&&typeof b.id==='string'&&b.id.length>0&&b.id.length<=100&&mode(b.mode))&&
  new Set(value.bodies.map(b=>b.id)).size===value.bodies.length;
}

// Before the four modes existed, checked meant concentric rings. A drawing
// from before the checkboxes existed must still open with its true geometry.
export function threadDisplaySettings(options){
 if(validThreadDisplay(options?.threadDisplay))return structuredClone(options.threadDisplay);
 const read=key=>!options?'slanted':options[key]===true?'parallel':'exact';
 return {metric:read('simplifyMetricThreads'),pipe:read('simplifyPipeThreads'),bodies:[],timeout:0};
}

export function threadModeFor(settings,id,profile){
 return settings.bodies.find(entry=>entry.id===id)?.mode??settings[familyOf(profile)];
}

export function threadDisplayKey(options){
 const {metric,pipe,bodies}=threadDisplaySettings(options);
 return JSON.stringify([metric,pipe,bodies]);
}

export function fastestDrawingSettings(settings,parts){
 const pinned=new Set(settings.bodies.map(item=>item.id));
 const next={...settings};
 let changed=false;
 for(const family of Object.keys(threadFamilies)){
  if(settings[family]!=='exact'||!parts.some(p=>!pinned.has(p.id)&&p.families.includes(family)))continue;
  next[family]='parallel';changed=true;
 }
 return changed?next:null;
}

// A feature which changes a threaded body can invalidate the stored blank.
// Report it to the user even when it is unsafe to replay the thread.
export function drawingThreadParts(features,targets,groups=drawingThreadGroups(features,targets)){
 const names=new Map(),history=new Map(),bounds=new Map(),facets=new Map();
 for(const f of features){
  const result=f.cadResult??f,spec=f.spec;
  if(f.operation==='new'&&f.id)names.set(f.id,f.name);
  if(f.kind==='extrusion'&&f.operation!=='new'&&f.target){bounds.delete(f.target);facets.delete(f.target);}
  for(const o of result.outputs??[]){
   const t=o.threadSource?.spec??spec;
   if(!names.has(o.id)||o.name)names.set(o.id,o.name||f.name);
   if(o.shapeMetrics?.bounds)bounds.set(o.id,o.shapeMetrics.bounds);
   else bounds.delete(o.id);
   if(o.triangles?.length)facets.set(o.id,Math.floor(o.triangles.length/3));
   if(spec?.type==='move'&&history.has(spec.target)){
    history.set(o.id,history.get(spec.target));
   }else if(t?.type==='thread'&&t.modeled!==false&&['metric60',pipeProfile].includes(t.profile)){
    const previous=history.get(o.id)??0;
    history.set(o.id,spec?.type==='thread'?previous+1:Math.max(1,previous));
   }
  }
 }
 const parts=[];
 for(const id of targets){
  const steps=groups.get(id)??[];
  const known=history.get(id)??0;
  if(!steps.length&&!known)continue;
  const families=[...new Set(steps.map(s=>familyOf(s.spec.profile)))];
  const internal=steps[0]?.output.threadSource?.spec?.threadInternal;
  const name=names.get(id)||id;
  const suffix=steps[0]?.source&&steps[0].source.spec?.target===id&&
   ['freeScrew','threadMate'].includes(features[steps[0].index]?.spec?.type)?(internal?'めねじ':'おねじ'):'';
  parts.push({id,name:suffix?name+'（'+suffix+'）':name,families,bounds:bounds.get(id),facets:facets.get(id),
   ...(known>steps.length?{incomplete:true,known,reason:steps.length?
    '以前のねじに後加工があります。位置を確認できたねじだけ簡略化します。':
    '後加工または古い履歴のため、ねじ直前の形状を復元できません。'}:{})});
 }
 return parts;
}

export function aggregateThreads(items=[]){
 const groups=new Map();
 for(const {internal,diameter,pipeSize,pitch,length,leftHand} of items){
  const size=pipeSize?'G '+pipeSize:'M'+Number(diameter.toFixed(4));
  const row={type:internal?'めねじ':'おねじ',size,pitch:Number(pitch.toFixed(4)),length:Number(length.toFixed(4)),
   hand:leftHand?'左':'右'};
  const key=JSON.stringify(row);
  if(!groups.has(key))groups.set(key,{...row,count:0});
  groups.get(key).count++;
 }
 return [...groups.values()].sort((a,b)=>a.size.localeCompare(b.size,'ja',{numeric:true})||a.pitch-b.pitch||
  a.length-b.length||a.hand.localeCompare(b.hand,'ja')||Number(a.type==='めねじ')-Number(b.type==='めねじ'));
}

export const threadTableHead=['種類','呼び','ピッチ (mm)','長さ (mm)','方向','数量'];
export const threadTableRow=row=>[row.type,row.size,row.pitch,row.length,row.hand+'ねじ',row.count];
export function threadTableCSV(rows){
 return '\uFEFF'+[threadTableHead,...rows.map(threadTableRow)].map(fields=>fields.map(value=>'"'+
  String(value).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
}
