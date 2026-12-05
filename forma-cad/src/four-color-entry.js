import {color3mfPreviewParts} from './color-3mf.js';
import {colorChoiceLabel,colorChoiceRgb} from './color-choice.js';
import {colorSurfaceAreas,filamentPalette} from './filament-palette.js';

export function createFourColorPainter(parts,rows){
 const areas=colorSurfaceAreas(parts.map(p=>({...p,colors:p.faceColors})));
 const names=new Map(rows.map(row=>[row.id,row.label])),sourceColors=new Map(),bodySlots=new Map();
 for(const part of parts){
  if(!sourceColors.has(part.id))sourceColors.set(part.id,new Set());
  const shades=sourceColors.get(part.id);
  for(const color of part.faceColors??[part.color])shades.add(color.toLowerCase());
 }
 let limit=4,filaments=[],assignments,palette,selected=null,brush=0,continuous=false;
 const customFilaments=new Map(),sourceSlots=new Map();
 let host,refresh,updateTools;
 function mapSlots(){palette=new Map([...assignments].map(([c,i])=>[c,filaments[i]]));}
 function resetPalette(){
  const automatic=filamentPalette(areas,limit);
  filaments=[...new Set(automatic.values())];
  // Reserve editable swatches for painting a model with fewer source colours than the limit.
  for(const extra of ['#ffffff','#202020','#cd5146','#4279ae']){
   if(filaments.length===limit)break;
   if(!filaments.includes(extra))filaments.push(extra);
  }
  assignments=new Map([...automatic].map(([c,dest])=>[c,filaments.indexOf(dest)]));
  for(const [slot,color] of customFilaments)if(slot<limit)filaments[slot]=color;
  for(const [color,slot] of sourceSlots)if(slot<limit)assignments.set(color,slot);
  mapSlots();
 }
 resetPalette();
 function state(){
  const bodyColors=new Map(),rowColors=new Map(),used=new Set();
  let changed=false;
  for(const [id,shades] of sourceColors){
   const override=bodySlots.has(id)?filaments[Math.min(bodySlots.get(id),limit-1)]:undefined;
   if(override)bodyColors.set(id,override);
   const colors=new Set();
   for(const shade of shades){
    const color=override??palette.get(shade);
    colors.add(color);used.add(color);if(color!==shade)changed=true;
   }
   if(colors.size===1)rowColors.set(id,[...colors][0]);
  }
  return {palette,bodyColors,rowColors,count:used.size,originalCount:areas.size,bodyCount:sourceColors.size,selected,changed};
 }
 function update(){
  const paint=state();updateTools?.(paint);refresh?.(paint);
 }
 function pick(id){
  selected=sourceColors.has(id)?id:null;
  if(continuous&&selected!==null)bodySlots.set(selected,brush);
  update();
 }
 function controls(){
  const panel=document.createElement('div');panel.className='four-color-panel';
  const toolbar=document.createElement('div');toolbar.className='four-color-brushes';
  toolbar.setAttribute('role','group');toolbar.setAttribute('aria-label','ボディーを塗る色');
  const buttons=filaments.map((color,i)=>{
   const button=document.createElement('button'),chip=document.createElement('span');
   button.type='button';button.dataset.paintSlot=String(i);button.setAttribute('aria-label','色 '+(i+1)+' で塗る');
   chip.className='four-color-swatch';button.append(chip,'色 '+(i+1));
   button.onclick=()=>{
    brush=i;
    if(selected===null)continuous=true;
    if(!continuous)bodySlots.set(selected,i);
    update();
   };
   toolbar.append(button);return button;
  });
  const repeatLabel=document.createElement('label'),repeat=document.createElement('input');
  repeat.type='checkbox';repeat.id='four-color-repeat';repeat.onchange=()=>{continuous=repeat.checked;update();};
  repeatLabel.append(repeat,' 同じ色で続けて塗る');
  const resetBody=document.createElement('button');resetBody.type='button';resetBody.id='four-color-reset-body';
  resetBody.textContent='この部品を自動配色に戻す';resetBody.onclick=()=>{bodySlots.delete(selected);update();};
  toolbar.append(repeatLabel,resetBody);
  const status=document.createElement('p');status.id='four-color-paint-status';status.setAttribute('role','status');
  panel.append(toolbar,status);
  updateTools=paint=>{
   const active=continuous?brush:filaments.indexOf(paint.rowColors.get(selected));
   buttons.forEach((button,i)=>{
    button.setAttribute('aria-pressed',String(i===active));
    button.firstChild.style.backgroundColor=colorChoiceRgb(filaments[i]);
    button.title='色 '+(i+1)+' · '+colorChoiceLabel(filaments[i]);
   });
   repeat.checked=continuous;resetBody.disabled=!bodySlots.has(selected);
   const name=selected===null?'':'「'+names.get(selected)+'」';
   const slot=bodySlots.has(selected)?Math.min(bodySlots.get(selected),limit-1):undefined;
   const painted=slot!==undefined?name+'を色 '+(slot+1)+' で着色。':'';
   if(continuous)status.textContent=(painted||name)+' 色 '+(brush+1)+' を塗る部品をクリックしてください。';
   else status.textContent=painted||(name?name+'の色を選んでください。':'プレビューの部品をクリックして、塗る色を選んでください。ドラッグで回転できます。');
  };
  const limitLabel=document.createElement('label'),limitSelect=document.createElement('select');
  limitSelect.id='four-color-limit';
  for(let n=1;n<=4;n++)limitSelect.add(new Option(n+'色',String(n)));
  limitSelect.value=String(limit);limitLabel.append('色数の上限 ',limitSelect);
  limitSelect.onchange=()=>{
   limit=Number(limitSelect.value);resetPalette();
   brush=Math.min(brush,limit-1);controls();update();
  };
  const details=document.createElement('details'),summary=document.createElement('summary'),grid=document.createElement('div');
  summary.textContent='パレットの色と元の色の割り当て（'+areas.size+'色）';grid.className='four-color-assignments';
  const slots=document.createElement('div');slots.className='four-color-slots';details.append(summary,slots,grid);
  const selects=[];
  const slotLabel=i=>(i+1)+' · '+colorChoiceLabel(filaments[i]);
  for(const [i,color] of filaments.entries()){
   const label=document.createElement('label'),input=document.createElement('input');
   input.type='color';input.value=colorChoiceRgb(color);input.setAttribute('aria-label','変換先の色 '+(i+1));
   label.append('色 '+(i+1)+' ',input);slots.append(label);
   input.onchange=()=>{filaments[i]=input.value;customFilaments.set(i,input.value);for(const select of selects)select.options[i].textContent=slotLabel(i);mapSlots();update();};
  }
  const cursor=assignments.entries(),more=document.createElement('button');more.type='button';more.hidden=true;
  function showMore(){
   const list=document.createDocumentFragment(),end=Math.min(selects.length+50,assignments.size);
   while(selects.length<end){
    const [color,slot]=cursor.next().value;
    const label=document.createElement('label'),swatch=document.createElement('span'),select=document.createElement('select');
    swatch.className='four-color-swatch';swatch.style.backgroundColor=colorChoiceRgb(color);
    select.setAttribute('aria-label',colorChoiceLabel(color)+' の変換先');
    filaments.forEach((_,i)=>select.add(new Option(slotLabel(i),String(i))));select.value=String(slot);
    select.onchange=()=>{const slot=Number(select.value);assignments.set(color,slot);sourceSlots.set(color,slot);mapSlots();update();};
    selects.push(select);label.append(swatch,colorChoiceLabel(color),' → ',select);list.append(label);
   }
   grid.append(list);more.hidden=selects.length===assignments.size;more.textContent='次の'+Math.min(50,assignments.size-selects.length)+'色を表示';
  }
  more.onclick=showMore;details.append(more);details.ontoggle=()=>{if(details.open&&!selects.length)showMore();};
  const restore=document.createElement('button');restore.type='button';restore.textContent='全体を自動配色に戻す';
  restore.onclick=()=>{customFilaments.clear();sourceSlots.clear();bodySlots.clear();resetPalette();continuous=false;controls();update();};details.append(restore);
  panel.append(limitLabel,details);host.replaceChildren(panel);updateTools(state());
 }
 return {pick,state,mount(element,onChange){host=element;refresh=onChange;controls();}};
}

export function fourColorEntry({label,read,apply}){
 let source,loaded;
 return {label,rows:[],action:'モデルに適用',paintModel:true,
  async load(current){
   if(!loaded){
    await new Promise(resolve=>setTimeout(resolve,0));if(!current())throw Error('変換を中止しました。');
    source=read();
    const parts=color3mfPreviewParts(source.parts,{rawColors:true}),names=new Map(source.parts.map(p=>[p.id,p.name]));
    const rows=[...names].map(([id,label])=>({id,label}));
    loaded={parts,rows,painter:createFourColorPainter(parts,rows)};
   }
   return loaded;
  },run:(_,paint)=>apply(source.bodies,paint)
 };
}
