import {ribLayoutSettings,planRibLayout} from './rib-auto-layout.js';
import {assertMovementLimits} from './rib-movement-limits.js';
const sameIds=(a,b)=>a.length===b.length&&a.every(id=>b.includes(id));
export function assertRepairLocks(input,plan){
 assertMovementLimits(input,plan);for(const [id,pin]of Object.entries(input.optimizationLocks||{})){const p=plan.placements.find(p=>p.id===id),position=p?.platePosition||p?.position;if(!p||pin.side!==undefined&&pin.side!==(p.wallSide??0))throw Error('固定した部品の位置・向き・左右を維持できません。');}
 for(const pin of input.locks||[]){const g=plan.reserved.find(g=>sameIds(g.targets,pin.targets));if(!g||g.center.some((v,i)=>Math.abs(v-pin.center[i])>.001)||g.rotation!==pin.rotation||g.facing!==(pin.facing??0)||(g.plate||0)!==(pin.plate||0))throw Error('固定したグループを維持できません。');}
 return true;
}
export function repairCandidates(candidate,items){
 const input=ribLayoutSettings({...candidate.input,connectedLayout:true,connectWalls:true,multiPlate:candidate.input.multiPlate,addRibs:true,supportTargets:[...candidate.input.targets],removalCheck:true}),variants=[];
 if(candidate.failure?.code==='bridge')variants.push(['橋の連結経路を選び直す',{}]);
 const changes=candidate.failure?.code==='bed'?[-1,-2,-4,1]:[1,2,-1,-2];for(const delta of changes)variants.push(['部品間隔を '+(delta>0?'+':'')+delta+' mm 調整',{spacing:Math.max(1,Math.min(30,input.spacing+delta))}]);
 variants.push(['本体から壁までを +1 mm 調整',{rib:{...input.rib,gap:Math.min(15,input.rib.gap+1)}}]);
 const fixed=new Set((input.locks||[]).flatMap(l=>l.targets));for(const angle of [90,180]){const groupFacings={...input.groupFacings};for(const [id,group]of Object.entries(input.groupAssignments))if(!fixed.has(id))groupFacings[group]=((input.groupFacings[group]??input.supportFacing??0)+angle)%360;variants.push(['固定していない壁の向きを '+angle+'° 調整',{supportFacing:((Number(input.supportFacing)||0)+angle)%360,groupFacings}]);}
 const seen=new Set(),out=[];for(const [name,patch]of variants)try{const spec=ribLayoutSettings({...input,...patch}),signature=JSON.stringify(spec);if(seen.has(signature))continue;seen.add(signature);const plan=planRibLayout(items,spec);if(plan.supportedCount!==spec.targets.length)continue;assertRepairLocks(input,plan);out.push({id:'repair-'+crypto.randomUUID(),name,input:spec,plan,repair:{from:candidate.id,description:name,beforeVolume:candidate.ok?candidate.volume:null,reference:candidate.plan?.placements||[]},printProfile:candidate.printProfile});}catch{}
 return out.slice(0,8);
}
export function repairMovement(candidate,analysis){const original=new Map((candidate.repair?.reference||[]).map(p=>[p.id,p]));const rows=analysis.placements.flatMap(p=>{const old=original.get(p.id);if(!old)return [];const delta=p.position.map((n,i)=>n-old.position[i]),distance=Math.hypot(...delta),rotation=(p.rotation-old.rotation+360)%360;return distance>.001||rotation?[{id:p.id,delta,distance,rotation}]:[];});return {rows,maximum:Math.max(0,...rows.map(r=>r.distance)),total:rows.reduce((n,r)=>n+r.distance,0)};}
