import {checkMates,editableFields,jointSizes} from './mate-dimensions.js';
import {rounded} from './trial-core.js';
import {table,button,row,note,card} from './design-controls.js';

export async function recalculate(session,plan){
 const {next,start}=plan;
 session.check();
 const reply=await session.client.request({features:next,spec:{type:'replay',before:session.source,start}},180000);
 session.check();checkMates(reply.features);
 return reply.features;
}
export async function inspectPart(session,features,id){
 session.check();
 const {parts}=await session.client.request({features,spec:{type:'trialParts',targets:[id],precise:true}},120000);
 session.check();
 if(!parts.length)throw Error('再計算後に測定する部品が見つかりません。');
 return parts[0];
}
export function changes(before,after){
 const old=new Map(editableFields(before).map(f=>[f.tag,f]));
 return editableFields(after).flatMap(f=>{
  const prev=old.get(f.tag);
  if(!prev||prev.value===f.value&&JSON.stringify(prev.follow)===JSON.stringify(f.follow))return [];
  const link=f.follow?f.follow.sides===2?'両側':'片側':prev.follow?'追従解除':'';
  return [[f.description,rounded(prev.value,5),rounded(f.value,5),link]];
 });
}
export function confirmEdit(scope,session,name,features,valid,options={}){
 const {view,api,run,status}=scope;
 const live=()=>valid()&&session.current();
 const apply=button('比較して反映',()=>run(apply,async()=>{
  if(!live())throw Error('設定が変わりました。もう一度計算してください。');
  let proposed=features;
  if(session.moved){
   const before=api.features(),n=session.source.length;
   proposed=(await session.client.request({features:[...features,...before.slice(n)],spec:{type:'replay',before,start:n,refreshStart:true,forceFull:true}},180000)).features;
  }
  if(!live())throw Error('計算条件を確認してください。');
  if(options.sketch){
   await api.applySuggestion(proposed,live);
  }else if(!await api.acceptJob({name},live,proposed)){
   status('反映をキャンセルしました。元の設計を保持しています。');return;
  }
  scope.close();api.notify(name+'を反映しました。「元に戻す」で取り消せます。');
 }),'primary');
 const items=changes(session.source,features);
 const panel=card(...items.length?[table(['工程・寸法','現在 mm','変更後 mm','追従'],items)]:[note('寸法の数値は変わりません。設定だけを見直します。')],row(apply));
 const joints=features.flatMap((f,i)=>{
  if(f.spec?.type!=='ballJoint')return [];
  const from=jointSizes(session.source[i]?.spec),to=jointSizes(f.spec);
  if(!from||!to)return [];
  const print=k=>rounded(from[k],4)+' → '+rounded(to[k],4);
  return [[f.name||String(i+1),print('diameter'),print('gap'),print('inner')]];
 });
 if(joints.length){
  const grid=table(['球体関節','球径 mm','片側すき間 mm','球受け内径 mm'],joints);
  const scroll=document.createElement('div');scroll.style.overflowX='auto';scroll.append(grid);
  panel.lastChild.before(scroll);
 }
 if(!options.detached)view.append(panel);
 return panel;
}
