import {compactDisplayRequest} from './display-repair-store.js';
import {displayMemory} from './display-memory.js';
import {displayInbox} from './display-receipts.js';
import {assetUrl} from './asset-url.js';
import {LayoutCheckpoints} from './rib-layout-checkpoints.js';
import {cadErrorAdvice} from './cad-error-advice.js';
import {displayBudget} from './display-budget.js';
import {displayRepairRequest} from './project-display-data.js';
import {localKernelHistory} from './kernel-scope.js';
import {compactExtrusionRequest} from './kernel-transfer.js';
import {encodePreview,encodeCommit,acknowledgePreview,forgetPreview,ownsPreview} from './preview-transfer.js';
import {createFilletInspectionGuard} from './fillet-inspection-guard.js';
import {previewResultGuard} from './preview-result-guard.js';
import {previewTimeoutCache,previewTimeoutKey,isAutomaticPreview} from './preview-timeout-cache.js';
import {isPrecisionPreview,precisionPreviewDeferReason,precisionPreviewMode,rememberSlowPrecisionPreview,waitForPrecisionPreview} from './precision-preview-mode.js';
import {cancelledCadJob} from './cad-steps.js';
const liveClients=new Set();
export function cancelAutomaticPrecisionPreviews(){for(const reference of liveClients){const client=reference.deref();if(!client){liveClients.delete(reference);continue;}for(const [id,p]of [...client.pending])if(p.precisionPreview)client.cancel(id);}}
const activityListeners=new Set();
const requestId=Symbol();
export function subscribeKernelActivity(listener){activityListeners.add(listener);return ()=>activityListeners.delete(listener);}
function calculationState(p){
 if(!p.lastStage)return null;
 const now=Date.now();
 return {stage:p.lastStage,stageElapsedMs:Math.max(0,now-p.stageStarted),elapsedMs:Math.max(0,now-p.started),
  ...(p.supportFace?{supportFace:p.supportFace}:{})};
}
function reportCalculation(p,onCalculation,outcome){
 if(!onCalculation)return;
 const last=calculationState(p)??p.retry?.calculation??(p.retry?{stage:'CADエンジンを準備しています'}:null);
 if(!last&&!p.retry)return;
 try{onCalculation({...last,...(p.retry?{retry:{...p.retry,outcome}}:{})});}
 catch(error){console.warn('計算記録を表示できませんでした',error);}
}
function activity(client,id,p,state,extra={}){
 if(state==='progress'&&extra.progress?.stage){
  const {stage,supportFace}=extra.progress;
  if(stage!==p.lastStage||supportFace?.number!==p.supportFace?.number){
   p.lastStage=stage;
   p.stageStarted=Date.now();
  }
  p.supportFace=supportFace;
 }
 if(p.lastStage)extra.calculation=calculationState(p);
 const event={
  client,id,state,spec:p.payload.spec,features:p.activityFeatures||p.payload.features||[],
  started:p.started,created:p.created,
  automaticPreview:p.automaticPreview||isAutomaticPreview(p.payload.spec),...extra
 };
 for(const listener of activityListeners){
  try{listener(event);}catch(error){console.warn('計算状況の表示を更新できませんでした',error);}
 }
}
export function freshSvgEngine(features,spec){const operation=spec?.type==='preview'?spec.operation:spec;return operation?.type==='svgWrap'||spec?.type==='replay'&&features.slice(spec.start||0).some(f=>f.spec?.type==='svgWrap');}
const fatalKernelError=message=>/indirect call to null|null function|(?:memory access|index) out of bounds|unreachable|table index|function signature mismatch|aborted|RuntimeError/i.test(message||'');
// Requests run one at a time. A queued request cannot time out an active CAD job.
export function kernelTimeout(features,spec){
 if(spec.type==='repairPrintModel'||spec.type==='repairProjectDisplay')return 300000;
 if(spec.type==='snapLidSamples'||spec.type==='snapLidRim')return 240000;
 if(spec.type==='offsetHinge'&&spec.coverAutoFit)return spec.autoEmbed?600000:240000;
 if(spec.type==='hingePrintComparison'&&spec.hinge?.coverAutoFit)return 240000;
 if(['geometryHistoryTrace','assemblyAudit','assemblyAuditPair'].includes(spec.type))return 32000;
 if(spec.type==='sketchRegionAnalysis')return 15000;
 if(spec.type==='meshCombinePreview')return 5000;
 if(spec.type==='formPreview'&&spec.form?.wall)return 25000;
 if(spec.type==='formWallSearch')return 36000;
 const operation=spec.type==='preview'?spec.operation:spec;
 if(operation?.type==='ribLayoutMinimum')return 900000;
 if(['reinforcementRibLayoutCandidates','reinforcementRibLayoutAnimation'].includes(operation?.type))return 360000;
 // Production kits run the full solid checks for each keyed piece and
 // ball joint. The lightweight organicPreview still uses the normal limit.
 const kitLimit=s=>s?.type==='organic'?(s.kit?.moving==='full'?600000:s.kit||s.articulations?.length?300000:0):0;
 let kit=kitLimit(operation);
 if(spec.type==='replay')for(const f of features.slice(spec.start||0))kit=Math.max(kit,kitLimit(f.spec));
 if(kit&&spec.type!=='replay')return kit;
 if(operation?.type==='reinforcementRibLayout'||spec.type==='replay'&&features.slice(spec.start||0).some(f=>f.spec?.type==='reinforcementRibLayout'))return Math.max(kit,180000);
 const coil=['coilJoint','coilTestPiece'].includes(operation?.type)||spec.type==='replay'&&features.slice(spec.start||0).some(f=>f.spec?.type==='coilJoint');
 const svgWrap=operation?.type==='svgWrap'||spec.type==='replay'&&features.slice(spec.start||0).some(f=>f.spec?.type==='svgWrap');
 const join=operation?.type==='join'||spec.type==='replay'&&features.slice(spec.start||0).some(f=>f.spec?.type==='join');
 const detailedSupport=value=>value?.type==='printSupport'&&value.style==='walls'&&value.contactLines===true;
 const support=detailedSupport(operation)||spec.type==='replay'&&features.slice(spec.start||0).some(f=>detailedSupport(f.spec));
 if(coil)return 600000;
 if(kit)return kit;
 if(svgWrap||join||['pull','stepImport','printSupportCoupon','printSupportCuts','printSupportSavedExport','freeScrew'].includes(operation?.type))return 300000;
 return support?180000:90000;
}
export class KernelClient {
 constructor(factory=()=>{const url=assetUrl('kernel-worker.js');return new Worker(url,{type:'module'});},{filletTrialTimeout=4000,idleTimeoutMs=30000}={}){this.idleTimeoutMs=idleTimeoutMs;this.idleTimer=null;this.layoutCheckpoints=new LayoutCheckpoints();this.factory=factory;this.filletTrialTimeout=filletTrialTimeout;this.worker=null;this.pending=new Map();this.next=0;this.active=null;liveClients.add(new WeakRef(this));}
 // Worker heaps (including OpenCascade WASM) cannot shrink in place. A
 // complete model is supplied with the next request, so restart on demand.
 releaseIfIdle(){
  if(!this.idleTimeoutMs||this.active!==null||this.pending.size||!this.worker)return false;
  clearTimeout(this.idleTimer);this.idleTimer=null;
  this.worker.terminate();this.worker=null;
  this.layoutCheckpoints=new LayoutCheckpoints();
  return true;
 }
 scheduleRelease(){
  if(!this.worker||!this.idleTimeoutMs||this.idleTimer!==null)return;
  this.idleTimer=setTimeout(()=>{this.idleTimer=null;this.releaseIfIdle();},this.idleTimeoutMs);
  this.idleTimer.unref?.();
 }
 reset(error=new Error('計算をキャンセルしました')){clearTimeout(this.idleTimer);this.idleTimer=null;this.worker?.terminate();this.worker=null;this.active=null;for(const [id,p] of this.pending){clearTimeout(p.timer);p.filletGuard?.clear();const formatted=cadErrorAdvice(error,p.payload.spec);activity(this,id,p,formatted.code==='cancelled'?'cancelled':'error',{error:formatted});p.reject(formatted);}this.pending.clear();}
 cancel(id){const p=this.pending.get(id);if(!p)return;clearTimeout(p.timer);p.filletGuard?.clear();this.pending.delete(id);if(this.active===id){this.worker?.terminate();this.worker=null;this.active=null;}const error=cadErrorAdvice('計算をキャンセルしました',p.payload.spec);activity(this,id,p,'cancelled',{error});p.reject(error);this.dispatch();}
 finishFilletInspection(id,worker,reason='trial-time'){
  const p=this.pending.get(id);if(!p||this.active!==id||this.worker!==worker)return;
  const result=p.filletGuard.result(reason);clearTimeout(p.timer);p.filletGuard.clear();worker.terminate();this.worker=null;this.active=null;this.pending.delete(id);
  if(result){p.resolve(result);}
  else{previewTimeoutCache.remember(p.timeoutDocument,p.timeoutKey);const error=cadErrorAdvice(Object.assign(Error(p.payload.spec?.type==='filletRadiusSearch'?'半径の検査を時間上限で中断しました。全ての辺へ掛けられる半径はまだ確認できていません。対象を絞って再度調べてください':'輪郭の検査を時間上限で中断しました。まだ適用できる辺を確認できていません。辺を絞って再実行してください。元のボディは変更していません'),{code:'fillet-budget'}),p.payload.spec);activity(this,id,p,'error',{error});p.reject(error);}
  this.dispatch();
 }
 acceptFilletRadius(){
  const p=this.pending.get(this.active);if(p?.payload.spec?.type!=='filletRadiusSearch'||!p.filletGuard?.hasResult())return false;
  this.finishFilletInspection(this.active,this.worker,'user');return true;
 }
 cancelPreviews(){
  for(const [id,p] of [...this.pending]){
   if(p.payload.spec?.type!=='preview')continue;
   if(this.active!==id||p.payload.spec.operation?.type!=='coilJoint'){this.cancel(id);continue;}
   // Preserve completed sides and the warm kernel when the old preview
   // can yield. A long, non-interruptible native call gets a hard stop.
   if(p.previewSuperseded)continue;
   p.previewSuperseded=true;
   clearTimeout(p.timer);
   // At startup the worker may still be loading its module. It cancels
   // the request without discarding the WASM fetch once messages arrive.
   p.timer=setTimeout(()=>{if(this.active===id&&this.pending.get(id)===p)this.cancel(id);},p.coilReady?350:1800);
   try{this.worker.postMessage({type:'supersedeCoilPreview',id});}
   catch{this.cancel(id);}
  }
 }
 cancelExtrusionPreviews(){for(const [id,p] of [...this.pending])if(p.payload.spec?.type==='exactExtrusionPreview'||p.payload.spec?.type==='extrusionToolPreview'||p.payload.spec?.type==='extrusionJoinInspect'||p.payload.spec?.type==='barrierPreparedPreview'||p.payload.spec?.type==='preview'&&p.payload.spec.operation?.type==='extrusion')this.cancel(id);}
 cancelQueuedExtrusions(){for(const [id,p] of [...this.pending])if(id!==this.active&&(p.payload.spec?.type==='exactExtrusionPreview'||p.payload.spec?.type==='extrusionToolPreview'||p.payload.spec?.type==='extrusionJoinInspect'||p.payload.spec?.type==='barrierPreparedPreview'||p.payload.spec?.type==='preview'&&p.payload.spec.operation?.type==='extrusion'))this.cancel(id);}
 updateDisplayView(view){
  const id=this.active,p=this.pending.get(id);
  if(p?.payload.spec?.type!=='repairProjectDisplay')return;
  p.latestView=view;
  if(p.postedDisplay)this.worker?.postMessage({type:'displayView',id,view});
 }
 canCommitPreview(features,spec){
  return this.active===null&&this.pending.size===0&&ownsPreview(this.worker,features,spec);
 }
 connectWorker(){
  if(this.worker)return this.worker;
  let worker;
  try{worker=this.factory();}catch(e){this.reset(e);return null;}
  this.worker=worker;this.layoutCacheRestored=false;
  worker.onmessage=({data})=>this.receive(worker,data);
  worker.onerror=e=>{if(this.worker!==worker)return;const p=this.pending.get(this.active);if(p?.payload.spec?.type==='filletRadiusSearch'&&p.filletGuard?.hasResult()){this.finishFilletInspection(this.active,worker,'kernel-error');return;}this.reset(Error(e.message||'CADエンジンを起動できませんでした'));};
  worker.onmessageerror=()=>{if(this.worker===worker)this.reset(Error('CADの計算結果を受信できませんでした'));};
  return worker;
 }
 // No project data, job or progress listener. The verifier can receive a
 // normal request immediately, even while the WASM download is in flight.
 primeCoilEngine(){
  if(this.active!==null||this.pending.size)return false;
  const worker=this.connectWorker();
  if(!worker)return false;
  try{worker.postMessage({type:'primeCoilEngine'});}
  catch{this.reset();return false;}
  this.scheduleRelease();
  return true;
 }
 primeDisplayEngine(){
  if(this.active!==null||this.pending.size||this.worker)return false;
  const worker=this.connectWorker();
  if(!worker)return false;
  try{worker.postMessage({type:'primeDisplayEngine'});}
  catch{this.reset();return false;}
  this.scheduleRelease();
  return true;
 }
 dispatch(){
  if(this.active!==null)return;const entry=this.pending.entries().next().value;
  if(!entry){this.scheduleRelease();return;}
  clearTimeout(this.idleTimer);this.idleTimer=null;
  const [id,p]=entry;
  if(freshSvgEngine(p.payload.features||[],p.payload.spec)&&this.worker){this.worker.terminate();this.worker=null;}
  if(!this.connectWorker())return;
  this.active=id;p.started=Date.now();p.lastStage=null;p.supportFace=null;const worker=this.worker;p.filletGuard=createFilletInspectionGuard(p.payload.spec,()=>this.finishFilletInspection(id,worker),{delay:this.filletTrialTimeout});activity(this,id,p,'started');p.timer=setTimeout(()=>{
   previewTimeoutCache.remember(p.timeoutDocument,p.timeoutKey);
   if(p.precisionPreview){
    rememberSlowPrecisionPreview(p.timeoutDocument,p.payload.spec,Math.max(4000,Date.now()-p.started));
    if(precisionPreviewMode()==='adaptive')waitForPrecisionPreview(this,p.timeoutDocument,p.timeoutKey);
   }
   this.reset(Error('計算が長引いています。寸法や個数を小さくして再実行してください'));
  },p.timeout);
  try{
   const restoring=!this.layoutCacheRestored&&this.layoutCheckpoints.entries.size;
   const preview=p.automaticPreview||isAutomaticPreview(p.payload.spec);
   // Encode at dispatch so cancellation, timeout and worker replacement
   // cannot leave a queued request referring to a discarded input.
   const payload=preview?encodePreview(worker,id,p.payload,p.activityFeatures):encodeCommit(worker,p.payload);
   p.inputReuse=payload.commitInputs?.reused||((payload.previewTransfer?.reused||0)+(payload.previewTransfer?.deltaBytesSaved||0));
   if(payload.spec?.type==='sketchRegionAnalysis'&&payload.spec.ownedBuffers){
    // The caller provided disposable copies. Never detach viewport attributes.
    const transfer=payload.spec.bodies.flatMap(b=>b.reference?[]:b.indices?[b.positions.buffer,b.indices.buffer]:[b.positions.buffer]);
    worker.postMessage({...payload,id},transfer);
    return;
   }
   if(payload.spec?.type==='repairProjectDisplay'){
    const wire=displayRepairRequest(p.payload.features,!p.fullGeometry&&payload.spec.displayTicket);
    if(wire){
     const receipts=payload.spec.streamDisplay&&!p.fullDisplay;
     p.display=receipts?displayInbox():null;
     p.postedDisplay=false;
     const post=packet=>{
      const displayPressure=displayBudget.pressure();
      p.pressure=displayPressure;p.lastPressure=performance.now();
      worker.postMessage({id,spec:{...payload.spec,displayPressure,view:p.latestView||payload.spec.view,streamReceipts:!!receipts,streamDisplay:!!receipts,
       available:p.fullDisplay||!payload.spec.displayTicket?[]:displayMemory.keys()},displayEntries:packet.entries},packet.transfer);
      p.postedDisplay=true;
     };
     const ticket=payload.spec.displayTicket;
     if(ticket&&!p.fullGeometry&&wire.entries.length>1&&!wire.entries.some(e=>e.reference)){
      const current=()=>this.active===id&&this.worker===worker&&this.pending.get(id)===p;
      compactDisplayRequest(wire,ticket,{current}).then(packet=>{
       if(current())post(packet);
      }).catch(error=>{if(current())this.reset(error);});
     }else post(wire);
     return;
    }
   }
   worker.postMessage({...payload,id,...(restoring?{layoutCache:this.layoutCheckpoints.snapshot()}:{} )});
   if(restoring)this.layoutCacheRestored=true;
  }catch(e){this.reset(e);}
 }
 receive(worker,data){
  if(this.worker!==worker)return;
  const pending=this.pending.get(data.id);
  if(!pending)return;
  if(data.layoutCheckpoint){this.layoutCheckpoints.add(data.layoutCheckpoint);return;}
  if(data.progress){
   if(pending.supportSuperseded||pending.previewSuperseded)return;
   if(data.progress.coilReady)pending.coilReady=true;
   if(pending.postedDisplay&&performance.now()-pending.lastPressure>=100){
    pending.lastPressure=performance.now();
    const next=displayBudget.pressure();
    if(next.memory!==pending.pressure.memory||next.busy!==pending.pressure.busy){
     pending.pressure=next;
     worker.postMessage({type:'displayPressure',id:data.id,pressure:next});
    }
   }
   const part=data.progress.displayPart;
   if(part?.port){
    // A port carries only a receipt until the analysis worker returns the
    // original mesh. Let other progress run; join outstanding deliveries
    // before validating the final receipt. A miss uses the normal full retry.
    const {port,...slot}=part;
    const routes=pending.routes??=new Set();
    const job=Promise.resolve().then(()=>pending.onProgress?.(data.progress)).then(reply=>{
     if(!reply?.mesh||this.worker!==worker||this.pending.get(data.id)!==pending)return;
     if(reply.detail)pending.routedParts=(pending.routedParts||0)+1;
     this.receive(worker,{id:data.id,progress:{displayPart:{...slot,mesh:reply.mesh,detail:reply.detail}}});
    }).catch(()=>{}).finally(()=>{routes.delete(job);port.close();});
    routes.add(job);
    return;
   }
   if(part){
    if(part.resident){
     part.mesh=displayMemory.get(part.resident);
     // A lost progress packet forces the final receipt to request a full response.
     if(!part.mesh)return;
    }else if(part.receipt&&pending.payload.spec.displayTicket)displayMemory.capture(part.mesh,pending);
    pending.display?.accept(part);
   }
   if(data.progress.preparedSave||data.progress.displayPart){pending.onProgress?.(data.progress);return;}
   const progress=pending.filletGuard.progress(data.progress);
   activity(this,data.id,pending,'progress',{progress});pending.onProgress?.(progress);return;
  }
  if(!data.error&&pending.routes?.size){
   Promise.all([...pending.routes]).then(()=>this.receive(worker,data));
   return;
  }
  if(pending.routedParts&&data.result)data.result.routedParts=pending.routedParts;
  clearTimeout(pending.timer);pending.filletGuard?.clear();
  if(data.result?.needDisplayGeometry&&pending.payload.spec?.type==='repairProjectDisplay'){
   if(pending.fullGeometry){this.reset(Error('表示用の形状を再確認できませんでした'));return;}
   pending.fullGeometry=true;this.active=null;this.dispatch();return;
  }
  if((data.result?.packed?.early&&!pending.display?.restore(data.result))||!displayMemory.restore(data.result)){
   // A dropped/invalid progress message must not produce a partial model.
   if(!pending.fullDisplay){
    pending.fullDisplay=true;this.active=null;this.dispatch();return;
   }
   this.reset(Error('表示結果が不足しています'));return;
  }
  if(pending.payload.spec?.type==='repairProjectDisplay')displayMemory.remember(data.result?.packed);
  if(data.details?.code==='missing-preview-inputs'&&!pending.resent&&!(pending.supportSuperseded||pending.previewSuperseded)){
   // The worker rejected the reference before the kernel ran. Retry exactly
   // once with the original full request, without discarding queued work.
   forgetPreview(worker);pending.resent=true;this.active=null;this.dispatch();return;
  }
  if(!data.error&&data.acceptedPreviewId===data.id)acknowledgePreview(worker,data.id);
  if(data.timings){
   try{pending.onTiming?.(data.timings);}catch(error){console.warn('計算時間を表示できませんでした',error);}
  }
  if(data.error&&fatalKernelError(data.error)){
   if(pending.payload.spec?.type==='filletRadiusSearch'&&pending.filletGuard?.hasResult()){
    this.finishFilletInspection(data.id,worker,'kernel-error');return;
   }
   worker.terminate();this.worker=null;this.active=null;
   if(!pending.retry&&!(pending.supportSuperseded||pending.previewSuperseded)){
    if(pending.payload.spec?.type==='sketchRegionAnalysis'&&pending.payload.spec.ownedBuffers){
     // The first transfer detached these snapshots. Ask the caller for
     // fresh copies instead of retrying byte arrays owned by the old worker.
     this.pending.delete(data.id);
     pending.resolve({needBodies:true});this.dispatch();return;
    }
    pending.retry={message:data.error,calculation:calculationState(pending)};
    pending.onProgress?.({stage:'計算エンジンを再起動しています',current:0,total:1});
    this.dispatch();return;
   }
  }
  this.pending.delete(data.id);this.active=null;
  if(pending.supportSuperseded||pending.previewSuperseded){
   const error=cancelledCadJob();
   activity(this,data.id,pending,'cancelled',{error});pending.reject(error);this.dispatch();return;
  }
  if(pending.precisionPreview)rememberSlowPrecisionPreview(pending.timeoutDocument,pending.payload.spec,Date.now()-pending.started);
  if(data.error){
   const error=cadErrorAdvice(Object.assign(new Error(data.error),data.details||{}),pending.payload.spec);
   activity(this,data.id,pending,'error',{error});pending.reject(error);
  }else pending.resolve(data.result);
  this.dispatch();
 }
 request(payload,timeout=90000,onProgress,onTiming,activityFeatures,verification,onCalculation){
  const id=++this.next;
  const result=new Promise((resolve,reject)=>{
   const p={payload,timeout,onProgress,onTiming,activityFeatures,automaticPreview:verification?.automaticPreview,
    precisionPreview:verification?.precisionPreview,timeoutKey:verification?.timeoutKey,timeoutDocument:verification?.timeoutDocument,
    timer:null,created:Date.now(),
    resolve:result=>{
     try{if(verification)previewResultGuard.accept(verification.features,verification.spec,result);}
     catch(cause){
      const error=cadErrorAdvice(cause,verification?.spec||payload.spec);
      activity(this,id,p,'error',{error});p.reject(error);return;
     }
     reportCalculation(p,onCalculation,'succeeded');
     activity(this,id,p,'completed',{reusedInputBytes:p.inputReuse||0,elapsedMs:Math.max(0,Date.now()-p.started),steps:result?.historyTimings});resolve(result);
    },
    reject(error){reportCalculation(p,onCalculation,error.code==='cancelled'?'cancelled':'failed');reject(error);},
   };
   this.pending.set(id,p);
   activity(this,id,p,'queued');
   if(this.active!==null)onProgress?.({stage:'現在の計算が終わるのを待っています'});
   this.dispatch();
  });
  result[requestId]=id;
  return result;
 }
 warmup(){return this.request({type:'warmup'});}
 // Cooperative cancellation retains the last good pair and its thread tools.
 // OK is queued on this same client, so a pending inspection runs only once.
 startCoilInspection(features,spec,onProgress){
  if(spec.type!=='coilJoint')throw Error('コイル接合を指定してください');
  return this.request({features:localKernelHistory(features,spec),spec:{type:'coilInspection',operation:spec}},kernelTimeout(features,spec),onProgress);
 }
 cancelCoilInspection(){
  for(const [id,p] of this.pending){
   if(p.payload.spec?.type!=='coilInspection')continue;
   if(id!==this.active){this.cancel(id);continue;}
   try{this.worker.postMessage({type:'supersedeCoilInspection',id});}
   catch{this.cancel(id);}
  }
 }
 startSupportPreview(features,spec,options){
  if(spec?.type!=='printSupport'||spec.preview!==true)throw Error('サポートのプレビューを指定してください');
  const result=this.run(features,spec,options),id=result[requestId];
  return {result,supersede:()=>{
   const request=this.pending.get(id);
   if(!request||request.supportSuperseded)return;
   if(this.active!==id){this.cancel(id);return;}
   request.supportSuperseded=true;
   try{this.worker.postMessage({type:'supersedeSupportPreview',id});}
   catch{this.cancel(id);}
  }};
 }
 runLatestExactExtrusion(features,spec,{replaceWaitMs=1500,...options}={}){
  if(spec?.type!=='exactExtrusionPreview')throw Error('距離変更用の押し出しプレビューだけを置き換えられます');
  const result=this.run(features,spec,options),id=this.next;
  // Let short jobs finish and retain their warm engine. A stalled old preview
  // must not block the newest distance until the full CAD timeout expires.
  const timer=setTimeout(()=>{const current=this.pending.get(this.active);if(this.pending.has(id)&&this.active!==id&&current?.payload.spec?.type==='exactExtrusionPreview')this.cancel(this.active);},replaceWaitMs);
  return result.finally(()=>clearTimeout(timer));
 }
 run(features,spec,{onProgress,onTiming,onCalculation,timeout,retry=false,document=features,automaticPreview=false,foreground=false,signal}={}){
  if(signal?.aborted)return Promise.reject(cancelledCadJob());
  const precisionPreview=!foreground&&isPrecisionPreview(spec,automaticPreview);
  const descriptor=automaticPreview&&!isAutomaticPreview(spec)?{type:'preview',operation:spec}:spec;
  const key=foreground?null:previewTimeoutKey(descriptor);
  const requestInfo={payload:{features,spec},automaticPreview,activityFeatures:features,created:Date.now()};
  const defer=precisionPreview&&precisionPreviewDeferReason(this,document,key,spec);
  if(defer){
   waitForPrecisionPreview(this,document,key);
   const error=Object.assign(Error(defer+'「精密確認」を押すと加工後の形状を計算します。'),{code:'preview-manual'});
   activity(this,++this.next,requestInfo,'deferred',{error});
   return Promise.reject(error);
  }
  if(retry)previewTimeoutCache.clear();
  if(previewTimeoutCache.has(document,key)){
   const error=Object.assign(Error('同じ設定のプレビューは時間上限で中断済みです。設定を変更するか「プレビューを再試行」を押してください。'),{code:'preview-timeout-cached'});
   activity(this,++this.next,requestInfo,'error',{error});
   return Promise.reject(error);
  }
  const maximum=kernelTimeout(features,spec);
  const limit=(spec.type==='machiningValueTrial'||isAutomaticPreview(descriptor))&&Number.isFinite(timeout)&&timeout>0?Math.min(timeout,maximum):maximum;
  const job=this.request(compactExtrusionRequest(localKernelHistory(features,spec),spec),limit,onProgress,onTiming,features,{
   features,spec:descriptor,automaticPreview,precisionPreview,timeoutKey:key,timeoutDocument:document
  },onCalculation);
  if(!signal)return job;
  // Closing a file preview must not cancel other work queued on this client.
  const cancel=()=>this.cancel(job[requestId]);
  if(signal.aborted)cancel();
  else signal.addEventListener('abort',cancel,{once:true});
  return job.finally(()=>signal.removeEventListener('abort',cancel));
 }
}
export const kernelClient=new KernelClient();
