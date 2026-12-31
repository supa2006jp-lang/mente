import {pairSculptVertices,rememberSculptSymmetry} from './sculpt-symmetry.js';
import {inspectSculptSurface} from './sculpt-safety.js';
const edgeKey=(a,b)=>Math.min(a,b)+','+Math.max(a,b);
// Split shared edges on both incident faces; no T-junctions or open borders.
export function refineSculptRegion(mesh,stroke,{pairs=null,maxTriangles=8000,edgeLength,all=false,regionEdges=null,rest=null}={}){
 const vertices=[...mesh.vertices],triangles=mesh.triangles,mask=mesh.mask?[...mesh.mask]:null,axis='XYZ'.indexOf(stroke.symmetry),centers=[stroke.center];
 if(axis>=0){const p=[...stroke.center];p[axis]=2*stroke.offset-p[axis];centers.push(p);}
 const edges=new Map(),threshold=edgeLength??stroke.radius/3;
 for(let i=0;i<triangles.length;i+=3)for(let k=0;k<3;k++){const a=triangles[i+k],b=triangles[i+(k+1)%3],key=edgeKey(a,b);if(edges.has(key))continue;const length=Math.hypot(...[0,1,2].map(j=>vertices[a*3+j]-vertices[b*3+j]));const near=regionEdges?regionEdges.has(key):all||centers.some(c=>[0,.5,1].some(t=>Math.hypot(...c.map((v,j)=>v-vertices[a*3+j]*(1-t)-vertices[b*3+j]*t))<=stroke.radius*1.2));edges.set(key,{a,b,length,near});}
 const chosen=new Set();let count=triangles.length/3,limited=false;const candidates=[...edges.entries()].filter(([,e])=>e.near&&e.length>threshold).sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0]));
 for(const [key,e]of candidates){if(chosen.has(key))continue;const group=new Set([key]);if(pairs)group.add(edgeKey(pairs[e.a],pairs[e.b]));const fresh=[...group].filter(k=>!chosen.has(k));if(fresh.some(k=>!edges.has(k)))throw Error('対称側の辺を細分化できません。');if(count+fresh.length*2>maxTriangles){limited=true;continue;}fresh.forEach(k=>chosen.add(k));count+=fresh.length*2;}
 if(!chosen.size)return {mesh,pairs,added:0,limited};
 const refinedRest=rest&&[...rest];
 const mids=new Map();for(const key of chosen){const {a,b}=edges.get(key),id=vertices.length/3;for(let k=0;k<3;k++)vertices.push(Math.fround((vertices[a*3+k]+vertices[b*3+k])/2));if(refinedRest)for(let k=0;k<3;k++)refinedRest.push((rest[a*3+k]+rest[b*3+k])/2);if(mask)mask.push((mask[a]+mask[b])/2);mids.set(key,id);}
 const nextPairs=pairs?[...pairs]:null;if(nextPairs)for(const [key,id]of mids){const {a,b}=edges.get(key);nextPairs[id]=mids.get(edgeKey(pairs[a],pairs[b]));}if(nextPairs)pairSculptVertices(vertices,nextPairs,axis,stroke.offset);
 const result=[];const rank=(a,b)=>pairs?edgeKey(Math.min(a,pairs[a]),Math.min(b,pairs[b])):edgeKey(a,b);
 function split(face){const marked=[];for(let k=0;k<3;k++){const a=face[k],b=face[(k+1)%3],mid=mids.get(edgeKey(a,b));if(mid!==undefined)marked.push({k,mid,rank:rank(a,b)});}if(!marked.length){result.push(...face);return;}if(marked.length===3){const [a,b,c]=face,ab=mids.get(edgeKey(a,b)),bc=mids.get(edgeKey(b,c)),ca=mids.get(edgeKey(c,a));result.push(a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca);return;}marked.sort((a,b)=>a.rank.localeCompare(b.rank));const {k,mid}=marked[0],a=face[k],b=face[(k+1)%3],c=face[(k+2)%3];split([a,mid,c]);split([mid,b,c]);}
 for(let i=0;i<triangles.length;i+=3)split(triangles.slice(i,i+3));const refined={vertices,triangles:result,...(mask?{mask}:{})};
 if(result.length/3>maxTriangles||!inspectSculptSurface(refined).ok)throw Error('細分化後の面を安全に接続できませんでした。元の形を保ちます。');if(nextPairs)rememberSculptSymmetry(refined,axis,stroke.offset,nextPairs);
 return {mesh:refined,...(refinedRest?{rest:refinedRest}:{}),pairs:nextPairs,added:(result.length-triangles.length)/3,limited};
}
