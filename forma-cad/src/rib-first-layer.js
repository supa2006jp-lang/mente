import * as R from 'replicad';
import {firstLayerSize} from './reinforcement-rib-settings.js';
import {ribBedFootprint} from './reinforcement-rib-surface-check.js';
import {touchesProtected} from './reinforcement-rib-protection.js';
import {fuseSolids} from './solid-fuse.js';

const Z=[0,0,1],origin=[0,0,0];
const bounds=s=>{const box=s.boundingBox;try{return box.bounds;}finally{box.delete();}};
const volume=s=>Math.abs(R.measureVolume(s));
function overlap(a,b){
 const hit=a.intersect(b);
 try{return volume(hit);}finally{hit.delete();}
}
// Radial and transverse extents in the same frame as a side's necks.
// Read the actual foot, including reflected L feet and contour panels.
function frame([lo,hi],side){
 const range=i=>i<2?[lo[i],hi[i]]:[-hi[i-2],-lo[i-2]];
 return [...range(side),...range((side+1)%4)];
}
function stations(l,r,width){
 const count=Math.max(1,Math.min(5,Math.ceil((r-l)/26),Math.floor((r-l)/(2*width))));
 return Array.from({length:count},(_,i)=>l+(r-l)*(i+.5)/count);
}

export function firstLayerLinks(body,p,protectedFaces,regions,keep){
 const {width,height}=firstLayerSize(p),[lo,hi]=bounds(body);
 // The outer envelope can be many millimetres away from a part resting
 // on an edge. Keep only islands actually reaching the bed, and require
 // each strap to have real overlap below the first slice centre.
 const slab=keep(R.makeBox([lo[0]-1,lo[1]-1,-1],[hi[0]+1,hi[1]+1,height/2]));
 const base=keep(body.intersect(slab));
 const islands=base.solids.map(keep).filter(s=>bounds(s)[0][2]<1e-5&&volume(s)>1e-8);
 if(!islands.length)throw Error('第1層に接続できる本体の断面がありません。底の位置と第1層の厚さを確認してください。');
 const bands=[],links=[],skipped=[];
 const blocked=s=>touchesProtected(s,protectedFaces)||regions.some(r=>R.measureDistanceBetween(s,r.vertex)<r.radius+.02);
 // A slicer can discard the thin section between two straps. Run a narrow
 // first-layer strip along true bed edges, never across a hole or a flat base.
 function edgeStrips(){
  const edges=[],edgeWidth=Math.min(width,Math.max(2,4*p.lineWidth));
  for(const island of islands){
   if(ribBedFootprint(island,0,'source').area>1e-6)continue;
   const lines=island.edges;
   try{
    for(const line of lines){
     if(line.geomType!=='LINE'||line.length<.01)continue;
     const start=line.startPoint,end=line.endPoint;
     try{
      const a=start.toTuple(),b=end.toTuple();
      if(Math.max(Math.abs(a[2]),Math.abs(b[2]))>1e-5)continue;
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
      const strip=keep(R.makeBox([0,-edgeWidth/2,0],[line.length,edgeWidth/2,height])
       .rotate(angle,origin,Z).translate([a[0],a[1],0]));
      if(blocked(strip)||!bands.some(s=>overlap(s,strip)>1e-6))continue;
      edges.push({width:edgeWidth,length:line.length});bands.push(strip);
     }finally{start.delete();end.delete();}
    }
   }finally{lines.forEach(line=>line.delete());}
  }
  return edges;
 }
 function attach(side,foot){
  const [near,far,start,end]=frame(bounds(foot),side),half=width/2;
  const box=(a,b,y,h)=>R.makeBox([a,y-half,0],[b,y+half,h]).rotate(90*side,origin,Z);
  const limit=near+Math.min(2,(far-near)/2);
  const spans=islands.map(s=>frame(bounds(s),side)).sort((a,b)=>b[1]-a[1]);
  const used=[],parts=[];
  for(const [,,y0,y1] of spans){
   const left=Math.max(start+half,y0),right=Math.min(end-half,y1);
   if(left>right)continue;
   const positions=stations(left,right,width);
   for(const y of [...positions,...[.5,.15,.85].map(t=>left+(right-left)*t)]){
    if(parts.length>=5||used.some(v=>Math.abs(v-y)<width+p.lineWidth))continue;
    if(positions.length<=used.filter(v=>v>=left&&v<=right).length)break;
    const probe=box(frame([lo,hi],side)[0]-1,limit,y,height);
    let hit,band;
    try{
     hit=base.intersect(probe);
     const chunks=hit.solids;
     let span;
     try{
      for(const chunk of chunks){
       const extent=bounds(chunk);
       if(extent[0][2]>1e-5||volume(chunk)<1e-7)continue;
       const current=frame(extent,side);
       if(!span||span[1]<current[1])span=current;
      }
     }finally{chunks.forEach(s=>s.delete());}
     if(!span)continue;
     // Cross a knife edge instead of merely touching the near slope.
     // A broad flat base only needs a short lap inside its outline.
     const [a,b]=span,lap=Math.max(.65,p.lineWidth);
     const root=b-a<2*lap?a-lap:b-lap;
     if(limit<=b)continue;
     band=box(root,limit,y,height);
     if(blocked(band))continue;
     if(overlap(band,foot)<1e-6||overlap(band,hit)<1e-7)continue;
     links.push({side,tangent:y,from:root,to:limit,span:near-b});
     used.push(y);parts.push(keep(band));bands.push(band);band=null;
    }finally{probe.delete();hit?.delete();band?.delete();}
   }
  }
  if(!parts.length)skipped.push(side);
  return parts;
 }
 function finish(onProgress){
  if(!links.length)throw Error('第1層の帯が本体に届きません。リブの向き、帯幅、接触禁止面を確認してください。');
  // Adjacent straps may cross at a corner. Count the shared volume once.
  const edges=edgeStrips();
  const shape=keep(fuseSolids(bands,{onProgress}));
  return {shape,overlap:overlap(shape,body),info:{width,height,count:links.length,links,edges,skipped}};
 }
 return {attach,finish};
}
