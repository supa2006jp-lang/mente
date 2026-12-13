import {reinforcementRibSettings} from './reinforcement-rib-settings.js';
import {ribPrintStages} from './reinforcement-rib-stages.js';
const metadata=new Set(['observations','rootMinThickness','minBedArea','stageGapLimit','gcodeReview','followSource','referenceFollow']);
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().filter(k=>v[k]!==undefined).map(k=>[k,canonical(v[k])])):v;
export function ribGeometryKey(input){const clean=p=>Object.fromEntries(Object.entries(p).filter(([k])=>!metadata.has(k)).map(([k,v])=>[k,k==='overrides'?Object.fromEntries(Object.entries(v||{}).map(([id,p])=>[id,clean(p)])):v]));return JSON.stringify(canonical(clean(input)));}
export function refreshRibAnalysis(analysis,input){
 const a=structuredClone(analysis);
 if(a.parts){a.parts=a.parts.map(part=>({...part,analysis:refreshRibAnalysis(part.analysis,{...input,...input.overrides?.[part.target]})}));const issues=[...(a.checks.issues||[]).filter(i=>i.code==='shared-one-side'),...a.parts.flatMap(part=>part.analysis.checks.issues.map(i=>({...i,code:part.target+':'+i.code,target:part.target})))];a.checks={...a.checks,issues,errors:issues.filter(i=>i.severity==='error').length,warnings:issues.filter(i=>i.severity==='warning').length};}
 else{
  const p=reinforcementRibSettings({...input,sides:analysis.sides||input.sides}),issues=a.checks.issues.filter(i=>!/^source-thin-root$|^source-root-unknown$|^bed-contact-|^print-stage-gap$|^print-side-gap-/.test(i.code));
  a.observations=structuredClone(p.observations);
  a.rootCheck.roots=a.rootCheck.roots.map(r=>({...r,threshold:p.rootMinThickness,status:r.thickness==null?'unknown':r.thickness<p.rootMinThickness?'thin':'checked'}));
  a.rootCheck.issues=a.rootCheck.roots.filter(r=>r.status!=='checked').map(r=>({code:r.status==='thin'?'source-thin-root':'source-root-unknown',severity:'warning',contact:r.index,bounds:r.bounds,message:r.status==='thin'?`接続 ${r.index+1} の本体側の薄さは約 ${r.thickness.toFixed(2)} mm（目安 ${p.rootMinThickness} mm）。別の高さを比較してください。`:`接続 ${r.index+1} の本体側の薄さは未確認です。形状を拡大して確認してください。`}));
  for(const [name,f]of Object.entries(a.footprint)){f.threshold=p.minBedArea;f.issues=f.area<p.minBedArea?[{code:'bed-contact-'+name,severity:'warning',message:(name==='source'?'本体':'リブの足')+'の接地面積は '+f.area.toFixed(1)+' mm²（目安 '+p.minBedArea+' mm²）。足幅などの候補を比較してください。',...(f.patches.length?{bounds:f.patches[0].bounds}:{})}]:[];issues.push(...f.issues);}
  a.printStages=ribPrintStages(a.sourceBounds,a.contactDetails,p,a.printStages.wallTop,a.firstLayer);issues.push(...a.rootCheck.issues,...a.printStages.issues);a.checks={...a.checks,issues,errors:issues.filter(i=>i.severity==='error').length,warnings:issues.filter(i=>i.severity==='warning').length};
 }
 a.previewPerformance={reused:a.parts?.length||1,computed:0,milliseconds:0,metadataOnly:true};return a;
}
