import {localParts,valid,coilPairSignature} from './coil-parts.js';
import {hasCoilArchive,packCoilPair} from './coil-archive.js';
import * as R from 'replicad';
import * as THREE from 'three';
import {fuseSolid} from './solid-fuse.js';
import {coilSeatDistance} from './coil-collision.js';
import {readFixation,rememberFixation} from './coil-fixation-jobs.js';
import {fixationTurns} from './coil-fixation-checks.js';
import {finishCadSteps} from './cad-steps.js';
import {compactBrep} from './cad-serialization.js';
import {screwLidPose,runCoilMotionSamples,validateCoilMotionCheck} from './coil-motion.js';
export {screwLidPose} from './coil-motion.js';
import {filletCoilExteriors} from './coil-fillet.js';
import {coilOpening,coilOpeningLimit} from './coil-opening.js';
import {coilMouthRunout} from './coil-runout.js';
import {prismJointInfo} from './coil-prism.js';
import {checkCoilStop} from './coil-stop.js';
import {checkLatchSteps,latchDimensions,checkLatchStopReceiver} from './coil-latch.js';
import {checkDetentSteps,detentDimensions,checkDetentReceiver} from './coil-detent.js';

const positive=(value,name,min=.01)=>{if(!Number.isFinite(value)||value<min)throw Error(name+'は '+min+' mm以上で指定してください');return value;};
function cylinderSurface(face){
 const owned=[],hold=object=>(owned.push(object),object);
 try{
  const surface=hold(face.surface),cylinder=hold(surface.wrapped.Cylinder()),location=hold(cylinder.Location()),axis=hold(cylinder.Axis()),direction=hold(axis.Direction());
  return {radius:cylinder.Radius(),location:[location.X(),location.Y(),location.Z()],axis:[direction.X(),direction.Y(),direction.Z()],bounds:face.UVBounds};
 }finally{for(const object of owned.reverse())object.delete();}
}
export function cylinderJointInfo(base){
 if(!base)throw Error('変換する円柱を選択してください');
 const faces=base.faces;let info;
 try{
  if(faces.filter(f=>f.geomType==='PLANE').length!==2||faces.some(f=>!['CYLINDRE','PLANE'].includes(f.geomType)))throw Error('未加工の円柱を1つ選択してください。穴・シェル・段差のあるボディには変換できません');
  const sides=faces.filter(f=>f.geomType==='CYLINDRE').map(cylinderSurface),first=sides[0];
  if(first){
   const {radius,bounds}=first,height=bounds.vMax-bounds.vMin,axis=new THREE.Vector3(...first.axis),origin=new THREE.Vector3(...first.location).addScaledVector(axis,bounds.vMin),expected=Math.PI*radius*radius*height,actual=R.measureVolume(base);
   const coaxial=sides.every(side=>{const n=new THREE.Vector3(...side.axis),o=new THREE.Vector3(...side.location).sub(origin);return Math.abs(side.radius-radius)<1e-5&&Math.abs(Math.abs(n.dot(axis))-1)<1e-7&&o.addScaledVector(axis,-o.dot(axis)).length()<1e-5&&Math.abs(side.bounds.vMax-side.bounds.vMin-height)<1e-5;});
   if(height>.01&&coaxial&&Math.abs(actual-expected)<=Math.max(.001,expected*1e-6)){
    const major=axis.toArray().reduce((a,v,i,arr)=>Math.abs(v)>Math.abs(arr[a])?i:a,0);
    if(axis.getComponent(major)<0){origin.addScaledVector(axis,height);axis.negate();}
    info={radius,height,origin:origin.toArray(),axis:axis.toArray()};
   }
  }
 }finally{faces.forEach(face=>face.delete());}
 if(!info)throw Error('未加工の円柱を1つ選択してください。穴・シェル・段差のあるボディには変換できません');
 return info;
}

export function coilJointInfo(base,p={},preferredAxis){if(p.jointAxis!==undefined&&!['自動','X','Y','Z'].includes(p.jointAxis))throw Error('変換する軸を選択してください');try{const info=cylinderJointInfo(base),manual={X:[1,0,0],Y:[0,1,0],Z:[0,0,1]}[p.jointAxis];if(manual&&Math.abs(new THREE.Vector3(...info.axis).dot(new THREE.Vector3(...manual)))<1-1e-7)throw Error('指定した軸と円柱の軸が一致していません');return {...info,shapeType:'cylinder'};}catch{return prismJointInfo(base,p,preferredAxis);}}
export function resolveCoilJoint(info,p){
 const filletBodyBottom=p.filletBodyBottom??true,filletLidTop=p.filletLidTop??true,filletVertical=p.filletVertical??true;if([filletBodyBottom,filletLidTop,filletVertical].some(value=>typeof value!=='boolean'))throw Error('フィレット対象の設定が不正です');
 const autoFillet=p.autoFillet??false;if(typeof autoFillet!=='boolean')throw Error('自動フィレットの設定が不正です');if(autoFillet&&!filletBodyBottom&&!filletLidTop&&!filletVertical)throw Error('丸める箇所を1つ以上選択してください');if(autoFillet&&info.shapeType!=='polygon'&&!filletBodyBottom&&!filletLidTop)throw Error('円柱では本体の底または蓋の上部を選択してください');const legacyFilletRadius=p.filletRadius??2,requestedVerticalFilletRadius=p.filletVerticalRadius??legacyFilletRadius,requestedCapFilletRadius=p.filletCapRadius??legacyFilletRadius;
 if(autoFillet)for(const [radius,name] of [[requestedVerticalFilletRadius,'縦角'],[requestedCapFilletRadius,'端面']])if(!Number.isFinite(radius)||radius<.05||radius>10)throw Error(name+'のフィレット半径は0.05〜10 mmで指定してください');
 const latchStyle=p.latchStyle??'claw';if(!['claw','ridge'].includes(latchStyle))throw Error('固定方式を選択してください');
 const stopFaceSetback=p.stopFaceSetback??0;if(typeof stopFaceSetback!=='number'||!Number.isFinite(stopFaceSetback)||stopFaceSetback<0||stopFaceSetback>1)throw Error('回転止め面の引き込み量は0〜1 mmで指定してください');
 // The old claw-strength checkboxes stay saved for switching back, but cannot silently resize the new ridge.
 const latchExtraFirm=latchStyle==='ridge'?true:p.latchExtraFirm??false;if(typeof latchExtraFirm!=='boolean')throw Error('爪の追加強化の設定が不正です');const latchFirm=latchStyle==='ridge'?true:p.latchFirm??false;if(typeof latchFirm!=='boolean')throw Error('爪の強さの設定が不正です');if(latchExtraFirm&&!latchFirm)throw Error('爪の追加強化には腕と受け側の強化を有効にしてください');
 const jointLatch=p.jointLatch??false;if(p.verifyMotion!==undefined&&typeof p.verifyMotion!=='boolean')throw Error('開閉検査の設定が不正です');if(typeof jointLatch!=='boolean')throw Error('爪の設定が不正です');
 const fixationDimensions=latchStyle==='ridge'?detentDimensions:latchDimensions;
 const latchGap=p.latchGap??.3,requestedLatchEngagement=p.latchEngagement??.8;let latchEngagement=requestedLatchEngagement;if(jointLatch&&(!Number.isFinite(latchGap)||latchGap<.05||latchGap>1||!Number.isFinite(latchEngagement)||latchEngagement<.4||latchEngagement>1.6))throw Error((latchStyle==='ridge'?'山と溝のすき間は0.05〜1 mm、山の高さは':'爪のすき間は0.05〜1 mm、掛かり量は')+'0.4〜1.6 mmで指定してください');
 const rimSeat=jointLatch?true:p.rimSeat??false;if(typeof rimSeat!=='boolean')throw Error('縁の面で止める設定が不正です');const auto=p.autoAdjust!==false,notes=[],alignStop=rimSeat?false:p.alignStop??info.shapeType==='polygon',closeAngleAdjustment=p.closeAngle??0,closeAngleZero=p.closeAngleZero??0,closeAngle=closeAngleZero+closeAngleAdjustment;const angleLimit=jointLatch?10:180;if(![-2,0,2].includes(closeAngleZero))throw Error('角度補正の基準が不正です');if(!Number.isFinite(closeAngleAdjustment)||Math.abs(closeAngleAdjustment)>angleLimit)throw Error('締め位置の角度補正は−'+angleLimit+'〜'+angleLimit+'°で指定してください');if(typeof alignStop!=='boolean')throw Error('回転止めの設定が不正です');
 let wire=positive(p.wire,'コイルの太さ',.1),pitch=positive(p.pitch,'ピッチ',.1),wall=positive(p.wall,'筒の厚さ',.1),gap=positive(p.jointGap,'かみ合わせのすき間',.05),seam=positive(p.jointSeam,'合わせ目のすき間',rimSeat?0:.01);
 if(rimSeat){if(seam)notes.push('縁の面で止めるため、合わせ目 '+seam.toFixed(2)+' → 0.00 mm');seam=0;}
 if(!Number.isInteger(p.turns)||p.turns<1||p.turns>30)throw Error('巻き数は1〜30の整数で指定してください');
 if(p.hand!=='右ねじ'&&p.hand!=='左ねじ')throw Error('ねじの向きを選択してください');
 if(!Number.isFinite(p.jointSplit)||p.jointSplit<0)throw Error('分割位置はソリッドの底からの距離で指定してください（0は自動）');
 if(jointLatch&&info.radius<10)throw Error((latchStyle==='ridge'?'山と溝付き接合':'爪付き接合')+'は内接円の半径10 mm以上のソリッドを選択してください');
 const adjust=(value,minimum,name)=>{if(value>=minimum-1e-8)return value;if(!auto)throw Error(name+'は '+minimum.toFixed(2)+' mm以上が必要です。自動調整を有効にしてください');notes.push(name+' '+value.toFixed(2)+' → '+minimum.toFixed(2)+' mm');return minimum;};
 // Reserve a 1.4 mm stop lug plus its matching pocket and backing wall.
 // The former 0.6 mm lug could disappear when sliced for a 0.6 mm nozzle.
 const stopThickness=1.4,stopBackingWall=.6,stopPilotClearance=.1;
 wire=adjust(wire,Math.max(.4,2*(gap+.15)),'コイルの太さ');wall=adjust(wall,alignStop?stopThickness+stopBackingWall+stopPilotClearance+2*gap:rimSeat?1.8:.6,'筒の厚さ');
 // The pilot must extend past the groove crest: exact tangency makes OCCT
 // omit triangles at its annular shoulder. Reserve the relief inside the
 // radius calculation so the requested backing wall is still preserved.
 if(jointLatch)wall=adjust(wall,Math.max(1.8,.3+(latchExtraFirm?1.3:1.2)+2*latchGap+2*.4+(latchFirm?1.2:.6)-wire/2-gap-.01),'筒の厚さ');
 const pilotRelief=.01,radius=info.radius,crest=wire/2,maleRadius=radius-crest-gap-wall-pilotRelief;
 const requestedBoreWall=p.bodyBoreWall??0;
 if(!Number.isFinite(requestedBoreWall)||requestedBoreWall<0||requestedBoreWall>10000||requestedBoreWall>0&&requestedBoreWall<.6)throw Error('本体内穴の壁厚は0（肉厚に連動）または0.6 mm以上で指定してください');
 const bodyBoreWall=requestedBoreWall===0?wall:requestedBoreWall,innerRadius=maleRadius-bodyBoreWall;
 if(jointLatch){const maximum=fixationDimensions({...info,radius,maleRadius,wall,pitch,latchGap,latchEngagement,requestedLatchEngagement,latchFirm,latchExtraFirm,closeAngle:0,leftHand:p.hand==='左ねじ',split:0}).e;if(latchEngagement>maximum+1e-8){if(!auto)throw Error((latchStyle==='ridge'?'山の高さ':'爪の掛かり量')+'は '+maximum.toFixed(2)+' mm以下が必要です。自動調整を有効にしてください');latchEngagement=Math.max(.4,maximum);notes.push((latchStyle==='ridge'?'内側に収める山の高さ ':'内側に収める爪の掛かり量 ')+requestedLatchEngagement.toFixed(2)+' → '+latchEngagement.toFixed(2)+' mm');}}
 if(innerRadius<.5||maleRadius<wire*1.5)throw Error('外径に対してコイル・すき間・肉厚・本体内穴の壁厚が大きすぎます。いずれかを小さくしてください');
 // The normal separation of successive helical grooves must leave a land.
 const minimum=wire+2*gap+.5;
 const pitchMin=minimum/Math.sqrt(1-(minimum/(2*Math.PI*maleRadius))**2);
 if(!Number.isFinite(pitchMin))throw Error('この断面はコイル接合に小さすぎます');
 pitch=adjust(pitch,Math.max(Math.ceil(pitchMin*100)/100,jointLatch?3.3:0),'ピッチ');
 if(jointLatch){const preliminary=fixationDimensions({...info,leftHand:p.hand==='左ねじ',radius,maleRadius,wall,pitch,latchGap,latchEngagement,requestedLatchEngagement,latchFirm,latchExtraFirm,closeAngle:0,split:0});if(!Number.isFinite(preliminary.requiredPitch))throw Error(latchStyle==='ridge'?'この寸法では山の受け溝を作れません':'この寸法では内蔵爪の受けを作れません');pitch=adjust(pitch,Math.ceil(preliminary.requiredPitch*100)/100,'ピッチ');}
 const lead=adjust(Math.max(.8,wire),seam+.2,'入口の案内長さ'),pilot=Math.max(wire,pitch/4),extension=Math.max(wire/2+gap,pitch/4),threadLength=pitch*p.turns,neckLength=lead+wire+threadLength+gap+pilot;
 const latchSize=jointLatch?fixationDimensions({...info,leftHand:p.hand==='左ねじ',outerRadius:info.outerRadius||radius,radius,maleRadius,pilot,innerRadius,wall,pitch,latchGap,latchEngagement,requestedLatchEngagement,latchFirm,latchExtraFirm,closeAngle:0,split:0}):null;
 const minimumSplit=Math.max(wall+1,latchSize?.requiredSplit??0);let split=p.jointSplit||info.height*.6;split=adjust(split,minimumSplit,'分割位置');
 const latchLidHeight=latchSize?.requiredLidHeight??0,minimumLidHeight=Math.max(neckLength+extension+.2+wall,latchLidHeight);
 const requiredHeight=split+minimumLidHeight;
 const height=adjust(info.height,requiredHeight,'全高');if(height>10000)throw Error('接合後の全高は10000 mm以内にしてください。巻き数やピッチを小さくしてください');
 if(split>=height-wall)throw Error('分割位置をソリッドの内部に指定してください');
 const stop=alignStop?{inner:radius-wall+stopPilotClearance+gap,outer:radius-stopBackingWall-gap,height:Math.min(.8,Math.max(.4,pitch*.2)),beta:Math.min(.25,2/(radius-wall/2))}:null;if(stop){stop.alpha=2*Math.PI*stop.height/pitch+gap/stop.inner;}
 const capFilletBounds=[{radius:wall*.35,type:'wall',label:'接合部肉厚'},{radius:split*.2,type:'body-height',label:'本体高さ'},{radius:(height-split-seam)*.2,type:'lid-height',label:'蓋高さ'}],filletRadius=autoFillet?Math.min(requestedCapFilletRadius,...capFilletBounds.map(bound=>bound.radius)):.5;
 const capFilletBound=autoFillet&&filletRadius<requestedCapFilletRadius-1e-8?capFilletBounds.find(bound=>Math.abs(bound.radius-filletRadius)<1e-8):null;
 const capFilletReason=capFilletBound?{type:capFilletBound.type,label:capFilletBound.label}:null;
 if(autoFillet&&(filletBodyBottom||filletLidTop)&&filletRadius<requestedCapFilletRadius-1e-8)notes.push('端面のフィレット半径 '+requestedCapFilletRadius.toFixed(2)+' → '+filletRadius.toFixed(2)+' mm');
 const resolved={...info,verifyMotion:jointLatch||p.verifyMotion===true,auto,autoFillet,filletBodyBottom,filletLidTop,filletVertical,requestedFilletRadius:autoFillet?requestedCapFilletRadius:.5,requestedVerticalFilletRadius:autoFillet?requestedVerticalFilletRadius:.5,requestedCapFilletRadius:autoFillet?requestedCapFilletRadius:.5,filletRadius,capFilletReason,jointLatch,latchFirm,latchExtraFirm,latchStyle,latchVersion:jointLatch?(latchStyle==='ridge'?'rounded-detent-v2':'internal-v1'):null,latchGap,latchEngagement,requestedLatchEngagement,stopFaceSetback,outerRadius:info.outerRadius||radius,rimSeat,alignStop,closeAngle,closeAngleZero,closeAngleAdjustment,stop,sourceHeight:info.height,height,wire,pitch,turns:p.turns,wall,bodyBoreWall,gap,seam,split,minimumSplit,minimumLidHeight,lead,pilot,extension,threadLength,neckLength,maleRadius,innerRadius,pilotRelief,pilotRadius:maleRadius+crest+gap+pilotRelief,boreRadius:maleRadius+gap,leftHand:p.hand==='左ねじ',notes};resolved.mouthRunout=coilMouthRunout(resolved);if(jointLatch){const fixation=fixationDimensions(resolved);if(latchStyle==='ridge')resolved.stopFacePreview={angle:fixation.hand*(fixation.phase+fixation.stopB),inner:fixation.stopInner,outer:fixation.stopOuter,height:fixation.stopHeight};}return resolved;
}

function* checkMotionSteps(body,lid,q,onProgress){
 const stop=q.stop?checkCoilStop(q):null,ridge=q.latchStyle==='ridge';
 const dimensions=q.jointLatch?(ridge?detentDimensions(q):latchDimensions(q)):null;
 let seating,latch,prepared=false;
 let release=dimensions?readFixation(q,dimensions):null;
 if(release)onProgress?.({stage:'同じロックのたわみ計算を再利用しています',reusedFixation:true});
 if(dimensions&&!release&&typeof Worker!=='undefined')release=yield {type:'coilRelease',q,dimensions};
 if(release)onProgress?.({stage:'ロックのたわみを確認しました',fixationReady:release.checks.length});
 if(q.rimSeat){
  onProgress?.({stage:'本体と蓋の縁の接触を確認しています'});
  const distance=coilSeatDistance(body,lid,q.split);
  if(!Number.isFinite(distance)||distance<0||distance>1e-5)throw Error('本体と蓋の縁が接触していません');
  seating={status:'clear',contactDistance:distance,probeTurns:.01/q.pitch,bearingWidth:dimensions?Math.min(dimensions.receiverBacking,dimensions.backing):q.wall};
 }
 const tipCrossing=(q.lead+q.wire/2+q.threadLength-q.seam)/q.pitch;
 const positions=[0,...(q.rimSeat?[.001,.01]:[]),.125,.5,1,Math.max(0,tipCrossing-q.gap/q.pitch),tipCrossing+q.gap/q.pitch,coilOpeningLimit(q)];
 const poses=[...new Set([...positions,...(dimensions?fixationTurns(q,dimensions):[])])].sort((a,b)=>a-b);
 const samples=poses.map(turns=>({turns,deflection:0}));
 // Bundle the independent tightening probe with the inexpensive fully open
 // pose. This uses an existing engine while the parent solves the latch.
 const seatIndex=seating?poses.indexOf(coilOpeningLimit(q)):-1;
 if(seating)samples[seatIndex].probeSeat=true;

 // The parent engine retains the original solids. Publish an index only after
 // its native release probe, then overlap the remaining work with the pool.
 function* prepare(){
  const ready=new Set();
  if(seating){
   onProgress?.({stage:'縁の締め止めを確認しています'});
   ready.add(seatIndex);yield seatIndex;
  }
  // Later turns and tip crossings do not depend on a lock deflection.
  // Without a ready release table, use their independence to hide probe
  // latency. Otherwise start the more expensive locked positions first.
  if(dimensions&&!release){
   const locked=new Set(fixationTurns(q,dimensions));
   for(let i=0;i<samples.length;i++)if(!ready.has(i)&&!locked.has(poses[i])){ready.add(i);yield i;}
  }
  if(release){
   latch=release;
   for(const {turns,deflection} of latch.checks){
    const index=poses.indexOf(turns);
    if(ready.has(index))continue;
    samples[index].deflection=deflection;
    ready.add(index);yield index;
   }
  }else if(dimensions){
   const probe=ridge?checkDetentSteps(q,onProgress):checkLatchSteps(q,onProgress);
   try{
    for(let step=probe.next();;step=probe.next()){
     if(step.done){latch=rememberFixation(q,dimensions,step.value);break;}
     const {turns,deflection}=step.value,index=poses.indexOf(turns);
     if(index<0||!Number.isFinite(deflection)||deflection<0)throw Error('固定用の解除量を確認できませんでした');
     samples[index].deflection=deflection;
     ready.add(index);yield index;
    }
   }finally{probe.return();}
  }
  for(let i=0;i<samples.length;i++)if(!ready.has(i))yield i;
  if(latch){
   onProgress?.({stage:'固定用の受けを確認しています'});
   latch.actualReceiver=ridge?checkDetentReceiver(lid,q,latch):checkLatchStopReceiver(lid,q,latch);
  }
  prepared=true;
 }
 // Serial execution and a partially unavailable pool both drain the same
 // probes. Even an early or incomplete reply cannot mark this joint verified.
 const preparation=prepare();let checks;
 try{
  checks=yield {type:'coilMotion',body,lid,q,seating,samples,preparation,compactBrep,readyRelease:!!release};
  finishCadSteps(preparation);
  if(!prepared)throw Error('開閉の検査が完了していません');
 }finally{preparation.return();}
 if(checks===undefined)checks=runCoilMotionSamples(body,lid,q,seating,samples,onProgress);
 if(!Array.isArray(checks)||checks.length!==samples.length)throw Error('開閉の検査結果が不足しています');
 for(const [i,sample] of samples.entries())validateCoilMotionCheck(checks[i],sample,q);
 if(seating){
  const {tighteningOverlap,...opening}=checks[seatIndex];
  seating.tighteningOverlap=tighteningOverlap;checks[seatIndex]=opening;
 }
 return {checks,checkedTurns:Math.max(...poses),status:'clear',sampled:true,...(stop?{stop}:{}),...(seating?{seating}:{}),...(latch?{latch}:{})};
}

function besideBody(body,lid,transform){
 const flipped=lid.clone().rotate(180,[0,0,0],[1,0,0]),bodyBox=body.boundingBox,lidBox=flipped.boundingBox;
 try{
  const [bodyLo,bodyHi]=bodyBox.bounds,[lidLo,lidHi]=lidBox.bounds;
  const shift=[bodyHi[0]+5-lidLo[0],(bodyLo[1]+bodyHi[1]-lidLo[1]-lidHi[1])/2,-lidLo[2]];
  transform?.makeRotationX(Math.PI).setPosition(...shift);
  return flipped.translate(shift);
 }finally{flipped.delete();bodyBox.delete();lidBox.delete();}
}
function placementFrame(q){
 const z=new THREE.Vector3(0,0,1),direction=new THREE.Vector3(...q.axis),angle=z.angleTo(direction),axis=z.clone().cross(direction);
 if(axis.lengthSq()<1e-12)axis.set(1,0,0);
 axis.normalize();
 return {axis,angle,matrix:new THREE.Matrix4().makeRotationAxis(axis,angle).setPosition(...q.origin)};
}
function place(shape,q,matrix){
 const {axis,angle,matrix:frame}=placementFrame(q);
 matrix.premultiply(frame);
 return shape.clone().rotate(angle*180/Math.PI,[0,0,0],axis.toArray()).translate(q.origin);
}
// Send only rigid transforms to the view. A pose switch does not need a new
// model or inspection. Derive the flat layout from the same native bounds
// that will be used for OK, including arbitrary cylinder axes.
function previewFrames(cached,display,q,beside){
 const bed=new THREE.Matrix4().makeTranslation(q.origin[0],q.origin[1],0);
 const closed=placementFrame(q).matrix;
 if(!cached.previewFrames){
  const [body,lid]=cached.parts;
  const flatLid=new THREE.Matrix4();
  if(beside)flatLid.copy(display.matrices[1]);
  else{
   besideBody(body,lid,flatLid).delete();
   flatLid.premultiply(bed);
  }
  let flipped=flatLid;
  if(Math.hypot(q.axis[0],q.axis[1])>1e-12||q.axis[2]<0){
   const placed=beside?place(body,q,new THREE.Matrix4()):display.placed[0];
   try{
    flipped=new THREE.Matrix4();
    besideBody(placed,lid,flipped).delete();
   }finally{if(beside)placed.delete();}
  }
  cached.previewFrames={bed:bed.toArray(),closed:closed.toArray(),flatLid:flatLid.toArray(),flipped:flipped.toArray()};
 }
 return {...cached.previewFrames,source:display.matrices.map(m=>m.toArray())};
}
function disposeDisplay(display){display?.placed.forEach(s=>s.delete());}
function placedPair(cached,q,p,opening,onProgress){
 const pose=p.jointPose||'閉じた状態',beside=pose==='分けて並べる';
 if(!opening&&!beside&&pose!=='閉じた状態'&&pose!=='1回転開く')throw Error('表示する姿勢を選択してください');
 const turns=opening?.turns??(pose==='1回転開く'?1:0);
 const key=JSON.stringify([beside,turns,!!p.flipLidToGrid]);
 if(cached.display?.key===key){
  onProgress?.({stage:'配置済みの本体と蓋を再利用しています',reusedCoilPlacement:true});
  return cached.display;
 }
 onProgress?.({stage:'本体と蓋を配置しています'});
 const [body,lid]=cached.parts,placed=[],matrices=[new THREE.Matrix4(),new THREE.Matrix4()];
 const frame=beside?{axis:[0,0,1],origin:[q.origin[0],q.origin[1],0]}:q;
 let moved;
 try{
  placed.push(place(body,frame,matrices[0]));
  if(p.flipLidToGrid)placed.push(besideBody(placed[0],lid,matrices[1]));
  else{
   if(beside)moved=besideBody(body,lid,matrices[1]);
   else if(turns){
    moved=screwLidPose(lid,q,turns);
    matrices[1].makeRotationZ((q.leftHand?-1:1)*turns*2*Math.PI).setPosition(0,0,turns*q.pitch);
   }
   placed.push(place(moved||lid,frame,matrices[1]));
  }
  disposeDisplay(cached.display);
  return cached.display={key,placed,matrices,slots:[{},{}]};
 }catch(error){placed.forEach(s=>s.delete());throw error;}
 finally{moved?.delete();}
}
// Cache closed geometry separately from verification. Preview never promotes
// an unverified pair; apply and replay must finish the native motion checks.
const coreJointCache=new Map(),jointCache=new Map();
function cacheJoint(cache,key,value,limit){cache.set(key,value);if(cache.size>limit){const first=cache.keys().next().value;const old=cache.get(first);disposeDisplay(old.display);old.parts.forEach(shape=>shape.delete());cache.delete(first);}}
function coilCoreKey(q){const {verifyMotion,autoFillet,filletBodyBottom,filletLidTop,filletVertical,requestedFilletRadius,requestedVerticalFilletRadius,requestedCapFilletRadius,filletRadius,capFilletReason,fillet,notes,...geometry}=q;return JSON.stringify(geometry);}

function* closedCoilJointSteps(q,onProgress,preview){
 const key=JSON.stringify(q);let cached=jointCache.get(key);
 if(typeof Worker!=='undefined'&&cached?.analysis.motion.status!=='clear'){
  const dimensions=q.jointLatch?(q.latchStyle==='ridge'?detentDimensions(q):latchDimensions(q)):null;
  yield {type:'coilBegin',q,dimensions};
 }
 if(!cached){
  const coreKey=coilCoreKey(q);let core=coreJointCache.get(coreKey);
  if(!core){core={};core.parts=yield* localParts(q,onProgress,core);cacheJoint(coreJointCache,coreKey,core,2);}else onProgress?.({stage:'コイルと爪の形状を再利用しています'});
  // Fillet diagnostics extend the analysis, but are not input to the next motion request.
  const motionInput=q.autoFillet&&preview?{...q,notes:[...q.notes]}:q;
  let parts,templates;
  if(q.autoFillet){onProgress?.({stage:'本体と蓋の外側の角を丸めています'});const rounded=filletCoilExteriors(core.parts[0],core.parts[1],q,core.templates,onProgress);parts=rounded.parts;templates=rounded.templates;q.fillet=rounded.analysis;if(q.filletBodyBottom||q.filletLidTop){if(rounded.analysis.capRadius<.05)q.notes.push('端面は丸められませんでした');else if(rounded.analysis.capRadius<q.filletRadius-1e-8)q.notes.push('端面のフィレット半径 '+q.filletRadius.toFixed(2)+' → '+rounded.analysis.capRadius.toFixed(2)+' mm');}if(q.profile&&q.filletVertical){if(rounded.analysis.verticalRadius>=.05){if(rounded.analysis.verticalRadius<q.requestedVerticalFilletRadius-1e-8)q.notes.push('縦角のフィレット半径 '+q.requestedVerticalFilletRadius.toFixed(2)+' → '+rounded.analysis.verticalRadius.toFixed(2)+' mm');}else q.notes.push('縦の角は丸められませんでした');}}
  else parts=core.parts.map(shape=>shape.clone());
  const motion=q.verifyMotion?{status:'pending',checks:[],checkedTurns:0}:
   {status:'skipped',reason:'no-lock',checks:[],checkedTurns:0,sampled:false};
  templates??=(core.templates??={items:[]});
  cached={parts,templates,analysis:{...q,motion}};cacheJoint(jointCache,key,cached,4);
  if((preview||q.jointLatch)&&q.verifyMotion&&typeof Worker!=='undefined'){
   const dimensions=q.jointLatch?(q.latchStyle==='ridge'?detentDimensions(q):latchDimensions(q)):null;
   yield {type:'coilWarm',q:motionInput,dimensions,body:parts[0],lid:parts[1],compactBrep};
  }
 }else if(preview&&q.jointLatch&&cached.analysis.motion.status==='pending'&&typeof Worker!=='undefined'){
  // Editing a cancelled preview can recover both solids while the earlier
  // workers are already gone. Reattach to the current deflection pages.
  const dimensions=q.latchStyle==='ridge'?detentDimensions(q):latchDimensions(q);
  yield {type:'coilWarm',q,dimensions,body:cached.parts[0],lid:cached.parts[1],compactBrep};
 }
 if(!preview&&q.verifyMotion&&cached.analysis.motion.status!=='clear')cached.analysis.motion=yield* checkMotionSteps(cached.parts[0],cached.parts[1],q,onProgress);
 return cached;
}
// Called after both outputs have passed the current operation's inspections.
// Reopening the pair must still check any lock against the actual receiver.
export function* archiveCoilJoint(analysis,onProgress){
 if(!hasCoilArchive())return;
 const {motion,...q}=analysis;
 if(motion?.status!=='clear'&&!(motion?.status==='skipped'&&!q.verifyMotion))return;
 const core=coreJointCache.get(coilCoreKey(q));
 if(!core)return;
 const finishes=core.templates?.targets?.map(t=>t?.finish);
 if(core.archived&&!core.templates?.repair&&!finishes?.some(f=>f?.dirty))return;
 let parts;
 try{
  const pair=packCoilPair(core.parts[0],core.parts[1],compactBrep);
  if(!pair)return;
  parts=[pair.body,pair.lid];
 }
 catch(e){if(e instanceof WebAssembly.RuntimeError)throw e;return;}
 core.archived=yield {type:'coilArchiveWrite',key:coilPairSignature(q),parts,meshes:core.templates?.items,finishes};
 if(core.archived&&core.templates){
  core.templates.repair=false;
  finishes?.forEach(f=>{if(f)f.dirty=false;});
 }
 if(core.archived)onProgress?.({stage:'接合部の形状をブラウザーに保存しました',coilArchive:'stored'});
}

export function makeCoilJoint(base,p,onProgress,options={}){return finishCadSteps(makeCoilJointSteps(base,p,onProgress,options));}
export function* makeCoilJointSteps(base,p,onProgress,{preview=false,preferredAxis,inspectOnly=false}={}){
 const q=resolveCoilJoint(coilJointInfo(base,p,preferredAxis),p),opening=p.jointPose==='開閉スライダー'?coilOpening(q,preview?0:p.jointOpenTurns??0):null;if(opening&&p.flipLidToGrid)throw Error('開閉スライダーでは蓋を逆さに置けません。表示姿勢を変更してください');
 if(preview)onProgress?.({stage:'コイルの簡易形状を表示しています',coilDraft:q});
 const cached=yield* closedCoilJointSteps(q,onProgress,preview);
 if(inspectOnly)return {analysis:structuredClone(cached.analysis)};
 const display=placedPair(cached,q,p,opening,onProgress);
 return {parts:display.placed.map(s=>s.clone()),analysis:structuredClone(cached.analysis),
  displaySlots:display.slots,matrices:display.matrices,templates:cached.templates,
  viewFrames:preview&&p.previewPlacement?previewFrames(cached,display,q,p.jointPose==='分けて並べる'):undefined};
}

// Keep the closed pair's absolute thread phase and the original claw phase.
// Regenerating at a lower split would change their relative orientation.
export function makeCoilTestPiece(base,p,onProgress,options={}){return finishCadSteps(makeCoilTestPieceSteps(base,p,onProgress,options));}
export function* makeCoilTestPieceSteps(base,p,onProgress,{preview=false,preferredAxis}={}){
 const q=resolveCoilJoint(coilJointInfo(base,p,preferredAxis),p),cached=yield* closedCoilJointSteps(q,onProgress,preview),bodyLow=Math.max(0,q.split-q.minimumSplit),lidTop=Math.min(q.height,q.split+q.minimumLidHeight),span=(q.outerRadius||q.radius)+1;
 const crop=(shape,low,high)=>{const tool=R.makeBox([-span,-span,low],[span,span,high]);try{return shape.intersect(tool);}finally{tool.delete();}};
 const closeHole=(shape,radius,z,height)=>{const disk=R.makeCylinder(radius,height,[0,0,z]);try{const joined=fuseSolid(shape,disk);if(!valid(joined)){joined.delete();throw Error('試し刷り用の底板を正常に作れませんでした');}return joined;}finally{disk.delete();}};
 let body,lid,placedBody,placedLid;
 try{
  onProgress?.({stage:'接合部分を残して試し刷り用に短くしています'});
  body=crop(cached.parts[0],bodyLow,q.height+1);if(bodyLow>1e-6){const next=closeHole(body,q.innerRadius+.05,bodyLow,q.wall+.01);body.delete();body=next;}
  lid=crop(cached.parts[1],q.split+q.seam-.1,lidTop);if(lidTop<q.height-1e-6){const next=closeHole(lid,q.boreRadius+.05,lidTop-q.wall-.01,q.wall+.01);lid.delete();lid=next;}
  const originalVolumes={body:R.measureVolume(cached.parts[0]),lid:R.measureVolume(cached.parts[1])},testVolumes={body:R.measureVolume(body),lid:R.measureVolume(lid)};originalVolumes.total=originalVolumes.body+originalVolumes.lid;testVolumes.total=testVolumes.body+testVolumes.lid;
  placedBody=body.clone().translate([0,0,-bodyLow]);placedLid=besideBody(placedBody,lid);
  const bodyBox=placedBody.boundingBox,lidBox=placedLid.boundingBox,flipped=lid.clone().rotate(180,[0,0,0],[1,0,0]),flipBox=flipped.boundingBox;
  let testPiece;
  try{const [bl,bh]=bodyBox.bounds,[ll,lh]=lidBox.bounds,[fl]=flipBox.bounds;testPiece={bodyLow,lidTop,bodyHeight:bh[2]-bl[2],lidHeight:lh[2]-ll[2],floorThickness:q.wall,spacing:ll[0]-bh[0],bodyTranslation:[0,0,-bodyLow],lidRotation:180,lidTranslation:ll.map((v,i)=>v-fl[i]),originalVolumes,testVolumes,originalVolume:originalVolumes.total,testVolume:testVolumes.total,savedPercent:100*(1-testVolumes.total/originalVolumes.total)};}finally{bodyBox.delete();lidBox.delete();flipBox.delete();flipped.delete();}
  return {parts:[placedBody,placedLid],analysis:{...structuredClone(cached.analysis),testPiece}};
 }catch(error){placedBody?.delete();placedLid?.delete();throw error;}finally{body?.delete();lid?.delete();}
}
