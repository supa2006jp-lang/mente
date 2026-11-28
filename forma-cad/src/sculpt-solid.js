import {replaySculptStrokes,SCULPT_MAX_STROKES} from './sculpt-replay.js';
import {readSculptLayers,sculptLayerWeight} from './sculpt-studio.js';
import * as R from 'replicad';
import {prepareSculptMesh,applySculptStroke} from './sculpt-mesh.js';
import {inspectSculptSurface} from './sculpt-safety.js';
import {isSculptMask} from './sculpt-mask.js';
export function sculptPreview(base,spec,onProgress){
 if(!base)throw Error('スカルプトする部品を1個選択してください。');
 const solids=base.solids;try{if(solids.length!==1)throw Error('複数のソリッドをまとめた部品には使えません。1個のソリッドを選択してください。');}finally{solids.forEach(s=>s.delete());}
 if(!Array.isArray(spec.strokes)||spec.strokes.length>SCULPT_MAX_STROKES)throw Error('1回の編集は10,000計算点までです。');
 let mesh=prepareSculptMesh(base.mesh({tolerance:.25,angularTolerance:.45}),spec.detail??'medium');const reference=mesh,layers=readSculptLayers(spec.layers);
 mesh=replaySculptStrokes(reference,spec.strokes,layers,p=>onProgress?.({stage:'スカルプトを計算しています '+p.done+' / '+p.total})).mesh;
 return {vertices:mesh.vertices,triangles:mesh.triangles,maxTriangles:mesh.maxTriangles,...(mesh.regions?{regions:mesh.regions}:{}),...(mesh.mask?{mask:mesh.mask}:{})};
}
export function makeSculptSolid(base,spec,onProgress){
 if(!spec.strokes?.some(s=>!isSculptMask(s.brush)))throw Error('保護だけでは形は変わりません。面を変形してから確定してください。');
 const mesh=sculptPreview(base,spec,onProgress);
 onProgress?.({stage:'面の自己交差を確認しています'});
 if(!inspectSculptSurface(mesh).ok)throw Error('面の交差・不正な接続があるため確定できません。強さを下げるか操作を戻してください。');
 const faces=[];let shape;
 try{
  onProgress?.({stage:'編集可能なCADソリッドへ変換しています'});
  for(let i=0;i<mesh.triangles.length;i+=3)faces.push(R.makePolygon(mesh.triangles.slice(i,i+3).map(id=>mesh.vertices.slice(id*3,id*3+3))));
  shape=R.makeSolid(faces);const checker=new (R.getOC().BRepCheck_Analyzer)(shape.wrapped,true,false);try{if(!checker.IsValid()||R.measureVolume(shape)<=0)throw Error('有効なソリッドにできませんでした。');}finally{checker.delete();}
  const result=shape;shape=null;return result;
 }finally{faces.forEach(f=>f.delete());shape?.delete();}
}
