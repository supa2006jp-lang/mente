import * as R from 'replicad';
import {fuseSolids} from './solid-fuse.js';
import {cadMesh} from './cad-mesh.js';
import {solidBounds} from './trial-geometry.js';
import {packFrames,rail,side,gateSites} from './sprue-pack.js';
import {planPrintPlates,printBed,printLayoutBounds} from './print-layout.js';

// Raised numerals have a continuous 0.75 mm stroke and do not depend on
// system fonts. The small overlap at the bottom joins them to the rail.
const glyphs=[
 [[0,0],[4,0],[4,6],[0,6]],
 [[1,0],[4,0],[4,1],[3,1],[3,6],[2,6],[.5,4.5],[1.2,3.8],[2,4.6],[2,1],[1,1]],
 [[0,6],[4,6],[4,2.5],[1,2.5],[1,1],[4,1],[4,0],[0,0],[0,3.5],[3,3.5],[3,5],[0,5]],
 [[0,6],[4,6],[4,0],[0,0],[0,1],[3,1],[3,2.5],[1,2.5],[1,3.5],[3,3.5],[3,5],[0,5]],
 [[0,6],[1,6],[1,3],[3,3],[3,6],[4,6],[4,0],[3,0],[3,2],[0,2]],
 [[0,6],[4,6],[4,5],[1,5],[1,3.5],[4,3.5],[4,0],[0,0],[0,1],[3,1],[3,2.5],[0,2.5]],
 [[0,6],[4,6],[4,5],[1,5],[1,3.5],[4,3.5],[4,0],[0,0]],
 [[0,6],[4,6],[4,4.8],[1.9,0],[.8,0],[3,5],[0,5]],
 [[0,0],[4,0],[4,6],[0,6]],
 [[0,6],[4,6],[4,0],[3,0],[3,2.5],[0,2.5]]
];
function digit(n,x,y,z){
 const path=glyphs[n].map(([a,b])=>[x+.75*a,y+.75*b]);
 const d=R.draw(path[0]);for(const v of path.slice(1))d.lineTo(v);
 let shape=d.close().sketchOnPlane('XY',z-.12).extrude(.62);
 try{
  const holes=n===0?[[1,5]]:n===6?[[1,2.5]]:n===8?[[1,2.5],[3.5,5]]:n===9?[[3.5,5]]:[];
  for(const [a,b] of holes){
   const box=R.makeBox([x+.75,y+.75*a,z-.2],[x+2.25,y+.75*b,z+.7]);
   try{const cut=shape.cut(box);shape.delete();shape=cut;}finally{box.delete();}
  }
  const out=shape;shape=null;return out;
 }finally{shape?.delete();}
}
function orient(shape,up){
 const turn={'x+':[-90,[0,1,0]],'x-':[90,[0,1,0]],'y+':[90,[1,0,0]],'y-':[-90,[1,0,0]],'z-':[180,[1,0,0]]}[up];
 if(!turn&&up!=='z+')throw Error('印刷する面を選び直してください。');
 return turn?shape.clone().rotate(turn[0],[0,0,0],turn[1]):shape.clone();
}
const solidCount=s=>{const list=s.solids;try{return list.length;}finally{list.forEach(o=>o.delete());}};
function buildFrame(frame,options,progress){
 const {height,width}=options,thick=Math.max(1.4,height+.35);
 const shapes=[],details=[];
 function add(a,b){const part=R.makeBox(a,b);shapes.push(part);return part;}
 try{
  const {width:w,depth:h}=frame;
  add([0,0,0],[side,h,thick]);add([w-side,0,0],[w,h,thick]);
  add([side-.4,h-side,0],[w-side+.4,h,thick]);
  for(const row of frame.rows){
   add([side-.4,row.y,0],[w-side+.4,row.y+rail,thick]);
   for(const item of row.parts){
    const {x,y,id,number,lo,hi}=item;
    progress?.({stage:'切り離し部分と番号を作成　'+number});
    const delta=[x-(lo[0]+hi[0])/2,y-(lo[1]+hi[1])/2,-lo[2]];
    const part=item.shape.clone().translate(delta);shapes.push(part);
    const neck=Math.min(height,item.height*.72),band=Math.min(width,item.width*.56);
    if(neck<.18||band<.24)throw Error('部品 '+number+' が薄すぎて接続できません。向きを変えてください。');
    const site=gateSites(cadMesh(part,{tolerance:.008,angularTolerance:.08}),neck,band);
    const xa=site.x-band/2,xb=site.x+band/2;
    for(const [start,end] of [[row.y+rail-.3,site.front+site.overlap],[site.back-site.overlap,row.y+row.depth+.3]]){
     const gate=add([xa,start,0],[xb,end,neck]);
     const joint=part.intersect(gate);
     try{if(!(Math.abs(R.measureVolume(joint))>.002))throw Error('部品 '+number+' の取り付け部が細すぎます。');}
     finally{joint.delete();}
    }
    const code=String(number).padStart(2,'0');
    for(let i=0;i<code.length;i++)shapes.push(digit(+code[i],x+(i-(code.length-1)/2)*4-1.5,row.y+(rail-4.5)/2,thick));
    details.push({id,code,delta,width:band,height:neck});
   }
  }
  const fused=fuseSolids(shapes);
  try{
   if(solidCount(fused)!==1)throw Error('部品・番号と枠の間に離れた場所があります。向きや幅を調整してください。');
   return {details,shape:fused.translate([-w/2,-h/2,0])};
  }finally{fused.delete();}
 }finally{shapes.forEach(s=>s.delete());}
}

export function makeSprues(bodies,p,emit,remove,progress){
 const {targets,space,margin,width,height}=p,bed=printBed(p.bed);
 if(!Array.isArray(targets)||!targets.length||targets.length>100||new Set(targets).size!==targets.length||
   ![space,margin,width,height].every(Number.isFinite)||space<1.5||space>10||margin<0||margin>20||width<.3||width>3||height<.2||height>2)
  throw Error('部品、枠の間隔と切り離す部分の寸法を確認してください。');
 const originals=[],built=new Map(),groups=[];
 try{
  for(const [i,id] of targets.entries()){
   const body=bodies.get(id);
   if(!body||solidCount(body)!==1)throw Error('部品 '+(i+1)+' は単一のソリッドを選択してください。');
   const shape=orient(body,p.orientations?.[id]||'z+');
   const [lo,hi]=solidBounds(shape);
   originals.push({id,shape,number:i+1,lo,hi,width:hi[0]-lo[0],depth:hi[1]-lo[1],height:hi[2]-lo[2]});
  }
  const frames=packFrames(originals,bed,space,margin);
  for(const [i,f] of frames.entries()){
   const id=i?p.id+'-r'+(i+1):p.id;
   if(bodies.has(id))throw Error('ランナーの部品IDが重複しています。');
   const result=buildFrame(f,p,progress);
   const dx=platesOffset(i,bed);
   const shape=dx?result.shape.translate([dx,0,0]):result.shape;
   built.set(id,shape);
   groups.push({id,members:result.details});
  }
  const ids=[...built.keys()],printSpec={bed,margin,gap:3,targets:ids,allowRotation:false};
  const {plates}=planPrintPlates(printLayoutBounds(built,ids),printSpec);
  for(const [id,shape] of built)emit(id,shape);
  remove.push(...targets);
  return {groups,plates,printSpec};
 }finally{originals.forEach(o=>o.shape.delete());built.forEach(s=>s.delete());}
}
const platesOffset=(index,bed)=>index*(bed[0]+12);
