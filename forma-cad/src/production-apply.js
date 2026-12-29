import {jobFeature} from './design-jobs.js';
import {designId} from './design-revisions.js';

export async function applyProduction(scope,session,name,operation,valid,prepared){
 const {api,status}=scope;
 const before=api.features(),spec=prepared?.operation||{...operation,id:designId()};
 const current=()=>session.current()&&valid()&&before===api.features();
 const check=()=>{if(!current())throw Error('設計か条件が変わりました。もう一度計算してください。');};
 check();
 status('新しい加工を確認中…');
 const result=prepared?.data||await session.calculate(spec);
 check();
 // A restored component is a frozen CAD snapshot, just like an imported part.
 // Never embed the full previous project or require the version database on replay.
 const feature=spec.type==='restoreShape'
  ?{kind:'cadop',id:spec.id,name,...result}
  :jobFeature({name,spec},result);
 if(prepared?.bodyNames)feature.bodyNames=prepared.bodyNames;
 let proposed;
 // Work in assembly coordinates and regenerate trailing print placements.
 // Appending the part directly would place it at the wrong position.
 const regroup=['sprueFrame','plateSplit'].includes(spec.type);
 if(regroup&&session.moved){
  // A placement predicated on the old IDs cannot be replayed on the new kit.
  proposed=[...session.source,feature];
 }else if(session.moved){
  const n=session.source.length,next=[...session.source,feature,...before.slice(n)];
  status('加工後の印刷配置を確認中…');
  proposed=(await session.client.request({features:next,spec:{type:'replay',start:n+1,before,refreshStart:true,forceFull:true}},180000)).features;
  check();
 }
 const accepted=await api.acceptJob(feature,current,proposed);
 if(accepted){if(prepared?.thenOpen)scope.open(...prepared.thenOpen);else scope.close();api.notify(name+'を適用しました。「元に戻す」で取り消せます。');}
 else status('適用していません。設定はそのままです。');
}
