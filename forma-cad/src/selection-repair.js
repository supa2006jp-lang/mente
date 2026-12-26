import {hitShape,itemKey,matchingTable} from './selection-derived.js';
import {physicalEdges} from './selection-neighbors.js';
import {surfaceTable,faceHit} from './selection-surfaces.js';
import {replaceSelectionGroup,selectionGroupRevision} from './selection-group-store.js';

function center(s){
 if(s.type==='circle')return s.points[0];
 if(s.type==='arc'||s.type==='curve')return s.points[2];
 if(s.size)return s.points[1];
 return s.points[0].map((v,i)=>(v+s.points[1][i])/2);
}
const dist=(a,b)=>Math.hypot(...a.map((n,i)=>n-b[i]));
export function repairScore(a,b){
 if(a.type!==b.type)return Infinity;
 const dot=a.direction.reduce((v,c,i)=>v+c*b.direction[i],0);
 const angle=a.type==='surface'||a.type==='curve'?0:1-(a.type==='plane'?dot:Math.abs(dot));
 const ratio=Math.abs(Math.log(b.measure/a.measure));
 const scale=a.size?Math.hypot(...a.size):a.measure;
 const offset=dist(center(a),center(b));
 if(!Number.isFinite(ratio)||angle>.15||ratio>Math.log(4)||offset>Math.max(10,scale))return Infinity;
 return angle*3+ratio+offset/Math.max(1,scale)+(a.size?dist(a.size,b.size)/Math.max(1,scale):0);
}
const keyOf=(kind,h)=>itemKey(kind,h);
function candidatesFor(mesh,kind){
 return kind==='edge'?physicalEdges(mesh):surfaceTable(mesh).faces.filter(f=>f.area>0).map(f=>faceHit(mesh,f));
}
// Reserve intact references before ranking possible replacements. A proposed
// plan is read-only, including in the ambiguous case. Confirmation rechecks
// every target on the current model before touching the group.
export function repairPlan(group,api){
 const kind=group.kind,exact=new Map(),pool=new Map(),used=new Set();
 const rows=group.items.map((item,index)=>{
  const mesh=api.meshes.get(item.bodyId);
  if(!mesh)return {index,item,options:[]};
  if(!mesh.visible||!api.allowed(item.bodyId))throw Error('部品を表示し、選択ロックや対象の固定を解除してください。');
  if(!exact.has(mesh))exact.set(mesh,matchingTable(mesh,kind));
  const match=exact.get(mesh)(item.shape);
  if(match)used.add(keyOf(kind,match));
  return {index,item,mesh,match,options:[]};
 });
 const missing=rows.filter(r=>!r.match);
 for(const row of missing){
  if(!row.mesh)continue;
  if(!pool.has(row.mesh))pool.set(row.mesh,candidatesFor(row.mesh,kind)
   .filter(h=>!used.has(keyOf(kind,h))).map(hit=>({hit,shape:hitShape(kind,hit)})));
  row.options=pool.get(row.mesh).map(o=>({hit:o.hit,score:repairScore(row.item.shape,o.shape)}))
   .filter(o=>Number.isFinite(o.score)).sort((a,b)=>a.score-b.score).slice(0,8);
  if(row.options.length&&(!row.options[1]||row.options[1].score-row.options[0].score>1e-5))row.choice=row.options[0].hit;
 }
 return {group,rows,missing,model:api.getFeatures(),revision:selectionGroupRevision()};
}
export function repairHits(plan){
 return plan.rows.map(r=>r.match||r.choice);
}
export function confirmRepair(plan,api,hits=repairHits(plan)){
 if(plan.model!==api.getFeatures())throw Error('モデルが変わりました。候補を確認し直してください。');
 const {group}=plan,seen=new Set(),tables=new Map();
 const items=hits.map(h=>{
  if(!h)throw Error('未指定の候補があります。');
  const mesh=h.mesh||h.object,bodyId=mesh.userData.bodyId;
  if(!mesh.visible||api.meshes.get(bodyId)!==mesh||!api.allowed(bodyId))throw Error('候補の部品を選べません。もう一度確認してください。');
  const key=keyOf(group.kind,h);
  if(seen.has(key))throw Error('候補が重複しています。別の候補に変更してください。');
  seen.add(key);
  const shape=hitShape(group.kind,h);
  if(!tables.has(mesh))tables.set(mesh,matchingTable(mesh,group.kind));
  const verified=tables.get(mesh)(shape);
  if(!verified||keyOf(group.kind,verified)!==key)throw Error('同じ位置に重複した形状があります。別の候補を指定してください。');
  return {shape,bodyId};
 });
 replaceSelectionGroup(group.id,items,plan.revision);
}
const mm=n=>Number(n.toFixed(2));
function detail(shape){
 const length=(shape.type==='circle'?'φ'+mm(shape.measure*2):shape.type==='arc'?'R'+mm(shape.measure):mm(shape.measure))+(shape.size?' mm²':' mm');
 return length+'　位置 ('+center(shape).map(mm).join(', ')+')';
}

export function showRepair(plan,container,selected,{button,hover,preview,hidePreview,confirm}){
 const {kind,name,items}=plan.group;
 const count=items.length+(kind==='face'?'面':'本');
 container.hidden=false;
 container.replaceChildren();
 const write=text=>{const p=document.createElement('p');p.textContent=text;container.append(p);};
 write('「'+name+'」の修復　変更候補 '+plan.missing.length+' / '+items.length+' 件');
 const whole=selected.kind===kind&&selected.hits.length===items.length;
 if(plan.missing.every(r=>r.options.length)){
  const list=document.createElement('div');list.className='pick-list';container.append(list);
  const check=button('候補を確認して更新',()=>confirm(repairHits(plan)));
  check.dataset.repairConfirm='';
  const update=()=>{check.disabled=repairHits(plan).some(h=>!h);};
  for(const row of plan.missing){
   const label=document.createElement('label'),select=document.createElement('select');
   label.textContent=(row.index+1)+'番　元の '+detail(row.item.shape);
   select.add(new Option('候補を選んでください',''));
   row.options.forEach(({hit},i)=>select.add(new Option((i+1)+'　'+detail(hitShape(kind,hit)),String(i))));
   select.value=row.choice?'0':'';
   select.onchange=()=>{
    row.choice=select.value===''?null:row.options[Number(select.value)].hit;
    if(row.choice)preview(kind,[row.choice],true);else hidePreview();
    update();
   };
   hover(select,kind,()=>row.choice?[row.choice]:[],true);
   label.append(select);list.append(label);
  }
  update();hover(check,kind,()=>repairHits(plan),true);container.append(check);
  preview(kind,plan.missing.map(r=>r.choice).filter(Boolean),true);
 }else write('近い形が見つからない箇所があります。');
 if(whole){
  const b=button('今の選択（'+count+'）で全件置き換え',()=>confirm(selected.hits));
  b.dataset.repairCurrent='';hover(b,kind,()=>selected.hits,true);container.append(b);
 }else write('すべて選び直すには、画面で '+count+' 選択してからもう一度このグループを開きます。');
 container.append(button('変更しない',()=>{hidePreview();container.hidden=true;container.replaceChildren();}));
 container.scrollIntoView({block:'nearest'});
}
