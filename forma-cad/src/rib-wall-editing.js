import {optimizationSettings} from './rib-optimization-settings.js';
const key=ids=>JSON.stringify([...ids].sort());
const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
export function validateWallEditing(p){
 if(p.connectedLayout!==undefined&&typeof p.connectedLayout!=='boolean')throw Error('連結配置の設定が不正です。');
 const placements=p.partPlacement??{},walls=p.groupWallSettings??[];
 if(!object(placements)||Object.keys(placements).length>60)throw Error('左右と並び順の設定が不正です。');
 p.partPlacement=Object.fromEntries(Object.entries(placements).map(([id,v])=>{
  if(!p.targets.includes(id)||!object(v)||!['auto',0,1].includes(v.side??'auto')||!Number.isInteger(v.order??0)||(v.order??0)<0||(v.order??0)>59)throw Error('部品の左右と並び順を確認してください。');
  return [id,{side:v.side??'auto',order:v.order??0}];
 }));
 if(!Array.isArray(walls)||walls.length>30)throw Error('共有壁ごとの設定が不正です。');
 const seen=new Set();p.groupWallSettings=walls.map(v=>{
  if(!object(v)||!Array.isArray(v.targets)||v.targets.length<2||v.targets.length>(p.connectedLayout?24:6)||new Set(v.targets).size!==v.targets.length||v.targets.some(t=>!p.targets.includes(t)||seen.has(t))||!['oneSide','bothSides'].includes(v.placement)||!['solid','stepped','steppedWindows'].includes(v.style))throw Error('共有壁ごとの対象・形・片側／両側を確認してください。');
  v.targets.forEach(t=>seen.add(t));return {targets:[...v.targets],placement:v.placement,style:v.style};
 });return optimizationSettings(p);
}
export function groupWallSetting(p,targets){return p.groupWallSettings?.find(v=>key(v.targets)===key(targets))||{targets,placement:p.sharedWallPlacement,style:p.sharedWallStyle};}
export function subsetWallEditing(p,targets){const keep=new Set(targets);return {footDirectionLimits:(p.footDirectionLimits||[]).filter(r=>r.targets.every(id=>keep.has(id))),optimizationLocks:Object.fromEntries(Object.entries(p.optimizationLocks||{}).filter(([id])=>keep.has(id))),partPlacement:Object.fromEntries(Object.entries(p.partPlacement||{}).filter(([id])=>keep.has(id))),groupWallSettings:(p.groupWallSettings||[]).map(v=>({...v,targets:v.targets.filter(t=>keep.has(t))})).filter(v=>v.targets.length>1)};}
export function setGroupWall(input,analysis,targets,values){
 const next=structuredClone(input),selected=new Set(targets),name='wall-'+Date.now().toString(36);
 if(!analysis.reserved.some(g=>key(g.targets)===key(targets)&&g.supported)||targets.length<2)throw Error('計算済みの共有壁を選び直してください。');
 next.groupAssignments={...next.groupAssignments};targets.forEach(t=>next.groupAssignments[t]=name);
 const old=analysis.reserved.find(g=>key(g.targets)===key(targets));next.groupFacings={...next.groupFacings,[name]:old.facing};
 next.groupWallSettings=[...(next.groupWallSettings||[]).filter(v=>!v.targets.some(t=>selected.has(t))),{targets:[...targets],...groupWallSetting(input,targets),...values}];
 next.locks=(next.locks||[]).filter(l=>!l.targets.some(t=>selected.has(t)));delete next.layoutReviews;
 return validateWallEditing(next);
}
export function remapGroupWalls(input,analysis,assignments){
 const groups=new Map();for(const [id,name]of Object.entries(assignments)){if(name==='solo')continue;if(!groups.has(name))groups.set(name,[]);groups.get(name).push(id);}
 const out=[];for(const targets of groups.values()){
  if(targets.length<2)continue;
  const origins=targets.map(t=>analysis.reserved.find(g=>g.targets.includes(t))).filter(Boolean).map(g=>groupWallSetting(input,g.targets));
  if(origins.length&&origins.every(v=>v.placement===origins[0].placement&&v.style===origins[0].style))out.push({targets,placement:origins[0].placement,style:origins[0].style});
 }return out;
}
