import {inspectPinch} from './pinch-cad.js';
import {makeGasket} from './gasket-solid.js';
import {makeGears} from './gear-solid.js';
import {surfaceRelief} from './surface-relief.js';
import {ellipseInFrame,wholeEllipse} from './sketch-ellipse.js';
import {minimumConnectedLayout} from './rib-layout-minimum.js';
import {reprintLayoutInput} from './rib-layout-reprint.js';
import {followLayoutReferences,suggestLayoutPinRepair} from './rib-layout-follow.js';
import {inheritLayoutSources,layoutSourceFeatures} from './rib-layout-inheritance.js';
import {makeRibAutoLayout,compareRibLayouts,animateRibLayout} from './rib-auto-layout-native.js';
import {compareRibStructures} from './reinforcement-rib-structures.js';
import {followRibReferences} from './reinforcement-rib-follow.js';
import {validateRibFeedback} from './reinforcement-rib-feedback-native.js';
import {makeLocalRibCoupon,suggestRibReduction,ribRemovalAnimation} from './reinforcement-rib-production.js';
import {suggestRibRepairs} from './reinforcement-rib-repairs.js';
import {prepareRibBatch} from './reinforcement-rib-batch.js';
import {makeRibCoupons} from './reinforcement-rib-coupons.js';
import {ribShapeLevels} from './reinforcement-rib-layout.js';
import {reinforcementRibSettings} from './reinforcement-rib-settings.js';
import {liveLinkedCopies,resolveLinkedCopies} from './linked-copies.js';
import {placedLinkedShape,linkedCopyOperation} from './linked-copies-kernel.js';
import {makeFitCoupons} from './fit-coupons.js';
import {volumeParts} from './volume-colors.js';
import {makeSculptSolid,sculptPreview} from './sculpt-solid.js';
import {fullDetail,detailedFeature} from './organic-high-detail.js';
import {transferPigments} from './organic-original.js';
import {paintResult} from './organic-pigments.js';
import {makeOrganic,previewOrganic} from './organic-tooling.js';
import {probeSupports} from './organic-probe.js';
import {bodyAppearances} from './body-appearance.js';
import {volumeColorTransfer} from './volume-color-kernel.js';
import {nativeExtrusionProbe} from './native-extrusion-probe.js';
import {ellipticalRing} from './elliptical-ring.js';
import {validateCountersink,countersinkSection} from './countersink.js';
import {validateCounterbore} from './counterbore.js';
import {solidBoundaryInfo} from './solid-boundary-info.js';
import {refreshSolidBoundaryBundle} from './solid-boundary-links.js';
import {modelSketchBoundaries} from './sketch-boundary-model.js';
import {requireMaterialRemoval} from './cut-result.js';
import {withFailureDiagnostics,invalidResultError} from './cad-failure-diagnostics.js';
import {inspectInteriorEdges} from './interior-edge-selection.js';
import {makeStorageTray,makeDovetail,checkMotion,motionSettings,planarContact} from './part-workshop.js';
import {makeRatchetMechanism} from './ratchet-mechanism.js';
import {makeOffsetHinge,supportsHingeContact} from './offset-hinge.js';
import {hingePrintCheck} from './offset-hinge-print.js';
import {makeHoneycomb,honeycombBodyInfo} from './honeycomb-solid.js';
import {makeSupportContactTrials} from './print-support-contact-trials.js';
import {enclosureHistoryBody} from './enclosure-history-body.js';
import {assemblyLinks,assemblyTargets,copiedAssemblyLinks} from './assembly-state.js';
import {assemblyReference,assemblyPlan} from './assembly-mate.js';
import {inspectRoute} from './assembly-route.js';
import {inspectAssemblyClearances,inspectAssemblyContact} from './assembly-contact.js';
import {printSupportSteps,validatePrintSupport} from './print-support.js';
import {supportOverlapVolume} from './print-support-boolean.js';
import {listSupportHoleOpenings} from './print-support-hole-protection.js';
import {finishCadSteps} from './cad-steps.js';
import {gapRepairSpec} from './geometry-gap-repair.js';
import {healthBudget,inspectShapeHealth,inspectOperationHealth,inspectGeometryHealth,diagnoseOutputHealth} from './geometry-health.js';
import {historyStlFindings,traceGeometryHistory} from './geometry-history-trace.js';
import {inspectStlMesh} from './stl-mesh-health.js';
import {inspectCadStl} from './stl-cad-inspection.js';
import {rebuild} from './geometry.js';
import {cadPosition} from './cad-coordinates.js';
import {MODEL_PRECISION,isContactDistance} from './model-precision.js';
import {resolveContactMove} from './native-contact-move.js';
import {repairProjectDisplay} from './project-display-repair.js';
import {mirrorSolids} from './solid-mirror.js';
import {verifiedCadMesh} from './verified-cad-mesh.js';
import {exportSelectionTemplate,importSelectionTemplate} from './selection-template-kernel.js';
import {prepareExactExtrusion} from './exact-extrusion-preview.js';
import {inspectBodyComponents,resizeBodies,compareBodyShapes} from './model-tool-geometry.js';
import {selectedProfilePlanarFaces} from './cad-planar-face.js';
import {exactGapExtrusion} from './extrusion-gap-cad.js';
import {extrusionJoinInfo,extrusionJoinContacts} from './extrusion-join-info.js';
import {canInspectExtrusionJoins,assertExtrusionJoinContacts,extrusionJoinConnectionPath} from './extrusion-join-selection.js';
import {circularPatternSpacing} from './circular-pattern-spacing.js';
import {threadCylinderInfo,followsTranslatedBore} from './thread-cylinder.js';
import {chamferScrewTip,freeScrewBlank,freeScrewThread} from './free-screw.js';
import {freeHexNutSettings,freeScrewSettings,screwWorldZ} from './free-screw-settings.js';
import {freeScrewFitSection} from './free-screw-fit.js';
import {reinforcementRibMesh} from './reinforcement-rib-mesh.js';
import {makeReinforcementRib,suggestReinforcementRibs} from './reinforcement-rib.js';
import {findNutPocketFace,findNutPocketOpening,makeNutPocket,nutPocketOpenings} from './nut-pocket.js';
import {newPocketNut,nutPocketSource} from './nut-pocket-settings.js';
import {makeHexNut,makeThreadMate} from './thread-mate.js';
import {circularRing} from './circular-ring.js';
import {matchingExtrusionWall} from './extrusion-circular-walls.js';
import {cutEntryTool} from './cut-entry.js';
import {fillThinSource,thinSourceFillEnabled} from './thin-source-fill.js';
import {validateThinFloor} from './thin-floor.js';
import {draftWithThinFloor} from './thin-floor-cad.js';
import {makeBossFitTest} from './boss-fit-test.js';
import {makeBallJoint,ballJointInfo} from './ball-joint.js';
import {makeCylinderHinge,cylinderHingeInfo,makeCylinderHolderTest} from './cylinder-hinge.js';
import {makeBossJoint} from './boss-joint.js';
import {makeSimpleBoss} from './simple-boss.js';
import {makeQrCode} from './qr-code-solid.js';
import {makeSlideLid} from './slide-lid.js';
import {makeSlideLidTrials} from './slide-lid-trials.js';
import {planPrintLayout,planPrintPlates,printLayoutBounds,printPlacementMatrix,validatePrintPlan} from './print-layout.js';
import {makeSnapLid,snapLidInfo} from './snap-lid.js';
import {makeSnapSamples} from './snap-lid-samples.js';
import {makeSnapRim} from './snap-lid-rim.js';
import {svgCylinderInfo,wrapSvgSolid} from './svg-wrap.js';
import {allExtrusionTargets,multipleExtrusionTargets,extrusionTargetEntries,batchExtrusionFeature} from './extrusion-targets.js';
import {validateTaperAngle,validateTaperOptions} from './taper.js';
import {validateExtrusionSymmetry} from './extrusion-symmetry.js';
import {draftExtrusion} from './extrusion-taper.js';
import {cutWithClearance} from './cut-clearance.js';
import {barrierExtrusion} from './extrusion-barrier.js';
import {measurePhase} from './phase-timings.js';
import {validateExtrusionBarrier} from './extrusion-barrier-options.js';
import {encloseParts} from './enclose.js';
import {inspectEnclosureHinge} from './enclosure-hinge-inspection.js';
import {patternSolids} from './pattern-solids.js';
import {patternCavityEntries} from './pattern-cavity-selection.js';
import {hybridPattern,hybridCircularPattern} from './pattern-hybrid.js';
import {fuseSolid,fuseSolids} from './solid-fuse.js';
import {splitSolidSections} from './solid-section-split.js';
import {filletSolid,planPartialFillet,prepareFilletRadiusTrial} from './solid-fillet.js';
import {searchFilletRadius} from './fillet-radius-search.js';
import {remapFilletEdges,filletPlaneExists} from './fillet-reference-remap.js';
import {drawingThreadEntries,drawingThreadShaftEntries} from './drawing-thread-geometry.js';
import {isFilletBodySuppressed} from './fillet-state.js';
import {chamferSolid} from './solid-chamfer.js';
import {cadMesh} from './cad-mesh.js';
import {batchedDisplayMesh} from './stl-cad-mesh.js';
import {checkFitSurface} from './fit-series-shapes.js';
import {insertCavity} from './embed-solid.js';
import {buildCable} from './route-solid.js';
import {makeSprues} from './sprue.js';
import {compensateBed} from './first-layer.js';
import {divideForBed} from './plate-split.js';
import {inspectSequence} from './sequence-cad.js';
import {protectChanges} from './protected-zone.js';
import {motionRelief} from './motion-relief.js';
import {trialOperation} from './trial-geometry.js';
import {measureRules} from './trial-metrology.js';
import {makeTSlotFrame} from './t-slot-frame-cad.js';
import {measureFrameBox,measureFrameGeometry} from './t-slot-frame.js';
import {compactPlacementBrep,placedCadMesh,rememberPlacementMesh,rigidMove} from './placement-mesh.js';
import {cadPlanarFaceIds} from './cad-topology.js';
import {acceptCoilMesh,placeCoilMesh,rememberCoilMesh,checkedCoilMesh} from './coil-display.js';
import {printSupportExportMesh} from './print-support-export-mesh.js';
import {createPrintSupportCache} from './print-support-cache.js';
import {contactRoleSettings} from './print-support-contact-settings.js';
import {savedSupportPackage} from './print-support-saved-export.js';
import {inspectPrintSupportPackage} from './print-support-preflight.js';
import {inspectSupportRemoval} from './print-support-removal.js';
import {hingeGuards} from './print-support-hinge-guards.js';
import {inspectSupportRemovalSections} from './print-support-removal-order.js';
import {inspectRemovalPath} from './print-support-removal-path.js';
import {proposeSupportCuts} from './print-support-cut-proposals.js';
import {supportCoupon} from './print-support-coupon.js';
import {inspectSupportSlicePaths} from './print-support-slice-paths.js';
import {resolveSupportFaces,supportSelectedFaceMeshes} from './print-support-faces.js';
import {meshBrep,savedBodyMeshes} from './cad-output-mesh.js';
import {currentBodyMeshRecords,threadDisplayForOperation} from './mesh-quality.js';
import {serializeCadShape,serializeWithoutMesh,compactBrep} from './cad-serialization.js';
import {overlappingProfileSolid,validateExtrusionOverlap} from './extrusion-overlap.js';
import {validateProfileOffset} from './offset-extrusion.js';
import {offsetExtrusionSolid} from './offset-extrusion-kernel.js';
import {selectedProfileFaces} from './sketch-solid-profile.js';
import {refreshPartitionRegion} from './partition-history.js';
import {snapGridCellProfile} from './grid-cell-profile.js';
import {orthographicProjection} from './orthographic.js';
import {createProjectionMemo} from './drawing-projection-groups.js';
import {drawingThreadBodies} from './drawing-pipe-threads.js';
import {trimSurface,surfaceTrimTool} from './trim-surface.js';
import {trimInterior} from './trim-interior.js';
import {makePipe} from './pipe.js';
import {copiedThreadSource} from './thread-source.js';
import {throughDepth} from './extrusion-extent.js';
import {depthToFacePlane} from './extrusion-face-target.js';
import {clipExtrusionAtSolids,contactSearchDistance} from './extrude-to-solid.js';
import {bodyRevolution} from './body-revolution.js';
import {cutRevolvedSolid} from './revolved-cut.js';
import {coaxialSweepPlan} from './body-revolution-history.js';
import {orthogonalProfileSweepPlan,orthogonalProfileSweep} from './orthogonal-profile-revolution.js';
import {orthogonalRoundedSweep} from './orthogonal-rounded-revolution.js';
import {replayHistory,replayHistorySteps} from './history-replay.js';
import {vertexBounds} from './template-placement.js';
import {localKernelHistory} from './kernel-scope.js';
import {cachedBody,rememberBody,bodyProjectionKey,bodyScan} from './body-cache.js';
import {makeCoilJointSteps,makeCoilTestPieceSteps,coilJointInfo,archiveCoilJoint} from './coil-joint.js';
import {coilOnRim} from './coil-on-rim.js';
import {fuseThread} from './thread-fuse.js';
import {nominalMaleThread} from './nominal-male-thread.js';
import {pipeProfile} from './pipe-thread.js';
import {pipeThreadShape} from './pipe-thread-shape.js';
import {threadClearanceShape} from './thread-clearance.js';
import {threadSource,threadPullSpec,allThreadPullSpec} from './thread-pull.js';
import {threadRidgeProfile} from './metric-thread-profile.js';
import {shellBody,shellDecoratedBody} from './shell.js';
import {nativeSketchFeature,nativeRingSegments} from './native-sketch-arcs.js';
import {legacyArcBody} from './legacy-arc-body.js';
import {decoratedShellHistory,shellExtrusionIndex} from './shell-decoration.js';
import {shellJoinedExtrusion} from './shell-extrusion.js';
import {coaxialCircularLoftInfo,makeCoaxialCircularLoft} from './circular-loft.js';
import {makeFormSolid} from './form-solid.js';
import {makeFormWall,searchFormWalls} from './form-wall.js';
import {compareFormSilhouette,formSilhouette} from './form-silhouette.js';
import {pullFaces,selectedCadFaces} from './face-pull.js';
import * as THREE from 'three';
import * as R from 'replicad';
import {sketchPoints,planeCoordinates,thinShapes,regionFaceGeometry} from './regions.js';
import {basisFor,worldPoint} from './frames.js';
function threadHelix(pitch,length,radius,leftHand){
 const parts=[],edges=[];try{for(let z=0;z<length-1e-8;z+=pitch){const part=R.makeHelix(pitch,Math.min(pitch,length-z),radius,undefined,undefined,leftHand).translate([0,0,z]);parts.push(part);edges.push(...part.edges);}return R.assembleWire(edges);}finally{for(const edge of edges)edge.delete();for(const part of parts)part.delete();}
}
function regionWire(r,points,hole=false){let ring=points.length>2&&Math.hypot(points[0][0]-points.at(-1)[0],points[0][1]-points.at(-1)[1])<1e-7?points.slice(0,-1):points;const area=ps=>ps.reduce((sum,p,i)=>sum+p[0]*ps[(i+1)%ps.length][1]-ps[(i+1)%ps.length][0]*p[1],0);if(hole&&area(r.outer)*area(ring)>0)ring=[...ring].reverse();const exact=wholeEllipse(r.ellipses,ring),circle=!exact&&circularRing(ring);if(circle){const edge=R.makeCircle(circle.radius,worldPoint(r,circle.center).toArray(),basisFor(r).n.multiplyScalar(circle.sign).toArray());try{return R.assembleWire([edge]);}finally{edge.delete();}}const ellipse=exact||ellipticalRing(ring);if(ellipse){const basis=basisFor(r),xDir=basis.u.clone().multiplyScalar(Math.cos(ellipse.angle)).addScaledVector(basis.v,Math.sin(ellipse.angle)),edge=R.makeEllipse(ellipse.major,ellipse.minor,worldPoint(r,ellipse.center).toArray(),basis.n.multiplyScalar(ellipse.sign).toArray(),xDir.toArray());try{return R.assembleWire([edge]);}finally{edge.delete();}}const edges=nativeRingSegments(ring,r._nativeArcSources).map(({a,via,b})=>via?R.makeThreePointArc(worldPoint(r,a).toArray(),worldPoint(r,via).toArray(),worldPoint(r,b).toArray()):R.makeLine(worldPoint(r,a).toArray(),worldPoint(r,b).toArray()));try{return R.assembleWire(edges);}finally{for(const edge of edges)edge.delete();}}
export function profileSketch(r){const w=regionWire(r,r.outer),s=new R.Sketch(w,{defaultDirection:basisFor(r).n.toArray()});if(r.holes.length)s.baseFace=R.makeFace(w,r.holes.map(h=>regionWire(r,h,true)));return s;}
function profileFace(r){
 const wires=[regionWire(r,r.outer),...r.holes.map(h=>regionWire(r,h,true))];
 try{return R.makeFace(wires[0],wires.slice(1));}finally{wires.forEach(w=>w.delete());}
}
export function commandProfileFaces(region,bodies){return selectedProfileFaces(region,bodies,profileFace);}
export function resolveHistoryPartition(region,features){
 const bodies=kernelBodies(features),meshes=[];
 try{
  for(const id of region.overlapTargets||[]){const body=bodies.get(id);if(!body)continue;const data=body.mesh({tolerance:.02,angularTolerance:.1}),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(data.vertices,3));g.setIndex(data.triangles);const mesh=new THREE.Mesh(g);mesh.userData.bodyId=id;meshes.push(mesh);}
  return refreshPartitionRegion(region,meshes);
 }finally{meshes.forEach(m=>{m.geometry.dispose();m.material.dispose();});for(const body of bodies.values())body.delete();}
}
function selectedProfileLoft(regions,bodies){
 const faces=[],wires=[];let shape;
 try{
  for(const r of regions){const selected=commandProfileFaces(r,bodies);faces.push(...selected);if(selected.length!==1)throw Error('ロフトの断面は1つのつながった領域を選択してください');}
  const rings=faces.map(face=>[face.clone().outerWire(),...face.clone().innerWires()]);rings.forEach(r=>wires.push(...r));
  if(rings.some(r=>r.length!==rings[0].length))throw Error('ロフトの各断面の穴の数をそろえてください');
  shape=R.loft(rings.map(r=>r[0]));
  for(let i=1;i<rings[0].length;i++){
   const hole=R.loft(rings.map(r=>r[i]));try{const next=shape.cut(hole);shape.delete();shape=next;}finally{hole.delete();}
  }
  const result=shape;shape=null;return result;
 }finally{shape?.delete();wires.forEach(w=>w.delete());faces.forEach(f=>f.delete());}
}
function circularLoftInfoForBody(features,target){
 let info=null;
 for(const feature of features){
  const output=(feature.cadResult?.outputs||feature.outputs)?.some(item=>item.id===target);
  if(!output)continue;
  if(feature.spec?.type==='loft')info=coaxialCircularLoftInfo(feature.spec.sections);
  else if(feature.spec?.type!=='join'||feature.spec.target!==target)info=null;
 }
 return info;
}
function extrudeProfile(r,depth){
 const outer=regionWire(r,r.outer),holes=r.holes.map(h=>regionWire(r,h,true));let face,vector;
 try{face=R.makeFace(outer,holes);vector=new R.Vector(basisFor(r).n.multiplyScalar(depth).toArray());return R.basicFaceExtrusion(face,vector);}finally{vector?.delete();face?.delete();outer.delete();for(const hole of holes)hole.delete();}
}
function extrudeCadFaceThin(face,region,depth,wall,side,skipHoleWalls=false){
 const outward=side==='outside'?wall:side==='center'?wall/2:0;
 const inward=side==='inside'?wall:side==='center'?wall/2:0;
 const resources=[],parts=[];
 const hold=shape=>(resources.push(shape),shape);
 const normal=basisFor(region).n.toArray();
 const planePosition=wire=>{
  const point=wire.startPoint;
  try{return point.toTuple().reduce((sum,value,i)=>sum+value*normal[i],0);}
  finally{point.delete();}
 };
 const offset=(wire,distance)=>{
  if(!distance)return wire;
  const sourcePlane=planePosition(wire),sourceArea=faceArea(wire),epsilon=Math.max(1e-7,sourceArea*1e-9);
  // Offset signs depend on the native wire orientation, including hole wires.
  // Interpret positive as increasing enclosed area, regardless of that winding.
  for(const signed of [distance,-distance]){
   const input=wire.clone();let shifted;
   try{
    shifted=input.offset2D(signed,'intersection');
    if((faceArea(shifted)-sourceArea)*Math.sign(distance)<=epsilon)continue;
    // OCCT can drop a wire's Location during offset after a face fuse.
    const correction=sourcePlane-planePosition(shifted);
    if(Math.abs(correction)>1e-7)shifted=shifted.translate(normal.map(value=>value*correction));
    const result=hold(shifted);shifted=null;return result;
   }catch(error){if(error instanceof WebAssembly.RuntimeError||/indirect call to null|null function|memory access out of bounds|unreachable|table index|function signature mismatch|aborted|RuntimeError/i.test(error?.message||''))throw error;}
   finally{input.delete();shifted?.delete();}
  }
  throw Error('この壁厚では有効な薄い押し出しを作れません。壁厚を小さくしてください');
 };
 const faceArea=wire=>{const planar=R.makeFace(wire);try{return R.measureArea(planar);}finally{planar.delete();}};
 const addBand=(outer,inner)=>{
  const expected=Math.abs(faceArea(outer)-faceArea(inner));
  let band;
  for(const reversed of [false,true]){
   const hole=reversed?inner.flipOrientation():inner.clone();
   let candidate,check,accepted=false;
   try{
    candidate=R.makeFace(outer,[hole]);
    check=new (R.getOC().BRepCheck_Analyzer)(candidate.wrapped,true,false);
    const tolerance=Math.max(1e-5,expected*1e-5);
    // An inward ellipse offset can leave the planar wire without a
    // consistent face parameterization. Repair only a matching annulus,
    // then require the same validity and area checks as for any other band.
    if(region.ellipses?.length&&!check.IsValid()&&Math.abs(R.measureArea(candidate)-expected)<=tolerance){
     const fix=new (R.getOC().ShapeFix_Face)(candidate.wrapped);
     try{
      fix.Perform();
      const repaired=new R.Face(fix.Face());
      check.delete();check=null;candidate.delete();candidate=repaired;
      check=new (R.getOC().BRepCheck_Analyzer)(candidate.wrapped,true,false);
     }finally{fix.delete();}
    }
    if(check.IsValid()&&Math.abs(R.measureArea(candidate)-expected)<=tolerance){hold(hole);band=hold(candidate);accepted=true;}
   }finally{check?.delete();if(!accepted){candidate?.delete();hole.delete();}}
   if(band)break;
  }
  if(!band)throw Error('この壁厚では有効な薄い押し出しを作れません。壁厚を小さくしてください');
  const vector=hold(new R.Vector(normal.map(value=>value*depth)));
  parts.push(R.basicFaceExtrusion(band,vector));
 };
 try{
  const outer=hold(face.clone().outerWire());
  const holes=skipHoleWalls?[]:face.clone().innerWires().map(hold);
  addBand(offset(outer,outward),offset(outer,-inward));
  for(const hole of holes)addBand(offset(hole,inward),offset(hole,-outward));
  const tool=parts.length===1?parts[0].clone():R.makeCompound(parts).asShape3D();
  const check=new (R.getOC().BRepCheck_Analyzer)(tool.wrapped,true,false);
  try{if(!check.IsValid())throw Error('この壁厚では有効な薄い押し出しを作れません。壁厚を小さくしてください');}
  catch(error){tool.delete();throw error;}
  finally{check.delete();}
  return tool;
 }finally{for(const part of parts)part.delete();for(const shape of resources)shape.delete();face.delete();}
}
function countersinkSolid(f){
 if(f.throughAll)validateCountersink(f);
 const {u,n}=basisFor(f),axis=n.multiplyScalar(Math.sign(f.depth)),origin=[f.x,f.y,f.z];
 const plane=new R.Plane(origin,u.toArray(),u.clone().cross(axis).toArray());
 const [mouth,shoulder,end]=countersinkSection(f,.001);
 try{
  return R.draw([0,mouth[1]]).lineTo(mouth).lineTo(shoulder).lineTo(end).lineTo([0,end[1]])
   .close().sketchOnPlane(plane).revolve(axis.toArray(),{origin});
 }finally{plane.delete?.();}
}
import {validateHoleProfile,shapedHole} from './hole-profiles.js';
import {shapedHoleSolid} from './hole-profile-cad.js';
export function featureSolid(f,bodies){
 validateThinFloor(f);
 validateHoleProfile(f);
 if(f.countersink)validateCountersink(f);
 if((f.counterbore||f.capBolt)&&!shapedHole(f)){
  validateCounterbore(f);
  const shaft={...f,counterbore:false,capBolt:false};
  let main,recess;
  try{
   main=featureSolid(shaft,bodies);
   // Only the shank can go through. The head always stops at the shoulder.
   recess=featureSolid({...shaft,throughAll:false,diameter:f.counterboreDiameter,depth:Math.sign(f.depth)*f.counterboreDepth},bodies);
   return fuseSolids([main,recess]);
  }finally{main?.delete();recess?.delete();}
 }

 validateTaperOptions(f);validateExtrusionSymmetry(f);validateExtrusionOverlap(f);validateProfileOffset(f);validateExtrusionBarrier(f);
 const directional=part=>{
  const raw=untaperedFeatureSolid({...part,taperAngle:0,thinFloor:undefined},bodies);
  return f.thinFloor?draftWithThinFloor(raw,part,f.thinFloor/(f.symmetric?2:1)):draftExtrusion(raw,part);
 };
 if(!f.symmetric)return directional(f);
 let depth=Math.abs(f.depth);
 if(f.operation==='cut'&&f.throughAll&&bodies){
  const targets=extrusionTargetEntries(f,bodies),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(const [,body] of targets){const box=body.boundingBox;try{for(let i=0;i<3;i++){min[i]=Math.min(min[i],box.bounds[0][i]);max[i]=Math.max(max[i],box.bounds[1][i]);}}finally{box.delete();}}
  if(targets.length)depth=Math.abs(throughDepth(f,[min,max]));
 }
 const oneSide={...f,symmetric:false,throughAll:false,depth};
 if(!f.taperAngle&&!f.thinFloor)return featureSolid({...oneSide,depth:depth*2},bodies).translate(basisFor(f.region||f).n.multiplyScalar(-depth).toArray());
 let positive,negative;try{positive=directional(oneSide);negative=directional({...oneSide,depth:-depth});return fuseSolids([positive,negative]);}finally{positive?.delete();negative?.delete();}
}
function untaperedFeatureSolid(f,bodies){
 if(f.region?.id?.startsWith('grid-cell-'))f={...f,region:snapGridCellProfile(f.region,bodies)};
 if(f.holesOnly){if(f.mode!=='solid'||f.profile!=='region'||!f.region?.holes?.length)throw Error('穴のある平面を選択してください');const input={...f,holesOnly:false},filled=featureSolid({...input,capHoles:true},bodies),original=featureSolid({...input,capHoles:false},bodies);let plug;try{plug=filled.cut(original);const sourceId=f.region.cadFace?.bodyId||f.region.bodyId,source=bodies?.get(sourceId);return source?plug.cut(source):plug.clone();}finally{plug?.delete();filled.delete();original.delete();}}

 if(f.operation==='cut'&&f.throughAll&&(multipleExtrusionTargets(f)?bodies?.size:bodies?.has(f.target))){
  const targets=extrusionTargetEntries(f,bodies).map(([,body])=>body);
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(const body of targets){const box=body.boundingBox;try{for(let i=0;i<3;i++){min[i]=Math.min(min[i],box.bounds[0][i]);max[i]=Math.max(max[i],box.bounds[1][i]);}}finally{box.delete();}}
  f={...f,depth:throughDepth(f,[min,max])};
 }
 if(shapedHole(f))return shapedHoleSolid(f,fuseSolids);
 if(f.countersink)return countersinkSolid(f);
 if(f.overlapOnly)return overlappingProfileSolid(f,bodies,input=>untaperedFeatureSolid(input,bodies));
 if(f.profileOffset)return offsetExtrusionSolid(f,bodies,input=>untaperedFeatureSolid(input,bodies));
 if(f.mode==='thin'&&f.region?.overlapSource){
  const faces=commandProfileFaces(f.region,bodies);let shape;
  try{for(const face of faces){const part=extrudeCadFaceThin(face,f.region,f.depth,f.wall,f.side,f.skipHoleWalls);try{const next=shape?fuseSolid(shape,part):part.clone();shape?.delete();shape=next;}finally{part.delete();}}const result=shape;shape=null;return result;}
  finally{shape?.delete();faces.forEach(face=>face.delete());}
 }
 const cap=f.capHoles&&f.mode==='solid';

 // A rim band keeps the body as a join target only. Resolving its native
 // face would expand the four selected corners back into the whole rim.
 if(f.profile==='region'&&bodies&&!f.region.rimWidth&&(f.region.cadFace||f.region.bodyId)){
  const r=f.region,ref=r.cadFace||{bodyId:r.bodyId,normal:basisFor(r).n.toArray()},source=bodies.get(ref.bodyId);
  if(source){let point=ref.point;if(!point){const g=regionFaceGeometry(r),pos=g.attributes.position,ix=g.index,v=new THREE.Vector3();for(let i=0;i<3;i++)v.add(new THREE.Vector3().fromBufferAttribute(pos,ix?ix.getX(i):i));point=v.multiplyScalar(1/3).toArray();g.dispose();}
   const faces=selectedProfilePlanarFaces(source,{...ref,point},r),direction=new R.Vector(basisFor(r).n.multiplyScalar(f.depth).toArray()),parts=[];
   try{
    for(const face of faces){
     if(f.mode==='thin')parts.push(extrudeCadFaceThin(face.clone(),r,f.depth,f.wall,f.side,f.skipHoleWalls));
     else if(cap){const wire=face.clone().outerWire(),filled=R.makeFace(wire);try{parts.push(R.basicFaceExtrusion(filled,direction));}finally{filled.delete();wire.delete();}}
     else parts.push(R.basicFaceExtrusion(face,direction));
    }
    return parts.length===1?parts[0].clone():fuseSolids(parts);
   }finally{parts.forEach(part=>part.delete());direction.delete();faces.forEach(face=>face.delete());}
  }
  if(r.cadFace)throw Error('押し出し元の面が見つかりません。面を選択し直してください');
 }
if(cap&&f.region)f={...f,region:{...f.region,holes:[]}};
if(f.hole&&f.operation==='cut'){const n=basisFor(f).n,margin=.001,sign=Math.sign(f.depth);f={...f,x:f.x-n.x*sign*margin,y:f.y-n.y*sign*margin,z:f.z-n.z*sign*margin,depth:f.depth+sign*margin};}if(f.profile==='region'&&!f.region.holes.length&&!wholeEllipse(f.region.ellipses,f.region.outer)){const pts=f.region.outer;if(pts.length>=32){const center=pts.reduce((s,p)=>[s[0]+p[0]/pts.length,s[1]+p[1]/pts.length],[0,0]),radius=Math.hypot(pts[0][0]-center[0],pts[0][1]-center[1]);if(radius>.1&&pts.every(p=>Math.abs(Math.hypot(p[0]-center[0],p[1]-center[1])-radius)<1e-4)){const p=worldPoint(f.region,center);return featureSolid({...f,profileOffset:undefined,profile:'circle',diameter:radius*2,x:p.x,y:p.y,z:p.z,frame:f.region.frame});}}}let r=f.region||{...f,...planeCoordinates(f),outer:sketchPoints(f),holes:[]};if(f.profile==='ellipse')r={...r,ellipses:[ellipseInFrame(f)]};if(r.outer?.length>1&&Math.hypot(r.outer[0][0]-r.outer.at(-1)[0],r.outer[0][1]-r.outer.at(-1)[1])<1e-7)r={...r,outer:r.outer.slice(0,-1)};
 if(f.profile==='circle'){const b=basisFor(f),plane=new R.Plane([f.x,f.y,f.z],b.u.toArray(),b.n.toArray()),out=f.mode==='thin'?(f.side==='outside'?f.wall:f.side==='center'?f.wall/2:0):0;let shape=R.drawCircle(f.diameter/2+out).sketchOnPlane(plane).extrude(f.depth);if(f.mode==='thin'){const inn=f.side==='inside'?f.wall:f.side==='center'?f.wall/2:0;shape=shape.cut(R.drawCircle(f.diameter/2-inn).sketchOnPlane(plane).extrude(f.depth));}return shape;}
 if(f.profile==='line'){const a=f.angle*Math.PI/180,n=[-Math.sin(a),Math.cos(a)],left=f.side==='inside'?f.wall:f.side==='center'?f.wall/2:0,right=f.side==='outside'?f.wall:f.side==='center'?f.wall/2:0,[p,q]=r.outer;r={...r,outer:[[p[0]-n[0]*right,p[1]-n[1]*right],[q[0]-n[0]*right,q[1]-n[1]*right],[q[0]+n[0]*left,q[1]+n[1]*left],[p[0]+n[0]*left,p[1]+n[1]*left]]};return extrudeProfile(r,f.depth);}
 if(f.mode==='thin'&&r.ellipses?.length&&[r.outer,...r.holes].some(ring=>wholeEllipse(r.ellipses,ring)))return extrudeCadFaceThin(profileFace(r),r,f.depth,f.wall,f.side,f.skipHoleWalls);
 if(f.mode==='thin'&&r._nativeArcSources&&[r.outer,...r.holes].some(ring=>nativeRingSegments(ring,r._nativeArcSources).some(segment=>segment.via)))return extrudeCadFaceThin(profileFace(r),r,f.depth,f.wall,f.side,f.skipHoleWalls);
 if(f.mode==='thin'){const shapes=thinShapes(f.skipHoleWalls?{...r,holes:[]}:r,f.wall,f.side).map(s=>{const ps=s.extractPoints();return extrudeProfile({...r,outer:ps.shape.map(p=>[p.x,p.y]),holes:ps.holes.map(h=>h.map(p=>[p.x,p.y]))},f.depth);});return R.makeCompound(shapes).asShape3D();}return extrudeProfile(r,f.depth);
}
const bodyTokens=new WeakMap();
const drawingProjectionMemo=createProjectionMemo();
const printSupportPreviewCache=createPrintSupportCache(24_000_000,4);
const printSupportBodyMeshes=createPrintSupportCache(12_000_000,6);

function printSupportPreviewOptions(settings){
 const inactive=new Set();
 if(!contactRoleSettings(settings,'upper').enabled||
    !(settings.wallRoof||settings.faceOverrides?.some(face=>face.wallRoof))){
  for(const field of ['interfaceLineWidth','interfaceSpacing','topContactRim','topContactRimWidth'])inactive.add(field);
 }
 if(!contactRoleSettings(settings,'lower').enabled||
    !(settings.wallBottomSkin||settings.faceOverrides?.some(face=>face.wallBottomSkin))){
  for(const field of ['bottomInterfaceLineWidth','bottomInterfaceSpacing','bottomContactInset'])inactive.add(field);
 }
 return Object.entries(settings).filter(([field])=>!inactive.has(field)).sort(([a],[b])=>a.localeCompare(b));
}

function printSupportBodyMesh(shape){
 const token=bodyTokens.get(shape),cached=token&&printSupportBodyMeshes.get(token);
 if(cached)return structuredClone(cached);
 const render=cadMesh(shape),output=printSupportExportMesh(shape,{meshShape:()=>render});
 const meshes={render,output};
 if(token){
  const meshSize=mesh=>8*(mesh.vertices.length+mesh.triangles.length+(mesh.normals?.length||0)+4*(mesh.faceGroups?.length||0));
  const size=meshSize(render)+(output===render?0:meshSize(output));
  if(size<=12_000_000)printSupportBodyMeshes.set(token,structuredClone(meshes),size);
 }
 return meshes;
}
function supportBounds(shape){
 const box=shape.boundingBox;
 try{return box.bounds;}finally{box.delete();}
}
function checkSupportsOverlap(shape,bounds,bodies,previousSupports){
 for(const id of previousSupports){
  const other=bodies.get(id);
  if(!other)continue;
  const otherBounds=supportBounds(other);
  if([0,1,2].some(i=>Math.min(bounds[1][i],otherBounds[1][i])-Math.max(bounds[0][i],otherBounds[0][i])<=1e-6))continue;
  if(supportOverlapVolume(shape,other)>.0001)throw Error('作成済みのサポートと重なります。薄壁の向きや間隔を変えてください');
 }
}
function extrusionTool(f,bodies,contactInfo,features=[],onProgress){
 if(f.region?.gapFill)f=exactGapExtrusion(f,bodies);
 f=nativeSketchFeature(f,features);
 if(!f.untilSolid&&!thinSourceFillEnabled(f))return extrusionToolNative(f,bodies,contactInfo,features,onProgress);
 // Native face prisms can append p-curves to their source edges. Isolate the
 // entire contact calculation, including its first profile extrusion, rather
 // than copying only after the source face has already been used.
 const copies=new Map();try{for(const [id,shape]of bodies)copies.set(id,R.deserializeShape(shape.serialize()).asShape3D());return extrusionToolNative(f,copies,contactInfo,features,onProgress);}finally{copies.forEach(shape=>shape.delete());}
}
function extrusionToolNative(f,bodies,contactInfo,features=[],onProgress){
 if(f.endPlane)f={...f,depth:depthToFacePlane(f,f.endPlane)};
 let tool=measurePhase('geometry',()=>featureSolid(f,bodies));
 if(f.barrier){try{return barrierExtrusion(tool,bodies||new Map(),f,contactInfo,{onProgress,bodyKey:shape=>bodyTokens.get(shape),cacheKey:JSON.stringify([tool.serialize(),f.barrierGap??.2,f.region?.cadFace?.bodyId||f.region?.bodyId||f.region?.gridSourceBodyId||null,f.operation==='join'?f.target:null,[...(bodies||[])].map(([id,shape])=>[id,bodyTokens.get(shape)||shape.serialize()])]),fallback:(solid,gap,original,onAssessment)=>{
  const id=[...(bodies||[])].find(([,shape])=>shape===original)?.[0],source=id&&threadSource(features,id);
  const cutter=threadClearanceShape(solid,gap,source,{bodies:kernelBodies,runShape:(history,operation)=>runInternalThreadShape(history,operation,onProgress),onProgress,cacheKey:bodyTokens.get(original),onAssessment});
  if(cutter&&contactInfo)contactInfo.barrierThreadRelief=gap;return cutter;
 }});}finally{tool.delete();}}
 if(!f.untilSolid)return fillThinSource(cutEntryTool(tool,f,extrusionTargetEntries(f,bodies||new Map()).map(([,body])=>body)),f,bodies,input=>untaperedFeatureSolid(input,bodies));
 const sourceId=f.region?.cadFace?.bodyId||f.region?.bodyId;
 const blockers=(f.targetBodies?extrusionTargetEntries(f,bodies):[...bodies]).filter(([id])=>f.operation!=='cut'||id!==sourceId&&id!==f.target).map(([,shape])=>shape),sourceBody=f.operation!=='cut'?bodies.get(sourceId):null;
 const direction=basisFor(f.region||f).n.multiplyScalar(Math.sign(f.depth)).toArray();
 try{
  onProgress?.({stage:'ソリッドとの接触位置を探しています'});
  const searchDepth=contactSearchDistance(tool,blockers,direction);
  const searchTool=featureSolid({...f,depth:Math.sign(f.depth)*searchDepth},bodies);
  try{const independent=R.deserializeShape(searchTool.serialize()).asShape3D();tool.delete();tool=independent;}finally{searchTool.delete();}
  const clipped=clipExtrusionAtSolids(tool,blockers,direction,searchDepth,{maxDepth:Math.abs(f.depth),thinFloor:f.thinFloor,contactInfo,contactOnly:f.contactOnly===true,sourceBody,onProgress});
  return fillThinSource(cutEntryTool(clipped,f,extrusionTargetEntries(f,bodies).map(([,body])=>body)),f,bodies,input=>untaperedFeatureSolid(input,bodies));
 }finally{tool.delete();}
}
// Resolve native face outlines against the history before the first member of
// a multi-face command, including when a saved command is replayed later.
function faceBatchTool(features,feature,bodies,onProgress,previewInfo){
 const start=feature.faceBatch?features.findIndex(f=>f.id===feature.faceBatch):-1;
 if(start<0)return extrusionTool(feature,bodies,previewInfo,features,onProgress);
 const source=kernelBodies(features.slice(0,start));
 try{return extrusionTool(feature,source,previewInfo,features.slice(0,start),onProgress);}finally{for(const body of source.values())body.delete();}
}
export function kernelBodies(features){const bodies=new Map(),tokens=new Map(),reserved=bodyScan(features);
 const reuse=(key,build)=>cachedBody(key,build,reserved);const put=(id,entry)=>{bodies.get(id)?.delete();bodies.set(id,entry.shape);tokens.set(id,entry.token);bodyTokens.set(entry.shape,entry.token);};try{for(let [featureIndex,f] of features.entries()){if(f.cadResult)f={kind:'cadop',...f.cadResult};if(f.kind==='sketch'||f.kind==='plane'||f.kind==='referenceImage')continue;if(f.kind==='cadop'){for(const id of f.remove){bodies.get(id)?.delete();bodies.delete(id);tokens.delete(id);}for(const o of f.outputs){if(!o.brep&&o.organicOriginal&&o.printRepairSurface)continue;if(!o.brep)throw Error('このボディにはCAD形状データがありません');const enclosure=f.spec?.type==='enclose'&&!f.spec.boxMode&&!f.spec.hinge&&bodies.has(f.spec.target),key=enclosure?'enclosure-boundary-v1:'+JSON.stringify([o.brep,f.spec,tokens.get(f.spec.target)]):'brep:'+o.brep;put(o.id,reuse(key,()=>enclosure?enclosureHistoryBody(f,o,bodies.get(f.spec.target)):R.deserializeShape(o.brep).asShape3D()));}continue;}const base=bodies.get(f.target);if(f.operation!=='new'&&!base)throw Error('対象ボディがありません');f=nativeSketchFeature(f,features.slice(0,featureIndex));const key=JSON.stringify([f,f.barrier||f.untilSolid||thinSourceFillEnabled(f)||f.overlapOnly||f.region?.overlapSource||f.region?.gapFill?[...tokens]:f.operation==='new'?(f.holesOnly?tokens.get(f.region?.cadFace?.bodyId||f.region?.bodyId):null):tokens.get(f.target)]);put(f.operation==='new'?f.id:f.target,reuse(key,()=>{const shape=extrusionTool(f,bodies,undefined,features.slice(0,featureIndex));if(f.operation==='new')return shape;try{return f.operation==='cut'?base.cut(shape):fuseSolid(base,shape);}finally{shape.delete();}}));}resolveLinkedCopies(liveLinkedCopies(features),id=>bodies.get(id),(id,source,spec)=>put(id,reuse('linked:'+JSON.stringify([tokens.get(spec.target),spec]),()=>placedLinkedShape(source,spec))));return bodies;}catch(e){for(const body of bodies.values())body.delete();throw e;}}
function regeneratedThread(source,spec){let result=runOperation(source.features,spec);for(const transform of source.transforms||[])result=runOperation([{kind:'cadop',...result}],transform);return result;}
function validateEnclosurePrintPose(features,spec){
 const {bodyId,lidId,hinge,axis,turnAngle}=spec;
 if(!bodyId||!lidId||!Array.isArray(hinge)||hinge.length!==3||hinge.some(value=>!Number.isFinite(value))||!Array.isArray(axis)||axis.length!==3||axis.some(value=>!Number.isFinite(value))||Math.abs(Math.hypot(...axis)-1)>1e-6||!Number.isFinite(turnAngle))throw Error('印刷姿勢のヒンジ軸を確認してください');
 const bodies=kernelBodies(features);let copy,turned,common;
 const assertSolid=(shape,label)=>{
  const check=new (R.getOC().BRepCheck_Analyzer)(shape.wrapped,true,false);
  try{if(!check.IsValid())throw Error(label+'が正常なソリッドではありません。BOXを作り直してください');}finally{check.delete();}
  const solids=shape.solids;
  try{if(solids.length!==1||!(R.measureVolume(shape)>1e-6))throw Error(label+'が一つながりのソリッドではありません。BOXの形状を確認してください');}
  finally{for(const solid of solids)solid.delete();}
 };
 try{
  const body=bodies.get(bodyId),lid=bodies.get(lidId);
  if(!body||!lid)throw Error('印刷するBOX本体と蓋のCAD形状が見つかりません。BOX工程を作り直してください');
  assertSolid(body,'BOX本体');assertSolid(lid,'蓋');
  copy=lid.clone();turned=Math.abs(turnAngle)>1e-9?copy.rotate(turnAngle,hinge,axis):copy;
  assertSolid(turned,'90°に開いた蓋');
  common=body.intersect(turned);
  const overlap=Math.abs(R.measureVolume(common));
  if(!Number.isFinite(overlap))throw Error('印刷姿勢の干渉を判定できません。BOXの形状を確認してください');
  if(overlap>1e-5)throw Error('蓋を90°に開くとBOX本体と干渉します。ヒンジの辺・分割位置・すき間を調整してください');
  const clearance=R.measureDistanceBetween(body,turned);
  if(!Number.isFinite(clearance))throw Error('印刷姿勢のすき間を測定できません。BOXの形状を確認してください');
  if(clearance<.02)throw Error('蓋を90°に開くとBOX本体に接触します。ヒンジの辺・分割位置・すき間を調整してください');
  return {clearance,overlap};
 }finally{common?.delete();if(turned&&turned!==copy)turned.delete();copy?.delete();for(const body of bodies.values())body.delete();}
}
function jointSourceAxis(features,target){
 let axis=null;for(const f of features){if(f.id===target&&f.profile&&f.kind!=='sketch')axis=basisFor(f).n.clone();if(f.kind!=='cadop'||!f.outputs?.some(o=>o.id===target)||!axis)continue;const p=f.spec;if(p?.type==='move'&&(p.target===target||p.targets?.includes(target))){if(p.rotation){for(let i=0;i<3;i++)axis.applyAxisAngle(new THREE.Vector3(...[[1,0,0],[0,1,0],[0,0,1]][i]),(p.rotation[i]||0)*Math.PI/180);}else axis.applyAxisAngle(new THREE.Vector3(...({X:[1,0,0],Y:[0,1,0],Z:[0,0,1]}[p.axis]||[0,0,1])),(p.angle||0)*Math.PI/180);}else axis=null;}return axis?.toArray();
}
// Native-only intermediate results never enter worker responses or saved history.
// The caller owns the returned clone; every failure releases captured resources.
export function runInternalThreadShape(features,spec,onProgress){
 if(spec.type!=='thread'||!spec.target)throw Error('内部ねじ計算の条件が不正です');
 let captured;
 try{
  runOperation(features,spec,onProgress,{captureThreadShape:(id,shape)=>{if(id!==spec.target||captured)throw Error('内部ねじ計算の出力が不正です');captured=shape.clone();}});
  if(!captured)throw Error('内部ねじの形状を作成できませんでした');
  const result=captured;captured=null;return result;
 }finally{captured?.delete();}
}
function repeatedBodyRevolution(features,body,p,onProgress){
 const orthogonal=orthogonalProfileSweepPlan(features,p);if(orthogonal)return orthogonalProfileSweep(body,orthogonal,onProgress);
 const plan=coaxialSweepPlan(features,p);if(!plan)return orthogonalRoundedSweep(features,body,p,onProgress)||bodyRevolution(body,p,onProgress);
 onProgress?.({stage:'同じ軸の回転履歴をまとめて計算しています'});
 if(plan.alreadyFull)return body.clone();
 const earlier=kernelBodies(features.slice(0,plan.end));let shape;
 try{
  const original=earlier.get(plan.sourceBody);if(!original)throw Error('回転元のボディが見つかりません');
  shape=bodyRevolution(original,{...p,...plan,direction:'片側'},onProgress);
  if(plan.start)shape=shape.rotate(plan.start,plan.origin,plan.axisVector);
  const result=shape;shape=null;return result;
 }finally{shape?.delete();earlier.forEach(shape=>shape.delete());}
}
function inspectHistorySnapshot(features,node,mode,threshold){
 const {output,id,index}=node;
 if(mode==='stl'){
  if(output.brep)return historyStlFindings(inspectCadStl(output,{includeIssueSegments:true}).report);
  if(output.vertices&&output.triangles)return historyStlFindings(inspectStlMesh(output,{includeIssueSegments:true}));
  const bodies=rebuild(features.slice(0,index+1));
  try{
   const geometry=bodies.get(id)?.geometry;if(!geometry)return {partial:true,findings:[]};
   const position=cadPosition(geometry),vertices=Array.from(position.array),triangles=geometry.index?Array.from(geometry.index.array):Array.from({length:position.count},(_,i)=>i);
   return historyStlFindings(inspectStlMesh({vertices,triangles},{includeIssueSegments:true}));
  }finally{for(const body of bodies.values())body.geometry.dispose();}
 }
 if(output.brep){
  const shape=R.deserializeShape(output.brep).asShape3D();
  try{return inspectShapeHealth(shape,{id,threshold,budget:healthBudget(true),detailed:true});}
  finally{shape.delete();}
 }
 if(output.vertices)return {partial:true,findings:[]};
 const bodies=kernelBodies(features.slice(0,index+1));
 try{
  const shape=bodies.get(id);
  return shape?inspectShapeHealth(shape,{id,threshold,budget:healthBudget(true),detailed:true}):{partial:true,findings:[]};
 }finally{for(const shape of bodies.values())shape.delete();}
}

function auditAssembly(features,spec,onProgress){
 const {targets,against=[],gapLimit=2}=spec,preview=spec.type==='assemblyAuditPair';
 if(!Array.isArray(targets)||targets.length<2||targets.length>250||new Set(targets).size!==targets.length||
  targets.some(id=>typeof id!=='string'||!id)||!Array.isArray(against)||against.length>=targets.length||
  against.some(id=>!targets.includes(id))||!Number.isFinite(gapLimit)||gapLimit<0||gapLimit>1000||
  (preview&&targets.length!==2))throw Error('表示中のボディを2〜250個選び、隙間の上限を0〜1000 mmで指定してください');
 const records=currentBodyMeshRecords(features),shapes=new Map();let rebuilt;
 try{
  onProgress?.({stage:'検査対象のCAD形状を読み込んでいます'});
  const needsRebuild=targets.some(id=>{
   const record=records.get(id),p=record?.feature.spec;
   return record&&(!record.output||p?.type==='enclose'&&!p.boxMode&&!p.hinge);
  });
  if(needsRebuild){
   // Imported meshes lack a native solid. Retain them in the report as
   // unavailable and reconstruct the remaining legacy extrusion history.
   const nativeHistory=features.map(feature=>{
    if(feature.cadResult)return {...feature,cadResult:{...feature.cadResult,outputs:feature.cadResult.outputs.filter(o=>o.brep)}};
    return feature.kind==='cadop'?{...feature,outputs:feature.outputs.filter(o=>o.brep)}:feature;
   });
   try{rebuilt=kernelBodies(nativeHistory);}catch(error){if(error instanceof WebAssembly.RuntimeError)throw error;}
  }
  for(const id of targets){
   const record=records.get(id),output=record?.output;
   if(!record||output&&!output.brep)continue;
   try{
    const shape=rebuilt?.get(id)?.clone()??(output?.brep?R.deserializeShape(output.brep).asShape3D():null);
    if(shape)shapes.set(id,shape);
   }catch(error){if(error instanceof WebAssembly.RuntimeError)throw error;}
  }
  const report=inspectAssemblyClearances(targets,shapes,{against,gapLimit,preview,onProgress});
  // Two parts may touch at a corner or along an edge with no usable area.
  // Ask the command's own interface finder while its native shapes are alive.
  if(spec.partnerKind==='hinge'||spec.partnerKind==='dovetail'||spec.partnerKind==='join'){
   for(const row of report.rows)if(row.status==='contact'){
    const a=shapes.get(row.source),b=shapes.get(row.target);
    try{row.canAttach=spec.partnerKind==='hinge'?supportsHingeContact(a,b):!!planarContact(a,b);}
    catch(e){if(e instanceof WebAssembly.RuntimeError)throw e;row.canAttach=false;}
   }
  }
  return report;
 }finally{
  for(const shape of shapes.values())shape.delete();
  for(const shape of rebuilt?.values()??[])shape.delete();
 }
}

export function runOperation(features,spec,onProgress,context={}){
 return finishCadSteps(runOperationSteps(features,spec,onProgress,context));
}
export function* runOperationSteps(features,spec,onProgress,context={}){
 features=localKernelHistory(features,spec);
 if(spec.type==='hingePrintComparison'){
  const {hinge,current}=spec;
  if(hinge?.type!=='offsetHinge'||!current?.printCheck?.pending)throw Error('ヒンジのプレビューを更新してください。');
  const bodies=kernelBodies(features);
  try{
   return {printCheck:hingePrintCheck(hinge,current,null,candidate=>makeOffsetHinge(bodies,candidate))};
  }finally{bodies.forEach(body=>body.delete());}
 }
 if(['linkedCopy','snapshotLinkedCopies'].includes(spec.type))return linkedCopyOperation(features,spec,{bodies:kernelBodies,mesh:cadMesh,serialize:serializeCadShape});
 if(spec.type==='nutPocketOpenings'){
  const bodies=kernelBodies(features);
  try{return {openings:nutPocketOpenings(bodies.get(spec.target))};}
  finally{bodies.forEach(body=>body.delete());}
 }
 if(spec.type==='freeScrewFitSection'){
  return freeScrewFitSection(freeScrewSettings(spec.settings),spec.screwBrep,spec.nutBrep,spec.nutPosition,onProgress);
 }
 if(spec.type==='freeScrew'||spec.type==='freeScrewPreview'){
  const settings=freeScrewSettings(spec);
  onProgress?.({stage:'ねじの軸・頭部・工具穴を作成しています'});
  const blank=freeScrewBlank(settings);let draft;
  try{
   if(spec.type==='freeScrewPreview'){
    const {diameter,origin:[x,y],headDown,tipChamfer}=settings;
    if(tipChamfer)draft=chamferScrewTip(blank,diameter/2,[x,y,screwWorldZ(settings,0)],headDown,tipChamfer);
    return {outputs:[{id:spec.id,...cadMesh(draft??blank)}]};
   }
   const brep=serializeCadShape(blank);
   rememberBody(brep,blank);
   const seed={kind:'cadop',id:spec.id,outputs:[{id:spec.id,brep}],remove:[]};
   const screw=yield* runOperationSteps([seed],freeScrewThread(settings),onProgress);
   const {nut}=settings;
   if(!nut)return screw;
   onProgress?.({stage:nut.autoPull?'ナットのねじ山に自動プルを適用しています':'ナットのねじ山を作成しています'});
   const created={kind:'cadop',id:spec.id,spec:settings,...screw};
   const mate=yield* runOperationSteps([created],{type:'threadMate',target:spec.id,id:nut.id,
    shape:nut.shape,wall:nut.wall,length:nut.height,clearance:nut.autoPull?nut.clearance:0},onProgress);
   return {outputs:[...screw.outputs,...mate.outputs],remove:[],analysis:{nut:mate.analysis}};
  }finally{draft?.delete();blank.delete();}
 }
 if(spec.type==='formOutlineComparison')return compareFormSilhouette(formSilhouette(spec.mesh,spec.view),spec.outline,spec.tolerance);
 if(spec.type==='formClearance'){
  const bodies=kernelBodies(features);
  let outer,hollow;
  try{
   const target=bodies.get(spec.target);
   if(!target)throw Error('比較するボディが見つかりません。');
   onProgress?.({stage:'比較するフォームの形状を作成しています'});
   outer=makeFormSolid(spec.form,regionWire);
   if(spec.form.wall)hollow=makeFormWall(outer,spec.form);
   const {report,highlights}=inspectAssemblyContact(
    new Map([['form',hollow??outer]]),new Map([[spec.target,target]]),{preview:true,onProgress}
   );
   return {row:report.rows[0],highlight:highlights[0]};
  }finally{hollow?.delete();outer?.delete();for(const body of bodies.values())body.delete();}
 }
 if(spec.type==='formWallSearch'){
  if(!spec.form?.wall)throw Error('調べる壁厚を指定してください。');
  const shape=makeFormSolid(spec.form,regionWire);
  try{return searchFormWalls(shape,spec.form,onProgress);}
  finally{shape.delete();}
 }
 if(spec.type==='formPreview'){
  onProgress?.({stage:'フォームの曲面を確認しています'});
  const shape=makeFormSolid(spec.form,regionWire);
  let hollow;
  try{
   if(!spec.form.wall)return cadMesh(shape,{tolerance:.24,angularTolerance:.32});
   onProgress?.({stage:'外形を保ったまま内側を薄肉化しています'});
   try{hollow=makeFormWall(shape,spec.form);}
   catch(error){
    if(error instanceof WebAssembly.RuntimeError)throw error;
    return {...cadMesh(shape,{tolerance:.12,angularTolerance:.2}),formWall:{valid:false,message:error.message||'薄肉化できませんでした。'}};
   }
   return {...cadMesh(hollow,{tolerance:.07,angularTolerance:.15}),formWall:{valid:true}};
  }finally{hollow?.delete();shape.delete();}
 }
 if(spec.type==='solidBoundaryInfo'){const bodies=kernelBodies(features);try{return {bodies:[...bodies].filter(([id])=>!spec.targets||spec.targets.includes(id)).map(([id,shape])=>solidBoundaryInfo(shape,id))};}finally{for(const shape of bodies.values())shape.delete();}}
 if(spec.type==='refreshBoundaryLinks')return {features:refreshSolidBoundaryBundle(spec.features,spec.bundleId,(history,source,id)=>{const bodies=kernelBodies(history);try{const shape=bodies.get(id);return shape?modelSketchBoundaries(history,source,id,solidBoundaryInfo(shape,id)):[];}finally{for(const shape of bodies.values())shape.delete();}})};
 try{return yield* computeOperation(features,spec,onProgress,context);}catch(error){throw withFailureDiagnostics(error,spec);}
}
function* computeOperation(features,spec,onProgress,context={}){
 if(['ribLayoutMinimum','reinforcementRibLayout','reinforcementRibLayoutCandidates','reinforcementRibLayoutAnimation','reinforcementRibLayoutRepair','printLayoutInfo'].includes(spec.type)&&spec.sourceRibs?.length)features=layoutSourceFeatures(features,spec.sourceRibs,spec.targets);
 if(spec.type==='reinforcementRibLayoutRepair'){const bodies=kernelBodies(features);try{return suggestLayoutPinRepair(printLayoutBounds(bodies,spec.targets),spec);}finally{bodies.forEach(s=>s.delete());}}
 if(spec.type==='ribLayoutReprint'){const input=reprintLayoutInput(spec.input,spec.analysis,spec.targets,spec.id),base=layoutSourceFeatures(features,spec.input.sourceRibs||[]),bodies=kernelBodies(base);try{const records=currentBodyMeshRecords(base),outputs=input.targets.map(id=>{const shape=bodies.get(id);if(!shape)throw Error('再印刷する元の部品が見つかりません。');return {...records.get(id)?.output,id,...cadMesh(shape),brep:shape.serialize()};}),sources=[{kind:'cadop',id:spec.id+'-source',name:'再印刷用の元の部品',outputs,remove:[]}],result=runOperation(sources,{...input,previewRib:true},onProgress);return {input,result,sources};}finally{bodies.forEach(s=>s.delete());}}
 if(spec.type==='ribLayoutSources'){const {base,...settings}=inheritLayoutSources(features,spec.targets);const bodies=kernelBodies(base);try{return {...settings,items:printLayoutBounds(bodies,settings.targets)};}finally{bodies.forEach(s=>s.delete());}}
 if(spec.type==='reinforcementRibLayoutAnimation'){const bodies=kernelBodies(features);try{return {analysis:animateRibLayout(bodies,spec,onProgress),outputs:[],remove:[]};}finally{bodies.forEach(s=>s.delete());}}
 if(spec.type==='tSlotFrame'){
  const saved=currentBodyMeshRecords(features).get(spec.target)?.output;
  if(saved?.vertices?.length&&saved.triangles?.length)return makeTSlotFrame(measureFrameBox(saved.vertices,saved.triangles),spec,onProgress);
  const bodies=rebuild(features);
  try{return makeTSlotFrame(measureFrameGeometry(bodies.get(spec.target)?.geometry),spec,onProgress);}
  finally{bodies.forEach(body=>body.geometry.dispose());}
 }
 if(spec.type==='protectedVolumes')return protectChanges(features,spec,kernelBodies,(a,b)=>bodyTokens.has(a)&&bodyTokens.get(a)===bodyTokens.get(b),onProgress);
 if(spec.type==='trialMeasure'||spec.type==='trialBores'){
  const bodies=kernelBodies(features);
  try{return measureRules(bodies,spec);}finally{bodies.forEach(s=>s.delete());}
 }
 if(['trialReview','trialFit','trialSample','trialParts','trialGap'].includes(spec.type)){
  return trialOperation(features,spec,onProgress,{build:kernelBodies,sameSource:(a,b)=>bodyTokens.has(a)&&bodyTokens.get(a)===bodyTokens.get(b)});
 }
 if(spec.type==='cablePinch'){
  const bodies=kernelBodies(features);
  try{return inspectPinch(bodies,spec,onProgress);}finally{bodies.forEach(b=>b.delete());}
 }
 if(spec.type==='motionSequence'){
  const bodies=kernelBodies(features);
  try{return inspectSequence(bodies,spec,onProgress);}finally{bodies.forEach(s=>s.delete());}
 }
 if(spec.type==='assemblyRoute'){
  const bodies=kernelBodies(features);
  try{return inspectRoute(bodies,spec,onProgress);}finally{bodies.forEach(s=>s.delete());}
 }
 if(['assemblyAudit','assemblyAuditPair'].includes(spec.type))return auditAssembly(features,spec,onProgress);
 if(spec.type==='machiningValueTrial'){
  const operation=spec.operation;
  if(!['shell','fillet','chamfer'].includes(operation?.type))throw Error('この加工は寸法候補を検査できません');
  const result=runOperation(features,operation,onProgress);
  const reports=result.analysis?.geometryHealth?.rows;
  if(reports?.length&&result.outputs.every(o=>reports.some(r=>r.id===o.id&&r.valid)))return result;
  // Fast native paths may supply mass properties without a health report.
  // Trial candidates need an explicit BREP check before being offered.
  const bodies=kernelBodies(features);
  try{return diagnoseOutputHealth(bodies,result,operation);}
  finally{bodies.forEach(shape=>shape.delete());}
 }
 if(spec.type==='nativeExtrusionProbe')return nativeExtrusionProbe(features,spec,{bodies:kernelBodies,solid:featureSolid,onProgress});
 if(spec.type==='interiorEdges'||spec.type==='exteriorVerticalEdges'){const bodies=kernelBodies(features);try{return inspectInteriorEdges(bodies,spec,onProgress);}finally{bodies.forEach(shape=>shape.delete());}}
 if(['motionCheck','motionRangeCheck','motionSetup'].includes(spec.type)){const bodies=kernelBodies(features);try{if(spec.type==='motionSetup'){return {outputs:[],remove:[],analysis:{motionSetup:motionSettings(spec,bodies)}};}return checkMotion(bodies,spec,onProgress);}finally{bodies.forEach(s=>s.delete());}}

 if(spec.type==='honeycombInspect'){
  const bodies=kernelBodies(features);try{return {info:honeycombBodyInfo(bodies.get(spec.target),spec.heightAxis||'Z')};}finally{bodies.forEach(shape=>shape.delete());}
 }
 if(spec.type==='slideLidTrial')return makeSlideLidTrials(spec.settings,spec.dimensions,onProgress,spec.comparison);
 if(spec.type==='printSupportCoupon'){
  const bodies=kernelBodies(features);
  try{return supportCoupon(features,bodies,spec,onProgress);}finally{bodies.forEach(s=>s.delete());}
 }
 if(spec.type==='printSupportTrial')return makeSupportContactTrials(spec.settings,onProgress);
 if(spec.type==='printSupportHoleOpenings'){
  const bodies=kernelBodies(features);
  try{
   const model=bodies.get(spec.target);
   if(!model)throw Error('対象ボディが見つかりません');
   return {openings:listSupportHoleOpenings(model)};
  }finally{bodies.forEach(shape=>shape.delete());}
 }
 if(spec.type==='printSupportSavedExport'){
  const bodies=kernelBodies(features);
  try{
   return savedSupportPackage(features,spec.ids,bodies,(prefix,settings)=>
    runOperation(prefix,{...settings,preview:false,saveSupportExport:true},onProgress),onProgress);
  }finally{for(const body of bodies.values())body.delete();}
 }
 if(spec.type==='printSupportFaces'){
  if(!['posts','walls'].includes(spec.style)||!Number.isFinite(spec.bedZ)||!Number.isFinite(spec.topGap))throw Error('サポートの形と高さの条件を確認してください');
  const bodies=kernelBodies(features);let selected;try{const model=bodies.get(spec.target);if(!model)throw Error('対象ボディが見つかりません');selected=resolveSupportFaces(model,spec,{allowEmpty:true,toggle:spec.toggle});return {faces:selected.selections,selectedFaces:supportSelectedFaceMeshes(selected)};}finally{selected?.faces.forEach(f=>f.delete());bodies.forEach(s=>s.delete());}
 }
 if(spec.type==='printSupportPath')return inspectRemovalPath(spec,onProgress);
 if(spec.type==='printSupportCuts')return proposeSupportCuts(spec,onProgress);
 if(spec.type==='printSupportRemoval')return inspectSupportRemoval(spec,onProgress);
 if(spec.type==='printSupportRemovalSections')return inspectSupportRemovalSections(spec,onProgress);
 if(spec.type==='printSupportSliceReview')return inspectSupportSlicePaths(spec,onProgress);
 if(spec.type==='selectionTemplateExport')return exportSelectionTemplate(features,spec,kernelBodies,onProgress);
 if(spec.type==='selectionTemplateImport')return importSelectionTemplate(spec,onProgress,runOperation);
 if(spec.type==='repairProjectDisplay')return repairProjectDisplay(features,onProgress,spec);
 if(spec.type==='geometryGapRepair'){const bodies=kernelBodies(features);let prepared;try{prepared=gapRepairSpec(bodies,spec,onProgress);}finally{bodies.forEach(shape=>shape.delete());}return {...prepared,result:runOperation(features,prepared.spec,onProgress)};}
 if(spec.type==='geometryHealth'){const bodies=kernelBodies(features);try{return inspectGeometryHealth(bodies,spec,onProgress);}finally{bodies.forEach(shape=>shape.delete());}}
 if(spec.type==='geometryHistoryTrace'){
  const {target,mode,codes,threshold=.01}=spec;
  if(typeof target!=='string'||!['cad','stl'].includes(mode)||!Number.isFinite(threshold)||threshold<1e-6||threshold>1||
   (codes!==undefined&&(!Array.isArray(codes)||codes.length>30||codes.some(code=>typeof code!=='string'))))throw Error('履歴検査の対象を確認してください');
  return traceGeometryHistory(features,spec,node=>inspectHistorySnapshot(features,node,mode,threshold),onProgress);
 }
 if(['resize','bodyComponents','compareShapes'].includes(spec.type)){
  const bodies=kernelBodies(features);let previous,changed;
  try{
   if(spec.type==='bodyComponents')return inspectBodyComponents(bodies,spec,onProgress);
   if(spec.type==='compareShapes'){if(!Array.isArray(spec.before))throw Error('比較する加工前の工程を選んでください');previous=kernelBodies(spec.before);return compareBodyShapes(previous,bodies,onProgress);}
   const result=diagnoseOutputHealth(bodies,resizeBodies(bodies,spec,onProgress),spec),transferColor=volumeColorTransfer(features,bodies,onProgress);
   const colorRecords=currentBodyMeshRecords(features);
   for(const o of result.outputs)if(volumeParts(colorRecords.get(o.id),o.id)){const shape=R.deserializeShape(o.brep).asShape3D();try{transferColor(o,shape,[o.id],{existingOnly:true,transform:spec.photoFit?undefined:source=>source.clone().scale(Number(spec.factor),spec.pivot||[0,0,0])});}finally{shape.delete();}}
   if(spec.preview){changed=new Map([...bodies].map(([id,shape])=>[id,shape.clone()]));for(const o of result.outputs){changed.get(o.id)?.delete();changed.set(o.id,R.deserializeShape(o.brep).asShape3D());}result.comparison=compareBodyShapes(bodies,changed,onProgress);}
   return result;
  }finally{for(const map of [bodies,previous,changed])if(map)for(const shape of map.values())shape.delete();}
 }
 if(spec.type==='extrusionJoinInspect'){
  if(!canInspectExtrusionJoins(spec.features||[]))throw Error('結合する押し出しの設定を確認してください');
  const bodies=kernelBodies(features),snapshot=new Map(),added=[],owners=new Map([...bodies.keys()].map(id=>[id,[id]]));
  try{
   if(spec.features.some(f=>f.faceBatch))for(const [id,body]of bodies)snapshot.set(id,body.clone());
   for(const [index,original]of spec.features.entries()){
    onProgress?.({stage:'結合するボディの接触を調べています',current:index+1,total:spec.features.length});
    const f=batchExtrusionFeature(original,added);let tool=extrusionTool(f,f.faceBatch?snapshot:bodies,undefined,features,onProgress);
    try{
     if(f.operation==='new'){bodies.set(f.id,tool);tool=null;added.push({...f,cadResult:{outputs:[{id:f.id}],remove:[]}});continue;}
     const {bodyIds,sourceContactIds}=extrusionJoinContacts(f,tool,bodies);
     try{assertExtrusionJoinContacts(f,bodyIds);}catch(error){
      if(error.code==='EXTRUSION_JOIN_DISCONNECTED'&&Array.isArray(spec.connectionCandidates)){
       const candidates=batchExtrusionFeature({...f,targetBodies:spec.connectionCandidates},added).targetBodies;
       const graph=extrusionJoinContacts({...f,targetAllBodies:false,cutAllBodies:false,targetBodies:candidates},tool,bodies,{connections:true});
       const required=extrusionJoinConnectionPath(graph,f.targetBodies);
       if(required?.length)error.diagnostics={extrusionJoinConnections:[...new Set(required.flatMap(id=>owners.get(id)||[id]))]};
      }
      throw error;
     }
     if(!bodyIds.length)throw Error('押し出し形状が結合対象のボディと接していません。方向・距離を確認してください');
     const info=extrusionJoinInfo(f,tool,bodies,bodyIds,sourceContactIds),anchor=bodyIds.includes(f.target)?f.target:bodyIds[0];
     // A compound represents the union for contact queries, without fusing,
     // validating, serializing or meshing a candidate that may be declined.
     const combined=R.makeCompound([...bodyIds.map(id=>bodies.get(id)),tool]).asShape3D();
     const originals=[...new Set(bodyIds.flatMap(id=>owners.get(id)||[id]))];
     for(const id of bodyIds){bodies.get(id).delete();bodies.delete(id);owners.delete(id);}bodies.set(anchor,combined);owners.set(anchor,originals);
     added.push({...f,cadResult:{outputs:[{id:anchor}],remove:bodyIds.filter(id=>id!==anchor),analysis:{extrusionJoin:info}}});
    }finally{tool?.delete();}
   }
   return {contactOnly:true,features:added};
  }finally{for(const body of [...bodies.values(),...snapshot.values()])body.delete();}
 }
 if(spec.type==='barrierPreparedPreview'){
  if(!spec.features?.length||spec.features.some(f=>!f.barrier))throw Error('バリア押し出しの条件を確認してください');
  const added=[],previews=[];
  for(const original of spec.features){
   const f=batchExtrusionFeature(original,added),history=[...features,...added],previewInfo={showBarrierGap:spec.showBarrierGap!==false};
   const cadResult=runOperation(history,{type:'extrusion',target:f.target,feature:f},onProgress,{extrusionPreview:previewInfo});
   added.push({...f,cadResult});const {showBarrierGap,...display}=previewInfo;previews.push(display);
  }
  return {features:added,previews};
 }
 if(['stlMeshes','threadDisplayMeshes'].includes(spec.type))return savedBodyMeshes(spec,onProgress);
 if(['threadMateInfo','threadMate'].includes(spec.type))return makeThreadMate(features,spec,{bodies:kernelBodies,run:(history,operation)=>runOperation(history,operation,onProgress)});
 if(spec.type==='printLayoutPlan'){validatePrintPlan(spec);return {outputs:[],remove:[]};}
 if(spec.type==='ribLayoutMinimum'){const bodies=kernelBodies(features);try{return {analysis:minimumConnectedLayout(bodies,spec,onProgress),outputs:[],remove:[]};}finally{for(const body of bodies.values())body.delete();}}
 if(spec.type==='reinforcementRibLayoutCandidates'){const bodies=kernelBodies(features);try{return {analysis:compareRibLayouts(bodies,spec,onProgress),outputs:[],remove:[]};}finally{for(const body of bodies.values())body.delete();}}
 if(spec.type==='printLayoutInfo'){const bodies=kernelBodies(features);try{return {items:printLayoutBounds(bodies,spec.targets)};}finally{for(const body of bodies.values())body.delete();}}
 if(spec.type==='coilJointInfo'){const bodies=kernelBodies(features);try{return coilJointInfo(bodies.get(spec.target),spec,jointSourceAxis(features,spec.target));}finally{for(const body of bodies.values())body.delete();}}
 if(spec.type==='coilTestPiece'){const bodies=kernelBodies(features);let result;try{result=yield* makeCoilTestPieceSteps(bodies.get(spec.target),spec,onProgress,{preferredAxis:jointSourceAxis(features,spec.target)});return {outputs:result.parts.map((shape,i)=>({id:i?'coil-test-lid':'coil-test-body',...shape.mesh({tolerance:.08,angularTolerance:.15})})),analysis:result.analysis};}finally{result?.parts.forEach(shape=>shape.delete());for(const body of bodies.values())body.delete();}}
 if(spec.type==='enclosePrintValidate')return validateEnclosurePrintPose(features,spec);
 if(spec.type==='encloseHingeInspect'){const bodies=kernelBodies(features);try{return inspectEnclosureHinge(bodies,spec.pair);}finally{bodies.forEach(shape=>shape.delete());}}
 if(spec.type==='orthographic'){
  const bodies=kernelBodies(features);
  let simplified,drawingSession=context.drawingSession;
  try{
   const project=shapes=>orthographicProjection(shapes,spec.targets,spec.sections,spec.views,spec.frontFrame,spec.silhouettes,
    includeHoles=>({holes:includeHoles||features.some(f=>f.spec?.profile===pipeProfile||f.outputs?.some(o=>o.threadSource?.spec.profile===pipeProfile))?
     drawingThreadEntries(features,bodies,spec.targets,kernelBodies):[],
     shafts:drawingThreadShaftEntries(features,spec.targets,kernelBodies)}),onProgress,simplified,spec.progressive,{
      memo:drawingProjectionMemo,force:!!spec.refreshProjection,
      session:drawingSession?.variant(shapes===bodies?null:simplified?.bodies),
      identity:shape=>bodyProjectionKey(shape)??null
     });
   if((spec.threadDisplay||spec.simplifyPipeThreads===true||spec.simplifyMetricThreads===true)&&spec.targets?.length){
    onProgress?.({stage:'図面用にねじの位置と寸法を調べています'});
    simplified=drawingThreadBodies(features,spec.targets,kernelBodies,spec,runOperation,onProgress);
    for(const part of simplified.parts)if(part.reason&&bodies.has(part.id)){
     const box=bodies.get(part.id).boundingBox;
     try{part.bounds=box.bounds;}finally{box.delete();}
    }
   }
   // Only the worker opts into this yield. Synchronous callers still run the
   // exact same projection and retain the normal native cleanup in finally.
   if(context.openDrawingSession) drawingSession=yield context.openDrawingSession({bodies,simplified:simplified?.bodies});
   if(simplified?.bodies.size){
     try{
      const projection=project(new Map([...bodies,...simplified.bodies]));
      if(simplified.pipe.length)projection.simplifiedPipeThreads=simplified.pipe;
      if(simplified.metric.length){
       projection.simplifiedMetricThreads=simplified.metric;
       for(const view of Object.values(projection.views)){
        if(view.threadShafts?.length||view.holeMachining?.some(h=>h.thread))view.simplifiedThreadRings=simplified.rings;
       }
      }
      return projection;
     }catch{
      for(const part of simplified.parts)if(simplified.bodies.has(part.id))part.reason='投影できなかったため、元の形状を使用します。';
      for(const t of simplified.threads)t.mode='exact';
      onProgress?.({stage:'元のねじ形状で投影を再試行しています',threadParts:simplified.parts});
     }
   }
   return project(bodies);
  }finally{simplified?.bodies.forEach(body=>body.delete());for(const body of bodies.values())body.delete();}
 }
 if(spec.type==='snapLidInfo'){const bodies=kernelBodies(features);try{return snapLidInfo(bodies.get(spec.target),bodies.get(spec.lidTarget));}finally{for(const body of bodies.values())body.delete();}}
 if(spec.type==='snapLidSamples'||spec.type==='snapLidRim'){
  const bodies=kernelBodies(features);let pieces;
  try{
   const build=spec.type==='snapLidRim'?makeSnapRim:makeSnapSamples;
   pieces=build(bodies.get(spec.target),bodies.get(spec.lidTarget),spec,spec.sampleStep);
   return {outputs:pieces.parts.map((s,i)=>({id:'snap-test-'+i,brep:s.serialize(),...s.mesh({tolerance:.02,angularTolerance:.1})})),analysis:pieces.analysis??{rows:pieces.rows}};
  }finally{pieces?.parts.forEach(s=>s.delete());bodies.forEach(s=>s.delete());}
 }
 if(spec.type==='circularPatternSpacing'){const bodies=kernelBodies(features);try{const base=bodies.get(spec.target);if(!base)throw Error('原型ボディを選択してください');return circularPatternSpacing(base,spec,onProgress);}finally{bodies.forEach(shape=>shape.delete());}}
 if(spec.type==='circularPatternInfo'){const bodies=kernelBodies(features);let entries=[];try{const base=bodies.get(spec.target);if(!base)throw Error('原型ボディを選択してください');entries=patternCavityEntries(base,onProgress);return {cavities:entries.map(({shape,...entry})=>({...entry,...shape.mesh({tolerance:.08,angularTolerance:.15})}))};}finally{entries.forEach(e=>e.shape.delete());bodies.forEach(shape=>shape.delete());}}
 if(spec.type==='svgWrapInfo'){const bodies=kernelBodies(features);try{return svgCylinderInfo(bodies.get(spec.target),spec.surfacePoint);}finally{for(const body of bodies.values())body.delete();}}
 if(spec.type==='exactExtrusionPreview')return prepareExactExtrusion(features,spec,{run:(history,operation)=>runOperation(history,operation,onProgress),bodies:kernelBodies,mesh:shape=>verifiedCadMesh(shape,{tolerance:.08,angularTolerance:.15})});
 if(spec.type==='extrusionToolPreview'){
  const bodies=kernelBodies(features),contactInfo={};let tool;
  try{tool=extrusionTool(spec.feature,bodies,contactInfo,features,onProgress);const {previewParts,...extent}=contactInfo;return {...extent,outputs:previewParts?previewParts.map(part=>({id:spec.feature.id,...part})):[{id:spec.feature.id,...measurePhase('display',()=>tool.mesh({tolerance:.08,angularTolerance:.15}))}]};}
  finally{tool?.delete();for(const body of bodies.values())body.delete();}
 }
 if(spec.type==='preview'){
  const operation=spec.operation;
  // A test print is an explicit export and must finish the full motion check.
  if(operation.type==='coilTestPiece'){
   const piece=yield* runOperationSteps(features,operation,onProgress);
   return {...piece,removed:[]};
  }
  if(operation.type==='coilJoint'){
   const pair=yield* runOperationSteps(features,operation,onProgress,{coilPreview:true});
   return {...pair,removed:[]};
  }
  const result=runOperation(features,operation,onProgress,{shellPreview:operation.type==='shell'});if(result.removed!==undefined)return result;if(operation.type==='fillet'&&result.analysis?.fillets?.some(f=>f.arcRecovery))return {...result,removed:[]};const before=kernelBodies(features),removed=[],added=[],previewWarnings=[],showAdded=operation.type==='pull'&&operation.distance>0;
  try{for(const o of result.outputs){const base=before.get(o.id);if(!base)continue;let tool,cut,after;
   try{
    if(showAdded){after=R.deserializeShape(o.brep).asShape3D();const delta=R.measureVolume(after)-R.measureVolume(base);if(delta<=Math.max(1e-7,R.measureVolume(base)*1e-9))continue;cut=after.cut(base);if(Math.abs(R.measureVolume(cut)-delta)>Math.max(.01,delta*.001))throw Error('追加部分のプレビューを作成できませんでした');added.push({id:o.id,...cut.mesh({tolerance:.08,angularTolerance:.15})});continue;}
    if(operation.type==='extrusion'&&operation.feature.operation==='cut')tool=extrusionTool(operation.feature,before,undefined,features,onProgress);
    else if(operation.type==='trimSurface')tool=surfaceTrimTool(base,before.get(operation.faces?.[0]?.bodyId),operation.faces?.[0],operation.trimSide);
    else if(operation.type==='pipe'&&operation.operation==='切り取り')tool=makePipe(operation.pathFeature||features.find(f=>f.id===operation.path),operation.diameter,operation.hollow==='中空'?operation.wall:0);
    if(tool)cut=base.intersect(tool);
    else{after=R.deserializeShape(o.brep).asShape3D();const delta=R.measureVolume(base)-R.measureVolume(after);if(delta<=Math.max(1e-7,R.measureVolume(base)*1e-9))continue;cut=base.cut(after);if(Math.abs(R.measureVolume(cut)-delta)>Math.max(.01,delta*.001))throw Error('削除部分のプレビューを作成できませんでした');}
    if(R.measureVolume(cut)>1e-7)removed.push({id:o.id,...cut.mesh({tolerance:.08,angularTolerance:.15})});
   }catch(error){
    // The operation above has already succeeded. A separate boolean is only
    // used to colour changed material; its failure must not discard that result.
    // Keep fatal engine errors visible so the client can restart its worker.
    if(error instanceof WebAssembly.RuntimeError||/indirect call to null|null function|memory access out of bounds|unreachable|table index|function signature mismatch|aborted|RuntimeError/i.test(error?.message||''))throw error;
    previewWarnings.push({bodyId:o.id,code:showAdded?'added-preview-unavailable':'removed-preview-unavailable',message:showAdded?'追加部分の色分けを省略しました。加工後の形状は表示できます。':'削られる部分の赤い表示を省略しました。加工後の形状は表示できます。'});
   }finally{after?.delete();cut?.delete();tool?.delete();}
  }for(const id of result.remove){const body=before.get(id);if(body)removed.push({id,...body.mesh({tolerance:.08,angularTolerance:.15})});}return {...result,removed,...(showAdded?{added}:{}),...(previewWarnings.length?{previewWarnings}:{})};}finally{for(const b of before.values())b.delete();}
 }
 if(spec.type==='deleteBodies'){const bodies=kernelBodies(features);try{const ids=[...new Set(spec.targets||[])];if(!ids.length||ids.some(id=>!bodies.has(id)))throw Error('削除するボディを選択してください');return {outputs:[],remove:ids};}finally{for(const b of bodies.values())b.delete();}}
if(spec.type==='compactProject'){const records=[],cache=new Map(),entries=features.flatMap((f,featureIndex)=>(f.cadResult?.outputs||(f.kind==='cadop'?f.outputs:[])||[]).map((o,outputIndex)=>({o,featureIndex,outputIndex}))).filter(e=>e.o.brep);try{for(const [i,{o,featureIndex,outputIndex}] of entries.entries()){onProgress?.({stage:'保存データを整理しています',current:i+1,total:entries.length});if(!cache.has(o.brep))cache.set(o.brep,compactBrep(o.brep));const brep=cache.get(o.brep);if(brep!==o.brep&&brep.length<o.brep.length)records.push({featureIndex,outputIndex,brep});}return {records};}finally{cache.clear();}}if(spec.type==='drawingCoordinates'){const bodies=kernelBodies(features),outputs=[],sources=[];try{for(const id of spec.targets){const shape=bodies.get(id);if(shape)outputs.push({id,vertices:cadMesh(shape).vertices});}for(const source of spec.sources||[]){const original=kernelBodies(features.slice(0,source.index));try{const shape=original.get(source.bodyId);if(shape)sources.push({id:source.bodyId,index:source.index,vertices:cadMesh(shape).vertices});}finally{for(const shape of original.values())shape.delete();}}return {outputs,sources};}finally{for(const shape of bodies.values())shape.delete();}}if(spec.type==='extrusionBatch'){
  const added=[],historyTimings=[];
  for(const original of spec.features){
   const started=spec.measureSteps?performance.now():0;
   const f=batchExtrusionFeature(original,added),history=[...features,...added],input=f.faceBatch||multipleExtrusionTargets(f)||f.barrier||f.untilSolid||f.overlapOnly||f.region?.overlapSource||f.region?.gapFill?history:extrusionTargetHistory(history,f.target,f.region?.cadFace?.bodyId||f.region?.bodyId,f.region?.sourceIds||f.sourceSketchIds||[]);const cadResult=runOperation(input,{type:'extrusion',target:f.target,feature:f},onProgress);added.push({...f,cadResult});
   if(spec.measureSteps)historyTimings.push({id:f.id,type:'extrusion',ms:Math.max(0,performance.now()-started)});
  }
  return {features:added,...(spec.measureSteps?{historyTimings}:{})};
 }
 if(spec.type==='replay'){
  const historyTimings=[];
  function* perform(history,operation){
   const start=performance.now(),result=yield* runOperationSteps(history,operation,onProgress);
   const id=operation.feature?.id||operation.id;
   if(spec.measureSteps&&id)historyTimings.push({id,type:operation.type,ms:Math.max(0,performance.now()-start)});
   return result;
  }
  const updated=yield* replayHistorySteps(spec.before,features,spec.start,perform,remapHistoryReferences,resolveHistoryPartition,onProgress,spec.refreshStart===true,spec.forceFull===true,spec.repairs||[]);
  return {features:updated,...(spec.measureSteps?{historyTimings}:{})};
 }
 if(fullDetail(spec))return detailedFeature(spec,onProgress);
 let organicPaint;
 onProgress?.({stage:'対象ボディを準備しています'});const bodies=kernelBodies(features),outputs=[],remove=[];onProgress?.({stage:'加工後の形状を計算しています'});let analysis,removedPreview;const transferColor=volumeColorTransfer(features,bodies,onProgress);let ribRecords,inspectionBudget=null;const base=bodies.get(spec.target);const axis={X:[1,0,0],Y:[0,1,0],Z:[0,0,1]}[spec.axis]||[0,0,1];const emit=(id,shape,sourceId,materialTransfer,placement,coilSlot,prepared)=>{if(!shape)throw Error('形状を作成できません');if(spec.type==='join'&&(spec.combineMode||'結合')==='結合'||spec.type==='extrusion'&&spec.feature.operation==='join'){const parts=shape.solids;try{const check=analysis?.connectionCheck||{bodies:[]};check.bodies.push({id,count:parts.length,parts:parts.slice(0,100).map(part=>{const box=part.boundingBox;try{return box.bounds.map(p=>[...p]);}finally{box.delete();}}),partial:parts.length>100});analysis={...analysis,connectionCheck:check};}finally{parts.forEach(part=>part.delete());}}if(context.captureThreadShape&&spec.type==='thread'){context.captureThreadShape(id,shape);outputs.push({id});return;}const rasterSpec=spec.type==='svgWrap'&&spec.raster?spec:[...features].reverse().find(f=>f.spec?.raster&&f.outputs?.some(o=>o.id===id))?.spec,imageRelief=!!rasterSpec;const displayMesh=imageRelief||['reinforcementRibSupport','reinforcementRibCoupon'].includes(spec.type)?null:threadDisplayForOperation(features,spec,id,sourceId);let displayBrep;
 const prototype=placement&&bodies.get(sourceId??spec.target);
 const placed=prototype&&!displayMesh&&!imageRelief&&measurePhase('display',()=>
  placedCadMesh(bodyTokens.get(prototype),prototype,shape,placement));
 // Reuse only a detached display snapshot of this closed pair and pose.
 // Refresh findings, source colour and operation metadata in this job.
 const previous=coilSlot?.display;
 const mesh=previous?structuredClone(previous.mesh):prepared?.mesh||placed||measurePhase('display',()=>displayMesh?meshBrep(displayBrep=serializeCadShape(shape),displayMesh):coilSlot?checkedCoilMesh(shape,id!==spec.target):(['reinforcementRibSupport','reinforcementRibCoupon'].includes(spec.type)?reinforcementRibMesh:['extrusion','mirror'].includes(spec.type)?verifiedCadMesh:cadMesh)(shape,{tolerance:imageRelief?({draft:.08,standard:.05,fine:.025}[rasterSpec.rasterSettings?.quality||'standard']):.08,angularTolerance:imageRelief?1.2:.15}));if(imageRelief){mesh.vertices=mesh.vertices.map(v=>Math.round(v*1e5)/1e5);mesh.normals=mesh.normals.map(v=>Math.round(v*1e5)/1e5);}if(!mesh.triangles.length)throw Error('立体が空です');if(imageRelief)R.getOC().BRepTools.Clean(shape.wrapped,true);if(spec.type==='printSupport')onProgress?.({stage:'サポートのソリッドを検査しています'});const report=measurePhase('inspection',()=>inspectOperationHealth(shape,{id,before:bodies.get(sourceId||id),bodies,spec,coilSlot,budget:inspectionBudget||(inspectionBudget=healthBudget())}));if(!report.valid||report.findings.some(f=>f.code==='unexpected-volume'))throw invalidResultError(report);analysis={...analysis,geometryHealth:{version:MODEL_PRECISION.version,rows:[...(analysis?.geometryHealth?.rows||[]),report]}};if(spec.type==='printSupport')onProgress?.({stage:'サポートの保存データを作成しています'});const brep=previous?.brep||prepared?.brep||displayBrep||measurePhase('save',()=>{
  if(placed)return compactPlacementBrep(shape.serialize());
  // The render mesh is already detached. A newly generated shell has no
  // input faces, so cleaning its triangulations cannot affect a source body.
  if(spec.type==='organic'&&spec.mode==='shape'&&!spec.targets?.length)return serializeWithoutMesh(shape);
  return serializeCadShape(shape);
 });const token=rememberBody(brep,shape);
 if(!displayMesh&&!imageRelief&&spec.type==='extrusion')rememberPlacementMesh(token,shape,mesh);
 if(coilSlot&&!displayMesh&&!imageRelief){
  if(previous)onProgress?.({stage:'プレビューの表示データを再利用しています',reusedDisplay:id});
  else if(brep.length<4*1024*1024&&mesh.vertices.length+mesh.triangles.length<750000){
   mesh.planarFaces??=cadPlanarFaceIds(shape);
   coilSlot.display={brep,mesh:structuredClone(mesh)};
  }
 }
 if(spec.type==='printSupport')onProgress?.({stage:'サポートの平面情報を準備しています'});outputs.push({id,...mesh,shapeMetrics:{version:1,volume:report.after.volume,solids:report.after.solids,bounds:report.bounds},...(displayMesh?{displayMesh:{...displayMesh}}:{}),cadCoordinatePrecision:true,planarFaces:mesh.planarFaces||cadPlanarFaceIds(shape),brep});const ids=materialTransfer?.ids??[sourceId??id];transferColor(outputs.at(-1),shape,ids,materialTransfer??{existingOnly:true});
 if(ids.some(source=>source!==id)){
  ribRecords??=currentBodyMeshRecords(features);
  const modes=ids.map(source=>ribRecords.get(source)?.disableAutoSupport).filter(mode=>typeof mode==='boolean');
  if(modes.length)outputs.at(-1).disableAutoSupport=modes.includes(true);
 }
 return displayMesh||imageRelief?null:mesh;};let p=spec;try{
 if(['coilJoint','enclose','shell','fillet','chamfer','move','join','split','mirror','circular','rectangular'].includes(p.type)&&!base)throw Error('対象ボディを選択してください');
 if(p.type==='snapshotPart'){
  // Source document lives only in the worker transaction. Keep one BREP
  // with its volume colors, even when the source is grouped for movement.
  if(!base||!p.id||bodies.has(p.id)||!Array.isArray(p.offset)||p.offset.length!==3||!p.offset.every(x=>Number.isFinite(x)&&Math.abs(x)<=10000))throw Error('元の部品と配置位置を確認してください。');
  const place=shape=>shape.clone().translate(p.offset),copy=place(base);
  try{emit(p.id,copy,p.target,{ids:[p.target],transform:place,copyColor:true});}
  finally{copy.delete();}
 }
 else if(p.type==='gasketGroove'){analysis={...analysis,gasket:makeGasket(base,p,emit)};}
 else if(p.type==='spurGears'){analysis={...analysis,gears:makeGears(bodies,p,emit,onProgress)};}
 else if(p.type==='insertCavity'){
  const insert=insertCavity(base,p,emit);analysis={...analysis,insert};
 }
 else if(p.type==='cablePath'){
  const cable=buildCable(bodies,p,emit);analysis={...analysis,cable};
 }
 else if(p.type==='sprueFrame'){
  const sprueFrame=makeSprues(bodies,p,emit,remove,onProgress);analysis={...analysis,sprueFrame};
 }
 else if(p.type==='bedCompensation'){
  const bedCompensation=compensateBed(bodies,p,emit,onProgress);analysis={...analysis,bedCompensation};
 }
 else if(p.type==='plateSplit'){
  const plateSplit=divideForBed(bodies,p,emit,onProgress);analysis={...analysis,plateSplit};
 }
 else if(p.type==='restoreShape'){
  if(!base||!Array.isArray(p.previous))throw Error('復元先と保存した版を確認してください。');
  const old=kernelBodies(p.previous);
  try{
   const shape=old.get(p.oldId);
   if(!shape)throw Error('この版に選んだ部品がありません。');
   emit(p.target,shape);
   analysis={...analysis,restoredPart:{source:p.oldId,revision:p.revision,target:p.target}};
  }finally{old.forEach(s=>s.delete());}
 }
 else if(p.type==='printSupport'){
  if(typeof p.id!=='string'||!p.id||bodies.has(p.id))throw Error('サポートの作成先が不正です');
  yield;
  const previousSupports=new Set(p.batch===true?features.filter(f=>f.spec?.type==='printSupport').flatMap(f=>f.outputs.map(o=>o.id)):[]);
  previousSupports.delete(p.target);
  const supportBodies=previousSupports.size?new Map([...bodies].filter(([id])=>!previousSupports.has(id))):bodies;
  if(p.protectHinge)p={...p,hingeZones:hingeGuards(features,p.target,p.hingeMargin)};
  const previewSettings=p.preview===true&&p.style==='walls'?validatePrintSupport(p):null;
  // A disabled or absent contact layer cannot change this checked geometry.
  const previewKey=previewSettings?JSON.stringify([
   [...supportBodies].map(([id,shape])=>[id,bodyTokens.get(shape)]),
   printSupportPreviewOptions(previewSettings),
  ]):null;
  const neighbors=p.batch===true?JSON.stringify([...previousSupports].filter(id=>bodies.has(id))
   .map(id=>[id,bodyTokens.get(bodies.get(id))])):null;
  const cachedPreview=previewKey&&printSupportPreviewCache.get(previewKey);
  if(cachedPreview){
   const result=structuredClone(cachedPreview.result);
   if(neighbors!==cachedPreview.neighbors&&result.outputs[0]){
    const shape=R.deserializeShape(result.outputs[0].brep).asShape3D();
    try{
     checkSupportsOverlap(shape,supportBounds(shape),bodies,previousSupports);
     const report=inspectOperationHealth(shape,{id:p.id,bodies,spec:p});
     if(!report.valid)throw invalidResultError(report);
     result.analysis.geometryHealth={version:MODEL_PRECISION.version,rows:[report]};
    }finally{shape.delete();}
   }
   onProgress?.({stage:'検査済みのリブプレビューを再利用しています'});
   const contact=result.analysis.printSupport.contactInterface;
   contact.spacing=previewSettings.interfaceSpacing;
   if(contact.settings){
    contact.width=previewSettings.interfaceLineWidth;
    contact.settings={upper:contactRoleSettings(previewSettings,'upper'),lower:contactRoleSettings(previewSettings,'lower')};
   }
   return result;
  }
  const made=yield* printSupportSteps(supportBodies,p,onProgress,{bodyKey:shape=>bodyTokens.get(shape)});
  try{
   yield;
   if(made.shape&&previousSupports.size)checkSupportsOverlap(made.shape,supportBounds(made.shape),bodies,previousSupports);
   let supportMesh;
   if(made.shape){onProgress?.({stage:'サポートの表示・保存用データを作成しています'});supportMesh=emit(p.id,made.shape);onProgress?.({stage:'3MF出力用の形状を検査しています'});}analysis={...analysis,printSupport:made.analysis,supportLinks:p.lockToModel===false?[]:[{id:p.id+'-model-link',bodies:[...new Set([p.target,...made.analysis.baseBodyIds,p.id])],mode:'support'}]};
   yield;
   const blockers=p.preview||p.batch===true||p.saveSupportExport===true
    ?made.blockers?.map(shape=>{const {vertices,triangles}=printSupportExportMesh(shape);return {vertices,triangles};})||[]:[];
   const autoSupportFaces=made.autoSupportFaces||[];
   if(p.batch===true||p.saveSupportExport===true)analysis.supportExport={
    complete:made.analysis.complete,layerHeight:made.analysis.layerHeight,baseBodyIds:made.analysis.baseBodyIds,blockers,autoSupportFaces};
   if(!p.preview)return {outputs,remove,analysis};
   const targetBody=bodies.get(p.target),targetMeshes=blockers.length?printSupportBodyMesh(targetBody):null;
   const targetMesh=targetMeshes?.render??cadMesh(targetBody);
   const supportPackage=blockers.length?{complete:made.analysis.complete,layerHeight:made.analysis.layerHeight,
    bodies:[...new Set([p.target,...made.analysis.baseBodyIds])].map(id=>({id,...(id===p.target?targetMeshes.output:printSupportBodyMesh(bodies.get(id)).output)}))
     .concat(made.shape?[{id:p.id,...printSupportExportMesh(made.shape,{meshShape:supportMesh?()=>supportMesh:undefined})}]:[]),
    blockers,...(autoSupportFaces.length?{autoSupportFaces}:{})}:null;
   const exportStatus=inspectPrintSupportPackage(supportPackage,{targetId:p.target,supportId:p.id});
   if(analysis.supportExport)analysis.supportExport.complete=exportStatus.ok;
   const supportPreview={body:{id:p.target,...targetMesh},exportStatus,
    ...(made.contactPreview?{contact:made.contactPreview}:{}),
    ...(made.selectedFaces?{selectedFaces:made.selectedFaces}:{}),
    ...(made.roofPreview?{roof:made.roofPreview}:{}),
    ...(made.ribPreview?{ribs:made.ribPreview,skins:made.skinPreview}:{}),
    ...(made.windowCuts?.length?{windowCuts:made.windowCuts}:{}),
    ...(made.columnPreview?.length?{columns:made.columnPreview}:{}),
    ...(made.coverage?{coverage:made.coverage}:{}),
    ...(made.printRegions?{printRegions:made.printRegions}:{}),
    ...(made.adjustmentHints?.length?{adjustmentHints:made.adjustmentHints}:{}),
   };
   const result={outputs,remove,analysis,supportPreview,...(supportPackage?{supportPackage}:{})};
   if(previewKey&&exportStatus.ok){
    const size=JSON.stringify(result).length+(neighbors?.length||0);
    if(size<=8_000_000)printSupportPreviewCache.set(previewKey,{result:structuredClone(result),neighbors},size);
   }
   return result;
  }finally{made.shape?.delete();made.blockers?.forEach(s=>s.delete());}
 }
 else if(p.type==='organicPreview')return previewOrganic(bodies,p,onProgress,features);
 else if(p.type==='organicProbe'){
  if(!base)throw Error('検査する部品を選択してください。');
  const mesh=cadMesh(base,{tolerance:.025,angularTolerance:.10});
  return {rows:probeSupports(mesh,p),outputs:[{id:p.target,...mesh}]};
 }
 else if(p.type==='organic'){
  const info=makeOrganic(bodies,p,(id,shape,source,color)=>{
   if(!id||bodies.has(id))throw Error('有機造形の部品IDが重複しています。');
   // A fine organic shell can have thousands of independently trimmed faces.
   // Bound native meshing storage while keeping the full surface resolution.
   const mesh=measurePhase('display',()=>batchedDisplayMesh(shape));
   emit(id,shape,source,undefined,undefined,undefined,mesh?{mesh}:undefined);
   if(color)outputs.at(-1).materialColor={color,painted:true};
  },onProgress);
  if((p.mode==='merge'||p.mode==='shape')&&!p.keep)remove.push(...(p.targets||[]));
  if(info.paintedMesh){
   const target=outputs.find(o=>o.id===p.id);
   if(target)organicPaint=paintResult(target,transferPigments(info.paintedMesh,target));
   delete info.paintedMesh;
  }
  analysis={...analysis,organic:info};
 }
 else if(p.type==='sculptPreview'){return {mesh:sculptPreview(base,p,onProgress)};}
 else if(p.type==='sculpt'){const shape=makeSculptSolid(base,p,onProgress);try{emit(p.target,shape);}finally{shape.delete();}}
 else if(p.type==='assemblyInfo'){analysis=assemblyReference(bodies,p.reference,p.mode);}
 else if(p.type==='assemblyMate'){
  const plan=assemblyPlan(features,bodies,p),result=runOperation(features,{type:'move',id:p.id,targets:plan.targets,target:plan.targets[0],...plan.transform},onProgress);
  const moved=kernelBodies([{kind:'cadop',...result}]),stationary=new Map([...bodies].filter(([id])=>!plan.targets.includes(id)));
  try{const inspected=inspectAssemblyContact(moved,stationary,{preview:p.preview===true,onProgress});return {...result,analysis:{...result.analysis,assembly:plan,assemblyContact:inspected.report},...(p.preview?{assemblyPreview:{highlights:inspected.highlights,stationary:[{id:p.destination.bodyId,...cadMesh(bodies.get(p.destination.bodyId))}]}}:{})};}finally{for(const shape of moved.values())shape.delete();}
 }
 else if(p.type==='assemblyRelease'){
  if(!assemblyLinks(features,new Set(bodies.keys())).some(link=>link.id===p.linkId))throw Error('解除する固定がありません');
 }
 else if(p.type==='deleteFragment'){
  if(!base)throw Error('削除するソリッドを選択してください');
  const solids=base.solids,vertex=R.makeVertex(p.surfacePoint);let kept;
  try{
   const ranked=solids.map((solid,i)=>({i,d:R.measureDistanceBetween(vertex,solid)})).sort((a,b)=>a.d-b.d);
   if(!ranked.length||ranked[0].d>.2)throw Error('選択した破片が見つかりません。選択し直してください');
   if(ranked[1]&&Math.abs(ranked[1].d-ranked[0].d)<1e-7)throw Error('破片の境界ではなく面の内側を選択してください');
   const remaining=solids.filter((_,i)=>i!==ranked[0].i);
   if(remaining.length){kept=remaining.length===1?remaining[0].clone():R.makeCompound(remaining).asShape3D();emit(p.target,kept);}else remove.push(p.target);
  }finally{kept?.delete();vertex.delete();for(const solid of solids)solid.delete();}
 }
 else if(p.type==='extrusion'){
  if(p.feature.targetBodies&&(!p.feature.targetBodies.length||p.feature.targetBodies.some(id=>!bodies.has(id))))throw Error('加工する対象ボディを1個以上選択してください');
  if(p.feature.operation!=='new'&&!base&&!(multipleExtrusionTargets(p.feature)&&extrusionTargetEntries(p.feature,bodies).length))throw Error('切り取り・結合する対象ボディを選択してください');
  onProgress?.({stage:'押し出す輪郭と立体を準備しています'});
  const tool=faceBatchTool(features,p.feature,bodies,onProgress,context.extrusionPreview),fuseOptions={onProgress,verifyMesh:p.feature.region?.id?.startsWith('grid-cell-')===true};let shape;
  const finishExtrusion=()=>{
   const info=context.extrusionPreview;
   if(info){
    info.outputs=info.previewParts?info.previewParts.map(part=>({id:p.feature.id,...part})):p.feature.operation==='new'?outputs.map(({id,vertices,triangles})=>({id,vertices,triangles})):[{id:p.feature.id,...measurePhase('display',()=>tool.mesh({tolerance:.08,angularTolerance:.15}))}];
    delete info.previewParts;

   }
   return {outputs,remove,...(analysis?{analysis}:{})};
  };
  try{if(p.feature.operation==='new'){emit(p.feature.id,tool);const source=copiedThreadSource(features,p.feature);if(source)outputs.at(-1).threadSource=source;return finishExtrusion();}
   if(p.feature.operation==='cut'&&multipleExtrusionTargets(p.feature)){for(const [id,body] of extrusionTargetEntries(p.feature,bodies)){let cut;try{cut=body.cut(tool);const originalVolume=R.measureVolume(body),remainingVolume=R.measureVolume(cut);if(originalVolume-remainingVolume<=Math.max(1e-7,originalVolume*1e-9))continue;if(Math.abs(remainingVolume)<1e-9){remove.push(id);continue;}const check=new (R.getOC().BRepCheck_Analyzer)(cut.wrapped,true,false);try{if(!check.IsValid())throw Error('加工後の形状が不正です。距離や輪郭を変更してください');}finally{check.delete();}emit(id,cut);}finally{cut?.delete();}}if(!outputs.length&&!remove.length)throw Error('切り取り形状がボディと重なっていません。方向・距離・対象を確認してください');return finishExtrusion();}
   if(p.feature.operation==='join'&&multipleExtrusionTargets(p.feature)){
    onProgress?.({stage:'押し出しと各ボディの接触を判定しています'});
    const {bodyIds:contact,sourceContactIds}=extrusionJoinContacts(p.feature,tool,bodies);
    assertExtrusionJoinContacts(p.feature,contact);
    if(!contact.length)throw Error('押し出し形状が結合対象のボディと接していません。方向・距離を確認してください');
    analysis={extrusionJoin:extrusionJoinInfo(p.feature,tool,bodies,contact,sourceContactIds)};
    const anchor=contact.includes(p.target)?p.target:contact[0];let joined=fuseSolid(bodies.get(anchor),tool,fuseOptions);
    try{for(const id of contact)if(id!==anchor){const next=fuseSolid(joined,bodies.get(id),fuseOptions);joined.delete();joined=next;}emit(anchor,joined,undefined,{ids:[anchor,...contact]});remove.push(...contact.filter(id=>id!==anchor));return finishExtrusion();}finally{joined.delete();}
   }
   if(p.feature.operation==='join'&&!isContactDistance(R.measureDistanceBetween(base,tool)))throw Error('押し出し形状が結合対象のボディと接していません。方向・距離・対象を確認してください');
   shape=p.feature.operation==='cut'?base.cut(tool):fuseSolid(base,tool,fuseOptions);if(p.feature.operation==='cut'&&Math.abs(R.measureVolume(shape))<1e-9){remove.push(p.target);return finishExtrusion();}if(p.feature.operation==='cut')requireMaterialRemoval(base,shape,{tools:[tool],bodyId:p.target});const check=new (R.getOC().BRepCheck_Analyzer)(shape.wrapped,true,false);try{if(!check.IsValid())throw Error('加工後の形状が不正です。距離や輪郭を変更してください');}finally{check.delete();}emit(p.target,shape);return finishExtrusion();}finally{shape?.delete();tool.delete();}
 }
 else if(p.type==='cylinderHolderTest'){const result=makeCylinderHolderTest(base,p,onProgress);try{emit(p.id+'-ring',result.parts[0]);analysis=result.analysis;}finally{result.parts.forEach(shape=>shape.delete());}}
 else if(p.type==='cylinderHingeInfo'){analysis=cylinderHingeInfo(base);}
 else if(p.type==='cylinderHinge'){if(bodies.has(p.id+'-lid'))throw Error('蓋のボディIDが重複しています');const result=makeCylinderHinge(base,p,onProgress);try{emit(p.target,result.parts[0]);emit(p.id+'-lid',result.parts[1]);analysis=result.analysis;}finally{result.parts.forEach(shape=>shape.delete());}}
 else if(p.type==='ballJointInfo'){analysis=ballJointInfo(base);}
 else if(p.type==='ballJoint'){if(bodies.has(p.id+'-socket')||bodies.has(p.id+'-nut'))throw Error('ジョイントのボディIDが重複しています');const result=makeBallJoint(base,p,onProgress);try{for(const [i,id]of [p.target,p.id+'-socket',p.id+'-nut'].entries())emit(id,result.parts[i]);analysis=result.analysis;}finally{result.parts.forEach(shape=>shape.delete());}}
 else if(p.type==='fitCoupons'){const result=makeFitCoupons(p,onProgress);try{for(const part of result.parts)emit(p.id+'-'+part.role+'-'+part.key,part.shape);analysis=result.analysis;}finally{result.parts.forEach(part=>part.shape.delete());}}
 else if(p.type==='bossFitTest'){const result=makeBossFitTest(p,onProgress);try{for(const part of result.parts)emit(p.id+'-'+part.role+'-'+part.key,part.shape);analysis=result.analysis;}finally{result.parts.forEach(part=>part.shape.delete());}}
 else if(p.type==='reinforcementRibCoupon'){
  const parts=p.mode==='local'?makeLocalRibCoupon(base,p,bodies,onProgress):makeRibCoupons(p,onProgress);try{for(const part of parts){if(bodies.has(part.id))throw Error('試験片のIDが重複しています。');emit(part.id,part.shape);outputs.at(-1).disableAutoSupport=true;}analysis={variants:parts.map(part=>({number:part.number,id:part.id,settings:part.settings,analysis:part.analysis})),trial:true};}finally{parts.forEach(part=>part.shape.delete());}
 }
 else if(p.type==='reinforcementRibSupport'){
  const records=currentBodyMeshRecords(features);for(const target of p.targets||[p.target])if(records.get(target)?.disableAutoSupport!==undefined)throw Error('この部品には補強リブサポートを追加済みです。履歴の工程から編集してください。');
  if(p.suggestStructures===true)return {outputs:[],remove:[],analysis:compareRibStructures(bodies,p,onProgress)};
  if(p.validateFeedback===true)return {outputs:[],remove:[],analysis:validateRibFeedback(base,p,bodies,onProgress)};
  if(p.suggestReduction===true)return {outputs:[],remove:[],analysis:suggestRibReduction(base,p,bodies,onProgress)};
  if(p.removalAnimation===true)return {outputs:[],remove:[],analysis:ribRemovalAnimation(base,p,bodies,onProgress)};
  if(p.suggestRepairs===true)return {outputs:[],remove:[],analysis:suggestRibRepairs(base,p,bodies,onProgress)};
  if(p.suggestHeights===true)return {outputs:[],remove:[],analysis:ribShapeLevels(base,reinforcementRibSettings(p))};
  if(p.suggest===true)return {outputs:[],remove:[],analysis:{candidates:suggestReinforcementRibs(base,p,bodies,onProgress)}};
  const result=prepareRibBatch(bodies,p,onProgress);try{remove.push(...(result.remove||[]));for(const part of result.parts){emit(part.target,part.shape);outputs.at(-1).disableAutoSupport=part.analysis.disableAutoSupport;}analysis=result.analysis;
   if(p.previewRib)return {outputs,remove,analysis,ribPreview:result.parts.length===1?result.parts[0].ribPreview:undefined,ribPreviews:result.parts.map(part=>({id:part.target,...part.ribPreview})),stumpPreviews:result.parts.flatMap(part=>(part.stumpPreviews||[]).map(mesh=>({id:part.target,...mesh})))};
  }finally{result.parts.forEach(part=>part.shape.delete());}
 }
 else if(p.type==='ratchet'){
  if(typeof p.id!=='string'||!p.id||bodies.has(p.id)||bodies.has(p.id+'-frame'))throw Error('ラチェットの作成先が不正です');
  onProgress?.({stage:p.pawlSide==='inside'?'中心のばね爪と内歯リングを作成しています':'爪車とばね爪付きの外枠を作成しています'});
  const made=makeRatchetMechanism(p);
  try{emit(p.id,made.wheel);emit(p.id+'-frame',made.frame);analysis={...analysis,ratchet:made.info};}
  finally{made.wheel.delete();made.frame.delete();}
 }
 else if(p.type==='simpleBoss'){const result=makeSimpleBoss(base,p);try{emit(p.target,result.shape);analysis=result.analysis;}finally{result.shape.delete();}}
 else if(p.type==='nutPocket'||p.type==='nutPocketPreview'){
  if(p.nut&&bodies.has(p.sourceBody))throw Error('六角ナットの作成先が既存のボディと重なっています');
  const nut=p.nut?newPocketNut(p.nut):bodies.has(p.sourceBody)?nutPocketSource(features,p.sourceBody):null;
  const result=makeNutPocket(base,p,nut);
  try{emit(p.target,result.shape);analysis=result.analysis;}finally{result.shape.delete();}
  if(p.nut&&p.type==='nutPocket'){
   onProgress?.({stage:'六角ナットのねじ山を作成しています'});
   const generated=makeHexNut(freeHexNutSettings(p.nut),(history,operation)=>runOperation(history,operation,onProgress));
   outputs.push(...generated.outputs);
  }
 }
 else if(p.type==='qrCode'){if(bodies.has(p.id))throw Error('QRコードのボディIDが重複しています');const result=makeQrCode(p,onProgress);try{emit(p.id,result.shape);analysis=result.analysis;}finally{result.shape.delete();}}
 else if(p.type==='bossJoint'){
  const pinId=p.mode==='split'?p.id+'-pin':p.pinTarget;
  if(p.mode==='split'&&bodies.has(pinId))throw Error('棒側のボディIDが重複しています');
  const result=makeBossJoint(base,bodies.get(p.pinTarget),p,onProgress);
  try{
   emit(p.target,result.parts[0]);emit(pinId,result.parts[1]);
   for(let i=2;i<result.parts.length;i++){
    const keyId=p.id+'-b4-'+(i-1);
    if(bodies.has(keyId))throw Error('B4角ピンのボディIDが重複しています');
    emit(keyId,result.parts[i]);
   }
   analysis=result.analysis;
  }finally{result.parts.forEach(shape=>shape.delete());}
 }
 else if(p.type==='slideLid'){const lidId=p.id+'-lid';if(bodies.has(lidId))throw Error('蓋のボディIDが既存のボディと重なっています');const result=makeSlideLid(base,p);try{emit(p.target,result.body);emit(lidId,result.lid);analysis=result.analysis;}finally{result.body.delete();result.lid.delete();}}
 else if(p.type==='snapLid'){if(p.target===p.lidTarget)throw Error('本体と蓋は別のボディを選択してください');const result=makeSnapLid(base,bodies.get(p.lidTarget),p);try{emit(p.target,result.body);emit(p.lidTarget,result.lid);analysis=result.analysis;}finally{result.body.delete();result.lid.delete();}}
 else if(p.type==='storageTray'){if(!p.id||bodies.has(p.id))throw Error('作成先が不正です');const made=makeStorageTray(bodies,p,onProgress,{bodyKey:shape=>bodyTokens.get(shape)});try{emit(p.id,made.shape);analysis={...analysis,storageTray:made.info};}finally{made.shape.delete();}}
 else if(p.type==='dovetail'||p.type==='offsetHinge'){
  const make=p.type==='offsetHinge'?makeOffsetHinge:makeDovetail;
  const made=make(bodies,p,onProgress);
  try{
   for(const item of made.items)emit(item.id,item.shape);
   if(p.type==='offsetHinge'&&(p.diagnosePrint===true||p.diagnosePrint==='current')){
    onProgress?.({stage:p.diagnosePrint==='current'?'選択中の向きの接地と浮きを確認しています':'印刷方向ごとに接地面積・浮き・ブリッジを比較しています'});
    made.info.printCheck=hingePrintCheck(p,made.info,outputs,candidate=>makeOffsetHinge(bodies,candidate));
   }
   analysis={...analysis,[p.type]:made.info};
  }
  finally{made.items.forEach(item=>item.shape.delete());}
 }
 else if(p.type==='honeycomb'){const made=makeHoneycomb(base,p,onProgress);try{emit(p.target,made.shape);analysis={...analysis,honeycomb:made.info};}finally{made.shape.delete();}}
 else if(p.type==='svgWrap'){if(!base)throw Error('対象ボディが見つかりません');const wrapped=wrapSvgSolid(base,p,onProgress);try{emit(p.target,wrapped.shape);analysis=wrapped.info;}finally{wrapped.shape.delete();}}
 else if(p.type==='trimSurface'){const selection=p.faces?.[0];const result=trimSurface(base,bodies.get(selection?.bodyId),selection,p.trimSide);try{emit(p.target,result);}finally{result.delete();}}
 else if(p.type==='trimInterior'){const selection=p.faces?.[0];const result=trimInterior(base,bodies.get(selection?.bodyId),selection);try{emit(p.target,result);}finally{result.delete();}}
 else if(p.type==='surfaceRelief'){
  const result=surfaceRelief(base,p,extrudeProfile);
  try{emit(p.operation==='new'?p.id:p.target,result);}finally{result.delete();}
 }
 else if(p.type==='pipe'){
 const tool=makePipe(p.pathFeature||features.find(f=>f.id===p.path),p.diameter,p.hollow==='中空'?p.wall:0);let result;
 try{if(p.operation==='新規ボディ'){result=tool.clone();}else{if(!base)throw Error('対象ボディを選択してください');result=p.operation==='切り取り'?base.cut(tool):fuseSolid(base,tool,{onProgress});if(p.operation==='切り取り')requireMaterialRemoval(base,result,{tools:[tool],bodyId:p.target});}const check=new (R.getOC().BRepCheck_Analyzer)(result.wrapped,true,false);try{if(!check.IsValid())throw Error('この経路と太さではパイプを作成できません。外径を小さくしてください');}finally{check.delete();}emit(p.operation==='新規ボディ'?p.id:p.target,result);}finally{result?.delete();tool.delete();}
 }
 else if(p.type==='sphere'){
 if(!Number.isFinite(p.radius)||p.radius<=0||![p.x,p.y,p.z].every(Number.isFinite))throw Error('半径は0より大きい数値、中心位置は数値で指定してください');
 const shape=R.makeSphere(p.radius).translate([p.x,p.y,p.z]);try{emit(p.id,shape);}finally{shape.delete();}
 }
 else if(p.type==='shell'){
  onProgress?.({stage:'開口面を確認し、壁厚に合わせて内外の面を作成しています'});
  const sourceHistory=p.direction!=='外側'?decoratedShellHistory(features,p.target):null;
  const captureRemoved=context.shellPreview?cavity=>{
   removedPreview=[{id:p.target,...cavity.mesh({tolerance:.08,angularTolerance:.15})}];
  }:null;
  let shape;
  if(p.extrusionOnly===true){
   const index=shellExtrusionIndex(features,p.target);
   if(index<0)throw Error('対象ボディの直前の工程が結合の押し出しではありません');
   const feature=features[index],history=features.slice(0,index),before=kernelBodies(history);
   let extrusion;
   try{
    extrusion=faceBatchTool(history,feature,before,onProgress);
    const previous=[p.target,...feature.cadResult.remove].map(id=>before.get(id)).filter(Boolean);
    const depth=feature.endPlane?depthToFacePlane(feature,feature.endPlane):feature.depth;
    const direction=basisFor(feature.region||feature).n.multiplyScalar(Math.sign(depth)).toArray();
    if(p.thickness>=Math.abs(depth)*(feature.symmetric?2:1)-1e-7)throw Error('壁厚は押し出し部分の深さより小さくしてください');
    shape=shellJoinedExtrusion(base,extrusion,previous,direction,p,captureRemoved);
   }finally{extrusion?.delete();before.forEach(body=>body.delete());}
  }else if(sourceHistory){
   const sourceBodies=kernelBodies(sourceHistory);
   try{
    const source=sourceBodies.get(p.target),info=svgCylinderInfo(source,features[sourceHistory.length].spec.surfacePoint);
    const captureDecoratedRemoved=context.shellPreview?cavity=>{
     // Intersect with the simple cavity directly. Subtracting two decorated
     // bodies repeats the expensive comparison of every identical SVG face.
     const removed=base.intersect(cavity);
     try{removedPreview=R.measureVolume(removed)>1e-7?[{id:p.target,...removed.mesh({tolerance:.08,angularTolerance:.15})}]:[];}
     finally{removed.delete();}
    }:null;
    shape=shellDecoratedBody(base,source,p,circularLoftInfoForBody(sourceHistory,p.target),info.radius,captureDecoratedRemoved);
   }
   finally{for(const body of sourceBodies.values())body.delete();}
  }else shape=shellBody(base,p,circularLoftInfoForBody(features,p.target),null,captureRemoved,extension=>{
   analysis={...analysis,shellOpeningExtension:extension};
   if(context.shellPreview)removedPreview=[];
  });
  try{onProgress?.({stage:'シェルの面の接続と表示を確認しています'});emit(p.target,shape);}finally{shape.delete();}
 }
 else if(p.type==='filletRadiusSearch'){
  const operation=p.operation;if(operation?.type!=='fillet')throw Error('フィレットの対象を選択してください');
  const ids=operation.edges?.length?[...new Set(operation.edges.map(e=>e.bodyId))]:operation.targets?.length?[...new Set(operation.targets)]:[operation.target],entries=[];
  const outputFor=(result,info)=>{
   const start=outputs.length;
   try{for(const item of result.items)emit(item.id,item.shape);return {outputs:outputs.slice(start),remove:[],removed:[],analysis:{fillets:result.items.map(({id,edgeCount,normalized,arcRecovery})=>({bodyId:id,radius:info.radius,edges:edgeCount,normalized,...(arcRecovery?{arcRecovery}:{})})),filletRadiusSearch:{...info,bodies:ids.length,edges:result.items.reduce((n,item)=>n+item.edgeCount,0)}}};}
   finally{outputs.length=start;}
  };
  let found,checkpoint;
  try{
   for(const id of ids){
    let solid=bodies.get(id);if(!solid)throw Error('対象ボディを選択してください');
    const repaired=legacyArcBody(features,id,solid,{makeSolid:featureSolid,run:runOperation,onProgress});if(repaired){solid.delete();solid=repaired.shape;bodies.set(id,solid);}
    const references=operation.edges?.length?operation.edges.filter(e=>e.bodyId===id):operation.edgePoint?[{point:operation.edgePoint}]:[],basis=operation.face?basisFor(operation.face):null;
    entries.push({id,arcRecovery:repaired?.info,trial:prepareFilletRadiusTrial(solid,{references,plane:basis?{normal:basis.n.toArray(),offset:operation.face.offset}:null})});
   }
   onProgress?.({filletRadiusSelection:entries.map(entry=>({bodyId:entry.id,references:entry.trial.references()}))});
   // Establish a full-selection checkpoint before probing large blends. On
   // joined thin walls, the first oversized OCCT Build can trap instead of
   // reporting IsDone=false, even though smaller common radii are valid.
   found=searchFilletRadius({upperRadius:operation.radius,initialRadius:Math.min(operation.radius,.1),expand:p.expand===true,onProgress,trial:radius=>{
    const items=[];try{for(const entry of entries){let rounded;try{rounded=entry.trial.test(radius);}catch(error){error.diagnostics={...(error.diagnostics||{kind:'fillet',certainty:'body',edges:[]}),bodyIds:[entry.id],edges:(error.diagnostics?.edges||[]).map(edge=>({...edge,bodyId:entry.id}))};throw error;}items.push({id:entry.id,arcRecovery:entry.arcRecovery,...rounded});}return {items,dispose:()=>items.forEach(item=>item.shape.delete())};}
    catch(error){items.forEach(item=>item.shape.delete());throw error;}
   },onFailure:limiting=>onProgress?.({filletRadiusFailure:limiting}),onVerified:(result,info)=>{checkpoint=outputFor(result,info);onProgress?.({stage:'全対象へ適用できる R'+info.radius.toFixed(2)+' mmを確認しました',filletRadiusCheckpoint:checkpoint,filletRadiusVerified:checkpoint.analysis.filletRadiusSearch});}});
   const {result,...info}=found;return {...checkpoint,analysis:{...checkpoint.analysis,filletRadiusSearch:{...checkpoint.analysis.filletRadiusSearch,...info}}};
  }finally{found?.result.dispose();entries.forEach(entry=>entry.trial.dispose());}
 }
 else if(['fillet','chamfer'].includes(p.type)){
  const groups=p.edges?.length?[...new Set(p.edges.map(e=>e.bodyId))]:p.targets?.length?[...new Set(p.targets)]:[p.target],results=[],acceptedEdges=[],rejectedEdges=[];let skipped=0,untested=0,partial=false,limitReason;
  for(const id of groups){
   let solid=bodies.get(id);if(!solid)throw Error('対象ボディを選択してください');
   if(isFilletBodySuppressed(p,id)){emit(id,solid);results.push({bodyId:id,radius:p.radius,edges:0,suppressed:true});continue;}
   const repaired=p.type==='fillet'?legacyArcBody(features,id,solid,{makeSolid:featureSolid,run:runOperation,onProgress}):null;
   if(repaired){solid.delete();solid=repaired.shape;bodies.set(id,solid);}
   const references=p.edges?.length?p.edges.filter(e=>e.bodyId===id):p.edgePoint?[{point:p.edgePoint}]:[],basis=p.face?basisFor(p.face):null;
   const selection={references,plane:basis?{normal:basis.n.toArray(),offset:p.face.offset}:null};let result;
   let checkpointShape=null,checkpointOutput=null;
   const onCheckpoint=onProgress?state=>{
    // Only validated combined shapes reach this callback. Mesh each new safe
    // shape once; later rejected contours only update its remaining-edge list.
    if(state.shape!==checkpointShape){const length=outputs.length;try{emit(id,state.shape);checkpointOutput=outputs.at(-1);checkpointShape=state.shape;}finally{outputs.length=length;}}
    const edges=[...acceptedEdges,...state.references.map(edge=>({...edge,bodyId:id}))],pendingBodies=groups.slice(groups.indexOf(id)+1);
    onProgress({stage:'確認済みのフィレットを保持しています',filletCheckpoint:{outputs:[...outputs,checkpointOutput],remove:[...remove],removed:[],analysis:{fillets:[...results,{bodyId:id,radius:p.radius,edges:state.accepted,normalized:state.normalized,...(repaired?{arcRecovery:repaired.info}:{})}],partialFillet:{accepted:edges.length,skipped:skipped+state.skipped,untested:untested+state.untested,radius:p.radius,edges,rejected:[...rejectedEdges,...state.rejected.map(edge=>({...edge,bodyId:id}))],...(pendingBodies.length?{pendingBodies}:{})}}}});
   }:undefined;
   try{result=p.type==='chamfer'?chamferSolid(solid,p.distance,selection,onProgress):p.partialMode==='offer'?planPartialFillet(solid,p.radius,selection,onProgress,{onCheckpoint}):filletSolid(solid,p.radius,selection,onProgress);if(result.partial){partial=true;skipped+=result.partial.skipped;untested+=result.partial.untested;if(result.partial.limitReason)limitReason=result.partial.limitReason;rejectedEdges.push(...result.partial.rejected.map(edge=>({...edge,bodyId:id})));}if(p.partialMode==='offer')acceptedEdges.push(...(result.references||[]).map(edge=>({...edge,bodyId:id})));if(!result.partial||result.edgeCount)emit(id,result.shape);results.push({bodyId:id,...(p.type==='chamfer'?{distance:result.distance}:{radius:result.radius}),edges:result.edgeCount,normalized:result.normalized,...(repaired?{arcRecovery:repaired.info}:{})});}catch(error){if(error.diagnostics)error.diagnostics={...error.diagnostics,bodyIds:[id],edges:error.diagnostics.edges.map(edge=>({...edge,bodyId:id}))};throw error;}finally{result?.shape.delete();}
   if(p.partialMode==='offer'&&onProgress&&acceptedEdges.length&&groups.indexOf(id)<groups.length-1)onProgress({stage:'確認済みのボディを保持しています',filletCheckpoint:{outputs:[...outputs],remove:[...remove],removed:[],analysis:{fillets:[...results],partialFillet:{accepted:acceptedEdges.length,skipped,untested,radius:p.radius,edges:[...acceptedEdges],rejected:[...rejectedEdges],pendingBodies:groups.slice(groups.indexOf(id)+1)}}}});
  }
  analysis=p.type==='chamfer'?{chamfers:results}:{fillets:results};if(partial){if(!acceptedEdges.length)throw Object.assign(Error(untested?'検査上限までに適用できる辺を確認できませんでした。辺を絞って再実行してください。元のボディは変更していません':'指定半径でフィレットを掛けられる辺が見つかりませんでした。元のボディは変更していません'),{code:untested?'fillet-budget':'fillet-geometry',diagnostics:{kind:'fillet',certainty:'selected-edges',bodyIds:groups,edges:rejectedEdges}});analysis.partialFillet={accepted:acceptedEdges.length,skipped,untested,...(limitReason?{limitReason}:{}),radius:p.radius,edges:acceptedEdges,rejected:rejectedEdges};}
 }
 else if(p.type==='copiedThread'){
 const source=p.copySource,adjusted=p.copyDistance?allThreadPullSpec(source.spec,-p.copyDistance):source.spec,result=regeneratedThread(source,adjusted),copyBodies=kernelBodies([{kind:'cadop',...result}]);let shape;
 try{shape=featureSolid(p.copyFeature,copyBodies);emit(p.target,shape);}finally{shape?.delete();for(const body of copyBodies.values())body.delete();}
 }
 else if(p.type==='motionRelief'){
  const {body,info}=motionRelief(bodies,p,(solid,plan)=>repeatedBodyRevolution(features,solid,plan,onProgress),onProgress);
  try{emit(p.target,body);analysis={...analysis,motionRelief:info};}finally{body.delete();}
 }
 else if(p.type==='pull'){
  if(!Number.isFinite(p.distance)||Math.abs(p.distance)<.001)throw Error('プル距離は0.001 mm以上の絶対値で指定してください');
  const selected=p.faces||[],ids=p.allThreadFaces?[p.target]:[...new Set(selected.map(f=>f.bodyId))];
  if(!ids.length)throw Error('プルする面を選択してください');
  for(const id of ids){
   const body=bodies.get(id),faces=selected.filter(f=>f.bodyId===id);if(!body)throw Error('選択ボディがありません');
   if(p.trialFit)checkFitSurface(body,faces[0],p.trialFit.mode);
   const source=p.trialFit?null:threadSource(features,id);
   if(p.allThreadFaces&&!source)throw Error('編集可能なねじがあるボディを選択してください');
   const updated=source?(p.allThreadFaces?allThreadPullSpec(source.spec,p.distance):source.spec.type==='copiedThread'?null:threadPullSpec(kernelBodies(source.features).get(id),body,faces,source.spec,p.distance)):null;
   if(updated){const result=regeneratedThread(source,updated);for(const output of result.outputs)outputs.push({...output,threadSource:{...source,spec:updated}});}
   else {const pulled=pullFaces(body,faces,p.distance);try{emit(id,pulled);}finally{pulled.delete();}}
  }
 }
 else if(p.type==='coilJoint'){
  const result=yield* makeCoilJointSteps(base,p,onProgress,{preview:context.coilPreview===true,inspectOnly:context.coilInspect===true,preferredAxis:jointSourceAxis(features,p.target)});
  analysis=result.analysis;
  if(context.coilInspect===true)return {analysis};
  if(context.coilPreview&&result.viewFrames)analysis.coilViewFrames=result.viewFrames;
  try{
   onProgress?.({stage:'表示データを作成しています'});
   const {templates,matrices,displaySlots,parts}=result;
   const placedTemplate=(shape,i)=>{
    if(displaySlots[i].display||!templates.items[i])return;
    const mesh=placeCoilMesh(shape,templates.items[i],matrices[i]);
    if(!mesh){
     if(templates.from?.[i]==='archive')templates.repair=true;
     templates.items[i]=null;
     if(templates.from)templates.from[i]=null;
     return;
    }
    const from=templates.from?.[i];
    onProgress?.({stage:from?(i?'蓋':'本体')+'の表示データを再利用しています':'表示位置を更新しました',transformedCoilMesh:i===0?'body':'lid',
     ...(from?{reusedCoilMesh:i?'lid':'body',coilMeshSource:from}:{}),
     ...(i===1&&templates.parallel?{parallelCoilMesh:true}:{})});
    return {mesh};
   };
   if(templates.pendingBody){
    templates.items[0]=yield {type:'coilDisplay',pending:templates.pendingBody};
    templates.pendingBody=null;
   }
   const ready=parts.map(placedTemplate);
   const emitSide=i=>{
    const mesh=emit(i===0?p.target:p.id+'-lid',parts[i],undefined,undefined,undefined,displaySlots[i],ready[i]);
    const target=templates.targets?.[i];
    if(!templates.items[i]&&mesh){
     templates.items[i]=rememberCoilMesh(parts[i],mesh,matrices[i]);
     if(target?.part)target.dirty=true;
     else templates.repair=true;
    }
    if(target)target.mesh=templates.items[i];
   };
   let emitted=false;
   const body=()=>{if(!emitted){emitSide(0);emitted=true;}};
   if(templates.pending){
    const mesh=yield {type:'coilDisplay',pending:templates.pending,body};
    templates.pending=null;
    if(mesh){templates.items[1]=mesh;templates.parallel=true;ready[1]=placedTemplate(parts[1],1);}
   }else if(!ready[1]&&!displaySlots[1].display&&typeof Worker!=='undefined'&&(globalThis.navigator?.hardwareConcurrency??1)>=4&&(globalThis.navigator?.deviceMemory??4)>=4){
    const brep=serializeCadShape(parts[1]);
    if(brep.length<=4*1024*1024){
     const remote=yield {type:'coilDisplay',brep,body};
     const mesh=acceptCoilMesh(parts[1],remote);
     if(mesh){
      ready[1]={brep,mesh};
      onProgress?.({stage:'本体と蓋の表示データを並行して作成しました',parallelCoilMesh:true});
     }
    }
   }
   body();emitSide(1);
   if(!context.coilPreview)yield* archiveCoilJoint(result.analysis,onProgress);
  }finally{result.parts.forEach(shape=>shape.delete());}
 }
 else if(p.type==='enclose'){if(p.faces?.some(f=>f.bodyId&&f.bodyId!==p.target))throw Error('同じ対象ボディの開口面を選択してください');const parts=encloseParts(base,p);analysis={...(parts.analysis||{boxExtra:0,effectiveClearance:p.clearance}),...(parts.hingeFrame?{hingeFrame:parts.hingeFrame}:{})};try{parts.forEach((shape,i)=>emit(i?p.id+'-part2':p.id,shape));}finally{parts.forEach(shape=>shape.delete());}}
 else if(p.type==='reinforcementRibLayout'){
  if(assemblyLinks(features,new Set(bodies.keys())).some(link=>link.bodies.some(id=>p.targets?.includes(id))))throw Error('固定された部品は、固定を解除するか印刷用に複製してから配置してください。');
  const r=makeRibAutoLayout(bodies,p,onProgress);try{analysis=r.analysis;for(const part of r.parts){emit(part.target,part.shape,undefined,{ids:part.sourceIds});Object.assign(outputs.at(-1),{brimWidth:part.brimWidth,disableAutoSupport:part.disableAutoSupport,ribPlate:{index:part.plate,offset:part.offset,bed:p.bed||[180,180,180],profile:part.profile,keepouts:part.keepouts,layoutId:p.id}});}remove.push(...r.remove);analysis.ribPreviews=r.aidMeshes;}finally{r.parts.forEach(part=>part.shape.delete());}
 }
 else if(p.type==='printLayout'){
  const copy=p.copy===true;
  if(!copy&&assemblyLinks(features,new Set(bodies.keys())).some(link=>link.bodies.some(id=>!p.targets||p.targets.includes(id))))throw Error('固定された部品は印刷用に複製するか、「移動／回転」でまとめて動かすか、固定を解除してから印刷配置してください');
  const items=printLayoutBounds(bodies,p.targets);
  if(p.placementOverrides){
   validatePrintPlan(p);
   const {plates}=planPrintPlates(items,p);
   if(plates.length!==1)throw Error('モデルに適用する部品は1枚のプレートに収めてください');
   analysis=plates[0];
  }else analysis=planPrintLayout(items,p);
  if(copy){
   if(!p.id||typeof p.id!=='string')throw Error('複製先の工程IDがありません');
   analysis.placements=analysis.placements.map((placement,index)=>({...placement,outputId:index?p.id+'-copy-'+index:p.id}));
   if(analysis.placements.some(p=>bodies.has(p.outputId)))throw Error('複製先のボディIDが重複しています');
  }
  for(const placement of analysis.placements){
   const outputId=placement.outputId??placement.id;
   const matrix=printPlacementMatrix(placement);
   // The move command applies rotations in X, Y, Z order about the origin.
   const {x,y,z}=new THREE.Euler().setFromRotationMatrix(matrix,'ZYX');
   const rotation=[x,y,z].map(angle=>Math.round(angle*180/Math.PI));
   const translation=matrix.elements.slice(12,15);
   const place=source=>{
    let moved=source.clone();
    try{
     for(const [index,degrees] of rotation.entries()){
      if(!degrees)continue;
      const axis=[0,0,0];axis[index]=1;
      moved=moved.rotate(degrees,[0,0,0],axis);
     }
     return moved.translate(translation);
    }catch(error){moved.delete();throw error;}
   };
   const moved=place(bodies.get(placement.id));
   try{
    emit(outputId,moved,placement.id,{ids:[placement.id],transform:place,existingOnly:!copy,copyColor:copy},rigidMove({rotation,x:translation[0],y:translation[1],z:translation[2]}));
    const source=threadSource(features,placement.id);
    if(source)outputs.at(-1).threadSource={...source,transforms:[...(source.transforms||[]),{
     type:'move',target:placement.id,...(copy?{copy:true,id:outputId}:{}),rotation,x:translation[0],y:translation[1],z:translation[2]
    }]};
   }finally{moved.delete();}
  }
 }
 else if(p.type==='move'){
  const grouped=assemblyTargets(features,p.targets||[p.target],new Set(bodies.keys()));p={...p,targets:grouped,...(p.contactMove?{contactMove:{...p.contactMove,obstacles:p.contactMove.obstacles?.filter(id=>!grouped.includes(id))}}:{})};spec=p;
  if(p.contactMove){const contactMove=resolveContactMove(bodies,p,onProgress);p={...p,...contactMove.transform};spec=p;analysis={...analysis,contactMove};}
  if(p.targets!==undefined&&(!Array.isArray(p.targets)||!p.targets.length||p.targets.length>100||p.targets.some(id=>typeof id!=='string')))throw Error('移動するボディを選択してください');
  const targets=[...new Set(p.targets||[p.target])],copy=p.copy===true||p.moveMode==='複製して移動';
  if(targets.some(id=>!bodies.has(id)))throw Error('移動するボディが見つかりません。選択し直してください');
  const outputIds=targets.map((id,i)=>copy?(i?p.id+'-copy-'+i:p.id):id);
  if(copy){const assemblyCopies=copiedAssemblyLinks(features,targets,outputIds,p.id);if(assemblyCopies.length)analysis={...analysis,assemblyCopies};}
  if(copy&&(typeof p.id!=='string'||outputIds.some(id=>bodies.has(id))))throw Error('複製先のボディIDが重複しています');
  let normal=null;if(copy&&p.reverseCopy){normal=new THREE.Vector3(p.x,p.y,p.z);if(normal.length()<1e-7)throw Error('反転する移動方向を指定してください');normal.normalize();}
  for(const [index,id] of targets.entries()){
   const place=source=>{let moved=source.clone();
   try{
    const transform=fn=>{const next=fn(moved);if(next!==moved)moved.delete();moved=next;};
    if(p.rotation){for(let i=0;i<3;i++)if(p.rotation[i])transform(shape=>shape.rotate(p.rotation[i],p.pivot||[0,0,0],[[1,0,0],[0,1,0],[0,0,1]][i]));}else transform(shape=>shape.rotate(p.angle,[0,0,0],axis));
    if(normal){const u=Math.abs(normal.x)<.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0);u.addScaledVector(normal,-u.dot(normal)).normalize();transform(shape=>shape.mirror(new R.Plane(p.pivot||[0,0,0],u.toArray(),normal.toArray())));}
    transform(shape=>shape.translate([p.x,p.y,p.z]));return moved;
   }catch(error){moved.delete();throw error;}};
   const moved=place(bodies.get(id));
   try{emit(outputIds[index],moved,id,{ids:[id],transform:place,copyColor:copy},rigidMove(p,axis,normal));
    const source=threadSource(features,id);if(source){const single={...structuredClone(p),target:id,id:outputIds[index]};delete single.targets;outputs.at(-1).threadSource={...source,transforms:[...(source.transforms||[]),single]};}
   }finally{moved.delete();}
  }
 }
 else if(p.type==='join'){
  const ids=[...new Set(p.others||[p.other])];if(!ids.length||ids.some(id=>!bodies.has(id)||id===p.target))throw Error('別のボディを選択してください');let joined,tool;
  try{
   const tools=ids.map(id=>bodies.get(id));
   if(p.combineMode==='交差'){tool=fuseSolids(tools,{onProgress});onProgress?.({stage:'重なっている部分を計算しています'});joined=base.intersect(tool);}
   else if(p.combineMode==='切り取り'){onProgress?.({stage:tools.length+'個のツールで切り取っています'});joined=cutWithClearance(base,tools,p.cutClearance??0);}
   else joined=fuseSolids([base,...tools],{onProgress});
   if(Math.abs(R.measureVolume(joined))<1e-8)throw Error('結果が空です。対象ボディとツールの重なりを確認してください');
   if(p.combineMode==='切り取り')requireMaterialRemoval(base,joined,{tools:p.cutClearance?[]:tools,bodyId:p.target});
   const check=new (R.getOC().BRepCheck_Analyzer)(joined.wrapped,true,false);try{if(!check.IsValid())throw Error('正常なソリッドとして結合できませんでした。元のボディは変更していません');}finally{check.delete();}
   onProgress?.({stage:'結合結果の表示データを作成しています'});emit(p.target,joined,undefined,(p.combineMode||'結合')==='結合'?{ids:[p.target,...ids]}:undefined);if(p.keepTools!=='保持')remove.push(...ids);
  }finally{joined?.delete();tool?.delete();}
 }
 else if(p.type==='split'){const b=p.splitFrame?basisFor({frame:p.splitFrame}):null;const plane=b?new R.Plane(b.n.clone().multiplyScalar(p.offset).toArray(),b.u.toArray(),b.n.toArray()):p.plane;const keep=p.keep??'both';if(!['both','positive','negative'].includes(keep))throw Error('残す側を選択してください');let parts;try{parts=splitSolidSections(base,plane,b?0:p.offset);if(keep==='positive')emit(p.target,parts.positive);else{emit(p.target,parts.negative);if(keep==='both')emit(p.id,parts.positive,p.target,{ids:[p.target],copyColor:true});}}finally{parts?.positive.delete();parts?.negative.delete();if(b)plane.delete();}}
 else if(p.type==='mirror')analysis={...analysis,...mirrorSolids(bodies,p,emit,onProgress)};
 else if(hybridPattern(p))analysis=hybridCircularPattern(base,p,axis,bodies,emit,remove,onProgress);
 else if(['circular','rectangular'].includes(p.type))patternSolids(base,p,axis,emit);
 else if(p.type==='revolve'&&p.sourceBody){
 const body=bodies.get(p.sourceBody);if(!body)throw Error('回転するボディを選択してください');
 if(!Number.isFinite(p.angle)||p.angle<=0||p.angle>360)throw Error('角度は0より大きく360度以下で指定してください');
 if(!p.origin?.every(Number.isFinite)||!p.axisVector?.every(Number.isFinite)||Math.hypot(...p.axisVector)<1e-8)throw Error('回転軸を選択してください');
 if(p.bodySweep){
  let sweep;
  try{sweep=repeatedBodyRevolution(features,body,p,onProgress);}
  catch(e){if(/[\u3040-\u9fff]/.test(e.message||''))throw e;throw Error('この形状の回転範囲を結合できません。回転軸や角度を変更してください');}
  try{
   if(p.operation==='new')emit(p.id,sweep);
   else if(p.operation==='join'&&p.target===p.sourceBody)emit(p.target,sweep);
   else{
    if(!base)throw Error('対象ボディを選択してください');
    const shape=p.operation==='cut'?cutRevolvedSolid(base,sweep,{onProgress}):fuseSolid(base,sweep,{onProgress});
    try{if(p.operation==='cut'&&Math.abs(R.measureVolume(shape)-R.measureVolume(base))<1e-7)throw Error('回転範囲が対象ボディと重なっていません');emit(p.target,shape);}
    finally{shape.delete();}
   }
   // Missing on old history steps, which kept the source as a separate body.
   if(p.keepSourceBody===false&&(p.operation==='new'||p.operation==='join'&&p.target!==p.sourceBody))remove.push(p.sourceBody);
   return {outputs,remove,...(analysis?{analysis}:{})};
  }finally{sweep.delete();}
 }
 if(!['new','move'].includes(p.operation))throw Error('ボディの回転方法を選択してください');
 const rotate=source=>source.clone().rotate(p.direction==='逆方向'?-p.angle:p.angle,p.origin,p.axisVector),shape=rotate(body);try{emit(p.operation==='move'?p.sourceBody:p.id,shape,p.sourceBody,{ids:[p.sourceBody],transform:rotate,copyColor:p.operation==='new'});}finally{shape.delete();}
 }
 else if(p.type==='revolve'){

  if(!p.region||!p.origin||!p.axisVector)throw Error('領域と回転軸を選択してください');
  if(!Number.isFinite(p.angle)||p.angle<=0||p.angle>360)throw Error('角度は0より大きく360度以下で指定してください');
  let direction=new THREE.Vector3(...p.axisVector);if(direction.length()<1e-8)throw Error('回転軸が不正です');direction.normalize();
  const normal=basisFor(p.region).n,origin=new THREE.Vector3(...p.origin);
  if(Math.abs(direction.dot(normal))>1e-5||Math.abs(origin.dot(normal)-p.region.offset)>1e-4)throw Error('回転軸は領域と同じ平面内に指定してください');
  const side=normal.clone().cross(direction);let min=Infinity,max=-Infinity;for(const point of p.region.outer){const d=worldPoint(p.region,point).sub(origin).dot(side);min=Math.min(min,d);max=Math.max(max,d);}if(min< -1e-5&&max>1e-5)throw Error('軸が領域を横切っています。輪郭の端か外側に軸を指定してください');
  if(p.direction==='逆方向')direction.negate();
  let shape;
  if(p.region.overlapSource){
   const faces=commandProfileFaces(p.region,bodies);
   try{for(const face of faces){const part=R.revolution(face,p.origin,direction.toArray(),p.angle);try{const next=shape?fuseSolid(shape,part):part.clone();shape?.delete();shape=next;}finally{part.delete();}}}
   catch(error){shape?.delete();throw error;}finally{faces.forEach(face=>face.delete());}
  }else shape=profileSketch(p.region).revolve(direction.toArray(),{origin:p.origin,angle:p.angle});
  if(p.direction==='対称')shape=shape.rotate(-p.angle/2,p.origin,direction.toArray());
  if(p.operation==='new')emit(p.id,shape);
  else {if(!base)throw Error('対象ボディを選択してください');const result=p.operation==='cut'?cutRevolvedSolid(base,shape,{onProgress}):fuseSolid(base,shape);if(p.operation==='cut'&&Math.abs(R.measureVolume(base)-R.measureVolume(result))<1e-7)throw Error('回転形状が対象ボディと重なっていません');emit(p.target,result);}
 }
 else if(p.type==='form'){
  const shape=makeFormSolid(p.form,regionWire);
  let hollow;
  try{
   if(p.form.wall){
    onProgress?.({stage:'外形を保ったまま内側を薄肉化しています'});
    hollow=makeFormWall(shape,p.form);
   }
   emit(p.id,hollow??shape);
  }finally{hollow?.delete();shape.delete();}
 }
 else if(p.type==='loft'){if(!p.sections||p.sections.length<2)throw Error('断面を2つ以上選択してください');const circle=coaxialCircularLoftInfo(p.sections);emit(p.id,p.sections.some(r=>r.overlapSource||r.holes?.length)?selectedProfileLoft(p.sections,bodies):circle?makeCoaxialCircularLoft(circle):profileSketch(p.sections[0]).loftWith(p.sections.slice(1).map(profileSketch)));}
 else if(p.type==='thread'&&p.target){if(!base||!p.surfacePoint)throw Error('ねじにする円柱の側面を選択してください');const point=new THREE.Vector3(...p.surfacePoint);let selected=threadCylinderInfo(base,p.surfacePoint);if(!selected&&!context.circularWallRecovered){
 // Older region extrusions stored every circle chord as a separate CAD plane.
 // Replay their original sketches so existing files also gain true cylinders.
 const start=features.findIndex(f=>f.kind==='extrusion'&&f.cadResult&&f.profile==='region'&&(f.operation==='new'?f.id===p.target:f.target===p.target)&&matchingExtrusionWall(f,point));
 if(start>=0){const repaired=replayHistory(features,features,start,(history,operation)=>runOperation(history,operation,onProgress));return runOperation(repaired,p,onProgress,{...context,circularWallRecovered:true});}
 }if(!selected)throw Error('選択位置に円柱の側面がありません');const pipe=p.profile===pipeProfile,metric=p.profile==='metric60'||pipe,pitch=p.pitch,wire=metric?pitch*.875:p.wire;
 if(!Number.isFinite(pitch)||pitch<=0||(!metric&&pitch<=wire*1.05))throw Error('ピッチと断面寸法を確認してください');
 const offset=p.fullLength?0:Number(p.offset||0),length=p.fullLength?selected.height:(metric?p.length:pitch*p.turns);
 if(!Number.isFinite(length+offset)||length<=0||offset<0||length+offset>selected.height+.001)throw Error('ねじの長さとオフセットが円筒面の範囲を超えています');
 if(length/pitch>100+1e-8)throw Error('ねじは100巻き以内になるように長さまたはピッチを調整してください');
 const nominal=metric&&p.threadVersion===2;
 if(pipe&&!nominal)throw Error('管用平行ねじの設定が不正です');
 if(nominal){const a=selected.normal.toArray(),dominant=a.reduce((best,v,i)=>Math.abs(v)>Math.abs(a[best])?i:best,0);if(a[dominant]<0){selected.origin.addScaledVector(selected.normal,selected.height);selected.normal.negate();selected.fromTop=!selected.fromTop;}}
 const start=selected.fromTop?selected.height-offset-length:offset;
 selected.origin.addScaledVector(selected.normal,start);
 const externalCut=nominal&&!selected.internal;
 if(externalCut||pipe){
  const amount=externalCut?p.tipChamfer??0:0,nominalRadius=pipe?p.diameter/2+(p.threadCylinderOffset||0):selected.radius;
  if(amount&&(!Number.isFinite(amount)||amount<0||amount>=Math.min(nominalRadius,length)||Math.abs(selected.normal.z)<1-1e-8))throw Error('ねじ先端の面取り寸法が不正です');
  const threaded=(pipe?pipeThreadShape:nominalMaleThread)(base,selected,p,length,onProgress);let trimmed;
  try{
   if(amount){
    const tip=selected.origin.clone().addScaledVector(selected.normal,selected.fromTop?length:0);
    trimmed=chamferScrewTip(threaded,nominalRadius,tip.toArray(),selected.fromTop,amount);
   }
   onProgress?.({stage:'ねじの表示形状を作成しています'});emit(p.target,trimmed??threaded);
  }finally{trimmed?.delete();threaded.delete();}
  // Replay appends this operation to the same array. Capture only its
  // inputs, or threadSource would refer back to the thread being saved.
  outputs.at(-1).threadSource={features:features.slice(),spec:{...p,threadInternal:selected.internal}};return {outputs,remove};
 }
 const radius=selected.radius,path=threadHelix(pitch,length,radius,!!p.leftHand);
 const points=threadRidgeProfile(p,selected.internal);
 let profile=R.draw(points[0]);for(const pt of points.slice(1))profile=profile.lineTo(pt);
 const section=profile.close().sketchOnPlane(new R.Plane([radius,0,0],[1,0,0],[0,-1,0])).wire;let ridge=R.genericSweep(section,path,{frenet:true});if(metric)ridge=ridge.intersect(R.makeCylinder(radius+pitch*2,length-.0002,[0,0,.0001]));const z=new THREE.Vector3(0,0,1),angle=z.angleTo(selected.normal)*180/Math.PI,axis=z.clone().cross(selected.normal);if(angle>1e-6)ridge=ridge.rotate(angle,[0,0,0],axis.length()<1e-6?[1,0,0]:axis.normalize().toArray());ridge=ridge.translate(selected.origin.toArray());let threadBase=base;const wallOffset=p.threadCylinderOffset||0;
 if(selected.internal&&wallOffset){const r=radius-wallOffset;if(r<=0)throw Error('調整距離が大きすぎます');const outer=R.makeCylinder(Math.max(radius,r),length,selected.origin.toArray(),selected.normal.toArray()),inner=R.makeCylinder(Math.min(radius,r),length,selected.origin.toArray(),selected.normal.toArray());let sleeve;try{sleeve=outer.cut(inner);threadBase=wallOffset<0?base.cut(sleeve):fuseSolid(base,sleeve,{onProgress});}finally{sleeve?.delete();outer.delete();inner.delete();}}
 let threaded;try{threaded=fuseThread(threadBase,ridge);emit(p.target,threaded);}finally{threaded?.delete();if(threadBase!==base)threadBase.delete();}if(nominal)outputs.at(-1).threadSource={features:features.slice(),spec:{...p,threadInternal:selected.internal}};}
 else if(p.type==='coil'&&p.rim){emit(p.target,coilOnRim(base,p));}
 else if(p.type==='coil'||p.type==='thread'){if(p.pitch<=p.wire*1.05)throw Error('ピッチを断面の太さより大きくしてください');const path=R.makeHelix(p.pitch,p.pitch*p.turns,p.radius);const section=p.type==='coil'?R.drawCircle(p.wire/2).sketchOnPlane(new R.Plane([p.radius,0,0],[1,0,0],[0,-1,0])).wire:R.draw([-p.wire/2,-p.wire/2]).lineTo([p.wire/2,0]).lineTo([-p.wire/2,p.wire/2]).close().sketchOnPlane(new R.Plane([p.radius,0,0],[1,0,0],[0,-1,0])).wire;let shape=R.genericSweep(section,path,{frenet:true});if(p.type==='thread')shape=shape.fuse(R.makeCylinder(p.radius-p.wire*.25,p.pitch*p.turns));emit(p.id,shape.translate([p.x,p.y,p.z]));}
 else throw Error('未対応の形状操作です');return {outputs,remove,...organicPaint,...(analysis?{analysis}:{}),...(removedPreview!==undefined?{removed:removedPreview}:{})};}finally{for(const body of bodies.values())body.delete();}}

function remapUnchangedShellFace(before,after,reference,allowTrimChanges=false){
 const tolerance=1e-4,point=R.makeVertex(reference.point),oldFaces=before.faces,newFaces=after.faces;
 const normal=reference.normal&&new THREE.Vector3(...reference.normal).normalize();
 const near=faces=>faces.map(face=>({face,distance:R.measureDistanceBetween(point,face)})).filter(({face,distance})=>{
  if(distance>.2)return false;
  if(!normal)return true;
  let n;try{n=face.normalAt(reference.point);return new THREE.Vector3(...n.toTuple()).dot(normal)>.9;}
  catch{return false;}finally{n?.delete();}
 }).sort((a,b)=>a.distance-b.distance);
 const bounds=face=>{const box=face.boundingBox;try{return box.bounds.flat();}finally{box.delete();}};
 try{
  const [old,other]=near(oldFaces);
  if(!old||other&&other.distance-old.distance<tolerance)throw Error('開口面を選び直してください');
  const area=R.measureArea(old.face),box=bounds(old.face);
  const newNear=near(newFaces);
  if(allowTrimChanges&&old.face.geomType==='PLANE'&&old.distance<tolerance&&
   newNear.filter(({face,distance})=>face.geomType==='PLANE'&&distance<tolerance).length===1)return [reference];
  const matches=newNear.filter(({face,distance})=>face.geomType===old.face.geomType&&
   Math.abs(distance-old.distance)<=tolerance&&Math.abs(R.measureArea(face)-area)<=Math.max(tolerance,area*1e-7)&&
   bounds(face).every((v,i)=>Math.abs(v-box[i])<=tolerance));
  if(matches.length!==1)throw Error('形が変わった開口面を選び直してください');
  return [reference];
 }finally{point.delete();for(const face of [...oldFaces,...newFaces])face.delete();}
}

function remapHistoryReferences(before,after,spec,suppression=false,originalSpec){
 if(spec.type==='reinforcementRibLayout'){const old=kernelBodies(layoutSourceFeatures(before,spec.sourceRibs||[])),next=kernelBodies(layoutSourceFeatures(after,spec.sourceRibs||[]));try{return followLayoutReferences(old,next,spec);}finally{old.forEach(s=>s.delete());next.forEach(s=>s.delete());}}
 const oldBodies=kernelBodies(before),newBodies=kernelBodies(after);
 try{
  if(spec.type==='reinforcementRibSupport')return followRibReferences(oldBodies,newBodies,spec);
  const bounds=s=>vertexBounds(s.mesh().vertices);
  const comparisons=new Map(),comparison=id=>{if(comparisons.has(id))return comparisons.get(id);const a=oldBodies.get(id),b=newBodies.get(id);if(!a||!b)throw Error('参照していたボディがありません');const same=a.serialize()===b.serialize();let topology=false;if(!same){const af=a.faces,bf=b.faces,ae=a.edges,be=b.edges;try{topology=af.length!==bf.length||ae.length!==be.length;}finally{for(const part of [...af,...bf,...ae,...be])part.delete();}}const result={a,b,same,topology};comparisons.set(id,result);return result;};
  if(spec.type==='extrusionReferences'){
   const f=spec.feature,region=f.region;
   if(f.hole){
    const {a,b,same}=comparison(f.target);
    if(!same){
     const center=[f.x,f.y,f.z],normal=basisFor(f).n,vertex=R.makeVertex(center);
     const hasEntry=shape=>{
      const faces=shape.faces;
      try{return faces.some(face=>{
       if(face.geomType!=='PLANE')return false;
       const n=face.normalAt();
       try{return new THREE.Vector3(...n.toTuple()).dot(normal)>.999999&&R.measureDistanceBetween(vertex,face)<1e-4;}
       finally{n.delete();}
      });}finally{faces.forEach(face=>face.delete());}
     };
     try{if(hasEntry(a)&&!hasEntry(b))throw Error('穴あけの基準面がなくなりました');}
     finally{vertex.delete();}
    }
   }
   const owner=region?.cadFace?.bodyId??region?.bodyId;
   if(owner){
    const {a,b,same}=comparison(owner);
    if(!same&&filletPlaneExists(a,region)&&!filletPlaneExists(b,region))throw Error('押し出しの基準面がなくなりました');
   }
   if(f.endPlane?.bodyId){
    const {a,b,same}=comparison(f.endPlane.bodyId);
    if(!same&&filletPlaneExists(a,f.endPlane)&&!filletPlaneExists(b,f.endPlane))throw Error('押し出しの到達先の面がなくなりました');
   }
   return spec;
  }
  const point=(id,p)=>{const {a,b,same,topology}=comparison(id);if(same)return p;
   if(topology)throw Error('面・辺の構成が変わりました。加工対象を選び直してください');
   const lo=bounds(a),hi=bounds(b);return p.map((v,i)=>hi.min[i]+(v-lo.min[i])*(hi.max[i]-hi.min[i])/Math.max(1e-9,lo.max[i]-lo.min[i]));};
  const mapReference=(key,r)=>{
   const id=r.bodyId||spec.target;if(isFilletBodySuppressed(spec,id))return [r];
   const {a,b,topology}=comparison(id);
   if(topology&&key==='edges'&&['fillet','chamfer'].includes(spec.type))return remapFilletEdges(a,b,[r]);
   if(topology&&key==='faces'&&spec.type==='shell')return remapUnchangedShellFace(a,b,r,suppression);
   return [{...r,point:point(id,r.point)}];
  };
  for(const key of ['faces','edges'])if(spec[key]){
   const repairable=spec.type==='shell'&&key==='faces'||['fillet','chamfer'].includes(spec.type)&&key==='edges';
   if(!repairable){spec[key]=spec[key].flatMap(r=>mapReference(key,r));continue;}
   let failure;
   const retained=spec[key].map(r=>{
    try{return mapReference(key,r);}
    catch(error){failure??=error;return null;}
   });
   if(failure)throw Object.assign(failure,{retainedReferences:retained});
   spec[key]=retained.flat();
  }
  if(spec.type==='printSupport'&&spec.faceOverrides)spec.faceOverrides=spec.faceOverrides.map(row=>({...row,selection:{...row.selection,point:point(row.selection.bodyId,row.selection.point)}}));
  if(spec.type==='threadMate'&&spec.destination==='existing'&&spec.placement)spec.placement={...spec.placement,point:point(spec.placement.bodyId,spec.placement.point)};
  if(spec.type==='nutPocket'){
   const {b,same,topology}=comparison(spec.target);
   if(!same){
    if(spec.placement){
     const placement={...spec.placement,point:topology?spec.placement.point:point(spec.target,spec.placement.point)};
     const face=findNutPocketFace(b,placement);
     if(!face)throw Error('六角ポケットの基準面が変わりました。加工する面を選び直してください');
     spec.placement={...placement,point:face.center,normal:face.normal};
    }else{
     const openings=nutPocketOpenings(b);
     const opening=findNutPocketOpening(openings,spec.opening,false)||
      (!topology&&findNutPocketOpening(openings,{...spec.opening,center:point(spec.target,spec.opening.center)},false));
     if(!opening)throw Error('六角ポケットの基準の円穴が変わりました。加工する穴を選び直してください');
     spec.opening=opening;
    }
   }
  }
  if(spec.type==='simpleBoss')spec.point=point(spec.target,spec.point);
  if(spec.type==='assemblyMate')for(const key of ['source','destination'])spec[key]={...spec[key],point:point(spec[key].bodyId,spec[key].point)};
  if(spec.edgePoint){const {a,b,topology}=comparison(spec.target);if(spec.type==='fillet'&&topology){spec.edges=remapFilletEdges(a,b,[{bodyId:spec.target,point:spec.edgePoint}]);delete spec.edgePoint;}else spec.edgePoint=point(spec.target,spec.edgePoint);}
  if(spec.surfacePoint){
   const {a,b,same,topology}=comparison(spec.target);
   const original=originalSpec?.type==='thread'&&originalSpec.target===spec.target?originalSpec:null;
   const oldPoint=original?.surfacePoint||spec.surfacePoint;
   const relocated=oldPoint.some((x,i)=>Math.abs(x-spec.surfacePoint[i])>1e-7);
   if(!same&&spec.type==='thread'&&(suppression||topology||relocated)){
    // Changing a different thread can change the total face count. Only
    // keep this pick if the old and new cylinders really share the axis.
    const old=threadCylinderInfo(a,oldPoint),next=threadCylinderInfo(b,spec.surfacePoint);
    const nominal=s=>Number(/^M([\d.]+)/.exec(s?.designation||'')?.[1]);
    const resized=!suppression&&relocated&&original&&old&&next&&
     Math.abs(nominal(original)-2*old.radius)<.001&&Math.abs(nominal(spec)-2*next.radius)<.001;
    if(!old||!next||old.internal!==next.internal||!resized&&Math.abs(old.radius-next.radius)>1e-4||
     Math.abs(old.normal.dot(next.normal))<1-1e-7||
     old.origin.clone().sub(next.origin).cross(next.normal).length()>1e-4&&
     (suppression||!relocated||!followsTranslatedBore(before,after,original,spec,old,next))){
     throw Error('ねじの基準となる円筒面がなくなりました');
    }
   }else spec.surfacePoint=point(spec.target,spec.surfacePoint);
  }
  for(const r of [spec.face,...(spec.sections||[]),spec.region].filter(Boolean)){if(spec.type==='fillet'&&r===spec.face){const shape=newBodies.get(r.bodyId||spec.target);if(!shape||!filletPlaneExists(shape,r))throw Error('後続フィレットの基準面がなくなりました。面を選び直してください');continue;}if(r.bodyId&&oldBodies.get(r.bodyId)?.serialize()!==newBodies.get(r.bodyId)?.serialize())throw Error('参照するソリッドの面が変わりました。面を選び直してください');if(!r.bodyId&&!r.sourceIds?.length&&[...oldBodies].some(([id,b])=>b.serialize()!==newBodies.get(id)?.serialize()))throw Error('この工程の古い面参照は自動更新できません。面を選び直してください');}
  if(spec.rim&&oldBodies.get(spec.target)?.serialize()!==newBodies.get(spec.target)?.serialize())throw Error('コイルの基準円周が変わりました。円周を選び直してください');
  return spec;
 }finally{for(const b of oldBodies.values())b.delete();for(const b of newBodies.values())b.delete();}
}

function extrusionTargetHistory(features,target,source,sketchIds=[]){
 if(liveLinkedCopies(features).size)return features;
if(source&&source!==target)return features;
 for(let i=features.length-1;i>=0;i--){const f=features[i],result=f.cadResult||(f.kind==='cadop'?f:null);if(result){if(result.remove.includes(target))return features;const o=result.outputs.find(o=>o.id===target);if(o){const style=bodyAppearances(features).get(target);const output=style&&!o.materialParts?{...o,materialColor:style}:o;return [...features.filter(f=>f.kind==='sketch'&&sketchIds.includes(f.id)),{kind:'cadop',id:target,outputs:[output],remove:[],bodyColors:f.bodyColors,automaticBodyColors:f.automaticBodyColors}];}}else if(f.kind==='extrusion'&&(f.id===target||f.target===target))return features;}
 return features;
}
