import {layerColorRanges} from './four-color-layers.js';

export function layerMasks(board,paint){
 const masks=new Uint8Array(board.count+1);
 for(const [slot,ranges] of layerColorRanges(board,board.entries,paint).entries())for(const [first,last] of ranges){
  for(let n=first;n<=last;n++)masks[n]|=1<<slot;
 }
 return masks;
}
const countBits=[0,1,1,2,1,2,2,3,1,2,2,3,2,3,3,4];
export function layerChanges(before,after){
 const countsBefore=[0,0,0,0,0],countsAfter=[0,0,0,0,0],changes=[];
 for(let i=1;i<before.length;i++){
  countsBefore[countBits[before[i]]]++;countsAfter[countBits[after[i]]]++;
  if(before[i]===after[i])continue;
  const last=changes.at(-1);
  if(last?.end===i-1&&last.before===before[i]&&last.after===after[i])last.end=i;
  else changes.push({start:i,end:i,before:before[i],after:after[i]});
 }
 return {countsBefore,countsAfter,changes};
}
export function tryBodyColor(paint,board,id,slot){
 if(!Number.isInteger(slot)||slot<0||slot>=paint.filaments.length||!board.entries.some(e=>e.part.id===id))return paint;
 const faceSlots=new Map(paint.faceSlots);for(const {part} of board.entries)if(part.id===id)faceSlots.delete(part.paintIndex);
 return {...paint,bodySlots:new Map(paint.bodySlots).set(id,slot),faceSlots};
}
export function createLayerComparison(parent,painter,jump,changed){
 const box=document.createElement('details');box.id='four-color-layer-compare';
 box.innerHTML='<summary>配色を変えたときの層数を比較</summary><div class="four-color-layer-tools">'+
  '<label>選択部品で試す色 <select id="four-color-trial-slot"></select></label>'+
  '<button type="button" id="four-color-trial-apply">この配色を採用</button></div>'+
  '<p role="status"></p><table><thead><tr><th>1層に現れる色数</th><th>変更前</th><th>変更後</th><th>増減</th></tr></thead><tbody></tbody></table>'+
  '<div class="four-color-changed-layers"></div>';
 parent.append(box);
 const select=box.querySelector('select'),apply=box.querySelector('button'),status=box.querySelector('p'),body=box.querySelector('tbody'),list=box.lastElementChild;
 let state,board,slot=null,id=null,trial,previous,baseMasks,sourceMasks,afterMasks,summary,visible=24;
 select.onchange=()=>{slot=select.value===''?null:Number(select.value);visible=24;changed();};
 apply.onclick=()=>{
  const live=painter.state();if(!trial||slot===null||live.selected!==id||state.revision!==live.revision)return;
  const value=slot;slot=null;select.value='';painter.applyTrial(id,value);changed();
 };
 box.ontoggle=()=>{changed(box.open);};
 const colorCount=mask=>countBits[mask]+'色';
 function ranges(){
  list.replaceChildren();
  for(const r of summary.changes.slice(0,visible)){
   const b=document.createElement('button');b.type='button';b.dataset.from=String(r.start);
   b.textContent='第'+r.start+(r.end===r.start?'':'〜'+r.end)+'層　'+colorCount(r.before)+' → '+colorCount(r.after);
   b.onclick=()=>jump(r.start);list.append(b);
  }
  if(!summary.changes.length)list.textContent='層ごとの使用色に変化はありません。';
  if(visible<summary.changes.length){const more=document.createElement('button');more.type='button';more.textContent='さらに表示';more.onclick=()=>{visible+=24;ranges();};list.append(more);}
 }
 return {
  get open(){return box.open;},
  invalidate(){
   if(!box.open)return;
   previous=null;trial=null;apply.disabled=select.disabled=true;
   box.setAttribute('aria-busy','true');body.replaceChildren();list.replaceChildren();status.textContent='選択中の配色を比較しています…';
  },
  update(current,nextBoard){
   if(!box.open){trial=null;previous=null;return current;}
   const selected=current.selected,available=nextBoard.entries.some(e=>e.part.id===selected);
   if(board!==nextBoard){baseMasks=null;previous=null;}
   if(id!==selected||!available)slot=null;
   if(slot!==null&&slot>=current.filaments.length)slot=null;
   if(previous&&state.revision===current.revision&&board===nextBoard&&id===selected&&previous.slot===slot)return trial??current;
   if(!state||board!==nextBoard||state.revision!==current.revision)sourceMasks=null;
   state=current;board=nextBoard;id=selected;
   select.replaceChildren(new Option('編集中の配色',''),...current.filaments.map((color,i)=>new Option('色 '+(i+1)+' · '+color,String(i))));
   select.value=slot===null?'':String(slot);select.disabled=!available;
   trial=slot===null?null:tryBodyColor(current,board,id,slot);
   sourceMasks??=layerMasks(board,current);
   const before=trial?sourceMasks:(baseMasks??=layerMasks(board,painter.baseline));
   afterMasks=trial?layerMasks(board,trial):sourceMasks;summary=layerChanges(before,afterMasks);
   apply.disabled=!trial||(current.usedSlots.get(id)?.size===1&&current.usedSlots.get(id).has(slot));
   status.textContent=trial?(painter.names.get(id)??id)+' を色 '+(slot+1)+' にした場合の印刷面を表示中。':
    board.label+'の開始時と編集中の配色を比較しています。'+(available?'':' 部品を選ぶと別の配色を試せます。');
   body.replaceChildren();
   for(let n=1;n<=4;n++){
    const row=body.insertRow(),old=summary.countsBefore[n],next=summary.countsAfter[n],diff=next-old;
    row.dataset.layerColors=n;for(const value of [n+'色',old+'層',next+'層',(diff>0?'+':'')+diff+'層'])row.insertCell().textContent=value;
   }
   visible=24;ranges();box.setAttribute('aria-busy','false');previous={slot};return trial??current;
  },dispose(){box.ontoggle=null;box.remove();}
 };
}
