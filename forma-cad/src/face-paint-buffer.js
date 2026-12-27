import * as THREE from 'three';
import {colorChoiceRgb} from './color-choice.js';
import {mappedColor} from './filament-palette.js';

// One non-indexed triangle holds three RGB triples. The paint layer creates
// a new immutable slot array on each edit (including erase / undo).
const pendingFull=new WeakSet();
export function fillFaceColors(attribute,shades,palette,base,override,slots,filaments,{partial=false,previous,changes,stats}={}){
 const count=attribute.count/3,values=new Map();
 if(previous&&previous.length!==count||slots&&slots.length!==count)partial=false;
 if(!attribute.version){
  attribute.setUsage(THREE.DynamicDrawUsage);
  attribute.onUpload(()=>{pendingFull.delete(attribute);attribute.clearUpdateRanges();});
  partial=false;
 }
 let changed=0,start=-1;
 function flush(end){
  if(start<0)return;
  if(partial&&!pendingFull.has(attribute))attribute.addUpdateRange(start*9,(end-start)*9);
  start=-1;
 }
 const ranges=partial&&changes&&changes.from===previous&&changes.to===slots?changes.ranges:null;
 for(const [a,b] of ranges||[[0,count]]){
  if(stats)stats.visited=(stats.visited||0)+b-a;
  for(let i=a;i<b;i++){
   const slot=slots?.[i]??-1;
   if(partial&&slot===(previous?.[i]??-1)){flush(i);continue;}
   if(start<0)start=i;
   const source=shades?.[i]??base;
   const shade=slot>=0?filaments[slot]:override??(palette?mappedColor(source,palette):source);
   let paint=values.get(shade);
   if(!paint){paint=new THREE.Color(colorChoiceRgb(shade));values.set(shade,paint);}
   for(let j=0;j<3;j++)paint.toArray(attribute.array,i*9+j*3);
   changed++;
  }
  flush(b);
 }
 if(!changed)return 0;
 // Several strokes can land before a frame. Preserve their pending ranges
 // and never downgrade a full palette refresh to just the final stroke.
 if(!partial||attribute.updateRanges.length>512){
  attribute.clearUpdateRanges();pendingFull.add(attribute);
 }
 attribute.needsUpdate=true;
 return changed;
}
