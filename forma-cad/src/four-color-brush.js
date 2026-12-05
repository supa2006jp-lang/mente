import {Triangle,Vector3} from 'three';

const v = (part,i,out) => out.fromArray(part.vertices,3*i);
const pointKey = (vertices,i) => vertices[3*i]+','+vertices[3*i+1]+','+vertices[3*i+2];
const edgeKey = (a,b) => a<b?a+'|'+b:b+'|'+a;
const newTriangle = () => new Triangle(new Vector3(),new Vector3(),new Vector3());

export function readBrushTriangle(part,face,tri=newTriangle()){
 const t=part.triangles,i=face*3;
 v(part,t[i],tri.a);v(part,t[i+1],tri.b);v(part,t[i+2],tri.c);return tri;
}

// The original triangle keeps its index. A new child takes the next index.
// Replay therefore also works on an unindexed CAD mesh with duplicated seam vertices.
export function splitPaintFace(part,face,mask,midpoints){
 const t=part.triangles,at=face*3,ids=t.slice(at,at+3);
 function midpoint(a,b){
  const key=a<b?a+','+b:b+','+a;if(midpoints.has(key))return midpoints.get(key);
  const m=part.vertices.length/3;
  for(let k=0;k<3;k++)part.vertices.push((part.vertices[3*a+k]+part.vertices[3*b+k])/2);
  if(part.normals){const normal=new Vector3().fromArray(part.normals,3*a).add(new Vector3().fromArray(part.normals,3*b)).normalize();part.normals.push(...normal.toArray());}
  midpoints.set(key,m);return m;
 }
 const mid=ids.map((a,e)=>mask&(1<<e)?midpoint(a,ids[(e+1)%3]):null);
 let children;
 if(mask===7){
  const [a,b,c]=ids,[ab,bc,ca]=mid;children=[[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]];
 }else{
  const single=(mask&(mask-1))===0,e=single?mid.findIndex(m=>m!==null):(mid.indexOf(null)+1)%3;
  const a=ids[e],b=ids[(e+1)%3],c=ids[(e+2)%3],ab=mid[e],bc=mid[(e+1)%3];
  children=single?[[a,ab,c],[ab,b,c]]:[[ab,b,bc],[a,ab,bc],[a,bc,c]];
 }
 t[at]=children[0][0];t[at+1]=children[0][1];t[at+2]=children[0][2];
 const added=[];for(const child of children.slice(1)){const f=t.length/3;added.push(f);t.push(...child);if(part.faceColors)part.faceColors.push(part.faceColors[face]);if(part.brushUnderlay&&part.brushUnderlay[face])part.brushUnderlay[f]=part.brushUnderlay[face];}
 return added;
}

export function mirrorBrushHit(spatial,hit,axis,offset,tolerance,targetId){
 const point=hit.point.clone(),normal=hit.normal.clone();
 if(typeof axis==='number'){
  point.setComponent(axis,2*offset-point.getComponent(axis));normal.setComponent(axis,-normal.getComponent(axis));
 }else{
  point.addScaledVector(axis,2*(offset-point.dot(axis)));normal.reflect(axis);
 }
 if(point.distanceToSquared(hit.point)<1e-14&&normal.dot(hit.normal)>.99)return hit;
 return spatial.nearestSurface(point,normal,hit.index,tolerance,targetId);
}
export function plateCenter(spatial,index,axis){
 const ref=spatial.entries[index].part.ribPlate;let lo=Infinity,hi=-Infinity;
 for(const e of spatial.entries)if(e.part.ribPlate?.layoutId===ref?.layoutId&&e.part.ribPlate?.index===ref?.index){lo=Math.min(lo,e.lo[axis]);hi=Math.max(hi,e.hi[axis]);}
 return (lo+hi)/2;
}

export function namedMirrorPlane(spatial,names,index){
 const plate=spatial.entries[index].part.ribPlate,boxes=new Map(),labels=new Map(),votes=[[],[],[]],opposites=new Map();
 for(const {part,lo,hi} of spatial.entries){
  if(part.ribPlate?.layoutId!==plate?.layoutId||part.ribPlate?.index!==plate?.index)continue;
  const box=boxes.get(part.id)??{lo:lo.slice(),hi:hi.slice()};boxes.set(part.id,box);
  for(let k=0;k<3;k++){box.lo[k]=Math.min(box.lo[k],lo[k]);box.hi[k]=Math.max(box.hi[k],hi[k]);}
 }
 for(const id of boxes.keys()){
  const label=String(names.get(id)??id).normalize('NFKC').toLowerCase();
  const side=label.match(/[左右]|(?:^|[^a-z])(left|right)(?=$|[^a-z])/);
  if(!side||label.includes('左右'))continue;
  const key=label.replace(side[1]??side[0],'*'),pair=labels.get(key)??[];
  pair[side[0]==='左'||side[1]==='left'?0:1]=id;labels.set(key,pair);
 }
 const centre=b=>b.lo.map((v,i)=>(v+b.hi[i])/2);
 for(const [left,right] of labels.values())if(left!==undefined&&right!==undefined){
  const a=centre(boxes.get(left)),b=centre(boxes.get(right)),d=a.map((v,i)=>Math.abs(v-b[i]));
  const main=Math.max(...d),axis=d.indexOf(main);
  if(main<=1e-5)continue;
  const av=new Vector3(...a),bv=new Vector3(...b),normal=bv.clone().sub(av).normalize(),offset=normal.dot(av.add(bv).multiplyScalar(.5));
  opposites.set(left,{id:right,axis,normal,offset});opposites.set(right,{id:left,axis,normal,offset});
  votes[axis].push((a[axis]+b[axis])/2);
 }
 const axis=votes.reduce((best,x,i)=>x.length>votes[best].length?i:best,0),middle=votes[axis].sort((a,b)=>a-b),n=middle.length;
 return {axis,offset:n?(middle[(n-1)>>1]+middle[n>>1])/2:plateCenter(spatial,index,axis),opposites};
}

// Subdivide only near the rim of a dab. Split every occurrence of the same
// geometric edge in the printable solid, including across repaired source ranges.
export function brushStroke(parts,spatial,hits,radius,acceptFace){
 if(!(radius>0)||!hits.length)return null;
 const candidates=new Map(),changed=new Map(),keys=new Map();
 const tri=newTriangle(),normal=new Vector3(),nearest=new Vector3(),center=new Vector3();
 const marked=new Map(),r2=radius*radius;
 for(const hit of hits){
  const seed=parts[hit.index];if(!seed)continue;
  spatial.ball(seed,hit.point,radius,(part,triangle,face)=>{
   if(acceptFace&&!acceptFace(part,face))return;
   triangle.getNormal(normal);
   if(normal.dot(hit.normal)<.35||triangle.closestPointToPoint(hit.point,nearest).distanceToSquared(hit.point)>r2)return;
   if(Math.abs(nearest.clone().sub(hit.point).dot(hit.normal))>radius*.5)return;
   const index=part.paintIndex;
   if(!candidates.has(index))candidates.set(index,new Map());
   const faces=candidates.get(index);
   if(!faces.has(face))faces.set(face,[]);
   faces.get(face).push(hit.point);
  });
 }
 if(!candidates.size)return null;
 function partAt(index){return changed.get(index)?.part??parts[index];}
 function writable(index){
  if(!changed.has(index)){
   const p=parts[index];
   changed.set(index,{part:{...p,vertices:Array.from(p.vertices),triangles:Array.from(p.triangles),faceColors:p.faceColors?.slice(),brushUnderlay:p.brushUnderlay?.slice(),
    brushParents:[...(p.brushParents??[])],brushSteps:[...(p.brushSteps??[])],brushBaseCount:p.brushBaseCount??p.triangles.length/3},mid:new Map()});
  }
  return changed.get(index);
 }
 function faceEdges(index,face){
  const p=partAt(index),t=p.triangles;
  let cache=keys.get(index);if(!cache){cache=[];keys.set(index,cache);}
  const vk=i=>cache[i]??=pointKey(p.vertices,i);
  return [0,1,2].map(e=>edgeKey(vk(t[face*3+e]),vk(t[face*3+(e+1)%3])));
 }
 let workFaces;
 function candidateNeighbours(){
  const required=new Map(),work=new Map();
  for(const [index,faces] of candidates){
   const src=partAt(index).sourcePart??index;if(!required.has(src))required.set(src,new Set());
   for(const face of faces.keys())for(const key of faceEdges(index,face))required.get(src).add(key);
  }
  for(const [index,p] of parts.entries()){
   const edges=required.get(p.sourcePart??index);if(!edges)continue;
   const faces=new Set();
   for(let f=0;f<p.triangles.length/3;f++)if(faceEdges(index,f).some(key=>edges.has(key)))faces.add(f);
   if(faces.size)work.set(index,faces);
  }
  return work;
 }
 // A round splits all three edges of boundary facets together. Neighbours
 // receive the matching one- or two-edge subdivision in the same round.
 while(true){
  const edges=new Map();marked.clear();
  for(const [index,faces] of candidates)for(const [face,dabs] of faces){
   const part=partAt(index);readBrushTriangle(part,face,tri);
   let full=false,intersects=false;
   for(const point of dabs){
    if(tri.a.distanceToSquared(point)<=r2&&tri.b.distanceToSquared(point)<=r2&&tri.c.distanceToSquared(point)<=r2){full=true;break;}
    if(tri.closestPointToPoint(point,nearest).distanceToSquared(point)<=r2)intersects=true;
   }
   if(!full&&!intersects)continue;
   const longest=Math.max(tri.a.distanceToSquared(tri.b),tri.b.distanceToSquared(tri.c),tri.c.distanceToSquared(tri.a));
   if(!full&&longest>r2*.09){
    const src=part.sourcePart??index;if(!edges.has(src))edges.set(src,new Set());
    for(const key of faceEdges(index,face))edges.get(src).add(key);continue;
   }
   tri.getMidpoint(center);
   if(full||dabs.some(point=>center.distanceToSquared(point)<=r2)){
    if(!marked.has(index))marked.set(index,new Set());marked.get(index).add(face);
   }
  }
  if(!edges.size)break;
  workFaces??=candidateNeighbours();
  for(const [index,nearby] of workFaces){const source=parts[index];
   const required=edges.get(source.sourcePart??index);if(!required)continue;
   for(const f of [...nearby]){
    const mask=faceEdges(index,f).reduce((bits,key,e)=>required.has(key)?bits|1<<e:bits,0);if(!mask)continue;
    const {part,mid}=writable(index),added=splitPaintFace(part,f,mask,mid),dabs=candidates.get(index)?.get(f);
    part.brushSteps.push(f*8+mask);
    for(const child of added){nearby.add(child);part.brushParents.push(f);if(dabs)candidates.get(index).set(child,dabs);}
   }
  }
 }
 if(!marked.size)return null;
 const next=parts.map((p,i)=>partAt(i)),byBody=new Map();
 for(const [index,faces] of marked){
  if(!faces.size)continue;
  const part=next[index],id=part.id;if(!byBody.has(id))byBody.set(id,{id,runs:[]});
  const runs=byBody.get(id).runs;
  for(const face of [...faces].sort((a,b)=>a-b)){
   const last=runs.at(-1);
   if(last?.index===index&&last.start+last.count===face)last.count++;
   else runs.push({index,start:face,count:1,limit:part.triangles.length/3});
  }
 }
 return {parts:next,areas:[...byBody.values()],refined:!!changed.size};
}

// Reassemble the source solid, welding midpoints on both sides of range seams.
export function refinedPrintSources(parts){
 const grouped=new Map(),result=new Map();
 for(const part of parts){const key=part.sourcePart??part.paintIndex;if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(part);}
 for(const [key,pieces] of grouped){
  if(!pieces.some(p=>p.brushSteps?.length))continue;
  const vertices=[],triangles=[],colors=[],ranges=[],weld=new Map(),offsets=new Map();
  for(const p of pieces){
   const start=colors.length,local=new Map();offsets.set(p.paintIndex,start);
   for(const ix of p.triangles){
    if(!local.has(ix)){
     const k=pointKey(p.vertices,ix);
     if(!weld.has(k)){weld.set(k,vertices.length/3);vertices.push(...p.vertices.slice(3*ix,3*ix+3));}
     local.set(ix,weld.get(k));
    }
    triangles.push(local.get(ix));
   }
   for(let i=0;i<p.triangles.length/3;i++)colors.push(p.faceColors?.[i]??p.color);
   ranges.push({id:p.id,color:p.color,start,count:colors.length-start});
  }
  result.set(key,{vertices,triangles,colors,ranges,offsets,pieces});
 }
 return result;
}
