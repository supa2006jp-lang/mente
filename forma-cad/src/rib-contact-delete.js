import {preserveIndividualRibParts} from './rib-individual-settings.js';
import {ribHeightLocked,heightLock,pinnedRibColumn,individualHeightLocks} from './rib-height-locks.js';
import {reinforcementRibSettings} from './reinforcement-rib-settings.js';
import {ribLayoutSettings} from './rib-auto-layout.js';
import {layoutContactRows,contactPatch} from './rib-layout-contact-edits.js';
const near=(a,b)=>Math.abs(a-b)<.025;
export const sameRibColumn=(a,b)=>a.target===b.target&&(a.plate??0)===(b.plate??0)&&a.side===b.side&&near(a.tangent,b.tangent);
export function sameRibContact(a,b){return a.target===b.target&&(a.plate??0)===(b.plate??0)&&a.side===b.side&&near(a.localHeight,b.localHeight)&&near(a.tangent,b.tangent);}
// Preserve the surviving column's end positions. Quantise the step, not each
// gap separately, so deleting an end does not put a new contact back there.
export function equalRibColumn(contacts,selected,layer=.1){
 const found=contacts.find(c=>sameRibContact(c,selected));if(!found)throw Error('横つなぎが変わりました。選び直してください。');
 const column=contacts.filter(c=>c.target===found.target&&(c.plate??0)===(found.plate??0)&&c.side===found.side&&near(c.tangent,found.tangent)).sort((a,b)=>a.localHeight-b.localHeight),remaining=column.filter(c=>c!==found),low=remaining[0]?.localHeight??found.localHeight,high=remaining.at(-1)?.localHeight??found.localHeight;
 const step=remaining.length>1?Math.floor((high-low)/(remaining.length-1)/layer+1e-6)*layer:0;
 if(remaining.length>1&&step<3.5-1e-6)throw Error('残る横つなぎの間隔を3.5 mm以上にできません。');
 const start=remaining.length>1?Math.round((low+(high-low-step*(remaining.length-1))/2)/layer)*layer:Math.round((low+high)/2/layer)*layer;
 const changed=new Map(remaining.map((c,i)=>[c,Number((start+i*step).toFixed(6))]));
 return {removed:found,column:column.length,remaining:remaining.length,spacing:step,rows:contacts.filter(c=>c!==found).map(c=>({...c,localHeight:changed.get(c)??c.localHeight,previousHeight:c.localHeight}))};
}
export function ribColumnOrigins(input,selected,layout=false){const p=layout?input.partSettings?.[selected.target]:input.overrides?.[selected.target]||input;return p?.columnOrigins||[];}
export function ribColumnPlan(rows,selected,action={type:'delete'},p={}){
 const column=rows.filter(c=>sameRibColumn(c,selected)).sort((a,b)=>a.localHeight-b.localHeight),layer=p.layerHeight||selected.layerHeight||.1,origins=p.columnOrigins||[];
 if(action.type==='delete'){
  if(ribHeightLocked(p,selected))throw Error('固定した横つなぎは削除できません。先に固定を解除してください。');
  const result=equalRibColumn(rows,selected,layer),survivors=column.filter(c=>!sameRibContact(c,selected)),after=survivors.length?pinnedRibColumn(survivors,survivors.length,survivors[0].localHeight,survivors.at(-1).localHeight,p):null;
  return {...result,before:column,type:'delete',...(after?{after,spacing:undefined,rows:[...rows.filter(c=>!sameRibColumn(c,selected)),...after]}:{})};
 }
 if(!column.length)throw Error('横つなぎを選び直してください。');
 if(action.type==='pin'){if(!rows.some(c=>sameRibContact(c,selected)))throw Error('横つなぎを選び直してください。');if(typeof action.pinned!=='boolean')throw Error('固定の状態を確認してください。');return {type:'pin',before:column,after:column,column:column.length,remaining:column.length,rows};}
 if(action.type==='count'){
  const n=Number(action.count);if(!Number.isInteger(n)||n<1||n>264||rows.length-column.length+n>264)throw Error('本数は1〜264本で指定してください。');
  const saved=origins.find(o=>o.side===selected.side&&near(o.tangent,selected.tangent)&&o.direction===p.direction),heights=column.length>1?column.map(c=>c.localHeight):saved?.contacts.map(c=>c.height)||[column[0].localHeight];
  const lo=Math.min(...heights),hi=Math.max(...heights),step=n>1?Math.floor((hi-lo)/(n-1)/layer+1e-6)*layer:0;
  if(n>1&&step<3.5-1e-6)throw Error('この範囲では本数が多すぎます。横つなぎを3.5 mm以上離してください。');
  const pinned=pinnedRibColumn(column,n,lo,hi,p);if(pinned)return {type:'count',before:column,after:pinned,column:column.length,remaining:n,rows:[...rows.filter(c=>!sameRibColumn(c,selected)),...pinned]};
  const start=Math.round((lo+(hi-lo-step*(n-1))/2)/layer)*layer;
  const after=Array.from({length:n},(_,i)=>{const height=Number((start+i*step).toFixed(6)),source=column[Math.min(column.length-1,Math.round(i*(column.length-1)/Math.max(1,n-1)))];return {...source,previousHeight:source.localHeight,localHeight:height};});
  return {type:'count',before:column,after,column:column.length,remaining:n,spacing:step,rows:[...rows.filter(c=>!sameRibColumn(c,selected)),...after]};
 }
 if(action.type==='restore'){
  const original=origins.find(o=>o.side===(action.side??selected.side)&&near(o.tangent,action.tangent??selected.tangent)&&o.direction===p.direction);if(!original)throw Error('この列には復元する配置がありません。');
  const key={...selected,side:original.side,tangent:original.tangent},before=rows.filter(c=>sameRibColumn(c,key)),template=before[0]||rows.find(c=>c.side===key.side)||selected,angle=(template.angle||0)+(key.side-template.side)*90,rad=angle*Math.PI/180,anchor=template.anchor;
  const after=original.contacts.map(c=>{const dimensions={width:c.width,contactWidth:c.contactWidth,neckWidth:c.contactWidth??c.width,height:c.contactHeight??c.layers*layer,layers:c.layers,removal:c.removal,cutOffset:c.cutOffset},surface=c.surface??template.surface,span=c.span??template.span,bridge={origin:[anchor[0]+surface*Math.cos(rad)-key.tangent*Math.sin(rad),anchor[1]+surface*Math.sin(rad)+key.tangent*Math.cos(rad),anchor[2]+c.height],direction:[Math.cos(rad),Math.sin(rad)],start:-.25,end:span+.2,halfWidth:Math.max(1.54,c.width+.45)/2,height:dimensions.height};return {...template,side:key.side,tangent:key.tangent,angle,localHeight:c.height,previousHeight:c.height,dimensions,surface,span,bridge};});
  for(const c of before.filter(c=>ribHeightLocked(p,c)))if(!after.some(r=>sameRibContact(r,c)))throw Error('元の列には固定した位置がありません。固定を解除してから戻してください。');
  return {type:'restore',origin:original,before,after,column:before.length,remaining:after.length,rows:[...rows.filter(c=>!sameRibColumn(c,key)),...after]};
 }
 throw Error('横つなぎの操作を確認してください。');
}
function patchFor(rows,p,selected,action){
 const plan=ribColumnPlan(rows,selected,action,p),kept=plan.rows;plan.reference=selected;
 if(!kept.length)throw Error('最後の横つなぎです。補強全体を外す場合は「補強だけ取り除く」を使ってください。');
 let columnOrigins=structuredClone(p.columnOrigins||[]);const matches=o=>o.direction===p.direction&&o.side===selected.side&&near(o.tangent,selected.tangent);
 if(action.type==='restore')columnOrigins=columnOrigins.filter(o=>o.side!==plan.origin.side||!near(o.tangent,plan.origin.tangent)||o.direction!==plan.origin.direction);
 else if(action.type!=='pin'&&!columnOrigins.some(matches))columnOrigins.push({direction:p.direction,side:selected.side,tangent:selected.tangent,contacts:plan.before.map(c=>({...contactPatch({...c,sourceDirection:p.direction},{}),surface:c.surface,span:c.span}))});
 // Material and contact dimensions follow the surviving physical connections.
 let heightLocks=structuredClone(p.heightLocks||[]);if(action.type==='pin'){heightLocks=heightLocks.filter(r=>!sameRibContact({...selected,side:r.side,tangent:r.tangent,localHeight:r.height},selected)||r.direction!==p.direction);if(action.pinned)heightLocks.push(heightLock(selected,p.direction));}
 const contactOverrides=kept.map(c=>contactPatch({...c,sourceDirection:p.direction},{}));
 return {plan,patch:{direction:p.direction,supportMode:'independent',sideLevels:{},manualContacts:kept.map(c=>({side:c.side,height:c.localHeight,tangent:c.tangent})),contactOverrides,columnOrigins,heightLocks}};
}
export function changeIndividualRibColumn(input,analysis,selected,action={type:'delete'}){
 const next=structuredClone(input),a=analysis.parts?.find(p=>p.target===selected.target)?.analysis||analysis,p=reinforcementRibSettings({...input,...input.overrides?.[selected.target],target:selected.target,heightLocks:individualHeightLocks(input,selected.target),direction:a.direction??input.direction}),rows=(a.contactDetails||[]).map(c=>({...c,target:selected.target,plate:0}));
 const {patch,plan}=patchFor(rows,p,selected,action);next.autoDirection=false;preserveIndividualRibParts(next,input,analysis);
 if(next.targets?.length){next.overrides??={};for(const part of analysis.parts||[])next.overrides[part.target]={...next.overrides[part.target],direction:part.analysis.direction};next.overrides[selected.target]={...next.overrides[selected.target],...patch};}if(next.target===selected.target||!next.targets)Object.assign(next,patch);delete next.gcodeReview;return {input:next,plan};
}
export function changeLayoutRibColumn(input,analysis,selected,action={type:'delete'}){
 const rows=layoutContactRows(analysis).filter(c=>c.target===selected.target&&(c.plate??0)===(selected.plate??0)),c=rows.find(c=>sameRibContact(c,selected));if(!c)throw Error('横つなぎを選び直してください。');
 const next=structuredClone(input),old=next.partSettings?.[c.target]||{},p=reinforcementRibSettings({...input.rib,...old,target:c.target,direction:c.sourceDirection}),{patch,plan}=patchFor(rows,p,c,action);
 next.partSettings??={};next.partSettings[c.target]={...old,...patch,sourceDirection:c.sourceDirection};next.locks=analysis.reserved.map(g=>({targets:g.targets,center:g.center,rotation:g.rotation,facing:g.facing,spacing:g.spacing,plate:g.plate||0}));delete next.layoutReviews;return {input:ribLayoutSettings(next),plan};
}
export const deleteIndividualRibContact=(input,analysis,selected)=>changeIndividualRibColumn(input,analysis,selected);
export const deleteLayoutRibContact=(input,analysis,selected)=>changeLayoutRibColumn(input,analysis,selected);
