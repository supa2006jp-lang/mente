import {rebuild} from './geometry.js';
import {cadPosition} from './cad-coordinates.js';
import {currentBodyMeshRecords} from './mesh-quality.js';
import {readCompletionRequirements} from './workflow-state.js';
export function completionRequirementsText(value){const r=readCompletionRequirements(value),lines=[];if(r.bodyCount!==null)lines.push('部品数は'+r.bodyCount+'個');for(let i=0;i<3;i++){if(r.minSize[i]!==null)lines.push('全体の'+['X幅','Y奥行','Z高さ'][i]+'は'+r.minSize[i]+' mm以上');if(r.maxSize[i]!==null)lines.push('全体の'+['X幅','Y奥行','Z高さ'][i]+'は'+r.maxSize[i]+' mm以下');}if(r.preserveExisting)lines.push('既存のソリッドの形状と位置を変更しない');if(r.print.minWall!==null)lines.push('最小肉厚は'+r.print.minWall+' mm以上（メッシュのサンプル検査）');if(r.print.clearance!==null)lines.push('全ソリッド間の隙間は'+r.print.clearance+' mm以上');if(r.print.plateSize)lines.push('現在の向きと配置で'+r.print.plateSize.join('×')+' mmのプレートに収める');return lines.join('。');}
export function checkCompletionCriteria(before,after,value){
 const rules=readCompletionRequirements(value),rows=[],generated=rebuild(after),lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 let missing=[],existingCount=0;
 try{for(const mesh of generated.values()){const p=cadPosition(mesh.geometry);for(let i=0;i<p.count;i++)for(let k=0;k<3;k++){const v=p.array[i*p.itemSize+k];if(!Number.isFinite(v))throw Error('寸法を検査できない頂点があります。');lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v);}}
  if(rules.preserveExisting){const original=rebuild(before),a=currentBodyMeshRecords(before),b=currentBodyMeshRecords(after);existingCount=original.size;const same=(a,b)=>a?.length===b?.length&&(!a||a.every((v,i)=>v===b[i]));try{for(const [id,mesh]of original){const next=generated.get(id);if(!next||!same(cadPosition(mesh.geometry).array,cadPosition(next.geometry).array)||!same(mesh.geometry.index?.array,next.geometry.index?.array)||a.get(id)?.output?.brep!==b.get(id)?.output?.brep)missing.push(id);}}finally{for(const mesh of original.values()){mesh.geometry.dispose();mesh.material?.dispose();}}}
 }finally{for(const mesh of generated.values()){mesh.geometry.dispose();mesh.material?.dispose();}}
 const size=generated.size?hi.map((v,i)=>v-lo[i]):[0,0,0];if(rules.bodyCount!==null)rows.push({key:'bodyCount',label:'部品数',expected:rules.bodyCount+' 個',actual:generated.size+' 個',ok:generated.size===rules.bodyCount});
 for(let i=0;i<3;i++)for(const kind of ['min','max']){const limit=rules[kind+'Size'][i];if(limit===null)continue;rows.push({key:kind+i,label:['X方向の幅','Y方向の奥行','Z方向の高さ'][i],expected:limit+' mm'+(kind==='min'?'以上':'以下'),actual:size[i].toFixed(3)+' mm',ok:kind==='min'?size[i]+1e-5>=limit:size[i]-1e-5<=limit});}
 if(rules.preserveExisting)rows.push({key:'preserveExisting',label:'既存部品の維持',expected:existingCount+' 部品を変更しない',actual:missing.length?missing.length+' 部品に変更・削除あり':'変更なし',ok:!missing.length,bodyIds:missing});
 return {ok:rows.every(r=>r.ok),rows,bodyCount:generated.size,size};
}
export function completionReportText(report){return report.rows.map(r=>(r.ok?'✓ ':r.status==='unknown'?'? 未確認 ':'✕ ')+r.label+'：'+r.actual+'（条件：'+r.expected+'）').join('\n');}
