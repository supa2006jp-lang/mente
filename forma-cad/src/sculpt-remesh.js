import {Vector3} from 'three';
import {refineSculptRegion} from './sculpt-refine.js';
import {sculptTree} from './sculpt-surface.js';
import {inspectSculptSurface} from './sculpt-safety.js';
import {forceSculptSymmetry} from './sculpt-symmetry.js';
import {transferSculptMask,readSculptMask} from './sculpt-mask.js';

const key=(a,b)=>Math.min(a,b)+','+Math.max(a,b),point=(m,i)=>m.vertices.slice(i*3,i*3+3);
const distance=(m,a,b)=>Math.hypot(...point(m,a).map((n,k)=>n-m.vertices[b*3+k]));
function normal(m,f){const a=new Vector3(...point(m,f[0])),b=new Vector3(...point(m,f[1])),c=new Vector3(...point(m,f[2]));return b.sub(a).cross(c.sub(a)).normalize();}
function topology(m){const faces=[],edges=new Map(),neighbors=Array.from({length:m.vertices.length/3},()=>new Set()),fixed=new Set();for(let i=0;i<m.triangles.length;i+=3){const f=m.triangles.slice(i,i+3),id=faces.length;faces.push(f);for(let k=0;k<3;k++){const a=f[k],b=f[(k+1)%3],edge=key(a,b);if(!edges.has(edge))edges.set(edge,{a,b,faces:[]});edges.get(edge).faces.push(id);neighbors[a].add(b);neighbors[b].add(a);}}for(const e of edges.values())if(e.faces.length!==2||normal(m,faces[e.faces[0]]).dot(normal(m,faces[e.faces[1]]))<.82){fixed.add(e.a);fixed.add(e.b);}for(let i=0;i<neighbors.length;i++)if((m.mask?.[i]||0)>0)fixed.add(i);return {faces,edges,neighbors,fixed};}
function quality(m,f){const [a,b,c]=f.map(id=>new Vector3(...point(m,id))),area=b.clone().sub(a).cross(c.clone().sub(a)).length(),sum=a.distanceToSquared(b)+b.distanceToSquared(c)+c.distanceToSquared(a);return 2*Math.sqrt(3)*area/Math.max(sum,1e-20);}
function compact(m){const used=[...new Set(m.triangles)].sort((a,b)=>a-b),ids=new Map(used.map((id,i)=>[id,i]));return {vertices:used.flatMap(id=>point(m,id)),triangles:m.triangles.map(id=>ids.get(id)),mask:used.map(id=>m.mask?.[id]||0)};}
function collapseShort(m,size){let current=m;for(let attempt=0;attempt<60;attempt++){const t=topology(current),candidate=[...t.edges.values()].filter(e=>!t.fixed.has(e.a)&&!t.fixed.has(e.b)&&distance(current,e.a,e.b)<size*.65&&[...t.neighbors[e.a]].filter(id=>t.neighbors[e.b].has(id)).length===2).sort((a,b)=>distance(current,a.a,a.b)-distance(current,b.a,b.b));let changed=false;for(const e of candidate.slice(0,12)){const vertices=[...current.vertices],p=point(current,e.a).map((n,k)=>(n+current.vertices[e.b*3+k])/2);for(let k=0;k<3;k++)vertices[e.a*3+k]=Math.fround(p[k]);const triangles=t.faces.map(f=>f.map(id=>id===e.b?e.a:id)).filter(f=>new Set(f).size===3).flat(),next=compact({vertices,triangles,mask:current.mask});if(inspectSculptSurface(next).ok){current=next;changed=true;break;}}if(!changed)break;}return current;}
function flipEdges(m){const t=topology(m),faces=t.faces.map(f=>[...f]),touched=new Set();for(const e of t.edges.values()){if(e.faces.length!==2||e.faces.some(id=>touched.has(id))||t.fixed.has(e.a)||t.fixed.has(e.b))continue;const [i,j]=e.faces,f=faces[i],g=faces[j],a=e.a,b=e.b,c=f.find(id=>id!==a&&id!==b),d=g.find(id=>id!==a&&id!==b);if(c===d||t.edges.has(key(c,d)))continue;const n=normal(m,f);if(n.dot(normal(m,g))<.98)continue;let f1=[c,d,b],f2=[d,c,a];if(normal(m,f1).dot(n)<0){f1.reverse();f2.reverse();}if(normal(m,f1).dot(n)<.98||normal(m,f2).dot(n)<.98||Math.min(quality(m,f1),quality(m,f2))<=Math.min(quality(m,f),quality(m,g))+.015)continue;faces[i]=f1;faces[j]=f2;touched.add(i);touched.add(j);}const next={...m,triangles:faces.flat()};return inspectSculptSurface(next).ok?next:m;}
function relax(m,reference){const t=topology(m),tree=sculptTree(reference),vertices=[...m.vertices],p=new Vector3(),target={};for(let i=0;i<t.neighbors.length;i++){if(t.fixed.has(i)||!t.neighbors[i].size)continue;for(let k=0;k<3;k++){const mean=[...t.neighbors[i]].reduce((sum,id)=>sum+m.vertices[id*3+k],0)/t.neighbors[i].size;p.setComponent(k,m.vertices[i*3+k]*.7+mean*.3);}const found=tree.closestPointToPoint(p,target);if(found)for(let k=0;k<3;k++)vertices[i*3+k]=Math.fround(found.point.getComponent(k));}const next={...m,vertices};return inspectSculptSurface(next).ok?next:m;}
export function remeshSculpt(mesh,s,symmetric,maxTriangles=8000){
 const reference=mesh,axis='XYZ'.indexOf(s.symmetry);let current={vertices:[...mesh.vertices],triangles:[...mesh.triangles],mask:readSculptMask(mesh)};
 // Surface remeshing preserves existing boundaries and corners. It does not
 // fill holes or join separate surfaces as a voxel reconstruction would.
 for(let pass=0;pass<(s.iterations??2);pass++){
  current=collapseShort(current,s.edgeLength);current=refineSculptRegion(current,{center:[0,0,0],radius:1000,symmetry:'none',offset:0},{maxTriangles:symmetric?.matched?Math.floor(maxTriangles*.9):maxTriangles,edgeLength:s.edgeLength*1.4,all:true}).mesh;
  current=flipEdges(current);current=relax(current,reference);
 }
 if(symmetric?.matched)current=forceSculptSymmetry(current,axis,s.offset,'positive',maxTriangles);
 current.mask=transferSculptMask(reference,current);
 if(!inspectSculptSurface(current).ok)throw Error('面を安全に作り直せませんでした。元の形を保っています。');
 return {...current,safetyScale:1,maxDisplacement:0,remeshReport:{before:mesh.triangles.length/3,after:current.triangles.length/3}};
}

// The organic brush supplies a mask that locks the rest of the part.
export {topology,flipEdges};
