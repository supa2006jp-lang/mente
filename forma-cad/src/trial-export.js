import {canExportA1Mini} from './bambu-preview.js';
import {savedCode,codedName} from './production-records.js';
import {printPlacementMatrix} from './print-layout.js';
import {button,select,field,row,el,stack} from './design-controls.js';
import {placedParts,cleanName,printPlans,transformPart,partBounds} from './trial-core.js';

function undoPlacement(parts,original,id){
 for(const feature of [...original].reverse()){
  if(feature.spec?.type==='printLayoutPlan')continue;
  if(feature.spec?.type!=='printLayout')break;
  if(feature.spec.copy||!feature.spec.targets.includes(id))continue;
  const p=feature.analysis?.placements?.find(record=>record.id===id);
  if(!p)throw Error('元の配置が記録されていません。元の版で3MFを出力するか、個別STLを使ってください。');
  const matrix=printPlacementMatrix(p).invert();parts=parts.map(p=>transformPart(p,matrix));
 }
 return parts;
}
export function plateAudit(plate,parts){
 const ids=new Set(parts.map(p=>p.group?.id??p.id));
 const bed=plate.bed;
 if(!bed||ids.size!==plate.placements.length||plate.placements.some(p=>!ids.has(p.id)))throw Error('配置と出力対象が一致しません。配置を確認してください。');
 const lows=new Map();
 for(const part of parts){
  const {min,max}=partBounds(part);
  if(min.some(v=>v<-.02)||max.some((v,k)=>v>bed[k]+.02))throw Error(part.name+' がプレートからはみ出しています。印刷配置で向きを調整してください。');
  const key=part.group?.id??part.id;lows.set(key,Math.min(lows.get(key)??Infinity,min[2]));
 }
 if([...lows.values()].some(v=>Math.abs(v)>.05))throw Error('プレートに接していない部品があります。印刷配置で調整してください。');
}
export async function makeTrialOutput(scope,session,data,format,signal){
 const {api,status}=scope,profile=api.profile(),original=api.features(),parts=data.parts;
 const current=()=>session.current()&&!signal.aborted&&data.valid()&&JSON.stringify(profile)===JSON.stringify(api.profile());
 const check=()=>{if(!current())throw Error('出力を中止しました。条件を確認してください。');};
 if(!parts?.length)throw Error('出力する部品を選択してください。');
 const {packageZip}=await import('./design-package.js');
 const bambuA1Mini=format==='bambu'||format==='bambuZip';
 const stl=format!=='3mf'&&format!=='bambu',color=format!=='stl';
 if(bambuA1Mini&&!canExportA1Mini(profile))throw Error('A1 miniの印刷条件を確認するか、色付き3MFを選んでください。');
 const base=cleanName(api.name())+'-'+cleanName(data.title),entries=[],materials=[],files=[],plates=[];
 const plan=color?data.layout||printPlans(parts,profile.bed,data.sample?null:session.plan):null;
 for(const [i,p] of parts.entries()){
  check();status('出力形状を検査中　'+(i+1)+' / '+parts.length+'　'+p.name);
  const code=savedCode(p.source||p.id);
  const label=code?cleanName(codedName(p.source||p.id,p.name))+'-'+String(i+1).padStart(2,'0'):String(i+1).padStart(2,'0')+'-'+cleanName(p.name);
  if(stl){
   const bytes=await (data.sample?api.sampleStl(p,current,session.client):api.checkedStl(original,[p.id],current,session.client));
   check();entries.push([label+'.stl',bytes]);
  }
  if(color){
   if(data.sample){
    const {prepareColor3mfParts}=await import('./color-3mf-parts.js');
    const sample={id:p.id,name:codedName(p.source||p.id,p.name),vertices:p.vertices,triangles:p.triangles,color:p.color};
    materials.push(...await prepareColor3mfParts([sample],{isCurrent:current}));
   }else{
    // Repair each part separately so a touching neighbour cannot become an
    // unrequested replacement. Retain independently painted volumes.
    let models=await api.colorParts(original,[p.id],current);
    if(session.moved)models=undoPlacement(models,original,p.id);
    materials.push(...models);
   }
   check();
  }
  files.push({id:p.id,partNumber:code||undefined,source:p.source||p.id,name:p.name,...(p.code?{candidate:p.code,mm:p.value,marked:p.marked}:{}),stl:stl?label+'.stl':undefined});
 }
 if(color){
  const {packColor3mfAsync}=await import('./color-3mf.js');
  for(const [i,plate] of plan.plates.entries()){
   check();status('プレート '+(i+1)+' / '+plan.plates.length+' を作成中…');
   const arranged=placedParts(plate,materials,{positive:true});
   plateAudit(plate,arranged);
   const {data:blob,colorCount}=await packColor3mfAsync(arranged,{asBlob:true,bambuA1Mini,printProfile:profile,isCurrent:current,background:true});
   check();
   const name=base+(bambuA1Mini?'-A1mini':'')+'-P'+String(i+1).padStart(2,'0')+'.3mf';
   plates.push({file:name,colorCount,bed:plate.bed,parts:plate.placements.map(p=>p.id)});
   entries.push([name,blob]);
  }
 }
 const details={format:'forma-trial',version:1,units:'mm',title:data.title,profile,parts:files,plates,...data.meta};
 if(entries.length===1&&!(stl&&color)){
  const [name,content]=entries[0];check();
  api.download(content,color?name:base+'-'+name,color?'model/3mf':'model/stl');
 }else{
  entries.push([base+'-manifest.json',JSON.stringify(details,null,2)]);
  const zip=await packageZip(entries,check);check();api.download(zip,base+(bambuA1Mini?'-A1mini':'')+'.zip','application/zip');
 }
 status(parts.length+' 点'+(color?'・'+plates.length+' プレート':'')+' の出力が完了しました。');
 return details;
}

export function outputControls(scope,session,getData,title,{preferA1Mini=false}={}){
 const choices=[['both','個別STL ＋ 色付き3MF（ZIP）'],['stl','個別STL'],['3mf','色付き3MF']];
 const profile=preferA1Mini&&scope.api.profile();
 if(canExportA1Mini(profile))choices.unshift(['bambuZip','A1 mini用3MF ＋ 個別STL（ZIP）'],['bambu','A1 mini用3MF']);
 const format=select(choices,choices[0][0]),hint=el('small');
 format.onchange=()=>{
  const type=format.value;
  hint.textContent='複数ファイルはZIPで保存します。'+(type==='stl'?'':type==='bambu'||type==='bambuZip'
   ?'Bambu Studio用に '+profile.material+'・ノズル '+profile.nozzleDiameter+' mm・積層 '+profile.layerHeight+' mm の設定を含めます。'
   :'色付き3MFはモデル用です。印刷条件はスライサーで確認してください。');
 };
 format.onchange();
 const box=stack();let active;
 const cancel=()=>{if(active){active.abort();session.cancel();}};
 const stop=button('出力を中止',cancel);stop.hidden=true;
 const save=button(title,()=>scope.run(save,async()=>{
  const data=getData();if(!data)throw Error('出力する部品を確認してください。');
  active=new AbortController();stop.hidden=false;format.disabled=true;
  try{await makeTrialOutput(scope,session,data,format.value,active.signal);}
  finally{active=null;stop.hidden=true;format.disabled=false;}
 }),'primary');
 save.dataset.trialExport='';
 box.append(row(field('形式',format),save,stop),hint);
 scope.onLeave(cancel);
 return {box,save,cancel};
}
