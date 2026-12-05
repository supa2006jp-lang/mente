const same=(a,b)=>a.length===b.length&&a.every(id=>b.includes(id));
export function bridgeRouteSettings(p){
 const routes=p.bridgeRoutes??[];
 if(!Array.isArray(routes)||routes.length>32)throw Error('橋の経路指定は32本以内です。');
 p.bridgeRoutes=routes.map(r=>{if(!r||!Number.isInteger(r.plate)||r.plate<0||r.plate>=p.maxPlates||![r.fromTargets,r.toTargets].every(ids=>Array.isArray(ids)&&ids.length&&new Set(ids).size===ids.length&&ids.every(id=>p.targets.includes(id)))||r.fromTargets.some(id=>r.toTargets.includes(id))||!Array.isArray(r.path)||r.path.length<2||r.path.length>18||!r.path.every(v=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=2000)))throw Error('橋の経路・対象・プレートが不正です。');return {plate:r.plate,fromTargets:[...r.fromTargets],toTargets:[...r.toTargets],path:r.path.map(v=>[...v])};});
 const keys=new Set();for(const r of p.bridgeRoutes){const k=r.plate+':'+[r.fromTargets.slice().sort().join('|'),r.toTargets.slice().sort().join('|')].sort().join('~');if(keys.has(k))throw Error('同じ壁間の橋を重複して指定できません。');keys.add(k);}return p;
}
export function assertBridgeGroups(input,plan){for(const r of input.bridgeRoutes||[])for(const ids of [r.fromTargets,r.toTargets])if(!plan.groups.some(g=>(g.plate??0)===r.plate&&same(g.targets,ids)))throw Error('橋の経由点と壁の組分けが一致しません。経路指定を解除するか、元の組分けに戻してください。');}
export function routeRecordIndices(route,records){return [route.fromTargets,route.toTargets].map(ids=>records.findIndex(r=>r.targets&&same(r.targets,ids)));}
