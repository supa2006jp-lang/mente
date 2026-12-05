import {makeSharedRib} from './reinforcement-rib-shared.js';
import {fuseSolids} from './solid-fuse.js';
import {checkRibRemovalOrder} from './reinforcement-rib-order.js';
import * as R from 'replicad';
import {makeReinforcementRib} from './reinforcement-rib.js';
import {reinforcementRibSettings} from './reinforcement-rib-settings.js';
const bounds=shape=>{const b=shape.boundingBox;try{return b.bounds;}finally{b.delete();}};
const summary=a=>({contacts:a.contacts,volume:a.materialVolume,errors:a.checks.errors,warnings:a.checks.warnings,maxGap:Math.max(...a.printStages.sides.map(s=>s.maxGap)),rootMinimum:Math.min(...a.rootCheck.roots.filter(r=>r.thickness!=null).map(r=>r.thickness)),issues:a.checks.issues});
export function suggestRibReduction(source,input,bodies,onProgress){
 const p=reinforcementRibSettings({...input,suggestReduction:false,previewRib:false,previewStumps:false}),initial=makeReinforcementRib(source,p,bodies),candidates=[];
 try{const a=initial.analysis,baseline=summary(a),contacts=a.contactDetails.filter(c=>!c.preferred&&!c.individual&&a.contactDetails.filter(d=>d.side===c.side).length>1),stride=Math.max(1,Math.ceil(contacts.length/6));
  for(const c of contacts.filter((_,i)=>i%stride===0).slice(0,6)){
   const sideLevels=Object.fromEntries(a.printStages.sides.map(s=>[s.side,s.levels.filter(z=>s.side!==c.side||Math.abs(z-c.localHeight)>.025)])),patch={supportMode:'independent',sideLevels};let r;
   onProgress?.({stage:'接続を1か所減らした形状を確認しています',current:candidates.length+1,total:Math.min(6,contacts.length)});
   try{r=makeReinforcementRib(source,{...p,...patch},bodies);if(r.analysis.contacts!==baseline.contacts-1)throw Error('指定した1か所以外の接続も変わるため、この候補は使用できません。');candidates.push({ok:true,title:`支持側 ${c.side+1}・高さ ${c.localHeight.toFixed(2)} mm を除く`,removed:c,patch,...summary(r.analysis)});}catch(e){if(e instanceof WebAssembly.RuntimeError)throw e;candidates.push({ok:false,error:e.message,patch});}finally{r?.shape.delete();}
  }return {baseline,candidates,note:'指定接続・個別設定のある接続・各側の最後の1か所は残します。候補ごとに形状・薄さ・間隔・干渉を再確認します。強度は未評価です。'};
 }finally{initial.shape.delete();}
}
export function makeLocalRibCoupon(source,input,bodies,onProgress){
 if(!source)throw Error('試験片の元になる部品がありません。');const p=reinforcementRibSettings(input),shared=p.supportLayout==='shared'?makeSharedRib(bodies,{...p,previewRib:false,previewStumps:false},onProgress):null,r=shared?{shape:shared.parts[0].shape,analysis:shared.analysis.parts.find(x=>x.target===p.target).analysis}:makeReinforcementRib(source,{...p,previewRib:false,previewStumps:false},bodies,onProgress),owned=[];let shape;
 try{const c=r.analysis.contactDetails[input.contactIndex];if(!c)throw Error('切り出す接続を選択してください。');const half=6,rootDepth=8,z0=Math.max(0,c.localHeight-half),z1=c.localHeight+c.dimensions.height+half;
  const crop=R.makeBox([c.surface-rootDepth,c.tangent-half,z0],[c.surface+c.span+p.wallThickness+p.footWidth+2,c.tangent+half,z1]).rotate(c.angle,[0,0,0],[0,0,1]).translate(c.anchor);owned.push(crop);
  shape=r.shape.intersect(crop);const solids=shape.solids;try{if(solids.length!==1)throw Error('この切り出し範囲は複数の立体になります。別の接続を選んでください。');}finally{solids.forEach(s=>s.delete());}
  const originalBounds=bounds(shape),offset=[-(originalBounds[0][0]+originalBounds[1][0])/2,-(originalBounds[0][1]+originalBounds[1][1])/2,-originalBounds[0][2]];
  if(p.bedOrigin==='corner'){offset[0]=5-originalBounds[0][0];offset[1]=5-originalBounds[0][1];}
  const size=originalBounds[1].map((x,i)=>x-originalBounds[0][i]);if(size.some((x,i)=>x+(i<2?10:0)>p.bed[i]))throw Error('切り出した試験片が造形範囲に収まりません。');shape=shape.translate(offset);
  const part={id:input.id+'-local',number:1,shape,settings:p,analysis:{mode:'local',contact:c,originalBounds,offset,sourceTarget:input.target,modelKey:r.analysis.reviewKey,sourceKey:r.analysis.sourceKey,note:'本番の接続形状を、幅12 mm・上下各6 mm・本体側8 mmを目安に切り出しています。造形方向を保って台に移動しています。切り出し境界で強度は変わるため、取り外し具合の試験用です。'}};shape=null;return [part];
 }finally{shape?.delete();owned.forEach(s=>s.delete());r.shape.delete();}
}
// Cut real BREP groups at necks and section boundaries before showing illustrative motion.
export function ribRemovalAnimation(source,input,bodies,onProgress){
 if(input.supportLayout==='shared'){
  const shared=makeSharedRib(bodies,{...input,cacheAid:true,previewRib:false},onProgress),owned=[],keep=s=>(owned.push(s),s);
  try{const aid=keep(R.deserializeShape(shared.aidBrep).asShape3D()),sources=keep(fuseSolids(input.targets.map(id=>bodies.get(id)))),a=input.direction*Math.PI/180,contacts=shared.analysis.contactDetails,groups=makeRemovalMeshes([{shape:aid,allSides:true,side:0,direction:[Math.cos(a),Math.sin(a),0]}],contacts,[],keep),other=new Map([...bodies].filter(([id])=>!input.targets.includes(id))),orderCheck=checkRibRemovalOrder(sources,groups,other,null);return {sourceMesh:sources.mesh({tolerance:.08,angularTolerance:.2}),stumps:[],groups:groups.map(({brep,...g})=>g),contacts,sections:[],orderCheck};}finally{shared.parts.forEach(p=>p.shape.delete());owned.reverse().forEach(s=>s.delete());}
 }
 const r=makeReinforcementRib(source,{...input,previewRemoval:true,previewStumps:true,previewRib:false},bodies,onProgress);
 try{const orderCheck=checkRibRemovalOrder(source,r.removalMeshes,bodies,input.target);return {orderCheck,sourceMesh:(()=>{const s=R.deserializeShape(source.serialize()).asShape3D();try{return s.mesh({tolerance:.08,angularTolerance:.2});}finally{s.delete();}})(),stumps:r.stumpPreviews,groups:r.removalMeshes.map(({brep,...g})=>g),contacts:r.analysis.contactDetails,sections:r.analysis.sections,note:'切断位置と取り外す向きの説明です。変形・破断・工具操作や移動中の干渉を再現する物理シミュレーションではありません。'};}finally{r.shape.delete();}
}
export function makeRemovalMeshes(groups,contacts,sections,keep){
 const meshes=[];
 for(const group of groups){let shape=keep(group.shape.clone());const relevant=contacts.filter(c=>group.allSides||c.side===group.side);
  for(const c of relevant){const d=c.dimensions,cut=keep(R.makeBox([c.surface-2,c.tangent-d.width/2-.02,c.localHeight-.02],[c.surface+d.cutOffset,c.tangent+d.width/2+.02,c.localHeight+d.height+.02]).rotate(c.angle,[0,0,0],[0,0,1]).translate(c.anchor));shape=keep(shape.cut(cut));}
  const b=bounds(shape),planes=[...new Set(sections.filter(s=>group.allSides||s.direction.every((v,i)=>Math.abs(v-group.direction[i])<1e-5)).filter(s=>s.cutAt!=null).map(s=>s.cutAt))].sort((a,b)=>a-b),ranges=[b[0][2]-.1,...planes,b[1][2]+.1];
  for(let i=0;i<ranges.length-1;i++){const crop=keep(R.makeBox([b[0][0]-1,b[0][1]-1,ranges[i]],[b[1][0]+1,b[1][1]+1,ranges[i+1]])),part=keep(shape.intersect(crop));if(Math.abs(R.measureVolume(part))<1e-6)continue;meshes.push({side:group.side,allSides:!!group.allSides,direction:group.direction,from:ranges[i],to:ranges[i+1],brep:part.serialize(),mesh:part.mesh({tolerance:.06,angularTolerance:.2}),contacts:relevant.map((c,index)=>({c,index:contacts.indexOf(c)})).filter(({c})=>c.point[2]>=ranges[i]&&c.point[2]<ranges[i+1]).map(x=>x.index)});}
 }return meshes.sort((a,b)=>b.to-a.to||a.side-b.side);
}
