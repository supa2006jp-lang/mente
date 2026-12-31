import {editedSurfaceCrosses} from './stl-import-mesh.js';
import {Box3,Triangle,Vector3} from 'three';
import {inspectStlMesh} from './stl-mesh-health.js';
import {lookupTree,unpackOriginal,originalAvailable} from './organic-original.js';
import {paintResult} from './organic-pigments.js';
import {meshBase} from './organic-mesh-base.js';
import {organicProfile} from './organic-profile.js';
import {finishOrganic} from './organic-finish.js';
import {mirroredForm} from './organic-clay-forms.js';

import {imprint,issue} from './organic-imprint.js';
export {prepareDetailEngine} from './organic-imprint.js';
export const fullDetail=s=>s?.type==='organic'&&s.mode==='shape'&&s.meshSource?.fidelity!==false&&originalAvailable(s);
export const needsDetailEngine=s=>['organic','organicPreview'].includes(s?.type)&&!!s?.meshSource?.master&&s.surface?.some(f=>f.brush==='form'&&!f.hidden);

// Transfer a displacement, never the position of a coarse surface. E.g. a
// feather keeps its relief, and vertices outside the stroke stay bit-identical.
export function warpDetail(dense,before,after){
 const v=before.vertices,t=before.triangles,next=after.vertices;
 if(v.length!==next.length||t.length!==after.triangles.length)throw Error('変形の前後で面の対応が変わりました。');
 const tree=lookupTree(before),p=new Vector3(),w=new Vector3(),tri=new Triangle(),out=dense.vertices;
 let moved=0;
 // Only triangles incident to displaced vertices can move a detail point.
 // Expand around all such triangles to include the simplification error.
 const extent=new Box3().setFromArray(v),region=new Box3(),a1=new Vector3(),b1=new Vector3(),c1=new Vector3();
 const changed=i=>v[i]!==next[i]||v[i+1]!==next[i+1]||v[i+2]!==next[i+2];
 let reach=extent.getSize(p).length()*.025;
 for(let j=0;j<t.length;j+=3){
  const a=t[j]*3,b=t[j+1]*3,c=t[j+2]*3;
  if(!changed(a)&&!changed(b)&&!changed(c))continue;
  region.expandByPoint(a1.fromArray(v,a)).expandByPoint(b1.fromArray(v,b)).expandByPoint(c1.fromArray(v,c));
  reach=Math.max(reach,a1.distanceTo(b1),a1.distanceTo(c1),b1.distanceTo(c1));
 }
 region.expandByScalar(reach);
 const edited=dense.changed??=new Uint8Array(out.length/3);
 try{
  for(let i=0;i<out.length;i+=3){
   p.fromArray(out,i);
   if(!region.containsPoint(p))continue;
   const hit=tree.nearest(p);
   if(!hit)continue;
   const j=hit.faceIndex*3,a=t[j]*3,b=t[j+1]*3,c=t[j+2]*3;
   tri.a.fromArray(v,a);tri.b.fromArray(v,b);tri.c.fromArray(v,c);
   if(!tri.getBarycoord(hit.point,w))continue;
   let changed=false;
   for(let k=0;k<3;k++){
    const d=(next[a+k]-v[a+k])*w.x+(next[b+k]-v[b+k])*w.y+(next[c+k]-v[c+k])*w.z;
    out[i+k]+=d;
    changed||=Math.abs(d)>1e-10;
   }
   if(changed){moved++;edited[i/3]=1;}
  }
 }finally{tree.dispose();}
 return moved;
}
export function detailedFeature(s,progress){
 if(!fullDetail(s))throw Error('元の面が保存された単一の立体を選んでください。');
 progress?.({stage:'読み込み時の細部と色を復元しています'});
 const info=organicProfile(s);
 let dense=unpackOriginal(s.meshSource.master,s.meshSource.keepColors!==false),moved=0;
 info.retain={
  warp(before,after){moved+=warpDetail(dense,before,after);},
  forms(run,guards){
   for(const f of run){
    dense=imprint(dense,f,guards);
    if(f.mirror)dense=imprint(dense,mirroredForm(s,f),guards);
   }
  }
 };
 const preview=finishOrganic(meshBase(s.meshSource),s,info.guards,progress,info);
 progress?.({stage:'精細な印刷用メッシュの接続を確認しています'});
 const output={id:s.id,vertices:Array.from(dense.vertices),triangles:Array.from(dense.triangles),
  cadCoordinatePrecision:true,printRepairSurface:true,organicOriginal:true};
 const check=inspectStlMesh(output,{includeComponents:true});
 if(!check.complete||!check.ok||check.removedDegenerate||check.components?.length>1)issue();
 if(dense.changed&&editedSurfaceCrosses(dense))
  throw Error('加工した部分に面の重なりが生じました。変形を小さくするか、位置を調整してください。');
 const paint=paintResult(output,dense.colors,true);
 return {outputs:[output],remove:[],...paint,analysis:{organic:{faces:output.triangles.length/3,
  previewFaces:preview.triangles.length/3,moved,restored:true,finish:preview.finish,pitch:0}}};
}
