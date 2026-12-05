import {requireMovableRibHeight} from './rib-height-locks.js';
import {manualContactAt} from './rib-manual-contact.js';
import {layoutContactEligibility} from './rib-contact-candidates.js';
import {ribLayoutSettings} from './rib-auto-layout.js';
import {reinforcementRibSettings} from './reinforcement-rib-settings.js';
import {ribRotate} from './rib-layout-controls.js';

export function layoutContactRows(analysis){
 const ids=analysis.placements?.map(p=>p.id)||[...new Set(analysis.plates.flatMap(p=>p.groups.flatMap(g=>(g.contactDetails||[]).map(c=>c.target))))];
 return analysis.plates.flatMap(p=>{let i=0;return p.groups.flatMap((g,group)=>(g.contactDetails||[]).map(c=>({...c,plate:p.index,group,contactId:`P${p.index+1}-C${String(++i).padStart(2,'0')}`,partNumber:'B'+(ids.indexOf(c.target)+1)})));});
}
export function contactPatch(c,values){return {contactWidth:values.width===undefined?(c.dimensions.contactWidth??c.dimensions.neckWidth):null,contactHeight:values.layers===undefined?c.dimensions.height:null,width:c.dimensions.width,layers:Math.round(c.dimensions.layers),removal:c.dimensions.removal,cutOffset:c.dimensions.cutOffset,...values,direction:c.sourceDirection,side:c.side,height:c.localHeight,tangent:c.tangent};}
export function moveLayoutContact(input,analysis,contactId,height){
 const rows=layoutContactRows(analysis),c=rows.find(c=>c.contactId===contactId);if(!c||!Number.isFinite(height))throw Error('移動する接続と高さを確認してください。');
 requireMovableRibHeight({...input.rib,...input.partSettings?.[c.target],direction:c.sourceDirection},rows.filter(r=>r.target===c.target),c);
 const layer=input.rib.layerHeight,z=Number((Math.round(height/layer)*layer).toFixed(6));
 if(z<=2||rows.some(r=>r.target===c.target&&r.side===c.side&&Math.abs(r.localHeight-c.localHeight)>.025&&Math.abs(r.localHeight-z)<3.5))throw Error('底面から2 mmより上、他の接続から3.5 mm以上離してください。');
 const next=editLayoutContacts(input,analysis,rows.filter(r=>r.target===c.target).map(r=>({contactId:r.contactId,values:{}}))),p=next.partSettings[c.target];
 if(p.manualContacts)p.manualContacts=p.manualContacts.map(r=>r.side===c.side&&Math.abs(r.height-c.localHeight)<.025?{...r,height:z}:r);
 if(!p.manualContacts)p.sideLevels[c.side]=p.sideLevels[c.side].map(v=>Math.abs(v-c.localHeight)<.025?z:v).sort((a,b)=>a-b);p.contactOverrides=p.contactOverrides.map(v=>v.direction===c.sourceDirection&&v.side===c.side&&Math.abs(v.height-c.localHeight)<.025?{...v,height:z}:v);
 for(const r of rows.filter(r=>r.target===c.target&&r.side===c.side&&Math.abs(r.localHeight-c.localHeight)<.025&&r.preferred)){if(!Number.isInteger(r.preferredIndex)||!p.preferredContacts?.[r.preferredIndex])throw Error('この指定接続は再計算後に移動してください。');p.preferredContacts[r.preferredIndex].point[2]+=z-c.localHeight;}
 delete next.layoutReviews;return ribLayoutSettings(next);
}
export function addLayoutContact(input,analysis,target,ref){
 const candidate=layoutContactEligibility(input,analysis,target,ref);if(!candidate.ok)throw Error(candidate.message);
 const placement=analysis.placements.find(p=>p.id===target),rows=layoutContactRows(analysis).filter(c=>c.target===target);if(!placement?.supported||!rows.length)throw Error('補強されている部品の、壁へ向く側面を選んでください。');
 const q=reinforcementRibSettings({...input.rib,...input.partSettings?.[target],target,direction:placement.sourceDirection}),normal=ribRotate(ref.normal,(360-q.direction)%360),side=[normal[0],normal[1],-normal[0],-normal[1]].slice(0,analysis.reserved.find(g=>g.targets.includes(target)).targets.length>1?1:2).indexOf(Math.max(...[normal[0],normal[1],-normal[0],-normal[1]].slice(0,analysis.reserved.find(g=>g.targets.includes(target)).targets.length>1?1:2)));
 if(Math.hypot(normal[0],normal[1])<.7||[normal[0],normal[1],-normal[0],-normal[1]][side]<.5)throw Error('壁へ向く側面をクリックしてください。');
 const bottom=placement.pivot[2]-placement.position[2],z=Math.round((ref.point[2]-bottom-q.tabHeight/2)/q.layerHeight)*q.layerHeight;
 if(z<=2||rows.some(c=>c.side===side&&Math.abs(c.localHeight-z)<3.5))throw Error('底面から2 mmより上、既存の接続から高さを3.5 mm以上離してください。');
 const next=editLayoutContacts(input,analysis,rows.map(c=>({contactId:c.contactId,values:{}}))),p=next.partSettings[target];if(p.manualContacts)p.manualContacts.push(manualContactAt({...q,sides:analysis.reserved.find(g=>g.targets.includes(target)).targets.length>1?1:2},ref,[placement.pivot[0],placement.pivot[1],bottom]));else p.preferredContacts=[...(p.preferredContacts||[]),structuredClone(ref)];delete next.layoutReviews;return ribLayoutSettings(next);
}
export function editLayoutContacts(input,analysis,changes){
 const next=structuredClone(input),rows=layoutContactRows(analysis);next.partSettings??={};
 if(!changes.length)throw Error('変更する接続を選んでください。');
 for(const {contactId,values}of changes){
  const c=rows.find(c=>c.contactId===contactId);if(!c)throw Error('接続が変わりました。選び直してください。');
  const patch=contactPatch(c,values),old=next.partSettings[c.target]||{};
  const validated=reinforcementRibSettings({...input.rib,...old,target:c.target,contactOverrides:[patch]}).contactOverrides[0];
  const same=v=>['direction','side','height','tangent'].every(k=>Math.abs(v[k]-validated[k])<.025),sideLevels=structuredClone(old.manualContacts?{}:old.sideLevels||{});
  for(const row of (old.manualContacts?[]:rows.filter(r=>r.target===c.target))){const levels=sideLevels[row.side]??=[];if(!levels.some(z=>Math.abs(z-row.localHeight)<.025))levels.push(row.localHeight);levels.sort((a,b)=>a-b);}
  next.partSettings[c.target]={...old,sourceDirection:c.sourceDirection,supportMode:'independent',sideLevels,contactOverrides:[...(old.contactOverrides||[]).filter(v=>!same(v)),validated]};
 }
 next.locks=analysis.reserved.map(g=>({targets:g.targets,center:g.center,rotation:g.rotation,facing:g.facing,spacing:g.spacing,plate:g.plate||0}));
 return ribLayoutSettings(next);
}
export function layoutGcodeRepairs(input,analysis,review){
 if(!review?.result?.confirmed||!review.result.complete)throw Error('位置を確認し、未対応命令のないG-codeを再照合してください。');
 const rows=layoutContactRows(analysis).filter(c=>c.plate===review.plate);
 if(rows.length!==review.result.contacts.length)throw Error('接続数が変わりました。再照合してください。');
 const changes=[];
 rows.forEach((c,i)=>{const r=review.result.contacts[i];if(r.target!==undefined&&r.target!==c.target||!r.point||r.point.some((v,j)=>Math.abs(v-c.point[j])>1e-5))throw Error('接続の位置が変わりました。再照合してください。');if(r.connection?.status!=='disconnected')return;
  const width=Math.min(6,Math.round((c.dimensions.width+input.rib.lineWidth)*1000)/1000),layers=Math.min(12,Math.floor(3/input.rib.layerHeight),c.dimensions.layers+1);
  if(width>c.dimensions.width||layers>c.dimensions.layers)changes.push({contactId:c.contactId,values:{width,layers},before:c.dimensions,target:c.target});
 });
 if(!changes.length)throw Error('修正可能な途切れはありません。未確認の接続は再照合してください。');
 return {changes,input:editLayoutContacts(input,analysis,changes)};
}
