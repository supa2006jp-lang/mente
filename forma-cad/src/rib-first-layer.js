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

export function firstLayerLinks(body,p,protectedFaces,regions,keep,web){
 const {width,height,diameter}=firstLayerSize(p),[lo,hi]=bounds(body);
 // The outer envelope can be many millimetres away from a part resting
 // on an edge. Keep only islands actually reaching the bed, and require
 // each strap to have real overlap below the first slice centre.
 const slab=keep(R.makeBox([lo[0]-1,lo[1]-1,-1],[hi[0]+1,hi[1]+1,height/2]));
 const base=keep(body.intersect(slab));
 const islands=base.solids.map(keep).filter(s=>bounds(s)[0][2]<1e-5&&volume(s)>1e-8);
 if(!islands.length)throw Error('第1層に接続できる本体の断面がありません。底の位置と第1層の厚さを確認してください。');
 const bands=[],links=[],skipped=[],ears=[],braces=[],lanes=[];
 const manual=p.firstLayerBands;
 const blocked=s=>touchesProtected(s,protectedFaces)||regions.some(r=>R.measureDistanceBetween(s,r.vertex)<r.radius+.02);
 // A slicer can discard the thin section between two straps. Run a narrow
 // first-layer strip along true bed edges, never across a hole or a flat base.
 function edgeStrips(){
  const ends=[],edges=[],edgeWidth=Math.min(width,Math.max(2,4*p.lineWidth));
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
      if(p.mouseEars)ends.push(a,b);
     }finally{start.delete();end.delete();}
    }
   }finally{lines.forEach(line=>line.delete());}
  }
  // A split edge shares its interior endpoints. Only cap the free ends.
  const same=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1e-4;
  for(const point of ends){
   if(ends.some(other=>other!==point&&same(point,other)))continue;
   const [x,y]=point,disk=keep(R.makeCylinder(diameter/2,height,[x,y,0]));
   if(blocked(disk)||overlap(disk,base)<1e-7)continue;
   ears.push({x,y,diameter});bands.push(disk);
  }
  return edges;
 }
 // A gusset rises from an existing band. Only its narrow top tab is
 // allowed to enter the part. Check the actual slope at this station.
 function brace(side,y,root,near,limit,foot,band,parts){
  const depth=Math.min(width,Math.max(1.2,2*p.lineWidth)),half=depth/2;
  const layers=Math.floor((Math.min(8,(near-root)*.48,hi[2]*.25)-height)/p.layerHeight);
  if(layers<4)return;
  const top=height+layers*p.layerHeight,low=top-2*p.layerHeight;
  const rotate=s=>keep(s.rotate(90*side,origin,Z));
  const probe=rotate(R.makeBox([root-1,y-half,low],[limit,y+half,top]));
  const section=keep(body.intersect(probe));
  if(volume(section)<1e-6)return;
  const tip=frame(bounds(section),side)[1],left=tip+Math.max(.65,p.lineWidth);
  if(left<root+.1||near-left<depth*.75)return;
  const end=left+Math.min(depth,(near-left)*.6);
  const fin=rotate(web([[left,height/2],[limit,height/2],[end,top],[left,top]],depth).translate([0,y,0]));
  if(blocked(fin)||overlap(fin,body)>1e-7||overlap(fin,foot)<1e-6||overlap(fin,band)<1e-6)return;
  const neck=rotate(R.makeBox([tip-Math.max(.7,p.lineWidth),y-half,low],[left+(end-left)/2,y+half,top]));
  if(blocked(neck)||overlap(neck,body)<1e-5||overlap(neck,fin)<1e-6)return;
  braces.push({side,tangent:y,from:tip,to:limit,height:top,width:depth,tabHeight:top-low});
  bands.push(fin,neck);parts.push(fin,neck);
 }
 function attach(side,foot){
  const [near,far,start,end]=frame(bounds(foot),side),half=width/2;
  const box=(a,b,y,h)=>R.makeBox([a,y-half,0],[b,y+half,h]).rotate(90*side,origin,Z);
  const limit=near+Math.min(2,(far-near)/2);
  const spans=islands.map(s=>frame(bounds(s),side)).sort((a,b)=>b[1]-a[1]);
  const used=[],parts=[];
  for(const [,surface,y0,y1] of spans){
   const left=Math.max(start+half,y0),right=Math.min(end-half,y1);
   if(left>right)continue;
   lanes.push({side,left,right,from:surface,to:limit});
   const positions=manual?manual.filter(row=>row.side===side&&row.tangent>=left-1e-5&&row.tangent<=right+1e-5).map(row=>row.tangent):stations(left,right,width);
   const candidates=manual?positions:[...positions,...[.5,.15,.85].map(t=>left+(right-left)*t)];
   for(const y of candidates){
    if(!manual&&(used.length>=5||positions.length<=used.filter(v=>v>=left&&v<=right).length))break;
    if(used.some(v=>Math.abs(v-y)<width+p.lineWidth-1e-6))continue;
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
     used.push(y);parts.push(keep(band));bands.push(band);
     const strap=band;band=null;
     if(p.diagonalBraces)brace(side,y,b,near,limit,foot,strap,parts);
    }finally{probe.delete();hit?.delete();band?.delete();}
   }
  }
  if(!parts.length&&!manual)skipped.push(side);
  return parts;
 }
 function finish(onProgress){
  if(manual&&links.length!==manual.length)throw Error('指定した第1層の帯が重なるか、本体に届きません。位置・禁止面を確認するか、帯を自動に戻してください。');
  if(!links.length)throw Error('第1層の帯が本体に届きません。リブの向き、帯幅、接触禁止面を確認してください。');
  // Adjacent straps may cross at a corner. Count the shared volume once.
  const edges=edgeStrips();
  const shape=keep(fuseSolids(bands,{onProgress}));
  return {shape,overlap:overlap(shape,body),info:{width,height,count:links.length,links,edges,skipped,ears,braces,lanes,manual:!!manual,minSpacing:width+p.lineWidth,mouseEars:!!p.mouseEars,diagonalBraces:!!p.diagonalBraces}};
 }
 return {attach,finish};
}
