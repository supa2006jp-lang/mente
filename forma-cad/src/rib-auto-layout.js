import {releasedLayoutPlan} from './rib-release-plan.js';
import {footDirectionSettings} from './rib-foot-directions.js';
import {assertMovementLimits} from './rib-movement-limits.js';
import {assertBridgeGroups} from './rib-bridge-constraints.js';
import {ribLayoutControls} from './rib-layout-controls.js';
import {packRibPlates} from './rib-layout-plates.js';
import {layoutUnits,ribLayoutLess} from './rib-layout-packing.js';
import {printBed} from './print-layout.js';
import {reinforcementRibSettings} from './reinforcement-rib-settings.js';
const EPS=1e-6;
const less=(a,b)=>a.some((v,i)=>v<b[i]-EPS&&a.slice(0,i).every((x,j)=>Math.abs(x-b[j])<=EPS));
export function ribLayoutSettings(input){
 let p={bed:[180,180,180],margin:3,spacing:5,slenderRatio:2.5,maxGroupSize:6,allowRotation:true,addRibs:true,extendFeet:false,footEconomy:false,footExtensionLength:10,...input};
 printBed(p.bed);
 if(typeof p.footEconomy!=='boolean')throw Error('足場の省材料設定が不正です。');
 if(typeof p.extendFeet!=='boolean'||!Number.isFinite(p.footExtensionLength)||p.footExtensionLength<1||p.footExtensionLength>30)throw Error('足場の最大延長を1～30 mmで指定してください。');
 for(const [k,min,max]of [['margin',0,30],['spacing',1,30],['slenderRatio',1,20],['maxGroupSize',1,p.connectedLayout?24:6]])if(!Number.isFinite(p[k])||p[k]<min||p[k]>max)throw Error('配置条件を確認してください：'+k);
 if(!Number.isInteger(p.maxGroupSize)||typeof p.allowRotation!=='boolean'||typeof p.addRibs!=='boolean')throw Error('配置条件が不正です。');
 if(!Array.isArray(p.targets)||!p.targets.length||p.targets.length>60||new Set(p.targets).size!==p.targets.length||p.targets.some(id=>typeof id!=='string'||!id))throw Error('配置する部品を1～60個選択してください。');
 if(p.supportTargets!==undefined&&(!Array.isArray(p.supportTargets)||p.supportTargets.length>24||new Set(p.supportTargets).size!==p.supportTargets.length||p.supportTargets.some(id=>!p.targets.includes(id))))throw Error('補強対象は配置対象の中から24部品まで選択してください。');
 p.footDirectionLimits=footDirectionSettings(p.footDirectionLimits,p.targets);p=ribLayoutControls(p);const r=p.rib||{};
 p.rib=reinforcementRibSettings({target:p.targets[0],bed:p.bed,sizing:'print',supportSizing:'print',removal:'cut',...Object.fromEntries(['contactWidth','contactHeight','firstLayerLink','firstLayerWidth','firstLayerHeight','mouseEars','earDiameter','diagonalBraces','oppositeFeet','oppositeFootLength','releaseNotches','releaseStrength','releaseWidth','material','nozzleDiameter','lineWidth','layerHeight','lines','layers','gap','pitch','wallLines','footLayers','footWidth','braceLines','rootExtra','toolJawWidth','toolJawThickness','toolOpening','toolReach','cutOffset'].filter(k=>r[k]!==undefined).map(k=>[k,r[k]])),wallMode:'straight',wallStyle:'solid',segmented:false,bedOrigin:'center'});
 for(const settings of Object.values(p.partSettings))for(const key of ['material','nozzleDiameter','lineWidth','layerHeight'])if(settings[key]!==undefined&&settings[key]!==p.rib[key])throw Error('部品別の印刷条件が異なります。材料・ノズル・押出幅・積層ピッチをそろえてから設定を取り込んでください。');
 return p;
}
export function slenderPart(item,ratio=2.5){const size=item.max.map((v,i)=>v-item.min[i]);return size[2]>=20&&size[2]/Math.max(size[0],size[1])>=ratio;}
export function planRibLayout(items,input){
 const p=ribLayoutSettings(input);if(items.length!==p.targets.length||new Set(items.map(i=>i.id)).size!==items.length||items.some(i=>!p.targets.includes(i.id)||![i.min,i.max].every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite))||i.min.some((n,j)=>i.max[j]<=n)))throw Error('部品の寸法を取得できません。');
 for(const i of items)if(i.max[2]-i.min[2]>p.bed[2]+EPS)throw Error((i.name||i.id)+' の高さが印刷範囲を超えます。向きまたは部品の分割を確認してください。');
 const released=releasedLayoutPlan(items,p);if(released){assertMovementLimits(p,released);return released;}
 let best=null,lastError;for(const limit of new Set([p.maxGroupSize,Math.min(3,p.maxGroupSize),Math.min(2,p.maxGroupSize),1]))for(const mode of [0,1]){try{const r=packRibPlates(layoutUnits(items,p,limit),p,mode);if(r&&(!best||ribLayoutLess(r.score,best.score)))best=r;}catch(e){lastError=e;}}
 if(!best)throw lastError||Error('部品とリブを、指定の余白・間隔で1枚の印刷範囲に収められません。対象を減らすか、余白・間隔を調整してください。');
 assertMovementLimits(p,best);assertBridgeGroups(p,best);return {...best,bed:p.bed,margin:p.margin,spacing:p.spacing,brimWidth:p.brimWidth,sourceCount:items.length,supportedCount:best.groups.reduce((n,g)=>n+g.targets.length,0),method:'central-slender-shared-wall'};
}
