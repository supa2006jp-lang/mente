import {ribLayoutSettings} from './rib-auto-layout.js';
export function changeLayoutDirection(input,analysis,key,direction){
 if(![0,90,180,270].includes(direction))throw Error('補強する方向を選んでください。');
 const g=analysis.groups.find(g=>g.key===key),reserved=analysis.reserved.find(r=>r.key===key);if(!g||!reserved)throw Error('補強する組を選び直してください。');
 const p=structuredClone(input),facing=(g.facing+direction-g.direction+360)%360;
 const existing=p.groupAssignments?.[g.targets[0]],members=Object.entries(p.groupAssignments||{}).filter(([,value])=>value===existing).map(([id])=>id);
 let name=existing&&existing!=='solo'&&members.length===g.targets.length&&members.every(id=>g.targets.includes(id))?existing:null;
 if(!name){let i=1;name='arrow-1';while(Object.values(p.groupAssignments||{}).includes(name))name='arrow-'+(++i);}
 p.groupAssignments={...p.groupAssignments};for(const id of g.targets)p.groupAssignments[id]=name;
 p.groupFacings={...Object.fromEntries(Object.entries(p.groupFacings||{}).filter(([key])=>Object.values(p.groupAssignments).includes(key))),[name]:facing};p.locks=(p.locks||[]).filter(l=>!l.targets.some(id=>g.targets.includes(id)));
 p.locks.push({targets:[...g.targets],center:[...reserved.center],rotation:direction,facing,spacing:g.spacing,plate:g.plate||0});delete p.layoutReviews;
 return ribLayoutSettings(p);
}
