import {pipeProfile,pipeThreadSizes,pipeThreadFields} from './pipe-thread.js';
import * as THREE from 'three';
import {basisFor} from './frames.js';
import {validateFeature} from './geometry.js';
import {editableHole,openHoleEdit} from './hole-edit.js';
import {drillName,planHoles} from './hole-plan.js';
import {spacing,mm} from './hole-layout.js';
import {capBoltSizes,capBoltPreset} from './cap-bolt.js';
import {countersinkSizes,countersinkPreset} from './countersink.js';
import {matchedBolt} from './hole-fastener.js';
import {allThreadPullSpec} from './thread-pull-spec.js';
import {defaultMetricThreadPitch,metricThreadPitchOptions} from './metric-thread-pitches.js';
import {editableThread,changedThreadSpec} from './thread-edit.js';
import {filletBodyTargets,isFilletBodySuppressed} from './fillet-state.js';
import {machiningSuppressed} from './machining-suppression.js';
import {edgeFilletReferences} from './edge-references.js';
import {displayedHole} from './solid-source.js';

const close=(a,b)=>Math.abs(a-b)<1e-5;
const groupFor=f=>f?.kind==='extrusion'?(f.hole?'hole':'extrusion'):f?.spec?.type;
export const dimensionId=item=>item?.holeId||item?.thread?.id||item?.editId;
export const sizeOf=f=>f.holeAllowance?.size||matchedBolt(f)||'';
const through=f=>!!(f.holeThrough||f.throughAll);
const seatKeys=['countersink','countersinkDiameter','countersinkAngle','counterbore','counterboreDepth','counterboreDiameter','capBolt'];
const specialHole=f=>!editableHole(f)||f.holeMate||f.holeInsert||f.holeFloor!==undefined;
const linked=(f,keys)=>keys.some(k=>f.dimensionLinks?.[k]!==undefined);
const diameterOf=f=>mm(f.diameter-(f.holeAllowance?.shaft||0));
const number=(key,label,value,min=.01,max=10000)=>({key,label,value,type:'number',min,max});
const check=(key,label,value)=>({key,label,type:'checkbox',value:!!value});
const choose=(key,label,value,options)=>({key,label,value,type:'select',options});
const ds={fillet:['radius','半径','フィレット'],chamfer:['distance','面取り幅','面取り'],shell:['thickness','壁厚','シェル']};
const accepted=(v,min=.01,max=10000)=>Number.isFinite(v)&&v>=min&&v<=max;
function simpleSource(f){
 return f?.kind==='extrusion'&&!f.suppressed&&!machiningSuppressed(f)&&f.profile==='circle'&&
  f.mode!=='thin'&&!f.taperAngle&&!f.holeSlot&&!f.holePrint&&!f.holeChamfer&&!f.holeAllowance&&
  !f.capBolt&&!f.countersink&&!f.counterbore&&!f.holeInsert&&!f.holeMate&&!f.holeNut&&
  (f.hole&&editableHole(f)||f.operation==='new');
}

// Keep a tap and its original cylindrical stock together. A face is only
// resizable when its centre line, radius and axial extent all match.
export function threadStock(history,feature){
 const t=editableThread(feature);
 if(!t)return null;
 const {target,surfacePoint}=t.spec;
 for(let i=history.indexOf(feature)-1;i>=0;i--){
  const f=history[i];
  if(f.suppressed||machiningSuppressed(f))continue;
  if(f.spec?.type==='move'&&f.outputs?.some(o=>o.id===target))break;
  if(!simpleSource(f)||(f.hole?f.target:f.id)!==target)continue;
  if(t.surface.internal!==undefined&&!!f.hole!==t.surface.internal)continue;
  const v=new THREE.Vector3(...surfacePoint).sub(new THREE.Vector3(f.x,f.y,f.z));
  const axis=basisFor(f).n,z=axis.dot(v);
  if(z<Math.min(0,f.depth)-.02||z>Math.max(0,f.depth)+.02)continue;
  v.addScaledVector(axis,-z);
  if(Math.abs(v.length()-f.diameter/2)>.025||v.length()<.01)continue;
  return {source:f,direction:v.normalize().toArray()};
 }
 return null;
}
export function threadForStock(history,source){
 return history.find(f=>f.spec?.type==='thread'&&threadStock(history,f)?.source===source);
}
export function affectedBodies(f){
 if(!f)return [];
 if(f.kind==='extrusion')return [f.operation==='new'?f.id:f.target];
 if(f.spec?.type==='fillet'||f.spec?.type==='chamfer'){
  return filletBodyTargets({...f.spec,type:'fillet'}).filter(id=>!isFilletBodySuppressed(f.spec,id));
 }
 return [...new Set([f.spec?.target,...(f.outputs||[]).map(o=>o.id)].filter(Boolean))];
}

function fieldsFor(f,history){
 if(!f||f.suppressed||machiningSuppressed(f))return;
 const kind=groupFor(f),s=f.spec;
 if(kind==='hole'){
  if(specialHole(f)||linked(f,['diameter','depth',...seatKeys])||threadForStock(history,f))return;
  const fields=[],sizes=f.capBolt?capBoltSizes:f.countersink?countersinkSizes:null;
  if(sizes)fields.push(choose('size','呼び径',sizeOf(f),[['','任意寸法'],...Object.keys(sizes)]));
  fields.push(number('diameter',f.holeSlot?'幅':'穴径',diameterOf(f),.1));
  if(f.countersink)fields.push(number('countersinkDiameter','皿径',mm(f.countersinkDiameter-(f.holeAllowance?.seat||0)),.1));
  if(f.counterbore)fields.push(number('counterboreDiameter','座ぐり径',mm(f.counterboreDiameter-(f.holeAllowance?.seat||0)),.1),
   number('counterboreDepth','座ぐり深さ',f.counterboreDepth,.1));
  if(!f.holeChamfer?.exit)fields.push(check('through','貫通',through(f)));
  fields.push(number('depth','深さ',mm(Math.max(.1,Math.abs(f.depth)-(through(f)?.01:0))),.1));
  return {title:drillName(f),fields,note:f.holeAllowance?'入力値に既存の印刷補正を加えます。':''};
 }
 if(ds[kind]){
  const [key,label,name]=ds[kind];
  if(s.suppressed||linked(f,[key])||!accepted(s[key]))return;
  const n=affectedBodies(f).length;
  return {title:name+' '+mm(s[key])+' mm',fields:[number(key,label,s[key])],
   note:n>1?n+'部品を含む1つの工程です。':s.edges?.length>1?'この工程に含まれるすべての辺が変わります。':''};
 }
 if(kind==='extrusion'){
  if(!f.depth||f.untilSolid||f.endPlane||f.gridExtentPlane||f.overlapOnly||f.barrier||f.solidBoundaryLink||linked(f,['depth']))return;
  const fields=[number('depth','押し出し量',Math.abs(f.depth))];
  if(simpleSource(f)&&!linked(f,['diameter'])&&!threadForStock(history,f))fields.push(number('diameter','直径',f.diameter,.1));
  return {title:f.name||'押し出し',fields};
 }
 if(kind==='thread'){
  const t=editableThread(f);
  if(!t||linked(f,['pitch','length','offset']))return;
  const stock=threadStock(history,f),diam=stock?.source.diameter||t.surface.radius*2;
  const fields=[],pipe=s.profile===pipeProfile;
  if(pipe){
   fields.push(choose('pipeSize','管の呼び',s.pipeSize,pipeThreadSizes.map(q=>[q.size,q.designation+'　Ø'+q.diameter.toFixed(3)+' mm'])));
  }else{
   if(stock&&!linked(stock.source,['diameter'])&&!stock.source.holeSetup)
    fields.push(choose('nominal','呼び径',diam,[...new Set([diam,1.6,2,2.5,3,3.5,4,5,6,8,10,12,14,16,18,20,22,24,27,30])].sort((a,b)=>a-b).map(d=>[d,'M'+d])));
   const options=[...new Set([s.pitch,...metricThreadPitchOptions(diam)])].sort((a,b)=>a-b);
   fields.push(choose('pitch','ピッチ',s.pitch,options));
  }
  fields.push(check('fullLength','全長',s.fullLength),
    number('length','長さ',s.length||10),number('offset','オフセット',s.offset||0,0),check('leftHand','左ねじ',s.leftHand));
  if(!t.custom)fields.push(check('autoPull','自動プル',!!t.distance),number('pull','プル距離',t.distance||-.1,-1000,1000));
  return {title:(t.surface.internal?'めねじ':t.surface.internal===false?'おねじ':'ねじ')+' '+(s.designation||''),
   fields,note:pipe?'管用平行ねじの外径とピッチは呼びで決まります。':t.custom?'個別に設定したプル距離は保持します。':fields[0].key==='nominal'?'呼び径を変えると元の円柱・下穴も変わります。':'元の円筒径を保ちます。'};
 }
}

export function sameDimensions(a,b){
 const kind=groupFor(a);
 if(!kind||kind!==groupFor(b))return false;
 if(kind==='fillet'||kind==='chamfer')return close(a.spec[ds[kind][0]],b.spec[ds[kind][0]]);
 if(kind==='thread'){
  const one=editableThread(a),two=editableThread(b);
  return !!one&&!!two&&one.surface.internal===true&&two.surface.internal===true&&
   one.spec.profile===two.spec.profile&&one.spec.pipeSize===two.spec.pipeSize&&
   one.surface.radius>0&&close(one.surface.radius,two.surface.radius)&&close(one.spec.pitch,two.spec.pitch)&&
   !!one.spec.leftHand===!!two.spec.leftHand&&one.custom===two.custom;
 }
 if(kind!=='hole')return a.id===b.id;
 if(specialHole(a)||specialHole(b)||through(a)!==through(b))return false;
 const signature=f=>JSON.stringify([!!f.countersink,!!f.counterbore,!!f.capBolt,sizeOf(f),diameterOf(f),
  mm((f.counterboreDiameter||f.countersinkDiameter||0)-(f.holeAllowance?.seat||0)),f.counterboreDepth,
  f.countersinkAngle,f.holeSlot?.travel,f.holePrint?.type,f.holeChamfer?.entry,f.holeChamfer?.exit]);
 return signature(a)===signature(b);
}
export function quickEditor(ctx,item){
 const {history,ids,available}=ctx,source=history.find(f=>f.id===dimensionId(item));
 const accessible=f=>affectedBodies(f).length&&affectedBodies(f).every(id=>available.includes(id));
 const form=fieldsFor(source,history);
 if(!form||!accessible(source))return null;
 const matches=[source];
 for(const f of history){
  if(f===source||!sameDimensions(source,f)||!accessible(f)||!affectedBodies(f).every(id=>ids.includes(id)))continue;
  const candidate=fieldsFor(f,history);
  if(candidate&&candidate.fields.length===form.fields.length&&candidate.fields.every((field,i)=>field.key===form.fields[i].key))matches.push(f);
 }
 return {...form,id:source.id,source,kind:groupFor(source),matches,initial:Object.fromEntries(form.fields.map(f=>[f.key,f.value]))};
}

// Same diameter may include different seats, through holes and blind holes.
// Only expose the shared parameter, leaving every other field independent.
export function diameterEditor(ctx,source){
 if(!source?.hole||source.holeSlot||!fieldsFor(source,ctx.history))return null;
 const matches=[source,...ctx.history.filter(f=>f!==source&&f.hole&&!f.holeSlot&&f.target===source.target&&
  close(f.diameter,source.diameter)&&fieldsFor(f,ctx.history))];
 if(matches.length<2||!ctx.available.includes(source.target))return null;
 return {kind:'hole',id:source.id,source,matches,byDiameter:true,title:'同径の穴　Ø'+mm(source.diameter)+' mm',
  fields:[number('diameter','仕上がり径',source.diameter,.1)],initial:{diameter:source.diameter},
  note:'同じ部品の穴を選択中です。深さ・貫通・座ぐりはそれぞれ維持します。'};
}

export function updatePreset(editor,values,key){
 if(key==='size'&&values.size){
  const params=(editor.source.capBolt?capBoltPreset:countersinkPreset)(values.size);
  for(const name of Object.keys(values))if(params[name]!==undefined)values[name]=params[name];
 }else if(key==='nominal'){
  values.pitch=defaultMetricThreadPitch(values.nominal);
 }else if(['diameter','counterboreDiameter','countersinkDiameter','counterboreDepth'].includes(key)&&'size' in values)values.size='';
}

function baseSeat(f,v){
 const seat={};
 for(const k of seatKeys)if(f[k]!==undefined)seat[k]=v[k]??f[k];
 return seat;
}

export function holeOptions(f,v){
 const throughHole=v.through??through(f);
 return {seat:baseSeat(f,v),diameter:v.diameter,through:throughHole,depth:v.depth,
  modifiers:{...(f.holeSlot?{holeSlot:f.holeSlot}:{}),...(f.holePrint?{holePrint:f.holePrint}:{})},
  shaft:f.holeAllowance?.shaft||0,rim:f.holeAllowance?.seat||0,chamfer:f.holeChamfer};
}
export function savedHoleOptions(f,legacyThrough=false){
 const uncorrect=(d,correction)=>Number((d-(correction||0)).toFixed(9));
 const options=holeOptions(f,{
  diameter:uncorrect(f.diameter,f.holeAllowance?.shaft),depth:Math.abs(f.depth),through:through(f)||legacyThrough,
  ...(f.counterbore?{counterboreDiameter:uncorrect(f.counterboreDiameter,f.holeAllowance?.seat)}:{}),
  ...(f.countersink?{countersinkDiameter:uncorrect(f.countersinkDiameter,f.holeAllowance?.seat)}:{})
 });
 return structuredClone({...options,insert:f.holeInsert,floor:f.holeFloor,...f.holeSetup});
}
function modifyHole(ctx,f,v){
 const edit=openHoleEdit(ctx.history,f.id,false);
 try{
  const p=edit.points[0];
  const [plan]=planHoles([p],holeOptions(f,v),edit.meshes);
  const {feature:q,report}=plan;
  if(report.wall<-.0001)throw Error('穴が端または別の穴にかかります。直径を小さくしてください');
  const next={...f,diameter:q.diameter,depth:Math.sign(f.depth)*Math.abs(q.depth)};
  for(const k of [...seatKeys,'holeThrough','throughAll','holeAllowance','holeChamfer']){
   if(q[k]===undefined)delete next[k];else next[k]=q[k];
  }
  if(!f.name||f.name===drillName(f))next.name=drillName(next);
  if(f.holeSetup&&'size' in v)next.holeSetup={...f.holeSetup,size:v.size||matchedBolt(q)||''};
  return next;
 }finally{edit.dispose();}
}
const place=f=>({feature:f,bodyId:f.target,point:new THREE.Vector3(f.x,f.y,f.z),face:f});
export function checkSpacing(history,changed){
 const bores=history.filter(f=>editableHole(f)&&!machiningSuppressed(f)).map(f=>displayedHole(history,f));
 for(let i=0;i<bores.length;i++)for(let j=i+1;j<bores.length;j++){
  const a=bores[i],b=bores[j];
  if(a.target===b.target&&(changed.has(a.id)||changed.has(b.id))&&spacing(place(a),place(b))<=.0001)
   throw Error('穴の加工範囲が重なります。穴径または対象を見直してください');
 }
}
function updateThread(ctx,f,v,replace){
 const t=editableThread(f),stock=threadStock(ctx.history,f);
 const diameter=v.nominal??(t.surface.radius*2);
 const p={pitch:v.pitch,fullLength:v.fullLength,length:v.length,offset:v.fullLength?0:v.offset,leftHand:v.leftHand,
  designation:diameter?'M'+diameter+' × '+v.pitch:f.spec.designation};
 if(t.spec.profile===pipeProfile)Object.assign(p,pipeThreadFields(v.pipeSize));
 if(!accepted(p.pitch,.001)||!v.fullLength&&(!accepted(v.length)||!accepted(v.offset,0)))throw Error('ねじの長さとピッチを確認してください');
 const spec=changedThreadSpec(t,v.autoPull?allThreadPullSpec(p,v.pull):p);
 if(v.nominal&&stock&&!close(stock.source.diameter,v.nominal)){
  const source=stock.source,changed={...source,diameter:v.nominal};
  if(source.hole&&source.name===drillName(source))changed.name=drillName(changed);
  validateFeature(changed);
  replace(changed);
  // Move the point radially on the selected cylinder, including tilted
  // and off-centre stock. Replay verifies both the old and the new axes.
  spec.surfacePoint=spec.surfacePoint.map((x,i)=>x+(v.nominal-source.diameter)/2*stock.direction[i]);
 }
 return {...f,spec};
}

export function buildQuickChange(ctx,editor,values,ids=[editor.id]){
 if(!ctx.history.includes(editor.source))throw Error('元の加工が変わりました。選択し直してください');
 const chosen=new Set(ids),valid=editor.matches.filter(f=>chosen.has(f.id));
 if(!chosen.size||chosen.size!==valid.length)throw Error('変更する加工を選択してください');
 const keys=editor.fields.filter(field=>values[field.key]!==editor.initial[field.key]).map(f=>f.key);
 if(!keys.some(k=>k!=='size'))throw Error('変更する寸法を入力してください');
 const before=ctx.history,features=[...before],changed=new Set();
 let start=features.length;
 function replace(f){
  const i=before.findIndex(old=>old.id===f.id);
  if(i<0||affectedBodies(f).some(id=>!ctx.available.includes(id)))throw Error('対象部品を表示し、選択ロックを解除してください');
  features[i]=f;start=Math.min(start,i);changed.add(f.id);
 }
 for(const f of valid){
  const current=fieldsFor(f,before);
  if(!current)throw Error('加工条件が変わりました');
  const v=Object.fromEntries(current.fields.map(field=>[field.key,keys.includes(field.key)?values[field.key]:field.value]));
  if(editor.byDiameter){
   v.diameter=Number((v.diameter-(f.holeAllowance?.shaft||0)).toFixed(9));
   if('size' in v)v.size='';
  }
  for(const field of current.fields){
   if(field.type!=='number'||field.key==='depth'&&v.through||['length','offset'].includes(field.key)&&v.fullLength||field.key==='pull'&&!v.autoPull)continue;
   if(!accepted(v[field.key],field.min,field.max))throw Error(field.label+'は '+field.min+' ～ '+field.max+' mm で入力してください');
  }
  let next;
  if(editor.kind==='hole')next=modifyHole(ctx,f,v);
  else if(editor.kind==='thread')next=updateThread(ctx,f,v,replace);
  else if(editor.kind==='extrusion'){
   next={...f,depth:Math.sign(f.depth)*v.depth,...(v.diameter?{diameter:v.diameter}:{})};
   validateFeature(next);
  }else{
   const key=ds[editor.kind][0];
   next={...f,spec:{...f.spec,[key]:v[key]}};
  }
  replace(next);
 }
 if(editor.kind==='hole'||editor.kind==='thread'&&changed.size>1)checkSpacing(features,changed);
 return {features,before,start,count:valid.length,changed:[...changed],targets:[...new Set(valid.flatMap(affectedBodies))]};
}

export function treatmentFeature(type,value,bodyId,edge,face){
 const [key,,name]=ds[type]||[];
 if(!name||type==='shell'||!edge&&!face||!accepted(value))throw Error('辺か平面を選び、寸法を確認してください');
 const id=crypto.randomUUID(),spec={type,id,target:bodyId,[key]:value};
 if(edge)spec.edges=edgeFilletReferences([edge]);else spec.face=structuredClone(face);
 return {kind:'cadop',id,name,spec};
}

// One click makes a single new history step, never a mutation of its source.
export function repeatFeature(settings,target,meshes){
 if(settings.type==='thread'){
  const {radius,internal,point,bodyId}=target,s=settings.spec;
  if(!point||!Number.isFinite(radius)||internal!==settings.internal||Math.abs(2*radius-settings.diameter)>.002)
   throw Error('同じ径の'+(settings.internal?'穴の内側':'円柱の側面')+'を選んでください。');
  const id=crypto.randomUUID(),spec={...structuredClone(s),id,target:bodyId,surfacePoint:point.toArray()};
  return {kind:'cadop',id,name:(internal?'めねじ ':'おねじ ')+s.designation,spec};
 }
 if(settings.type==='hole'){
  if(!target.face||!target.point)throw Error('平面上で穴の中心をクリックしてください');
  const [plan]=planHoles([target],settings.options,meshes);
  if(plan.report.wall<-.0001)throw Error('穴が部品の端や既存の穴にかかります。中心位置を変えてください');
  return plan.feature;
 }
 return treatmentFeature(settings.type,settings.value,target.bodyId,target.edge,target.face);
}
