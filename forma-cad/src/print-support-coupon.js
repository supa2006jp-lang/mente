import * as R from 'replicad';
import {makePrintSupport} from './print-support.js';
import {hingeGuards} from './print-support-hinge-guards.js';
import {supportShapeBounds as bounds,supportBoxesTouch} from './print-support-solid-groups.js';
import {printSupportExportMesh} from './print-support-export-mesh.js';
import {inspectPrintSupportPackage} from './print-support-preflight.js';

// Use capped native intersections, never a visual clipping plane. Rebuild the
// original support so the exact same crop also applies to its slicer blockers.
export function supportCoupon(features,bodies,{settings:p,x,y,width,depth},onProgress){
 if(!p||p.type!=='printSupport'||p.style!=='walls'||![x,y,width,depth].every(n=>Number.isFinite(n)&&Math.abs(n)<100000)||
    Math.min(width,depth)<6||Math.max(width,depth)>160)throw Error('中心位置と幅・奥行き（6〜160 mm）を確認してください');
 const guards=p.protectHinge?hingeGuards(features,p.target,p.hingeMargin):[];
 const made=makePrintSupport(bodies,{...p,hingeZones:guards,preview:false,saveSupportExport:true},onProgress);
 const owned=[],hold=s=>(owned.push(s),s);
 try{
  if(!made.shape||!made.analysis.complete)throw Error('サポート全体を確認してから部分試験してください');
  onProgress?.({stage:'本体・土台・リブを同じ位置で切り出しています'});
  const low=[x-width/2,y-depth/2,p.bedZ-.001],high=[x+width/2,y+depth/2,bounds(made.shape)[1][2]+6];
  const clip=(s,tool)=>{
   if(!s||!supportBoxesTouch(bounds(s),bounds(tool)))return;
   const local=hold(s.intersect(tool));
   if(R.measureVolume(local)>.001)return local;
  };
  const support=clip(made.shape,hold(R.makeBox(low,high)));
  if(!support)throw Error('枠にリブがありません。中心をリブの上に移動してください');
  const cap=bounds(support)[1][2]+Math.max(5,p.topGap+3);
  high[2]=cap;
  const tool=hold(R.makeBox(low,high));
  const target=clip(bodies.get(p.target),tool);
  if(!target)throw Error('枠に本体が含まれません。リブの上端に近い場所を選んでください');
  const rows=[{id:p.target,shape:target}];
  for(const id of new Set(made.analysis.baseBodyIds)){
   if(id===p.target)continue;
   const shape=clip(bodies.get(id),tool);
   if(shape)rows.push({id,shape});
  }
  rows.push({id:p.id,shape:support});
  const limits=rows.map(r=>bounds(r.shape));
  const minZ=Math.min(...limits.map(b=>b[0][2])),height=Math.max(...limits.map(b=>b[1][2]))-minZ;
  if(height>180)throw Error('試験片の高さが180 mmを超えます。低い部分を選び直してください');
  // Preserve all gaps with one shared translation. No individual auto-drop.
  const delta=[-x,-y,-minZ];
  const mesh=s=>{
   const {vertices,triangles}=printSupportExportMesh(s);
   return {vertices:vertices.map((v,i)=>v+delta[i%3]),triangles};
  };
  const blockers=made.blockers.map(b=>clip(b,tool)).filter(Boolean).map(mesh);
  const pkg={complete:true,layerHeight:p.layerHeight,bodies:rows.map(({id,shape})=>({id,...mesh(shape)})),blockers};
  const status=inspectPrintSupportPackage(pkg,{targetId:p.target,supportId:p.id});
  if(!status.ok)throw Error('この範囲では試験片を作れません。'+status.issues[0].message);
  return {pkg,status,delta,height,width,depth};
 }finally{
  owned.reverse().forEach(s=>s.delete());made.shape?.delete();made.blockers?.forEach(s=>s.delete());
 }
}
