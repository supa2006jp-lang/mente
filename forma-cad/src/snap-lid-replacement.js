import {checkRidgeFit,ridgeDimensions,resolveRidge} from './snap-lid-ridge.js';
import {entrySettings} from './snap-lid-entry.js';

const round=n=>Number(n.toFixed(9));
export function replacementSpec(original,values){
 const result={...resolveRidge(original)};
 // A printed body cannot follow clearance changes in a replacement lid
 // or the three test pairs. Keep its actual, compensated height.
 if(values.clearance!==original.clearance)delete result.targetRetention;
 // The original outside contour and neck inset stay fixed. Only the lid
 // inner face moves. In particular, do not derive a new width from clearance.
 const c=values.clearance;
 result.clearance=c;
 result.lidWall=round(original.lidWall+original.clearance-c);
 for(const key of ['grooveDepth','grooveWidth','grooveTop','openingGroove','openingMode','openingFace','openingSide','openingWidth','openingHeight','openingDepth']){
  if(values[key]===undefined)delete result[key];else result[key]=values[key];
 }
 if(!original.openingGroove&&values.openingGroove)result.openingStyle='ledge';
 return result;
}

export function fixedGroove(p){
 const fit=ridgeDimensions(p);
 return {grooveWidth:fit.grooveWidth,grooveDepth:fit.grooveDepth,
  ...(Math.abs(fit.grooveTop-fit.grooveBottom)>1e-8?{grooveTop:fit.grooveTop}:{})};
}

export function sampleSettings(p,step){
 if(!Number.isFinite(step)||step<.01||step>.5)throw Error('テスト片のすき間の刻みは0.01〜0.50 mmで指定してください。');
 return [1,0,-1].map((scale,i)=>{
  const clearance=round(p.clearance+scale*step);
  const spec=replacementSpec(p,{...p,...fixedGroove(p),clearance});
  try{
   if(clearance<.05||clearance>1||spec.lidWall<1.2)throw Error('すき間は0.05〜1 mm、蓋の肉厚は1.2 mm以上必要です。');
   entrySettings(spec,checkRidgeFit(spec));
  }catch(e){throw Error('テスト片 '+(i+1)+'（'+clearance+' mm）を作れません。'+e.message+' 刻みを小さくしてください。');}
  return spec;
 });
}
