import {snapOffsetDrag} from './offset-extrusion-snap.js';

// Use the projected vertices, not the corners of an axis-aligned box. For an
// inclined reference the latter can be well beyond the ends of the part.
export function projectedLimits(mesh,normal){
 const points=mesh.geometry.getAttribute('position');
 if(!points?.count)return null;
 const m=mesh.matrixWorld.elements,{x,y,z}=normal;
 const a=x*m[0]+y*m[1]+z*m[2],b=x*m[4]+y*m[5]+z*m[6],c=x*m[8]+y*m[9]+z*m[10];
 const translation=x*m[12]+y*m[13]+z*m[14];
 let min=Infinity,max=-Infinity;
 for(let i=0;i<points.count;i++){
  const d=a*points.getX(i)+b*points.getY(i)+c*points.getZ(i);
  min=Math.min(min,d);max=Math.max(max,d);
 }
 return min<max?{min:min+translation,max:max+translation}:null;
}

const clean=value=>Number(value.toFixed(6));

// All positions exposed by the controls are relative to the chosen plane.
// A hinged box loses half the seam on each side of the split.
export function splitSpan(limits,origin=0,rim=0,seam=0){
 if(!limits)return null;
 const low=clean(limits.min-origin-rim+seam/2),high=clean(limits.max-origin+rim-seam/2);
 if(![low,high].every(Number.isFinite))return null;
 return {low,high,center:clean((low+high)/2)};
}
export function splitLengths(span,offset){
 if(!span||!Number.isFinite(offset))return null;
 const lower=clean(offset-span.low),upper=clean(span.high-offset);
 return {lower,upper,inside:lower>0&&upper>0};
}
export function fromSplitEnd(span,side,length){
 if(!span||!Number.isFinite(length)||length<0)return null;
 return clean(side==='lower'?span.low+length:span.high-length);
}
export function dragPosition(raw,step,{altKey,shiftKey}={}){
 if(step&&!altKey)return snapOffsetDrag(raw,step,shiftKey);
 return Math.round(Math.max(-10000,Math.min(10000,raw))*1000)/1000;
}
export function nudgePosition(value,direction,step,fine=false){
 const distance=(step||1)/(fine?10:1);
 // Move to the next grid line, including from a manually typed offset.
 const next=step?(Math.floor(direction*value/distance+1e-9)+1)*distance*direction:value+direction*distance;
 return clean(Math.max(-10000,Math.min(10000,next)));
}
