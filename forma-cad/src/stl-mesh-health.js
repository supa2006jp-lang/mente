import {indexMeshVertices,validMeshIndex,zeroArea,MeshEdges,duplicateFaces,pairedMeshEdges} from './mesh-audit-buffers.js';

function point(p,id){const i=3*id;return [p[i],p[i+1],p[i+2]];}
function localVolume(p,a,b,c){
 a*=3;b*=3;c*=3;
 const ax=p[a]-p[0],ay=p[a+1]-p[1],az=p[a+2]-p[2];
 const bx=p[b]-p[0],by=p[b+1]-p[1],bz=p[b+2]-p[2];
 const cx=p[c]-p[0],cy=p[c+1]-p[1],cz=p[c+2]-p[2];
 return (ax*(by*cz-bz*cy)+ay*(bz*cx-bx*cz)+az*(bx*cy-by*cx))/6;
}

// The 3MF indexer has already checked indices and exact triangle areas.
// If rounding merges no vertices, one edge audit covers both precisions.
// Return false for anything requiring the full diagnostics or repair path.
export function closedIndexedMeshAtStlPrecision(vertices,triangles,verifiedVolume,confirmed){
 const rounded=indexMeshVertices(vertices,true);
 if(!rounded||rounded.map.some((id,i)=>id!==i))return false;
 // STL may weld a gap that 3MF must preserve. Only a one-to-one rounding
 // map permits use of the previously checked winding and triangle volumes.
 if(verifiedVolume>0){confirmed?.(verifiedVolume,true);return true;}
 if(!pairedMeshEdges(triangles))return false;
 let volume=0;
 for(let i=0;i<triangles.length;i+=3){
  const a=triangles[i],b=triangles[i+1],c=triangles[i+2];
  if(zeroArea(rounded.points,a,b,c))return false;
  volume+=localVolume(rounded.points,a,b,c);
 }
 if(volume>0)confirmed?.(volume,false);
 return volume>0;
}

function stlComponents(points,vertexIds,indices,edges,parents){
 function find(i){while(parents[i]!==i){parents[i]=parents[parents[i]];i=parents[i];}return i;}
 for(let i=0;i<edges.size;i++){
  if(edges.count[i]!==2)continue;
  const a=find(edges.first[i]),b=find(edges.second[i]);if(a!==b)parents[b]=a;
 }
 const parts=new Map();
 for(let i=0;i<indices.length;i+=3){
  const id=find(i/3),a=point(points,vertexIds[indices[i]]),b=point(points,vertexIds[indices[i+1]]),c=point(points,vertexIds[indices[i+2]]);
  let part=parts.get(id);
  if(!part){part={origin:a,bounds:[a.slice(),a.slice()],volume:0,triangles:0};parts.set(id,part);}
  const {origin,bounds}=part, u=a.map((x,k)=>x-origin[k]),v=b.map((x,k)=>x-origin[k]),w=c.map((x,k)=>x-origin[k]);
  part.volume+=(u[0]*(v[1]*w[2]-v[2]*w[1])+u[1]*(v[2]*w[0]-v[0]*w[2])+u[2]*(v[0]*w[1]-v[1]*w[0]))/6;
  for(let k=0;k<3;k++){bounds[0][k]=Math.min(bounds[0][k],a[k],b[k],c[k]);bounds[1][k]=Math.max(bounds[1][k],a[k],b[k],c[k]);}
  part.triangles++;
 }
 // A correctly wound cavity contributes negative volume. It is not a separate printable piece.
 return [...parts.values()].filter(part=>part.volume>0).sort((a,b)=>b.volume-a.volume).map(({origin,...part})=>part);
}

// Check the actual Float32 coordinates written to binary STL, per body.
// Do not weld nearby points: a small intentional gap must remain a gap.
export const STL_INSPECTION_MAX_TRIANGLES=400000;
export function inspectStlMesh(mesh,{maxTriangles=STL_INSPECTION_MAX_TRIANGLES,maxSegments=300,includeComponents=false,includeIssueSegments=false,edgeBuffer=null}={}){
 const v=mesh.vertices,t=mesh.triangles,issues=[],segments=[],counts={boundary:0,nonmanifold:0,orientation:0,duplicate:0};
 const failure=code=>({ok:false,complete:true,triangles:0,removedDegenerate:0,counts,issues:[{code}],segments,volume:0});
 if(!Array.isArray(v)||!Array.isArray(t)||!v.length||v.length%3||!t.length||t.length%3)return failure('invalid-mesh');
 if(t.length/3>maxTriangles)return {...failure('inspection-limit'),complete:false,triangles:t.length/3};
 const indexed=indexMeshVertices(v,true);
 if(!indexed)return failure('invalid-coordinate');
 const {points,map:vertexIds}=indexed,duplicate=duplicateFaces(t,vertexIds);
 const edges=!includeComponents&&edgeBuffer instanceof MeshEdges&&edgeBuffer.a.length>=t.length
  ?edgeBuffer.reset():new MeshEdges(t.length,includeComponents);
 const parents=includeComponents?new Int32Array(t.length/3):null;
 let clean=null,removedDegenerate=0,volume=0;
 for(let i=0;i<t.length;i+=3){
  const x=t[i],y=t[i+1],z=t[i+2];
  if(!validMeshIndex(x,vertexIds.length)||!validMeshIndex(y,vertexIds.length)||!validMeshIndex(z,vertexIds.length))return failure('invalid-index');
  const a=vertexIds[x],b=vertexIds[y],c=vertexIds[z];
  if(zeroArea(points,a,b,c)){
   clean??=t.slice(0,i);
   removedDegenerate++;
   continue;
  }
  const index=i/3-removedDegenerate;
  if(parents)parents[index]=index;
  clean?.push(x,y,z);
  if(duplicate(i,a,b,c))counts.duplicate++;
  volume+=localVolume(points,a,b,c);
  edges.add(a,b,index);edges.add(b,c,index);edges.add(c,a,index);
 }
 clean??=t;
 const issueSegments=includeIssueSegments?{boundary:[],nonmanifold:[],orientation:[]}:null;
 for(let i=0;i<edges.size;i++){
  const code=edges.count[i]===1?'boundary':edges.count[i]>2?'nonmanifold':edges.sign[i]!==0?'orientation':null;
  if(!code)continue;
  counts[code]++;
  if(segments.length<maxSegments*6)segments.push(...point(points,edges.a[i]),...point(points,edges.b[i]));
  if(issueSegments&&issueSegments[code].length<maxSegments*6)issueSegments[code].push(...point(points,edges.a[i]),...point(points,edges.b[i]));
 }
 for(const code of Object.keys(counts))if(counts[code])issues.push({code,count:counts[code]});
 if(!clean.length)issues.push({code:'empty-mesh'});else if(!issues.length&&!(volume>0))issues.push({code:volume<0?'inverted':'zero-volume'});
 return {ok:!issues.length,complete:true,triangles:clean.length/3,removedDegenerate,counts,issues,segments,segmentsTruncated:Object.values(counts).reduce((a,b)=>a+b,0)>maxSegments,volume,...(issueSegments?{issueSegments}:{}),...(removedDegenerate?{cleanTriangles:clean}:{}),...(parents&&!issues.length?{components:stlComponents(points,vertexIds,clean,edges,parents)}:{})};
}

export function stlInspectionSummary(rows){
 const overlaps=new Map();
 for(const row of rows){
  const repair=row.overlapRepair;
  if(repair)overlaps.set(repair.outputId,repair.removedFaces);
 }
 return {version:1,ok:rows.length>0&&rows.every(r=>r.ok),complete:rows.every(r=>r.complete),rows,checkedBodies:rows.length,
  repairedBodies:rows.filter(r=>r.repaired).length,removedDegenerate:rows.reduce((n,r)=>n+r.removedDegenerate,0),
  removedOverlapFaces:[...overlaps.values()].reduce((total,count)=>total+count,0)};
}
