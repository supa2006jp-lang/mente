// Deterministic surface brushes shared by the interactive preview and CAD worker.
import {inspectSculptSurface} from './sculpt-safety.js';
import {prepareSculptSymmetry,pairSculptVertices,rememberSculptSymmetry,forceSculptSymmetry} from './sculpt-symmetry.js';
import {isSculptMask,readSculptMask,transferSculptMask} from './sculpt-mask.js';
import {refineSculptRegion} from './sculpt-refine.js';
import {visibleSculptPoint,reflectedView,sculptSurfaceDistances,sculptRegionContains,originalSculptPoints} from './sculpt-surface.js';
import {carrySculptRegions,sculptRegionOperation,transformSculptSelection} from './sculpt-studio.js';
import {remeshSculpt} from './sculpt-remesh.js';
export const SCULPT_MAX_TRIANGLES=32000;
const fail=message=>{throw Error(message);};
const vec=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=1e6);
export function readSculptStroke(s){
 if(!s||!['crease','ridge','clay','remesh','transform_selection','region_save','region_select','region_delete','inflate','deflate','smooth','smooth_preserve','restore','grab','flatten','pinch','spread','mask','unmask','mask_clear','mask_invert','mask_region','unmask_region','mask_smooth','mask_grow','mask_shrink','symmetrize_positive','symmetrize_negative'].includes(s.brush)||!vec(s.center)||!Number.isFinite(s.radius)||s.radius<.1||s.radius>1000||!Number.isFinite(s.strength)||s.strength<=0||s.strength>1)fail('ブラシの位置・半径・強さを確認してください。');
 const delta=s.delta??[0,0,0],symmetry=s.symmetry??'none',offset=s.offset??0;
 if(!vec(delta)||Math.hypot(...delta)>s.radius*.5||!['none','X','Y','Z'].includes(symmetry)||!Number.isFinite(offset)||Math.abs(offset)>10000)fail('移動量はブラシ半径の半分以下にしてください。対称面も確認してください。');
 const falloff=s.falloff??'soft';if(!['soft','sharp','constant'].includes(falloff))fail('ブラシの輪郭が不正です。');
 if(s.refine!==undefined&&typeof s.refine!=='boolean'||s.amount!==undefined&&(!Number.isFinite(s.amount)||s.amount<0||s.amount>2))fail('細分化・操作の強さの設定が不正です。');
 const extras={};if(s.scopeRegion!==undefined){if(typeof s.scopeRegion!=='string'||!s.scopeRegion||s.scopeRegion.length>80)fail('編集範囲IDが不正です。');extras.scopeRegion=s.scopeRegion;}
 if(s.layer!==undefined){if(typeof s.layer!=='string'||!s.layer||s.layer.length>80)fail('レイヤーIDが不正です。');extras.layer=s.layer;}
 if(s.brush.startsWith('region_')){if(typeof s.regionId!=='string'||!s.regionId||s.regionId.length>80)fail('範囲IDが不正です。');extras.regionId=s.regionId;if(s.brush==='region_save'){if(typeof s.regionName!=='string'||!s.regionName.trim()||s.regionName.length>80)fail('範囲の名前を入力してください。');extras.regionName=s.regionName.trim();}}
 if(s.brush==='remesh'){if(!Number.isFinite(s.edgeLength)||s.edgeLength<.1||s.edgeLength>1000||!Number.isInteger(s.iterations)||s.iterations<1||s.iterations>5)fail('面の目標サイズは0.1〜1000 mm、回数は1〜5です。');extras.edgeLength=s.edgeLength;}
 if(s.brush==='transform_selection'){const t=s.transform;if(!t||!vec(t.pivot)||!vec(t.translation)||t.translation.some(n=>Math.abs(n)>1000)||!vec(t.rotation)||t.rotation.some(n=>Math.abs(n)>180)||!vec(t.scale)||t.scale.some(n=>n<.1||n>10))fail('範囲変形の移動・回転・倍率を確認してください。');extras.transform={pivot:[...t.pivot],translation:[...t.translation],rotation:[...t.rotation],scale:[...t.scale]};}
if(s.surface!==undefined){if(!['all','connected','visible','connected_visible'].includes(s.surface))fail('ブラシの届く範囲が不正です。');extras.surface=s.surface;}
 if(s.view!==undefined){if(!s.view||!['perspective','orthographic'].includes(s.view.projection)||!vec(s.view.position)||!vec(s.view.direction)||Math.hypot(...s.view.direction)<.9||Math.hypot(...s.view.direction)>1.1)fail('ブラシの視点が不正です。');extras.view=structuredClone(s.view);}
 if(s.surface?.includes('visible')&&!s.view)fail('見えている面の保護には視点が必要です。');
 if(s.iterations!==undefined){if(!Number.isInteger(s.iterations)||s.iterations<1||s.iterations>20)fail('保護の調整回数は1〜20です。');extras.iterations=s.iterations;}
 if(['mask_region','unmask_region'].includes(s.brush)){const r=s.region;if(!r||!Array.isArray(r.matrix)||r.matrix.length!==16||r.matrix.some(n=>!Number.isFinite(n)||Math.abs(n)>1e9)||!Array.isArray(r.points)||r.points.length<3||r.points.length>256||r.points.some(p=>!Array.isArray(p)||p.length!==2||p.some(n=>!Number.isFinite(n)||Math.abs(n)>4))||typeof r.frontOnly!=='boolean'||r.frontOnly&&!s.view)fail('囲んだ保護範囲が不正です。');extras.region=structuredClone(r);}
 return {brush:s.brush,center:[...s.center],radius:s.radius,strength:s.strength,delta:[...delta],symmetry,offset,...(s.falloff!==undefined?{falloff}:{}),...(s.refine!==undefined?{refine:s.refine}:{}),...(s.amount!==undefined?{amount:s.amount}:{}),...extras};
}
export function indexedSculptMesh(source){
 const v=source?.vertices,t=source?.triangles;
 if(!Array.isArray(v)||!Array.isArray(t)||!v.length||v.length%3||!t.length||t.length%3||t.length/3>SCULPT_MAX_TRIANGLES)fail('スカルプトは32,000面以下の部品に対応します。小さい部品を選ぶか、先に形状を簡略化してください。');
 const vertices=[],triangles=[],ids=new Map(),map=[];
 for(let i=0;i<v.length;i+=3){const p=v.slice(i,i+3).map(Math.fround);if(!vec(p))fail('メッシュの座標が不正です。');const key=p.join(',');let id=ids.get(key);if(id===undefined){id=vertices.length/3;ids.set(key,id);vertices.push(...p);}map.push(id);}
 for(const id of t){if(!Number.isInteger(id)||id<0||id>=map.length)fail('メッシュの面情報が不正です。');triangles.push(map[id]);}
 return {vertices,triangles};
}
export function subdivideSculptMesh(mesh,maxTriangles=mesh.maxTriangles??8000){
 if(mesh.triangles.length/3*4>maxTriangles)fail('この編集の面数上限に達しました。');
 const vertices=[...mesh.vertices],triangles=[],edges=new Map();
 const mid=(a,b)=>{const key=Math.min(a,b)+','+Math.max(a,b);if(edges.has(key))return edges.get(key);const id=vertices.length/3;for(let k=0;k<3;k++)vertices.push((vertices[a*3+k]+vertices[b*3+k])/2);edges.set(key,id);return id;};
 for(let i=0;i<mesh.triangles.length;i+=3){const [a,b,c]=mesh.triangles.slice(i,i+3),ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);triangles.push(a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca);}
 return {vertices,triangles};
}
export function prepareSculptMesh(source,detail='medium'){
 const target={coarse:512,medium:2048,fine:6000,ultra:24000}[detail],maxTriangles=detail==='ultra'?SCULPT_MAX_TRIANGLES:8000;if(!target)fail('スカルプトの細かさが不正です。');
 let mesh=indexedSculptMesh(source);if(mesh.triangles.length/3>maxTriangles)fail('面が多い部品です。高精細モードを選んでください。');while(mesh.triangles.length/3<target&&mesh.triangles.length/3*4<=maxTriangles)mesh=subdivideSculptMesh(mesh,maxTriangles);return {...mesh,maxTriangles};
}
function vertexData({vertices:v,triangles:t}){
 const normals=new Float64Array(v.length),neighbors=Array.from({length:v.length/3},()=>new Set());
 for(let i=0;i<t.length;i+=3){const [a,b,c]=t.slice(i,i+3),u=[0,1,2].map(k=>v[b*3+k]-v[a*3+k]),w=[0,1,2].map(k=>v[c*3+k]-v[a*3+k]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];for(const id of[a,b,c])for(let k=0;k<3;k++)normals[id*3+k]+=n[k];for(const [x,y]of[[a,b],[b,c],[c,a]]){neighbors[x].add(y);neighbors[y].add(x);}}
 for(let i=0;i<normals.length;i+=3){const len=Math.hypot(normals[i],normals[i+1],normals[i+2])||1;for(let k=0;k<3;k++)normals[i+k]/=len;}
 return {normals,neighbors};
}
export function applySculptStroke(mesh,input,options={}){let source=mesh;if(input.scopeRegion&&!isSculptMask(input.brush)){const region=mesh.regions?.find(r=>r.id===input.scopeRegion);if(!region)fail('編集範囲が見つかりません。');source={...mesh,mask:readSculptMask(mesh).map((m,i)=>Math.max(m,1-region.weights[i]))};}const result=applyStroke(source,input,options);return {...(input.brush.startsWith('region_')?result:carrySculptRegions(mesh,result)),maxTriangles:mesh.maxTriangles??8000};}
function applyStroke(mesh,input,{reference,layerWeight=1,allowNoop=false}={}){
 const s=readSculptStroke(input),axis='XYZ'.indexOf(s.symmetry),maxTriangles=mesh.maxTriangles??8000;if(s.amount===0||layerWeight===0)return {...mesh,maxDisplacement:0,safetyScale:1,affected:0};s.strength*=(s.amount??1)*layerWeight;
 if(s.brush.startsWith('region_'))return sculptRegionOperation(mesh,s);
 if(s.brush.startsWith('symmetrize_'))return forceSculptSymmetry({...mesh,mask:readSculptMask(mesh)},axis,s.offset,s.brush.endsWith('negative')?'negative':'positive',maxTriangles);
 let symmetric=axis>=0?prepareSculptSymmetry(mesh,axis,s.offset,maxTriangles):null;
 let mask=symmetric?.matched?transferSculptMask(mesh,symmetric.mesh,symmetric.pairs):readSculptMask(mesh);if(symmetric?.matched)mesh={...symmetric.mesh,mask};
 if(s.brush==='remesh')return remeshSculpt(mesh,s,symmetric,maxTriangles);
 if(s.brush==='transform_selection')return transformSculptSelection({...mesh,mask},s,symmetric);
 if(['mask_clear','mask_invert'].includes(s.brush)){mask=mask.map(v=>s.brush==='mask_clear'?0:1-v);return {...mesh,mask,maxDisplacement:0,affected:mask.length,safetyScale:1,...(symmetric?{symmetryMatched:symmetric.matched}:{})};}
 if(['mask_smooth','mask_grow','mask_shrink','mask_region','unmask_region'].includes(s.brush)){
  if(s.region){let affected=0;for(let i=0;i<mask.length;i++){const p=mesh.vertices.slice(i*3,i*3+3),points=[p];if(axis>=0){const q=[...p];q[axis]=2*s.offset-q[axis];points.push(q);}if(points.some(q=>sculptRegionContains(q,s.region)&&(!s.region.frontOnly||visibleSculptPoint(mesh,q,s.view)))){mask[i]=s.brush==='mask_region'?1:0;affected++;}}if(!affected)fail('保護したい面を囲んでください。');}
  else{const {neighbors}=vertexData(mesh);for(let n=0;n<(s.iterations??1);n++)mask=mask.map((value,i)=>{const adjacent=[...neighbors[i]].map(j=>mask[j]);return s.brush==='mask_grow'?Math.max(value,...adjacent):s.brush==='mask_shrink'?Math.min(value,...adjacent):(value+adjacent.reduce((a,b)=>a+b,0))/(1+adjacent.length);});}
  if(symmetric?.matched)for(let i=0;i<mask.length;i++){const j=symmetric.pairs[i],value=Math.max(mask[i],mask[j]);mask[i]=mask[j]=value;}return {...mesh,mask,maxDisplacement:0,safetyScale:1,affected:mask.length,...(symmetric?{symmetryMatched:symmetric.matched}:{})};
 }
 let refinement={added:0,limited:false};if(s.refine){refinement=refineSculptRegion({...mesh,mask},s,{pairs:symmetric?.matched?symmetric.pairs:null,maxTriangles:maxTriangles});mesh=refinement.mesh;mask=readSculptMask(mesh);if(symmetric?.matched)symmetric={...symmetric,mesh,pairs:refinement.pairs};}
 const v=mesh.vertices,next=[...v],{normals,neighbors}=vertexData(mesh),side=Math.sign(s.center[axis]-s.offset)||1,stamps=[{center:s.center,delta:s.delta,side}];
 if(s.symmetry!=='none'){const axis='XYZ'.indexOf(s.symmetry),center=[...s.center],delta=[...s.delta];center[axis]=2*s.offset-center[axis];delta[axis]*=-1;stamps.push({center,delta,side:-side});}
 for(const stamp of stamps){let best=Infinity,id=0;for(let i=0;i<v.length;i+=3){const d=Math.hypot(...[0,1,2].map(k=>v[i+k]-stamp.center[k]));if(d<best){best=d;id=i;}}stamp.normal=Array.from(normals.slice(id,id+3));}
 if(symmetric?.matched){stamps[1].normal=[...stamps[0].normal];stamps[1].normal[axis]*=-1;}
 for(const [j,stamp]of stamps.entries()){if(s.surface?.includes('connected'))stamp.distances=sculptSurfaceDistances(mesh,neighbors,stamp.center,s.radius);stamp.view=j?reflectedView(s.view,axis,s.offset):s.view;stamp.visibility=new Map();}
 const influence=(i,stamp)=>{const distance=stamp.distances?stamp.distances[i/3]:Math.hypot(...[0,1,2].map(k=>v[i+k]-stamp.center[k])),facing=[0,1,2].reduce((sum,k)=>sum+normals[i+k]*stamp.normal[k],0);if(distance>=s.radius||facing<.05)return 0;if(s.surface?.includes('visible')){if(!stamp.visibility.has(i))stamp.visibility.set(i,visibleSculptPoint(mesh,v.slice(i,i+3),stamp.view));if(!stamp.visibility.get(i))return 0;}const u=1-distance/s.radius;return s.falloff==='constant'?1:s.falloff==='sharp'?u*u*u:u*u*(3-2*u);};
 const original=s.brush==='restore'?originalSculptPoints(mesh,reference):null;
 let relaxed;if(s.brush==='smooth_preserve'){relaxed=[...v];for(let i=0;i<v.length;i+=3){const w=Math.max(...stamps.map(stamp=>influence(i,stamp)))*(1-mask[i/3]),list=[...neighbors[i/3]];for(let k=0;k<3;k++)relaxed[i+k]+=(list.reduce((sum,id)=>sum+v[id*3+k],0)/Math.max(1,list.length)-v[i+k])*.4*s.strength*w;}}
 if(s.brush==='flatten')for(const stamp of stamps){let weight=0,height=0;for(let i=0;i<v.length;i+=3){const w=influence(i,stamp);weight+=w;height+=w*[0,1,2].reduce((n,k)=>n+(v[i+k]-stamp.center[k])*stamp.normal[k],0);}stamp.height=weight?height/weight:0;}
 let affected=0,unprotected=0,maxDisplacement=0;
 for(let i=0;i<v.length;i+=3){let weight=0,chosen;
  for(const stamp of stamps){const w=influence(i,stamp);if(!w)continue;if(w>weight||(symmetric?.matched&&Math.abs(w-weight)<1e-12&&stamp.side===Math.sign(v[i+axis]-s.offset))){weight=w;chosen=stamp;}}
  if(!chosen)continue;affected++;
  if(isSculptMask(s.brush)){mask[i/3]=Math.min(1,Math.max(0,mask[i/3]+weight*s.strength*(s.brush==='unmask'?-1:1)));continue;}
  weight*=1-mask[i/3];if(weight>0)unprotected++;
  for(let k=0;k<3;k++){
   let movement;
   if(s.brush==='smooth'){const list=[...neighbors[i/3]],mean=list.reduce((sum,id)=>sum+v[id*3+k],0)/Math.max(1,list.length);movement=(mean-v[i+k])*.4*s.strength;}
   else if(s.brush==='smooth_preserve'){const list=[...neighbors[i/3]],mean=coords=>list.reduce((sum,id)=>sum+coords[id*3+k],0)/Math.max(1,list.length);movement=(mean(v)-v[i+k])*.4*s.strength-(mean(relaxed)-relaxed[i+k])*.42*s.strength;}
   else if(s.brush==='restore')movement=(original[i+k]-v[i+k])*Math.min(1,s.strength);
   else if(s.brush==='crease'||s.brush==='ridge'){const h=[0,1,2].reduce((n,j)=>n+(chosen.center[j]-v[i+j])*chosen.normal[j],0);movement=((chosen.center[k]-v[i+k]-h*chosen.normal[k])*.22+normals[i+k]*s.radius*.1*(s.brush==='crease'?-1:1))*s.strength;}
   else if(s.brush==='clay'){const h=[0,1,2].reduce((n,j)=>n+(v[i+j]-chosen.center[j])*chosen.normal[j],0);movement=chosen.normal[k]*Math.max(0,s.radius*.12-h)*s.strength;}
   else if(s.brush==='grab')movement=chosen.delta[k]*s.strength;
   else if(s.brush==='flatten'){const height=[0,1,2].reduce((sum,j)=>sum+(v[i+j]-chosen.center[j])*chosen.normal[j],0);movement=chosen.normal[k]*(chosen.height-height)*s.strength*.65;}
   else if(s.brush==='pinch'||s.brush==='spread'){const height=[0,1,2].reduce((sum,j)=>sum+(chosen.center[j]-v[i+j])*chosen.normal[j],0);movement=(chosen.center[k]-v[i+k]-height*chosen.normal[k])*s.strength*.3*(s.brush==='spread'?-1:1);}
   else movement=normals[i+k]*s.radius*.12*s.strength*(s.brush==='deflate'?-1:1);
   next[i+k]+=movement*weight;
  }
  // Limit each dab relative to the local mesh spacing, especially near thin edges.
  const spacing=Math.min(...[...neighbors[i/3]].map(id=>Math.hypot(...[0,1,2].map(k=>v[id*3+k]-v[i+k]))));
  const distance=Math.hypot(...[0,1,2].map(k=>next[i+k]-v[i+k])),limit=spacing*.22;
  if(distance>limit)for(let k=0;k<3;k++)next[i+k]=v[i+k]+(next[i+k]-v[i+k])*limit/distance;
  maxDisplacement=Math.max(maxDisplacement,Math.hypot(...[0,1,2].map(k=>next[i+k]-v[i+k])));
 }
 if(isSculptMask(s.brush)){if(!affected)fail('保護したい面の上をなぞってください。');if(symmetric?.matched)for(let i=0;i<mask.length;i++){const j=symmetric.pairs[i],m=Math.max(mask[i],mask[j]);mask[i]=mask[j]=m;}return {...mesh,mask,maxDisplacement:0,affected,safetyScale:1,refinedFaces:refinement.added,refinementLimited:refinement.limited,...(symmetric?{symmetryMatched:symmetric.matched}:{})};}
 if(symmetric?.matched){pairSculptVertices(next,symmetric.pairs,axis,s.offset,{average:true});maxDisplacement=0;for(let i=0;i<v.length;i+=3)maxDisplacement=Math.max(maxDisplacement,Math.hypot(...[0,1,2].map(k=>next[i+k]-v[i+k])));}
 if(!affected)fail('ブラシが形状に届いていません。面の上をなぞるか半径を大きくしてください。');
 if(maxDisplacement<1e-9&&allowNoop)return {...mesh,mask,safetyScale:1,maxDisplacement:0};
 if(maxDisplacement<1e-9)fail(!unprotected?'保護された範囲は変形しません。保護を消すか、別の位置をなぞってください。':s.brush==='smooth'?'この範囲はすでに滑らかです。':s.brush==='flatten'?'この範囲はすでに平らです。':'この範囲では変形が小さすぎます。半径か強さを大きくしてください。');
 const normal=(coords,a,b,c)=>{const ux=coords[b]-coords[a],uy=coords[b+1]-coords[a+1],uz=coords[b+2]-coords[a+2],vx=coords[c]-coords[a],vy=coords[c+1]-coords[a+1],vz=coords[c+2]-coords[a+2];return [uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];};
 const validLocal=candidate=>{for(let i=0;i<mesh.triangles.length;i+=3){const ids=mesh.triangles.slice(i,i+3).map(id=>id*3),a=normal(v,...ids),b=normal(candidate,...ids),aa=Math.hypot(...a),bb=Math.hypot(...b);if(bb<Math.max(1e-10,aa*.2)||a.reduce((sum,n,k)=>sum+n*b[k],0)<=aa*bb*.1)return false;}return true;};
 // Back off before accepting an intersecting/folded surface. Do not leave a bad
 // candidate on screen which can only be rejected later by the CAD worker.
 for(let scale=1;scale>=1/64;scale/=2){const candidate={vertices:next.map((n,i)=>Math.fround(v[i]+(n-v[i])*scale)),triangles:mesh.triangles};if(symmetric?.matched)pairSculptVertices(candidate.vertices,symmetric.pairs,axis,s.offset);if(!validLocal(candidate.vertices)||!inspectSculptSurface(candidate).ok)continue;
  if(symmetric?.matched)rememberSculptSymmetry(candidate,axis,s.offset,symmetric.pairs);
  return {...candidate,triangles:[...mesh.triangles],...(mask.some(Boolean)?{mask}:{}),affected,maxDisplacement:maxDisplacement*scale,safetyScale:scale,refinedFaces:refinement.added,refinementLimited:refinement.limited,...(symmetric?{symmetryMatched:symmetric.matched}:{})};
 }
 fail('この場所は面が近いため、交差する直前で変形を止めました。別の位置をなぞるか、滑らかにしてから続けてください。');
}
