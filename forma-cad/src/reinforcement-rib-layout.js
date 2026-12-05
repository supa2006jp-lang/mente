import * as R from 'replicad';
export function ribShapeLevels(source,p){
 const bb=source.boundingBox;let lo,hi;try{[lo,hi]=bb.bounds;}finally{bb.delete();}
 const height=hi[2]-lo[2],stagger=Math.max(1.28,p.tabHeight+.48)*(p.sides-1),top=height-stagger-p.tabHeight-1;
 const step=Math.max(2,height/28),samples=[],suggestions=[];
 for(let z=2;z<top;z+=step){const slab=R.makeBox([lo[0]-1,lo[1]-1,lo[2]+z],[hi[0]+1,hi[1]+1,lo[2]+z+.3]);let hit;try{hit=source.intersect(slab);samples.push({z,area:Math.abs(R.measureVolume(hit))/.3});}finally{hit?.delete();slab.delete();}}
 for(let i=1;i<samples.length;i++){const a=samples[i-1],b=samples[i],ratio=b.area/Math.max(.01,a.area);if(Math.max(a.area,b.area)<1||ratio>.74&&ratio<1.35)continue;const z=Math.max(3,Math.min(top-1,(a.z+b.z)/2-1));if(suggestions.every(s=>Math.abs(s.height-z)>=3.5))suggestions.push({height:Number(z.toFixed(3)),reason:ratio<1?'断面が細くなる付近':'断面が広がる・張り出す付近'});}
 const count=Math.max(1,Math.round(height/p.pitch)),levels=Array.from({length:count},(_,i)=>height*(i+1)/(count+1)).filter(z=>z>2&&z<top);
 for(const s of suggestions){const near=levels.findIndex(z=>Math.abs(z-s.height)<3.5);if(near>=0)levels[near]=s.height;else levels.push(s.height);}
 levels.sort((a,b)=>a-b);const merged=levels.filter((z,i)=>!i||z-levels[i-1]>=3.5).slice(0,60);
 return {levels:merged,suggestions,samples,height,method:'cross-section-screening'};
}
