import {colorChoiceRgb} from './color-choice.js';

export function createColorDetailCheck(host,painter,options,onFocus,previous){
 const {scale=1,placement,lineWidth=.42,assumeFit=false}=options??{};
 const panel=document.createElement('details');panel.id='four-color-detail-check';
 const summary=document.createElement('summary');summary.textContent='印刷で消えやすい色を確認';
 const label=document.createElement('label'),input=document.createElement('input');
 input.type='number';input.min='0.01';input.step='0.01';input.value=previous?.lineWidth??String(lineWidth);input.id='four-color-line-width';
 label.append('外壁の線幅 ',input,' mm');
 const scaleLabel=document.createElement('span');scaleLabel.textContent='A1 mini '+(assumeFit?'に収めた場合 ':'出力 ')+(scale*100).toFixed(2)+'%';
 const status=document.createElement('p');status.setAttribute('role','status');
 const list=document.createElement('ul'),more=document.createElement('button');more.type='button';more.hidden=true;
 const merge=document.createElement('div');merge.id='four-color-merge';merge.setAttribute('aria-live','polite');merge.hidden=true;
 panel.append(summary,label,scaleLabel,status,list,more,merge);host.replaceChildren(panel);
 let paint,measured,revision=-1,generation=0,limit=30,busy=false,choice=0;
 const groupName=item=>(painter.names.get(item.id)??item.id)+' · 色 '+(item.slot+1);
 function candidate(item,index){
  const button=document.createElement('button'),chip=document.createElement('span');
  button.type='button';button.dataset.detailRegion=String(index);chip.className='four-color-swatch';
  chip.style.backgroundColor=colorChoiceRgb(paint.filaments[item.slot]);
  const mm=item.width*scale;
  button.append(chip,groupName(item)+' · 推定 '+(mm<.01?'0.01 mm 未満':mm.toFixed(2)+' mm'));
  button.onclick=()=>{
   const placed=points=>points.map((v,k)=>placement?v*placement.scale+placement.offset[k]:v);
   onFocus(item.id,{lo:placed(item.lo),hi:placed(item.hi),direction:item.direction});
   chooseNeighbor(item);
  };
  return button;
 }
 function clearChoice(){choice++;merge.hidden=true;merge.replaceChildren();}
 async function chooseNeighbor(item){
  const token=++choice;merge.hidden=false;merge.textContent=groupName(item)+' の隣の色を確認中…';
  await new Promise(ok=>setTimeout(ok,0));
  if(token!==choice||!panel.open||item.revision!==revision)return;
  const slots=painter.neighbors(item);
  merge.textContent=groupName(item)+(slots.length?' の統合先':' に接する別の色はありません。');
  for(const slot of slots){
   const button=document.createElement('button'),chip=document.createElement('span');
   button.type='button';button.dataset.mergeSlot=String(slot);chip.className='four-color-swatch';
   chip.style.backgroundColor=colorChoiceRgb(paint.filaments[slot]);button.append(chip,'色 '+(slot+1)+' にまとめる');
   button.onclick=()=>{
    if(token!==choice||item.revision!==revision)return;
    if(!painter.mergeDetail(item,slot))return;
    merge.hidden=false;merge.textContent=groupName(item)+' の選んだ箇所を色 '+(slot+1)+' にまとめました。';
   };merge.append(button);
  }
 }
 function candidates(items){
  if(items.length===1)return candidate(items[0],0);
  const group=document.createElement('details'),heading=document.createElement('summary'),rows=document.createElement('div'),next=document.createElement('button');
  heading.textContent=groupName(items[0])+' · '+items.length+'か所';group.append(heading,rows,next);next.type='button';let shown=0;
  function append(){
   const end=Math.min(items.length,shown+30);
   while(shown<end){rows.append(candidate(items[shown],shown));shown++;}
   next.hidden=shown===items.length;next.textContent='次の'+Math.min(30,items.length-shown)+'か所を表示';
  }
  group.ontoggle=()=>{if(group.open&&!shown)append();};next.onclick=append;
  return group;
 }
 function show(){
  if(!panel.open||!measured)return;
  const threshold=input.valueAsNumber;
  list.replaceChildren();more.hidden=true;
  if(!(threshold>0&&Number.isFinite(threshold))){status.textContent='0より大きい線幅を入力してください。';return;}
  const items=measured.filter(c=>c.width*scale<threshold);
  status.textContent=items.length?'線幅より細い可能性がある色は '+items.length+' か所です。項目を押すと拡大します。':'この線幅より細い色の候補はありません。';
  const bodies=new Map(),groups=[];
  for(const item of items){
   if(!bodies.has(item.id))bodies.set(item.id,new Map());
   const slots=bodies.get(item.id);
   if(!slots.has(item.slot)){const group=[];slots.set(item.slot,group);groups.push(group);}
   slots.get(item.slot).push(item);
  }
  for(const group of groups.slice(0,limit)){
   const li=document.createElement('li');li.append(candidates(group));list.append(li);
  }
  more.hidden=groups.length<=limit;more.textContent='次の'+Math.min(30,Math.max(0,groups.length-limit))+'件を表示';
 }
 async function calculate(){
  if(!panel.open||!paint||busy)return;
  if(measured){show();return;}
  busy=true;const token=++generation,state=paint,all=[];
  list.replaceChildren();more.hidden=true;status.textContent='出力色のつながりと幅を確認中…';
  try{
   let last=0;
   for(const id of painter.regions.ids()){
    if(performance.now()-last>12){
     await new Promise(resolve=>setTimeout(resolve,0));last=performance.now();
     if(token!==generation)return;
    }
    for(const item of painter.regions.details(id,state))all.push(item);
   }
   if(token!==generation)return;
   measured=all.sort((a,b)=>a.width-b.width);show();
  }catch(error){if(token===generation)status.textContent='細部を確認できませんでした。'+error.message;}
  finally{if(token===generation)busy=false;}
 }
 input.oninput=()=>{limit=30;clearChoice();show();};more.onclick=()=>{limit+=30;show();};
 panel.ontoggle=()=>{if(panel.open)calculate();else{generation++;busy=false;clearChoice();}};
 panel.open=!!previous?.open;
 return {preferences:()=>({open:panel.open,lineWidth:input.value}),update(state){
  paint=state;
  if(state.revision===revision)return;
  revision=state.revision;measured=null;generation++;busy=false;limit=30;clearChoice();calculate();
 },dispose(){generation++;busy=false;clearChoice();panel.ontoggle=null;panel.remove();}};
}
