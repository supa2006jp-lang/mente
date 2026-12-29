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
 const feature=jobFeature({name,spec},result);
 let proposed;
 // Work in assembly coordinates and regenerate trailing print placements.
 // Appending the part directly would place it at the wrong position.
 if(session.moved){
  const n=session.source.length,next=[...session.source,feature,...before.slice(n)];
  status('加工後の印刷配置を確認中…');
  proposed=(await session.client.request({features:next,spec:{type:'replay',start:n+1,before,refreshStart:true,forceFull:true}},180000)).features;
  check();
 }
 const accepted=await api.acceptJob(feature,current,proposed);
 if(accepted){scope.close();api.notify(name+'を適用しました。「元に戻す」で取り消せます。');}
 else status('適用していません。設定はそのままです。');
}
