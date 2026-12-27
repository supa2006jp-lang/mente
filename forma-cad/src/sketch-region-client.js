import {assetUrl} from './asset-url.js';
import {KernelClient} from './kernel-client.js';
import {sketchMeshStamp} from './sketch-reuse.js';
import {sketchAnalysisBodies,sketchAnalysisEntries} from './sketch-region-analysis.js';

export function createSketchRegionClient(factory=()=>new Worker(assetUrl('sketch-analysis-worker.js'),{type:'module'})){
 const client=new KernelClient(()=>{held.clear();return factory();});
 let cached=null,pending=null,revision=0;
 const held=new Set();
 function plan(features,meshes){
  const sketches=features.filter(f=>f.kind==='sketch'),entries=sketchAnalysisEntries(meshes,sketches);
  const keys=entries.map(([id,m])=>sketchMeshStamp(m,id));
  return {key:JSON.stringify([sketches,keys]),keys,sketches,entries};
 }
 function cancel(){
  revision++;
  if(pending){client.reset();held.clear();pending=null;}
 }
 function read(features,meshes){
  const {key}=plan(features,meshes);
  return cached?.key===key?cached.result:null;
 }
 function run(features,meshes,document=features){
  const {key,keys,entries,sketches}=plan(features,meshes);
  if(cached?.key===key)return Promise.resolve(cached.result);
  if(pending?.key===key)return pending.promise;
  cancel();
  const token=revision;
  const verify=()=>{
   if(token!==revision)throw Object.assign(Error('計算をキャンセルしました'),{code:'cancelled'});
  };
  async function request(allowRefs,retried=false){
   const bodies=entries.map((entry,i)=>{
    const key=keys[i];
    if(allowRefs&&held.has(key))return {id:entry[0],key,reference:true};
    return {...sketchAnalysisBodies([entry])[0],key};
   });
   const spec={type:'sketchRegionAnalysis',features:sketches,bodies,ownedBuffers:true};
   const result=await client.run([],spec,{document});
   verify();
   held.clear();
   if(result.needBodies){
    if(plan(features,meshes).key!==key)throw Object.assign(Error('スケッチが更新されました'),{code:'cancelled'});
    if(retried)throw Error('スケッチの形状を読み直せませんでした。再試行してください。');
    return request(false,true);
   }
   for(const k of result.storedBodies||[])held.add(k);
   cached={key,result};
   return result;
  }
  const promise=request(!!client.worker).finally(()=>{if(token===revision)pending=null;});
  pending={key,promise};
  return promise;
 }
 return {read,run,cancel};
}
