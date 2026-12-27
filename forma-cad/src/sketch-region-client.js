import {assetUrl} from './asset-url.js';
import {KernelClient} from './kernel-client.js';
import {cadPosition} from './cad-coordinates.js';
import {sketchAnalysisBodies,sketchAnalysisEntries} from './sketch-region-analysis.js';
export function createSketchRegionClient(){
 const client=new KernelClient(()=>{const url=assetUrl('sketch-analysis-worker.js');return new Worker(url,{type:'module'});});let cached=null,pending=null,revision=0;
 function plan(features,meshes){
  const sketches=features.filter(f=>f.kind==='sketch'),entries=sketchAnalysisEntries(meshes,sketches);
  const key=JSON.stringify([sketches,entries.map(([id,m])=>[id,m.geometry.uuid,cadPosition(m.geometry).version,m.geometry.index?.version,m.matrixWorld.elements])]);
  return {key,sketches,entries};
 }
 function cancel(){revision++;client.reset();pending=null;}
 function read(features,meshes){const {key}=plan(features,meshes);return cached?.key===key?cached.result:null;}
 function run(features,meshes,document=features){const {key,entries,sketches}=plan(features,meshes);if(cached?.key===key)return Promise.resolve(cached.result);if(pending?.key===key)return pending.promise;cancel();const token=revision,spec={type:'sketchRegionAnalysis',features:sketches,bodies:sketchAnalysisBodies(entries),ownedBuffers:true},promise=client.run([] ,spec,{document}).then(result=>{if(token!==revision)throw Object.assign(Error('計算をキャンセルしました'),{code:'cancelled'});cached={key,result};return result;}).finally(()=>{if(token===revision)pending=null;});pending={key,promise};return promise;}
 return {read,run,cancel};
}
