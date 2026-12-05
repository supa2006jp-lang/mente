import * as R from 'replicad';import {fuseSolids} from './solid-fuse.js';
export function adaptiveSharedWall({p,parts,boxes,inner,y0,y1,foot,plane,keep,onProgress}){
 const baseline=keep(fuseSolids([plane,foot,...parts.map(x=>x.aid)],{onProgress})),baselineVolume=Math.abs(R.measureVolume(baseline)),style=p.sharedWallStyle||'solid';if(style==='solid')return {aid:baseline,baselineVolume,windowCount:0,steps:[]};
 const sorted=parts.map((part,i)=>({part,box:boxes[i]})).sort((a,b)=>a.box[0][1]-b.box[0][1]),steps=sorted.map((v,i)=>({target:v.part.target,from:i?(sorted[i-1].box[1][1]+v.box[0][1])/2:y0,to:i<sorted.length-1?(v.box[1][1]+sorted[i+1].box[0][1])/2:y1,top:v.part.analysis.printStages.wallTop}));
 const panels=steps.map(s=>keep(R.makeBox([inner,s.from,0],[inner+p.wallThickness,s.to,s.top]).rotate(p.direction,[0,0,0],[0,0,1])));let aid=keep(fuseSolids([foot,...panels,...parts.map(x=>x.aid)],{onProgress})),windowCount=0;
 if(style==='steppedWindows'){
  const radians=-p.direction*Math.PI/180,contacts=parts.flatMap(x=>x.analysis.contactDetails).map(c=>({y:c.point[0]*Math.sin(radians)+c.point[1]*Math.cos(radians),z:c.point[2],width:c.dimensions.width,height:c.dimensions.height})),frame=Math.max(2.4,p.lineWidth*3);
  for(const s of steps){const span=s.to-s.from-2*frame,half=Math.min(4,span/2);if(half<1.5)continue;const y=(s.from+s.to)/2;
   for(let z=20+half;z<s.top-frame-half&&windowCount<24;z+=2*half+frame){if(contacts.some(c=>Math.abs(c.y-y)<half+c.width/2+frame&&Math.abs(c.z-z)<half+c.height+frame))continue;
    const plane=new R.Plane([inner-.1,y,z],[0,1,0],[1,0,0]);let cutter;try{cutter=keep(R.draw([-half,0]).lineTo([0,half]).lineTo([half,0]).lineTo([0,-half]).close().sketchOnPlane(plane).extrude(p.wallThickness+p.rootExtra+.2).rotate(p.direction,[0,0,0],[0,0,1]));}finally{plane.delete();}
    const next=keep(aid.cut(cutter)),removed=Math.abs(R.measureVolume(aid))-Math.abs(R.measureVolume(next));aid=next;if(removed>1e-6)windowCount++;
   }
  }
 }
 return {aid,baselineVolume,windowCount,steps};
}
