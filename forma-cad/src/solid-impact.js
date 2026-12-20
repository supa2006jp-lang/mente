import {affectedBodies} from './solid-quick-edit.js';
import {machiningSuppressed} from './machining-suppression.js';
import {drillName} from './hole-plan.js';

const bodyKeys=['target','other','tools','targets','source','sources','bodyId','bodyIds','tool','base','lid','body','bodies','reference','parts','members','toolIds','others'];
function references(f){
 const ids=new Set();
 function add(value){
  if(typeof value==='string')ids.add(value);
  else if(Array.isArray(value))value.forEach(add);
  else if(value&&typeof value==='object')for(const key of ['id','target','bodyId','sourceId'])if(typeof value[key]==='string')add(value[key]);
 }
 for(const src of [f,f.spec])if(src)for(const key of bodyKeys)add(src[key]);
 add(f.holeBatch?.owner);
 add(f.spec?.edges);add(f.spec?.faces);
 return ids;
}
function title(f){
 return f.hole?drillName(f):f.name||({fillet:'フィレット',chamfer:'面取り',thread:'ねじ',shell:'シェル',
  split:'分離',join:'結合',move:'移動',mirror:'ミラー',offsetHinge:'ヒンジ接合'})[f.spec?.type]||'押し出し';
}
// A shared workpiece is evidence that a later step needs checking, not proof
// that the dimensions of an independent feature have also changed.
export function machiningImpact(history,chosen,changed=chosen){
 const direct=new Set(chosen),driven=new Set(changed),touched=new Set(),steps=new Set(),rows=[];
 for(const [i,f] of history.entries()){
  if(f.suppressed||machiningSuppressed(f)||!['cadop','extrusion'].includes(f.kind))continue;
  const bodies=affectedBodies(f),inputs=references(f);
  const kind=direct.has(f.id)?'direct':driven.has(f.id)?'linked':
   bodies.some(id=>touched.has(id))||[...inputs].some(id=>touched.has(id)||steps.has(id))?'later':null;
  if(!kind)continue;
  for(const id of bodies)touched.add(id);
  steps.add(f.id);
  rows.push({feature:f,step:i+1,kind,bodies,label:title(f)});
 }
 return {rows,targets:[...touched],later:rows.filter(r=>r.kind!=='direct').length};
}

export function createImpactPanel({root,ctx,preview,compare,restore,bodyName}){
 const doc=root.ownerDocument,box=doc.createElement('details');
 box.className='solid-impact';box.hidden=true;
 const summary=doc.createElement('summary'),list=doc.createElement('div'),note=doc.createElement('p');
 list.className='solid-impact-list';box.append(summary,note,list);root.append(box);
 let context=ctx,report,applied=false;
 function leave(){
  if(!applied)return;
  applied=false;
  restore();
 }
 function paint(rows){
  if(!box.open||!rows.length)return;
  compare.hidden=true;applied=true;preview.impact(context,rows);
 }
 box.ontoggle=()=>{if(!box.open)leave();else paint(report.rows);};
 function reset(){
  box.open=false;applied=false;box.hidden=true;list.replaceChildren();
 }
 function set(history,chosen,changed,rebuilt=false){
  reset();
  context={...ctx,history};
  report=machiningImpact(history,chosen,changed);
  if(!report.rows.length)return [];
  const count=report.targets.length;
  box.hidden=false;
  summary.textContent='影響範囲　'+count+' 部品 ・ 関連 '+report.later+' 工程';
  note.textContent=(rebuilt?'再計算後':'変更前')+'の位置を表示します。橙は選択した加工、青は連動する加工や確認が必要な後続工程です。';
  const showAll=doc.createElement('button');
  showAll.type='button';showAll.textContent='色分けをすべて表示';showAll.onclick=()=>paint(report.rows);
  list.append(showAll);
  for(const row of report.rows){
   const b=doc.createElement('button');b.type='button';b.dataset.impact=row.kind;
   const label={direct:'選択',linked:'連動',later:'要確認'}[row.kind];
   b.textContent=label+'　'+row.step+'．'+row.label;
   const detail=doc.createElement('small');
   detail.textContent=row.bodies.map(id=>bodyName(id)||id).join('、');
   b.append(detail);b.onclick=()=>paint([row]);list.append(b);
  }
  return report.targets;
 }
 return {set,reset};
}
