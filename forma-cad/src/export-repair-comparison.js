import {inspectStlMesh} from './stl-mesh-health.js';
export function meshBounds(mesh){const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const i of mesh.triangles)for(let k=0;k<3;k++){const v=mesh.vertices[i*3+k];lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v);}return {lo,hi,size:hi.map((v,k)=>v-lo[k])};}
function faceKey(mesh,i){const p=mesh.triangles.slice(i,i+3).map(j=>mesh.vertices.slice(j*3,j*3+3).map(Math.fround).join(','));return [p.join('|'),[p[1],p[2],p[0]].join('|'),[p[2],p[0],p[1]].join('|')].sort()[0];}
export function repairComparison(before,after){
 const collect=mesh=>{const map=new Map();for(let i=0;i<mesh.triangles.length;i+=3){const key=faceKey(mesh,i);if(!map.has(key))map.set(key,[]);map.get(key).push(i);}return map;},a=collect(before),b=collect(after);
 const removed=[],added=[];for(const [key,indices]of a)removed.push(...indices.slice(b.get(key)?.length||0));for(const [key,indices]of b)added.push(...indices.slice(a.get(key)?.length||0));
 const beforeSize=meshBounds(before).size,afterSize=meshBounds(after).size,beforeVolume=inspectStlMesh(before,{maxSegments:0}).volume,afterVolume=inspectStlMesh(after,{maxSegments:0}).volume;
 const metrics={beforeSize,afterSize,sizeDelta:afterSize.map((v,k)=>v-beforeSize[k]),beforeVolume,afterVolume,volumePercent:beforeVolume?100*(afterVolume-beforeVolume)/Math.abs(beforeVolume):0,removedFaces:removed.length,addedFaces:added.length,beforeTriangles:before.triangles.length/3,afterTriangles:after.triangles.length/3};
 return {id:after.id,sourceIds:after.sourceIds||[after.id],before,after,removed,added,metrics};
}
export function requiresRepairReview(comparisons){return comparisons.some(c=>Math.abs(c.metrics.volumePercent)>5||c.metrics.sizeDelta.some(v=>Math.abs(v)>.05)||c.largeHole);}
export function comparisonParts(c,mode='overlay'){
 const base={id:c.id,vertices:c.after.vertices,triangles:c.after.triangles,color:'#abc2cb'};
 if(mode==='before')return [{...base,vertices:c.before.vertices,triangles:c.before.triangles,color:'#dd7b53'}];
 if(mode==='after')return [{...base,color:'#48b7c2'}];
 const subset=(mesh,faces,color,id)=>({id,vertices:mesh.vertices,triangles:faces.flatMap(i=>mesh.triangles.slice(i,i+3)),color,autoFace:true});
 return [base,subset(c.before,c.removed,'#ef7953',c.id+'-removed'),subset(c.after,c.added,'#26aace',c.id+'-added')];
}
