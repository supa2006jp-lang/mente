import {bambuLayerHeights} from './bambu-a1-mini-project.js';
import {printedFaceSlot} from './four-color-spatial.js';

const epsilon=1e-7;
export function printLayerBoards(spatial,options={}){
 const groups=new Map();
 for(const entry of spatial.entries){
  const plate=entry.part.ribPlate,key=plate?JSON.stringify([plate.layoutId,plate.index]):'model';
  if(!groups.has(key)){
   const placement=options.layerPlacement??options.placement;
   const offset=plate?plate.offset.map((v,i)=>(i<2?plate.bed[i]/2:0)-v):placement?.offset??[0,0,0];
   const profile=plate?{...options.printProfile,...plate.profile}:options.printProfile;
   groups.set(key,{key,label:plate?'プレート '+(plate.index+1):'モデル',entries:[],offset,scale:plate?1:placement?.scale??options.scale??1,
    ...bambuLayerHeights(profile),maxZ:0});
  }
  const board=groups.get(key);board.entries.push(entry);
  board.maxZ=Math.max(board.maxZ,entry.hi[2]*board.scale+board.offset[2]);
 }
 for(const b of groups.values()){
  // Imported meshes may store CAD Z as Float32 far from the plate origin.
  const magnitude=Math.max(Math.abs(b.offset[2]),Math.abs(b.maxZ-b.offset[2]));
  b.tolerance=Math.min(b.pitch*.001,Math.max(1e-6,magnitude*1.2e-7));
  b.count=1+Math.max(0,Math.ceil((b.maxZ-b.first-b.tolerance)/b.pitch));
 }
 return [...groups.values()];
}

function layerAt(board,z,above){
 const q=(z-board.first)/board.pitch,tolerance=board.tolerance/board.pitch;
 return Math.max(1,Math.min(board.count,above?2+Math.floor(q+tolerance):1+Math.ceil(q-tolerance)));
}
function faceSpan(board,z0,z1,z2,up){
 const low=Math.min(z0,z1,z2)*board.scale+board.offset[2],high=Math.max(z0,z1,z2)*board.scale+board.offset[2];
 if(high< -board.tolerance)return null;
 if(high-low<=board.tolerance){const layer=layerAt(board,(high+low)/2,!up);return [layer,layer];}
 return [layerAt(board,low,true),layerAt(board,high,false)];
}

export function layerColorRanges(board,entries,paint){
 const starts=paint.filaments.map(()=>new Map());
 for(const {part} of entries){
  const v=part.vertices,t=part.triangles;
  for(let i=0;i<t.length;i+=3){
   const a=3*t[i],b=3*t[i+1],c=3*t[i+2];
   const dx=v[b]-v[a],dy=v[b+1]-v[a+1],dz=v[b+2]-v[a+2],u=v[c]-v[a],q=v[c+1]-v[a+1],w=v[c+2]-v[a+2],nz=dx*q-dy*u;
   if(!nz&&dy*w===dz*q&&dz*u===dx*w)continue;
   const span=faceSpan(board,v[a+2],v[b+2],v[c+2],nz>0);
   if(!span)continue;
   const map=starts[printedFaceSlot(part,i/3,paint)];
   map.set(span[0],Math.max(span[1],map.get(span[0])??0));
  }
 }
 return starts.map(map=>{
  const ranges=[];
  for(const [first,last] of [...map].sort((a,b)=>a[0]-b[0])){
   const previous=ranges.at(-1);
   if(previous&&first<=previous[1]+1)previous[1]=Math.max(previous[1],last);
   else ranges.push([first,last]);
  }
  return ranges;
 });
}
function intersect(a,b,z){const t=(z-a.z)/(b.z-a.z);return {x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y),z};}
function clip(points,z,above){
 const result=[];let a=points.at(-1);
 for(const b of points){
  const inside=above?b.z>=z:b.z<=z,was=above?a.z>=z:a.z<=z;
  if(inside!==was)result.push(intersect(a,b,z));
  if(inside)result.push(b);a=b;
 }
 return result;
}
function sectionLoops(segments){
 const key=p=>Math.round(p[0]*1e6)+','+Math.round(p[1]*1e6),edges=new Map(),used=new Set(),loops=[];
 for(const s of segments)for(const p of [s.a,s.b]){
  const k=key(p);if(!edges.has(k))edges.set(k,[]);edges.get(k).push(s);
 }
 for(const s of segments)if(!used.has(s)){
  const loop=[s.a,s.b],start=key(s.a);let end=key(s.b);used.add(s);
  while(end!==start){
   const next=edges.get(end)?.find(edge=>!used.has(edge));if(!next)break;
   used.add(next);const p=key(next.a)===end?next.b:next.a;loop.push(p);end=key(p);
  }
  if(end===start&&loop.length>3)loops.push(loop);
 }
 return loops;
}

export function printLayerSection(spatial,board,entries,layer,paint){
 const low=layer===1?0:board.first+(layer-2)*board.pitch,high=layer===1?board.first:board.first+(layer-1)*board.pitch;
 const cad=z=>(z-board.offset[2])/board.scale,z0=cad(low),z1=cad(high),tolerance=board.tolerance/board.scale;
 const mid=cad((low+Math.min(high,board.maxZ))/2),surfaces=[],outlines=[],fills=[],bySource=new Map();
 const project=p=>[p.x*board.scale+board.offset[0],p.y*board.scale+board.offset[1]];
 for(const {part,lo,hi} of entries){
  if(lo[2]>z1+tolerance||hi[2]<z0-tolerance)continue;
  const source=part.sourcePart??part.paintIndex;
  if(!bySource.has(source))bySource.set(source,{segments:[],slots:new Set()});
  const {segments,slots}=bySource.get(source);
  spatial.slab(part,z0-tolerance,z1+tolerance,(tri,face)=>{
   const {a,b,c}=tri,dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,u=c.x-a.x,q=c.y-a.y,w=c.z-a.z,nz=dx*q-dy*u;
   if(!nz&&dy*w===dz*q&&dz*u===dx*w)return;
   const span=faceSpan(board,a.z,b.z,c.z,nz>0);if(!span||layer<span[0]||layer>span[1])return;
   const slot=printedFaceSlot(part,face,paint),points=[a,b,c],cross=[];
   for(let j=0;j<3;j++){const p=points[j],q=points[(j+1)%3];if((p.z<=mid)!==(q.z<=mid))cross.push(project(intersect(p,q,mid)));}
   if(cross.length===2&&Math.hypot(cross[0][0]-cross[1][0],cross[0][1]-cross[1][1])>epsilon){
    segments.push({a:cross[0],b:cross[1],slot});slots.add(slot);
   }
   let polygon=clip(points,z0-tolerance,true);if(polygon.length)polygon=clip(polygon,z1+tolerance,false);
   if(polygon.length>=3&&Math.abs(nz)>1e-12)
    surfaces.push({slot,z:polygon.reduce((sum,p)=>sum+p.z,0)/polygon.length,points:polygon.map(project)});
  });
 }
 // Repair can split the outside of one closed solid into named source ranges.
 // Join their contour segments before filling the cross-section, including holes.
 for(const {segments,slots} of bySource.values()){
  for(const segment of segments)outlines.push(segment);
  const loops=sectionLoops(segments);if(loops.length)fills.push({slot:slots.size===1?[...slots][0]:null,loops});
 }
 return {low,high,fills,outlines,surfaces:surfaces.sort((a,b)=>a.z-b.z)};
}
