import {BufferGeometry,BufferAttribute,Vector3,Ray,DoubleSide} from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {inspectSculptSurface} from './sculpt-safety.js';
import {smoothUnion,fieldBounds,sample,contour,resolveSaddles} from './organic-lattice.js';

export function distanceSource(mesh){
 const geo=new BufferGeometry();
 geo.setAttribute('position',new BufferAttribute(Float64Array.from(mesh.vertices),3));
 geo.setIndex(new BufferAttribute(Uint32Array.from(mesh.triangles),1));
 geo.computeBoundingBox();
 const bounds=[geo.boundingBox.min.toArray(),geo.boundingBox.max.toArray()];
 const tree=new MeshBVH(geo),p=new Vector3(),cast=new Ray(new Vector3(),new Vector3(1,0,0)),hit={};
 return {tree,bounds,dispose:()=>geo.dispose(),scan(x,y,z,step,count,values,offset,k,band){
  const [lo,hi]=bounds;
  if(y<lo[1]-band||y>hi[1]+band||z<lo[2]-band||z>hi[2]+band)return;
  cast.origin.set(x,y+step*.00000027,z-step*.00000083);
  const hits=tree.raycast(cast,DoubleSide).map(h=>h.distance).sort((a,b)=>a-b);
  let inside=false,at=0;
  for(let i=0;i<count;i++){
   const X=x+i*step;
   if(X<lo[0]-band||X>hi[0]+band)continue;
   while(at<hits.length&&hits[at]<=i*step){
    if(!at||hits[at]-hits[at-1]>step*1e-8)inside=!inside;
    at++;
   }
   const d=tree.closestPointToPoint(p.set(X,y,z),hit,0,band)?.distance??band;
   values[offset+i]=smoothUnion(values[offset+i],inside?-d:d,k);
  }
 }};
}

// Sample the whole stack in one grid. Reuse this verification path for
// both the initial profile and a run of additions after a brush stroke.
export function sampleOrganic(info,sources,spec,progress){
 const {bounds,span:longest}=fieldBounds(info,sources);
 const decorated=spec.quad||spec.fur||spec.tailStand||spec.outfit?.shirt||spec.outfit?.pack||spec.outfit?.collar||spec.grasp||spec.outfit?.prop||spec.outfit?.bow||spec.outfit?.hat;
 const budget=info.forms?.length?{draft:2600,normal:info.rounded?6800:5400,fine:7900}[info.quality]:spec.fur||spec.outfit?.fabric?{draft:3300,normal:7700,fine:9100}[info.quality]:spec.own?{draft:3300,normal:7200,fine:9100}[info.quality]:{draft:decorated?2200:1500,normal:decorated?5800:3500,fine:7400}[info.quality];
 let pitch=longest/27,mesh;
 for(let i=0;i<4;i++){
  progress?.({stage:'輪郭と接続を計算しています',current:i+1,total:4});
  mesh=contour(sample(info,bounds,sources,pitch));
  const count=mesh.triangles.length/3;
  if(!count)throw Error('輪郭が見つかりません。太さまたは配置を確認してください。');
  if(i===3||count>budget*.78&&count<budget*1.16)break;
  pitch*=Math.max(.36,Math.min(3.4,Math.sqrt(count/budget)));
 }
 if(mesh.triangles.length>30000)throw Error('面数が多すぎます。細かさを下げてください。');
 // A saddle on a grid face can produce a non-manifold dual edge. Try
 // different lattice origins deterministically; never store an open surface.
 // A flat floor pins the Z layers even when X and Y change phase. If the
 // same saddle survives every phase, try a nearby pitch before giving up.
 const steps=[1,1,1,1,1,.98,.98,1.018,.968,1.031,.987,1.009];
 for(let pass=0;pass<steps.length;pass++){
  const step=pitch*(spec.outfit&&pass>6&&info.quality!=='fine'?steps[pass]*.91:steps[pass]);
  if(pass){
   const phase=pass<5?pass:(pass-5)%4;
   if(pass===5)progress?.({stage:'面のつながりを確認し、格子間隔を微調整しています'});
   const grid=sample(info,bounds,sources,step,phase);
   if(pass>=(spec.grasp||spec.outfit||spec.quad||spec.fur||spec.stylization?2:8))resolveSaddles(grid,pass%2===0);
   mesh=contour(grid);
  }
  if(!mesh.triangles.length||mesh.triangles.length>30000)continue;
  const checked=inspectSculptSurface(mesh);
  if(!checked.ok)continue;
  if(checked.checked.shells.length!==1&&(spec.grasp||spec.outfit||spec.quad||spec.fur)&&pass<steps.length-1)continue;
  if(checked.checked.shells.length!==1)throw Error('離れた部分か閉じた空洞があります。部品を重ねて、なじませ幅を調整してください。');
  return {...mesh,pitch:step};
 }
 throw Error('面の接続を維持できません。細かさを変えるか、細い部分を太くしてください。');
}
