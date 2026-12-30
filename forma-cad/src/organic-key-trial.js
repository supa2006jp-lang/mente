import {prism,shaftLoop,offsetKey} from './organic-kit-cad.js';
import {fitSteps} from './organic-kit-fit.js';
import {validCadShape} from './cad-shape-check.js';
import {cadSubshapes} from './cad-topology.js';

// Use the actual orientation flat and parallel offsets, including depth
// relief. All labels are part of the outline and start on the print bed.
export function keyTrials(s,emit){
 const k=s.keyTrial,gaps=fitSteps(k),ring=shaftLoop(k.pin);
 const a=Math.max(7,k.pin/2+4),pitch=2*a+4;
 const rows=[];
 for(let i=0;i<=gaps.length;i++){
  const f={origin:[(i-2.5)*pitch,0,0],normal:[0,0,1],right:[1,0,0],up:[0,1,0]};
  const gap=i?gaps[i-1]:0,depth=k.depth+gap,top=i?depth+2:2;
  const profile=[[-a,-a+1],[-a+1,-a]];
  if(!i)profile.push([-2,-a],[0,-a-2.3],[2,-a]);
  else for(let j=0;j<i;j++){
   const x=(j-(i-1)*.5)*2.45;
   profile.push([x-.67,-a],[x-.67,-a-1.65],[x+.67,-a-1.65],[x+.67,-a]);
  }
  profile.push([a-1,-a],[a,-a+1],[a,a-1],[a-1,a],[-a+1,a],[-a,a-1]);
  let base,tool,part;
  try{
   base=prism(f,profile,0,top);
   tool=prism(f,i?offsetKey(ring,gap):ring,i?2:1.55,i?top+1:top+depth);
   part=i?base.cut(tool):base.fuse(tool);
   const pieces=cadSubshapes(part,'solid');
   try{if(pieces.length!==1||!validCadShape(part))throw Error('試験片の立体を確認できません。');}
   finally{for(const p of pieces)p.delete();}
   const id=s.id+'-key-'+i;
   emit(id,part);
   rows.push({id,gap,depth,index:i,label:i?'受け '+i+'　片側 '+gap+' mm':'共通のD形軸'});
  }finally{part?.delete();tool?.delete();base?.delete();}
 }
 return {rows};
}
