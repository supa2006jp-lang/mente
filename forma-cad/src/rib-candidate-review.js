import {materialWinner} from './rib-optimization-plans.js';
export function optimizationWinners(rows){const valid=rows.filter(v=>v.ok);return {material:materialWinner(valid),removal:[...valid].sort((a,b)=>a.removalPenalty-b.removalPenalty||a.volume-b.volume)[0],area:[...valid].sort((a,b)=>a.occupiedArea-b.occupiedArea||a.volume-b.volume)[0]};}
export const candidateLabels={material:'枚数を抑えて材料を節約',removal:'取り外しやすい',area:'占有面積が小さい'};
export function planningReference(items,input){
 const placements=items.filter(v=>input.targets.includes(v.id)).map(v=>{const pivot=v.min.map((n,i)=>(n+v.max[i])/2),pin=input.optimizationLocks?.[v.id];return {id:v.id,pivot,position:pin?.position||pivot,rotation:pin?.rotation||0,plate:0};});
 const reserved=placements.map(p=>{const v=items.find(v=>v.id===p.id),size=v.max.map((n,i)=>n-v.min[i]),angle=p.rotation*Math.PI/180,w=Math.abs(Math.cos(angle))*size[0]+Math.abs(Math.sin(angle))*size[1],h=Math.abs(Math.sin(angle))*size[0]+Math.abs(Math.cos(angle))*size[1],min=[p.position[0]-w/2,p.position[1]-h/2],max=[p.position[0]+w/2,p.position[1]+h/2];return {key:p.id,targets:[p.id],min,max,physicalMin:min,physicalMax:max,plate:0,supported:true};});
 return {name:'指定位置の参考表示',input,plan:{referenceOnly:true,placements,reserved,plates:[{index:0,offset:[0,0]}]}};
}
export function distinctCandidateCards(rows,limit=6){
 const byId=new Map();for(const [tag,c]of Object.entries(optimizationWinners(rows))){if(!c)continue;if(!byId.has(c.id))byId.set(c.id,{candidate:c,tags:[]});byId.get(c.id).tags.push(tag);}
 for(const c of [...rows].filter(v=>v.ok).sort((a,b)=>a.volume-b.volume))if(byId.size<limit&&!byId.has(c.id))byId.set(c.id,{candidate:c,tags:['alternative']});
 return [...byId.values()];
}
const vector=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
export function candidateFailure(error,candidate){
 const message=String(error?.rawMessage||error?.message||error).slice(0,1600),issues=error?.diagnostics?.issues||[],regions=issues.flatMap(v=>v.regions||[]).filter(b=>Array.isArray(b)&&b.length===2&&b.every(vector)&&b[0].every((v,i)=>v<=b[1][i])).slice(0,20);
 let code=issues[0]?.code||(/固定/.test(message)?'fixed':/印刷範囲|余白|収まり/.test(message)?'bed':/橋|連結/.test(message)?'bridge':/接続/.test(message)?'contact':'geometry');
 const targets=[...new Set(issues.flatMap(v=>v.targets||[]))].filter(id=>candidate?.input?.targets.includes(id));if(!targets.length&&code==='fixed')targets.push(...Object.keys(candidate?.input?.optimizationLocks||{}),...(candidate?.input?.locks||[]).flatMap(v=>v.targets));
 const location=regions.length?'exact':targets.length?'parts':candidate?.plan?.reserved?.length?'groups':'unknown';
 if(!regions.length&&candidate?.plan?.reserved)for(const r of candidate.plan.reserved.filter(r=>!targets.length||r.targets.some(t=>targets.includes(t))).slice(0,8))regions.push([[...r.min,0],[...r.max,Math.max(4,...candidate.plan.placements.filter(p=>r.targets.includes(p.id)).map(p=>p.position[2]*2))]]);
 const hint=issues[0]?.hint||({fixed:'固定する部品・左右・順番の組み合わせを見直してください。',bed:'余白や部品間隔を小さくするか、対象部品を減らしてください。',bridge:'橋の通り道を確保するか、共有壁の組分けを変えてください。',contact:'補強側・本体から壁までの間隔・接続禁止面を確認してください。'}[code]||'補強側・部品間隔・壁の組分けを確認してください。');
 return {code,message,targets:[...new Set(targets)],regions,location,hint};
}
