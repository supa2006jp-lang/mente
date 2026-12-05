import {repairEngine,prepareRepairShells} from './stl-auto-repair.js';
import {inspectStlMesh,STL_INSPECTION_MAX_TRIANGLES} from './stl-mesh-health.js';
import {stitchCollinearSeams} from './print-collinear-seams.js';

function verifyInput(part){
 const {vertices,triangles,colors}=part;
 if(!Array.isArray(vertices)||!vertices.length||vertices.length%3||!vertices.every(x=>Number.isFinite(x)&&Math.abs(x)<=100000)||
    !Array.isArray(triangles)||!triangles.length||triangles.length%3||
    !triangles.every(i=>Number.isInteger(i)&&i>=0&&i<vertices.length/3)||
    (colors!=null&&(!Array.isArray(colors)||colors.length!==triangles.length/3)))throw Error('部品の頂点・面・色の対応を読み取れません。');
}
function inputSolid(api,part,faceIDs,originalID){
 const make=(vertices,triangles,ids)=>{
  const mesh=new api.Mesh({numProp:3,vertProperties:Float32Array.from(vertices),triVerts:Uint32Array.from(triangles),
    runIndex:Uint32Array.of(0,triangles.length),runOriginalID:Uint32Array.of(originalID),faceID:Uint32Array.from(ids)});
  mesh.merge();
  let s;
  try{s=new api.Manifold(mesh);if(s.status()==='NoError'&&!s.isEmpty()&&s.volume()>0)return s;}catch{}
  s?.delete();return null;
 };
 const solid=make(part.vertices,part.triangles,faceIDs);
 if(solid)return solid;
 const {shells}=prepareRepairShells(part,{policy:'print'}),closed=[];
 try{
  for(const shell of shells){
   const s=make(shell.vertices,shell.triangles,shell.faceSources.map(i=>faceIDs[i]));
   if(!s)throw Error('閉じた立体にできませんでした。');closed.push(s);
  }
  return api.Manifold.union(closed);
 }finally{for(const s of closed)s.delete();}
}
function checkedSurface(solid,palette){
 const mesh=solid.getMesh(),vertices=Array.from(mesh.vertProperties,x=>x||0),triangles=[],slots=[],collapsed=[];
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<vertices.length;i++){const k=i%3,p=vertices[i];lo[k]=Math.min(lo[k],p);hi[k]=Math.max(hi[k],p);}
 for(let i=0;i<mesh.triVerts.length;i+=3){
  const a=mesh.triVerts[i]*3,b=mesh.triVerts[i+1]*3,c=mesh.triVerts[i+2]*3;
  const x=vertices[b]-vertices[a],y=vertices[b+1]-vertices[a+1],z=vertices[b+2]-vertices[a+2];
  const u=vertices[c]-vertices[a],v=vertices[c+1]-vertices[a+1],w=vertices[c+2]-vertices[a+2];
  if(y*w===z*v&&z*u===x*w&&x*v===y*u){collapsed.push(a/3,b/3,c/3);continue;}
  const slot=mesh.faceID[i/3];if(!Number.isInteger(slot)||slot>=palette.length)throw Error('修復した面の色を特定できません。');
  triangles.push(a/3,b/3,c/3);slots.push(slot);
 }
 stitchCollinearSeams(vertices,triangles,slots,collapsed);
 const audit=inspectStlMesh({vertices,triangles},{includeComponents:true});
 if(!audit.ok)return {audit};
 return {audit,part:{vertices,triangles,color:palette[slots[0]],colors:slots.every(s=>s===slots[0])?null:slots.map(s=>palette[s])},bounds:[lo,hi]};
}

/** Boolean a print copy in world coordinates. A positive air gap is never filled to join two bodies. */
export async function repairPrintModel(parts,{onProgress}={}){
 if(!Array.isArray(parts)||!parts.length)throw Error('印刷用に修復するボディを選択してください。');
 const api=await repairEngine(),palette=[],colorIDs=new Map(),solids=[];
 function colorID(color){if(typeof color!=='string')throw Error('部品の色を取得できません。');if(!colorIDs.has(color)){colorIDs.set(color,palette.length);palette.push(color);}return colorIDs.get(color);}
 let combined;
 try{
  const first=api.Manifold.reserveIDs(parts.length);
  for(const [i,p] of parts.entries()){
   onProgress?.({stage:'印刷用の部品を確認しています',current:i+1,total:parts.length});
   try{
    verifyInput(p);
    const ids=p.colors?Uint32Array.from(p.colors,colorID):new Uint32Array(p.triangles.length/3).fill(colorID(p.color||'#aab2b8'));
    const solid=inputSolid(api,p,ids,first+i);solids.push(solid);
   }catch(error){throw Error((p.name||p.id)+' を修復できません。'+(error.message||String(error)));}
  }
  onProgress?.({stage:'元の位置で重なっている部品を結合しています'});
  combined=api.Manifold.union(solids);
  if(combined.status()!=='NoError'||combined.isEmpty())throw Error('重なった部品を閉じた立体に結合できませんでした。');
  const originalBox=combined.boundingBox(),volume=combined.volume();
  for(const tolerance of [0,.003,.012,.022]){
   const candidate=tolerance?combined.simplify(tolerance):combined;
   try{
    if(candidate.numTri()>STL_INSPECTION_MAX_TRIANGLES)continue;
    onProgress?.({stage:'印刷サイズで面の接続と外形を再検査しています'});
    const result=checkedSurface(candidate,palette);if(!result.audit.ok)continue;
    const {bounds,part,audit}=result;
    // Keep the accepted exterior within the simplification distance, including small features.
    if(bounds.some((end,j)=>end.some((x,k)=>Math.abs(x-(j?originalBox.max:originalBox.min)[k])>tolerance+.0002))||
       Math.abs(audit.volume-volume)>Math.max(.0001,volume*.003))continue;
    return {part,components:audit.components.length,triangles:audit.triangles,volume:audit.volume,tolerance};
   }finally{if(candidate!==combined)candidate.delete();}
  }
  throw Error('印刷用の形状を再検査しましたが、閉じた面を確認できませんでした。対象を分けて確認してください。');
 }finally{combined?.delete();for(const solid of solids)solid.delete();}
}
