import {requireMovableRibHeight,individualHeightLocks} from './rib-height-locks.js';
// Screen-space placement and edits are kept independent of the rendering loop.
export function ribFreeRect(canvas,panel){
 const r={left:canvas.left+12,top:canvas.top+12,right:canvas.right-12,bottom:canvas.bottom-12};
 if(panel&&panel.bottom>r.top&&panel.top<r.bottom&&panel.right>r.left&&panel.left<r.right){
  const left=panel.left-r.left,right=r.right-panel.right;
  if(Math.max(left,right)>0){if(left>=right)r.right=Math.max(r.left,panel.left-14);else r.left=Math.min(r.right,panel.right+14);}
  else if(panel.top-r.top>0)r.bottom=panel.top-12;
  else r.right=r.left;
 }
 return {...r,width:Math.max(1,r.right-r.left),height:Math.max(1,r.bottom-r.top)};
}
export function ribLabelPositions(points,rect,limit=18){
 const placed=[],width=104,height=27;
 for(const p of [...points].sort((a,b)=>(b.priority||0)-(a.priority||0)||Number(a.behind)-Number(b.behind)||a.y-b.y)){
  if(placed.length>=limit||p.x<rect.left||p.x>rect.right||p.y<rect.top||p.y>rect.bottom)continue;
  for(const [dx,dy]of [[12,-14],[12,16],[-width-12,-14],[-width-12,16],[12,-45],[-width-12,-45]]){
   const x=p.x+dx,y=p.y+dy;
   if(x<rect.left||x+width>rect.right||y<rect.top||y+height>rect.bottom||placed.some(q=>x<q.x+width+5&&x+width+5>q.x&&y<q.y+height+4&&y+height+4>q.y))continue;
   placed.push({...p,x,y,width,height,anchor:[p.x,p.y]});break;
  }
 }
 return placed;
}
export const ribIssueKey=i=>[i.code,i.plate??0,i.target||'',i.group||''].join('|');
export function ribReviewMetric(analysis,issues){return {errors:issues.filter(i=>i.severity==='error').reduce((n,i)=>n+i.count,0),warnings:issues.filter(i=>i.severity!=='error').reduce((n,i)=>n+i.count,0),volume:Number.isFinite(analysis.materialVolume)?analysis.materialVolume:null};}
export function ribMetricText(m){return '要修正 '+m.errors+'・要確認 '+m.warnings+(m.volume===null?'':' ／ リブ体積 '+(m.volume/1000).toFixed(2)+' cm³');}
export function ribRepairSpecs(input,issue,{layout=false}={}){
 const rows=[],add=(label,patch,rib=false)=>{const spec=structuredClone(input);if(layout){if(rib)spec.rib={...spec.rib,...patch};else Object.assign(spec,patch);delete spec.layoutReviews;}else if(spec.targets?.length){const targets=issue.target?[issue.target]:spec.targets;spec.overrides??={};for(const target of targets)spec.overrides[target]={...spec.overrides[target],...patch};if(!issue.target||issue.target===spec.target)Object.assign(spec,patch);delete spec.gcodeReview;}else Object.assign(spec,patch);if(JSON.stringify(spec)!==JSON.stringify(input))rows.push({label,spec});};
 const code=issue.code,p=layout?input.rib:{...input,...input.overrides?.[issue.target]};
 if(/shared-both-sides/.test(code))add(layout?'共有壁の片側に並べる':'部品ごとに補強する',layout?{sharedWallPlacement:'oneSide'}:{supportLayout:'individual'});
 else if(/lightweight|window/.test(code))add('窓のない壁を試す',layout?{sharedWallStyle:'solid'}:{wallStyle:'solid'});
 else if(/tool|removal/.test(code))add('部品と壁の間隔を1 mm広げる',{gap:Math.min(15,p.gap+1)},layout);
 else if(/thin-neck|few-layers/.test(code))add('横つなぎを2線・3層以上にする',{sizing:'print',lines:Math.max(2,p.lines),layers:Math.max(3,p.layers)},layout);
 else if(/bed-contact/.test(code))add('足を1 mm広げる',{footWidth:Math.min(12,p.footWidth+1)},layout);
 return rows;
}
export function moveIndividualRibContact(spec,analysis,contact,height){
 const next=structuredClone(spec),part=analysis.parts?.find(p=>p.target===contact.target)?.analysis||analysis,p={...next,...next.overrides?.[contact.target],heightLocks:individualHeightLocks(next,contact.target)},rows=part.contactDetails||[],c=rows.find(r=>r.side===contact.side&&Math.abs(r.localHeight-contact.localHeight)<.025&&Math.abs(r.tangent-contact.tangent)<.025);
 if(!c||!Number.isFinite(height))throw Error('接続が変わっています。計算後に選び直してください。');
 requireMovableRibHeight({...p,direction:part.direction??p.direction},rows,c);
 const z=Number((Math.round(height/p.layerHeight)*p.layerHeight).toFixed(6)),max=part.sourceBounds[1][2]-part.sourceBounds[0][2]-2;
 if(z<=2||z>=max||rows.some(r=>r.side===c.side&&Math.abs(r.localHeight-c.localHeight)>.025&&Math.abs(r.localHeight-z)<3.5))throw Error('底面・上端から2 mm以上、他の段から3.5 mm以上離してください。');
 const sideLevels={};for(const r of rows){const list=sideLevels[r.side]??=[];const v=r.side===c.side&&Math.abs(r.localHeight-c.localHeight)<.025?z:r.localHeight;if(!list.some(n=>Math.abs(n-v)<.025))list.push(v);}Object.values(sideLevels).forEach(a=>a.sort((a,b)=>a-b));
 const contactOverrides=(p.contactOverrides||[]).map(r=>r.side===c.side&&Math.abs(r.height-c.localHeight)<.025?{...r,height:z}:r),preferredContacts=structuredClone(p.preferredContacts||[]);
 for(const r of rows.filter(r=>r.side===c.side&&Math.abs(r.localHeight-c.localHeight)<.025&&r.preferred)){if(!preferredContacts[r.preferredIndex])throw Error('指定接続を選び直してください。');preferredContacts[r.preferredIndex].point[2]+=z-c.localHeight;}
 const manualContacts=p.manualContacts?.map(r=>r.side===c.side&&Math.abs(r.height-c.localHeight)<.025?{...r,height:z}:r)??null;const patch={direction:part.direction??p.direction,supportMode:'independent',sideLevels:manualContacts?{}:sideLevels,contactOverrides,preferredContacts,manualContacts};
 if(next.targets?.length){next.overrides??={};next.overrides[contact.target]={...next.overrides[contact.target],...patch};}if(next.target===contact.target||!next.targets)Object.assign(next,patch);delete next.gcodeReview;return next;
}
