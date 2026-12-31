import {forwardDisplayMesh} from './display-routing.js';
import {calculationVersion} from './calculation-version.js';
import {startDrawingSession} from './drawing-projection-store.js';
import {verifyDisplay,sendDisplayPart} from './display-repair-pool.js';
import {liveCadOutputs} from './project-display-data.js';
import {repairDisplayEntries,streamDisplayEntries} from './project-display-repair.js';
import {prepareRepairTransfer,repairBuffers} from './display-repair-store.js';
import {transferStlMeshes} from './kernel-transfer.js';
import {restorePreview} from './preview-transfer.js';
import {restoreLayoutGroupCache} from './rib-layout-cache.js';
import {importStepBodies} from './step-import.js';
import {inspectStlImport,simplifyStlImport,convertStlImport} from './stl-import.js';
import {meshExtrusionProbe} from './extrusion-mesh-probe.js';
import {meshCombinePreview} from './combine-mesh-preview.js';
import {autoRepairStl} from './stl-auto-repair.js';
import {repairPrintModel} from './print-model-repair.js';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {setOC,getOC} from 'replicad';
import {needsDetailEngine,prepareDetailEngine} from './organic-high-detail.js';
import {runOperation,runOperationSteps} from './kernel.js';
import {PhaseTimings,withPhaseTimings,barrierTimingRequest} from './phase-timings.js';
import {cancelledCadJob} from './cad-steps.js';
import {sketchCoilInfo} from './coil-prism.js';
import {resolveCoilJoint} from './coil-joint.js';
import {warmCoilLid} from './coil-engines.js';
import {cancelFixation} from './coil-fixation-jobs.js';
import {finishCoilSteps,waitForCoilEngine} from './coil-motion-pool.js';
let ready=null,initialized=false,queue=Promise.resolve(),stlSession=null,activeSupport=null;
function initialize(){return ready||(ready=fetch(new URL('replicad_single.wasm',self.location.href)).then(response=>{if(!response.ok)throw Error('CADエンジンを取得できませんでした');return response.arrayBuffer();}).then(wasmBinary=>init({wasmBinary})).then(oc=>{setOC(oc);initialized=true;}).catch(e=>{ready=null;throw e;}));}
let coilInspection,coilPreview;
async function coilOperation(steps,phases,progress,signal){
 return finishCoilSteps(steps,progress,{signal,advance:(method,value)=>withPhaseTimings(phases,()=>steps[method](value))});
}
async function supportPreview(steps,job,phases){
 let lastTurn=performance.now();
 try{
  while(!job.superseded){
   const step=withPhaseTimings(phases,()=>steps.next());
   if(step.done)return step.value;
   if(performance.now()-lastTurn>=16){
    await new Promise(resolve=>setTimeout(resolve,0));
    lastTurn=performance.now();
   }
  }
  throw cancelledCadJob();
 }finally{steps.return();}
}
let activeDisplay;
self.onmessage=({data})=>{
 if(data.type==='primeCoilEngine'){
  initialize().catch(()=>{});
  warmCoilLid();
  return;
 }
 if(data.type==='primeDisplayEngine'){
  // Leave the request queue free for receipt-only opens. initialize()
  // shares the promise and clears it on failure for a real request to retry.
  initialize().catch(()=>{});
  return;
 }
 if(data.type==='displayPressure'){
  if(activeDisplay?.id===data.id)activeDisplay.pressure=data.pressure;
  return;
 }
 if(data.type==='displayView'){
  if(activeDisplay?.id===data.id)activeDisplay.view=data.view;
  return;
 }
 if(data.type==='supersedeCoilPreview'){
  if(coilPreview?.id===data.id){coilPreview.controller.abort();cancelFixation();}
  return;
 }
 if(data.type==='supersedeCoilInspection'){
  if(coilInspection?.id===data.id)coilInspection.controller.abort();
  return;
 }
 if(data.type==='supersedeSupportPreview'){
  if(activeSupport?.id===data.id)activeSupport.superseded=true;
  return;
 }
 queue=queue.then(async()=>{
 if(data.spec?.type==='preview'&&data.spec.operation?.type==='coilJoint')
  coilPreview={id:data.id,controller:new AbortController()};
 if(data.spec?.type==='coilInspection')coilInspection={id:data.id,controller:new AbortController()};
 const job=data.spec?.type==='printSupport'&&data.spec.preview===true?{id:data.id,superseded:false}:null;
 activeSupport=job;
 let timing;
 let lastStage,lastFace;
 const direct=data.spec?.streamReceipts&&data.spec.directDetails?.length?
  new Set(data.spec.directDetails):null;
 function progress(update){
  const part=update.displayPart;
  if(direct&&!update.cachedDisplay&&part?.mesh&&direct.has(part.featureIndex+':'+part.outputIndex)&&
    forwardDisplayMesh(part,(displayPart,ports)=>self.postMessage({id:data.id,progress:{displayPart}},ports)))return;
  if(update.layoutCheckpoint){self.postMessage({id:data.id,layoutCheckpoint:update.layoutCheckpoint});return;}
  const face=update.supportFace?.number;
  if(update.stage&&update.stage===lastStage&&face===lastFace&&Object.keys(update).every(k=>k==='stage'||k==='supportFace'))return;
  if(update.stage){lastStage=update.stage;lastFace=face;}
  self.postMessage({id:data.id,progress:update});
 }
 try{
  restorePreview(self,data);
  if(data.spec?.type==='repairPrintModel'){self.postMessage({id:data.id,result:await repairPrintModel(data.spec.parts,{onProgress:progress})});return;}
  if(data.spec?.type==='stlAutoRepair'){self.postMessage({id:data.id,result:await autoRepairStl(data.spec.result,{onProgress:progress,policy:data.spec.policy,format:data.spec.format})});return;}
  if(data.spec?.type==='meshExtrusionProbe'){progress({stage:'ソリッドとの重なりを調べています'});self.postMessage({id:data.id,result:meshExtrusionProbe(data.spec)});return;}
  if(data.spec?.type==='meshCombinePreview'){progress({stage:'切り取り・交差の簡易形状を作成しています'});self.postMessage({id:data.id,result:meshCombinePreview(data.spec)});return;}
  if(data.spec?.type==='sliceCosts'){
   const {readSliceCosts}=await import('./slice-cost.js');
   self.postMessage({id:data.id,result:readSliceCosts(data.spec.bytes,progress)});return;
  }
  if(data.spec?.type==='thickenStroke'){
   const {thickenStroke}=await import('./stroke-repair.js');
   const result=await thickenStroke(data.spec,progress);
   self.postMessage({id:data.id,result},[result.part.vertices.buffer,result.part.triangles.buffer,result.added.vertices.buffer,result.added.triangles.buffer]);return;
  }
  if(data.spec?.type==='wholeSlice'){
   const {wholeSlice}=await import('./whole-slice.js');
   const result=wholeSlice(data.spec,progress);
   const buffers=(result.parts||[]).flatMap(p=>[p.vertices.buffer,p.triangles.buffer]);
   for(const r of result.rows||[])buffers.push(r.paths.buffer,r.outline.buffer,r.red.buffer,r.owners.buffer);
   self.postMessage({id:data.id,result},buffers);return;
  }
  if(data.spec?.type==='stlImportInspect'){
   stlSession=null;
   stlSession=inspectStlImport(data.spec,progress);
   self.postMessage({id:data.id,result:stlSession.preview});return;
  }
  if(data.spec?.type==='stlImportSimplify'){
   if(stlSession?.id!==data.spec.session)throw Error('STLを読み直してください');
   self.postMessage({id:data.id,result:await simplifyStlImport(stlSession,data.spec,progress)});return;
  }
  const ensureReady=()=>{
   if(!initialized)progress({stage:'CADエンジンを準備しています'});
   return initialize();
  };
  if(data.spec?.type!=='repairProjectDisplay'){
   const startup=ensureReady();
   if(!initialized&&data.spec?.type==='preview'&&data.spec.operation?.type==='coilJoint'){
    try{
     const info=sketchCoilInfo(data.features,data.spec.operation);
     if(info)progress({stage:'外形と巻き方を表示しています',coilDraft:resolveCoilJoint(info,data.spec.operation),starting:true});
    }catch{/* The native feature resolver supplies user-facing errors. */}
   }
   if(coilPreview&&!initialized)await waitForCoilEngine(startup,coilPreview.controller.signal);
   else await startup;
  }
  if(data.type==='displayShard'||data.spec?.type==='repairProjectDisplay'){
   const job=activeDisplay={id:data.id,view:data.spec?.view,pressure:data.spec?.displayPressure};
   try{
    const engineWarm=initialized;
    const result=data.type==='displayShard'
     ?await prepareRepairTransfer(data.stream?
      await streamDisplayEntries(data.displayEntries,null,{measure:true,packed:true},entry=>sendDisplayPart(progress,entry)):
      repairDisplayEntries(data.displayEntries,null,{measure:true,packed:true}))
     :await verifyDisplay(data.displayEntries??liveCadOutputs(data.features),data.spec,progress,{ensureReady,getView:()=>job.view,getLoad:()=>job.pressure,engineSize:()=>initialized?getOC().wasmMemory?.buffer?.byteLength||0:0});
    if(!result.needDisplayGeometry){
     result.engineWarm=engineWarm;
     result.engineBytes=initialized?getOC().wasmMemory?.buffer?.byteLength||getOC().HEAPU8?.byteLength||0:0;
    }
    self.postMessage({id:data.id,result},repairBuffers(result.packed));
   }finally{activeDisplay=null;}
   return;
  }
  if(data.layoutCache)restoreLayoutGroupCache(data.layoutCache);
  if(data.spec?.type==='stlImport'){self.postMessage({id:data.id,result:convertStlImport(stlSession,data.spec,progress)});return;}
  progress({stage:'モデルの形状を準備しています',...(coilPreview?{coilReady:true}:{})});
  if(data.spec?.type==='orthographic'){
   let session;
   const steps=runOperationSteps(data.features,data.spec,progress,{
    openDrawingSession:async shapes=>session=await startDrawingSession(data.features,data.spec,calculationVersion,undefined,shapes)
   });
   try{
    let step=steps.next();
    while(!step.done)step=steps.next(await step.value);
    await session?.finish();
    self.postMessage({id:data.id,result:step.value});return;
   }finally{steps.return();}
  }
  if(data.spec?.type==='replay'||data.spec?.type==='extrusionBatch')data.spec={...data.spec,measureSteps:true};
  if(needsDetailEngine(data.spec)||data.spec?.type==='replay'&&data.features.some(f=>needsDetailEngine(f.spec)))await prepareDetailEngine();
  const compute=()=>data.type==='warmup'?{ready:true}:data.spec?.type==='stepImport'?null:runOperation(data.features,data.spec,progress);
  const reportTimings=barrierTimingRequest(data.features||[],data.spec);
  const phases=new PhaseTimings(undefined,stage=>progress({stage:stage+'中…'}));
  if(reportTimings)timing=phases;
  if(coilInspection){
   const operation=data.spec.operation;
   if(operation?.type!=='coilJoint')throw Error('コイル接合の検査対象が不正です');
   const steps=runOperationSteps(data.features,operation,progress,{coilInspect:true});
   const result=await coilOperation(steps,phases,progress,coilInspection.controller.signal);
   self.postMessage({id:data.id,result});return;
  }
  const result=job?await supportPreview(runOperationSteps(data.features,data.spec,progress),job,phases):
   (data.spec?.type==='coilJoint'||data.spec?.type==='coilTestPiece'||data.spec?.type==='preview'&&['coilTestPiece','coilJoint'].includes(data.spec.operation?.type)||
    data.spec?.type==='replay'&&data.features.slice(data.spec.start||0).some(f=>f.spec?.type==='coilJoint'))?await coilOperation(runOperationSteps(data.features,data.spec,progress),phases,progress,coilPreview?.controller.signal):
   data.spec?.type==='stepImport'?await importStepBodies(data.spec):withPhaseTimings(phases,compute);
  const transfer=data.spec?.type==='stlMeshes'&&data.spec.binaryStl===true?transferStlMeshes(result):[];
  self.postMessage({id:data.id,result,...(data.previewTransfer?{acceptedPreviewId:data.id}:{}),...(timing?{timings:timing.report()}:{})},transfer);
 }catch(e){
  const details={};for(const key of ['code','diagnostics','featureId','featureIndex','failedOperation','supportClearanceRegions','supportCoverage','supportAdjustmentHints','referenceRepair','layoutRepair'])if(e?.[key]!==undefined)details[key]=e[key];
  self.postMessage({id:data.id,error:typeof e==='number'?'形状計算に失敗しました。寸法や選択を変更してください。':e.message||String(e),details,...(timing?{timings:timing.report()}:{})});
 }finally{activeSupport=null;coilInspection=null;coilPreview=null;}
});};
