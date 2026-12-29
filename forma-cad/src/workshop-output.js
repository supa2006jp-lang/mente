import {button,row,field,select,card,note,el} from './design-controls.js';
import {placedParts} from './trial-core.js';
import {outputControls} from './trial-export.js';
import {applyProduction} from './production-apply.js';
import {diagramColor} from './trial-view.js';

// Render and export the identical set of solids, in the same coordinate frame.
// Assembly view leaves the document unchanged until the comparison is accepted.
export function previewPlates(scope,session,stage,job){
 const {parts,layout,title,valid,operation,meta,data,guide,bodyNames}=job;
 const visible=parts.map((p,i)=>({...p,tint:diagramColor(i),outline:true}));
 const assembly=button('組立状態',()=>show(false)),print=button('印刷配置',()=>show(true));
 const plate=select(layout.plates.map((p,i)=>[i,'P'+(i+1)+' / '+layout.plates.length+'　'+p.placements.length+' 点']));
 plate.setAttribute('aria-label','表示プレート');
 const summary=el('small');
 function show(bed){
  const plan=layout.plates[+plate.value];
  const objects=bed?placedParts(plan,visible):visible;
  plate.hidden=!bed;assembly.classList.toggle('primary',!bed);print.classList.toggle('primary',bed);
  summary.textContent=objects.map(o=>o.name).join(' ・ ');stage.show(objects,{bed:bed?plan.bed:undefined});
 }
 plate.onchange=()=>show(true);
 const output=outputControls(scope,session,()=>valid()&&{sample:true,parts,layout,title,meta,valid},title+'を出力',{preferA1Mini:true});
 const apply=(text,thenOpen)=>{
  const b=button(text,()=>scope.run(b,()=>applyProduction(scope,session,title,operation,valid,{operation,data,bodyNames,thenOpen})),thenOpen?'':'primary');
  return b;
 };
 const actions=row(apply('比較して設計に反映'));
 if(session.moved)actions.append(note('印刷用の部品構成が変わるため、反映すると末尾の印刷配置を解除して組立位置から作り直します。',true));
 if(guide)actions.append(apply('分割して組立説明書を開く',['guide',{split:operation.id}]));
 show(!guide);
 return card(row(...(guide?[assembly,print]:[]),plate),summary,actions,
  note('出力だけでも使えます。設計に反映すると新しい工程が追加されます。'),output.box);
}
