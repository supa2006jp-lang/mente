import {color3mfPreviewParts} from './color-3mf.js';
import {colorChoiceLabel,colorChoiceRgb} from './color-choice.js';
import {colorSurfaceAreas,filamentPalette,remapPartColors} from './filament-palette.js';

export function fourColorEntry({label,read,apply}){
 let source,areas,automatic,assignments,filaments,host,refresh,limit=4;
 const palette=()=>new Map([...assignments].map(([color,slot])=>[color,filaments[slot]]));
 function reset(){
  automatic=filamentPalette(areas,limit);
  filaments=[...new Set(automatic.values())];
  assignments=new Map([...automatic].map(([color,representative])=>[color,filaments.indexOf(representative)]));
 }
 function controls(){
  const panel=document.createElement('div');panel.className='four-color-panel';
  const limitLabel=document.createElement('label'),limitSelect=document.createElement('select');
  limitSelect.id='four-color-limit';
  for(let n=1;n<=4;n++)limitSelect.add(new Option(n+'色',String(n)));
  limitSelect.value=String(limit);limitLabel.append('色数の上限 ',limitSelect);panel.append(limitLabel);
  limitSelect.onchange=()=>{limit=Number(limitSelect.value);reset();controls();refresh();};
  const slots=document.createElement('div');slots.className='four-color-slots';panel.append(slots);
  const selects=[];
  const slotLabel=i=>(i+1)+' · '+colorChoiceLabel(filaments[i]);
  for(const [i,color] of filaments.entries()){
   const label=document.createElement('label'),input=document.createElement('input');
   input.type='color';input.value=colorChoiceRgb(color);input.setAttribute('aria-label','変換先の色 '+(i+1));
   label.append('色 '+(i+1)+' ',input);slots.append(label);
   input.onchange=()=>{filaments[i]=input.value;for(const select of selects)select.options[i].textContent=slotLabel(i);refresh();};
  }
  const details=document.createElement('details'),summary=document.createElement('summary'),grid=document.createElement('div');
  summary.textContent='元の色の割り当て（'+automatic.size+'色）';grid.className='four-color-assignments';details.append(summary,grid);
  const cursor=assignments.entries(),more=document.createElement('button');more.type='button';more.hidden=true;
  function showMore(){
   const rows=document.createDocumentFragment(),end=Math.min(selects.length+50,assignments.size);
   while(selects.length<end){
    const [color,slot]=cursor.next().value;
    const label=document.createElement('label'),swatch=document.createElement('span'),select=document.createElement('select');
    swatch.className='four-color-swatch';swatch.style.backgroundColor=colorChoiceRgb(color);
    select.setAttribute('aria-label',colorChoiceLabel(color)+' の変換先');
    filaments.forEach((_,i)=>select.add(new Option(slotLabel(i),String(i))));select.value=String(slot);
    select.onchange=()=>{assignments.set(color,Number(select.value));refresh();};
    selects.push(select);label.append(swatch,colorChoiceLabel(color),' → ',select);rows.append(label);
   }
   grid.append(rows);more.hidden=selects.length===assignments.size;more.textContent='次の'+Math.min(50,assignments.size-selects.length)+'色を表示';
  }
  more.onclick=showMore;details.append(more);details.ontoggle=()=>{if(details.open&&!selects.length)showMore();};
  const restore=document.createElement('button');restore.type='button';restore.textContent='自動割り当てに戻す';
  restore.onclick=()=>{reset();controls();refresh();};details.append(restore);panel.append(details);host.replaceChildren(panel);
 }
 return {label,rows:[],action:'モデルに適用',
  controls(element,update){host=element;refresh=update;if(source)controls();},
  get blocked(){return !assignments||![...assignments].some(([color,slot])=>filaments[slot]!==color);},
  async load(current){
   if(!source){
    // Let the dialog paint before collecting the triangle colours of a large model.
    await new Promise(resolve=>setTimeout(resolve,0));if(!current())throw Error('変換を中止しました。');
    const input=read();areas=colorSurfaceAreas(input.parts);source=input;reset();controls();
   }
   const mapped=palette(),parts=source.parts.map(p=>remapPartColors(p,mapped));
   const count=new Set(mapped.values()).size;
   const detail='変換前 '+mapped.size+'色 → 変換後 '+count+'色 ／ '+source.bodies.length+' 部品。'+
    (this.blocked?'現在の色と同じです。':'適用すると部品と面の色を変更します。「元に戻す」で元の配色に戻せます。');
   const preview=color3mfPreviewParts(parts),names=new Map(parts.map(p=>[p.id,p.name]));
   return {detail,rows:[...names].map(([id,label])=>({id,label})),parts:preview,data:mapped};
  },run:map=>apply(source.bodies,map)
 };
}
