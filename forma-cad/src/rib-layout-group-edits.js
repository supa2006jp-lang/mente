import {remapGroupWalls} from './rib-wall-editing.js';
import {ribLayoutSettings} from './rib-auto-layout.js';
export function editLayoutGroups(input,analysis,targets,action){
 if(!Array.isArray(targets)||!targets.length||new Set(targets).size!==targets.length||targets.some(t=>!input.targets.includes(t)))throw Error('組分けを変更する部品を選んでください。');
 if(!['merge','split'].includes(action))throw Error('組分けの操作が不正です。');if(action==='merge'&&(targets.length<2||targets.length>6))throw Error('同じ共有壁にする部品を2～6個選んでください。');
 const next=structuredClone(input),selected=new Set(targets);next.groupAssignments={};next.groupFacings={};
 for(const [i,g]of analysis.reserved.entries()){const rest=g.targets.filter(t=>!selected.has(t));if(!rest.length||!g.supported)continue;const name='kept-'+i;rest.forEach(t=>next.groupAssignments[t]=name);next.groupFacings[name]=rest.length===1?(analysis.placements.find(p=>p.id===rest[0]).sourceDirection??g.facing):g.facing;}
 const group='edited-'+Date.now().toString(36);for(const [i,target]of targets.entries()){const name=action==='merge'?group:group+'-'+i;next.groupAssignments[target]=name;if(action==='split'||i===0)next.groupFacings[name]=analysis.placements.find(p=>p.id===target)?.sourceDirection??0;}
 next.supportTargets=[...new Set([...(input.supportTargets||analysis.placements.filter(p=>p.supported).map(p=>p.id)),...targets])];
 // Only pins containing a selected part must be released; unrelated pins stay intact.
 next.locks=(input.locks||[]).filter(g=>!g.targets.some(t=>selected.has(t)));next.groupWallSettings=remapGroupWalls(input,analysis,next.groupAssignments);next.connectedLayout=!!input.connectedLayout;delete next.layoutReviews;
 return ribLayoutSettings(next);
}
