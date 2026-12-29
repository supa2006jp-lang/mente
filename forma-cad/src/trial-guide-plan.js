import {assemblyOrder,axisVector,routePlan} from './design-assembly.js';
import {partBounds} from './trial-core.js';

export const directions={
 '+Z':['上から下へ','from above'], '-Z':['下から上へ','from below'],
 '+X':['右から左へ','from the right'], '-X':['左から右へ','from the left'],
 '+Y':['奥から手前へ','from the back'], '-Y':['手前から奥へ','from the front']
};
export const stepNo=i=>String(i+1).padStart(2,'0');
const translation=[[/ベース|台座/,'Base'],[/本体|胴体/,'Body'],[/ふた|フタ|蓋/,'Lid'],[/つまみ|ツマミ/,'Knob'],[/ピン/,'Pin'],[/シャフト|軸/,'Shaft'],[/ガイド/,'Guide'],[/ブラケット/,'Bracket'],[/取っ手/,'Handle'],[/ねじ|ネジ/,'Screw'],[/ケース/,'Case'],[/スプリング|ばね|バネ/,'Spring'],[/上板/,'Top plate'],[/底板/,'Bottom plate'],[/支持板|プレート/,'Plate'],[/ヒンジ/,'Hinge'],[/ボルト/,'Bolt'],[/ナット/,'Nut']];
function englishName(name){
 if(/^[\x20-\x7e]+$/.test(name))return name;
 return translation.find(([r])=>r.test(name))?.[1]||'';
}
export function planGuide(parts){
 const items=parts.map((p,i)=>{
  const {id,min:low,max:high}=partBounds(p);return {id,low,high,name:p.name,number:i};
 });
 const footprint=p=>(p.high[0]-p.low[0])*(p.high[1]-p.low[1]);
 const explicit=p=>/台座|ベース|底板|土台|\bbase\b/i.test(p.name);
 const base=items.slice().sort((a,b)=>Number(explicit(b))-Number(explicit(a))||a.low[2]-b.low[2]||footprint(b)-footprint(a))[0];
 const {steps,unresolved}=assemblyOrder(items,base?.id);
 const byId=new Map(items.map(i=>[i.id,i]));
 // A cyclic bounding-box graph is common with a pin in a bore. Keep every
 // part in the editable list, and mark any path that still needs review.
 const sequence=[...unresolved.sort((a,b)=>Number(b===base?.id)-Number(a===base?.id)).map(id=>({id,direction:'+Z'})),...steps];
 return sequence.map(({id,direction})=>{
  const p=byId.get(id);
  return {...p,direction,ja:p.name,en:englishName(p.name),noteJa:'',noteEn:''};
 });
}
export function guideSteps(order){
 return order.map((item,index)=>{
  const previous=order.slice(0,index);
  const blockers=index?routePlan(item,previous,item.direction).blockers:[];
  const [jp,en]=directions[item.direction];
  const instruction=index
   ?[jp+'、矢印の向きに取り付けます。','Fit the part '+en+' along the arrow.']
   :['図の向きに置き、土台にします。','Position the base as shown.'];
  return {...item,ja:item.ja.trim()||item.name,en:item.en.trim()||'Part '+stepNo(index),index,blockers,axis:axisVector(item.direction),
   instructions:[item.noteJa.trim()||instruction[0],item.noteEn.trim()||instruction[1]]};
 });
}
export function guidePage(steps,page){
 const first=page*3,end=Math.min(first+3,steps.length);
 if(!Number.isInteger(page)||first<0||first>=steps.length)throw Error('説明書のページ番号が不正です。');
 return {first,end,page,pages:Math.ceil(steps.length/3),batch:steps.slice(first,end),prior:steps.slice(0,first)};
}
export function diagramLayout(steps,first,end){
 const context=steps.slice(0,first);
 const offsets=new Map(),parts=steps.slice(0,end);
 const lower=[0,1,2].map(k=>Math.min(...parts.map(p=>p.low[k])));
 const upper=[0,1,2].map(k=>Math.max(...parts.map(p=>p.high[k])));
 const span=Math.max(...upper.map((x,k)=>x-lower[k]),1);
 // Extend each part only along its indicated direction. For repeated
 // directions, later pieces sit beyond the earlier exploded pieces.
 const placed=context.map(p=>({low:p.low,high:p.high}));
 for(const part of steps.slice(first,end)){
  const vector=part.axis,k=vector.findIndex(x=>x!==0),sign=vector[k];
  const edge=sign>0?part.low[k]:-part.high[k];
  const beyond=Math.max(...placed.map(p=>sign>0?p.high[k]:-p.low[k]));
  const distance=placed.length?Math.max(span*.27,beyond-edge+span*.19):0;
  const delta=vector.map(n=>n*distance);
  placed.push({low:part.low.map((p,i)=>p+delta[i]),high:part.high.map((p,i)=>p+delta[i])});
  offsets.set(part.id,delta);
 }
 return offsets;
}
