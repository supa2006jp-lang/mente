import {reinforcementRibSettings} from './reinforcement-rib-settings.js';
import {contactParameters} from './reinforcement-rib-safety-settings.js';
import {ribLayoutSettings} from './rib-auto-layout.js';
import {layoutContactRows,contactPatch} from './rib-layout-contact-edits.js';
import {changeIndividualRibColumn,changeLayoutRibColumn,sameRibColumn,sameRibContact} from './rib-contact-delete.js';
import {heightLock,ribHeightLocked,pinnedRibColumn,individualHeightLocks} from './rib-height-locks.js';
import {preserveIndividualRibParts} from './rib-individual-settings.js';
import {addRibAtReference} from './rib-direct-add.js';
import {ribSurfaceSampler} from './rib-context-geometry.js';
import {ribRotate} from './rib-layout-controls.js';
import {ribTransferAction,copyRibColumn} from './rib-transfer-actions.js';
import {ribHeightCandidates} from './rib-height-candidates.js';
const near=(a,b)=>Math.abs(a-b)<.025;
const round=n=>Number(n.toFixed(6));

function partData(input,analysis,target){
 const layout=input.type==='reinforcementRibLayout',placement=analysis.placements?.find(p=>p.id===target),part=analysis.parts?.find(p=>p.target===target)?.analysis||analysis;
 const old=layout?input.partSettings?.[target]:input.overrides?.[target],p=reinforcementRibSettings({...layout?input.rib:input,...old,target,direction:layout?placement.sourceDirection:part.direction??input.direction,...!layout?{heightLocks:individualHeightLocks(input,target)}:{}});
 const rows=layout?layoutContactRows(analysis).filter(c=>c.target===target):(part.contactDetails||[]).map(c=>({...c,target,plate:0}));
 return {layout,placement,part,old,p,rows};
}
function writePart(next,input,analysis,target,data,rows,p,origins){
 if(!rows.length)throw Error('最後の横つなぎは削除できません。補強全体を外す場合は「補強だけ取り除く」を使ってください。');
 const patch={direction:p.direction,sides:p.sides,supportMode:'independent',sideLevels:{},manualContacts:rows.map(c=>({side:c.side,height:c.localHeight,tangent:c.tangent,...c.exactSurface?{surface:c.surface}:{}})),contactOverrides:rows.map(c=>contactPatch({...c,sourceDirection:p.direction},{contactHeight:c.dimensions.height,layers:Math.max(1,Math.min(12,Math.round(c.dimensions.layers)))})),heightLocks:p.heightLocks,columnOrigins:origins};
 reinforcementRibSettings({...p,...patch});
 if(data.layout){next.partSettings??={};next.partSettings[target]={...data.old,...patch,sourceDirection:p.direction};next.locks=analysis.reserved.map(g=>({targets:g.targets,center:g.center,rotation:g.rotation,facing:g.facing,spacing:g.spacing,plate:g.plate||0}));delete next.layoutReviews;}
 else{next.autoDirection=false;if(next.targets?.length){next.overrides??={};next.overrides[target]={...next.overrides[target],...patch};}if(next.target===target||!next.targets)Object.assign(next,patch);delete next.gcodeReview;}
}
function sceneRows(rows,analysis,layout){return rows.map(c=>{const offset=layout?analysis.plates.find(p=>p.index===(c.plate||0))?.offset||[0,0,0]:[0,0,0];return {...c,bridge:{...c.bridge,origin:c.bridge.origin.map((v,i)=>v+offset[i])}};});}
function equalSurvivors(rows,p){
 if(rows.length<2)return rows.map(c=>({...c,previousHeight:c.localHeight}));
 rows=[...rows].sort((a,b)=>a.localHeight-b.localHeight);const lo=rows[0].localHeight,hi=rows.at(-1).localHeight,pinned=pinnedRibColumn(rows,rows.length,lo,hi,p);if(pinned)return pinned;
 const layer=p.layerHeight,step=Math.floor((hi-lo)/(rows.length-1)/layer+1e-6)*layer;if(step<3.5-1e-6)throw Error('残る横つなぎを3.5 mm以上離せません。');
 const start=Math.round((lo+(hi-lo-step*(rows.length-1))/2)/layer)*layer;
 return rows.map((c,i)=>({...c,previousHeight:c.localHeight,localHeight:round(start+i*step)}));
}
function remember(origins,column,p){if(!column.length||origins.some(o=>o.direction===p.direction&&o.side===column[0].side&&near(o.tangent,column[0].tangent)))return;origins.push({direction:p.direction,side:column[0].side,tangent:column[0].tangent,contacts:column.map(c=>({...contactPatch({...c,sourceDirection:p.direction},{}),surface:c.surface,span:c.span}))});}
function mirroredGhost(c,p,data){
 const side=(c.side+2)%4,tangent=-c.tangent,angle=(c.angle??p.direction+c.side*90)+180,rad=angle*Math.PI/180,anchor=c.anchor,surface=c.surface,origin=[anchor[0]+surface*Math.cos(rad)-tangent*Math.sin(rad),anchor[1]+surface*Math.sin(rad)+tangent*Math.cos(rad),anchor[2]+c.localHeight];
 return {...c,side,tangent,angle:angle%360,heightLocked:false,previousHeight:c.localHeight,bridge:{...c.bridge,origin,direction:[Math.cos(rad),Math.sin(rad)]}};
}

export function ribContextAction({input,analysis,history,selected,action}){
 if(action.type==='heightSearch')return ribHeightCandidates({input,analysis,history,selected,action},{partData,writePart,sceneRows,remember});
 if(action.type==='copyColumn'){
  const sampler=ribSurfaceSampler(history,input);try{const bounds=sampler.bounds(selected.target),data=partData(input,analysis,selected.target);return {copy:copyRibColumn(data.rows,{...selected,ribFeatureId:undefined},bounds[1][2]-bounds[0][2])};}finally{sampler.dispose();}
 }
 if(['batchMove','pasteColumn','editContacts','spacing'].includes(action.type))return ribTransferAction({input,analysis,history,selected,action},{partData,writePart,sceneRows,remember});
 const layout=input.type==='reinforcementRibLayout';
 if(action.type==='add'){
  const data=partData(input,analysis,selected.target);let ref=selected.addReference;
  if(action.height!==undefined){if(!Number.isFinite(action.height))throw Error('高さを数値で指定してください。');const height=data.p.sizing==='print'?round(Math.round(action.height/data.p.layerHeight)*data.p.layerHeight):action.height,sampler=ribSurfaceSampler(history,input);try{ref=sampler.at(selected.target,data.p.direction,selected.side,selected.tangent,height,data.p.tabHeight);}finally{sampler.dispose();}}
  const result=addRibAtReference(input,analysis,selected.target,ref);result.plan={...result.plan,worldSpace:true,after:sceneRows(result.plan.after,analysis,layout)};return result;
 }
 if(!['batchDelete','batchPin','size','mirror'].includes(action.type))return (layout?changeLayoutRibColumn:changeIndividualRibColumn)(input,analysis,selected,action);
 const chosen=action.contacts||[selected];if(!chosen.length||chosen.length>264)throw Error('変更する横つなぎを選んでください。');
 const next=structuredClone(input),before=[],after=[],removed=[],rejected=[],profiles=[];if(!layout)preserveIndividualRibParts(next,input,analysis);
 const sampler=action.type==='mirror'?ribSurfaceSampler(history,input):null;
 try{for(const target of new Set(chosen.map(c=>c.target))){
  const data=partData(input,analysis,target),{p}=data,original=data.rows,selection=chosen.filter(c=>c.target===target).map(c=>original.find(r=>sameRibContact(r,c)));
  if(selection.some(c=>!c)||new Set(selection).size!==selection.length)throw Error('横つなぎが変わりました。選び直してください。');
  let rows=[...original],origins=structuredClone(p.columnOrigins||[]);
  if(action.type==='batchPin'){
   if(typeof action.pinned!=='boolean')throw Error('固定の状態を確認してください。');
   for(const c of selection){p.heightLocks=p.heightLocks.filter(r=>!(r.direction===p.direction&&r.side===c.side&&near(r.height,c.localHeight)&&near(r.tangent,c.tangent)));if(action.pinned)p.heightLocks.push(heightLock(c,p.direction));}
   before.push(...selection);after.push(...selection.map(c=>({...c,heightLocked:action.pinned})));
  }else if(action.type==='batchDelete'){
   if(selection.some(c=>ribHeightLocked(p,c)))throw Error('固定した横つなぎが含まれています。固定を解除するか選択から外してください。');
   const columns=[];for(const c of selection)if(!columns.some(col=>sameRibColumn(col[0],c)))columns.push(original.filter(r=>sameRibColumn(r,c)));
   for(const column of columns){const survivors=column.filter(c=>!selection.includes(c)),updated=equalSurvivors(survivors,p);remember(origins,column,p);rows=[...rows.filter(c=>!column.includes(c)),...updated];before.push(...column);after.push(...updated);removed.push(...column.filter(c=>selection.includes(c)));}
  }else if(action.type==='size'){
   profiles.push({material:p.material,nozzleDiameter:p.nozzleDiameter,layerHeight:p.layerHeight});
   const {width,height}=action;if(!Number.isFinite(width)||width<.3||width>3||!Number.isFinite(height)||height<.1||height>3)throw Error('接触幅は0.3～3 mm、厚さは0.1～3 mmで指定してください。');
   for(const c of selection){const patch=contactPatch({...c,sourceDirection:p.direction},{contactWidth:width,contactHeight:height}),q=contactParameters(p,patch),dimensions={...c.dimensions,width:q.tabWidth,contactWidth:q.neckWidth,neckWidth:q.neckWidth,height:q.tabHeight,layers:q.tabHeight/p.layerHeight},updated={...c,dimensions,bridge:{...c.bridge,height:q.tabHeight,halfWidth:Math.max(1.54,q.tabWidth+.45)/2}};rows=rows.map(r=>r===c?updated:r);before.push(c);after.push(updated);}
  }else if(action.type==='mirror'){
   const source=original.filter(c=>sameRibColumn(c,selection[0])),side=(selection[0].side+2)%4,tangent=-selection[0].tangent,destination=original.filter(c=>c.side===side&&near(c.tangent,tangent)),copied=[];
   for(const c of source){let ghost=mirroredGhost(c,p,data);try{
    if(layout&&!original.some(r=>r.side===side)||!layout&&p.supportLayout==='shared'&&side>=p.sides)throw Error('反対側に支持壁がありません。この配置ではコピーできません。');
    const ref=sampler.at(target,p.direction,side,tangent,c.localHeight,c.dimensions.height),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
    for(const f of [...p.protectedFaces,...layout?input.protectedFacesByTarget?.[target]||[]:[]])if(dot(f.normal,ref.normal)>.95&&Math.abs(dot(ref.point.map((v,i)=>v-f.point[i]),f.normal))<.2)throw Error('接触禁止面です。');
    if(p.protectedRegions.some(r=>Math.hypot(...r.point.map((v,i)=>v-ref.point[i]))<r.radius+c.dimensions.width/2))throw Error('接触禁止範囲です。');
    let point=ref.point;if(layout)point=ribRotate(point.map((v,i)=>v-data.placement.pivot[i]),data.placement.rotation).map((v,i)=>v+data.placement.position[i]);
    const old=destination.find(r=>near(r.localHeight,c.localHeight));ghost={...ghost,bridge:{...ghost.bridge,origin:[point[0],point[1],point[2]-c.dimensions.height/2]},heightLocked:old?ribHeightLocked(p,old):false};copied.push(ghost);
   }catch(error){rejected.push({...ghost,reason:error.message});}}
   for(const c of destination.filter(c=>ribHeightLocked(p,c)))if(!copied.some(r=>sameRibContact(r,c)))rejected.push({...c,reason:'コピー先に固定した高さがあります。'});
   remember(origins,destination,p);rows=[...rows.filter(c=>!destination.includes(c)),...copied];p.sides=Math.max(p.sides,side+1);before.push(...destination);after.push(...copied);
  }
  writePart(next,input,analysis,target,data,rows,p,origins);
 }
 }finally{sampler?.dispose();}
 const plan={type:action.type,worldSpace:true,reference:selected,before:sceneRows(before,analysis,layout),after:sceneRows(after,analysis,layout),removedRows:sceneRows(removed,analysis,layout),rejected:sceneRows(rejected,analysis,layout),column:before.length,remaining:after.length,rows:after,profiles};
 if(rejected.length){const error=new Error(rejected.length+'か所に接続できません：'+rejected[0].reason);error.plan=plan;throw error;}
 return {input:layout?ribLayoutSettings(next):next,plan};
}
