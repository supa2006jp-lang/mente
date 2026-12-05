import {makeRibAutoLayout} from './rib-auto-layout-native.js';
import {ribLayoutSettings,planRibLayout} from './rib-auto-layout.js';
import {printLayoutBounds} from './print-layout.js';
export function minimumConnectedLayout(bodies,input,onProgress){
 if(input.targets.length<2||input.targets.length>24)throw Error('連結配置は2～24個のソリッドを選択してください。');
 const targets=[...input.targets],items=printLayoutBounds(bodies,targets),ordered=[...items].sort((a,b)=>(b.max[2]-b.min[2])-(a.max[2]-a.min[2])||a.id.localeCompare(b.id));
 const base=ribLayoutSettings({...input,type:'reinforcementRibLayout',connectedLayout:true,multiPlate:false,maxGroupSize:targets.length,supportTargets:targets,addRibs:true,groupAssignments:Object.fromEntries(targets.map(t=>[t,'connected'])),groupFacings:{},groupWallSettings:[],locks:[],layoutPriority:'material',removalCheck:true,rib:{...input.rib,rootExtra:0}});
 const candidates=[],plans=[];let best=null,computed=0;
 for(const placement of ['bothSides','oneSide'])for(const facing of [0,90,180,270]){
  const partPlacement=Object.fromEntries(ordered.map((v,i)=>[v.id,{side:'auto',order:i}]));
  const spec={...base,sharedWallPlacement:placement,sharedWallStyle:'steppedWindows',supportFacing:facing,partPlacement};
  const name=(placement==='bothSides'?'両側':'片側')+'・'+facing+'°',row={name,placement,ok:null};candidates.push(row);
  try{const plan=planRibLayout(items,spec),group=plan.reserved[0];if(plan.plateCount!==1||plan.groups.length!==1)throw Error('全ソリッドが1つの共有壁に収まりません。');const sizes=ordered.map(v=>v.max.map((n,i)=>n-v.min[i])),rows=placement==='bothSides'?[sizes.filter((_,i)=>i%2===0),sizes.filter((_,i)=>i%2===1)]:[sizes],length=Math.max(...rows.map(a=>a.reduce((n,s)=>n+s[facing%180?0:1],0)+base.spacing*(a.length-1)))+2,top=Math.max(...sizes.map(s=>s[2]));row.estimatedVolume=length*(top*base.rib.wallThickness+base.rib.footThickness*(base.rib.wallThickness+base.rib.footWidth*2));row.occupiedArea=plan.occupiedArea;plans.push({spec,row});}catch(e){row.ok=false;row.error=e.message;}
 }
 // Rank all eight arrangements cheaply, then measure one valid candidate of each layout.
 // If an exact connection fails, try the next orientation of the same layout.
 const compared=new Set();
 for(const {spec,row}of plans.sort((a,b)=>a.row.estimatedVolume-b.row.estimatedVolume||a.row.occupiedArea-b.row.occupiedArea)){
  if(compared.has(row.placement))continue;let result;
  try{
   onProgress?.({stage:'8候補から絞った配置を実形状で比較しています：'+row.name});computed++;
   result=makeRibAutoLayout(bodies,{...spec,previewRib:false},onProgress);const a=result.analysis;
   if(result.parts.length!==1||a.plateCount!==1||a.supportedCount!==targets.length)throw Error('選択した全ソリッドを1枚のプレート上で一体に接続できません。');
   if(a.checks.errors)throw Error('形状の検査に未解決の問題があります。');
   Object.assign(row,{ok:true,volume:a.materialVolume,contacts:a.groups.reduce((n,g)=>n+g.contacts,0),windows:a.windowCount,removalComplete:!!a.removal.complete});compared.add(row.placement);
   // A known blocked removal path is not preferred over a clear alternative.
   if(!best||(row.removalComplete&&!best.removalComplete)||(row.removalComplete===best.removalComplete&&row.volume<best.volume))best={...row,input:spec};
  }catch(e){if(e instanceof WebAssembly.RuntimeError)throw e;row.ok=false;row.error=e.message;}
  finally{result?.parts.forEach(p=>p.shape.delete());}
 }
 if(!best)throw Error('全ソリッドをつなげて印刷範囲内に置ける候補がありません。部品の向き・間隔・印刷範囲を確認してください。 '+candidates.find(c=>c.error)?.error);
 return {input:best.input,candidates,computed,best:{name:best.name,volume:best.volume,removalComplete:best.removalComplete},note:'8候補を印刷範囲・配置寸法で絞り、'+computed+'候補を実形状で検査しました。取り外し可能な候補を優先し、検査した中でリブ体積が最少の案です。数学的な最小値の保証ではありません。'};
}
