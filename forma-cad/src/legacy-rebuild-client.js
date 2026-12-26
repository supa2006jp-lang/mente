import {assetUrl} from './asset-url.js';
import {KernelClient} from './kernel-client.js';
import {rebuild} from './geometry.js';
import {LegacyDisplayCache} from './legacy-rebuild.js';
export function createLegacyRebuilder({client,cache=new LegacyDisplayCache()}={}){
 client||=new KernelClient(()=>{const url=assetUrl('model-rebuild-worker.js');return new Worker(url,{type:'module'});});const pending=new Map();
 function prepare(features,{signal,persist=false}={}){
  const missing=cache.missing(features);if(!missing.length)return Promise.resolve();
  const key=JSON.stringify(missing.map(s=>s.key));
  if(pending.has(key))return pending.get(key);
  const spec={type:'legacyDisplayRebuild',...cache.work(features,missing),...(persist?{persist:true}:{})};
  const promise=client.run([],spec,{signal}).then(result=>{
   cache.store(result.records,features);
   if(cache.missing(features).length)throw Error('表示データが大きすぎます。対象を分けて読み込んでください。');
   return result.reuse;
  }).finally(()=>{if(pending.get(key)===promise)pending.delete(key);});
  pending.set(key,promise);return promise;
 }
 return {prepare,build:features=>rebuild(cache.augmented(features)),missing:features=>cache.missing(features).length>0,cancel(){client.reset();pending.clear();}};
}
