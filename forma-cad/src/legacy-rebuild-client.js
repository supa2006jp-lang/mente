import {assetUrl} from './asset-url.js';
import {KernelClient} from './kernel-client.js';
import {rebuild} from './geometry.js';
import {LegacyDisplayCache} from './legacy-rebuild.js';
export function createLegacyRebuilder({client,cache=new LegacyDisplayCache()}={}){
 let visible=[];
 client||=new KernelClient(()=>{
  const worker=new Worker(assetUrl('model-rebuild-worker.js'),{type:'module'});
  worker.addEventListener('message',({data})=>{
   if(data.checkpoint&&client.worker===worker&&client.next===data.id)cache.store([data.checkpoint],visible);
  });
  return worker;
 });const pending=new Map();
 function prepare(features,{signal,persist=false}={}){
  const missing=cache.missing(features);if(!missing.length)return Promise.resolve();
  const key=JSON.stringify(missing.map(s=>s.key));
  if(pending.has(key))return pending.get(key);
  const spec={type:'legacyDisplayRebuild',...cache.work(features,missing),...(persist?{persist:true}:{})};
  const promise=client.run([],spec,{signal}).then(result=>{
   visible=features;cache.store(result.records,features);
   if(cache.missing(features).length)throw Error('表示データが大きすぎます。対象を分けて読み込んでください。');
   return result.reuse;
  }).finally(()=>{if(pending.get(key)===promise)pending.delete(key);});
  pending.set(key,promise);return promise;
 }
 return {prepare,build:(features,options)=>{visible=features;return rebuild(cache.augmented(features),options);},missing:features=>cache.missing(features).length>0,cancel(){visible=[];client.reset();pending.clear();}};
}
