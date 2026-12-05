import * as R from 'replicad';
import {fuseSolid} from './solid-fuse.js';

// Revolve a single section so a cap and a post on the same face form one part.
function revolve(path){
 return path.close().sketchOnPlane('XZ').revolve([0,0,1]);
}

export function wheelEnd(d,x,top){
 const cap=d.capOwner==='wheel',post=d.postOwner==='wheel';
 const underside=top+d.wheelGap,radius=cap?d.outer:d.neckRadius;
 // Without a full lid a small blind hub still carries a post narrower than the pin.
 const roof=underside+(cap?d.capThickness:1.6);
 const path=R.draw([d.bore,top]).lineTo([d.neckRadius,top]);
 if(cap)path.lineTo([d.neckRadius,underside]).lineTo([radius,underside]);
 path.lineTo([radius,roof]);
 if(post){
  if(d.postRadius!==radius)path.lineTo([d.postRadius,roof]);
  path.lineTo([d.postRadius,roof+d.postLength]);
 }
 path.lineTo([0,roof+(post?d.postLength:0)]).lineTo([0,underside]).lineTo([d.bore,underside]);
 const end=revolve(path);
 return x?end.translate([x,0,0]):end;
}

export function frameEnd(d){
 const post=d.postOwner==='frame';
 if(d.capOwner!=='frame')return R.makeCylinder(d.postRadius,d.postLength,[0,0,-d.postLength]);
 const bottom=-d.frameGap-d.capThickness;
 const path=R.draw([0,0]);
 if(d.frameGap){
  // Connect the back plate to the rigid rim and bearing only, leaving the spring free.
  const rim=(d.ringInner+d.outer)/2;
  path.lineTo([d.bearing,0]).lineTo([d.bearing,-d.frameGap]).lineTo([rim,-d.frameGap]).lineTo([rim,0]);
 }
 path.lineTo([d.outer,0]).lineTo([d.outer,bottom]);
 if(post){
  if(d.postRadius!==d.outer)path.lineTo([d.postRadius,bottom]);
  path.lineTo([d.postRadius,bottom-d.postLength]);
 }
 path.lineTo([0,bottom-(post?d.postLength:0)]);
 return revolve(path);
}

export function frameBedRim(d){
 // The back post prints upright on the inverted frame. Its rim and original pin both touch the bed.
 const inner=d.pawlSide==='inside'?d.valleyRadius:d.ringInner;
 return R.drawCircle(d.outer).cut(R.drawCircle((inner+d.outer)/2)).sketchOnPlane('XY',d.frameHeight).extrude(d.pinTop-d.frameHeight);
}

export function endFaceOnBed(body,height){
 // These perpendicular reflections give an exact half turn: (x, y, z) -> (x, -y, height-z).
 // An approximate sin(π) can split otherwise identical STL vertices at Z=0.
 return body.mirror('XZ').mirror('XY',[0,0,height/2]);
}

// Consume the original on success, just like replicad's placement transforms.
export function joinRatchetEnd(body,end){
 try{
  const joined=fuseSolid(body,end),solids=joined.solids;
  try{
   if(solids.length!==1){joined.delete();throw Error('選択した部品と蓋・円柱を一体にできません。寸法を確認してください');}
   body.delete();return joined;
  }finally{solids.forEach(s=>s.delete());}
 }finally{end.delete();}
}
