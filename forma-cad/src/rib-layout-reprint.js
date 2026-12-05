import {subsetWallEditing} from './rib-wall-editing.js';
import {ribLayoutSettings} from './rib-auto-layout.js';
export function reprintLayoutInput(input,analysis,targets,id){
 const p=ribLayoutSettings(input);if(!Array.isArray(targets)||!targets.length||new Set(targets).size!==targets.length||targets.some(t=>!p.targets.includes(t)))throw Error('再印刷する部品を選んでください。');
 const keep=o=>Object.fromEntries(Object.entries(o||{}).filter(([k])=>targets.includes(k))),groupAssignments={},groupFacings={};
 for(const [i,g]of analysis.reserved.entries()){const selected=g.targets.filter(t=>targets.includes(t));if(!selected.length||!g.supported)continue;const name='reprint-'+i;selected.forEach(t=>groupAssignments[t]=name);groupFacings[name]=selected.length===1?(analysis.placements.find(p=>p.id===selected[0]).sourceDirection??g.facing):g.facing;}
 return ribLayoutSettings({...p,...subsetWallEditing(p,targets),connectedLayout:!!p.connectedLayout,maxGroupSize:Math.min(p.maxGroupSize,targets.length),id,targets:[...targets],supportTargets:(p.supportTargets??analysis.placements.filter(p=>p.supported).map(p=>p.id)).filter(t=>targets.includes(t)),partSettings:keep(p.partSettings),protectedFacesByTarget:keep(p.protectedFacesByTarget),sourceRibs:[],locks:[],optimizationLocks:{},bridgeRoutes:[],groupAssignments,groupFacings,reprintOf:p.id,layoutReviews:undefined});
}
