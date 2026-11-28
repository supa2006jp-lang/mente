// Vertex clustering is only a display proxy. Picking, edits, checks, saved
// operations and CAD conversion always use the full-resolution surface.
export function sculptDisplayMesh(mesh,mode='auto'){
 if(mode==='full'||mode==='auto'&&mesh.triangles.length<=24000)return null;
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<mesh.vertices.length;i++){const k=i%3;min[k]=Math.min(min[k],mesh.vertices[i]);max[k]=Math.max(max[k],mesh.vertices[i]);}
 const span=Math.max(...max.map((n,k)=>n-min[k]));let result;
 for(let resolution=28;resolution>=6;resolution-=4){const cells=new Map(),map=[],groups=[],vertices=[],step=span/resolution||1;for(let i=0;i<mesh.vertices.length;i+=3){const key=[0,1,2].map(k=>Math.round((mesh.vertices[i+k]-min[k])/step)).join(',');if(!cells.has(key)){cells.set(key,groups.length);groups.push([]);}const id=cells.get(key);map.push(id);groups[id].push(i/3);}for(const ids of groups)for(let k=0;k<3;k++)vertices.push(ids.reduce((n,id)=>n+mesh.vertices[id*3+k],0)/ids.length);const triangles=[],faces=new Set();for(let i=0;i<mesh.triangles.length;i+=3){const f=mesh.triangles.slice(i,i+3).map(id=>map[id]);if(new Set(f).size<3)continue;const key=[...f].sort((a,b)=>a-b).join(',');if(faces.has(key))continue;faces.add(key);triangles.push(...f);}const weights=values=>groups.map(ids=>ids.reduce((sum,id)=>sum+(values?.[id]||0),0)/ids.length);result={vertices,triangles,mask:weights(mesh.mask),regions:mesh.regions?.map(r=>({...r,weights:weights(r.weights)}))};if(triangles.length/3<=4000)break;}
 return result;
}
