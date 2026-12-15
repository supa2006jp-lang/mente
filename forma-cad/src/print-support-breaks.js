import * as R from 'replicad';
import {supportShapeBounds as bounds,supportBoxesTouch} from './print-support-solid-groups.js';
import {supportOverlapVolume as overlap} from './print-support-boolean.js';

// Machine the finished support only. A full-width slot releases the sections,
// a bounded slot leaves a break-away connection at either end.
export function separateSupport(original,cuts,records,p,onProgress){
 const owned=[],hold=s=>(owned.push(s),s);
 let shape=original,kept;
 const summary=[];
 const [low,high]=bounds(original);
 try{
  for(const [i,cut]of cuts.entries()){
   const {axis,at,width,start,end}=cut;
   onProgress?.({stage:'サポートの分割位置を確認しています（'+(i+1)+' / '+cuts.length+'）'});
   const min=low.map(x=>x-1),max=high.map(x=>x+1);
   min[axis]=at-width/2;max[axis]=at+width/2;
   if(start!=null){min[1-axis]=start;max[1-axis]=end;}
   const tool=hold(R.makeBox(min,max));
   const volume=overlap(shape,tool);
   if(volume<.0001)throw Error('分割 '+(i+1)+' がサポートと交差しません。位置を変更するか削除してください。');
   shape=hold(shape.cut(tool));
   if(R.measureVolume(shape)<.001)throw Error('サポート全体がなくなるため、切り幅を小さくしてください。');
   summary.push({...cut,removedVolume:volume});
   // Leave the original 3MF support blockers intact: slicer-generated
   // material inside this slot would join the sections again.
  }
  const pieces=shape.solids.map(hold);
  for(const piece of pieces){
   const box=bounds(piece);
   if(box[0][2]<=p.bedZ+.001)continue;
   if(!records.length&&p.previewRibs?.some(r=>supportBoxesTouch(box,r.worldBounds||r.bounds)))continue;
   if(!records.some(({shape:wall})=>supportBoxesTouch(box,bounds(wall))&&overlap(piece,wall)>.001))
    throw Error('切断で薄皮か横つなぎが孤立します。分割位置をリブの間に移してください。');
  }
  kept=shape;
  return {shape,summary};
 }finally{for(const part of owned.reverse())if(part!==kept)part.delete();}
}
