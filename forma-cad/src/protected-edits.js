import {savedProduction,productionRevision,hasGuards} from './production-records.js';

// Some legacy commands commit synchronously. Use a conservative warning
// for a changed protected source when a volumetric preflight isn't available.
const approved=new WeakMap();
export function markGuardCheck(before,after){
 if(hasGuards())approved.set(after,{before,revision:productionRevision()});
}
function relevant(features,targets){
 const result=[];
 let end=features.length;
 while(end&&['printLayout','printLayoutPlan'].includes(features[end-1].spec?.type))end--;
 for(let i=0;i<end;i++){
  const f=features[i];
  if(f.kind!=='extrusion'&&f.kind!=='cadop')continue;
  const op=f.cadResult||f;
  const outputs=op.outputs?.filter(o=>targets.has(o.id))||[];
  if(outputs.length||op.remove?.some(id=>targets.has(id))||f.kind==='extrusion'&&
   [f.id,f.target,...(f.targetBodies||[])].some(id=>targets.has(id)))result.push(f);
 }
 return result;
}
export function validateProtectedEdit(before,after,ask=globalThis.confirm){
 if(!hasGuards())return;
 const previous=approved.get(after);
 if(previous?.before===before&&previous.revision===productionRevision()){approved.delete(after);return;}
 const rows=savedProduction().guards.filter(r=>r.enabled),ids=new Set(rows.map(r=>r.target));
 const a=relevant(before,ids),b=relevant(after,ids);
 if(a.length===b.length&&a.every((v,i)=>v===b[i]||JSON.stringify(v)===JSON.stringify(b[i])))return;
 if(!ask('加工禁止領域のある部品が変わります。\n'+rows.map(r=>r.label).join('、')+'\nこの操作では領域内の形状を照合できません。変更を続けますか？'))
  throw Object.assign(Error('加工禁止領域を保護するため変更を中止しました。'),{code:'cancelled'});
}
