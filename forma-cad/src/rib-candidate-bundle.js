import {strToU8} from 'three/addons/libs/fflate.module.js';
import {prepareRibLayoutExport,groupRibExportParts} from './rib-layout-export.js';
import {candidateExportIdentity} from './rib-candidate-gcode.js';
import {packCandidatePlate,streamingArchive} from './rib-stream-archive.js';
export function bundleEstimate(candidates){let bytes=0;for(const c of candidates)for(const out of c.result?.outputs||[])for(const p of out.materialParts?.length?out.materialParts:[out])bytes+=(p.vertices?.length||0)*22+(p.triangles?.length||0)*34;return bytes;}
export async function packCandidateBundle(candidates,{sourceKey,profile={},getName=id=>id,run,image,isCurrent=()=>true,progress=()=>{},signal,sink,collect='bytes',name='Forma-rib-candidates.zip',pack=packCandidatePlate}={}){
 if(!candidates.length||candidates.length>6)throw Error('保存する候補は1～6案で選んでください。');
 const manifest={version:1,createdAt:new Date().toISOString(),candidates:[]},identities=[],archive=streamingArchive({sink,signal,isCurrent,collect});
 const check=()=>{if(signal?.aborted||!isCurrent())throw Error('条件の変更または操作により保存を中止しました。');};
 try{for(const [index,c]of candidates.entries()){
  check();if(!c.ok||!c.result||c.needsRecheck)throw Error('実形状を再検査してから保存してください。');
  const identity=await candidateExportIdentity(sourceKey,c),tag='forma-candidate-'+identity.token,printProfile={...profile,...c.printProfile,material:c.input.rib.material,nozzleDiameter:c.input.rib.nozzleDiameter,layerHeight:c.input.rib.layerHeight,bed:c.input.bed},indices=[...new Set(c.result.outputs.map(o=>o.ribPlate?.index))].sort((a,b)=>a-b),row={id:c.id,candidateId:identity.token,geometryKey:identity.key,name:c.name,plateCount:indices.length,materialVolumeMm3:c.volume,printProfile,input:c.input,files:[],gcode:c.gcode||null};
  if(indices.some(i=>!Number.isInteger(i)))throw Error('プレート情報を確認して再計算してください。');
  for(const [pi,plateIndex]of indices.entries()){check();progress((index+1)+' / '+candidates.length+'案・プレート '+(pi+1)+' / '+indices.length+'：出力メッシュを検査しています…');const parts=await prepareRibLayoutExport(c.result,{getName:id=>tag+' '+getName(id),run,isCurrent:()=>!signal?.aborted&&isCurrent(),plateIndex}),plates=groupRibExportParts(parts);check();for(const {plate,parts}of plates){const filename=tag+'-plate-'+(plate.index+1)+'.3mf';progress((index+1)+' / '+candidates.length+'案・プレート '+(pi+1)+'：3MFを作成しています…');const data=await pack(parts,{printProfile:{...printProfile,bed:plate.bed},candidateMetadata:{id:identity.token,geometryKey:identity.key,name:c.name,plate:plate.index+1}},{signal,isCurrent});check();progress((index+1)+' / '+candidates.length+'案：ZIPへ順次保存（'+(archive.bytes/1048576).toFixed(1)+' MB）');await archive.add(filename,data);row.files.push(filename);}}
  if(image){check();const data=await image(c),match=/^data:image\/png;base64,(.+)$/.exec(data);if(!match)throw Error('候補画像を保存できません。');const bytes=Uint8Array.from(atob(match[1]),v=>v.charCodeAt(0));row.image=tag+'.png';await archive.add(row.image,bytes);}
  manifest.candidates.push(row);identities.push({candidate:c,identity});
 }
 const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"',columns=['候補ID','名前','プレート数','リブ体積(cm3)','材料','ノズル(mm)','層厚(mm)','3MF'];
 await archive.add('comparison.csv',strToU8('\ufeff'+[columns,...manifest.candidates.map(r=>[r.candidateId,r.name,r.plateCount,(r.materialVolumeMm3/1000).toFixed(3),r.printProfile.material,r.printProfile.nozzleDiameter,r.printProfile.layerHeight,r.files.join(' / ')])].map(r=>r.map(quote).join(',')).join('\r\n')));
 await archive.add('manifest.json',strToU8(JSON.stringify(manifest,null,2)));
 await archive.add('README.txt',strToU8('各候補は別の印刷案です。全候補を印刷する必要はありません。\n同じ印刷条件でスライスし、G-code名に forma-candidate-候補ID を残すと取り違えを確認できます。\n3MF内にも候補IDを保存しています。数値はCAD体積またはスライサー予測で、実測値ではありません。'));
 check();const output=await archive.finish();for(const {candidate,identity}of identities)candidate.exportIdentity=identity;return {name,type:'application/zip',...output,manifest};
 }catch(e){await archive.abort().catch(()=>{});throw e;}
}
export async function exportCandidateBundles(candidates,{split=false,openSink,onFile=()=>{},...options}={}){
 const groups=split?candidates.map(c=>[c]):[candidates],files=[];
 for(const [i,rows]of groups.entries()){if(options.signal?.aborted||options.isCurrent?.()===false)throw Error('保存を中止しました。完了済みのファイルは利用できます。');const name=split?'Forma-rib-candidate-'+(i+1)+'.zip':'Forma-rib-candidates.zip',sink=await openSink?.(name),file=await packCandidateBundle(rows,{...options,sink,collect:'blob',name});files.push({name:file.name,bytes:file.bytes});await onFile(file,i);}
 return files;
}
