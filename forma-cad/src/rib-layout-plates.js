import {packLayoutUnits} from './rib-layout-packing.js';
export function packRibPlates(units,p,mode){
 const held=u=>!!u.lock||u.pinPlate!==undefined,plateOf=u=>u.lock?.plate??u.pinPlate??0;
 const result=units.some(u=>plateOf(u)>0)?null:packLayoutUnits(units,p,mode);
 if(!p.multiPlate){if(!result)return null;if(units.some(u=>plateOf(u)>0))throw Error('複数プレートの固定を解除するか、複数プレートをONにしてください。');return flatten([{index:0,...result}],p);}
 if(result&&!units.some(u=>plateOf(u)>0))return flatten([{index:0,...result}],p);
 const count=Math.max(1,...units.map(u=>plateOf(u)+1)),plates=Array.from({length:count},(_,index)=>({index,units:units.filter(u=>held(u)&&plateOf(u)===index)}));
 for(const plate of plates){plate.plan=packLayoutUnits(plate.units,{...p,plateIndex:plate.index},mode);if(!plate.plan)throw Error('プレート '+(plate.index+1)+' の固定した組が収まりません。');}
 const area=u=>(u.max[0]-u.min[0])*(u.max[1]-u.min[1]);
 for(const u of units.filter(u=>!held(u)).sort((a,b)=>Number(b.supported)-Number(a.supported)||area(b)-area(a))){let placed=false;for(const plate of plates){const plan=packLayoutUnits([...plate.units,u],{...p,plateIndex:plate.index},mode);if(plan){plate.units.push(u);plate.plan=plan;placed=true;break;}}if(!placed){if(plates.length>=p.maxPlates)throw Error('プレート枚数の上限を超えます。上限または配置条件を見直してください。');let plan;while(plates.length<p.maxPlates){plan=packLayoutUnits([u],{...p,plateIndex:plates.length},mode);if(plan){plates.push({index:plates.length,units:[u],plan});break;}plates.push({index:plates.length,units:[],plan:packLayoutUnits([],{...p,plateIndex:plates.length},mode)});}if(!plan)throw Error('1つの組がプレートに収まりません。指定の組分け・余白・配置禁止エリアを見直してください。');}}
 return flatten(plates.map(r=>({index:r.index,...r.plan})),p);
}
function flatten(plates,p){const tag=(key)=>plates.flatMap(plate=>plate[key].map(r=>({...r,plate:plate.index}))),occupiedArea=plates.reduce((n,r)=>n+r.occupiedArea,0),weightedDistance=plates.reduce((n,r)=>n+r.weightedDistance,0),groups=tag('groups');return {plates:plates.map(r=>({...r,offset:[r.index%Math.ceil(Math.sqrt(plates.length))*(p.bed[0]+60),Math.floor(r.index/Math.ceil(Math.sqrt(plates.length)))*(p.bed[1]+60),0]})),plateCount:plates.length,placements:tag('placements'),groups,reserved:tag('reserved'),occupiedArea,weightedDistance,score:[plates.length,...(p.layoutPriority==='central'?[weightedDistance,groups.length,occupiedArea]:[groups.length,occupiedArea,weightedDistance])]};}
