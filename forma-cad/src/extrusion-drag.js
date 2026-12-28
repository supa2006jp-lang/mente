// Match the display direction and drag axis even when looking straight down
// the extrusion normal, where its screen projection has no usable length.
export function extrusionDragAxis(point,nextPoint,pixelsPerMm){
 const dx=nextPoint.x-point.x,dy=nextPoint.y-point.y;
 return Math.hypot(dx,dy)>=.1?{dx,dy}:{dx:0,dy:-Math.max(.001,pixelsPerMm)};
}
export function extrusionArrowAngle(axis,depth){
 const sign=depth<0?-1:1;
 return Math.atan2(axis.dy*sign,axis.dx*sign)*180/Math.PI+90;
}
// A distance is measured from the start face, even if its world coordinate
// or the previous input is fractional. Do not skip mm ticks on a coarse grid.
export function extrusionSnapStep(step,fine=false){
 return Math.max(.1,Math.min(fine ? .1 : 1,step));
}
export function extrusionDragDistance(raw,{snapEnabled=false,step=10,fine=false}={}){
 const value=Math.max(-10000,Math.min(10000,raw)),sign=value<0?-1:1;
 if(snapEnabled&&Number.isFinite(step)&&step>0){
  const spacing=extrusionSnapStep(step,fine);
  // Snap symmetrically across zero without creating a zero-length extrusion.
  const ticks=Math.max(1,Math.round(Math.abs(value)/spacing));
  return {value:sign*Math.min(10000,Number((ticks*spacing).toFixed(8))),snapped:true};
 }
 return {value:sign*Math.max(.1,Math.abs(value)),snapped:false};
}
