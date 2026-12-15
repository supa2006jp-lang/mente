import * as R from 'replicad';
import {makeSnapLid,snapBounds,validateSnapSolid} from './snap-lid.js';

// Cut both strips from the assembled geometry. This keeps the perimeter,
// interrupted beads, lead-ins, play pads and any finger recess at full scale.
// Dividers and end caps would bridge the opening of the test rings.
export function makeSnapRim(lower,upper,p){
 const requested=p.rimDepth??3,choice=p.rimPart??'both';
 if(!Number.isFinite(requested)||requested<.5||requested>10)throw Error('縁に残す壁の高さは0.5〜10 mmで指定してください。');
 if(!['both','body','lid'].includes(choice))throw Error('試し刷りの対象を選んでください。');
 const model=makeSnapLid(lower,upper,{...p,pose:'assembled',divider:false});
 const parts=[],objects=[model.body,model.lid],hold=s=>(objects.push(s),s);
 try{
  const q=model.analysis,tip=q.seam+p.insertion;
  // Keep the cut planes safely inside the hollow walls, even when the
  // original lid is shallow. Both cuts use the same extra height.
  const room=Math.min(q.bodyHeight-p.floor-q.fillet.innerEndRadius,q.lidHeight-p.floor-p.insertion);
  const depth=Math.min(requested,Math.floor((room-.05+1e-6)*100)/100);
  if(depth<.2)throw Error('縁の直線部分が短すぎます。蓋の高さを増やすか、底の丸みを小さくしてください。');
  const cut=(shape,low,high)=>{
   const [[x,y],[u,v]]=snapBounds(shape);
   const box=hold(R.makeBox([x-1,y-1,low],[u+1,v+1,high]));
   return hold(shape.intersect(box));
  };
  const base=q.seam-depth,top=tip+depth;
  const body=choice==='lid'?null:hold(cut(model.body,base,tip+1).translate([0,0,-base]));
  const lid=choice==='body'?null:hold(cut(model.lid,q.seam-1,top).rotate(180,[0,0,top],[1,0,0]).translate([0,0,-top]));
  const rings=[body,lid].filter(Boolean);
  const boxes=rings.map(snapBounds);
  const size=axis=>boxes.map(([a,b])=>b[axis]-a[axis]);
  const combined=axis=>size(axis).reduce((a,b)=>a+8+b);
  const span=axis=>Math.max(...size(axis));
  // Separate on the shorter side so a long box can fit a compact bed.
  const split=combined(0)<combined(1)?0:1;
  const dims=[0,1].map(axis=>axis===split?combined(axis):span(axis));
  for(const [i,shape]of rings.entries()){
   validateSnapSolid(shape,shape===body?'本体の縁':'蓋の縁');
   const xy=[0,1].map(axis=>(axis===split&&i?size(axis)[0]+8:0)-boxes[i][0][axis]);
   parts.push(shape.clone().translate([...xy,0]));
  }
  const analysis={depth,height:depth+p.insertion,size:dims,choice,split};
  return {parts,analysis};
 }catch(e){parts.forEach(s=>s.delete());throw e;}
 finally{objects.reverse().forEach(s=>s.delete());}
}
