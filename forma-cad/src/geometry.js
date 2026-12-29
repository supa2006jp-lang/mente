import {checkMates} from './mate-dimensions.js';
import {validateSurfaceSketch} from './surface-sketch-data.js';
import {validateThinFloor} from './thin-floor.js';
import {liveLinkedCopies,resolveLinkedCopies,linkedCopyMatrix} from './linked-copies.js';
import {validateCountersink,countersinkSection} from './countersink.js';
import {validateHoleProfile,shapedHole,shapedHoleGeometry} from './hole-profiles.js';
import {validateCounterbore} from './counterbore.js';
import {validateFormProfile} from './form-profile.js';
import {validateSolidBoundaryLink,validateSolidBoundaryLinks} from './solid-boundary-link-data.js';
import {validateSketchMirrorLinkData,assertSketchMirrorLinks} from './sketch-mirror-links.js';
import {preciseExtrusionGeometry,renderPreciseGeometry} from './precise-extrusion-geometry.js';
import {validateConstraintData,assertSketchConstraints} from './sketch-constraints.js';
import {historyGroupName} from './history-organizer.js';
import {validateExtrusionOverlap} from './extrusion-overlap-validation.js';
import {validateProfileOffset,offsetExtrusionRegions} from './offset-extrusion.js';
import {depthToFacePlane} from './extrusion-face-target.js';
import {validateVolumeParts} from './volume-colors.js';
import {validateExtrusionBarrier} from './extrusion-barrier-options.js';
import {extrusionCircularWalls} from './extrusion-circular-walls.js';
import {machiningSuppressed,suppressibleMachining} from './machining-suppression.js';
import {allExtrusionTargets} from './extrusion-targets.js';
import {validateExtrusionSymmetry,symmetricSurface} from './extrusion-symmetry.js';
import {taperGeometry,validateTaperAngle,validateTaperOptions} from './taper.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {validateReferenceImage} from './reference-image-data.js';
import {basisFor,frameMatrix,validateFrame,worldPoint} from './frames.js';
import {retainCadCoordinates,adoptCadCoordinates,preciseGeometry,cadPosition} from './cad-coordinates.js';
import {takeMeshBuffer} from './received-mesh.js';
import {sketchPoints,planeCoordinates} from './regions.js';
import {extrudeRegion,validateRegion} from './regions.js';
import {gapSources} from './extrusion-gap.js';
import * as THREE from 'three';
import {validateFrameBox} from './t-slot-frame.js';
import {Brush,Evaluator,ADDITION,SUBTRACTION} from 'three-bvh-csg';
export const evaluator = new Evaluator(); evaluator.useGroups=false;
// Kernel meshes have positions and normals, but no texture UVs.
// Boolean operations only need the attributes used by our solid materials.
evaluator.attributes=['position','normal'];
const enums={profile:['point','rect','circle','ellipse','line','region','spline','polyline'],mode:['solid','thin'],side:['inside','outside','center'],plane:['XY','XZ','YZ','CUSTOM'],operation:['new','join','cut']};
// Keep validation on every edit and load, including a missing array slot.
// Tight indexed scans also avoid a callback for every scalar of a large mesh.
function finiteValues(values,limit=Infinity){
 for(let i=0;i<values.length;i++)if(!Number.isFinite(values[i])||Math.abs(values[i])>limit)return false;
 return true;
}
function validateCadMesh({id,vertices,triangles},existing){
 if(typeof id!=='string'||!Array.isArray(vertices)||vertices.length>3000000||vertices.length%3||
    !Array.isArray(triangles)||triangles.length>3000000||triangles.length%3)throw Error('立体データが不正です');
 const positions=existing&&cadPosition(existing)?.array,indices=existing?.index?.array;
 const count=vertices.length/3;
 // Check exact native doubles and indices while validating the source.
 // A mismatch never shortens validation.
 if(positions?.length===vertices.length&&indices?.length===triangles.length){
  let same=true;
  for(let i=0;i<vertices.length;i++){
   const x=vertices[i];
   if(!Number.isFinite(x)||Math.abs(x)>100000)throw Error('立体データが不正です');
   if(!Object.is(x,positions[i]))same=false;
  }
  for(let i=0;i<triangles.length;i++){
   const index=triangles[i];
   if(!Number.isInteger(index)||index<0||index>=count)throw Error('立体データが不正です');
   if(!Object.is(index,indices[i]))same=false;
  }
  return same;
 }
 if(!finiteValues(vertices,100000))throw Error('立体データが不正です');
 for(let i=0;i<triangles.length;i++){
  const index=triangles[i];
  if(!Number.isInteger(index)||index<0||index>=count)throw Error('立体データが不正です');
 }
}
const validateWhilePreparing=Symbol('validate each CAD output immediately before staging');
export function validateFeature(f,mode){
 if(f?.surfaceProjection!==undefined)validateSurfaceSketch(f);
 validateConstraintData(f);validateSketchMirrorLinkData(f);validateCountersink(f);validateCounterbore(f);validateHoleProfile(f);validateSolidBoundaryLink(f);
 validateTaperOptions(f);
 if(!f || typeof f!=='object') throw Error('形状データが不正です。');
 if(f.machiningSuppressed!==undefined){
  const result=f.cadResult??f;
  if(typeof f.machiningSuppressed!=='boolean'||!suppressibleMachining(f)||
   f.machiningSuppressed&&(result.outputs?.length!==0||result.remove?.length!==0))throw Error('加工工程の一時解除情報が不正です');
 }
 if(f.openingSketch!==undefined){
  const source=f.openingSketch;
  if(f.kind!=='sketch'||!source||typeof source.sketchId!=='string'||!source.sketchId||source.sketchId.length>100||!Number.isInteger(source.index)||source.index<0||
   !Number.isFinite(source.clearance)||source.clearance<0||source.clearance>10000||(source.clearance>0&&source.clearance<.001)||
   !Array.isArray(source.outline)||source.outline.length<3||source.outline.length>20000||
   source.outline.some(p=>!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isFinite(v)||Math.abs(v)>25000)))throw Error('開口スケッチの元の輪郭情報が不正です');
 }
 if(f.sketchSection!==undefined&&(typeof f.sketchSection!=='boolean'||f.kind!=='sketch'))throw Error('スケッチの断面表示設定が不正です');
 if(f.construction!==undefined&&(typeof f.construction!=='boolean'||f.kind!=='sketch'))throw Error('補助線の設定が不正です');
 validateExtrusionSymmetry(f);validateExtrusionOverlap(f);validateProfileOffset(f);validateExtrusionBarrier(f);
 if(f.endPlane!==undefined){if(f.kind!=='extrusion'||f.gridExtentPlane||f.throughAll||f.untilSolid)throw Error('到達先の面とグリッド・貫通・ソリッド接触は同時に使えません');depthToFacePlane(f,f.endPlane);}
 if(f.offsetLink!==undefined){
  const link=f.offsetLink;if(f.kind!=='sketch'||!link||typeof link!=='object'||!Number.isFinite(link.distance)||Math.abs(link.distance)<.001||Math.abs(link.distance)>10000||typeof link.allAround!=='boolean'||!Number.isInteger(link.index)||!Number.isInteger(link.count)||link.count<1||link.count>150||link.index<0||link.index>=link.count)throw Error('オフセットの追従情報が不正です');
  validateRegion(link.region);if(!link.region.overlapSource)throw Error('オフセット元の区切られた領域がありません');validateExtrusionOverlap({overlapOnly:true,mode:'solid',region:link.region,overlapTargets:link.region.overlapTargets});
 }
 if(f.sourceSketchIds!==undefined&&(!Array.isArray(f.sourceSketchIds)||f.sourceSketchIds.length>150||f.sourceSketchIds.some(id=>typeof id!=='string'||!id||id.length>100)))throw Error('押し出し元のスケッチ情報が不正です');
 if(f.kind==='referenceImage')return validateReferenceImage(f);if(f.cadResult)validateFeature({kind:'cadop',...f.cadResult});if(f.kind==='plane'){validateFrame(f.frame);if(f.workOrigin!==undefined&&(f.workOrigin!==true||f.anchor===undefined))throw Error('作業原点を確認してください');if(f.anchor!==undefined&&(!Array.isArray(f.anchor)||f.anchor.length!==3||f.anchor.some(x=>!Number.isFinite(x)||Math.abs(x)>100000)||Math.abs(new THREE.Vector3(...f.anchor).dot(basisFor(f).n)-f.offset)>1e-4))throw Error('平面の中心位置が不正です');if(!Number.isFinite(f.offset)||Math.abs(f.offset)>10000)throw Error('平面位置が不正です');return f;}if(f.kind==='cadop'){if(!Array.isArray(f.outputs)||f.outputs.length>100||!Array.isArray(f.remove))throw Error('CAD工程が不正です');if(mode!==validateWhilePreparing)for(const o of f.outputs)validateCadMesh(o);return f;}if(f.contactOnly!==undefined&&typeof f.contactOnly!=='boolean')throw Error('接触部分だけの押し出し設定が不正です');if(f.untilSolid!==undefined&&typeof f.untilSolid!=='boolean')throw Error('ソリッド接触の設定が不正です');if(f.untilSolid&&(f.gridExtentPlane||f.throughAll||f.cutAllBodies))throw Error('ソリッド接触とグリッド・貫通は同時に使えません');if(f.targetBodies&&(f.targetAllBodies===true||f.cutAllBodies===true))throw Error('対象ボディの指定方法が不正です');if(f.targetBodies!==undefined&&(!Array.isArray(f.targetBodies)||!f.targetBodies.length||f.targetBodies.length>100||new Set(f.targetBodies).size!==f.targetBodies.length||f.targetBodies.some(id=>typeof id!=='string'||!id||id.length>100)))throw Error('加工する対象ボディを1個以上選択してください');if(f.targetAllBodies!==undefined&&typeof f.targetAllBodies!=='boolean')throw Error('全ての対象ボディ設定が不正です');if(f.cutAllBodies!==undefined&&typeof f.cutAllBodies!=='boolean')throw Error('全ボディ切り取りの設定が不正です');if(f.thinSourceFill!==undefined&&typeof f.thinSourceFill!=='boolean')throw Error('薄い押し出しの根元補完設定が不正です');if(f.skipHoleWalls!==undefined&&typeof f.skipHoleWalls!=='boolean')throw Error('穴側の薄い押し出し設定が不正です');if(f.gridExtentPlane!==undefined&&!['XY','XZ','YZ'].includes(f.gridExtentPlane))throw Error('グリッド平面の設定が不正です');if(f.plane==='CUSTOM')validateFrame(f.frame);if(['spline','polyline'].includes(f.profile)&&(!Array.isArray(f.points)||f.points.length<2||f.points.length>(f.profile==='polyline'?20000:200)||f.points.some(p=>!Array.isArray(p)||p.length!==2||p.some(x=>!Number.isFinite(x)||Math.abs(x)>25000))))throw Error('スプラインの点が不正です');
 if(f.profile==='spline'&&f.tangents!==undefined&&(!f.tangents||typeof f.tangents!=='object'||Array.isArray(f.tangents)||Object.entries(f.tangents).some(([k,a])=>!['start','end'].includes(k)||a!==null&&(!Number.isFinite(a)||Math.abs(a)>360))))throw Error('接線の角度は−360〜360°で指定してください');
 if(f.profile==='spline'&&f.tangentLengths!==undefined&&(!f.tangentLengths||typeof f.tangentLengths!=='object'||Array.isArray(f.tangentLengths)||Object.entries(f.tangentLengths).some(([k,v])=>!['start','end'].includes(k)||!Number.isFinite(v)||v<.01||v>10000)))throw Error('接線ハンドルの長さは0.01〜10000 mmで指定してください');
 for(const [k,values] of Object.entries(enums)) if(!values.includes(f[k])) throw Error('設定が不正です: '+k);
 for(const k of ['width','height','diameter','depth','wall','x','y','z','angle']) if(typeof f[k]!=='number'||!Number.isFinite(f[k])||Math.abs(f[k])>10000) throw Error('寸法は有限の数値（±10000mm以内）で入力してください。');
 if(f.profile==='ellipse'&&(!(f.width>=f.height)||f.height<=0))throw Error('楕円の長径は短径以上、短径は0より大きくしてください。');
 for(const k of (f.profile==='ellipse'?['diameter','wall']:['width','height','diameter','wall'])) if(f[k]<0.1) throw Error('寸法・壁厚は0.1mm以上で入力してください。');
 if(Math.abs(f.depth)<0.1) throw Error('押し出し距離は絶対値0.1mm以上にしてください。');
 validateThinFloor(f);
 if(f.holesOnly&&(f.operation!=='new'||f.mode!=='solid'||f.profile!=='region'||!f.region?.holes?.length))throw Error('新規（穴だけ）は穴のある平面を選択してください');
 if(f.profile==='line'&&f.mode!=='thin') throw Error('直線には薄い押し出しを使用してください。');
 if(f.profile==='point'&&f.kind!=='sketch')throw Error('点は押し出せません');
 if(f.kind==='sketch'&&f.profile==='region')throw Error('領域は押し出し工程にのみ使用できます');
 if(f.profile==='region'){validateRegion(f.region);if(f.region.gapFill)gapSources(f.region);if(f.region.plane!==f.plane)throw Error('領域の平面が一致しません');}
 if(f.mode==='thin'&&f.profile!=='line'&&f.profile!=='region'){
  const inward=f.side==='inside'?f.wall:f.side==='center'?f.wall/2:0;
  if((f.profile==='circle'?f.diameter:Math.min(f.width,f.height))-2*inward<0.1) throw Error('壁厚が大きすぎます。内側に0.1mm以上の空間を残してください。');
 }
 return f;
}
function rectPath(path,w,h){path.moveTo(-w/2,-h/2);path.lineTo(w/2,-h/2);path.lineTo(w/2,h/2);path.lineTo(-w/2,h/2);path.closePath();return path;}
export function makeGeometry(input){return renderPreciseGeometry(preciseFeatureGeometry(input));}
function preciseFeatureGeometry(input){
 const f=validateFeature(input);if(!f.symmetric)return directionalGeometry(f);
 const depth=Math.abs(f.depth),normal=basisFor(f.region||f).n;
 if(!f.taperAngle&&!f.thinFloor)return directionalGeometry({...f,symmetric:false,depth:depth*2}).translate(...normal.multiplyScalar(-depth).toArray());
 const parts=[];try{for(const sign of [1,-1])parts.push(directionalGeometry({...f,symmetric:false,depth:sign*depth,thinFloor:f.thinFloor&&f.thinFloor/2}));return symmetricSurface(parts,f);}finally{for(const part of parts)part.dispose();}
}
function preciseRegionGeometry(...args){const g=extrudeRegion(...args);try{return preciseGeometry(g);}finally{g.dispose();}}
// One closed mesh, with a shared ring at the transition to the straight bore.
function recessedHoleGeometry(f){
 const vertices=[],segments=128,sign=Math.sign(f.depth);
 const r=f.diameter/2,R=f.counterboreDiameter/2,h=f.counterboreDepth;
 const section=f.countersink?countersinkSection(f):[[R,0],[R,h],[r,h],[r,Math.abs(f.depth)]];
 if(sign<0)section.reverse();
 const ring=([r,z])=>Array.from({length:segments},(_,i)=>{
  const a=2*Math.PI*i/segments;
  return [r*Math.cos(a),r*Math.sin(a),sign*z];
 });
 const rings=section.map(ring),entry=rings[0],end=rings.at(-1);
 for(let i=0;i<segments;i++){
  const j=(i+1)%segments;
  vertices.push(0,0,entry[i][2],...entry[j],...entry[i],0,0,end[i][2],...end[i],...end[j]);
  for(let k=1;k<rings.length;k++){
   const a=rings[k-1],b=rings[k];
   vertices.push(...a[i],...a[j],...b[j],...a[i],...b[j],...b[i]);
  }
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(new Float64Array(vertices),3));
 g.computeVertexNormals();
 return g.applyMatrix4(frameMatrix(f)).translate(f.x,f.y,f.z);
}
function directionalGeometry(input){
 if(shapedHole(input))return shapedHoleGeometry(input);
 if(input.countersink||input.counterbore)return recessedHoleGeometry(input);
 let f=input;
 if(f.profileOffset){const regions=offsetExtrusionRegions(f.capHoles?{...f.region,holes:[]}:f.region,f.profileOffset),parts=regions.map(region=>directionalGeometry({...f,profileOffset:0,region}));if(parts.length===1)return parts[0];try{return mergeGeometries(parts);}finally{parts.forEach(part=>part.dispose());}}
if(f.holesOnly){const parts=f.region.holes.map(outer=>preciseRegionGeometry({...f.region,outer,holes:[]},f.depth,'solid',2,'inside',false,f.taperAngle??0,f));const result=mergeGeometries(parts);for(const part of parts)part.dispose();return result;}if(f.capHoles&&f.mode==='solid'&&f.region)f={...f,region:{...f.region,holes:[]}};if(f.profile==='region')return preciseRegionGeometry(f.region,f.depth,f.mode,f.wall,f.side,f.skipHoleWalls===true,f.taperAngle??0,f); let shape=new THREE.Shape();
 const outer=f.mode==='thin'?(f.side==='outside'?f.wall:f.side==='center'?f.wall/2:0):0;
 const inner=f.side==='inside'?f.wall:f.side==='center'?f.wall/2:0;
 if(f.profile==='ellipse'){
  if(f.mode==='thin'){
   const region={...f,offset:planeCoordinates(f).offset,outer:sketchPoints(f).slice(0,-1),holes:[]};
   return preciseRegionGeometry(region,f.depth,f.mode,f.wall,f.side,false,f.taperAngle??0,f);
  }
  shape.absellipse(0,0,f.width/2,f.height/2,0,2*Math.PI,false);
 }else if(f.profile==='rect'){
  rectPath(shape,f.width+2*outer,f.height+2*outer);
  if(f.mode==='thin') shape.holes.push(rectPath(new THREE.Path(),f.width-2*inner,f.height-2*inner));
 }else if(f.profile==='circle'){
  shape.absarc(0,0,f.diameter/2+outer,0,Math.PI*2,false);
  if(f.mode==='thin'){const hole=new THREE.Path();hole.absarc(0,0,f.diameter/2-inner,0,Math.PI*2,true);shape.holes.push(hole);}
 }else{
  rectPath(shape,f.width,f.wall);
  const shift=f.side==='inside'?f.wall/2:f.side==='outside'?-f.wall/2:0;
  // The line runs along local X; inside/outside means left/right of its direction.
  shape.getPoints(); shape.userData={shift};
 }
 const g=preciseExtrusionGeometry(shape,{depth:Math.abs(f.depth),bevelEnabled:false,curveSegments:64,steps:1,floorDepth:Math.sign(f.depth)*(f.thinFloor??0)});
 taperGeometry(g,[shape],f.depth,f.taperAngle??0,f);
 if(f.profile==='line') g.translate(0,shape.userData.shift,0);
 if(f.depth<0) g.translate(0,0,f.depth);
 g.rotateZ(f.angle*Math.PI/180);
 if(f.frame)g.applyMatrix4(frameMatrix(f));else if(f.plane==='XZ') g.rotateX(-Math.PI/2);
 if(!f.frame&&f.plane==='YZ') g.rotateY(Math.PI/2);
 g.translate(f.x,f.y,f.z); return g;
}
// Populate the final GPU arrays directly. Rehydrated CAD arrays may have
// millions of elements and can be slow inputs to typed-array constructors.
function meshAttribute(values,Attribute,size,owned=takeMeshBuffer(values)){
 if(owned){
  values=owned;
  if((Attribute===THREE.Float32BufferAttribute&&values instanceof Float32Array)||
     (Attribute===THREE.Uint32BufferAttribute&&values instanceof Uint32Array))
   return new THREE.BufferAttribute(values,size);
  return new Attribute(values,size);
 }
 const attribute=new Attribute(values.length,size),data=attribute.array;
 for(let i=0;i<values.length;i++)data[i]=values[i];
 return attribute;
}
export function cadGeometry(o){
 const g=new THREE.BufferGeometry();
 const native=takeMeshBuffer(o.vertices);
 g.setAttribute('position',meshAttribute(o.vertices,THREE.Float32BufferAttribute,3,native||null));
 if(native)adoptCadCoordinates(g,native);
 else retainCadCoordinates(g,o.vertices);
 // Match BufferGeometry.setIndex, including the reserved restart index.
 const wide=o.vertices.length/3>65535&&o.triangles.some(index=>index>=65535);
 g.setIndex(meshAttribute(o.triangles,wide?THREE.Uint32BufferAttribute:THREE.Uint16BufferAttribute,1));
 if(Array.isArray(o.normals)&&o.normals.length===o.vertices.length&&finiteValues(o.normals)){
  g.setAttribute('normal',meshAttribute(o.normals,THREE.Float32BufferAttribute,3));
 }else{
  g.computeVertexNormals();
  g.userData.derivedCadNormals=true;
 }
 g.userData.cadCoordinatePrecision=o.cadCoordinatePrecision===true;
 g.userData.faceGroups=o.faceGroups;
 g.userData.planarFaces=o.planarFaces;
 return g;
}
export function rebuild(features,options){
 return rebuildSteps(features,options).next().value;
}
// During an import the input is still the private, validated preview.
// Prepare native brushes in interruptible slices without mutating the live
// scene. Never yield from modelling, CSG or a synchronous history replay.
export async function prepareOpeningBodies(features,signal,{
 now=()=>performance.now(),pause=()=>globalThis.scheduler?.yield?.()??new Promise(done=>setTimeout(done,0)),
 budget=7
}={}){
 if(!signal||features.some(f=>!f.cadResult&&(!f.kind||f.kind==='extrusion'))||liveLinkedCopies(features).size)return;
 signal.throwIfAborted();
 const work=rebuildSteps(features,{},true);
 let start=now(),turns=0,step=work.next();
 while(!step.done){
  if(now()-start>=budget){
   try{await pause();signal.throwIfAborted();}
   catch(e){work.throw(e);throw e;}
   start=now();turns++;
  }
  step=work.next();
 }
 let result=step.value;
 function dispose(){
  if(result)for(const body of result.values())body.geometry?.dispose();
  result=null;
 }
 return {dispose,turns,take(next){
  if(!result)return;
  // Constraint solving may have replaced a feature. Never substitute an
  // earlier brush in that case. Sketch grouping alone affects no CAD body.
  if(next.length!==features.length||!next.every((f,i)=>f===features[i]||
     f.kind==='sketch'&&features[i].kind==='sketch'&&!f.cadResult&&!features[i].cadResult)){
   dispose();return;
  }
  const ready=result;result=null;
  return ready;
 }};
}
function* rebuildSteps(features,{onLegacyStep,retain,retainLink,onExtrusion}={},sliced=false){
 const bodies=new Map(),snapshots=new Map(),lastBoolean=new Map();
 // Never pass references to the CSG evaluator or dispose them. A later
 // unbaked cut/join still requires its own writable brush.
 features.forEach((f,i)=>{
  for(const o of (f.cadResult?.outputs||(f.kind==='cadop'?f.outputs:[])))snapshots.set(o.id,i);
  if(retain&&!f.cadResult&&(!f.kind||f.kind==='extrusion')&&f.operation!=='new')lastBoolean.set(f.target,i);
 });
 const links=retainLink?liveLinkedCopies(features):null;
 try{
  for(let i=0;i<features.length;i++){let f=features[i];
   if(f.cadResult)f={kind:'cadop',...f.cadResult};if(f.kind==='sketch'||f.kind==='plane'||f.kind==='referenceImage')continue;if(f.kind==='cadop'){f={...f,outputs:f.outputs.filter(o=>snapshots.get(o.id)===i)};
    validateFeature(f,sliced||retain?validateWhilePreparing:undefined);
    for(const id of f.remove){bodies.get(id)?.geometry?.dispose();bodies.delete(id);}
   for(const o of f.outputs){
    let checked=false;
    const compare=g=>{checked=true;return validateCadMesh(o,g);};
    const linked=links?.has(o.id);
    const reference=!linked&&(lastBoolean.get(o.id)??-1)<i&&retain?.(o.id,f,o,compare);
    if(!checked&&(sliced||retain))validateCadMesh(o);
    bodies.get(o.id)?.geometry?.dispose();
    if(linked){bodies.set(o.id,{pendingLink:true});continue;}
    if(reference){bodies.set(o.id,{retained:true,reference,walls:[]});continue;}
    const b=new Brush(cadGeometry(o));b.updateMatrixWorld(true);bodies.set(o.id,b);
    if(sliced){
     b.geometry.computeBoundingBox();b.geometry.computeBoundingSphere();
     yield;
    }
   }continue;}
   if((snapshots.get(f.operation==='new'?f.id:f.target)??-1)>i)continue;
   const reference=f.operation==='new'&&(lastBoolean.get(f.id)??-1)<i&&retain?.(f.id,f);
   if(reference){
    validateFeature(f);
    bodies.set(f.id,{retained:true,reference,walls:[],primitive:f});continue;
   }
   const start=onExtrusion?performance.now():0;
   const brush=new Brush(makeGeometry(f));brush.updateMatrixWorld(true);
   if(retain&&f.operation==='new')brush.primitive=f;
   if(f.operation==='new') bodies.set(f.id,brush);
   else{
    const target=bodies.get(f.target);
    if(!target){brush.geometry.dispose();throw Error('編集対象のボディがありません。先に新規ボディを作成してください。');}
    let result;
    try{result=evaluator.evaluate(target,brush,f.operation==='cut'?SUBTRACTION:ADDITION);result.updateMatrixWorld(true);}
    finally{brush.geometry.dispose();}
    target.geometry.dispose();bodies.set(f.target,result);onLegacyStep?.(i,f.target,result);
   }
   onExtrusion?.(f,performance.now()-start);
  }
  // A feature contributes to exactly one body. Preserve feature order without
  // filtering the entire history once per body.
  for(const body of bodies.values())if(body.geometry)body.geometry.userData.circularWalls=[];
  for(const f of features){
   const body=bodies.get(f.operation==='new'?f.id:f.target);
   if(body&&!body.pendingLink&&!machiningSuppressed(f))for(const wall of extrusionCircularWalls(f))(body.retained?body.walls:body.geometry.userData.circularWalls).push(wall);
  }
  resolveLinkedCopies(links||liveLinkedCopies(features),id=>bodies.get(id),(id,source,spec)=>{
   const reference=source.retained&&retainLink?.(id,spec);
   if(reference){bodies.set(id,{retained:true,reference,link:spec,walls:[]});return;}
   const base=source.reference||source.geometry,g=base.clone(),p=cadPosition(base),m=linkedCopyMatrix(spec);
   if(!source.retained)m.multiply(source.matrixWorld);
   const point=new THREE.Vector3(),vertices=new Array(p.count*3);
   for(let i=0;i<p.count;i++)point.fromBufferAttribute(p,i).applyMatrix4(m).toArray(vertices,i*3);
   g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));retainCadCoordinates(g,vertices);g.computeVertexNormals();g.boundingBox=null;g.boundingSphere=null;
   g.userData={cadCoordinatePrecision:true,linkedSource:spec.target};
   const copy=new Brush(g);copy.link=spec;copy.updateMatrixWorld(true);bodies.get(id)?.geometry?.dispose();bodies.set(id,copy);
  });
  return bodies;
 }catch(e){for(const b of bodies.values()) b.geometry?.dispose();throw e;}
}
export function volume(g){const p=cadPosition(g),idx=g.index;let v=0;const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();for(let i=0;i<(idx?idx.count:p.count);i+=3){a.fromBufferAttribute(p,idx?idx.getX(i):i);b.fromBufferAttribute(p,idx?idx.getX(i+1):i+1);c.fromBufferAttribute(p,idx?idx.getX(i+2):i+2);v+=a.dot(b.cross(c))/6;}return Math.abs(v);}
export const defaults={thinSourceFill:true,profile:'rect',mode:'solid',side:'inside',plane:'XY',operation:'new',target:'',width:60,height:40,diameter:30,depth:2,wall:2,x:0,y:0,z:0,angle:0,taperAngle:0,taperMode:'all',taperSide:'u+',taperReference:'normal'};
export function validateProject(data){
 if(data?.format!=='forma-cad'||data.version!==1||!Array.isArray(data.features)||data.features.length>150)throw Error('対応するFORMA CADファイルではありません（最大150工程）。');
 const ids=new Set(),bodyIds=new Set();
 for(const f of data.features){if(f.historyGroup!==undefined)historyGroupName(f.historyGroup);if(f.kind!==undefined&&!['sketch','extrusion','cadop','plane','referenceImage'].includes(f.kind))throw Error('工程種別が不正です');validateFeature(f);for(const o of f.cadResult?.outputs||(f.kind==='cadop'?f.outputs:[]))if(o.materialParts!==undefined)validateVolumeParts(o.materialParts);if(f.barrierBodies?.some(id=>!bodyIds.has(id)))throw Error('避けるボディの参照が不正です。');if(f.overlapOnly&&f.overlapTargets.some(id=>!bodyIds.has(id)))throw Error('重なりを判定するボディの参照が不正です。');if(typeof f.id!=='string'||!f.id||f.id.length>100||ids.has(f.id))throw Error('工程IDが不正です。');ids.add(f.id);if(f.kind==='plane'||f.kind==='referenceImage'){}else if(f.kind==='cadop'){for(const id of f.remove)bodyIds.delete(id);for(const o of f.outputs)bodyIds.add(o.id);}else if(f.kind==='sketch'){if(f.operation!=='new')throw Error('スケッチの操作が不正です');}else if(f.operation==='new')bodyIds.add(f.id);else if(f.targetBodies?f.targetBodies.some(id=>!bodyIds.has(id)):allExtrusionTargets(f)?!bodyIds.size:!bodyIds.has(f.target))throw Error('ボディの参照が不正です。');if(f.cadResult){for(const id of f.cadResult.remove)bodyIds.delete(id);for(const o of f.cadResult.outputs)bodyIds.add(o.id);}if(typeof f.name!=='string'||f.name.length>100)throw Error('工程名が不正です。');}
 for(const f of data.features)if(f.kind==='cadop'&&f.spec?.type==='form')validateFormProfile(f.spec.form);
 for(const f of data.features)if(f.spec?.type==='tSlotFrame'){
  validateFrameBox(f.analysis?.tSlotBox,f.analysis?.tSlotSizingVersion??1,f.analysis?.tSlotMaxRailLength);
  if(f.spec.maxRailLength!==f.analysis?.tSlotMaxRailLength)throw Error('フレームの保存寸法と分割上限が一致しません。');
 }
 checkMates(data.features);liveLinkedCopies(data.features);assertSketchConstraints(data.features);assertSketchMirrorLinks(data.features);validateSolidBoundaryLinks(data.features);return data.features;
}

export function makeSketchGeometry(f){if(f.profile==='point')return new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(f.x,f.y,f.z)]);if(f.frame||f.profile==='ellipse'||f.profile==='spline'||f.profile==='polyline'){return new THREE.BufferGeometry().setFromPoints(sketchPoints(f).map(p=>worldPoint({...f,offset:planeCoordinates(f).offset},p)));}
 const values=[f.width,f.height,f.diameter,f.x,f.y,f.z,f.angle];
 if(!values.every(Number.isFinite)||values.some(v=>Math.abs(v)>10000)||f.width<.1||f.height<.1||f.diameter<.1)throw Error('スケッチ寸法を正しく入力してください。');
 const points=[];
 if(f.profile==='rect')for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]])points.push(new THREE.Vector3(x*f.width/2,y*f.height/2,0));
 else if(f.profile==='circle')for(let i=0;i<=128;i++){const a=i/128*Math.PI*2;points.push(new THREE.Vector3(Math.cos(a)*f.diameter/2,Math.sin(a)*f.diameter/2,0));}
 else if(f.profile==='line')points.push(new THREE.Vector3(-f.width/2,0,0),new THREE.Vector3(f.width/2,0,0));
 else throw Error('スケッチ形状が不正です。');
 const g=new THREE.BufferGeometry().setFromPoints(points);g.rotateZ(f.angle*Math.PI/180);
 if(f.plane==='XZ')g.rotateX(-Math.PI/2);else if(f.plane==='YZ')g.rotateY(Math.PI/2);else if(f.plane!=='XY')throw Error('平面が不正です');
 g.translate(f.x,f.y,f.z);return g;
}
