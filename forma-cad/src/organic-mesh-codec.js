import {packOriginal,transferPigments,validInk} from './organic-original.js';
import {Box3,Vector3} from 'three';
import {MeshoptSimplifier} from 'three/addons/libs/meshopt_simplifier.module.js';
import {analyzeStl,compactStl,readStl,splitStlParts} from './stl-import-mesh.js';
import {inspectSculptSurface} from './sculpt-safety.js';

function pieces({vertices:v,triangles:t,colors}){
 if(!v?.length||v.length%3||!t?.length||t.length%3||t.length>900000||v.length>2700000)
  throw Error('形状データを確認してください。読み込みは30万面までです。');
 const points=[],triangles=[],ids=[],unique=new Map();
 for(let i=0;i<v.length;i+=3){
  const p=new Vector3().fromArray(v,i),key=p.toArray().map(v=>Math.round(v*1e7)).join(',');
  if(!p.toArray().every(Number.isFinite))throw Error('部品の座標を読み取れません。');
  if(!unique.has(key)){unique.set(key,points.length);points.push(p);}
  ids.push(unique.get(key));
 }
 for(let i=0;i<t.length;i+=3){
  const face=[t[i],t[i+1],t[i+2]].map(j=>ids[j]);
  if(face.some(n=>n==null))throw Error('部品の面を構成する点がありません。');
  triangles.push(face);
 }
 if(colors&&(colors.length!==triangles.length||colors.some(c=>!validInk(c))))throw Error('3MF の色数と面数が一致しません。');
 return {points,triangles,colors};
}

export function organicFileParts(payload){
 // CAD exporters often repeat vertices along a seam. Weld coordinates
 // to a tenth of a nanometre, including the poles of tessellated spheres.
 const stl=payload.stl&&readStl(payload.stl);
 const groups=stl?[{name:payload.name,vertices:stl.points.flatMap(p=>p.toArray()),triangles:stl.triangles.flat()}]:payload.items;
 const parts=[];
 for(const group of groups){
  const split=splitStlParts(pieces(group));
  for(const [i,shape] of split.entries()){
   if(parts.length>=500)throw Error('部品は500個までです。別々に保存してください。');
   const box=new Box3().setFromPoints(shape.points),dims=box.getSize(new Vector3()).toArray();
   const name=String(group.name||'部品').slice(0,80)+(split.length>1?' ('+(i+1)+')':'');
   parts.push({shape,box,offset:group.offset,display:{name,dims,count:shape.triangles.length,
    ...(shape.colors?{palette:[...new Set(shape.colors)]}:{}),...(group.approx?{approx:true}:{})}});
  }
 }
 if(!parts.length)throw Error('編集できる形がありません。');
 return parts;
}

async function reduce(source,span,offset=[0,0,0],progress){
 const before=source.triangles.length;
 if(before<=8000)return source;
 // The organic editor needs headroom for local subdivision. Keep the
 // original input untouched, simplify a copy, and check the resulting skin.
 const t=new Uint32Array(3*source.triangles.length);
 source.triangles.forEach((p,i)=>t.set(p,3*i));
 const v=new Float32Array(3*source.points.length),q=new Vector3();
 const relativeTo=p=>source.points.forEach((a,i)=>q.subVectors(a,p).toArray(v,3*i));
 const local=new Vector3(...offset),center=new Box3().setFromPoints(source.points).getCenter(new Vector3());
 // Retry in component-local and bounds-centred coordinates. Translating a
 // large STL or a 3MF build can change which nearly equal edge costs win
 // after conversion to Float32. Inspect every candidate in full precision.
 const near=source.points[0];
 const fallback=local.distanceTo(near)<span*16&&!local.equals(near);
 await MeshoptSimplifier.ready;
 let basis;
 const attempts=[
  [near,7100,.002,['Regularize']],[near,6400,.004,['RegularizeLight']],
  ...(fallback?[[local,7600,.004,[]],[local,6400,.006,[]]]:[]),
  [center,6000,.006,[]],
  ...(fallback?[[local,5200,.01,[]]]:[]),
  [near,5200,.01,[]]
 ];
 for(const [i,[origin,count,tolerance,flags]] of attempts.entries()){
  progress?.(before.toLocaleString('ja-JP')+' 面の形を整理しています…　候補 '+(i+1)+' / '+attempts.length);
  if(origin!==basis){relativeTo(origin);basis=origin;}
  const [reduced]=MeshoptSimplifier.simplify(t,v,3,3*count,span*tolerance,['ErrorAbsolute',...flags]);
  if(reduced.length>24000||!reduced.length)continue;
  const rows=[];
  for(let j=0;j<reduced.length;j+=3)rows.push([reduced[j],reduced[j+1],reduced[j+2]]);
  const shape=compactStl(source.points,rows);
  const review=inspectSculptSurface({vertices:shape.points.flatMap(p=>p.toArray()),triangles:shape.triangles.flat()});
  if(!review.ok||review.checked.shells.length!==1)continue;
  return shape;
 }
 throw Error('面を安全に減らせませんでした。元データの形状を簡略化してから読み込んでください。');
}
export async function prepareOrganicPart(part,kind,center=true,progress){
 if(!part)throw Error('加工する部品を選んでください。');
 const {shape,box,display}=part;
 const span=Math.max(...display.dims);
 if(!display.dims.every(n=>Number.isFinite(n)&&n>.001&&n<=10000))
  throw Error('寸法を確認してください。厚みのある部品を選んでください。');
 const origin=center?box.getCenter(new Vector3()):new Vector3();
 if(center)origin.z=box.min.z;
 const checked=analyzeStl(shape,{quick:shape.triangles.length>8000});
 if(!checked.solidFaces)throw Error(checked.message||'閉じた立体を選んでください。');
 if(checked.shells.length!==1)throw Error('複数の殻や内部の空洞があります。閉じた1個の外形を選んでください。');
 const faces=checked.shells[0].volume<0?checked.solidFaces.map(([a,b,c])=>[a,c,b]):checked.solidFaces;
 const full=compactStl(shape.points,faces);
 const out=await reduce(full,span,part.offset,progress);
 const mesh={kind,name:display.name,before:shape.triangles.length,
  vertices:out.points.flatMap(q=>q.clone().sub(origin).toArray()),triangles:out.triangles.flat()};
 if(checked.repair)mesh.repaired=true;
 if(display.approx)mesh.approx=true;
 let colors=shape.colors;
 if(colors&&checked.repair){
  const key=f=>[...f].sort((a,b)=>a-b).join(',');
  const ids=new Map(shape.triangles.map((f,i)=>[key(f),colors[i]]));
  colors=faces.map(f=>ids.get(key(f))||colors[0]);
 }
 if(colors)mesh.palette=[...new Set(colors)];
 if(out!==full){
  progress?.('元の形と色を編集用データに保存しています…');
  const vertices=full.points.flatMap(q=>q.clone().sub(origin).toArray()),triangles=full.triangles.flat();
  mesh.master=packOriginal(vertices,triangles,colors);mesh.fidelity=true;
  if(colors)mesh.colors=transferPigments({vertices,triangles,colors},mesh);
 }else if(colors)mesh.colors=colors;
 if(out.triangles.length!==faces.length)mesh.simplified=true;
 if(!inspectSculptSurface(mesh).ok)throw Error('面の向きまたは重なりに問題があります。修復してから読み込んでください。');
 return mesh;
}
