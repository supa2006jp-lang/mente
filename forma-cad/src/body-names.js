import {bodyOutputIds} from './project-display-data.js';

// Commands replace the feature array on commit, undo and file load. Only
// index names and feature references here, never clone geometric payloads.
const metadata=new WeakMap();
const jointTypes=new Set(['ballJoint','bossJoint','slideLid','snapLid','coilJoint','cylinderHinge']);
export function bodyIndex(features){
 let index=metadata.get(features);
 if(index)return index;
 const original=new Map(),joints=new Map(),printCopies=new Set(),circular=new Map();
 let hasFillets=false;
 for(const f of features){
  if(!original.has(f.id))original.set(f.id,f);
  const type=f.spec?.type;
  if(type==='organic'&&Array.isArray(f.analysis?.organic?.partNames)){
   for(const part of f.analysis.organic.partNames)if(part?.id&&typeof part.name==='string')original.set(part.id,{name:part.name});
  }
  if(type==='organic'&&Array.isArray(f.analysis?.organic?.rows)){
   for(const row of f.analysis.organic.rows){
    if(!row?.id||typeof row.label!=='string')continue;
    if(f.analysis.organic.trial&&row.pin){
     original.set(row.pin,{name:'試験用の球'});
     original.set(row.id,{name:'球受け '+row.label+(Number.isFinite(row.mouth)?'　Ø'+Number(row.mouth.toFixed(4))+' mm':'')});
     continue;
    }
    if(row.pin)original.set(row.pin,{name:'ピン '+row.label});
    original.set(row.id,{name:(row.pin?'穴 ':'サイズ ')+row.label});
   }
  }
  if(type==='fillet')hasFillets=true;
  if(!['sketch','plane','cadop'].includes(f.kind)&&(f.profile==='circle'||f.profile==='region')){
   const id=f.operation==='new'?f.id:f.target;
   if(!circular.has(id))circular.set(id,[]);
   circular.get(id).push(f);
  }
  if(type==='printLayout'&&f.spec.copy){
   for(const item of f.analysis?.placements||[])printCopies.add(item.outputId);
  }
  if(f.kind!=='cadop'||!jointTypes.has(type))continue;
  const joint={id:f.id,spec:{target:f.spec.target,...(type==='bossJoint'&&f.spec.pinStyle==='b4'?{pinStyle:'b4',pinTarget:f.spec.mode==='split'?f.id+'-pin':f.spec.pinTarget}:{})}};
  for(const {id} of f.outputs||[]){
   let entry=joints.get(id);
   if(!entry)joints.set(id,entry={});
   entry[type]=joint;
  }
 }
 index={original,joints,printCopies,circular,hasFillets};
 metadata.set(features,index);
 return index;
}

export function b4BodyName(joint,id){
 if(joint?.spec.pinStyle!=='b4')return;
 if(id===joint.spec.target)return 'B4 角穴 受けA';
 if(id===joint.spec.pinTarget)return 'B4 角穴 受けB';
 return 'B4 別体角ピン '+id.slice((joint.id+'-b4-').length);
}

export function indexedBodyName(features,id,ordinal,qrText,qrName){
 const name=customBodyName(features,id);
 if(name)return name;
 const {original,joints,printCopies}=bodyIndex(features);
 const joint=joints.get(id),suffix='（'+ordinal+'）';
 if(printCopies.has(id))return '印刷用コピー'+suffix;
 if(qrText)return qrName(qrText,ordinal);
 if(joint?.bossJoint?.spec.pinStyle==='b4')return b4BodyName(joint.bossJoint,id)+suffix;
 if(joint?.cylinderHinge)return (id===joint.cylinderHinge.spec.target?'円柱ヒンジ蓋 本体＋軸':'円柱ヒンジ蓋 蓋')+suffix;
 if(joint?.slideLid)return (id===joint.slideLid.spec.target?'スライド蓋 本体':'スライド蓋 蓋')+suffix;
 if(joint?.snapLid)return (id===joint.snapLid.spec.target?'被せ蓋 本体':'被せ蓋 蓋')+suffix;
 if(joint?.coilJoint)return (id===joint.coilJoint.spec.target?'コイル接合 本体':'コイル接合 蓋')+suffix;
 return (original.get(id)?.name||'ボディ')+suffix;
}

const cachedNames=new WeakMap();
const validName=name=>typeof name==='string'&&!!name.trim()&&name.trim().length<=100;

export function customBodyName(features,id){
 let names=cachedNames.get(features);
 if(!names){
  names=new Map();
  for(const feature of features){
   if(!feature.bodyNames)continue;
   for(const id of bodyOutputIds(feature)){
    const name=Object.hasOwn(feature.bodyNames,id)?feature.bodyNames[id]:null;
    if(validName(name))names.set(id,name.trim());
   }
  }
  cachedNames.set(features,names);
 }
 return names.get(id);
}

export function setBodyName(features,id,name){
 if(!validName(name))throw Error('ボディ名は1〜100文字で入力してください');
 const index=features.findIndex(feature=>bodyOutputIds(feature).includes(id));
 if(index<0)throw Error('名前を変更するボディが見つかりません');
 const next=[...features],source=next[index];
 next[index]={...source,bodyNames:{...source.bodyNames,[id]:name.trim()}};
 return next;
}

export function inheritBodyNames(features,before){
 const namesByFeature=new Map(before.filter(feature=>feature.bodyNames).map(feature=>[feature.id,feature.bodyNames]));
 if(!namesByFeature.size)return features;
 return features.map(feature=>{
  const saved=namesByFeature.get(feature.id);
  if(!saved)return feature;
  const entries=bodyOutputIds(feature).filter(id=>Object.hasOwn(saved,id)&&!Object.hasOwn(feature.bodyNames||{},id));
  return entries.length?{...feature,bodyNames:{...feature.bodyNames,...Object.fromEntries(entries.map(id=>[id,saved[id]]))}}:feature;
 });
}
