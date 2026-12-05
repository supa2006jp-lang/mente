import {makeReinforcementRib} from './reinforcement-rib.js';
import {reinforcementRibSettings} from './reinforcement-rib-settings.js';
function summary(a){return {errors:a.checks.errors,warnings:a.checks.warnings,volume:a.materialVolume,contacts:a.contacts,bedArea:a.footprint?.rib.area,rootMinimum:Math.min(...(a.rootCheck?.roots||[]).filter(r=>r.thickness!=null).map(r=>r.thickness)),issues:a.checks.issues};}
export function suggestRibRepairs(source,input,bodies,onProgress){
 const p=reinforcementRibSettings({...input,suggestRepairs:false,previewRib:false,previewStumps:false}),candidates=[];let baseline,initial;
 try{initial=makeReinforcementRib(source,p,bodies);baseline={ok:true,...summary(initial.analysis)};}catch(e){baseline={ok:false,error:e.message};}
 const a=initial?.analysis,patches=[],codes=(a?.checks.issues||[]).map(i=>i.code),record=p.observations.find(r=>r.id===input.repairObservation);
 function add(title,patch,reason){patches.push({title,patch,reason});}
 const independent={supportMode:'independent',sideLevels:Object.fromEntries((a?.printStages.sides||[]).map(s=>[s.side,s.levels.slice()]))};
 if(a?.rootCheck.roots.some(r=>r.status==='thin')){for(const delta of [-4,4]){const sideLevels=structuredClone(independent.sideLevels);for(const root of a.rootCheck.roots.filter(r=>r.status==='thin')){const values=sideLevels[root.side]||[],idx=values.findIndex(z=>Math.abs(z-root.localHeight)<.1);if(idx>=0)values[idx]=Number((values[idx]+delta).toFixed(3));values.sort((x,y)=>x-y);}add('薄い接続部から高さを'+(delta>0?'上へ':'下へ')+'4 mm移動',{supportMode:'independent',sideLevels},'現在の本体で薄さ・接続・干渉を再計算します。個別設定は旧位置に残るため確認してください。');}}
 if(record){const bb=source.boundingBox;let z;try{z=record.point[2]-bb.bounds[0][2];}finally{bb.delete();}const angle=p.direction*Math.PI/180,n=record.normal,dots=Array.from({length:p.sides},(_,i)=>n[0]*Math.cos(angle+i*Math.PI/2)+n[1]*Math.sin(angle+i*Math.PI/2)),side=dots.indexOf(Math.max(...dots));
  if(record.kind==='wobble'){const previous=independent.sideLevels[side]||[],target=Math.round(Math.max(4,z-3)*100)/100;independent.sideLevels[side]=[...previous.filter(v=>Math.abs(v-target)>=3.5),target].sort((a,b)=>a-b);add('記録した高さの下を支える',independent,'記録した側に接続段を追加・移動します。');}
  else if(record.kind==='fracture')add('横つなぎの層数を増やす',{sizing:'print',layers:Math.min(12,p.layers+1)},'記録した部品の横つなぎを1層厚くします。実物で再確認してください。');
  else add('工具の空間を広げる',{removal:'cut',toolClearance:Math.min(6,p.toolClearance+1),gap:Math.min(15,p.gap+1)},'工具寸法を保ったまま、切断するための空間を増やします。');
 }
 add('足を広げた接地面積を比較',{footWidth:Math.min(12,p.footWidth+2)},'造形台Z=0に触れる足の面積を計算して比較します。接着力の予測ではありません。');
 if(a?.printStages.sides.some(s=>s.maxGap>p.stageGapLimit)){const sideLevels={};for(const side of a.printStages.sides){const values=side.levels.slice();for(const gap of side.intervals)if(gap.gap>p.stageGapLimit){const count=Math.min(10,Math.ceil(gap.gap/p.stageGapLimit)-1);for(let i=1;i<=count;i++){const z=gap.from+gap.gap*i/(count+1);if(z>4&&z<a.printStages.height-2&&values.every(v=>Math.abs(v-z)>=3.5))values.push(Number(z.toFixed(2)));}}sideLevels[side.side]=values.sort((x,y)=>x-y);}add('接続のない側・高さに段を追加',{supportMode:'independent',sideLevels},'方向ごとの無接続区間に段を追加します。');}
 if(!baseline.ok)add('方向ごとに接続位置を探し直す',{supportMode:'independent',sideLevels:{},levels:[]},'各方向で別々に穴・段差・保護範囲を避けます。クリック指定と保護設定は保持します。');
 if(codes.some(c=>/tool-access|removal-blocked/.test(c)))add('切断用の空間を広げる',{removal:'cut',toolClearance:Math.min(6,p.toolClearance+1),gap:Math.min(15,p.gap+1)},'工具の寸法を変更せず、通り道を確保できるか計算します。');
 if(codes.some(c=>/joined-rib-feet|bed|bounds/.test(c)))add('足の張り出しを小さくする',{footWidth:Math.max(2,p.footWidth-1.5),rootExtra:0},'足同士や造形範囲との干渉を減らす候補です。接地面積も減るため確認してください。');
 if(codes.some(c=>c==='thin-neck'))add('接続を2線・3層以上にする',{sizing:'print',lines:Math.max(2,p.lines),layers:Math.max(3,p.layers)},'最小部の薄さに対する寸法候補です。');
 if(!baseline.ok||!patches.length)add('まっすぐな壁で配置する',{wallMode:'straight',wallStyle:'solid',segmented:false},'輪郭や窓・分割溝による配置制約を外した形を比較します。');
 if(!baseline.ok)add('部品との間隔を広げる',{gap:Math.min(15,p.gap+2)},'側面との干渉が解消できるか確認します。');
 const seen=new Set();try{for(const row of patches){if(candidates.length>=4)break;const key=JSON.stringify(row.patch);if(seen.has(key))continue;seen.add(key);if(Object.keys(row.patch).every(k=>JSON.stringify(row.patch[k])===JSON.stringify(p[k])))continue;onProgress?.({stage:'修正候補の接続と干渉を比較しています',current:candidates.length+1,total:Math.min(4,patches.length)});let result;try{result=makeReinforcementRib(source,{...p,...row.patch},bodies);candidates.push({...row,ok:true,...summary(result.analysis)});}catch(e){candidates.push({...row,ok:false,error:e.message});}finally{result?.shape.delete();}}return {baseline,candidates};}finally{initial?.shape.delete();}
}
