import {validateWallEditing} from './rib-wall-editing.js';
import {layoutKeepouts} from './rib-layout-keepouts.js';
import {layoutPartSettings} from './rib-layout-inheritance.js';
export const ribGroupKey=ids=>JSON.stringify([...ids].sort());
export function ribRotate(v,degrees){const n=((degrees%360)+360)%360;return n===90?[-v[1],v[0],v[2]]:n===180?[-v[0],-v[1],v[2]]:n===270?[v[1],-v[0],v[2]]:[...v];}
export function ribMovedReferences(refs,placement){return refs.map(r=>({point:ribRotate(r.point.map((v,i)=>v-placement.pivot[i]),placement.rotation).map((v,i)=>v+placement.position[i]),normal:ribRotate(r.normal,placement.rotation)}));}
export function ribLayoutControls(input){
 const p={followSource:true,keepouts:[],multiPlate:false,maxPlates:12,disableAutoSupport:true,partSettings:{},sourceRibs:[],brimWidth:0,sharedWallStyle:'solid',sharedWallPlacement:'oneSide',layoutPriority:'central',groupAssignments:{},groupFacings:{},locks:[],protectedFacesByTarget:{},supportFacing:0,removalCheck:false,...input};
 if(!['oneSide','bothSides'].includes(p.sharedWallPlacement))throw Error('共有壁の片側・両側配置を選んでください。');
 if(!Number.isFinite(p.brimWidth)||p.brimWidth<0||p.brimWidth>20||!['solid','stepped','steppedWindows'].includes(p.sharedWallStyle)||!['central','material','removal'].includes(p.layoutPriority)||![0,90,180,270,'auto'].includes(p.supportFacing)||typeof p.removalCheck!=='boolean')throw Error('共有壁・配置・ブリムの設定を確認してください。');
 if(typeof p.multiPlate!=='boolean'||!Number.isInteger(p.maxPlates)||p.maxPlates<1||p.maxPlates>60||typeof p.disableAutoSupport!=='boolean'||!Array.isArray(p.sourceRibs)||p.sourceRibs.length>60||p.sourceRibs.some(id=>typeof id!=='string'||!id))throw Error('プレートと印刷設定を確認してください。');p.partSettings=layoutPartSettings(p.partSettings,p.targets);
 if(typeof p.followSource!=='boolean')throw Error('寸法変更への追従設定を確認してください。');p.keepouts=layoutKeepouts(p.keepouts,p.bed);
 const object=v=>v&&typeof v==='object'&&!Array.isArray(v),vector=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
 if(!object(p.groupFacings)||Object.keys(p.groupFacings).length>60||Object.values(p.groupFacings).some(v=>![0,90,180,270].includes(v)))throw Error('組ごとの補強する側を確認してください。');
 if(!object(p.groupAssignments)||Object.entries(p.groupAssignments).some(([id,g])=>!p.targets.includes(id)||typeof g!=='string'||g.length>40))throw Error('組分けの指定が不正です。');
 if(!Array.isArray(p.locks)||p.locks.length>60)throw Error('位置固定の指定が不正です。');const used=new Set();
 p.locks=p.locks.map(l=>{if(!l||!Number.isInteger(l.plate??0)||(l.plate??0)<0||(l.plate??0)>=p.maxPlates||!Array.isArray(l.targets)||!l.targets.length||l.targets.length>(p.connectedLayout?24:6)||l.targets.some(id=>!p.targets.includes(id)||used.has(id))||new Set(l.targets).size!==l.targets.length||!Array.isArray(l.center)||l.center.length!==2||l.center.some(n=>!Number.isFinite(n)||Math.abs(n)>2000)||![0,90,180,270].includes(l.rotation)||![0,90,180,270].includes(l.facing??0)||(l.spacing!==undefined&&(!Number.isFinite(l.spacing)||l.spacing<1||l.spacing>30)))throw Error('固定する部品・座標・向きを確認してください。');l.targets.forEach(id=>used.add(id));return {plate:l.plate??0,targets:[...l.targets],center:[...l.center],rotation:l.rotation,facing:l.facing??0,spacing:l.spacing??p.spacing};});
 if(!object(p.protectedFacesByTarget)||Object.keys(p.protectedFacesByTarget).some(id=>!p.targets.includes(id)))throw Error('接続禁止面の対象が不正です。');
 p.protectedFacesByTarget=Object.fromEntries(Object.entries(p.protectedFacesByTarget).map(([id,refs])=>{if(!Array.isArray(refs)||refs.length>32||refs.some(r=>!vector(r?.point)||!vector(r?.normal)||Math.abs(Math.hypot(...r.normal)-1)>.01))throw Error('接続禁止面を選び直してください。');return [id,refs.map(r=>({point:[...r.point],normal:[...r.normal]}))];}));return validateWallEditing(p);
}
