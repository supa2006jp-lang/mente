import * as R from 'replicad';
import {supportNonDestructiveBoolean as combine} from './print-support-boolean.js';
import {validCadShape} from './cad-shape-check.js';
import {cadSubshapes} from './cad-topology.js';

// Finish the conforming palms with a precise prismatic pocket. This is what
// guarantees the specified clearance despite coarse contour previews.
export function finishHold(body,plan){
 const [x,y,z]=plan.center;
 const face=R.makePolygon(plan.ring.map(([u,v])=>[x+u,y+v,z-1]));
 const vec=new R.Vector([0,0,plan.height+2]);
 let tool,res;
 const message='抱えた部分が細すぎます。抱える角度を小さくするか動物を大きくしてください。';
 try{
  tool=R.basicFaceExtrusion(face,vec);
  res=combine('cut',body,tool);
  if(!validCadShape(res))throw Error(message);
  const pieces=cadSubshapes(res,'solid');
  try{if(pieces.length!==1)throw Error(message);}finally{for(const t of pieces)t.delete();}
  const out=res;res=null;return out;
 }finally{res?.delete();face.delete();vec.delete();tool?.delete();}
}
