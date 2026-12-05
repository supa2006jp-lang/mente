import {ribHeightLocked,individualHeightLocks} from './rib-height-locks.js';
import {layoutContactRows} from './rib-layout-contact-edits.js';
const shiftBox=(box,offset)=>box?.map(p=>p.map((v,i)=>v+offset[i]));
export function ribReviewIssues(analysis,{layout=false}={}){
 const rows=[],grouped=new Map();
 function add(row){const key=[row.code,row.plate,row.target,row.group,row.message].join('|');if(!grouped.has(key)){grouped.set(key,{...row,count:0,regions:[]});rows.push(grouped.get(key));}const item=grouped.get(key);item.count++;item.regions.push(...row.regions||[]);}
 for(const issue of analysis.checks?.issues||[]){const plate=layout?analysis.plates?.find(p=>p.index===(issue.plate??0)):null,g=plate?.groups?.[(issue.group||1)-1],part=analysis.parts?.find(p=>p.target===issue.target),offset=plate?.offset||[0,0,0],fallback=g?.bounds||part?.analysis.sourceBounds||(!layout?analysis.sourceBounds:null);
  add({...issue,plate:plate?.index,target:issue.target||g?.targets?.[0],regions:issue.bounds?[shiftBox(issue.bounds,offset)]:fallback?[shiftBox(fallback,offset)]:[],exact:!!issue.bounds});
 }
 if(layout){
  for(const tool of analysis.removal?.tools||[])if(!tool.clear){const offset=analysis.plates?.find(p=>p.index===(tool.plate||0))?.offset||[0,0,0];add({code:'tool-blocked',severity:'warning',message:'横つなぎを切る工具が通りません。',plate:tool.plate||0,group:tool.group,regions:tool.point?[shiftBox([tool.point.map(v=>v-2),tool.point.map(v=>v+2)],offset)]:[],exact:true});}
  for(const index of analysis.removal?.unresolved||[]){const row=analysis.removal.rows?.find(r=>r.index===index),plate=row?.plate??analysis.removal.pieces?.[index]?.plate??0,offset=analysis.plates?.find(p=>p.index===plate)?.offset||[0,0,0];add({code:'removal-blocked',severity:'warning',message:'切り離したリブを取り出せない可能性があります。',plate,regions:row?.at?.bounds?[shiftBox(row.at.bounds,offset)]:[],exact:!!row?.at?.bounds});}
  if(analysis.removal?.uncheckedTools)add({code:'tool-unchecked',severity:'warning',message:'工具の通り道が未確認の接続が '+analysis.removal.uncheckedTools+' か所あります。',regions:[],exact:false});
 }
 return rows;
}
export function ribIssueSetting(code,layout=false){
 if(/tool|removal/.test(code))return layout?'[name=toolJawWidth]':'[data-tool-check]';
 if(/bed|floating|below/.test(code))return layout?'[name=bedX]':'[data-check-settings]';
 if(/shared-both-sides/.test(code))return layout?'[name=sharedWallPlacement]':'[name=supportLayout]';
 if(/line-width/.test(code))return layout?'[data-profile]':'[name=lineWidth]';
 if(/lightweight|window/.test(code))return layout?'[name=sharedWallStyle]':'[name=wallStyle]';
 if(/contact|neck|layers|rounding/.test(code))return layout?'[data-part-settings]':'[data-contact-editor]';
 if(/source|root/.test(code))return layout?'[data-parts]':'[data-root-check]';
 return layout?'[data-results]':'[data-rib-repairs]';
}
export function ribHeightRows(analysis,spec,{layout=false}={}){
 const contacts=layout?layoutContactRows(analysis):(analysis.parts||[{target:spec.target,analysis}]).flatMap(part=>(part.analysis.contactDetails||[]).map(c=>({...c,target:part.target,plate:0})));
 const groups=new Map();for(const c of contacts){if(!c.point?.every(Number.isFinite)||!Number.isFinite(c.localHeight))continue;const key=(c.plate||0)+':'+c.target,offset=layout?(analysis.plates.find(p=>p.index===(c.plate||0))?.offset||[0,0,0]):[0,0,0];
  if(!groups.has(key))groups.set(key,{key,target:c.target,plate:c.plate||0,pitch:layout?(spec.partSettings?.[c.target]?.pitch??spec.rib.pitch):(spec.overrides?.[c.target]?.pitch??spec.pitch),contacts:[]});
  const placement=analysis.placements?.find(p=>p.id===c.target),part=analysis.parts?.find(p=>p.target===c.target)?.analysis||analysis,sourceHeight=layout?2*(placement?.platePosition||placement?.position||[])[2]:part.sourceBounds?.[1][2]-part.sourceBounds?.[0][2];
  groups.get(key).contacts.push({...c,heightLocked:ribHeightLocked(layout?{...spec.rib,...spec.partSettings?.[c.target],direction:placement?.sourceDirection}:{...spec,...spec.overrides?.[c.target],heightLocks:individualHeightLocks(spec,c.target),direction:part.direction??spec.direction},c),maxHeight:Number.isFinite(sourceHeight)?sourceHeight-2:undefined,bridge:c.bridge?{...c.bridge,origin:c.bridge.origin.map((v,i)=>v+offset[i])}:undefined,layerHeight:layout?spec.rib.layerHeight:(spec.overrides?.[c.target]?.layerHeight??spec.layerHeight),point:c.point.map((v,i)=>v+offset[i])});
 }
 return [...groups.values()].map(row=>({...row,sides:[...new Set(row.contacts.map(c=>c.side))].sort((a,b)=>a-b).map(side=>{const levels=[...new Set(row.contacts.filter(c=>c.side===side).map(c=>Number(c.localHeight.toFixed(4))))].sort((a,b)=>a-b);return {side,levels,gaps:levels.slice(1).map((v,i)=>v-levels[i])};})}));
}
