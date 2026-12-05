import {ribLayoutSettings} from './rib-auto-layout.js';
import {contactParameters} from './reinforcement-rib-safety-settings.js';
import {contactPatch} from './rib-layout-contact-edits.js';
import {sameRibColumn,sameRibContact} from './rib-contact-delete.js';
import {ribHeightLocked} from './rib-height-locks.js';
import {preserveIndividualRibParts} from './rib-individual-settings.js';
import {ribSurfaceSampler} from './rib-context-geometry.js';
import {ribRotate} from './rib-layout-controls.js';
import {spacedRibColumn} from './rib-column-spacing.js';
const near=(a,b)=>Math.abs(a-b)<.025,round=n=>Number(n.toFixed(6));

export function copyRibColumn(contacts,selected,sourceHeight){
 const rows=contacts.filter(c=>sameRibColumn(c,selected)&&c.ribFeatureId===selected.ribFeatureId);
 return validateRibColumnCopy({version:1,...sourceHeight!==undefined?{sourceHeight}:{},contacts:rows.map(c=>({height:c.localHeight,width:c.dimensions.contactWidth??c.dimensions.neckWidth??c.dimensions.width,thickness:c.dimensions.height}))});
}
export function validateRibColumnCopy(value){
 if(value?.version!==1||!Array.isArray(value.contacts)||!value.contacts.length||value.contacts.length>264)throw Error('コピーする列を選んでください。');
 const contacts=value.contacts.map(c=>{if(!c||!Number.isFinite(c.height)||c.height<=2||!Number.isFinite(c.width)||c.width<.3||c.width>3||!Number.isFinite(c.thickness)||c.thickness<.1||c.thickness>3)throw Error('コピーする高さ・幅・厚さを確認してください。');return {height:c.height,width:c.width,thickness:c.thickness};}).sort((a,b)=>a.height-b.height);
 if(contacts.some((c,i)=>i&&c.height-contacts[i-1].height<3.5-1e-6))throw Error('コピー元の横つなぎの間隔が狭すぎます。');
 if(value.sourceHeight!==undefined&&(!Number.isFinite(value.sourceHeight)||value.sourceHeight<=0))throw Error('コピー元の部品高さを確認してください。');
 return {version:1,...value.sourceHeight!==undefined?{sourceHeight:value.sourceHeight}:{},contacts};
}
export function commonRibLayerStep(profiles){
 const gcd=(a,b)=>{while(b){const t=a%b;a=b;b=t;}return a;};let step=0;
 for(const p of profiles.filter(p=>p.sizing==='print')){const n=Math.round(p.layerHeight*1e6);if(!Number.isSafeInteger(n)||n<=0)throw Error('積層ピッチを確認してください。');step=step?step/gcd(step,n)*n:n;if(!Number.isSafeInteger(step)||step>2e9)throw Error('同じ積層ピッチの横つなぎを選んで移動してください。');}
 return step/1e6;
}
export function uniformRibMoveDelta(raw,profiles,{allowZero=false}={}){
 if(!Number.isFinite(raw)||Math.abs(raw)>2000)throw Error('移動量は−2000～2000 mmで指定してください。');
 const step=commonRibLayerStep(profiles),delta=round(step?Math.round(raw/step)*step:raw);if(Math.abs(delta)<1e-6&&!allowZero)throw Error('0以外の移動量を指定してください。');return delta;
}
export function mappedRibColumn(copy,targetHeight,p,{basis='bottom',offset=0}={}){
 if(!['bottom','top','fit'].includes(basis))throw Error('貼り付けの高さ基準を選んでください。');
 if(!Number.isFinite(offset)||Math.abs(offset)>2000)throw Error('高さの補正は−2000～2000 mmで指定してください。');
 if(basis!=='bottom'&&!copy.sourceHeight)throw Error('元の列をコピーし直してください。');
 return copy.contacts.map(c=>{
  let height=(basis==='top'?c.height+targetHeight-copy.sourceHeight:basis==='fit'?c.height*targetHeight/copy.sourceHeight:c.height)+offset;
  // Legacy bottom-based copies retain their exact heights. Adapted copies use destination layers.
  if(p.sizing==='print'&&(basis!=='bottom'||offset!==0))height=Math.round(height/p.layerHeight)*p.layerHeight;
  return {...c,height:round(height)};
 });
}
export function ribTransferAction({input,analysis,history,selected,action},{partData,writePart,sceneRows,remember,sampler:sharedSampler}){
 const layout=input.type==='reinforcementRibLayout',chosen=action.contacts||[selected];
 if(!chosen.length||chosen.length>264)throw Error('変更する横つなぎを1～264本選んでください。');
 const editing=action.type==='editContacts',resizing=editing&&action.resize===true;
 if(editing&&action.resize!==undefined&&typeof action.resize!=='boolean')throw Error('寸法変更の設定を確認してください。');
 if(resizing&&(!Number.isFinite(action.width)||action.width<.3||action.width>3||!Number.isFinite(action.height)||action.height<.1||action.height>3))throw Error('接触幅は0.3～3 mm、厚さは0.1～3 mmで指定してください。');
 const lateral=editing?(action.tangentDelta??0):0;
 if(!Number.isFinite(lateral)||Math.abs(lateral)>2000)throw Error('横の移動量は−2000～2000 mmで指定してください。');
 const tangentDelta=round(lateral),spacing=action.type==='spacing';
 const dataByTarget=new Map([...new Set(chosen.map(c=>c.target))].map(target=>[target,partData(input,analysis,target)])),delta=['batchMove','editContacts'].includes(action.type)?uniformRibMoveDelta(action.delta??0,[...dataByTarget.values()].map(d=>d.p),{allowZero:resizing||tangentDelta!==0}):0,copy=action.type==='pasteColumn'?validateRibColumnCopy(action.copy):null;
 const next=structuredClone(input),before=[],after=[],rejected=[],profiles=[];if(!layout)preserveIndividualRibParts(next,input,analysis);
 let proposalCount=0,columnCount=0;
 const sampler=sharedSampler||ribSurfaceSampler(history,input);
 try{for(const [target,data]of dataByTarget){
  const {p}=data,original=data.rows,selection=chosen.filter(c=>c.target===target).map(c=>original.find(r=>sameRibContact(r,c)));
  if(selection.some(c=>!c)||new Set(selection).size!==selection.length)throw Error('横つなぎが変わりました。選び直してください。');
  const columns=[];for(const c of selection)if(!columns.some(col=>sameRibColumn(col[0],c)))columns.push(original.filter(r=>sameRibColumn(r,c)));
  columnCount+=columns.length;
  const affected=copy||spacing?columns.flat():selection,untouched=original.filter(c=>!affected.includes(c)),origins=structuredClone(p.columnOrigins||[]);
  for(const column of columns)remember(origins,column,p);
  const bounds=sampler.bounds(target),max=bounds[1][2]-bounds[0][2];
  if(resizing)profiles.push({material:p.material,nozzleDiameter:p.nozzleDiameter,layerHeight:p.layerHeight});
  const proposals=copy?columns.flatMap(col=>mappedRibColumn(copy,max,p,action).map(c=>({old:col[0],height:c.height,width:c.width,thickness:c.thickness}))):spacing?columns.flatMap(col=>spacedRibColumn(col,p,action.pitch).map(c=>({old:col.find(r=>r.localHeight===c.previousHeight)||col[0],height:c.localHeight}))):selection.map(c=>({old:c,height:round(c.localHeight+delta),...resizing?{width:action.width,thickness:action.height}:{}})),updated=[];
  proposalCount+=proposals.length;
  if(proposalCount>264||untouched.length+proposals.length>264)throw Error('一度に変更できる横つなぎと、各部品の横つなぎは264本までです。列を分けるか間隔を広げてください。');
  for(const proposal of proposals){
   const c=proposal.old,height=proposal.height,tangent=round(c.tangent+tangentDelta);let dimensions={...c.dimensions},ghost={...c,tangent,localHeight:height,previousHeight:height,heightLocked:false,bridge:{...c.bridge,origin:c.bridge.origin.map((v,i)=>v+(i===2?height-c.localHeight:(i===0?-c.bridge.direction[1]:c.bridge.direction[0])*tangentDelta))}};
   try{
    if(!copy&&!spacing&&(delta!==0||tangentDelta!==0)&&ribHeightLocked(p,c))throw Error('固定した横つなぎは移動できません。');
    if(copy||resizing){const q=contactParameters(p,contactPatch({...c,sourceDirection:p.direction},{contactWidth:proposal.width,contactHeight:proposal.thickness}));dimensions={...dimensions,width:q.tabWidth,contactWidth:q.neckWidth,neckWidth:q.neckWidth,height:q.tabHeight,layers:q.tabHeight/p.layerHeight};}
    ghost={...ghost,dimensions,bridge:{...ghost.bridge,height:dimensions.height,halfWidth:Math.max(1.54,dimensions.width+.45)/2}};
    if(height<=2||height+dimensions.height>max-2)throw Error('部品の上端・底面から2 mm以上離してください。');
    if([...untouched,...updated].some(r=>sameRibColumn(r,ghost)&&Math.abs(r.localHeight-height)<3.5-1e-6))throw Error('同じ列の接続から3.5 mm以上離してください。');
    if(tangentDelta!==0&&[...untouched,...updated].some(r=>r.side===c.side&&Math.abs(r.localHeight-height)<3.5-1e-6&&Math.abs(r.tangent-tangent)<(r.bridge.halfWidth+ghost.bridge.halfWidth)+.5))throw Error('横移動先の接続が近すぎます。横か高さを離してください。');
    const ref=sampler.at(target,p.direction,c.side,tangent,height,dimensions.height),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
    for(const f of [...p.protectedFaces,...layout?input.protectedFacesByTarget?.[target]||[]:[]])if(dot(f.normal,ref.normal)>.95&&Math.abs(dot(ref.point.map((v,i)=>v-f.point[i]),f.normal))<.2)throw Error('接触禁止面です。');
    if(p.protectedRegions.some(r=>Math.hypot(...r.point.map((v,i)=>v-ref.point[i]))<r.radius+dimensions.width/2))throw Error('接触禁止範囲です。');
    let point=ref.point;if(layout)point=ribRotate(point.map((v,i)=>v-data.placement.pivot[i]),data.placement.rotation).map((v,i)=>v+data.placement.position[i]);
    const origin=[point[0],point[1],point[2]-dimensions.height/2],end=c.bridge.end+c.bridge.direction.reduce((s,v,i)=>s+(c.bridge.origin[i]-origin[i])*v,0);
    if(end<=Math.max(.1,c.bridge.start)+.3)throw Error('接続先の壁までのすき間が足りません。');
    const angle=(p.direction+c.side*90)*Math.PI/180,anchor=[(bounds[0][0]+bounds[1][0])/2,(bounds[0][1]+bounds[1][1])/2,bounds[0][2]],surface=(ref.point[0]-anchor[0])*Math.cos(angle)+(ref.point[1]-anchor[1])*Math.sin(angle);
    ghost={...ghost,surface,exactSurface:true,bridge:{...ghost.bridge,origin,end},heightLocked:copy||spacing?affected.some(r=>sameRibColumn(r,ghost)&&Math.abs(r.localHeight-height)<1e-6&&ribHeightLocked(p,r)):delta===0&&tangentDelta===0&&ribHeightLocked(p,c)};updated.push(ghost);
   }catch(error){rejected.push({...ghost,reason:error.message});}
  }
  if(copy)for(const c of affected.filter(c=>ribHeightLocked(p,c)))if(!updated.some(r=>sameRibColumn(r,c)&&Math.abs(r.localHeight-c.localHeight)<1e-6))rejected.push({...c,reason:'貼り付け先に固定した高さがあります。'});
  before.push(...affected);after.push(...updated);
  if(!rejected.length)writePart(next,input,analysis,target,data,[...untouched,...updated],p,origins);
 }}finally{if(!sharedSampler)sampler.dispose();}
 const gaps=spacing?after.flatMap((c,i)=>{const previous=after.slice(0,i).filter(r=>sameRibColumn(r,c)).at(-1);return previous?[round(c.localHeight-previous.localHeight)]:[];}):[];
 const plan={type:action.type,delta,tangentDelta,columnCount,...spacing?{pitch:action.pitch,spacing:gaps.length?Math.max(...gaps):0}:{},worldSpace:true,reference:selected,before:sceneRows(before,analysis,layout),after:sceneRows(after,analysis,layout),rejected:sceneRows(rejected,analysis,layout),column:before.length,remaining:after.length,rows:after,profiles};
 if(rejected.length){const error=new Error(rejected.length+'か所を変更できません：'+rejected[0].reason);error.plan=plan;throw error;}
 return {input:layout?ribLayoutSettings(next):next,plan};
}
