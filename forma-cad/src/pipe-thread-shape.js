import * as R from 'replicad';
import * as THREE from 'three';
import {checkedPipeThread} from './pipe-thread.js';

// A transverse section samples one pitch of the 55° Whitworth profile.
// Tangent roundings meet straight flanks at ±27.5° to the radial direction.
// Use the tabulated height (rounded to microns) to keep both diameters exact.
function section(size,shift){
 const {height:h,pitch:p,diameter}=size,beta=27.5*Math.PI/180;
 const c=Math.cos(beta),s=Math.sin(beta);
 const r=(p/4*c-h/2*s)/(1-s),t=r*c/p;
 const breaks=[-t,t,.5-t,.5+t,1-t],edges=[];
 function point(turn){
  const x=Math.abs(turn-Math.round(turn))*p,v=Math.min(x,p/2-x);
  const rise=v<=r*c?r-Math.sqrt(r*r-v*v):h/2-(p/4-v)*c/s;
  const radius=diameter/2+shift-(x<p/4?h-rise:rise);
  return [radius*Math.cos(2*Math.PI*turn),radius*Math.sin(2*Math.PI*turn),0];
 }
 try{
  for(let i=1;i<breaks.length;i++){
   const a=breaks[i-1],b=breaks[i];
   const samples=Array.from({length:41},(_,j)=>point(a+(b-a)*j/40));
   edges.push(R.makeBSplineApproximation(samples,{tolerance:1e-6,degMax:8}));
  }
  return R.assembleWire(edges);
 }finally{edges.forEach(e=>e.delete());}
}

// Rotate the section around a straight spine. Both sexes use the same tool,
// including the same start phase, rather than offsetting two different helices.
// Sweeping more than a few dozen turns at once can lose turns in OCCT. Reuse
// integral spans and sew just their side faces, with a single cap at each end.
export function pipeThreadTool(size,length,leftHand,shift=0){
 const resources=[],hold=o=>(resources.push(o),o);
 try{
  const wire=hold(section(size,shift)),step=size.pitch*4,parts=[];
  function span(height){
   const spine=hold(R.assembleWire([hold(R.makeLine([0,0,0],[0,0,height]))]));
   const auxiliarySpine=hold(R.makeHelix(size.pitch,height,1,undefined,undefined,leftHand));
   const result=R.genericSweep(wire,spine,{auxiliarySpine},true);
   resources.push(...result);return result;
  }
  let repeated;
  for(let z=0;z<length-1e-8;z+=step){
   const last=z+step+size.pitch*.5>=length;
   const [side,start,end]=last?span(length-z):(repeated??=span(step));
   if(z===0)parts.push(hold(R.makeFace(start)));
   parts.push(z?hold(side.clone().translate([0,0,z])):side);
   if(last){parts.push(hold(R.makeFace(end).translate([0,0,z])));break;}
  }
  return R.makeSolid(parts);
 }finally{resources.reverse().forEach(o=>o.delete());}
}

function countSolids(shape){
 const parts=shape.solids;
 try{return parts.length;}finally{parts.forEach(p=>p.delete());}
}

export function pipeThreadShape(base,selected,spec,length,onProgress,makeTool=pipeThreadTool){
 const size=checkedPipeThread(spec),{origin,normal,internal,radius}=selected;
 const distance=spec.threadCylinderOffset??0;
 if(!Number.isFinite(distance)||Math.abs(distance)>size.pitch*.4+1e-8||
   spec.threadFaceOffsets?.some((d,i)=>Math.abs(d-(i<3?distance:0))>1e-8)){
  throw Error('管用平行ねじは、ねじ全体のプル距離をピッチの40%以内で指定してください');
 }
 const shift=internal?-distance:distance;
 const high=size.diameter/2+shift,low=high-size.height;
 const seam=internal?Math.max(radius,high+.04):Math.min(radius,low-.04);
 if(seam<=.05)throw Error('ねじの根元の厚みが足りません');
 const resources=[],hold=o=>(resources.push(o),o);
 const z=new THREE.Vector3(0,0,1),angle=z.angleTo(normal)*180/Math.PI,axis=z.cross(normal);
 const place=shape=>{
  if(angle>1e-6)shape=shape.rotate(angle,[0,0,0],axis.length()<1e-6?[1,0,0]:axis.normalize().toArray());
  return hold(shape.translate(origin.toArray()));
 };
 const cylinder=r=>hold(R.makeCylinder(r,length));
 const band=(inner,outer)=>hold(cylinder(outer).cut(cylinder(inner)));
 let result;
 try{
  // Keep the core and the passage of a hollow pipe intact. Only replace
  // material in the cylindrical band and axial span that were selected.
  const wall=place(internal?band(radius,seam+.03):band(seam-.03,radius));
  const missing=hold(wall.cut(base));
  if(Math.abs(R.measureVolume(missing))>Math.max(.0001,R.measureVolume(wall)*1e-6))
   throw Error(size.designation+' のねじ山を支える肉厚が足りません。呼び・加工範囲・元の円筒を確認してください');
  let core=base;
  if(Math.abs(seam-radius)>1e-6){
   const trim=place(internal?band(radius-.01,seam):band(seam,radius+.01));
   core=hold(base.cut(trim));
  }
  onProgress?.({stage:size.designation+' の管用平行ねじを作成しています'});
  // A crest tangent to an unthreaded shoulder leaves a zero-width sliver
  // in its planar face. Leave a short runout at that shoulder, inside the
  // requested length. Keep the original helix phase and both diameters.
  const start=spec.fullLength?0:(selected.fromTop?selected.height-length-(spec.offset||0):spec.offset||0);
  const runout=Math.min(.02,length/8);
  const touches=radius>=low-.005&&radius<=high+.005;
  const lead=touches&&start>1e-6?runout:0;
  const tail=touches&&start+length<selected.height-1e-6?runout:0;
  let tool=hold(makeTool(size,length-lead-tail,!!spec.leftHand,shift));
  if(lead)tool=hold(tool.rotate((spec.leftHand?-360:360)*lead/size.pitch,[0,0,0],[0,0,1]).translate([0,0,lead]));
  const sleeve=hold(R.makeCylinder(internal?seam+.02:seam-.02,length-lead-tail,[0,0,lead]));
  const shell=hold(internal?sleeve.cut(tool):tool.cut(sleeve));
  result=core.fuse(place(shell));
  const check=new (R.getOC().BRepCheck_Analyzer)(result.wrapped,true,false);
  try{
   if(!check.IsValid()||countSolids(result)!==countSolids(base))throw Error('管用平行ねじを一体化できません。呼びと加工範囲を確認してください');
  }finally{check.delete();}
  const out=result;result=null;return out;
 }finally{result?.delete();resources.reverse().forEach(o=>o.delete());}
}
