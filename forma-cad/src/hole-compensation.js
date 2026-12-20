import {basisFor} from './frames.js';
import {buildAxes} from './hole-profiles.js';

const key='forma-hole-allowance-v2',legacy='forma-hole-allowance-v1';
const empty=()=>({enabled:false,shaft:0,rim:0});
const valid=a=>typeof a?.enabled==='boolean'&&[a.shaft,a.rim].every(v=>Number.isFinite(v)&&Math.abs(v)<=5);

export function holeOrientation(face,up='Z'){
 if(!face)return 'vertical';
 const n=basisFor(face).n.toArray(),axis=buildAxes[up]||buildAxes.Z;
 const cos=Math.abs(axis.reduce((total,x,i)=>total+x*n[i],0));
 return cos>.99999?'vertical':cos<.00001?'horizontal':'inclined';
}
export function compensationKey(profile,direction){
 return JSON.stringify([profile.material.toUpperCase().trim(),profile.nozzleDiameter,direction]);
}
export function compensationBook(storage){
 let fallback,profiles={};
 try{
  const raw=JSON.parse(storage.getItem(key)),old=JSON.parse(storage.getItem(legacy));
  if(raw&&typeof raw==='object'&&!Array.isArray(raw))profiles=raw;
  else if(valid(old))fallback=old;
 }catch{}
 function save(profile,orientation,allow){
  if(!valid(allow))return false;
  profiles[compensationKey(profile,orientation)]={...allow};
  try{storage.setItem(key,JSON.stringify(profiles));return true;}catch{return false;}
 }
 function read(profile,orientation){
  const v=profiles[compensationKey(profile,orientation)];
  if(valid(v))return {...v};
  if(fallback){
   const a=fallback;fallback=null;save(profile,orientation,a);return {...a};
  }
  return empty();
 }
 return {read,save};
}

export function connectCompensation(el,getProfile){
 let storage;
 try{storage=window.localStorage;}catch{}
 const book=compensationBook(storage);
 let loaded=null,current='vertical',editing=false,initialProfile=null,initialUp=null;
 const overrides=new Set();
 const sourceValue=p=>p?.source?.holeAllowance?{enabled:true,shaft:p.source.holeAllowance.shaft,rim:p.source.holeAllowance.seat}:empty();
 const useSource=(profile,up,direction)=>editing&&initialUp===up&&initialProfile===compensationKey(profile,'')&&!overrides.has(direction);
 const names={vertical:'縦穴',horizontal:'横穴',inclined:'斜め穴'};
 function display(a){
  el('compensate').checked=a.enabled;
  el('allow-shaft').value=a.shaft;el('allow-seat').value=a.rim;
 }
 function follow(placement,up='Z'){
  const profile=getProfile(),direction=holeOrientation(placement?.face,up),id=compensationKey(profile,direction);
  current=direction;
  const temporary=useSource(profile,up,direction);
  const requested=temporary?id+'/'+(placement?.source?.id||''):id;
  if(loaded!==requested){
   loaded=requested;
   display(temporary?sourceValue(placement):book.read(profile,direction));
   el('profile-note').textContent='';
  }
  const label=profile.material+' ・ '+profile.nozzleDiameter+' mm ・ '+names[direction]+(temporary?'（履歴の補正）':'');
  if(el('profile-label').textContent!==label)el('profile-label').textContent=label;
 }
 function changed(a){
  const profile=getProfile();loaded=compensationKey(profile,current);
  if(editing&&initialProfile===compensationKey(profile,''))overrides.add(current);
  const saved=book.save(profile,current,a);
  el('profile-note').textContent=saved?'この材料・ノズル・穴の向きに記憶しました。':'設定を記憶できません。数値とブラウザーの保存設定を確認してください。';
 }
 function forPoint(p,up,base){
  const orientation=holeOrientation(p.face,up);
  const profile=getProfile();
  const a=useSource(profile,up,orientation)?sourceValue(p):orientation===current?base:book.read(profile,orientation);
  return {shaft:a.enabled?a.shaft:0,rim:a.enabled?a.rim:0};
 }
 return {follow,changed,forPoint,
  useSaved(up){editing=true;initialProfile=compensationKey(getProfile(),'');initialUp=up;overrides.clear();loaded=null;},
  reset(){editing=false;overrides.clear();loaded=null;el('profile-note').textContent='';}};
}
