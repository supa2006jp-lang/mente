// Portable references deliberately exclude render IDs, buffers and triangle
// numbers. Project reload and mesh regeneration can change all three.
let groups=[],revision=0;
const point=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
const counts={line:2,circle:1,arc:4,curve:5,plane:2,surface:2};
function readGroup(g){
 if(typeof g?.name!=='string'||!g.name.trim()||typeof g.id!=='string'||!g.id||
   !['edge','face'].includes(g.kind)||!Array.isArray(g.items)||!g.items.length)return null;
 const items=[];
 for(const item of g.items){
  const {bodyId,shape}=item||{};
  if(!bodyId||typeof bodyId!=='string'||!shape||typeof shape.type!=='string'||!Object.hasOwn(counts,shape.type)||
    !point(shape.direction)||!Number.isFinite(shape.measure)||shape.measure<=0||
    !Array.isArray(shape.points)||shape.points.length!==counts[shape.type]||!shape.points.every(point))return null;
  const face=['plane','surface'].includes(shape.type);
  if(face!==(g.kind==='face')||face&&(!point(shape.size)||!Array.isArray(shape.moments)||
   shape.moments.length!==6||!shape.moments.every(Number.isFinite)))return null;
  items.push({bodyId,shape:{type:shape.type,points:shape.points.map(p=>p.slice()),measure:shape.measure,
   direction:shape.direction.slice(),...(face?{size:shape.size.slice(),moments:shape.moments.slice()}:{})}});
 }
 return {id:g.id,name:g.name.trim(),kind:g.kind,items};
}
export function restoreSelectionGroups(data){
 groups=[];
 if(Array.isArray(data))for(const value of data){
  const g=readGroup(value);
  if(g&&!groups.some(a=>a.id===g.id||a.name===g.name))groups.push(g);
 }
 revision++;
}
export const selectionGroupRevision=()=>revision;
export const savedSelectionGroups=()=>structuredClone(groups);
function changed(){
 revision++;
 globalThis.dispatchEvent?.(new CustomEvent('forma-selection-groups-changed'));
}
export function saveSelectionGroup(name,kind,items){
 const g=readGroup({name,kind,items,id:crypto.randomUUID()});
 if(!g)throw Error('グループ名を入力し、保存する面または辺を選んでください。');
 if(groups.some(old=>old.name===g.name))throw Error('同じ名前があります。別の名前で保存してください。');
 groups.push(g);changed();return g.id;
}
export function deleteSelectionGroup(id){
 const i=groups.findIndex(g=>g.id===id);
 if(i>=0){groups.splice(i,1);changed();}
}
export function replaceSelectionGroup(id,items,expectedRevision){
 const i=groups.findIndex(g=>g.id===id);
 if(i<0||revision!==expectedRevision)throw Error('グループが変わりました。もう一度候補を確認してください。');
 const next=readGroup({...groups[i],items});
 if(!next||next.items.length!==groups[i].items.length)throw Error('すべての箇所を確認してください。');
 groups[i]=next;changed();
}
