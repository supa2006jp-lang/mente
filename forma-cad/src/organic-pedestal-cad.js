import {engraving} from './organic-product-cad.js';
import * as R from 'replicad';
import {cadSubshapes} from './cad-topology.js';
import {validCadShape} from './cad-shape-check.js';
import {supportNonDestructiveBoolean} from './print-support-boolean.js';

function assertSolid(shape){
 if(!validCadShape(shape)||!(R.measureVolume(shape)>1e-5))throw Error('台座を作れません。足裏や余白を調整してください。');
 const solids=cadSubshapes(shape,'solid');
 try{if(solids.length!==1)throw Error('足元をひと続きにしてから台座を追加してください。');}
 finally{for(const item of solids)item.delete();}
}
function disc(a){
 const [dx,dy,dz]=a.offset,center=[a.x+dx,a.y+dy,a.z+dz];
 if(a.rx===a.ry)return R.makeCylinder(a.rx,a.thickness,center);
 return R.drawEllipse(a.rx,a.ry).sketchOnPlane('XY',center).extrude(a.thickness);
}
export function mountBase(original,a){
 let base=disc(a),body;
 try{
  if(a.writing){
   const marked=engraving(base,a);
   base.delete();base=marked;
  }
  if(a.mode==='fused'){
   body=supportNonDestructiveBoolean('fuse',original,base);
   assertSolid(body);base.delete();base=null;
  }else{
   const [dx,dy,dz]=a.offset;
   for(const [x,y] of a.pins){
    const socket=R.makeCylinder(a.pinR+a.clearance,a.pinH+.4+1,[x,y,a.floor-1]);
    const pin=R.makeCylinder(a.pinR,a.pinH+1,[x+dx,y+dy,a.floor+dz-1]);
    try{
     const prior=body||original;
     const cut=supportNonDestructiveBoolean('cut',prior,socket);
     body?.delete();body=cut;
     const combined=base.fuse(pin);
     base.delete();base=combined;
    }finally{socket.delete();pin.delete();}
   }
   assertSolid(body);assertSolid(base);
   if(R.measureVolume(original)-R.measureVolume(body)<1)throw Error('足裏に受け穴を作れません。「一体式」をお試しください。');
  }
  const result={base,body};base=null;body=null;return result;
 }finally{base?.delete();body?.delete();}
}
