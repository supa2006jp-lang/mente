import {BufferGeometry,Float32BufferAttribute,Vector3} from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {inspectSculptSurface} from './sculpt-safety.js';

// Pair the faces as well as the vertices: opposite diagonals in a flat quad
// become different surfaces as soon as its four corners move out of plane.
const cache=new WeakMap();
const key=(axis,offset)=>axis+':'+offset;
function remember(mesh,axis,offset,value){let entries=cache.get(mesh.vertices);if(!entries){entries=new Map();cache.set(mesh.vertices,entries);}entries.set(key(axis,offset),value);return value;}
export function rememberSculptSymmetry(mesh,axis,offset,pairs){remember(mesh,axis,offset,{mesh,pairs,matched:true});}

function reflectedHalf(source,axis,offset,epsilon,maxTriangles){
 const points=[],triangles=[],masks=[],original=new Map(),cuts=new Map();
 const add=(p,mask=0)=>{const id=points.length;points.push(p.map(Math.fround));masks.push(mask);return id;};
 const vertex=id=>{if(!original.has(id)){const p=source.vertices.slice(id*3,id*3+3);if(Math.abs(p[axis]-offset)<=epsilon)p[axis]=offset;original.set(id,add(p,source.mask?.[id]||0));}return original.get(id);};
 const distance=id=>{const d=source.vertices[id*3+axis]-offset;return Math.abs(d)<=epsilon?0:d;};
 const cut=(a,b)=>{if(!distance(a))return vertex(a);if(!distance(b))return vertex(b);const lo=Math.min(a,b),hi=Math.max(a,b),edge=lo+','+hi;if(!cuts.has(edge)){const t=distance(lo)/(distance(lo)-distance(hi)),p=[0,1,2].map(k=>source.vertices[lo*3+k]+t*(source.vertices[hi*3+k]-source.vertices[lo*3+k]));p[axis]=offset;cuts.set(edge,add(p,(source.mask?.[lo]||0)*(1-t)+(source.mask?.[hi]||0)*t));}return cuts.get(edge);};
 for(let i=0;i<source.triangles.length;i+=3){const face=source.triangles.slice(i,i+3);if(face.every(id=>distance(id)===0))continue;const polygon=[];
  for(let j=0;j<3;j++){const a=face[j],b=face[(j+1)%3],insideA=distance(a)>=0,insideB=distance(b)>=0;if(insideA)polygon.push(vertex(a));if(insideA!==insideB)polygon.push(cut(a,b));}
  const unique=polygon.filter((id,j)=>id!==polygon[(j+polygon.length-1)%polygon.length]);for(let j=1;j+1<unique.length;j++)triangles.push(unique[0],unique[j],unique[j+1]);
 }
 const pairs=[],halfCount=points.length;for(let i=0;i<halfCount;i++){if(Math.abs(points[i][axis]-offset)<=epsilon){pairs[i]=i;continue;}const p=[...points[i]];p[axis]=2*offset-p[axis];const j=add(p,masks[i]);pairs[i]=j;pairs[j]=i;}
 const halfFaces=triangles.length;for(let i=0;i<halfFaces;i+=3)triangles.push(pairs[triangles[i]],pairs[triangles[i+2]],pairs[triangles[i+1]]);
 if(!triangles.length||triangles.length/3>maxTriangles)return null;
 return {mesh:{vertices:points.flat(),triangles,...(source.mask?{mask:masks}:{})},pairs};
}
export function forceSculptSymmetry(mesh,axis,offset,side,maxTriangles=8000){
 if(axis<0||axis>2)throw Error('左右・前後・上下のいずれかを選んでください。');
 const coordinates=mesh.vertices.filter((_,i)=>i%3===axis);if(offset<=Math.min(...coordinates)||offset>=Math.max(...coordinates))throw Error('対称面を部品の内側に置いてください。');
 const reflect=m=>({vertices:m.vertices.map((v,i)=>i%3===axis?Math.fround(2*offset-v):v),triangles:m.triangles.flatMap((v,i)=>i%3===0?[v,m.triangles[i+2],m.triangles[i+1]]:[]),...(m.mask?{mask:[...m.mask]}:{})});
 const source=side==='negative'?reflect(mesh):mesh,epsilon=Math.max(1e-6,...source.vertices.map(v=>Math.abs(v)*5e-8)),result=reflectedHalf(source,axis,offset,epsilon,maxTriangles);
 if(!result)throw Error('選んだ側から対称な形を作れないか、この編集の面数上限を超えます。');if(side==='negative')result.mesh=reflect(result.mesh);pairSculptVertices(result.mesh.vertices,result.pairs,axis,offset);
 if(!inspectSculptSurface(result.mesh).ok)throw Error('対称面の接続や面の交差を解決できません。面の位置を変えてください。');rememberSculptSymmetry(result.mesh,axis,offset,result.pairs);return {...result.mesh,symmetryMatched:true,safetyScale:1,maxDisplacement:0};
}
function surfaceMatches(a,b,tolerance){
 const geometry=new BufferGeometry();geometry.setAttribute('position',new Float32BufferAttribute(b.vertices,3));geometry.setIndex(b.triangles);const tree=new MeshBVH(geometry),point=new Vector3(),target={};
 try{for(let i=0;i<a.triangles.length;i+=3){const ids=a.triangles.slice(i,i+3);for(const weights of [[1,0,0],[0,1,0],[0,0,1],[.5,.5,0],[0,.5,.5],[.5,0,.5],[1/3,1/3,1/3]]){for(let k=0;k<3;k++)point.setComponent(k,ids.reduce((sum,id,j)=>sum+a.vertices[id*3+k]*weights[j],0));const found=tree.closestPointToPoint(point,target,0,tolerance*2);if(!found||found.distance>tolerance)return false;}}return true;}finally{geometry.dispose();}
}
export function prepareSculptSymmetry(mesh,axis,offset,maxTriangles){
 const existing=cache.get(mesh.vertices)?.get(key(axis,offset));if(existing)return existing;
 const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];for(let i=0;i<mesh.vertices.length;i++) {const k=i%3;low[k]=Math.min(low[k],mesh.vertices[i]);high[k]=Math.max(high[k],mesh.vertices[i]);}
 const magnitude=Math.max(1,...low.map(Math.abs),...high.map(Math.abs)),tolerance=Math.max(1e-5,magnitude*2e-7),epsilon=tolerance*.25;
 const unmatched=reason=>remember(mesh,axis,offset,{mesh,pairs:null,matched:false,reason});
 // Never replace a pre-existing asymmetric feature with a copy of the other
 // side just because the user enabled a mirrored brush.
 if(offset<=low[axis]+epsilon||offset>=high[axis]-epsilon||Math.abs(low[axis]+high[axis]-2*offset)>tolerance)return unmatched('shape');
 const reflected=reflectedHalf(mesh,axis,offset,epsilon,maxTriangles);if(!reflected)return unmatched('limit');if(!surfaceMatches(mesh,reflected.mesh,tolerance)||!surfaceMatches(reflected.mesh,mesh,tolerance)||!inspectSculptSurface(reflected.mesh).ok)return unmatched('shape');
 const value={...reflected,matched:true};rememberSculptSymmetry(value.mesh,axis,offset,value.pairs);return remember(mesh,axis,offset,value);
}
export function pairSculptVertices(coords,pairs,axis,offset,{average=false}={}){
 for(let i=0;i<pairs.length;i++){const j=pairs[i];if(j<i)continue;if(j===i){coords[i*3+axis]=Math.fround(offset);continue;}for(let k=0;k<3;k++){const reflected=k===axis?2*offset-coords[j*3+k]:coords[j*3+k],p=Math.fround(average?(coords[i*3+k]+reflected)/2:coords[i*3+k]);coords[i*3+k]=p;coords[j*3+k]=k===axis?Math.fround(2*offset-p):p;}}
}
