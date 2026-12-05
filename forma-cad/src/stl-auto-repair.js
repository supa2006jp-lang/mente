import Module from 'manifold-3d';
import {ShapeUtils,Vector2} from 'three';
import {repairComparison} from './export-repair-comparison.js';
import {repairMeshOverlaps} from './stl-overlap-repair.js';
import {inspectStlMesh,stlInspectionSummary,STL_INSPECTION_MAX_TRIANGLES} from './stl-mesh-health.js';

let engine;
export async function repairEngine(){
 // Load the local WASM only when a boolean repair is actually needed.
 return engine||(engine=Module(typeof self==='undefined'?{}:{locateFile:()=>new URL('manifold.wasm',self.location.href).href})
  .then(wasm=>{wasm.setup();return wasm;}).catch(error=>{engine=null;throw error;}));
}
const fail=message=>{throw Error(message);};
const flip=t=>{for(let i=0;i<t.length;i+=3)[t[i+1],t[i+2]]=[t[i+2],t[i+1]];};
function bounds(mesh){const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];for(const i of mesh.triangles)for(let k=0;k<3;k++){const x=Math.fround(mesh.vertices[3*i+k]);low[k]=Math.min(low[k],x);high[k]=Math.max(high[k],x);}return [low,high];}
function compact(points,faces){const vertices=[],triangles=[],map=new Map();for(const face of faces)for(const index of face){if(!map.has(index)){map.set(index,vertices.length/3);vertices.push(...points[index]);}triangles.push(map.get(index));}return {vertices,triangles};}

// Coordinate welding is exact at STL precision. Never close a real gap by snapping.
// Ambiguous edges separate shells; each resulting shell must independently close.
export function prepareRepairShells(mesh,{policy='preserve',format='stl'}={}){
 const source=inspectStlMesh(mesh);
 if(!source.complete||source.issues.some(i=>!['boundary','nonmanifold','orientation','duplicate','inverted'].includes(i.code)))fail('自動修復できるメッシュではありません。');
 const points=[],ids=new Map(),vertexIds=[];
 for(let i=0;i<mesh.vertices.length;i+=3){const p=mesh.vertices.slice(i,i+3).map(Math.fround),key=p.join(',');if(!ids.has(key)){ids.set(key,points.length);points.push(p);}vertexIds.push(ids.get(key));}
 if(format==='3mf'){const exact=new Map();for(let i=0;i<mesh.vertices.length;i+=3){const point=mesh.vertices.slice(i,i+3),key=point.map(Math.fround).join(','),value=point.join(',');if(exact.has(key)&&exact.get(key)!==value)fail('3MFの細かな隙間を保てないため自動修復を中止しました。');exact.set(key,value);}}
 const faces=[],faceSources=[],seen=new Set(),edges=new Map();let duplicates=0;
 const input=mesh.triangles;
 for(let i=0;i<input.length;i+=3){const face=input.slice(i,i+3).map(v=>vertexIds[v]),key=[...face].sort((a,b)=>a-b).join(',');const [p,q,r]=face.map(i=>points[i]),u=q.map((v,k)=>v-p[k]),v=r.map((v,k)=>v-p[k]);if(u[1]*v[2]-u[2]*v[1]===0&&u[2]*v[0]-u[0]*v[2]===0&&u[0]*v[1]-u[1]*v[0]===0)continue;if(seen.has(key)){duplicates++;continue;}seen.add(key);const index=faces.length;faces.push(face);faceSources.push(i/3);for(let j=0;j<3;j++){const a=face[j],b=face[(j+1)%3],k=a<b?a+','+b:b+','+a;if(!edges.has(k))edges.set(k,[]);edges.get(k).push({face:index,a,b});}}
 const adjacent=faces.map(()=>[]);
 for(const edge of edges.values())if(edge.length===2){const [a,b]=edge,parity=a.a===b.a?1:0;adjacent[a.face].push([b.face,parity]);adjacent[b.face].push([a.face,parity]);}
 const visited=new Int8Array(faces.length).fill(-1),shells=[];let oriented=0,holes=0,largeHole=false;
 for(let start=0;start<faces.length;start++){
  if(visited[start]!==-1)continue;
  if(shells.length>=128)fail('独立した面が多すぎるため自動修復を中止しました。');
  const queue=[start];visited[start]=0;
  for(let cursor=0;cursor<queue.length;cursor++){const a=queue[cursor];for(const [b,parity] of adjacent[a]){const value=visited[a]^parity;if(visited[b]===-1){visited[b]=value;queue.push(b);}else if(visited[b]!==value)fail('面の向きを矛盾なく揃えられませんでした。');}}
  // Choose the orientation requiring fewer changed triangles.
  const reverse=queue.filter(i=>visited[i]).length>queue.length/2?1:0;
  const selected=queue.map(i=>{const f=faces[i].slice();if(visited[i]^reverse){[f[1],f[2]]=[f[2],f[1]];oriented++;}return f;});
  const selectedSources=queue.map(i=>faceSources[i]);
  let shell=compact(points,selected),audit=inspectStlMesh(shell);
  if(audit.counts.boundary){
   // Shape-preserving mode fills only a tiny missing triangle. Print mode can
   // cap a bounded planar loop, with mandatory review before saving.
   const localEdges=new Map();for(const f of selected)for(let j=0;j<3;j++){const a=f[j],b=f[(j+1)%3],key=a<b?a+','+b:b+','+a;if(!localEdges.has(key))localEdges.set(key,[]);localEdges.get(key).push([a,b]);}
   const rim=[...localEdges.values()].filter(e=>e.length===1).flat(),[lo,hi]=bounds(shell),diagonal=Math.hypot(...hi.map((x,k)=>x-lo[k]));
   const maxEdges=policy==='print'?64:3;
   if(rim.length<3||rim.length>maxEdges||new Set(rim.flat()).size!==rim.length)fail('欠落面の境界を特定できないため自動では塞ぎません。');
   const ordered=[rim[0][0]];let end=rim[0][1];
   while(end!==ordered[0]&&ordered.length<=rim.length){if(ordered.includes(end))fail('欠落面の境界が交差しています。');ordered.push(end);const next=rim.find(e=>e[0]===end);if(!next)fail('欠落面の境界が閉じていません。');end=next[1];}
   if(ordered.length!==rim.length)fail('複数の穴は自動では塞ぎません。');
   const diameter=Math.max(...ordered.flatMap(a=>ordered.map(b=>Math.hypot(...points[a].map((x,k)=>x-points[b][k])))));
   const safe=Math.min(2,diagonal*.02),limit=policy==='print'?Math.min(10,diagonal*.25):safe;
   if(diameter>limit)fail('欠落面が大きいため、この修復方針では塞ぎません。');
   const origin=points[ordered[0]],normal=[0,0,0];for(let i=0;i<ordered.length;i++){const p=points[ordered[i]],q=points[ordered[(i+1)%ordered.length]];normal[0]+=(p[1]-q[1])*(p[2]+q[2]);normal[1]+=(p[2]-q[2])*(p[0]+q[0]);normal[2]+=(p[0]-q[0])*(p[1]+q[1]);}
   const length=Math.hypot(...normal);if(!length)fail('欠落面を平面として確認できません。');
   if(ordered.some(i=>Math.abs(points[i].reduce((sum,v,k)=>sum+(v-origin[k])*normal[k]/length,0))>Math.max(1e-5,diameter*1e-5)))fail('曲がった開口部は自動では塞ぎません。');
   const omit=normal.map(Math.abs).indexOf(Math.max(...normal.map(Math.abs))),axes=[0,1,2].filter(k=>k!==omit),loop=ordered.slice().reverse();
   const contour=loop.map(i=>new Vector2(points[i][axes[0]],points[i][axes[1]])),cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
   for(let i=0;i<contour.length;i++)for(let j=i+1;j<contour.length;j++){if(j===i+1||i===0&&j===contour.length-1)continue;const a=contour[i],b=contour[(i+1)%contour.length],c=contour[j],d=contour[(j+1)%contour.length];if(Math.max(Math.min(a.x,b.x),Math.min(c.x,d.x))<=Math.min(Math.max(a.x,b.x),Math.max(c.x,d.x))&&Math.max(Math.min(a.y,b.y),Math.min(c.y,d.y))<=Math.min(Math.max(a.y,b.y),Math.max(c.y,d.y))&&cross(a,b,c)*cross(a,b,d)<=0&&cross(c,d,a)*cross(c,d,b)<=0)fail('欠落面の境界が交差しているため自動では塞ぎません。');}
   const caps=ShapeUtils.triangulateShape(contour,[]);
   if(caps.length!==loop.length-2)fail('欠落面を三角形に分けられませんでした。');
   for(const face of caps){const triangle=face.map(i=>loop[i]),[a,b,c]=triangle.map(i=>points[i]),u=b.map((v,k)=>v-a[k]),v=c.map((v,k)=>v-a[k]),cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(cross.reduce((sum,x,k)=>sum+x*normal[k],0)>0)[triangle[1],triangle[2]]=[triangle[2],triangle[1]];selected.push(triangle);selectedSources.push(selectedSources[0]);}
   shell=compact(points,selected);audit=inspectStlMesh(shell);holes++;largeHole ||= diameter>safe||rim.length>3;
  }
  if(!audit.ok&&!(audit.issues.length===1&&audit.issues[0].code==='inverted'))fail('閉じた立体に分離できませんでした。');
  shells.push({...shell,faceSources:selectedSources,volume:audit.volume});
 }
 // Negative inner shells can be intentional cavities. Do not silently fill them.
 if(shells.length>1&&shells.some(s=>s.volume<0))fail('空洞と内向きの面を区別できないため、自動修復を中止しました。');
 for(const shell of shells)if(shell.volume<0){flip(shell.triangles);shell.volume=-shell.volume;oriented+=shell.triangles.length/3;}
 return {shells,details:{duplicates,oriented,holes,largeHole,shells:shells.length,policy}};
}

async function repairBody(output,onProgress,options){
 const {shells,details}=prepareRepairShells(output,options);let candidate;
 if(shells.length===1)candidate=shells[0];
 else{
  onProgress?.({stage:'重なった立体の内部面を取り除いています…'});
  const {Manifold,Mesh}=await repairEngine(),allocated=[],palette=[...new Set(output.colors||[])],colorIds=new Map(palette.map((c,i)=>[c,i]));
  try{
   const solids=shells.map(s=>{const solid=new Manifold(new Mesh({numProp:3,vertProperties:new Float32Array(s.vertices),triVerts:new Uint32Array(s.triangles),...(output.colors?{faceID:new Uint32Array(s.faceSources.map(i=>colorIds.get(output.colors[i])))}:{})}));allocated.push(solid);if(solid.status()!=='NoError')fail('立体の接続を修復できませんでした。');return solid;});
   const united=Manifold.union(solids);allocated.push(united);
   if(united.status()!=='NoError'||united.numTri()>STL_INSPECTION_MAX_TRIANGLES)fail('形状の結合を完了できませんでした。');
   const mesh=united.getMesh();candidate={vertices:Array.from(mesh.vertProperties),triangles:Array.from(mesh.triVerts),faceSources:Array.from(mesh.faceID),...(output.colors?{colors:Array.from(mesh.faceID,id=>palette[id])}:{})};details.unioned=true;
  }finally{for(const solid of allocated.reverse())solid.delete();}
 }
 const {cleanTriangles,...audit}=inspectStlMesh(candidate),before=bounds(output),after=bounds(candidate);
 if(!audit.ok||!audit.complete)fail('自動修復後の再検査で問題が残りました。');
 for(let end=0;end<2;end++)for(let axis=0;axis<3;axis++)if(Math.abs(before[end][axis]-after[end][axis])>Math.max(1e-5,Math.abs(before[end][axis])*2e-7))fail('修復により外形が変わったため採用しませんでした。');
 const sum=shells.reduce((n,s)=>n+s.volume,0),largest=Math.max(...shells.map(s=>s.volume));
 if(audit.volume<largest*.99999||audit.volume>sum*1.00001)fail('修復後の体積を確認できませんでした。');
 if(output.colors&&cleanTriangles)fail('色の対応を確認できない退化面があるため修復を採用しませんでした。');
 const colors=output.colors?(candidate.colors||candidate.faceSources.map(i=>output.colors[i])):undefined;
 if(colors&&(colors.length!==candidate.triangles.length/3||colors.some(c=>typeof c!=='string')))fail('修復後の面の色を引き継げませんでした。');
 const repaired={id:output.id,...(output.sourceIds?{sourceIds:[...output.sourceIds]}:{}),vertices:candidate.vertices,triangles:cleanTriangles||candidate.triangles,...(colors?{colors}:{}),...(output.color?{color:output.color}:{})};
 const comparison=repairComparison(output,repaired);comparison.largeHole=details.largeHole;
 return {output:repaired,audit,details,comparison};
}

export async function autoRepairStl(result,{onProgress,policy='preserve',format='stl'}={}){
 // Work only on copies; healthy bodies and all CAD/history data remain untouched.
 const planar=format==='stl'?repairMeshOverlaps(result.outputs,result.inspection.rows,{onProgress}):{outputs:result.outputs,rows:result.inspection.rows};
 const outputs=[...planar.outputs],rows=planar.rows.map(row=>({...row})),comparisons=[...(result.comparisons||[])];
 for(let i=0;i<outputs.length;i++){
  const output=outputs[i],sourceIds=output.sourceIds||[output.id],affected=rows.filter(row=>sourceIds.includes(row.id));
  if(!affected.length||affected.every(row=>row.ok)||affected.some(row=>!row.complete))continue;
  onProgress?.({stage:'STLの問題を自動修復しています…',current:i+1,total:outputs.length});
  try{
   const repaired=await repairBody(output,onProgress,{policy,format});outputs[i]=repaired.output;comparisons.push(repaired.comparison);
   for(const row of affected)Object.assign(row,{...repaired.audit,repaired:true,attempts:(row.attempts||1)+1,originalIssues:row.originalIssues||row.issues,autoRepair:repaired.details,repairMetrics:repaired.comparison.metrics});
  }catch(error){for(const row of affected)row.autoRepairFailure=error.message||'自動修復を完了できませんでした。';}
 }
 onProgress?.({stage:'自動修復後のSTLを再検査しました'});
 return {...result,outputs,comparisons,inspection:{...stlInspectionSummary(rows),autoRepairedBodies:rows.filter(row=>row.autoRepair).length}};
}
