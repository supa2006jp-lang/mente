import {createPaintTracker,countPaintedFaces,colorRuns} from './paint-ranges.js';
import {color3mfPreviewParts} from './color-3mf-parts.js';
import {colorChoiceLabel,colorChoiceRgb} from './color-choice.js';
import {colorSurfaceAreas,matchFilamentSlots} from './filament-palette.js';
import {createFourColorSettings} from './four-color-settings.js';
import {createFilamentPresetControls} from './four-color-presets.js';
import {createColorRegions,paintedRegionFaces} from './four-color-regions.js';
import {createPaintSpatialIndex} from './four-color-spatial.js';
import {bambuModelPlacement} from './bambu-preview.js';
import {brushStroke,mirrorBrushHit,namedMirrorPlane,plateCenter,refinedPrintSources} from './four-color-brush.js';
import {createSurfacePaintTools} from './surface-paint-tools.js';

export function createFourColorPainter(parts,rows){
 const areas=colorSurfaceAreas(parts.map(p=>({...p,colors:p.faceColors})));
 const names=new Map(rows.map(row=>[row.id,row.label])),sourceColors=new Map(),byBody=new Map();
 parts=parts.map((part,i)=>part.paintIndex===i?part:{...part,paintIndex:i});
 for(const part of parts){
  if(!sourceColors.has(part.id))sourceColors.set(part.id,new Set());
  if(!byBody.has(part.id))byBody.set(part.id,[]);
  byBody.get(part.id).push(part);
  const shades=sourceColors.get(part.id);
  for(const value of part.faceColors??[part.color])shades.add(value.toLowerCase());
 }
 const settings=createFourColorSettings(areas);
 const trackPaint=createPaintTracker();
 let lastCounts=new Map(),lastBases=new Map();
 let regions=createColorRegions(parts),refinedSources=new Map();
 const checked=new Set(),normalize=value=>value.normalize('NFKC').toLowerCase();
 const searchNames=new Map([...names].map(([id,label])=>[id,normalize(label)]));
 let selected=null,brush=0,continuous=false,sampling=false,notice='';
 let query='',terms=[],inspectSlot=null,savedOrder=false,presets;
 let host,refresh,updateTools,uiRevision,partial=false,region=null,revision=-1,cached;
 let crease=45,pickedFace=null,showPicked=false,spatial;
 let tool='',diameter=1.2,mirror=false,axis=-1,plane=null,partners=[],selectedAreas=[],pickedHits=[],printSpace={scale:1},baseline;
 const mirrorPlanes=new Map();
 const adjacent=new WeakMap();
 const hoverRegion=(id,index,face)=>regions.regionAt(id,index,face,crease);
 const geometry=()=>spatial??=createPaintSpatialIndex(parts);
 function markArea(area,kind){
  return {...area,tool:kind,runs:area.runs.map(r=>({...r,limit:parts[r.index].triangles.length/3}))};
 }
 function hitGroup(hit){
  if(!hit||!mirror)return hit?[hit]:[];
  const spatial=geometry(),plate=parts[hit.index].ribPlate,key=plate?JSON.stringify([plate.layoutId,plate.index]):'model';
  if(!mirrorPlanes.has(key))mirrorPlanes.set(key,namedMirrorPlane(spatial,names,hit.index));
  const automatic=mirrorPlanes.get(key),direction=axis<0?automatic.axis:axis;
  const offset=plane??(direction===automatic.axis?automatic.offset:plateCenter(spatial,hit.index,direction));
  const pair=automatic.opposites.get(hit.id),paired=axis<0&&plane===null&&pair;
  const other=mirrorBrushHit(spatial,hit,paired?pair.normal:direction,paired?pair.offset:offset,.25/(printSpace.scale||1),paired?pair.id:undefined);
  return other&&(other.index!==hit.index||other.point.distanceToSquared(hit.point)>1e-12)?[hit,other]:[hit];
 }
 function modelHit(hit){
  const placement=printSpace.placement;if(!placement||!hit)return hit;
  const point=hit.point.clone();for(let k=0;k<3;k++)point.setComponent(k,(point.getComponent(k)-placement.offset[k])/placement.scale);
  return {...hit,point};
 }
 const input={
  get draw(){return !!tool;},
  hover(hit){
   const hits=hitGroup(modelHit(hit));if(!hits.length)return null;
   if(tool){
    const placement=printSpace.placement,radius=diameter/2/(printSpace.scale||1)*(placement?.scale??1);
    return {rings:hits.map(h=>{const point=h.point.clone();if(placement)point.multiplyScalar(placement.scale).add({x:placement.offset[0],y:placement.offset[1],z:placement.offset[2]});
     return {point,normal:h.normal,radius};}),erase:tool==='erase',color:colorChoiceRgb(settings.filaments[brush])};
   }
   const areas=hits.map(h=>partial?hoverRegion(h.id,h.index,h.face):{runs:parts.filter(p=>p.id===h.id).map(p=>({index:p.paintIndex,start:0,count:p.triangles.length/3}))});
   return {runs:areas.flatMap(a=>a?.runs??[])};
  },
  stroke(samples){
   if(!tool||!samples.length)return;
   const hits=samples.flatMap(h=>hitGroup(modelHit(h))),radius=diameter/2/(printSpace.scale||1);
   if(tool==='erase'&&!parts.some(p=>p.brushUnderlay)&&!Array.from(settings.regionSlots.keys()).some(a=>a.tool==='brush')){notice='この配色で消せるブラシ跡はありません。';update();return;}
   const before=coloring(),erasable=(part,face)=>before.brushMasks.get(part.paintIndex)?.[face]??(!before.bodySlots.has(part.id)&&!!part.brushUnderlay?.[face]);
   const stroke=brushStroke(parts,geometry(),hits,radius,tool==='erase'?erasable:null);
   if(!stroke?.areas.length)return;
   if(stroke.refined){
    parts=stroke.parts;for(const [id,list] of byBody)byBody.set(id,list.map(p=>parts[p.paintIndex]));
    regions=createColorRegions(parts);spatial=null;refinedSources=refinedPrintSources(parts);
   }
   selected=samples[0].id;region=null;pickedFace=null;partners=[];showPicked=false;
   settings.paintAreas(stroke.areas.map(a=>markArea(a,tool)),brush);
   notice=(tool==='erase'?'ブラシ跡を消しました。':'ブラシで塗りました。')+(mirror&&hits.length===samples.length?' 対称位置は重なっているか、対応する面がありません。':'');
   update();
  }
 };
 function paintPicked(slot){
  if(selectedAreas.length>1)settings.paintAreas(selectedAreas.map(a=>markArea(a,'region')),slot);
  else if(region)paintRegion(region,slot);
 }
 function coloring(){
  if(revision===settings.paintRevision)return cached;
  const {filaments,limit,palette,assignments}=settings;
  const hiddenColors=new Map();
  function lowerSlot(part,color){
   if(settings.bodySlots.has(part.id))return -1;
   if(assignments.has(color))return assignments.get(color);
   if(!hiddenColors.has(color))hiddenColors.set(color,matchFilamentSlots([color],filaments,settings.lockedSlots).get(color));
   return hiddenColors.get(color);
  }
  const track=trackPaint(parts,settings);
  const layers=paintedRegionFaces(parts,settings.regionSlots,limit,lowerSlot,track);
  const summaries=new Map(),bases=new Map();
  const bodyColors=new Map(),bodySlots=new Map(),rowColors=new Map(),used=new Set(),usedSlots=new Map();
  let changed=false;
  for(const [id,shades] of sourceColors){
   const override=settings.bodySlots.has(id)?Math.min(settings.bodySlots.get(id),limit-1):undefined;
   if(override!==undefined){bodySlots.set(id,override);bodyColors.set(id,filaments[override]);}
   const colors=new Set(),slots=new Set();usedSlots.set(id,slots);
   for(const part of byBody.get(id)){
    const i=part.paintIndex,faces=layers.faceSlots.get(i);
    const summary=countPaintedFaces(part,faces,override,assignments,filaments,lastCounts.get(i),track.ranges.get(i));
    summaries.set(i,summary);
    if(summary.changed)changed=true;
    summary.counts.forEach((n,slot)=>{
     if(n>0){const color=filaments[slot];slots.add(slot);colors.add(color);used.add(color);}
    });
   }
   if(colors.size===1)rowColors.set(id,[...colors][0]);
  }
  revision=settings.paintRevision;
  const brushBases=new Map();
  for(const part of parts){
   const index=part.paintIndex,src=part.sourcePart??index,offset=refinedSources.get(src)?.offsets.get(index)??part.faceStart??0;
   if(!part.brushUnderlay&&!layers.brushMasks.has(index))continue;
   if(!brushBases.has(src))brushBases.set(src,[]);const runs=brushBases.get(src),mask=layers.brushMasks.get(index),lower=layers.under.get(index);
   const segments=colorRuns(part.triangles.length/3,i=>{
    if(mask?!mask[i]:!part.brushUnderlay?.[i]||bodySlots.has(part.id))return;
    const slot=lower?.[i]>=0?lower[i]:part.brushUnderlay?.[i]?lowerSlot(part,part.brushUnderlay[i]):-1;
    return filaments[slot>=0?slot:bodySlots.get(part.id)??assignments.get((part.faceColors?.[i]??part.color).toLowerCase())];
   },lastBases.get(index)??(part.brushUnderlay?undefined:[]),track.ranges.get(index));
   bases.set(index,segments);
   for(const {start,count,value:color} of segments){
    const last=runs.at(-1);
    if(last&&last.color===color&&last.start+last.count===offset+start)last.count+=count;
    else runs.push({start:offset+start,count,color});
   }
  }
  lastCounts=summaries;lastBases=bases;
  return cached={...layers,revision,palette,bodyColors,rowColors,bodySlots,sourceSlots:assignments,filaments,usedSlots,count:used.size,changed,refinedSources,brushBases,surfaceParts:parts};
 }
 function state(){
  const paint=coloring(),visibleIds=new Set();let matchingBodies=0;
  for(const [id,slots] of paint.usedSlots)if(inspectSlot===null||slots.has(inspectSlot)){
   matchingBodies++;if(terms.every(word=>searchNames.get(id)?.includes(word)))visibleIds.add(id);
  }
  return {...paint,filamentOrder:settings.hasSpools||savedOrder?paint.filaments:null,surfaceInput:(tool||mirror)&&!sampling&&inspectSlot===null&&!checked.size?input:null,canPreview:partial&&!sampling&&inspectSlot===null&&!checked.size,previewRegion:showPicked?(selectedAreas.length>1?{runs:selectedAreas.flatMap(a=>a.runs)}:region):null,
   inspectSlot,visibleIds,matchingBodies,query,checked,originalCount:areas.size,bodyCount:sourceColors.size,selected,changed:paint.changed,sampling};
 }
 function update(){
  brush=Math.min(brush,settings.limit-1);
  if(inspectSlot!==null)inspectSlot=Math.min(inspectSlot,settings.limit-1);
  if(host&&uiRevision!==settings.revision)controls();
  const paint=state();updateTools?.(paint);refresh?.(paint);
 }
 function paintRegion(area,slot){
  const {faceSlots}=coloring();
  const alreadyExplicit=area.runs.every(({index,start,count})=>{
   const slots=faceSlots.get(index);if(!slots)return false;
   for(let i=start;i<start+count;i++)if(slots[i]!==slot)return false;
   return true;
  });
  if(!alreadyExplicit)settings.paintRegion(markArea(area,'region'),slot);
 }
 function neighbors(item){
  const paint=coloring();if(item.revision!==paint.revision)return [];
  if(!adjacent.has(item))adjacent.set(item,geometry().contactSlots(item,paint));
  return adjacent.get(item);
 }
 function pick(id,sourceColor,index,face,hit){
  selected=sourceColors.has(id)?id:null;
  notice='';region=null;pickedFace=null;showPicked=false;selectedAreas=[];partners=[];
  const hits=hit?hitGroup(modelHit(hit)):[];pickedHits=hits;
  if(selected!==null)partners=[...new Set([selected,...hits.map(h=>h.id)])];
  if(selected!==null&&sampling){
   const shades=sourceColors.get(selected);
   const color=sourceColor?.toLowerCase()??(shades.size===1?[...shades][0]:null);
   if(!shades.has(color))notice='この部品には複数の元色があります。残したい面をクリックしてください。';
   else if(settings.lockedSlots.has(color))notice=colorChoiceLabel(color)+' は固定済みです。';
   else if(settings.lockedSlots.size===settings.limit)notice='固定する色が上限に達しました。固定色を1つ解除すると追加できます。';
   else{settings.pin(color);notice=colorChoiceLabel(color)+' を固定しました。';}
  }else if(selected!==null&&inspectSlot===null&&!checked.size&&!tool){
   if(partial){
    if(Number.isInteger(index)){pickedFace=[selected,index,face];region=hoverRegion(...pickedFace);}
    if(region)selectedAreas=[...new Set([region,...hits.map(h=>hoverRegion(h.id,h.index,h.face)).filter(Boolean)])];
    if(continuous&&region)paintPicked(brush);else showPicked=!!region;
   }else if(continuous)settings.paintMany(partners,brush);
  }
  update();
 }
 function travel(forward){notice='';showPicked=false;settings.travel(forward);update();}
 function search(value){query=value;terms=normalize(value).trim().split(/\s+/).filter(Boolean);update();}
 function check(ids,on){for(const id of ids){if(on&&sourceColors.has(id))checked.add(id);else checked.delete(id);}if(checked.size){partial=false;region=null;}notice='';update();}
 function controls(){
  const {filaments,limit,assignments,lockedSlots}=settings;
  const oldDetails=host.querySelector('details'),wasOpen=oldDetails?.open;
  const oldGrid=host.querySelector('.four-color-assignments');
  const oldCount=oldGrid?.querySelectorAll('select').length??0,scroll=oldGrid?.scrollTop??0;
  const active=host.contains(document.activeElement)?document.activeElement:null;
  uiRevision=settings.revision;
  const panel=document.createElement('div');panel.className='four-color-panel';
  const toolbar=document.createElement('div');toolbar.className='four-color-brushes';
  toolbar.setAttribute('role','group');toolbar.setAttribute('aria-label','ボディーを塗る色');
  const buttons=filaments.map((color,i)=>{
   const button=document.createElement('button'),chip=document.createElement('span');
   button.type='button';button.dataset.paintSlot=String(i);button.setAttribute('aria-label','色 '+(i+1)+' で塗る');
   chip.className='four-color-swatch';button.append(chip,'色 '+(i+1));
   button.onclick=()=>{
    if(inspectSlot!==null){inspectSlot=i;update();return;}
    brush=i;
    if(checked.size){settings.paintMany(checked,i);notice=checked.size+'部品を色 '+(i+1)+' で塗りました。';}
    else if(tool){if(tool==='erase')tool='brush';notice='';}
    else if(partial){if(region&&!continuous){paintPicked(i);showPicked=false;}else if(!region)continuous=true;}
    else{if(selected===null)continuous=true;if(!continuous)settings.paintMany(partners.length?partners:[selected],i);}
    update();
   };
   toolbar.append(button);return button;
  });
  const repeatLabel=document.createElement('label'),repeat=document.createElement('input');
  repeat.type='checkbox';repeat.id='four-color-repeat';repeat.onchange=()=>{continuous=repeat.checked;update();};
  repeatLabel.append(repeat,' 同じ色で続けて塗る');
  const partialButton=document.createElement('button');partialButton.type='button';partialButton.id='four-color-region';partialButton.textContent='部分塗り';
  partialButton.title='クリックした面から、辺でつながった同じ元色の面を塗ります';
  partialButton.onclick=()=>{partial=!partial;tool='';region=null;pickedFace=null;selectedAreas=[];showPicked=false;notice='';update();};
  const creaseLabel=document.createElement('label'),angle=document.createElement('select');angle.id='four-color-crease';
  angle.add(new Option('平面のみ','0'));
  for(const n of [15,30,45,60,90])angle.add(new Option(n+'°で止める',String(n)));
  angle.add(new Option('制限なし','all'));creaseLabel.append('折れ目 ',angle);
  angle.onchange=()=>{crease=angle.value==='all'?null:Number(angle.value);region=pickedFace?hoverRegion(...pickedFace):null;selectedAreas=region?[...new Set([region,...pickedHits.map(h=>hoverRegion(h.id,h.index,h.face)).filter(Boolean)])]:[];showPicked=!!region;update();};
  const resetBody=document.createElement('button');resetBody.type='button';resetBody.id='four-color-reset-body';
  resetBody.textContent='この部品を自動配色に戻す';resetBody.onclick=()=>{settings.paint(selected,undefined);update();};
  const undo=document.createElement('button'),redo=document.createElement('button');
  undo.type=redo.type='button';undo.id='four-color-undo';redo.id='four-color-redo';
  undo.textContent='取り消し';redo.textContent='やり直し';undo.title='直前の着色を取り消す（Ctrl+Z）';redo.title='着色をやり直す（Ctrl+Y）';
  undo.onclick=()=>travel(false);redo.onclick=()=>travel(true);
  toolbar.append(partialButton,creaseLabel,repeatLabel,resetBody,undo,redo);
  const surfaceTools=createSurfacePaintTools(toolbar,(action,value)=>{
   if(action==='tool'){tool=tool===value?'':value;partial=false;continuous=false;}
   if(action==='diameter')diameter=value;if(action==='mirror')mirror=value;
   if(action==='axis'){axis=value;plane=null;}if(action==='plane')plane=value;
   notice='';region=null;pickedFace=null;partners=[];selectedAreas=[];showPicked=false;update();
  });
  const pins=document.createElement('div');pins.className='four-color-pins';
  const locate=document.createElement('button');locate.type='button';locate.id='four-color-locate';
  locate.onclick=()=>{inspectSlot=inspectSlot===null?brush:null;sampling=false;notice='';update();};
  const sample=document.createElement('button');sample.type='button';sample.id='four-color-sample';
  sample.onclick=()=>{sampling=!sampling;inspectSlot=null;notice='';update();};
  const count=document.createElement('span');count.textContent='固定色 '+lockedSlots.size+' / '+limit;
  pins.append(locate,sample,count);
  for(const [color,slot] of lockedSlots){
   const remove=document.createElement('button'),chip=document.createElement('span');
   remove.type='button';remove.dataset.releaseColor=color;remove.setAttribute('aria-label',colorChoiceLabel(color)+' の固定を解除');
   chip.className='four-color-swatch';chip.style.backgroundColor=colorChoiceRgb(color);
   remove.append(chip,'色 '+(slot+1)+' ×');remove.title=colorChoiceLabel(color)+' の固定を解除';
   remove.onclick=()=>{settings.unpin(color);notice='';update();};pins.append(remove);
  }
  const status=document.createElement('p');status.id='four-color-paint-status';status.setAttribute('role','status');
  panel.append(toolbar,pins,status);
  updateTools=paint=>{
   const active=inspectSlot??(continuous||checked.size||partial||tool?brush:filaments.indexOf(paint.rowColors.get(selected)));
   buttons.forEach((button,i)=>{
    button.setAttribute('aria-pressed',String(!sampling&&i===active));button.disabled=sampling;
    button.firstChild.style.backgroundColor=colorChoiceRgb(filaments[i]);
    const action=inspectSlot!==null?' の場所を表示':checked.size?' でチェックした部品を塗る':' で塗る';
    button.setAttribute('aria-label','色 '+(i+1)+action);
    button.title='色 '+(i+1)+' · '+colorChoiceLabel(filaments[i])+action;
   });
   repeat.checked=continuous;repeat.disabled=sampling||inspectSlot!==null||checked.size>0;
   partialButton.setAttribute('aria-pressed',String(partial));partialButton.disabled=sampling||inspectSlot!==null||checked.size>0;
   repeat.disabled||=!!tool;surfaceTools({tool,diameter,mirror,axis,plane,disabled:partialButton.disabled});
   creaseLabel.hidden=!partial;angle.value=String(crease??'all');angle.disabled=partialButton.disabled;
   resetBody.disabled=sampling||inspectSlot!==null||checked.size>0||(!settings.bodySlots.has(selected)&&!paint.paintedBodies.has(selected));
   locate.setAttribute('aria-pressed',String(inspectSlot!==null));locate.textContent=inspectSlot===null?'この色の場所':'全色に戻る';
   undo.disabled=!settings.canUndo;redo.disabled=!settings.canRedo;
   sample.setAttribute('aria-pressed',String(sampling));sample.textContent=sampling?'着色に戻る':'元の色を拾う';
   const name=selected===null?'':'「'+names.get(selected)+'」';
   const slot=settings.bodySlots.has(selected)?Math.min(settings.bodySlots.get(selected),limit-1):undefined;
   const painted=slot!==undefined?name+'を色 '+(slot+1)+' で着色。':'';
   if(sampling)status.textContent=(notice?notice+' ':'')+'元の配色を表示中です。残したい面をクリックし、終わったら「着色に戻る」を押してください。';
   else if(inspectSlot!==null)status.textContent='色 '+(inspectSlot+1)+' を使う部品は '+paint.matchingBodies+' 件です。上の色を押すと強調する面が切り替わります。';
   else if(checked.size)status.textContent=notice||'チェックした '+checked.size+' 部品に塗る色を選んでください。';
   else if(tool)status.textContent=notice||(tool==='erase'?'なぞった範囲のブラシ跡を消し、下の配色に戻します。':'表面をクリックまたはドラッグして塗ります。')+' Shift＋ドラッグで回転。';
   else if(partial)status.textContent=continuous?'光った範囲をクリックすると色 '+(brush+1)+' で塗ります。':region?name+'の選択範囲に塗る色を選んでください。':'面にポインターを合わせて範囲を確認し、クリックして色を選んでください。';
   else if(continuous)status.textContent=(painted||name)+' 色 '+(brush+1)+' を塗る部品をクリックしてください。';
   else status.textContent=painted||(name?name+'の色を選んでください。':'プレビューの部品をクリックして、塗る色を選んでください。');
  };
  const limitLabel=document.createElement('label'),limitSelect=document.createElement('select');
  limitSelect.id='four-color-limit';
  for(let n=1;n<=4;n++){const option=new Option(n+'色',String(n));option.disabled=n<lockedSlots.size;limitSelect.add(option);}
  limitSelect.value=String(limit);limitLabel.append('色数の上限 ',limitSelect);
  limitSelect.onchange=()=>{settings.setLimit(Number(limitSelect.value));notice='';update();};
  const details=document.createElement('details'),summary=document.createElement('summary'),grid=document.createElement('div');
  summary.textContent='A1 miniのパレットと元の色の割り当て（'+areas.size+'色）';grid.className='four-color-assignments';
  const slots=document.createElement('div');slots.className='four-color-slots';
  presets??=createFilamentPresetControls({read:()=>settings.filaments,onSave:()=>{savedOrder=true;update();},
   apply:colors=>{settings.loadFilaments(colors);notice='';update();}});
  details.append(summary,slots,presets.element,grid);
  const slotLabel=i=>(i+1)+' · '+colorChoiceLabel(filaments[i]);
  for(const [i,color] of filaments.entries()){
   const label=document.createElement('label'),input=document.createElement('input');
   input.type='color';input.value=colorChoiceRgb(color);input.setAttribute('aria-label','変換先の色 '+(i+1));
   label.append('色 '+(i+1)+' ',input);slots.append(label);
   input.disabled=lockedSlots.has(color)&&lockedSlots.get(color)===i;
   input.onchange=()=>{settings.setFilament(i,input.value);update();};
  }
  const cursor=assignments.entries(),more=document.createElement('button');more.type='button';more.hidden=true;let shown=0;
  function showMore(){
   const list=document.createDocumentFragment(),end=Math.min(shown+50,assignments.size);
   while(shown<end){
    const [color,slot]=cursor.next().value;
    const label=document.createElement('label'),swatch=document.createElement('span'),select=document.createElement('select');
    swatch.className='four-color-swatch';swatch.style.backgroundColor=colorChoiceRgb(color);
    select.setAttribute('aria-label',colorChoiceLabel(color)+' の変換先');
    filaments.forEach((_,i)=>select.add(new Option(slotLabel(i),String(i))));select.value=String(slot);
    select.disabled=lockedSlots.has(color);
    select.onchange=()=>{settings.assign(color,Number(select.value));update();};
    const row=document.createElement('div'),pin=document.createElement('button');
    pin.type='button';pin.dataset.pinColor=color;pin.textContent=select.disabled?'固定中':'固定';
    pin.setAttribute('aria-label',colorChoiceLabel(color)+' を固定');pin.setAttribute('aria-pressed',String(select.disabled));
    pin.disabled=!select.disabled&&lockedSlots.size===limit;
    pin.onclick=()=>{if(lockedSlots.has(color))settings.unpin(color);else settings.pin(color);notice='';update();};
    shown++;label.append(swatch,colorChoiceLabel(color),' → ',select);row.append(label,pin);list.append(row);
   }
   grid.append(list);more.hidden=shown===assignments.size;more.textContent='次の'+Math.min(50,assignments.size-shown)+'色を表示';
  }
  more.onclick=showMore;details.append(more);details.ontoggle=()=>{if(details.open){presets.refresh();if(!shown)showMore();}};
  const restore=document.createElement('button');restore.type='button';restore.textContent='全体を自動配色に戻す';
  restore.onclick=()=>{settings.reset();continuous=false;partial=false;tool='';region=null;partners=[];selectedAreas=[];sampling=false;inspectSlot=null;notice='';update();};details.append(restore);
  details.open=!!wasOpen;
  if(wasOpen||oldCount)do{showMore();}while(shown<Math.min(oldCount,assignments.size));
  panel.append(limitLabel,details);host.replaceChildren(panel);grid.scrollTop=scroll;
  if(active){
   const label=active.getAttribute('aria-label');
   const replacement=active.id?document.getElementById(active.id):label?host.querySelector('[aria-label="'+CSS.escape(label)+'"]'):null;
   (replacement??sample).focus({preventScroll:true});
  }
 }
 baseline=coloring();
 return {pick,state,travel,search,check,get regions(){return regions;},names,hoverRegion,get geometry(){return geometry();},get baseline(){return baseline;},
  configureSpace(options){printSpace=options??{scale:1};},
  applyTrial(id,slot){if(!sourceColors.has(id)||!Number.isInteger(slot)||slot<0||slot>=settings.limit)return;settings.paint(id,slot);update();},
  neighbors,mergeDetail(item,slot){
   if(!neighbors(item).includes(slot))return false;
   paintRegion(item,slot);selected=item.id;region=null;pickedFace=null;showPicked=false;update();return true;
  },
  selectDetail(id){selected=id;region=null;pickedFace=null;showPicked=false;update();},
  mount(element,onChange){host=element;refresh=onChange;controls();updateTools(state());}};
}

export function fourColorEntry({label,read,apply,lineWidth=.42,printProfile}){
 let source,loaded;
 return {label,rows:[],action:'モデルに適用',paintModel:true,
  async load(current){
   if(!loaded){
    await new Promise(resolve=>setTimeout(resolve,0));if(!current())throw Error('変換を中止しました。');
    source=read();
    const parts=color3mfPreviewParts(source.parts,{rawColors:true}),names=new Map(source.parts.map(p=>[p.id,p.name]));
    const rows=[...names].map(([id,label])=>({id,label}));
    const plates=source.parts.some(p=>p.ribPlate),placement=bambuModelPlacement(source.parts,true);
    loaded={parts,rows,painter:createFourColorPainter(parts,rows),printCheck:{scale:plates?1:placement.scale,lineWidth,assumeFit:!plates,layerPlacement:placement,printProfile}};
   }
   return loaded;
  },run:(_,paint)=>apply(source.bodies,paint)
 };
}
