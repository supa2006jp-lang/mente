import {filamentPalette,matchFilamentSlots} from './filament-palette.js';
import {isColorChoice,colorChoiceLabel} from './color-choice.js';

const spareColors=['#ffffff','#202020','#cd5146','#4279ae'];
const defaults=limit=>({limit,spools:null,pins:new Map(),custom:new Map(),sources:new Map(),bodies:new Map(),regions:new Map()});

export function createFourColorSettings(areas){
 let settings=defaults(4),filaments,assignments,palette,lockedSlots,revision=0,paintRevision=0;
 const undo=[],redo=[];

 function rebuild(){
  const {limit,spools,pins,custom,sources}=settings;
  const automatic=filamentPalette(areas,limit,pins.keys());
  filaments=Array(limit).fill(null);
  lockedSlots=new Map();
  const reserved=[...pins].sort(([a,i],[b,j])=>i-j||a.localeCompare(b));
  for(const [color,preferred] of reserved){
   const slot=preferred<limit&&filaments[preferred]===null?preferred:filaments.indexOf(null);
   filaments[slot]=color;lockedSlots.set(color,slot);
  }
  if(spools)for(let i=0;i<limit;i++)filaments[i]??=spools[i]??null;
  for(const color of new Set([...automatic.values(),...spareColors])){
   const slot=filaments.indexOf(null);
   if(slot<0)break;
   if(!filaments.includes(color))filaments[slot]=color;
  }
  assignments=new Map([...automatic].map(([c,to])=>[c,filaments.indexOf(to)]));
  const reservedSlots=new Set(lockedSlots.values());
  for(const [slot,color] of custom)if(slot<limit&&!reservedSlots.has(slot))filaments[slot]=color;
  if(spools)assignments=matchFilamentSlots(areas.keys(),filaments,lockedSlots);
  for(const [color,slot] of sources)if(slot<limit&&!pins.has(color))assignments.set(color,slot);
  palette=new Map([...assignments].map(([color,slot])=>[color,filaments[slot]]));
  revision++;
 }
 rebuild();

 function edit(write,before,after,changesPalette){
  if(before===after)return;
  write(after);paintRevision++;
  if(changesPalette)rebuild();
  undo.push({write,before,after,changesPalette});redo.length=0;
 }
 function changeSlot(map,key,value,changesPalette=true){
  edit(v=>{if(v===undefined)map.delete(key);else map.set(key,v);},map.get(key),value,changesPalette);
 }
 function travel(forward){
  const from=forward?redo:undo,to=forward?undo:redo,step=from.pop();
  if(!step)return;
  step.write(forward?step.after:step.before);paintRevision++;
  if(step.changesPalette)rebuild();
  to.push(step);
 }
 function pin(color){
  if(!areas.has(color)||settings.pins.has(color)||settings.pins.size>=settings.limit)return;
  const open=filaments.map((_,i)=>i).filter(i=>![...lockedSlots.values()].includes(i));
  const exact=open.find(i=>filaments[i]===color);
  const used=new Set([...settings.bodies.values(),...settings.regions.values(),...settings.sources.values(),...settings.custom.keys()]);
  const slot=exact??open.findLast(i=>!used.has(i))??open.at(-1);
  changeSlot(settings.pins,color,slot);
 }
 function loadFilaments(colors){
  if(!Array.isArray(colors)||!colors.length||colors.length>4||!colors.every(isColorChoice))throw Error('パレットの色を読み込めませんでした。');
  const spools=colors.map(c=>c.toLowerCase()),pins=new Map();
  for(const color of settings.pins.keys()){
   const slot=spools.indexOf(color);
   if(slot<0)throw Error('固定色 '+colorChoiceLabel(color)+' が含まれていません。この色の固定を解除すると呼び出せます。');
   pins.set(color,slot);
  }
  if(settings.spools&&settings.limit===spools.length&&settings.custom.size===0&&spools.every((c,i)=>c===settings.spools[i]))return;
  edit(v=>{settings=v;},settings,{...settings,limit:spools.length,spools,pins,custom:new Map()},true);
 }
 function paintMany(ids,slot){
  const map=settings.bodies,regions=settings.regions,targets=new Set(ids);
  const changed=[...targets].filter(id=>map.get(id)!==slot).map(id=>[id,map.get(id)]);
  const removed=[...regions].filter(([region])=>targets.has(region.id));
  const ordered=removed.length?[...regions]:[];
  if(!changed.length&&!removed.length)return;
  edit(forward=>{
   for(const [id,before] of changed){const value=forward?slot:before;if(value===undefined)map.delete(id);else map.set(id,value);}
   if(forward){for(const [region] of removed)regions.delete(region);}
   else if(removed.length){regions.clear();for(const [region,value] of ordered)regions.set(region,value);}
  },false,true,false);
 }
 return {
  get filaments(){return filaments;},get palette(){return palette;},get assignments(){return assignments;},
  get limit(){return settings.limit;},get lockedSlots(){return lockedSlots;},get bodySlots(){return settings.bodies;},
  get revision(){return revision;},get canUndo(){return undo.length>0;},get canRedo(){return redo.length>0;},
  get regionSlots(){return settings.regions;},get paintRevision(){return paintRevision;},
  paintAreas(areas,slot){
   if(!areas.length)return;
   const map=settings.regions;
   edit(on=>{for(const area of areas){if(on)map.set(area,slot);else map.delete(area);}},false,true,false);
  },
  paintRegion(region,slot){
   const before=settings.regions;
   if(!before.has(region)){changeSlot(before,region,slot,false);return;}
   if(before.get(region)===slot&&[...before.keys()].at(-1)===region)return;
   const after=new Map(before);
   after.delete(region);if(slot!==undefined)after.set(region,slot);
   edit(map=>{settings.regions=map;},before,after,false);
  },
  paint:(id,slot)=>paintMany([id],slot),paintMany,loadFilaments,get hasSpools(){return settings.spools!==null;},
  pin,unpin:color=>changeSlot(settings.pins,color,undefined),
  setLimit(n){if(Number.isInteger(n)&&n>=Math.max(1,settings.pins.size)&&n<=4)edit(v=>{settings.limit=v;},settings.limit,n,true);},
  setFilament(slot,color){if(![...lockedSlots.values()].includes(slot)&&color!==filaments[slot])changeSlot(settings.custom,slot,color);},
  assign(color,slot){if(!settings.pins.has(color)&&slot!==assignments.get(color))changeSlot(settings.sources,color,slot);},
  reset(){
   const {limit,pins,custom,sources,bodies}=settings;
   if(settings.spools||pins.size||custom.size||sources.size||bodies.size||settings.regions.size)edit(v=>{settings=v;},settings,defaults(limit),true);
  },
  travel
 };
}
