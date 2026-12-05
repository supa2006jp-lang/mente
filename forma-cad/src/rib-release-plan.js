const copy=v=>structuredClone(v),vector=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite),key=ids=>JSON.stringify([...ids].sort());
export function captureReleaseLayout(analysis){
 if(!analysis?.plates?.length)throw Error('元の配置を取得できません。配置を再計算してください。');
 return {version:1,plates:analysis.plates.map(plate=>({index:plate.index,offset:[...plate.offset],placements:plate.placements.map(p=>copy(p)),groups:plate.groups.map(g=>({key:g.key,targets:[...g.targets],direction:g.direction,facing:g.facing,spacing:g.spacing,bounds:copy(g.bounds),bothSides:!!g.bothSides,singleWall:!!g.singleWall||g.targets.length>1,sharedWallStyle:g.sharedWallStyle,wallSides:Object.fromEntries(g.targets.map(id=>[id,plate.placements.find(p=>p.id===id)?.wallSide||0]))})),reserved:copy(plate.reserved||[]),occupiedArea:plate.occupiedArea||0,weightedDistance:plate.weightedDistance||0}))};
}
export function releasedLayoutPlan(items,p){
 const saved=p.releaseLayout;if(!saved)return null;
 if(saved.version!==1||!Array.isArray(saved.plates)||!saved.plates.length||saved.plates.length>60)throw Error('部分解除の配置データが不正です。');
 const supported=new Set(p.supportTargets||[]),seen=new Set();
 const plates=saved.plates.map((source,index)=>{
  if(source.index!==index||!vector(source.offset)||!Array.isArray(source.placements)||source.placements.length>60||!Array.isArray(source.groups)||source.groups.length>24||!Array.isArray(source.reserved))throw Error('部分解除のプレートが不正です。');
  const placements=source.placements.map(v=>{if(!p.targets.includes(v.id)||seen.has(v.id)||!vector(v.pivot)||!vector(v.position)||![0,90,180,270].includes(v.rotation))throw Error('部分解除の部品位置が不正です。');seen.add(v.id);const item=items.find(i=>i.id===v.id);return {...copy(v),pivot:item.min.map((n,i)=>(n+item.max[i])/2),supported:supported.has(v.id)};});
  const grouped=new Set(),groups=[];
  for(const original of source.groups){if(!Array.isArray(original.targets)||original.targets.some(id=>!placements.some(v=>v.id===id)||grouped.has(id))||![0,90,180,270].includes(original.direction)||!Array.isArray(original.bounds)||original.bounds.length!==2||!original.bounds.every(vector))throw Error('部分解除の共有壁が不正です。');original.targets.forEach(id=>grouped.add(id));const targets=original.targets.filter(id=>supported.has(id));if(!targets.length)continue;
   const g={...copy(original),targets,key:key(targets)},sides=new Set(targets.map(id=>g.wallSides?.[id]||0));
   if(g.bothSides&&sides.size===1){const side=[...sides][0];g.direction=(g.direction+side*180)%360;g.facing=(g.facing+side*180)%360;g.bothSides=false;}
   g.singleWall=!!original.singleWall;groups.push(g);
  }
  for(const id of placements.filter(v=>v.supported).map(v=>v.id))if(!grouped.has(id))throw Error('補強対象の元の共有壁がありません。配置を編集して再計算してください。');
  const reserved=groups.map(g=>{const old=source.reserved.find(r=>r.targets.some(id=>g.targets.includes(id)));if(!old||!Array.isArray(old.center)||old.center.length!==2||old.center.some(n=>!Number.isFinite(n)))throw Error('部分解除の配置範囲が不正です。');return {...copy(old),key:g.key,targets:g.targets,rotation:g.direction,facing:g.facing,bothSides:g.bothSides};});
  return {index,offset:[...source.offset],placements,groups,reserved,occupiedArea:source.occupiedArea||0,weightedDistance:source.weightedDistance||0,score:[0,0,0]};
 });
 if(seen.size!==p.targets.length)throw Error('部分解除の部品が一致しません。');
 const tag=k=>plates.flatMap(plate=>plate[k].map(v=>({...v,plate:plate.index}))),groups=tag('groups');return {plates,plateCount:plates.length,placements:tag('placements'),groups,reserved:tag('reserved'),occupiedArea:plates.reduce((n,a)=>n+a.occupiedArea,0),weightedDistance:0,score:[plates.length,groups.length,0],bed:p.bed,margin:p.margin,spacing:p.spacing,brimWidth:p.brimWidth,sourceCount:items.length,supportedCount:supported.size,method:'preserve-placement-partial-release'};
}
