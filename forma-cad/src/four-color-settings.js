import {filamentPalette} from './filament-palette.js';

const spareColors=['#ffffff','#202020','#cd5146','#4279ae'];
const defaults=limit=>({limit,pins:new Map(),custom:new Map(),sources:new Map(),bodies:new Map()});

export function createFourColorSettings(areas){
 let settings=defaults(4),filaments,assignments,palette,lockedSlots,revision=0;
 const undo=[],redo=[];

 function rebuild(){
  const {limit,pins,custom,sources}=settings;
  const automatic=filamentPalette(areas,limit,pins.keys());
  filaments=Array(limit).fill(null);
  lockedSlots=new Map();
  const reserved=[...pins].sort(([a,i],[b,j])=>i-j||a.localeCompare(b));
  for(const [color,preferred] of reserved){
   const slot=preferred<limit&&filaments[preferred]===null?preferred:filaments.indexOf(null);
   filaments[slot]=color;lockedSlots.set(color,slot);
  }
  for(const color of new Set([...automatic.values(),...spareColors])){
   const slot=filaments.indexOf(null);
   if(slot<0)break;
   if(!filaments.includes(color))filaments[slot]=color;
  }
  assignments=new Map([...automatic].map(([c,to])=>[c,filaments.indexOf(to)]));
  for(const [slot,color] of custom)if(slot<limit&&!pins.has(filaments[slot]))filaments[slot]=color;
  for(const [color,slot] of sources)if(slot<limit&&!pins.has(color))assignments.set(color,slot);
  palette=new Map([...assignments].map(([color,slot])=>[color,filaments[slot]]));
  revision++;
 }
 rebuild();

 // Brush strokes store one body and two slot numbers, regardless of the size of the mesh.
 function edit(write,before,after,changesPalette){
  if(before===after)return;
  write(after);
  if(changesPalette)rebuild();
  undo.push({write,before,after,changesPalette});redo.length=0;
 }
 function changeSlot(map,key,value,changesPalette=true){
  edit(v=>{if(v===undefined)map.delete(key);else map.set(key,v);},map.get(key),value,changesPalette);
 }
 function travel(forward){
  const from=forward?redo:undo,to=forward?undo:redo,step=from.pop();
  if(!step)return;
  step.write(forward?step.after:step.before);
  if(step.changesPalette)rebuild();
  to.push(step);
 }
 function pin(color){
  if(!areas.has(color)||settings.pins.has(color)||settings.pins.size>=settings.limit)return;
  const open=filaments.map((_,i)=>i).filter(i=>![...lockedSlots.values()].includes(i));
  const exact=open.find(i=>filaments[i]===color);
  const used=new Set([...settings.bodies.values(),...settings.sources.values(),...settings.custom.keys()]);
  const slot=exact??open.findLast(i=>!used.has(i))??open.at(-1);
  changeSlot(settings.pins,color,slot);
 }
 return {
  get filaments(){return filaments;},get palette(){return palette;},get assignments(){return assignments;},
  get limit(){return settings.limit;},get lockedSlots(){return lockedSlots;},get bodySlots(){return settings.bodies;},
  get revision(){return revision;},get canUndo(){return undo.length>0;},get canRedo(){return redo.length>0;},
  paint:(id,slot)=>changeSlot(settings.bodies,id,slot,false),pin,unpin:color=>changeSlot(settings.pins,color,undefined),
  setLimit(n){if(Number.isInteger(n)&&n>=Math.max(1,settings.pins.size)&&n<=4)edit(v=>{settings.limit=v;},settings.limit,n,true);},
  setFilament(slot,color){if(![...lockedSlots.values()].includes(slot)&&color!==filaments[slot])changeSlot(settings.custom,slot,color);},
  assign(color,slot){if(!settings.pins.has(color)&&slot!==assignments.get(color))changeSlot(settings.sources,color,slot);},
  reset(){
   const {limit,pins,custom,sources,bodies}=settings;
   if(pins.size||custom.size||sources.size||bodies.size)edit(v=>{settings=v;},settings,defaults(limit),true);
  },
  travel
 };
}
