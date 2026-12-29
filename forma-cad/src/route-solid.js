import * as R from 'replicad';
import {planCable} from './path-planner.js';
import {solidBounds} from './trial-geometry.js';

export function buildCable(bodies,spec,emit){
 if(!Array.isArray(spec.avoid)||spec.avoid.length>500||bodies.has(spec.id))throw Error('配線と対象部品を確認してください。');
 const obstacles=spec.avoid.map(id=>{
  const b=bodies.get(id);if(!b)throw Error('配線で避ける部品が見つかりません。');
  const [min,max]=solidBounds(b);return {min,max};
 });
 const route=planCable(spec,obstacles);
 const pieces=[];let spine,outer,inner,body;
 try{
  for(const edge of route.segments)pieces.push(edge.length===3?R.makeThreePointArc(...edge):R.makeLine(...edge));
  spine=R.assembleWire(pieces);
  const profile=new R.Plane(pieces[0].pointAt(0),undefined,pieces[0].tangentAt(0));
  const sweep=r=>{
   const wire=R.drawCircle(r).sketchOnPlane(profile).wire;
   try{return R.genericSweep(wire,spine,{transitionMode:'right'});}finally{wire.delete();}
  };
  const rad=spec.diameter/2;
  outer=sweep(rad);
  if(spec.wall){inner=sweep(rad-spec.wall);body=outer.cut(inner);}else body=outer.clone();
  const expected=route.length*Math.PI*(rad**2-(spec.wall?(rad-spec.wall)**2:0));
  const volume=R.measureVolume(body);
  if(!Number.isFinite(volume)||Math.abs(Math.abs(volume)-expected)>Math.max(.0001,.0001*expected))throw Error('配線が自分自身と重なります。端点・曲げ半径を調整してください。');
  emit(spec.id,body);
  return route;
 }finally{for(const p of [body,inner,outer,spine,...pieces])p?.delete();}
}
