import {bridgeRouteSettings} from './rib-bridge-constraints.js';
export function optimizationSettings(p){
 const o={speed:'quick',balance:'standard',bridges:true,timeLimitSeconds:60,stopWhenStalled:true,candidateTimeSeconds:30,allowMultiplePlates:true,...p.optimization};
 if(![0,15,30,60].includes(o.candidateTimeSeconds)||typeof o.allowMultiplePlates!=='boolean')throw Error('候補の制限時間・複数プレートの設定を確認してください。');
 if(![0,30,60,180].includes(o.timeLimitSeconds)||typeof o.stopWhenStalled!=='boolean')throw Error('探索時間と自動停止の設定を確認してください。');
 if(!['quick','thorough'].includes(o.speed)||!['economy','standard','stable'].includes(o.balance)||typeof o.bridges!=='boolean')throw Error('探索の速さ・補強バランスを確認してください。');
 if(p.connectWalls!==undefined&&typeof p.connectWalls!=='boolean')throw Error('共有壁の連結設定が不正です。');
 if(p.optimizationBasis!==undefined){if(!p.optimizationBasis||typeof p.optimizationBasis!=='object'||Array.isArray(p.optimizationBasis)||Object.entries(p.optimizationBasis).some(([k,v])=>!['wallLines','footLayers','footWidth','braceLines','rootExtra'].includes(k)||!Number.isFinite(v)||v<0||v>20))throw Error('補強バランスの基準寸法が不正です。');p.optimizationBasis={...p.optimizationBasis};}
 const locks=p.optimizationLocks||{};
 if(!locks||typeof locks!=='object'||Array.isArray(locks)||Object.keys(locks).length>24)throw Error('部品の固定設定が不正です。');
 p.optimizationLocks=Object.fromEntries(Object.entries(locks).map(([id,v])=>{
  if(!p.targets.includes(id)||!v||typeof v!=='object'||v.position!==undefined&&(!Array.isArray(v.position)||v.position.length!==3||v.position.some(n=>!Number.isFinite(n)||Math.abs(n)>2000)||![0,90,180,270].includes(v.rotation))||v.side!==undefined&&![0,1].includes(v.side)||v.order!==undefined&&(!Number.isInteger(v.order)||v.order<0||v.order>59))throw Error('固定する部品の位置・左右・順番を確認してください。');
  if(v.moveRadius!==undefined&&(!v.position||!Number.isFinite(v.moveRadius)||v.moveRadius<0||v.moveRadius>100)||v.plate!==undefined&&(!Number.isInteger(v.plate)||v.plate<0||v.plate>=p.maxPlates))throw Error('許容移動距離は0～100 mmで指定してください。');
  return [id,{...(v.position?{position:[...v.position],rotation:v.rotation,...(v.moveRadius!==undefined?{moveRadius:v.moveRadius}:{}),...(v.plate!==undefined?{plate:v.plate}:{})}:{}),...(v.side!==undefined?{side:v.side}:{}),...(v.order!==undefined?{order:v.order}:{})}];
 }));for(const [id,v]of Object.entries(p.optimizationLocks)){p.partPlacement[id]={side:'auto',order:p.targets.indexOf(id),...p.partPlacement[id],...(v.side!==undefined?{side:v.side}:{}),...(v.order!==undefined?{order:v.order}:{})};}p.optimization=o;p.connectWalls=!!p.connectWalls;return bridgeRouteSettings(p);
}
export function ribBalance(input,items){
 const r={...input.rib,...input.optimizationBasis},balance=input.optimization.balance,line=r.lineWidth||.66,tall=items.some(i=>{const s=i.max.map((v,k)=>v-i.min[k]);return s[2]>70&&s[2]/Math.max(s[0],s[1])>4;});
 if(balance==='economy')r.rootExtra=0;
 else if(balance==='standard')r.rootExtra=Math.min(6,Math.max(r.rootExtra||0,line*(tall?2:1)));
 else {r.rootExtra=Math.min(6,Math.max(r.rootExtra||0,line*(tall?4:2)));r.wallLines=Math.max(r.wallLines||3,tall?5:4);r.footLayers=Math.max(r.footLayers||4,6);r.footWidth=Math.min(12,Math.max(r.footWidth||3.55,tall?6:5));r.braceLines=Math.max(r.braceLines||4,5);}
 return r;
}
