import * as R from 'replicad';
import {splitArticulations} from './organic-articulation.js';
import {jointPlan} from './organic-joints.js';
import {splitKeyed} from './organic-surface-tools.js';
import {splitRegions} from './organic-split.js';
import {inks} from './organic-regions.js';

// Socket operations precede colour inlays. Each side therefore includes its
// own part of a stripe crossing a seam. Pins are never carved by a colour.
export function splitFigure(body,s,regions,emit,progress){
 const pieces=[body],pins=[],hardware=[],temps=new Set(),out=[],paint=[],partNames=[];
 // Retain only the current branch tips. The starting body belongs to the
 // caller and is never inserted into the owned set.
 const release=old=>{if(temps.delete(old))old.delete();};
 const keep=(shape,previous)=>{const copy=shape.clone();temps.add(copy);release(previous);return copy;};
 const ink=regions.length?(s.inks||inks)[0]:undefined;
 let originalVolume=0;
 try{
  for(const {j,index,order,error} of jointPlan(s)){
   if(error)throw Error('B4 '+order+'　'+error);
   const cut=[];
   try{
    const result=splitKeyed(pieces[index],{id:s.id,joint:j},(_,shape)=>cut.push(keep(shape)),progress);
    hardware.push(result.b4);
   }catch(e){throw Error('B4 '+order+'　'+(e.message||'分割位置を確認してください。'));}
   release(pieces[index]);pieces[index]=cut[0];pieces.push(cut[1]);pins.push(cut[2]);
  }
  const articulated=s.articulations?.length?splitArticulations(pieces,s,keep,progress):null;
  const used=new Set();
  for(const [i,shape] of pieces.entries()){
   const section=String.fromCharCode(65+i),id=s.id+(i===0?'':i===1?'-side':'-side-'+i);
   const part=regions.length?splitRegions(shape,{...s,id},regions,
    (key,cell,_,color)=>out.push([key,keep(cell),undefined,color]),progress,true):null;
   const volume=part?.originalVolume??R.measureVolume(shape);
   originalVolume+=volume;
   if(!part){
    out.push([id,shape]);partNames.push({id,name:articulated?.sectionTitles[section]||'有機造形 '+section,section});continue;
   }
   release(shape);
   let total=0;
   for(const r of part.regions){
    const name=(articulated?.sectionTitles[section]||section)+' ・ '+r.name;
    if(r.id!==id)used.add(Number(r.id.slice((id+'-region-').length)));
    total+=r.volume;
    partNames.push({id:r.id,name,section});
    paint.push({...r,name,section});
   }
   if(Math.abs(volume-total)>Math.max(.001,volume*2e-5))throw Error('部品 '+section+' の色の境界を確認してください。');
  }
  const lost=regions.filter(r=>!used.has(r.id));
  if(lost.length)throw Error(lost.map(r=>r.name).join('、')+' が分割した部品に残りません。色の範囲と角穴を確認してください。');
  for(const [i,pin] of pins.entries()){
   const id=s.id+'-B4'+(i?'-'+(i+1):'');
   out.push([id,pin,undefined,ink]);
   partNames.push({id,name:'B4 角ピン'+(pins.length>1?' '+(i+1):''),section:'pin'});
  }
  for(const args of out)emit(...args);
  return {partNames,...(articulated||{b4:hardware[0],joints:hardware}),originalVolume,...(regions.length?{regions:paint}:{})};
 }finally{for(const q of temps)q.delete();}
}
