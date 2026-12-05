import {ribLayoutSettings,planRibLayout} from './rib-auto-layout.js';
import {assertMovementLimits} from './rib-movement-limits.js';
import {ribBalance} from './rib-optimization-settings.js';
const size=v=>v.max.map((n,i)=>n-v.min[i]);
function arrange(members,facing,method,placement,p){
 const extent=i=>size(i)[facing%180?0:1],height=i=>size(i)[2];
 const sorted=[...members].sort((a,b)=>method==='width'?extent(b)-extent(a)||height(b)-height(a):height(b)-height(a)||extent(b)-extent(a));
 const rows=[0,0],sides={},orders={},taken=new Set(Object.values(p.optimizationLocks).filter(v=>v.order!==undefined).map(v=>v.order));let next=0;
 for(const [index,item]of sorted.entries()){
  const pin=p.optimizationLocks[item.id]||{},inherited=p.partSettings[item.id],fixedDirection=Object.keys(inherited?.sideLevels||{}).length?inherited.sourceDirection:null;
  let side=pin.side??(fixedDirection===facing?0:fixedDirection===(facing+180)%360?1:method==='alternate'?index%2:rows[0]<=rows[1]?0:1);if(placement==='oneSide')side=pin.side??0;
  sides[item.id]=side;rows[side]+=extent(item)+p.spacing;
  while(taken.has(next))next++;orders[item.id]=pin.order??next++; 
 }
 return Object.fromEntries(sorted.map(v=>[v.id,{side:placement==='bothSides'?sides[v.id]:'auto',order:orders[v.id]}]));
}
function estimate(plan,items,p){
 const byId=new Map(items.map(i=>[i.id,i]));let volume=0;
 for(const g of plan.groups){
  const rows=[[],[]];for(const id of g.targets){const s=size(byId.get(id));rows[g.bothSides?g.wallSides[id]:0].push({length:s[g.facing%180?0:1],height:s[2]});}
  const lengths=rows.map(a=>a.reduce((n,s)=>n+s.length,0)+Math.max(0,a.length-1)*g.spacing),length=Math.max(...lengths)+3;
  // Integrate the stepped height envelope on both sides, rather than max height * full wall.
  const intervals=rows.flatMap((a,side)=>{let at=-lengths[side]/2;return a.map(s=>{const v={from:at,to:at+s.length+g.spacing,height:s.height};at+=s.length+g.spacing;return v;});});
  const edges=[...new Set(intervals.flatMap(v=>[v.from,v.to]))].sort((a,b)=>a-b);let area=0;
  for(let i=1;i<edges.length;i++){const mid=(edges[i-1]+edges[i])/2;area+=(edges[i]-edges[i-1])*Math.max(0,...intervals.filter(v=>mid>=v.from&&mid<=v.to).map(v=>v.height));}
  volume+=area*p.rib.wallThickness*.78+length*p.rib.footThickness*(p.rib.wallThickness+2*p.rib.footWidth)+area*p.rib.rootExtra*.3;
 }
 if(plan.groups.length>1)volume+=(plan.groups.length-1)*Math.sqrt(plan.occupiedArea)*Math.max(2,p.rib.lineWidth*3)*p.rib.footThickness;
 return volume;
}
export function optimizationPlans(items,input){
 if(input.targets.length<1||input.targets.length>24)throw Error('1～24個のソリッドを選択してください。');
 let base=ribLayoutSettings({...input,type:'reinforcementRibLayout',connectedLayout:true,multiPlate:input.optimization?.allowMultiplePlates!==false,supportTargets:[...input.targets],addRibs:true,maxGroupSize:input.targets.length,layoutPriority:'material',removalCheck:true});
 base.optimizationBasis??=Object.fromEntries(['wallLines','footLayers','footWidth','braceLines','rootExtra'].map(k=>[k,base.rib[k]]));base=ribLayoutSettings({...base,rib:ribBalance(base,items)});
 const fixedGroups=base.locks.map(l=>l.targets),held=new Set(fixedGroups.flat()),free=items.filter(i=>!held.has(i.id)),byId=new Map(items.map(i=>[i.id,i]));
 const plans=[],failures=[],seen=new Set(),orderByHeight=[...free].sort((a,b)=>size(b)[2]-size(a)[2]);
 const splits=[free.length||1,...base.optimization.bridges?[Math.max(2,Math.ceil(free.length/2)),Math.max(2,Math.ceil(free.length/3)),1]:[]];
 function add(spec,name,family){try{
  spec=ribLayoutSettings({...spec,connectWalls:true});const plan=planRibLayout(items,spec);if(plan.supportedCount!==input.targets.length)throw Error('全ての部品を補強できません。');
  for(const [id,pin]of Object.entries(spec.optimizationLocks)){const placed=plan.placements.find(v=>v.id===id);if(pin.side!==undefined&&(placed.wallSide??0)!==pin.side)throw Error('固定した左右を維持できない候補です。');}
  const signature=JSON.stringify([plan.placements.map(v=>[v.id,v.plate,v.position,v.rotation,v.wallSide]),plan.groups.map(g=>g.targets),spec.rib]);if(seen.has(signature))return;seen.add(signature);
  const estimatedVolume=estimate(plan,items,spec);plans.push({id:'plan-'+plans.length,name,family,input:spec,plan,estimatedVolume,occupiedArea:plan.occupiedArea});
 }catch(e){failures.push(e.message);}}
 // Preserve the current order/groups as a comparison and as a feasible pinned baseline.
 add({...base,groupAssignments:{...base.groupAssignments}},'現在の組分け・並び順','current');
 for(const count of new Set(splits))for(const placement of ['bothSides','oneSide'])for(const facing of [0,90,180,270])for(const method of ['alternate','height','width']){
  const chunks=[...fixedGroups.map(ids=>ids.map(id=>byId.get(id)))];for(let i=0;i<orderByHeight.length;i+=count)chunks.push(orderByHeight.slice(i,i+count));
  const assignments={},partPlacement={},facings={...base.groupFacings};
  chunks.forEach((members,index)=>{const group='opt-'+index;members.forEach(v=>assignments[v.id]=group);const pin=base.locks[index];facings[group]=index<fixedGroups.length?pin.facing:facing;Object.assign(partPlacement,arrange(members,facings[group],method,placement,base));if(index<fixedGroups.length)for(const v of members)partPlacement[v.id]={...base.partPlacement[v.id]};});
  const style=base.groupWallSettings.filter(v=>fixedGroups.some(ids=>ids.length===v.targets.length&&ids.every(id=>v.targets.includes(id))));
  add({...base,groupAssignments:assignments,groupFacings:facings,partPlacement,groupWallSettings:style,sharedWallPlacement:placement,sharedWallStyle:'steppedWindows',supportFacing:facing},(chunks.length>1?chunks.length+'枚の短い壁':'1枚の壁')+'・'+(placement==='bothSides'?'両側':'片側')+'・'+(method==='alternate'?'高さ順':method==='height'?'高さと左右均等':'幅と左右均等')+'・'+facing+'°',(chunks.length>1?'network-':'single-')+placement);
 }
 if(!plans.length)throw Error('固定位置や印刷範囲を維持できる配置がありません。'+(failures[0]||''));
 plans.sort((a,b)=>a.plan.plateCount-b.plan.plateCount||a.estimatedVolume-b.estimatedVolume||a.occupiedArea-b.occupiedArea);
 // Diversify the early exact checks so single and multiple walls both get a chance.
 const queue=[],used=new Set(),take=v=>{if(v&&!used.has(v.id)){queue.push(v);used.add(v.id);}};
 take(plans[0]);take(plans.find(v=>v.plan.plateCount===queue[0].plan.plateCount&&(v.plan.groups.length>1)!==(queue[0].plan.groups.length>1)));take([...plans].sort((a,b)=>a.plan.plateCount-b.plan.plateCount||a.occupiedArea-b.occupiedArea)[0]);take(plans.find(v=>v.family==='current'));for(const v of plans)take(v);
 return {plans:queue.slice(0,48),generated:plans.length,failed:failures.length,quickLimit:Math.min(3,queue.length),thoroughLimit:Math.min(12,queue.length),balance:base.optimization.balance};
}
export function checkedOptimizationCandidate(candidate,result){
 const a=result.analysis;const used=a.plates?.filter(p=>p.placements?.length).map(p=>p.index)||[0];if(result.outputs.length!==used.length||a.supportedCount!==candidate.input.targets.length||a.checks.errors||used.some(index=>result.outputs.filter(o=>(o.ribPlate?.index??0)===index).length!==1))throw Error('各プレートの部品が正常な1つの連結形状になっていません。');assertMovementLimits(candidate.input,a);
 return {...candidate,input:{...candidate.input,supportFacing:a.resolvedOptions.supportFacing,spacing:a.resolvedOptions.spacing},plateCount:a.plateCount,volume:a.materialVolume,occupiedArea:a.occupiedArea,removalComplete:!!a.removal.complete,removalPenalty:(a.removal.toolBlocked||0)+(a.removal.uncheckedTools||0)+10*(a.removal.unresolved?.length||0),contacts:a.groups.reduce((n,g)=>n+g.contacts,0),bridgeCount:a.bridges?.length||0,result,ok:true};
}
export const materialWinner=rows=>[...rows].filter(v=>v.ok).sort((a,b)=>(a.plateCount??1)-(b.plateCount??1)||Number(b.removalComplete)-Number(a.removalComplete)||a.volume-b.volume)[0];
