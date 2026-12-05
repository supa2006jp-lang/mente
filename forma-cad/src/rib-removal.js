import {captureReleaseLayout} from './rib-release-plan.js';
const types=new Set(['reinforcementRibSupport','reinforcementRibLayout']);
export function ribRemovalTargets(feature){const spec=feature.spec;return [...new Set(spec.type==='reinforcementRibLayout'?(spec.supportTargets??feature.analysis?.placements?.filter(p=>p.supported).map(p=>p.id)??spec.targets):(spec.targets||[spec.target]))].filter(Boolean);}
export function planRibRemoval(features,feature,selected=ribRemovalTargets(feature)){
 const start=features.indexOf(feature);if(start<0||!types.has(feature.spec?.type))throw Error('解除する補強工程を選び直してください。');
 const allTargets=ribRemovalTargets(feature),targets=[...new Set(selected)],remaining=allTargets.filter(id=>!targets.includes(id));
 if(!targets.length||targets.some(id=>!allTargets.includes(id)))throw Error('解除する部品を1個以上選んでください。');
 if(!remaining.length&&feature.spec.type!=='reinforcementRibLayout')return {features:features.filter((_,i)=>i!==start),start,targets,remaining,allTargets,partial:false,later:features.length-start-1};
 const spec=structuredClone(feature.spec);
 if(spec.type==='reinforcementRibLayout'){
  spec.supportTargets=remaining;spec.releaseLayout=spec.releaseLayout||captureReleaseLayout(feature.analysis);spec.releasedTargets=[...new Set([...(spec.releasedTargets||[]),...targets])];
  if(!remaining.length)spec.addRibs=false;
  spec.footDirectionLimits=(spec.footDirectionLimits||[]).map(row=>({...row,targets:row.targets.filter(id=>remaining.includes(id))})).filter(row=>row.targets.length);delete spec.layoutReviews;
 }else{spec.target=remaining[0];spec.targets=remaining;spec.overrides=Object.fromEntries(Object.entries(spec.overrides||{}).filter(([id])=>remaining.includes(id)));delete spec.gcodeReview;}
 const keepPlacement=spec.type==='reinforcementRibLayout',next=features.slice();next[start]={...feature,...(keepPlacement&&!remaining.length?{name:'補強解除後の配置'}:{}),spec};return {features:next,start,targets,remaining,allTargets,partial:true,keepPlacement,spec,later:features.length-start-1};
}
