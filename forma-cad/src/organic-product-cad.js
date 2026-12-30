import * as R from 'replicad';
import {validCadShape} from './cad-shape-check.js';
import {cadSubshapes} from './cad-topology.js';
import {supportNonDestructiveBoolean as combine} from './print-support-boolean.js';

function check(s,message,single=true){
 if(!validCadShape(s)||!(R.measureVolume(s)>.001))throw Error(message);
 if(single){
  const groups=cadSubshapes(s,'solid');
  try{if(groups.length!==1)throw Error(message);}
  finally{for(const g of groups)g.delete();}
 }
}
// Input remains owned by the caller. All intermediate cuts are private.
export function hardware(original,p){
 let stock=original.clone();
 try{
  if(p.magnet){
   const {x,y,z,r,reach}=p.magnet,cutter=R.makeCylinder(r,reach,[x,y,z],[0,1,0]);
   try{
    const before=R.measureVolume(stock),next=combine('cut',stock,cutter);
    stock.delete();stock=next;check(stock,'磁石穴の底と周囲の厚みを確認してください。');
    if(before-R.measureVolume(stock)<1e-4)throw Error('磁石穴の位置を確認してください。');
   }finally{cutter.delete();}
  }
  if(p.loop){
   const {x,y,z,r,outer,thick}=p.loop;
   const blank=R.makeCylinder(outer,thick,[x,y-thick/2,z],[0,1,0]);
   const drill=R.makeCylinder(r,thick+2,[x,y-thick/2-1,z],[0,1,0]);
   let loop;
   try{
    loop=combine('cut',blank,drill);
     if(p.loop.stem){
      const {bottom,radius,height}=p.loop.stem,neck=R.makeCylinder(radius,height,[x,y,bottom]);
      try{const next=combine('fuse',loop,neck);loop.delete();loop=next;}finally{neck.delete();}
     }
    const next=combine('fuse',stock,loop);
    stock.delete();stock=next;
    check(stock,'リングを取り付けられません。肉厚を変えてください。');
   }finally{loop?.delete();blank.delete();drill.delete();}
  }
  const result=stock;stock=null;return result;
 }finally{stock?.delete();}
}
export function engraving(base,plan){
 const {writing:a,offset,z,thickness}=plan;
 const [dx,dy,dz]=offset,level=z+dz+thickness-a.depth;
 function loop(points){
  const face=R.makePolygon(points.map(([x,y])=>[x+a.x+dx,y+a.y+dy,level]));
  try{return face.outerWire();}finally{face.delete();}
 }
 const punches=[];let all,cut;
 try{
  for(const item of a.shapes){
   const wire=loop(item.loop),holes=[];let face,dir;
   try{
    for(const hole of item.holes)holes.push(loop(hole));
    face=R.makeFace(wire,holes);dir=new R.Vector([0,0,a.depth+1]);
    punches.push(R.basicFaceExtrusion(face,dir));
   }finally{face?.delete();dir?.delete();wire.delete();for(const w of holes)w.delete();}
  }
  all=R.makeCompound(punches);punches.length=0;
  cut=combine('cut',base,all);
  check(cut,'文字を彫れませんでした。名前を短くするか、文字を少し大きくしてください。');
  const volume=a.shapes.reduce((sum,q)=>{
   const area=points=>Math.abs(points.reduce((n,[x,y],j)=>{const r=points[(j+1)%points.length];return n+x*r[1]-y*r[0];},0)/2);
   return sum+area(q.loop)-q.holes.reduce((n,h)=>n+area(h),0);
  },0)*a.depth;
  if(Math.abs(R.measureVolume(base)-R.measureVolume(cut)-volume)>.012)throw Error('文字の形を確認してください。');
  const result=cut;cut=null;return result;
 }finally{all?.delete();cut?.delete();for(const p of punches)p.delete();}
}
export function samplePiece(body,plan){
 let box;
 if(plan.kind==='custom'){
  const i=plan.view==='side'?1:0,j=1-i,at=plan.lo[j],length=plan.hi[j]-at;
  const face=R.makePolygon(plan.loop.map(([u,z])=>i?[at,u,z]:[u,at,z]));
  const v=new R.Vector(i?[length,0,0]:[0,length,0]);
  try{box=R.basicFaceExtrusion(face,v);}finally{v.delete();face.delete();}
 }else box=R.makeBox(plan.lo,plan.hi);
 let cut;
 try{
  cut=combine('common',body,box);
  check(cut,'切り出す部分がありません。作例と位置を確認してください。',false);
  // A neighbouring prop may nick the sample box. Retain the main piece
  // before splitting its colours. Two disconnected soles are intentional.
  if(plan.kind!=='feet'){
   const solids=cadSubshapes(cut,'solid');
   try{
    if(solids.length>1){
     const largest=solids.reduce((a,b)=>R.measureVolume(a)>R.measureVolume(b)?a:b);
     const next=largest.clone();cut.delete();cut=next;
    }
   }finally{for(const solid of solids)solid.delete();}
  }
  if(plan.kind==='custom'){
   const bounds=cut.boundingBox;
   try{plan.bottom=plan.view==='side'?bounds.bounds[0][0]:-bounds.bounds[1][1];}finally{bounds.delete();}
  }
  const result=cut;cut=null;return result;
 }finally{cut?.delete();box.delete();}
}
// Apply exactly the same rigid transform to every colour of the proof.
export function orientedProof(piece,plan){
 let moved=piece.clone();
 if(plan.kind==='custom')moved=moved.rotate(-90,[0,0,0],plan.view==='side'?[0,1,0]:[1,0,0]).translateZ(-plan.bottom);
 else if(plan.kind==='face')moved=moved.rotate(-90,[0,0,0],[1,0,0]).translateZ(plan.hi[1]);
 else moved=moved.translateZ(-(plan.bottom??plan.lo[2]));
 return moved;
}
