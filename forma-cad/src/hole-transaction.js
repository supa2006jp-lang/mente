import {defaults,validateFeature} from './geometry.js';
import {partnerOperations} from './hole-fastener.js';

// Keep the entire batch provisional. Only the caller installs the finished
// history, once, after the last thread succeeds and the revision still matches.
export async function machineHoles(history,plans,run,valid=()=>true,progress=()=>{}){
 if(!plans.length)throw Error('中心点を指定してください');
 const cuts=[],threads=[];
 for(const {feature,bolt,mate} of plans){
  validateFeature(feature);
  cuts.push(feature);
  if(mate){
   const {bore,spec,name}=partnerOperations(feature,bolt,mate);
   const prepared={...defaults,...bore};
   validateFeature(prepared);
   cuts.push(prepared);
   threads.push({kind:'cadop',id:spec.id,name,spec});
  }
 }
 if(history.length+cuts.length+threads.length>150)throw Error('工程数は150までです。穴の数を減らしてください');
 const guard=()=>{if(!valid())throw Error('計算中にモデルが変更されたか、穴あけが中止されました');};
 guard();
 const batch=await run(history,{type:'extrusionBatch',features:cuts});
 guard();
 const added=batch.features;
 if(added.length!==cuts.length)throw Error('一部の穴を計算できません。位置を確認してください');
 for(const [i,thread] of threads.entries()){
  progress('相手のめねじを加工中… '+(i+1)+' / '+threads.length);
  const result=await run([...history,...added],thread.spec);
  guard();
  if(!result.outputs?.some(o=>o.id===thread.spec.target&&o.brep))throw Error('相手のめねじを作成できませんでした');
  added.push({...thread,...result});
 }
 return added;
}
