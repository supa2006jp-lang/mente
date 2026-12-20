import {defaults,validateFeature} from './geometry.js';
import {partnerOperations} from './hole-fastener.js';

// Keep the entire batch provisional. Only the caller installs the finished
// history, once, after the last thread succeeds and the revision still matches.
export async function machineHoles(history,plans,run,valid=()=>true,progress=()=>{},edit=null){
 if(!plans.length)throw Error('中心点を指定してください');
 const cuts=[],threads=[],group=edit?.group||crypto.randomUUID();
 for(const plan of plans){
  const {feature,bolt,mate,source}=plan;
  const owner=source?.id??feature.id;
  const link=role=>({group,owner,role});
  const primary={...feature,id:owner,holeBatch:link('main')};
  if(source?.solidLayout)primary.solidLayout=source.solidLayout;
  if(source?.historyGroup)primary.historyGroup=source.historyGroup;
  if(source?.name&&plan.keepName)primary.name=source.name;
  if(mate){
   const previous=edit?.children.get(owner)||{};
   const ids=[previous.bore?.id,previous.thread?.id];
   const {bore,spec,name}=partnerOperations(primary,bolt,mate,()=>ids.shift()||crypto.randomUUID());
   primary.holeMate={kind:mate.kind||'thread',body:mate.id,size:bolt.size,
    ...(mate.nut?{nut:{...mate.nut}}:{}),...(mate.insert?{insert:{...mate.insert}}:{}),
    ...(spec?{depth:mate.length,clearance:mate.clearance}:{})};
   const prepared={...defaults,...bore,holeBatch:link('bore')};
   validateFeature(prepared);
   cuts.push(primary,prepared);
   if(spec)threads.push({kind:'cadop',id:spec.id,name,spec,holeBatch:link('thread')});
  }else cuts.push(primary);
  validateFeature(primary);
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

// Keep regenerated bores in their original history slot and replay any
// later work against the replacement solids before installing anything.
export async function commitHolePlans(history,plans,edit,run,valid=()=>true,progress){
 if(edit&&edit.history!==history)throw Error('モデルが変更されました。編集する穴を選び直してください');
 const prefix=edit?history.slice(0,edit.start):history;
 const added=await machineHoles(prefix,plans,run,valid,progress,edit);
 if(!edit)return [...history,...added];
 const rest=history.slice(edit.start).filter(f=>!edit.replace.has(f.id));
 const next=[...prefix,...added,...rest];
 if(next.length>150)throw Error('工程数は150までです');
 if(!rest.length)return next;
 progress?.('後の工程を再計算しています…');
 const result=await run(next,{type:'replay',before:history,start:prefix.length+added.length,refreshStart:true,forceFull:true});
 if(!valid())throw Error('穴の変更が中止されました');
 if(!result.features||result.features.length!==next.length)throw Error('後の工程を再計算できませんでした');
 return result.features;
}
