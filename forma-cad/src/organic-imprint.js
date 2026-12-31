import {Box3,Triangle,Vector3} from 'three';
import {STL_INSPECTION_MAX_TRIANGLES} from './stl-mesh-health.js';
import {validInk,lookupTree} from './organic-original.js';
import {mirroredForm,formField} from './organic-clay-forms.js';
import {guardWeight} from './organic-brush.js';
import {inspectSculptSurface} from './sculpt-safety.js';
let engine;
export async function prepareDetailEngine(){
 const {repairEngine}=await import('./stl-auto-repair.js');
 engine=await repairEngine();
}
export function issue(){
 throw Error('細部を保ったまま粘土を接合できません。少し深く埋め込むか「軽量なCADソリッド」に切り替えてください。');
}
export function imprint(base,f,guards,coarse=false){
 if(!engine)throw Error('精細な接合の準備が終わっていません。もう一度作成してください。');
 const {Mesh,Manifold}=engine;
 const size=new Box3().setFromArray(base.vertices),diag=size.getSize(new Vector3()).length();
 const plane=new Vector3().fromArray(f.path[0]);
 if(f.through){
  const n=new Vector3().fromArray(f.path[0],3);
  plane.addScaledVector(n,n.dot(size.getCenter(new Vector3()).sub(plane)));
 }
 const field=formField(f),k=field.blend;
 const [lo,hi]=field.bounds.map(a=>new Vector3(...a));
 if(f.through){
  const n=new Vector3().fromArray(f.path[0],3).normalize();
  const excess=f.radius*1.5+diag*.55;
  for(let i=0;i<3;i++){
   const d=Math.abs(n.getComponent(i))*excess+f.radius*1.5;
   lo.setComponent(i,plane.getComponent(i)-d);
   hi.setComponent(i,plane.getComponent(i)+d);
  }
 }
 const extent=hi.clone().sub(lo),max=Math.max(extent.x,extent.y,extent.z);
 const step=Math.max(coarse?Math.max(f.radius/4,diag/115):.035,Math.min(.55,f.radius/13),max/155,Math.cbrt(extent.x*extent.y*extent.z/650000));
 lo.addScalar(-k-2.2*step);hi.addScalar(k+2.2*step);
 const source=Manifold.reserveIDs(1),owned=[],keep=x=>{owned.push(x);return x;};
 const colored=base.colors||validInk(f.ink)&&!f.subtract;
 const lookup=k>0||base.colors&&(f.subtract||!validInk(f.ink))?lookupTree(base):null;
 try{
  const a=keep(new Manifold(new Mesh({numProp:3,vertProperties:Float32Array.from(base.vertices),
   triVerts:Uint32Array.from(base.triangles),faceID:Uint32Array.from({length:base.triangles.length/3},(_,i)=>i),
   runIndex:new Uint32Array([0,base.triangles.length]),runOriginalID:new Uint32Array([source])})));
  if(a.status()!=='NoError')issue();
  // Compact, tangent fillet confined to the junction with the new tool
  // on the exposed side of the skin. The original mesh is never voxelised.
  const p=new Vector3(),tri=new Triangle(),n=new Vector3();
  const tool=keep(Manifold.levelSet(([x,y,z])=>{
   let d=field.distance(x,y,z);
   if(k>0&&d>=-step*2&&d<k+step*2){
    const hit=lookup.nearest(p.set(x,y,z));
    if(hit&&hit.distance<k){
     const j=3*hit.faceIndex,t=base.triangles,v=base.vertices;
     tri.a.fromArray(v,3*t[j]);tri.b.fromArray(v,3*t[j+1]);tri.c.fromArray(v,3*t[j+2]);
     const side=tri.getNormal(n).dot(p.sub(hit.point))*(f.subtract?-1:1);
     const gap=Math.max(-k,Math.min(k,side));
     d-=.25*k*(1-gap/k)**2;
    }
   }
   if(guards.length)d=Math.max(d,(guardWeight(guards,x,y,z)-.5)*step*2);
   return -d;
  },{min:lo.toArray(),max:hi.toArray()},step));
  if(tool.status()!=='NoError'||tool.isEmpty())issue();
  const result=keep(f.subtract?a.subtract(tool):a.add(tool));
  if(result.status()!=='NoError'||result.numTri()>STL_INSPECTION_MAX_TRIANGLES||result.isEmpty())issue();
  if(!f.subtract&&result.volume()>=a.volume()+tool.volume()-.000001)issue();
  const m=result.getMesh(),vertices=Float64Array.from(m.vertProperties),triangles=m.triVerts.slice();
  const changed=new Uint8Array(vertices.length/3).fill(1);
  // Only intersections need new coordinates. Match surviving source corners
  // by face id and the exact Float32 triplet fed to the Boolean engine.
  for(let r=0;r<m.runOriginalID.length;r++)if(m.runOriginalID[r]===source){
   const v=base.vertices,t=base.triangles;
   for(let j=m.runIndex[r];j<m.runIndex[r+1];j++){
    const a=triangles[j]*3,i=3*m.faceID[Math.floor(j/3)];
    for(let l=0;l<3;l++){
     const b=t[i+l]*3;
     if(vertices[a]===Math.fround(v[b])&&vertices[a+1]===Math.fround(v[b+1])&&vertices[a+2]===Math.fround(v[b+2])){
      changed[a/3]=base.changed?.[b/3]||0;
      vertices[a]=v[b];vertices[a+1]=v[b+1];vertices[a+2]=v[b+2];break;
     }
    }
   }
  }
  let colors;
  if(colored){
   colors=new Array(triangles.length/3);
   const q=new Vector3();
   for(let r=0;r<m.runOriginalID.length;r++){
    const old=m.runOriginalID[r]===source;
    for(let j=m.runIndex[r];j<m.runIndex[r+1];j+=3){
     let c=old?base.colors?.[m.faceID[j/3]]:!f.subtract&&validInk(f.ink)?f.ink:undefined;
     if(!old&&!c&&base.colors){
      p.fromArray(vertices,3*triangles[j]).add(q.fromArray(vertices,3*triangles[j+1])).add(q.fromArray(vertices,3*triangles[j+2])).multiplyScalar(1/3);
      c=base.colors[lookup.nearest(p).faceIndex];
     }
     colors[j/3]=c||'#398987';
    }
   }
  }
  return {vertices,triangles,colors,changed};
 }finally{lookup?.dispose();for(const solid of owned.reverse())solid.delete();}
}


export function proxyImprints(base,run,guards,s){
 if(!engine||!s.meshSource?.master)return;
 let result=base;
 for(const f of run){
  result=imprint(result,f,guards,true);
  if(f.mirror)result=imprint(result,mirroredForm(s,f),guards,true);
 }
 const mesh={vertices:Array.from(result.vertices),triangles:Array.from(result.triangles),pitch:0};
 if(mesh.triangles.length>30000)return;
 const check=inspectSculptSurface(mesh);
 if(!check.ok||check.checked.shells.length!==1)issue();
 return mesh;
}
