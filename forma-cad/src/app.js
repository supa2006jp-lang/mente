import {cameraRecord} from './tab-recovery-store.js';
import {checkMates,followMates} from './mate-dimensions.js';
import {observeTimes,annotateTime} from './trial-time-view.js';
import {rememberDuration,restoreTimes,savedTimes} from './trial-times.js';
import {markGuardCheck,validateProtectedEdit} from './protected-edits.js';
import {hasGuards,readProduction,codedName,productionStem} from './production-records.js';
import {hasLimits,readLimits} from './trial-limits.js';
import {activateRevision,revisionFields} from './design-revisions.js';
import {designCompute} from './design-compute.js';
import {installDesignDesk} from './design-desk.js';
import {surfaceContour} from './surface-contour.js';
import {rimBand} from './rim-band.js';
import {drawSurfaceSketch,surfaceSketchRow,surfaceSketchDetails} from './surface-sketch-view.js';
import {projectedPipePaths} from './surface-sketch-data.js';
import {installSketchProjection} from './sketch-projection-dialog.js';
import {ribContextAction} from './rib-context-actions.js';
import {addRibAtReference} from './rib-direct-add.js';
import {ribAddCandidate} from './rib-add-picking.js';
import {ribContactContext} from './rib-contact-context.js';
import {ribHeightRows} from './rib-review-data.js';
import {changeLayoutRibColumn,changeIndividualRibColumn,ribColumnOrigins} from './rib-contact-delete.js';
import {ribEditView} from './rib-edit-view.js';
import {selectedRibFeature} from './rib-context-feature.js';
import {addRibContextOptions} from './rib-context-options.js';
import {createRibSupportEntry} from './rib-support-entry.js';
import {layoutGeometrySpec} from './rib-layout-review-store.js';
import {installLayoutHistoryRepair} from './rib-layout-history-repair.js';
import {readRibTrials} from './reinforcement-rib-trials.js';
import {readRibPresets} from './reinforcement-rib-presets.js';
import {ribGeometryKey} from './reinforcement-rib-refresh.js';
import {readRibCalibrations} from './reinforcement-rib-calibration.js';
import {featureEnabled} from './feature-switches.js';
import {inspectStlMesh,stlInspectionSummary} from './stl-mesh-health.js';
import {createExportRepairUI} from './export-repair-ui.js';
import {prepareCheckedExport} from './export-repair-workflow.js';
import {printRepairEntry,printRepairFeature} from './print-repair-copy.js';
import {createFourColorPainter,fourColorEntry} from './four-color-entry.js';
import {applyModelPalette,modelColorSources} from './model-four-colors.js';
import {fourColorPrintPart} from './filament-palette.js';
import {exportRepairCache} from './export-repair-cache.js';
import {repairPolicy} from './export-repair-state.js';
import {installTaskWorkspaces} from './task-workspaces.js';
import {installAdvancedWorkspace} from './advanced-workspace.js';
import {createSolidActionMenu} from './solid-action-menu.js';
import {createSolidPreview} from './solid-action-preview.js';
import {createSolidWorkflow} from './solid-action-workflow.js';
import {holeInspection} from './solid-hole-section.js';
import {createSolidHoleGrid} from './solid-hole-grid.js';
import {holeSnapGuide} from './hole-snap-guide.js';
import {holeSnapLabels} from './hole-position-snap.js';
import {parallelEdges,coplanarFaces} from './solid-selection-info.js';
import {restoreThreadEdit,changedThreadSpec} from './thread-edit.js';
import {pickSolidOpening,solidHoles,holeAtPoint} from './solid-actions.js';
import {captureBodyRenderSource,canReuseBodyRender} from './body-render-reuse.js';
import {bodySelectionLocked,sketchSelectionLocked,selectionHitLocked,selectableSolidIds} from './selection-locks.js';
import {workflowState,setWorkflowHiddenBodies,getPartSettings,setPartSettings,exportIncluded,workflowHistoryState,restoreWorkflowHistory} from './workflow-state.js';
import {attachNote,resolveNoteAttachment} from './note-attachment.js';
import {installEngineeringTools} from './engineering-tools.js';
import {dimensionRules,setDimensionRules,readEngineeringState} from './engineering-state.js';
import {resolveDimensionRules} from './dimension-rules.js';
import {installConstraintDiagnostics} from './constraint-diagnostics-view.js';
import {reportConstraintProblem} from './constraint-diagnostics.js';
import {installUsabilityTools} from './usability-tools.js';
import {notesForAI,readUsabilityState} from './usability-state.js';
import {showSaveConflict} from './save-conflict-view.js';
import {liveLinkedCopies,withLinkedSnapshots,refreshLinkedExportBodies} from './linked-copies.js';
import {installLinkedCopies} from './linked-copies-view.js';
import {compareModels} from '../chat/preview.mjs';
import {installWorkflowTools} from './workflow-tools.js';
import {installProjectTabs} from './project-tabs.js';
import {restoreProjectSession,projectSessionFields,portableProjectSessionFields,projectSessionRevision,getPrintProfile,readPrintProfile} from './project-session.js';
import {installWorkspaceHub} from './workspace-hub.js';
import {installSelectionAssist} from './selection-assist.js';
import {pickRadii,directScreenEdge} from './selection-probe.js';
import {installTopMenuLayout,closeTopMenu} from './top-menu-layout.js';
import {installCommandGuides} from './command-guide.js';
import {installManualKeyboard} from './manual-launcher.js';
import {installManualMenus} from './manual-menus.js';
import {manualKey} from './manual-links.js';
import {installPublicSculpt,readPublicSculptDraft,portableSculptDraft} from './sculpt-public.js';
let publicSculpt=null;
import {assertProjectBytes} from './project-limits.js';
import {referencePointIndex} from './reference-point-index.js';
import {applyBodyMeshPaint,bodyAppearances,bodyColorHex,bodyColorValue,bodyMaterialOptions,faceColorsByBody,importBodyAppearance,inheritBodyColors,remapBodyFaceColors,setBodyColor,setBodyFaceColor} from './body-appearance.js';
import {b4BodyName,customBodyName,inheritBodyNames,setBodyName,bodyIndex,indexedBodyName} from './body-names.js';
import {createBodyRenameDialog} from './body-rename-dialog.js';
import {volumeColorRecords,volumeParts} from './volume-colors.js';
import {setVolumeDisplay,volumeDisplayMeshes,volumeSurfaceParts} from './volume-color-view.js';
import {bodyPaint,facePaintReference,prepareBodyPaint,samePaintedFace} from './body-face-paint.js';
import {planPaintEdit,syncBodyPaintRender} from './body-paint-render.js';
import {createAutoColorDialog,createBodyColorDialog} from './body-color-dialog.js';
import {automaticColorPlan} from './automatic-body-colors.js';
import {colorChoiceLabel,colorChoiceRgb,isClearColor} from './color-choice.js';
import {setSlideLidTransparency} from './slide-lid-transparency.js';
import {colorMeshSnapshot,color3mfPreviewParts,color3mfRepairMessage,prepareColor3mfParts} from './color-3mf-parts.js';
const packColor3mfAsync=async(...args)=>(await import('./color-3mf.js')).packColor3mfAsync(...args);
const packRibPlateFiles=async(...args)=>(await import('./rib-layout-export.js')).packRibPlateFiles(...args);
const prepareRibLayoutExport=async(...args)=>(await import('./rib-layout-export.js')).prepareRibLayoutExport(...args);
import {bambuModelPlacement,bambuPreviewParts,bambuOuterLineWidth} from './bambu-preview.js';
import {installProjectDrafts} from './project-drafts.js';
import {readNamedDimensions,namedDimensionBinding,linkedDimensionFields,planNamedDimensionChange} from './named-dimensions.js';
import {installFavoriteCommands} from './favorite-commands.js';
let favoriteCommandsController=null;
import {installNamedDimensionsView} from './named-dimensions-view.js';
import {precisionPreviewMode} from './precision-preview-mode.js';
import {recoverableMachiningSpec} from './failure-recovery-store.js';
import {createSketchRegionClient} from './sketch-region-client.js';
import {createSketchReuse,sketchMeshStamp} from './sketch-reuse.js';
const localSketchReuse=createSketchReuse({budget:6*1024*1024});
import {needsBackgroundSketchAnalysis} from './sketch-region-analysis.js';
import {clearPreviewTimeouts} from './preview-timeout-cache.js';
import {installPrecisionPreviewControls} from './precision-preview-controls.js';
import {installPreviewRetry} from './preview-retry-view.js';
import {installAutomaticPreviewStages} from './automatic-preview-stages.js';
import {createOperationDraftPreview} from './operation-draft-preview.js';
const backgroundRegions=createSketchRegionClient(),textRegions=createSketchRegionClient();let regionAnalysisRevision=0;
import {extrusionProbePlan} from './extrusion-probe-plan.js';
import {createExtrusionProfileLoadView} from './extrusion-profile-load-view.js';
import {createInteriorEdgeTool,matchesInteriorEdge,pickedInteriorEdge} from './interior-edge-tool.js';
let interiorEdgeTool=null;
import {hingeCommandName} from './tool-catalog.js';
import {pickedDovetailEdge,dovetailPartners} from './dovetail-edge.js';
import {ratchetBodyNames} from './ratchet-settings.js';
let formTool=null;
let partWorkshop=null;
import {createDimensionMeasure} from './dimension-measure.js';
import {readMeasurementState} from './dimension-measure-state.js';
import {solveSketchConstraints,reconcileSketchConstraints,earliestSketchChange,constraintEdges,inheritSketchConstraintSwitch,sketchConstraintsEnabled} from './sketch-constraints.js';
import {createSketchConstraints} from './sketch-constraints-view.js';
import {sketchVertexRotationCandidates} from './sketch-vertex-rotation.js';
import {createSketchVertexRotation} from './sketch-vertex-rotation-view.js';
import {snapSketchLineAngle,sketchAngleStep} from './sketch-angle-snap.js';
import {snapSketchLineAxis} from './sketch-axis-snap.js';
import {snapSketchLinePerpendicular} from './sketch-perpendicular-snap.js';
import {snapSketchLineToGrid} from './sketch-grid-line-snap.js';
import {rectangleSizeSnap} from './rectangle-size-snap.js';
import {radialSizeResult,arcRadiusSnap} from './sketch-size-snap.js';
import {createSketchSnapSettings,installPolygonSize} from './sketch-snap-settings.js';
import {snapThresholds} from './sketch-snap-options.js';
import {createSnapReferenceCache} from './sketch-snap-references.js';
import {inferenceCandidates} from './sketch-inference.js';
import {createInferenceView,createRectangleSymmetryGuide,inferenceSymbol} from './sketch-inference-view.js';
import {rectangleGuides} from './rectangle-symmetry.js';
import {snappedBoundaryEdge} from './sketch-boundary-snap.js';
import {createSketchNumberTabs} from './sketch-number-tabs.js';
import {edgeBodyRevolveOptions} from './edge-body-revolve.js';
import {bindJoinBodyFields,syncJoinBodyFields} from './join-body-selection.js';
import {printSupportExportCandidates,savedSupportExportGroups,savedSupportExportIds} from './print-support-export-choice.js';
import {onFirstOpen,firstUse} from './command-startup.js';
import {drawingPrintSetControls,drawingPrintSetName,packDrawingPrintSet} from './drawing-print-set.js';
import {createTSlotFrameDialog,frameOutputEntries,manualFrameOutputEntry} from './t-slot-frame-dialog.js';
let tSlotFrameController=null;
import {supportAutoFaceColor,supportAutoFaceLabel,supportAutoFaceMessage} from './print-support-auto-faces.js';
import {createCadWorkflow} from './cad-workflow.js';
const outputDialog=appEditor('出力',()=>import('./export-command.js'),m=>m.createOutputDialog());
let reinforcementRibController,ribRemovalController;
import {faceShortcut} from './print-support-shortcut.js';
import {deferredTool,lazyEditor,cancelEditorOpen,isEditorOpening} from './deferred-tool.js';
import {mergeSupportPackages,supportHistoryFeature} from './print-support-batch.js';
import {printSupport3mf,savePrintSupport3mf} from './print-support-3mf.js';
let printSupportController=null,failureRecovery=null,supportShortcut=null;
let recoveredMachining=null;
import {createSelectionCommands} from './selection-commands.js';
import {createMeasurementPlacement} from './measurement-placement.js';
import {assemblyTargets} from './assembly-state.js';
let assemblyController=null;
import {installFailureRecovery} from './failure-recovery.js';
import {installSelectionLibrary} from './selection-library.js';
import {captureSelectionThumbnail} from './selection-thumbnail.js';
import {extrusionObliqueView} from './extrusion-auto-view.js';
import {selectedTemplateSketches,sketchTemplateVertices} from './selection-template.js';
import {createFaceSelectionFeedback,preferNearbyPlanarFace} from './face-selection-feedback.js';
import {createExactExtrusionView} from './exact-extrusion-preview.js';
import {createFastExtrusionPreview} from './fast-extrusion-preview.js';
import {channelSketch,channelParameters} from './channel-sketch.js';
import {createChannelOpeningArrow} from './channel-opening-arrow.js';
import {createChannelResize} from './channel-resize.js';
import {taperDisplayAngle,taperStoredAngle} from './taper-angle-reference.js';
import {createTaperOptionsControls} from './extrusion-taper-controls.js';
import {createSketchMoveTool} from './sketch-move-tool.js';
import {textGroup,textEditSettings,textGroupAtRay,planTextEdit} from './text-edit-history.js';
import {faceInFrame} from './text-face-layout.js';
let textSketchController=null;
let textEditingScene=null;
import {createJoinPreviewView} from './join-preview-view.js';
import {mirrorConnectedSketch,connectedSketchSources} from './connected-sketch-mirror.js';
import {createSolidMirrorPreview} from './solid-mirror-preview.js';
import {openingDisplayMeshes,applyProjectDisplayRepairs,projectDisplayPlan,liveCadOutputs} from './project-display-data.js';
import {extrusionJoinPlan,restrictExtrusionJoins} from './extrusion-join-plan.js';
import {canInspectExtrusionJoins,selectExtrusionJoins,completeExtrusionJoinSelection} from './extrusion-join-selection.js';
import {inspectExtrusionJoin} from './extrusion-join-view.js';
import {confirmExtrusionJoin,cancelExtrusionJoinConfirmation} from './extrusion-join-confirm.js';
import {currentBodyMeshRecords} from './mesh-quality.js';
import {createHistoryOrganizer} from './history-organizer-view.js';
import {assignHistoryGroup,inheritSketchHistoryGroups,historyFeatureName} from './history-organizer.js';
import {circularPatternEditView} from './circular-pattern-edit.js';
import {patternOutputColor} from './pattern-preview-colors.js';
import {cutPreviewOpacity} from './cut-preview-style.js';
import {projectedLimits,dragPosition} from './split-position.js';
import {installSplitControls} from './split-position-controls.js';
import {installDimensionExpressions} from './dimension-expression-input.js';
let namedDimensions=readNamedDimensions();
let projectDrafts=null,idleArchive=null,practiceDocument=false,projectTabs=null;
const formulaHistory=new WeakMap();
const dimensionHistory=new WeakMap(),workflowHistory=new WeakMap(),dimensionBindings=new Map();
function dimensionInputKey(input){
 if(input.id==='fillet-history-radius')return 'fillet.radius';
 if(holeActive&&!$('hole-panel').hidden){const keys={'hole-diameter':'diameter','hole-depth':'depth','hole-counterbore-diameter':'counterboreDiameter','hole-counterbore-depth':'counterboreDepth','hole-countersink-diameter':'countersinkDiameter',
  'hole-cap-bolt-diameter':'counterboreDiameter','hole-cap-bolt-depth':'counterboreDepth'};if(keys[input.id])return 'hole.'+keys[input.id];}
 if(['sketch','extrusion'].includes(stage)){
  const profile=$('profile').value,keys=profile==='circle'?['diameter']:['rect','ellipse'].includes(profile)?['width','height']:profile==='line'?['width']:[];
  if(!channelMode&&!polygonMode&&keys.includes(input.id))return 'shape.'+input.id;
  if(input.id==='hole-edit-diameter'||input.id==='hole-edit-cap-bolt-diameter')return 'shape.counterboreDiameter';
  if(input.id==='hole-edit-countersink-diameter')return 'shape.countersinkDiameter';
  if(input.id==='hole-edit-depth'||input.id==='hole-edit-cap-bolt-depth')return 'shape.counterboreDepth';
 }
 if(stage==='extrusion'&&['depth','viewport-depth'].includes(input.id))return 'depth';
 if(!$('tools-dialog').open)return null;
 if(input.id==='cad-thickness'&&$('cad-command').value==='shell')return 'thickness';
 if(input.id==='cad-cutClearance'&&$('cad-command').value==='join'&&$('cad-combineMode').value==='切り取り')return 'cutClearance';
 if(input.id==='cad-radius'&&$('cad-command').value==='fillet')return 'fillet.radius';
 return null;
}
function restoreDimensionBinding(key,expression){
 dimensionBindings.delete(key);
 if(!expression)return;
 try{
  const binding=namedDimensionBinding(expression,namedDimensions);
  if(binding)dimensionBindings.set(key,binding);
 }catch{}
}
function dimensionLinks(key,value){
 const binding=dimensionBindings.get(key);
 const matches=binding&&Math.abs(binding.value-value)<=Math.max(1e-10,Math.abs(value)*1e-12);
 return matches?{[key]:binding.expression}:undefined;
}
function machiningDimensionLinks(spec){
 if(spec.type==='fillet'){const links=dimensionLinks('fillet.radius',spec.radius);return links?{radius:links['fillet.radius']}:undefined;}
 if(spec.type==='shell')return dimensionLinks('thickness',spec.thickness);
 if(spec.type==='join'&&spec.combineMode==='切り取り')return dimensionLinks('cutClearance',spec.cutClearance);
 return undefined;
}
function featureDimensionLinks(feature,hole=false){
 const links={};
 for(const {key,data} of linkedDimensionFields(feature)){
  if(data!==feature)continue;
  if(hole&&key==='depth'&&$('hole-through').checked)continue;
  const value=feature[key],scope=hole?'hole.'+key:key==='depth'?'depth':'shape.'+key;
  const bound=dimensionLinks(scope,hole&&key==='depth'?Math.abs(value):value);
  if(bound)links[key]=hole&&key==='depth'?'-('+bound[scope]+')':bound[scope];
 }
 return Object.keys(links).length?links:undefined;
}
import {setTreeRows,forgetTreeRow,syncChildren,installTreeRendering,windowTreeRows,createBodyRowWindow} from './tree-rows.js';
import {captureHistory,restoreHistory,copyHistoryForEdit} from './document-history.js';
function historySnapshot(previous=past.at(-1)){
 const snapshot=captureHistory(features,previous);
 dimensionHistory.set(snapshot,namedDimensions);formulaHistory.set(snapshot,dimensionRules());
 workflowHistory.set(snapshot,{...workflowHistoryState(),hiddenBodies:[...hiddenBodies]});
 return snapshot;
}
installDimensionExpressions({
 getVariables:input=>dimensionInputKey(input)?namedDimensions:null,
 getExpression:input=>dimensionBindings.get(dimensionInputKey(input))?.expression,
 onExpression:(input,expression)=>{const key=dimensionInputKey(input);if(key)restoreDimensionBinding(key,expression);}
});
document.addEventListener('input',event=>{
 if(!event.isTrusted)return;
 const key=dimensionInputKey(event.target);
 if(key)dimensionBindings.delete(key);
},true);
import {pipeSketchPaths,pipePathIncludes,pipePathLabel,pipePathSelection} from './pipe-path.js';
import {snapSplineTangent} from './spline-tangent-snap.js';
import {splineEndpoint} from './spline-curve.js';
import {installThreadActions} from './thread-actions.js';
import {threadMateDialog} from './thread-mate-dialog.js';
let threadActions=null,threadMateController=null,nutPocketController=null;
import {cadErrorAdvice} from './cad-error-advice.js';
import {createSelectedPointMarker,pointReferenceLabel} from './selected-point.js';
import {createFaceExtrudeShortcut} from './face-extrude-shortcut.js';
import {createUnextrudedPreview,reusableUnextrudedPreview} from './unextruded-preview.js';
import {measureUnextrudedDimensions} from './unextruded-dimensions.js';
import {createUnextrudedOptions} from './unextruded-options.js';
import {createOffsetExtrusionDialog,saveOffsetExtrusionDistance} from './offset-extrusion-dialog.js';
import {loadUnextrudedPreferences,saveUnextrudedPreferences} from './unextruded-preferences.js';
import {sketchExtrudeRegions} from './sketch-extrude-shortcut.js';
let faceExtrudeShortcut=null,regionExtrudeAnchor=null,offsetExtrusionDialog=null;
import {screenVertexCandidates} from './vertex-points.js';
import {createPointDistance} from './point-distance.js';
import {allMeshHits,screenEdgeCandidates,screenMidpointCandidates,selectionCandidates,edgeCandidateKey} from './selection-candidates.js';
import {createSelectionPicker} from './selection-picker.js';
import {PRINT_PLATE_SIZE,printPlacementMatrix} from './print-layout.js';
import {installHistoryReferenceRepair} from './history-reference-repair.js';
import {createPrintDimensionsView} from './print-dimensions-view.js';
let printDimensionsView=null;
let simpleBossController=null;
import {qrCodeDialog} from './qr-code-dialog.js';
import {qrBodyDisplays,colorQrGeometry} from './qr-code-display.js';
import {qrCodeBodyName,qrCodeSummary} from './qr-code-name.js';
let qrCodeController=null;
import {decoratedShellHistory,shellExtrusionIndex} from './shell-decoration.js';
import {MachiningPreviewCache} from './machining-preview-cache.js';
import {ExtrusionPreviewCache} from './extrusion-preview-cache.js';
import {createBarrierPreviewControls} from './barrier-preview-controls.js';
import {barrierRangePreview,clearBarrierRangePreview,barrierPreviewAction} from './barrier-range-preview.js';
import {createBarrierSelectionControls,barrierPartColors} from './barrier-selection-controls.js';
import {createPrintQualityView} from './print-quality-view.js';
import {ALL_BODIES_TARGET,SELECTED_BODIES_TARGET,allExtrusionTargets,extrusionTargetEntries,batchExtrusionFeature} from './extrusion-targets.js';
import {edgeTurnFrame,upperEdgeBody,edgeQuarterTurn} from './edge-quarter-turn.js';
import {installRenderRecovery} from './render-recovery.js';
import {zoomAtPointer,fitSelectionBox} from './selection-view.js';
import {fitMovePreviewBox} from './move-preview-view.js';
import {fitSelectionCandidate,captureSelectionView,restoreSelectionView} from './selection-candidate-view.js';
import {faceGridCellRegions} from './grid-cell.js';
import {sketchSolidOverlapRegions,sketchRegionHit} from './sketch-solid-overlap.js';
import {createSketchBoundarySnap} from './sketch-boundary-snap.js';
import {createGridBoundarySnap,gridBoundaryPointVisible} from './grid-boundary-snap.js';
import {createSketchSnapCycle} from './sketch-snap-cycle.js';
import {createSketchSnapFeedback} from './sketch-snap-feedback.js';
import {createSolidBoundaryFill} from './sketch-solid-boundary-fill-view.js';
import {solidBoundaryCircleHints} from './sketch-boundary-arcs.js';
import {createPerpendicularSketchTool} from './perpendicular-sketch-view.js';
import {setSolidBoundaryFollowing} from './solid-boundary-links.js';
import {validateSolidBoundaryLinks,guardSolidBoundaryEdits} from './solid-boundary-link-data.js';
let solidBoundaryFill=null;
let perpendicularSketchTool=null;
const sketchBoundarySnap=createSketchBoundarySnap(),gridBoundarySnap=createGridBoundarySnap();
import {partitionLabel} from './partition-history.js';
import {linkRegionOffset} from './linked-sketch-offset.js';
let sketchOverlapCache=null;
import {gridCellOccluders} from './grid-cell-occlusion.js';
import {scopedFaceGrid,faceGridBounds,faceGridContains,faceGridPatches} from './face-grid.js';
import {nearestFaceGridPoint,nearestHolePoint,sketchPointsOnFace} from './face-hole-points.js';
import {planarFaceMeasurement} from './planar-face-measurement.js';
import {createFaceOpeningSketch,hasOpeningSketchSource,openingDimensionLabel,openingSketchSource,planFaceOpeningSketch,planOpeningSketchEdit} from './face-opening-sketch.js';
import {createFilletGridReference,filletGridSource} from './fillet-grid-reference.js';
const filletGridReference=createFilletGridReference();
const referenceFaceGrid=face=>face?.kind==='plane'?offsetPlaneGridFace(face):filletGridReference.reference(face,features);
import {planeViewBounds,viewportGridLayout,fitCameraDepth} from './viewport-grid.js';
import {createBodyDisplay} from './body-display.js';
import {isSectionSplit,sectionBodyStyles} from './section-split.js';
import {taperArcPoint,taperDragAngle,extrusionEndDimensions} from './extrusion-feedback.js';
import {installMiddleClickEnter} from './middle-click-enter.js';
import {oppositeFacePlacement,printBedPlacement} from './opposite-face-placement.js';
import {createSelectionSwitch,createSolidContinuation,solidDock} from './solid-navigation.js';
import {partnerLights} from './solid-partners.js';
import {enclosureHingePairs,enclosureGroupGrounding,enclosureHingePose} from './enclosure-hinge-state.js';
import {createEnclosureHingeView} from './enclosure-hinge-view.js';
import {createEnclosureAnglePreview} from './enclosure-angle-preview.js';
let enclosureHingeView=null,enclosureAnglePreview=null;
import {faceMoveContact} from './face-move-contact.js';
import {createViewCube} from './view-cube.js';
import {hasCoilArchive,clearCoilArchive} from './coil-archive.js';
import {coilSplitPlacement} from './coil-split-view.js';
import {coilStopFacePlacement} from './coil-stop-face-view.js';
import {createProjectPreviewCache,createProjectLoadPreview} from './project-preview.js';
import {createProjectLibrary} from './project-library.js';
import {installCoilPresets,coilPresetFields} from './coil-presets.js';
import {createCoilSection} from './coil-section.js';
import {createCoilPrintTools} from './coil-print-tools.js';
import {coilOpeningLimit,coilOpeningTransform,coilViewTransforms} from './coil-opening.js';
import {accelerateMeshPicking} from './mesh-picking.js';
import {pickBodies,indexBodyCollection,invalidateBodyIndex} from './body-picking.js';
import {nearbyPoints} from './screen-locality.js';
import {ownedProjectCopy} from './document-history.js';
import {prepareSmallDetails,smallOutlineBytes} from './viewport-details.js';
import {displayBudget} from './display-budget.js';
import {detailConcurrency,runDetailQueue} from './detail-queue.js';
import {hasSavedViewport} from './viewport-persistence.js';
import {adaptiveDisplay} from './viewport-resolution.js';
import {denseBody,analyzeVerifiedPort,prepareDetail,prepareDrawIndex,restoreOutline,warmSelection,queryRelated} from './viewport-details.js';
import {beginWork,measureWork,workOutcome} from './work-timings.js';
import {readDrawingState} from './drawing-state.js';
let unopenedDrawing=null;
const drawingTool=deferredTool('三面図',()=>import('./drawing-dialog.js'),({installDrawing})=>{
 const result=initDrawing(installDrawing);
 if(unopenedDrawing!=null)result.loadState(unopenedDrawing);
 unopenedDrawing=null;
 return result;
},{notify,context:()=>features});
const supportTool=deferredTool('連結リブサポート',()=>import('./print-support-dialog.js'),
 ({createPrintSupportDialog})=>initPrintSupport(createPrintSupportDialog),{notify,context:()=>features});
function appEditor(label,load,install){
 return lazyEditor(label,load,install,{notify,context:()=>features});
}
const surfaceReliefEditor=appEditor('曲面の凹凸',()=>import('./surface-relief-dialog.js'),m=>({open:m.surfaceReliefDialog}));
// Do not let a slow download open an old editor after a newer command.
document.addEventListener('click',e=>{
 if(e.target?.closest?.('.command-toolbar button,nav.toolbar button,#solid-actions [data-command]'))cancelEditorOpen();
},{capture:true});
const drawingController={
 openForPDF:()=>drawingTool.run('openForPDF'),
 openForPrintSet:()=>drawingTool.run('openForPrintSet'),
 getState:()=>drawingTool.current?drawingTool.current.getState():structuredClone(unopenedDrawing),
 cancel(){drawingTool.cancel();drawingTool.current?.cancel();},
 escape:()=>drawingTool.current?.escape()
};
import {edgeFilletReferences} from './edge-references.js';
import {rangeBodyIds,rangeEdgeHits} from './selection-filter.js';
import {cadFaceGroup,cadFaceKey,cadFaceGeometry,cadFaceSelections,isFaceSelected} from './face-selection.js';
import {enclosureSelectionHits} from './enclosure-selection.js';
import {referenceImages} from './reference-images.js';
import {createFacePhotoActions} from './reference-photo-face-actions.js';
import {faceReferencePlane} from './reference-image-placement.js';
import {fittedPhotoSurface} from './reference-photo-settings.js';
let imageReferences;
import {sectionView} from './section-view.js';
import {createSketchSectionState,sketchSectionPreference,withSketchSectionPreference} from './sketch-section-state.js';
import {createSketchSectionSwitch} from './sketch-section-switch.js';
import {fitSketchEditView} from './sketch-edit-view.js';
const sketchSectionState=createSketchSectionState();
let sketchSectionSetting,sketchSectionSwitch=null;
let sketchEditViewRevision=0,sketchEditViewObserver=null;
function cancelSketchEditView(){sketchEditViewObserver?.disconnect();sketchEditViewObserver=null;sketchEditViewRevision++;}
function viewSketchGroup(feature){
 cancelSketchEditView();const revision=sketchEditViewRevision;let scheduled=false;
 // Quick actions may dock after selection. Refit for their actual viewport,
 // stopping as soon as the user starts the next interaction.
 const fit=()=>{scheduled=false;if(revision!==sketchEditViewRevision)return;if(stage!=='sketch'||enteredSketchNumber!==feature.groupNumber){cancelSketchEditView();return;}
  const members=features.filter(f=>f.kind==='sketch'&&(feature.groupId?f.groupId===feature.groupId:f.id===feature.id)),target=fitSketchEditView(camera,members,host.clientWidth,host.clientHeight);
  if(target){resetViewControls(target,controls.enabled);updateCameraDepth();$('view-label').textContent='スケッチ'+(feature.groupNumber||'')+'の正面';host.dataset.sketchEditView=JSON.stringify({groupId:feature.groupId,normal:basisFor(feature).n.toArray(),target:target.toArray(),width:host.clientWidth,height:host.clientHeight,zoom:camera.zoom});}
 };
 const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>requestAnimationFrame(fit));}};
 sketchEditViewObserver=new ResizeObserver(schedule);sketchEditViewObserver.observe(host);schedule();
}
function setSketchSectionPreference(enabled){
 if(stage!=='sketch')return;
 const session=sketchSession(),group={groupId:editingSketchGroup||activeSketchGroup||session?.groupId,groupNumber:session?.groupNumber,id:selected},next=withSketchSectionPreference(features,group,enabled),changed=next.some((f,i)=>f!==features[i]&&f.sketchSection!==features[i].sketchSection);
 if(changed){past.push(historySnapshot());if(past.length>40)past.shift();future=[];features=next;modified=true;}
 sketchSectionSetting=enabled;sketchSectionState.clear();
 if(!enabled)sectionControl?.cancel();
 else if(session?.id)viewSketchGroup(session);
 sketchSectionSwitch.sync({visible:true,enabled});sectionControl?.update();renderTree();
 notify('このスケッチの断面連動を'+(enabled?'ON':'OFF')+'にしました。設定は保存ファイルに引き継ぎます');
}
function activeSketchSectionPlane(){
 if(stage!=='sketch'){sketchSectionState.clear();return null;}
 return sketchSectionState.plane({sketchSection:sketchSectionSetting===true,plane:$('plane').value,frame:activeFrame,x:Number($('x').value),y:Number($('y').value),z:Number($('z').value)},enteredSketchNumber);
}
let sectionControl,bodyDisplay,printQuality,dualView=null;
import {throughDepth,depthToGridPlane} from './extrusion-extent.js';
import {createAutomaticExtrusionProbe} from './automatic-extrusion-probe.js';
import {extrusionCutCandidates} from './extrusion-auto-cut.js';
import {replayHistory} from './history-replay.js';
import {machiningSuppressed,suppressibleMachining} from './machining-suppression.js';
import {createFilletVisualPreview} from './fillet-visual-preview.js';
import {installWorkspaceImprovements} from './workspace-improvements.js';
let workspaceImprovements=null,historyReferenceRepair=null,layoutHistoryRepair=null,joinPreviewView=null,stlInspection=null,stlImport=null;
import {filletSuppressionState} from './fillet-state.js';
import {warmKernelOnInteraction} from './kernel-warmup.js';
import {createBodyBatches} from './body-batches.js';
import {createBodyDetailIndex} from './body-details.js';
import {hoverRect,invalidateHoverRects} from './hover-layout.js';
import {detailOrder,pointedDetail,priorityAt,prioritizeDetails,displayView,watchDisplayView} from './viewport-priority.js';
import {installMotionQuality,prepareViewportShaders} from './viewport-quality.js';
import {hideShellProfiles} from './shell-profile-visibility.js';
import {dimensionPositions} from './dimension-layout.js';
let loftSections=[],loftHighlight=null,loftMarkers=[];
let revolveRegion=null,revolveEdge=null,revolvePoint=null,revolvePicking="profile",revolvePreview=null,revolveTimer=null,revolveRevision=0;
let activeSketchGroup=null,editingSketchGroup=null,pendingDrawingView=null,pendingDrawingFace=null,sketchWorkingFace=null,sketchNumberTabs=null,sketchBannerPlacement=null,sketchBannerPoint=null;
let polygonMode=false;
import {tangentArc} from './tangent-arc.js';
import {extrusionView} from './extrusion-view.js';
import {outwardExtrusion} from './extrusion-direction.js';
import {sketchViewUp} from './sketch-view.js';
import {symmetricSketchLines} from './sketch-line-symmetry.js';
import {installSketchDrawingSettings} from './sketch-drawing-settings.js';
import {createSketchBannerPlacement} from './sketch-banner-placement.js';
import {installSketchDrawingHelp} from './sketch-drawing-help.js';
import {kernelClient,KernelClient,subscribeKernelActivity} from './kernel-client.js';
import {installViewportFrames,requestViewportRender,requestCameraRender,requestHoverRender} from './viewport-frames.js';
import {patternSketch} from './patterns.js';
import {sketchMirrorPlane} from './sketch-mirror.js';
import {createMirrorGridAxis} from './mirror-grid-axis.js';
import {mirrorSketchWorkflow,mirrorAxisReference,mirrorCopyTravel,mirrorCopyOffset} from './mirror-workflow.js';
import {createMirrorAxisDrag} from './mirror-axis-drag.js';
import {mirrorSketchRange,mirrorGapOffset,faceMirrorOffset} from './mirror-placement.js';
import {trimSketch} from './trim-sketch.js';
import {sketchLine,updateSketchLine,reconcileSketchObjects} from './sketch-line.js';
import {installSplineEditor} from './spline-editor.js';
import {sketchMidpoints} from './sketch-midpoints.js';
import {sketchEndpoints,endpointSketchPoint,existingEndpointPoint} from './sketch-endpoint.js';
import {createSketchConnectionsView} from './sketch-connections-view.js';
let deletingSketch=false;
import {rangeSketchHits,sketchSegments,selectedSketchParts,deleteSketchSelection,offsetSketchSelection} from './sketch-selection.js';
let selectedSketchSegments=new Map(),sketchSelectionHighlight=null,sketchMirrorEdge=null;
import {cadGrid} from './cad-grid.js';
import {createExtrusionWheel,extrusionTipWheelPosition} from './extrusion-wheel.js';
import {createThinExtrusionControls} from './thin-extrusion-controls.js';
import {thinEndDimensions,thinDimensionsText,mergeDimensionMeshes} from './thin-extrusion-dimensions.js';
import {projectedBounds,findPanelSpace} from './panel-placement.js';
import {extrusionDragAxis,extrusionArrowAngle,extrusionSnapStep} from './extrusion-drag.js';
import {createExtrusionReadout} from './extrusion-readout.js';
import {extrusionBoundaryCandidates,extrusionBoundaryDistance} from './extrusion-boundary-snap.js';
import {createExtrusionBoundaryFeedback} from './extrusion-boundary-feedback.js';
import {holesOnlyProblem} from './holes-only-options.js';
import {regionExtrusions,faceExtrusionRegions} from './region-extrusions.js';
import {createGapFillControls} from './extrusion-gap-controls.js';
import {depthToFacePlane} from './extrusion-face-target.js';
import {hideExtrudedSketches,sketchExtrusionProgress} from './extruded-sketch-visibility.js';
let selectedRegions=[];
import {installPatternPreview} from './pattern-preview.js';
import {acceptedFilletSpec,confirmPartialFillet} from './fillet-partial-confirm.js';
import {edgeTreatmentBodyIds,edgeTreatmentSpec} from './edge-treatment-selection.js';
import {createCircularPatternTool} from './circular-pattern-tool.js';
import {createRectangularPatternTool} from './rectangular-pattern-tool.js';
import {moveBodyPointReferences} from './move-reference-points.js';
let rectangularPatternTool=null,circularPatternTool=null,patternPreview=null;
import {createMoveTool} from './move-tool.js';
import {datumUV,localGridPoint} from './work-datum.js';
import {offsetPlanePlacement,offsetPlaneFeature,offsetPlaneGridFace,OFFSET_PLANE_SIZE,OFFSET_PLANE_OPACITY} from './offset-plane.js';
import {createOffsetPlanePreview} from './offset-plane-preview.js';
let offsetPlanePreview=null;
import {createBodySelectionActions,hasBodyFillet} from './body-selection-actions.js';
import {createBodyFilletList} from './body-fillet-list.js';
import {createFilletRadiusTool} from './fillet-radius-tool.js';
import {createFilletRadiusHighlight} from './fillet-radius-highlight.js';
let filletRadiusHighlight=null;
let filletRadiusTool=null;
let bodySelectionActions=null;
let sketchVertexRotation=null,sketchConstraintsController=null;
let sketchMoveTool=null,sketchMoveReference=null;
let moveTool=null,boxSelection=null,toolCancelRevision=0,moveSelectionFeatures=null,selectionLibrary=null;
import {draggableDialog,cancelDialogDrags} from './draggable-dialog.js';
import {installBoxSelection,rangeFaceHits} from './box-selection.js';
import {orbitView} from './view-orbit.js';
import {drawingCrosshair} from './drawing-crosshair.js';
import {renderThreadPullOptions,threadPullOptions} from './thread-pull-dialog.js';
import {saveStl} from './save-stl.js';
import {stlMeshSnapshot,createPreciseStl} from './stl-export-mesh.js';
import {createStlInspectionView} from './stl-inspection-view.js';
import {createStlImportDialog} from './stl-import-dialog.js';
import {createThreadDisplayTool} from './thread-display-tool.js';
let threadDisplayTool=null;
import {createProjectFileTarget} from './project-file-target.js';
import {projectLibraryEntry} from './project-library-store.js';
import {createIdleCompression,canPrepareArchive} from './idle-compression.js';
import {prepareLightweightArchive,encodeProjectDocument,decodeProjectDocument,displayVerification,restoredDisplay} from './document-jobs.js';
import {createProjectCompactor} from './project-compact.js';
import {createProjectSaveName,exportFileStem} from './project-save-name.js';
const askProjectSaveName=createProjectSaveName();
import {renderThreadDialog,threadDialogSpec} from './thread-dialog.js';
import {screwHeadOutsideRadius} from './free-screw-settings.js';
import {cylindricalSelection} from './cylindrical-selection.js';
import {sketchIntersections} from './sketch-intersections.js';
import {bodyEdges} from './body-edges.js';
import {featureCircularEdges} from './circular-edges.js';
import {solidReferencePoints} from './reference-points.js';
import {roundPointMaterial,sketchPointMaterial} from './round-point-material.js';
import {offsetSketch,offsetSketchAllAround} from './sketch-offset.js';
import {offsetExtrusionRegions,replaceOffsetSources,offsetDragReferences} from './sketch-offset-workflow.js';
import {createSketchOffsetDrag} from './sketch-offset-drag.js';
import {basisFor,planarFace,worldPoint} from './frames.js';
import {cadPosition,retainCadCoordinates,retainEdgeCoordinates,restoreMeshCoordinates} from './cad-coordinates.js';
import {findRegions,regionFaceGeometry,regionContains,sketchPoints,planeCoordinates} from './regions.js';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

import {createDisplayStream,streamedMesh} from './display-stream.js';
import {defaults,makeSketchGeometry,makeGeometry,validateProject,validateFeature,volume,cadGeometry,prepareOpeningBodies} from './geometry.js';
import {createLegacyRebuilder} from './legacy-rebuild-client.js';
const legacyRebuild=createLegacyRebuilder();
import {preparedBodies,markRebuildSource} from './body-rebuild.js';
const rebuild=input=>legacyRebuild.build(input);
function rebuildDisplay(input,allow=true,required,openingIds,onExtrusion){
 if(!featureEnabled('incrementalDisplay'))return legacyRebuild.build(input,{onExtrusion});
 if(!meshes.size||(!allow&&!openingIds?.size))return legacyRebuild.build(input,{retain:()=>false,onExtrusion});
 const styles=bodyAppearances(input),sections=sectionBodyStyles(input),colors=faceColorsByBody(input),
  qr=qrBodyDisplays(input),volumes=volumeColorRecords(input);
 const plan=preparedBodies(meshes,id=>({style:styles.get(id),splitColor:sections.get(id)?.color,
  faceColors:colors.get(id),qr:qr.get(id),volumes:volumes.get(id)}),required);
 if(!allow){
  // A file switch never inherits primitive or link history. Check the
  // geometry and appearance of each verified native output independently.
  const {retain}=plan;
  return legacyRebuild.build(input,{retain:(id,f,o,compare)=>o&&openingIds.has(id)?retain(id,f,o,compare):undefined});
 }
 return legacyRebuild.build(input,onExtrusion?{...plan,onExtrusion}:plan);
}
let legacyUIRevision=0;
async function prepareLegacyForUI(input){const request=++legacyUIRevision,original=features,revision=toolCancelRevision;await legacyRebuild.prepare(input);if(request!==legacyUIRevision||features!==original||revision!==toolCancelRevision)throw Object.assign(Error('再構築をキャンセルしました'),{code:'cancelled'});}
async function rebuildForUI(input){await prepareLegacyForUI(input);return rebuild(input);}
function backgroundUI(action){return Promise.resolve().then(action).catch(error=>{if(error.code!=='cancelled')notify(appErrorMessage(error));});}
const $=id=>document.getElementById(id),clone=x=>structuredClone(x);
installManualKeyboard();
for(const prefix of ['', 'viewport-']){
 const label=document.createElement('label');
 label.title='スケッチ面と判定対象のボディが重なる範囲を除き、残った部分だけを押し出します。新規・結合で使用できます。';
 const input=document.createElement('input');input.type='checkbox';input.id=prefix+'unextruded-only';
 label.append(input,' 未押し出し部分だけ');$(prefix+'overlap-only').closest('label').before(label);
 const whole=document.createElement('button');whole.id=prefix+'extrude-whole-sketch';whole.type='button';whole.hidden=true;
 whole.textContent='スケッチ全体を使う';whole.title='選択した区切りを元の閉じたスケッチ領域に戻します';whole.onclick=useWholeExtrusionSketch;
 $(prefix+'operation').closest('label').after(whole);
}
const gapFillControls=createGapFillControls({getElement:$,busy:()=>extrusionBusy,changed(){
 draftTouched=true;syncFields();scheduleAutoCut();updateExtrusionOverlay();
}});
let profileOffsetActive=false,profileOffsetDistance=0;
for(const prefix of ['', 'viewport-']){
 const label=document.createElement('label');label.id=prefix+'profile-offset-label';label.hidden=true;
 const input=document.createElement('input');input.type='number';input.step='any';input.min=-10000;input.max=10000;input.id=prefix+'profile-offset';
 label.append('OS距離 (mm) ',input);$(prefix+'unextruded-only').closest('label').before(label);
 input.addEventListener('input',()=>{profileOffsetDistance=input.value.trim()===''?NaN:Number(input.value);draftTouched=true;scheduleAutoCut();syncFields();});
}
function syncProfileOffsetControls(){for(const prefix of ['', 'viewport-']){const input=$(prefix+'profile-offset');$(prefix+'profile-offset-label').hidden=stage!=='extrusion'||mode!=='solid'||!profileOffsetActive;input.disabled=stage!=='extrusion'||extrusionBusy||mode!=='solid';if(document.activeElement!==input)input.value=Number.isFinite(profileOffsetDistance)?String(profileOffsetDistance):'';}}
let unextrudedTargetMode='all',unextrudedTargetIds=[],unextrudedDimensionRows=null;
let unextrudedPreferences=loadUnextrudedPreferences(),unextrudedPreferenceWarning=false;
const unextrudedOptionsUI=createUnextrudedOptions({getElement:$,
 onModeChange:value=>{if(extrusionBusy)return;unextrudedTargetMode=value;if(value==='selected'&&!unextrudedTargetIds.length)unextrudedTargetIds=availableTargets().map(body=>body.id);extrusionManualOperation=true;syncFields();},
 onTargetChange:(id,checked)=>{if(extrusionBusy)return;unextrudedTargetIds=checked?[...new Set([...unextrudedTargetIds,id])]:unextrudedTargetIds.filter(value=>value!==id);extrusionManualOperation=true;syncFields();},
 onRememberChange:enabled=>{unextrudedPreferences={...unextrudedPreferences,enabled};persistUnextrudedPreferences();syncUnextrudedOptions();}
});
function persistUnextrudedPreferences(){
 try{saveUnextrudedPreferences(unextrudedPreferences);unextrudedPreferenceWarning=false;}
 catch(error){if(!unextrudedPreferenceWarning){unextrudedPreferenceWarning=true;notify(error.message+'。この画面内では引き継げます。');}}
}
function rememberUnextrudedSettings(feature){
 if(!feature.unextrudedOnly||!['new','join'].includes(feature.operation))return;
 unextrudedPreferences={...unextrudedPreferences,last:{depth:feature.depth,symmetric:!!feature.symmetric,operation:feature.operation}};
 persistUnextrudedPreferences();
}
function applyPreviousUnextrudedSettings(){
 const last=unextrudedPreferences.enabled&&unextrudedPreferences.last;if(!last||stage!=='extrusion')return;
 displayDepth(last.depth);$('extrusion-direction').value=last.symmetric?'symmetric':'one';
 $('operation').value=last.operation==='join'&&availableTargets().length?'join':'new';
 if($('operation').value==='join')updateTargets(ALL_BODIES_TARGET);
}
function syncUnextrudedOptions(){
 const active=stage==='extrusion'&&$('unextruded-only').checked&&!regionPayload?.overlapSource;
 if(!active){unextrudedOptionsUI.sync({active:false});return;}
 const targets=availableTargets(),available=new Set(targets.map(t=>t.id));unextrudedTargetIds=unextrudedTargetIds.filter(id=>available.has(id));
 unextrudedOptionsUI.sync({active,busy:extrusionBusy||stage!=='extrusion',mode:unextrudedTargetMode,ids:unextrudedTargetIds,targets,remember:unextrudedPreferences.enabled});
}
function showUnextrudedDimensions(batch,{results,checking=false}={}){
 if(!batch.every(feature=>feature.unextrudedOnly))return;
 let rows=unextrudedPreview.dimensions(features,batch,selected);
 if(!rows&&results){const measured=batch.map((feature,index)=>measureUnextrudedDimensions(feature,results[index]?.outputs));if(measured.every(Boolean))rows=measured;}
 if(rows)unextrudedDimensionRows=rows;
 if(unextrudedDimensionRows)unextrudedOptionsUI.dimensions(unextrudedDimensionRows,checking);
}

const extrusionResultCache=new ExtrusionPreviewCache();
for(const prefix of ['', 'viewport-']){
 const controls=document.createElement('div');controls.className='extrusion-barrier-controls';
 controls.innerHTML='<label title="押し出し元・結合先以外のソリッドと、指定したすき間をくり抜きます。周囲は指定距離まで伸ばします"><input type="checkbox" id="'+prefix+'barrier"> バリア押し出し</label><label id="'+prefix+'barrier-gap-label" hidden>障害物とのすき間 (mm)<input id="'+prefix+'barrier-gap" type="number" min="0" max="1000" step="0.01" value="0.2"></label><small id="'+prefix+'barrier-hint" hidden>押し出し元・結合先以外のソリッドを避けます。障害物側は変更しません。</small>';
 $(prefix+'until-solid').closest('label').after(controls);
 const legend=document.createElement('div');legend.id=prefix+'barrier-gap-legend';legend.hidden=true;legend.style.cssText='font-size:12px;margin:6px 0;padding:7px;border:1px solid #d98c2a;border-radius:4px;line-height:1.5';legend.setAttribute('role','status');controls.append(legend);
}
const barrierSelectionUI=createBarrierSelectionControls({onChange:()=>syncFields()});
const barrierPreviewUI=createBarrierPreviewControls({host:$('canvas-host'),onModeChange:mode=>{if(mode==='manual')kernelClient.cancelExtrusionPreviews();syncFields();},onUpdate:()=>{updatePreview(true);updateExtrusionOverlay();},onGapChange:()=>{updatePreview();updateExtrusionOverlay();}});
// Keep this entry point available when a cached HTML document predates the tool.
if(!$('image-relief-selected-cylinder')){const button=document.createElement('button');button.id='image-relief-selected-cylinder';button.type='button';button.hidden=true;button.textContent='この円柱に画像の凹凸を作成';Object.assign(button.style,{pointerEvents:'auto',marginTop:'6px',padding:'8px 10px',background:'#087eac',color:'white',border:'1px solid #076d92',borderRadius:'5px'});$('pattern-selected-cylinder').before(button);}
if(!$('cad-command').querySelector('[value="imageRelief"]'))$('cad-command').add(new Option('画像の明暗から凹凸を作成','imageRelief'));
draggableDialog(document.getElementById('tools-dialog'));
const taperOptionsUI=createTaperOptionsControls($);
const numeric=['width','height','diameter','depth','wall','x','y','z','angle','taperAngle'];
const settings=['taperReference','taperMode','taperSide','profile','side','plane','operation','target',...numeric];
// Keep exact model distances while showing at most two decimal places.
let preciseDepth=null,depthInputInternal=false;
const depthDisplay=value=>Number.isFinite(Number(value))&&String(value).trim()!==''?String(Number(Number(value).toFixed(2))):'';
function depthValue(){const input=$('depth');if(input.value.trim()==='')return NaN;return preciseDepth&&input.value===preciseDepth.display?preciseDepth.value:Number(input.value);}
function displayDepth(value){const input=$('depth'),display=depthDisplay(value);input.value=display;preciseDepth={value:Number(value),display:input.value};}

const ellipseOption=new Option('楕円','ellipse');ellipseOption.hidden=true;$('profile').add(ellipseOption);
const profileNames={point:'点',rect:'長方形',circle:'円',ellipse:'楕円',line:'線分',region:'閉じた領域',spline:'フィット点スプライン',polyline:'オフセット輪郭'};
let editingSectionSplitId=null,sectionEditOriginal=null;
let editingCircularId=null,circularEditState=null,editingRevolve=null;
const circularInput=()=>circularEditState?.prefix||features;
const circularBodies=()=>circularEditState?.view.bodies||meshes;
function clearCircularEdit(){circularEditState?.view.close();circularEditState=null;editingCircularId=null;}
let historyOrganizer=null,faceSelectionFeedback=null;
let features=[],selected=null,mode='solid',meshes=new Map(),hiddenBodies=new Set(),past=[],future=[],modified=false,sketch=false,firstPoint=null,showEdges=true;
let centerRectangle=false,channelMode=false,channelReverse=false,channelArrow=null,channelResize=null,channelHiddenSource=null;
let selectedFaces=[],selectingFaces=false,edgeSelectionMode=false;
let selectionPicker=null,selectionCandidateHighlight=null,solidContinuation=null;
let selectionMode='auto',selectedBodies=new Set(),bodySelectionHighlight=null,editingPipeId=null,editingEncloseId=null,editingCoilJointId=null,editingShellId=null,editingEncloseVisibility=[];
let lineConstruction=false,dimensionMeasure=null,sketchConnectionsView=null;
let selectedEdges=[],gridPlane='XY',selectedEdge=null,selectedSurface=null,edgeHighlight=null,shiftOrbit=null,sketchPan=null,gridSignature='',modelGridKey='',hoverEdge=null,hoverTime=0,circleDiameterLocked=false;
let patternCenter=null,centerCandidates=[],centerRevision=null,referencePointer=null,centerHoverRevision=null;
let selectionAssist=null;
document.addEventListener("pointermove",e=>{referencePointer={x:e.clientX,y:e.clientY};});
document.addEventListener("pointerleave",()=>{referencePointer=null;});
const gridVisibility={XY:true,XZ:true,YZ:true,CUSTOM:true};
let intersectionRevision=null,intersectionPoints=[];
function getIntersectionPoints(){if(intersectionRevision!==features){intersectionRevision=features;intersectionPoints=sketchIntersections(visibleSketchFeatures());}return intersectionPoints;}
let holeActive=false,holePlacement=null,holeHoverFace=null,holeJob=null;
let fragmentSelection=null;
let pendingOperation='new',activeFrame=null,selectedFace=null,selectedBody=null,splinePoints=[],splinePreview=null,splineDisplayFeature=null,splineClosed=false,splineTangents={},splineTangentLengths={},splineCloseHover=false,splineEditor=null,splineEditBusy=false,gridStep=10,lastGridStep=0,pendingKernelCancel=null;
let extrusionManualOperation=false,extrusionDefaultOperation='new',extrusionGridPlane='XY',autoCutRevision=0,autoCutFrame=null,autoCutPending=false;
let extrusionSourceSketchIds=[];
let extrusionEndPlane=null,extrusionEndHighlight=null;
let stage='model',draftTouched=false,chosenRegion=null,regionPayload=null,pendingExtrude=false,regionList=[],chainStart=null,chainCount=0;
let aligningSketchId=null,aligningSketchVersion=null,hingeAlignButtons=[],hingeAlignCamera='';

let extrusionRemovalTimer=null,extrusionRemovalRevision=0,contactAutoDepth=false,contactDistanceLimit=null;
let sketchOffsetDrag=null,mirrorGridAxis=null,mirrorAxisDrag=null;
let extrusionTargetBodies=[],extrusionAssessment='idle',extrusionTargetHighlight=null;
function clearExtrusionTargetHighlight(){if(extrusionTargetHighlight){disposeObject(extrusionTargetHighlight);extrusionTargetHighlight=null;}delete host.dataset.extrusionAffectedBodies;}
function setExtrusionAssessment(state,message,ids=[]){
 extrusionAssessment=state;const status=$('extrusion-target-status');status.dataset.state=state;status.textContent=message;status.hidden=state==='idle';
 clearExtrusionTargetHighlight();
 if(state==='valid'&&ids.length){
  host.dataset.extrusionAffectedBodies=JSON.stringify(ids);extrusionTargetHighlight=new THREE.Group();
  for(const id of ids){const mesh=meshes.get(id);if(!mesh?.visible)continue;mesh.updateWorldMatrix(true,false);const line=new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry,25),new THREE.LineBasicMaterial({color:0x00a7a0,depthTest:false,transparent:true,opacity:.95}));line.matrixAutoUpdate=false;line.matrix.copy(mesh.matrixWorld);line.renderOrder=29;extrusionTargetHighlight.add(line);}
  scene.add(extrusionTargetHighlight);
 }
 barrierPreviewUI.setState(state,{active:stage==='extrusion'&&$('barrier').checked,enabled:stage==='extrusion'&&!pendingExtrude&&!extrusionBusy});
 syncExtrusionConfirm();
}
function syncExtrusionConfirm(){if(stage!=='extrusion'||pendingExtrude)return;const disabled=extrusionBusy||autoCutPending||!['valid','draft'].includes(extrusionAssessment);$('apply').disabled=disabled;$('extrude-distance').querySelector('[type=submit]').disabled=disabled;}
function assertExtrusionReady(){if(stage==='extrusion'&&autoCutPending)throw Error('重なりを確認しています。操作を手動で選択することもできます');if(stage==='extrusion'&&!['valid','draft'].includes(extrusionAssessment))throw Error($('extrusion-target-status').textContent||'加工できるか確認しています。');}
function syncExtrusionTargetChecks(){
 const active=stage==='extrusion'&&(!['new','newHoles'].includes($('operation').value)||$('overlap-only').checked)&&$('target').value===SELECTED_BODIES_TARGET,targets=active?availableTargets():[];
 for(const prefix of ['','viewport-']){const box=$(prefix+'target-bodies');if(box.hidden===active)box.hidden=!active;if(!active)continue;const container=box.querySelector('div');const signature=JSON.stringify(targets.map(t=>[t.id,t.name]));if(container.dataset.signature!==signature){container.replaceChildren();for(const body of targets){const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.value=body.id;input.setAttribute('aria-label',body.name+'を加工対象にする');label.append(input,document.createTextNode(body.name));container.append(label);}container.dataset.signature=signature;}for(const input of container.querySelectorAll('input'))input.checked=extrusionTargetBodies.includes(input.value);}
}

let preview=null,sketchMarker=null,toastTimer,extrusionDrag=null,taperDrag=null;
let splitPreviewPlane=null,splitPreviewKey='',splitDrag=null,splitStateCache=null,splitStateKey='';
const host=$('canvas-host'),scene=new THREE.Scene();scene.background=new THREE.Color('#ffffff');
const extrusionExactClient=new KernelClient(),fastExtrusionPreview=createFastExtrusionPreview(),unextrudedPreview=createUnextrudedPreview();
const autoCutProbe=createAutomaticExtrusionProbe(new KernelClient()),extrusionDirectionClient=new KernelClient();
const extrusionLoadView=createExtrusionProfileLoadView({host,scene,getState:()=>({active:stage==='extrusion'&&!pendingExtrude,regions:stage==='extrusion'?(gapFillControls.region?[gapFillControls.region]:selectedRegions.length?selectedRegions:[regionPayload].filter(Boolean)):[],features}),onApply:(id,region)=>{const f=current();selectedRegions=selectedRegions.map(r=>r.id===id?region:r);if(chosenRegion?.id===id)chosenRegion=region;if(regionPayload?.id===id)regionPayload=region;fillForm({...f,region:regionPayload});renderRegions();scheduleAutoCut();},notify});
const extrusionExactView=createExactExtrusionView({host,getMeshes:()=>meshes,getOverlays:()=>[regionGroup,bodySelectionHighlight]});
let coilSectionSource=null,coilSectionRequest=0,coilPrintTools=null;const coilSection=createCoilSection(host.parentElement,updateCoilSection);
async function updateCoilSection(){
 const source=coilSectionSource,request=++coilSectionRequest;coilSection.pending();if(!source){coilSection.error('形状プレビューができると断面を表示します。');return;}
 try{const closed=['閉じた状態','開閉スライダー'].includes(source.spec.jointPose)&&!source.spec.flipLidToGrid,result=closed?source.result:await kernelClient.run(source.input,{type:'preview',operation:{...source.spec,jointPose:'閉じた状態',jointOpenTurns:0,flipLidToGrid:false}});if(request!==coilSectionRequest||source!==coilSectionSource||!coilSection.active)return;coilSection.update(result.outputs,result.analysis);}catch(e){if(request===coilSectionRequest&&coilSection.active)coilSection.error(e.message);}
}
const sketchGroup=new THREE.Group(),surfaceSketchGroup=new THREE.Group();scene.add(sketchGroup,surfaceSketchGroup);const regionGroup=new THREE.Group();scene.add(regionGroup);
const camera=new THREE.OrthographicCamera(-100,100,100,-100,.1,100000);camera.up.set(0,0,1);camera.position.set(140,-180,150);
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,2));host.append(renderer.domElement);}
catch(e){$('fatal').hidden=false;$('fatal').textContent='3D表示を開始できません。ブラウザのハードウェアアクセラレーションを有効にして再読み込みしてください。';throw e;}
renderer.outputColorSpace=THREE.SRGBColorSpace;
const crosshair=drawingCrosshair(host,renderer.domElement,()=>sketch||holeActive);
const middleConfirm=installMiddleClickEnter(pressWheelEnter,event=>!event.target.closest?.('textarea,[contenteditable]')&&(event.target===renderer.domElement||!!event.target.closest?.('#center-markers,form')));
function pressWheelEnter(focus){
 const active=focus?.isConnected&&focus.getClientRects().length?focus:document.body;
 const targeted=active.matches?.('input,select,textarea')||active.closest?.('dialog,[role="menu"],#move-panel');
 const target=targeted?active:document.body;if(!targeted)document.activeElement?.blur();
 const key=new KeyboardEvent('keydown',{key:'Enter',code:'Enter',bubbles:true,cancelable:true});target.dispatchEvent(key);
 if(!key.defaultPrevented){
  if(target.matches?.('button')&&!target.disabled)target.click();
  else if(target.form){const submit=[...target.form.querySelectorAll('button,input')].find(el=>el.type==='submit'&&!el.disabled);if(submit)target.form.requestSubmit(submit);}
 }
 target.dispatchEvent(new KeyboardEvent('keyup',{key:'Enter',code:'Enter',bubbles:true,cancelable:true}));
}
function confirmVisibleForm(){if(moveTool?.pickingReference)return false;const form=document.querySelector('dialog[open] form')||(sketchMoveTool?.active?$('sketch-move-panel'):moveTool?.active?$('move-panel'):holeActive?$('hole-panel'):stage==='extrusion'&&!pendingExtrude?$('extrude-distance'):stage==='sketch'&&!sketch?$('editor'):null);if(!form||!form.getClientRects().length)return false;const submit=[...form.querySelectorAll('button,input')].find(el=>el.type==='submit'&&!el.disabled);if(!submit)return false;form.requestSubmit(submit);return true;}
let controls=new OrbitControls(camera,renderer.domElement);controls.zoomToCursor=true;controls.mouseButtons.LEFT=null;controls.mouseButtons.MIDDLE=THREE.MOUSE.PAN;controls.enableDamping=true;controls.dampingFactor=.12;controls.addEventListener('change',requestCameraRender);controls.addEventListener('change',()=>projectTabs?.schedule());controls.target.set(0,0,12);controls.minDistance=2;controls.maxDistance=50000;controls.minZoom=.002;controls.maxZoom=10000;
scene.add(new THREE.HemisphereLight(0xffffff,0x77756e,1.2));const key=new THREE.DirectionalLight(0xffffff,2.0);key.position.set(-100,-180,240);scene.add(key);const fill=new THREE.DirectionalLight(0xffffff,.3);fill.position.set(-100,40,60);scene.add(fill);
let grid=cadGrid(10,100);grid.rotation.x=Math.PI/2;grid.position.z=-.05;scene.add(grid);
const axisGroup=new THREE.Group();
for(const [end,color] of [[[5000,0,0],0xe94b55],[[0,5000,0],0x42ba54],[[0,0,5000],0x367cdd]]){const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...end).negate(),new THREE.Vector3(...end)]);axisGroup.add(new THREE.Line(g,new THREE.LineBasicMaterial({color,transparent:true,opacity:.65})));}scene.add(axisGroup);
const modelGroup=new THREE.Group();scene.add(modelGroup);
const displayLevels=adaptiveDisplay();
document.addEventListener('change',event=>{if(event.target.id==='interaction-detail-enabled')requestViewportRender();});
const bodyBatches=createBodyBatches(modelGroup,{request:requestViewportRender});
const motionQuality=installMotionQuality({renderer,controls,request:requestViewportRender,
 enabled:()=>$('interaction-detail-enabled')?.checked!==false&&stage==='model'&&!sketch});
const extrusionBoundaryFeedback=createExtrusionBoundaryFeedback(scene,host);
const observer=new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;if(w&&h){invalidateHoverRects();renderer.setSize(w,h);requestViewportRender();camera.left=-100*w/h;camera.right=100*w/h;camera.updateProjectionMatrix();}});observer.observe(host);
const measurementNavigation=host.parentElement.querySelector('.navigation');
const measurementPanel=$('measurement');
const measurementHeader=document.createElement('div');
measurementHeader.id='measurement-header';
const measurementHandle=document.createElement('div');
measurementHandle.id='measurement-drag-handle';
const measurementLabel=document.createElement('span');
measurementLabel.textContent='選択メニュー';
measurementHandle.append(measurementLabel);
const measurementFaceBody=document.createElement('div');
measurementFaceBody.id='measurement-face-body';
measurementFaceBody.hidden=true;
const measurementReset=document.createElement('button');
measurementReset.id='measurement-reset-position';
measurementReset.type='button';
measurementReset.textContent='自動配置に戻す';
const measurementToggle=document.createElement('button');
measurementToggle.id='measurement-toggle';
measurementToggle.type='button';
measurementToggle.textContent='▾ メニューを畳む';
measurementToggle.setAttribute('aria-expanded','true');
let measurementScroll=0,foldedForSelection=false;
measurementToggle.onclick=()=>{
 foldedForSelection=false;
 const collapsed=!measurementPanel.hasAttribute('data-collapsed');
 if(collapsed)measurementScroll=measurementPanel.scrollTop;
 measurementPanel.toggleAttribute('data-collapsed',collapsed);
 measurementToggle.setAttribute('aria-expanded',String(!collapsed));
 measurementToggle.textContent=collapsed?'▸ 選択メニューを開く':'▾ メニューを畳む';
 if(!collapsed)measurementPanel.scrollTop=measurementScroll;
 updateOpeningHighlight();
};
measurementHeader.append(measurementHandle,measurementReset,measurementToggle,measurementFaceBody);
measurementPanel.prepend(measurementHeader);
new ResizeObserver(([entry])=>{
 measurementPanel.style.setProperty('--measurement-header-height',Math.ceil(entry.contentRect.height+3)+'px');
}).observe(measurementHeader);
if(measurementNavigation){
 const navigationToggle=document.createElement('button');
 navigationToggle.id='viewport-navigation-toggle';
 navigationToggle.type='button';
 function setNavigationCollapsed(collapsed){
  measurementNavigation.toggleAttribute('data-collapsed',collapsed);
  const label=collapsed?'下部ツールバーを開く':'下部ツールバーを畳む';
  navigationToggle.setAttribute('aria-expanded',String(!collapsed));
  navigationToggle.setAttribute('aria-label',label);
  navigationToggle.title=label;
  navigationToggle.textContent=collapsed?'▴ 表示ツールを開く':'▾';
 }
 // On smaller sketch canvases the multi-row toolbar can completely cover
 // drawing settings. Respect manual toggles and restore the previous layout.
 // Start folded so the drawing stays visible, and keep the user's own choice.
 const navigationSetting='forma.view-tools.open.v1';
 let compactSketch=false,normalCollapsed=true,compactCollapsed=true;
 try{normalCollapsed=localStorage.getItem(navigationSetting)!=='on';}catch{}
 setNavigationCollapsed(normalCollapsed);
 navigationToggle.onclick=event=>{
  const next=!measurementNavigation.hasAttribute('data-collapsed');
  if(compactSketch)compactCollapsed=next;
  else{
   normalCollapsed=next;
   // Commands also fold the toolbar temporarily by calling click().
   if(event.isTrusted)try{localStorage.setItem(navigationSetting,next?'off':'on');}catch{}
  }
  setNavigationCollapsed(next);
 };
 measurementNavigation.prepend(navigationToggle);
 const sketchLayout=new ResizeObserver(()=>{
  const next=!!dualView||(!$('sketch-banner').hidden&&(host.clientWidth<650||host.clientHeight<440))||
   ($('tools-dialog').open&&(host.clientWidth<980||host.clientHeight<635));
  if(next===compactSketch)return;
  compactSketch=next;setNavigationCollapsed(next?compactCollapsed:normalCollapsed);
 });
 sketchLayout.observe(host);sketchLayout.observe($('sketch-banner'));sketchLayout.observe($('tools-dialog'));
 const measurementLayout=new ResizeObserver(()=>{
  const bottom=parseFloat(getComputedStyle(measurementNavigation).bottom)||0;
  measurementPanel.style.setProperty('--measurement-nav-clearance',measurementNavigation.offsetHeight+bottom+8+'px');
  $('snap-readout').style.setProperty('--snap-clearance',measurementNavigation.offsetHeight+bottom+8+'px');
 });
 measurementLayout.observe(measurementNavigation);
}
let viewCube=null,extrusionJoinInspection=null;
installViewportFrames({canvas:renderer.domElement,scene,render:renderViewport,release:releaseViewportCaches,
 rotating:e=>!!(shiftOrbit?.id===e.pointerId||cubeOrbit)});
prepareViewportShaders({renderer,camera,scene});
subscribeKernelActivity(({state})=>{
 if(state==='completed'||state==='error'||state==='cancelled')requestViewportRender();
});
const projectCompactor=createProjectCompactor(kernelClient);
function releaseViewportCaches(){
 projectCompactor.clear();
 exportRepairCache.clear();
 // The scene, current edits, exact preview in use and undo/redo stay live.
 renderer.renderLists.dispose();
 // Incremental redraw stores exact copies of the vertex buffers. If dropped,
 // canReuseBodyRender safely rebuilds on the next edit, not on a view change.
 for(const mesh of meshes.values())delete mesh.userData.renderSource;
 fastExtrusionPreview.clear();
 if(stage!=='extrusion'&&!pendingExtrude){
  extrusionResultCache.clear();
  unextrudedPreview.clear();
 }
 if(!$('tools-dialog').open&&!machiningBusy&&!editingRevolve){
  machiningResultCache.clear();
  revolveResultCache.clear();
 }
}
function renderViewport(motion='full',pointerOnly=false){
 // Ordinary hover and camera movement do not change the history, selection or
 // toolbar. Tools, drag edits and explicit requests still take the full path.
 const simple=motion!=='full'&&stage==='model'&&!sketch&&!holeActive&&!pendingExtrude&&!extrusionBusy&&!machiningBusy&&
  !host.dataset.solidMode&&!moveTool?.active&&!sketchMoveTool?.active&&!selectionAssist?.active&&
  !selectedSketchSegments.size&&!printSupportController?.active&&!threadMateController?.active&&
  !perpendicularSketchTool?.active&&!rectangularPatternTool?.picking&&!document.querySelector('dialog[open]');
 // The highlight itself requests a redraw on actual changes. Mouse motion
 // over an unchanged face only needs the DOM markers, not a GPU pass.
 if(simple&&pointerOnly&&motion==='hover'&&!hoverEdge&&!pointDistance.active&&!patternCenter&&
   !selectedEdges.length&&!dimensionMeasure?.active&&!imageReferences?.picking&&!assemblyController?.active&&
   !bodyDisplay?.exploded&&!motionQuality.moving){
  updateCenterMarkers();return;
 }
 // A camera move with a command open needs the projected handles for that
 // command, not a refresh of every settings panel. Opening, switching and
 // closing commands, or adding geometry, still request a full frame.
 const toolCamera=motion==='camera'&&stage==='model'&&!sketch&&!holeActive&&!pendingExtrude&&
  !moveTool?.active&&!sketchMoveTool?.active&&$('tools-dialog').open;
 const cameraCommand=toolCamera?$('cad-command').value:null;
 const refreshMenus=!simple&&!toolCamera;
 motionQuality.frame();
 imageReferences?.update();
 if(refreshMenus){
  sketchNumberTabs?.update({active:stage==='sketch'?enteredSketchNumber:null,enabled:canSwitchSketchNumber()});
  printQuality?.syncVisibility();
 }
 printDimensionsView?.sync();viewCube?.update();formTool?.update();
 if(refreshMenus){
  updateSelectionUI();selectionLibrary?.update();
 }else if(motion==='camera'&&$('solid-actions')?.hidden===false)solidActions.update();
 faceSelectionFeedback?.sync();
 if(refreshMenus){
  workspaceImprovements?.sync();historyReferenceRepair?.sync();layoutHistoryRepair?.sync();
  stlInspection?.sync();stlImport?.sync();syncPrintSupport();
 }
 assemblyController?.sync();
 if(refreshMenus){
  sketchMoveTool?.update();sketchVertexRotation?.update();
 }
 if(!simple||sketchConstraintsController?.showingFreedom||features.some(f=>f.sketchMirrorLink&&!f.groupHidden))sketchConstraintsController?.update();
 if(refreshMenus)textSketchController?.current?.update();
 threadDisplayTool?.sync();
 if(refreshMenus)historyOrganizer?.sync();
 if(moveTool?.active)controls.enabled=false;
 // OrbitControls re-derives spherical coordinates on update. On a pure hover
 // even floating point drift would dismiss the highlighted face and invalidate
 // the projections. Damping dispatches its own camera change events.
 if(controls.enabled&&(!simple||motion==='camera'))controls.update();
 const pose=JSON.stringify([...camera.position.toArray(),...camera.quaternion.toArray(),camera.zoom]);
 const target=JSON.stringify(controls.target.toArray());
 const moved=pose!==host.dataset.cameraState||target!==host.dataset.cameraTarget;
 if(!simple||moved){
  if(target!==host.dataset.cameraTarget)host.dataset.cameraTarget=target;
  updateSketchGrid();updateCameraDepth();
  if(pose!==host.dataset.cameraState)host.dataset.cameraState=pose;
  const clip=JSON.stringify([camera.near,camera.far]);
  if(clip!==host.dataset.cameraClip)host.dataset.cameraClip=clip;
  sectionControl?.update();
 }
 crosshair.update();
 if(refreshMenus){
  splineEditor?.update();updateExtrusionOverlay();updateCircleInput();
  updateSketchDimensions();updateSketchBannerPlacement();updateChannelVisual();
 }
 if(!simple){
  if(refreshMenus||cameraCommand==='sketchOffset')sketchOffsetDrag?.update();
  if(refreshMenus||cameraCommand==='rectangular')rectangularPatternTool?.update();
  if(refreshMenus||cameraCommand==='circular')circularPatternTool?.update();
  if(refreshMenus||cameraCommand==='mirror')mirrorAxisDrag?.update();
  if(refreshMenus||cameraCommand==='split'||cameraCommand==='enclose')updateSplitPreview();
  if(refreshMenus||cameraCommand==='offset')offsetPlanePreview?.update();
  if(refreshMenus||cameraCommand==='coilJoint'){updateCoilFilletOverlay();updateCoilSplitOverlay();updateCoilStopFaceOverlay();}
  sketchConnectionsView?.update();
 }
 selectionAssist?.sync();updateCenterMarkers();
 if(!simple||patternCenter||pointDistance.active)updateSelectedPoint();
 else dimensionMeasure?.update();
 measurementPlacement.update();
 updateSketchNoticePosition();faceExtrudeShortcut?.update();offsetExtrusionDialog?.current?.update();
 if(!simple||aligningSketchId)updateHingeAlignMarkers();
 updateEdgeOverlay();
 if(refreshMenus)updateEnclosureTools();
 if(refreshMenus||cameraCommand==='enclose')enclosureHingeView?.sync();
 if($('tools-dialog').open){updateBodyNames(toolCamera);if(loftMarkers.length)updateLoftMarkers();}
 else if(!bodyNames.hidden)bodyNames.hidden=true;
 const automatic=stage==='model'&&!sketch&&!host.dataset.solidMode&&!$('tools-dialog').open&&
  $('section-panel')?.hidden!==false&&$('interaction-detail-enabled')?.checked!==false;
 const draw=()=>renderer.render(scene,camera);
 const drawScene=()=>bodyBatches.render(()=>automatic
  ?displayLevels.render(camera,renderer.domElement.height,new Set(selectionBodyIds()),draw):draw());
 const renderSolids=()=>selectionAssist?selectionAssist.withDepth(drawScene):drawScene();
 if(dualView)dualView.sync(meshes,[preview,machiningPreview]);
 if(bodyDisplay)bodyDisplay.withDisplay(renderSolids);else renderSolids();
 const reduced=String(automatic?displayLevels.reduced:0),saved=String(automatic?displayLevels.saved:0);
 if(host.dataset.reducedBodies!==reduced)host.dataset.reducedBodies=reduced;
 if(host.dataset.savedTriangles!==saved)host.dataset.savedTriangles=saved;
 const grouped=String(bodyBatches.count);if(host.dataset.groupedBodies!==grouped)host.dataset.groupedBodies=grouped;
 const preserved=String(bodyBatches.preserved);if(host.dataset.preservedGroups!==preserved)host.dataset.preservedGroups=preserved;
}
let sketchNoticeTimer,enteredSketchNumber=null;
const sketchNotice=$('sketch-notice'),noticeViewport=host.parentElement;
noticeViewport.append(sketchNotice);
function updateSketchNoticePosition(){
 if(sketchNotice.hidden)return;
 const viewport=noticeViewport.getBoundingClientRect(),view=host.getBoundingClientRect(),center=(view.left+view.right)/2;
 const left=Math.round((center-viewport.left)*2)/2+'px';
 if(sketchNotice.style.left!==left)sketchNotice.style.left=left;
 const maxWidth=Math.max(0,view.width-16)+'px';
 if(sketchNotice.style.maxWidth!==maxWidth)sketchNotice.style.maxWidth=maxWidth;
 const notice=sketchNotice.getBoundingClientRect();
 const gap=8,controls=noticeViewport.querySelectorAll('.viewport-title,#sketch-number-tabs,#snap-controls,.view-cube,.view-cube-hint,#reference-plane-control,#sketch-banner,#measurement');
 const obstacles=[...controls].filter(element=>element.getClientRects().length).map(element=>element.getBoundingClientRect())
  .filter(rect=>rect.right+gap>notice.left&&rect.left-gap<notice.right)
  .sort((a,b)=>a.top-b.top);
 let top=view.top+gap;
 for(const rect of obstacles){
  if(rect.top>=top+notice.height+gap)break;
  if(rect.bottom+gap>top)top=rect.bottom+gap;
 }
 const value=Math.ceil(top-viewport.top)+'px';
 if(sketchNotice.style.getPropertyValue('--sketch-notice-top')!==value)sketchNotice.style.setProperty('--sketch-notice-top',value);
}
function sketchSession(){if(enteredSketchNumber!==null)return features.find(f=>f.kind==='sketch'&&f.groupNumber===enteredSketchNumber)||{groupNumber:enteredSketchNumber};const id=editingSketchGroup||activeSketchGroup;return features.find(f=>f.kind==='sketch'&&f.groupId===id)||features.find(f=>f.kind==='sketch'&&f.id===selected)||null;}
function notifySketch(message){clearTimeout(toastTimer);$('toast').style.display='none';clearTimeout(sketchNoticeTimer);sketchNotice.textContent=message;sketchNotice.hidden=false;updateSketchNoticePosition();sketchNoticeTimer=setTimeout(()=>{sketchNotice.hidden=true;},5000);}
function sketchEntryNumber(f){const ref=features.find(item=>item.kind==='sketch'&&item.groupId===activeSketchGroup),same=ref&&!ref.groupHidden&&basisFor(ref).n.distanceTo(basisFor(f).n)<1e-5&&Math.abs(planeCoordinates(ref).offset-planeCoordinates(f).offset)<1e-5;return same?ref.groupNumber:Math.max(0,...features.map(item=>item.groupNumber||0))+1;}
function notifySketchEntered(number){
 const switching=enteredSketchNumber!==number||features.some(f=>f.kind==='sketch'&&f.groupNumber===number&&f.groupHidden);enteredSketchNumber=number;
 if(switching){
  sketchSectionState.clear();
  let changed=false;const next=features.map(f=>{if(f.kind!=='sketch')return f;const hidden=f.groupNumber!==number;if(!!f.groupHidden===hidden)return f;changed=true;return {...f,groupHidden:hidden};});
  // Visibility changes need no geometry rebuild or extra modeling undo step.
  if(changed){features=next;modified=true;clearSketchSelection();}
 }
 renderTree();
 notifySketch('スケッチ'+number+'の編集に入りました。');
}
function notifySketchFinished(session){notifySketch((session?'スケッチ'+session.groupNumber:'スケッチ')+'を終了しました。');}
const reportedVerificationFailures=new WeakSet();
function appErrorMessage(error){reportConstraintProblem(error);if(error?.localVerification&&!reportedVerificationFailures.has(error)){reportedVerificationFailures.add(error);const spec=error.verificationSpec;cancelMachiningPreview();extrusionResultCache.clear();if(stage==='extrusion')dropPreview();workspaceImprovements.failure.show(error,spec,features);failureRecovery?.capture({features,requestFeatures:features,spec,editing:{stage,selected}},error);}return cadErrorAdvice(error,{type:$('tools-dialog').open?$('cad-command').value:stage==='extrusion'?'extrusion':''}).message;}
function notify(s){$('toast').textContent=s;$('toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').style.display='none',3200);}
function disposeObject(o){o.traverse(n=>{if(!n.userData.sharedGeometry)n.geometry?.dispose();if(n.material){for(const m of Array.isArray(n.material)?n.material:[n.material]){m.map?.dispose();m.dispose();}}});o.removeFromParent();}
function dropPreview({keepExactEngine=false}={}){unextrudedDimensionRows=null;unextrudedOptionsUI.dimensions(null);solidBoundaryFill?.clear();if(keepExactEngine)extrusionExactClient.cancelQueuedExtrusions();else if([...extrusionExactClient.pending.values()].some(p=>p.payload.spec?.type==='exactExtrusionPreview'))extrusionExactClient.reset();delete host.dataset.extrusionFastPreview;delete host.dataset.extrusionExactDepths;extrusionExactView.clear();barrierPreviewUI.invalidate();clearExtrusionEndHighlight();setExtrusionAssessment('idle','');$('extrusion-tip-size').textContent='先端寸法：計算中…';kernelClient.cancelQueuedExtrusions();clearTimeout(extrusionRemovalTimer);extrusionRemovalRevision++;delete host.dataset.extrusionRemovedCount;delete host.dataset.extrusionPreviewCount;delete host.dataset.contactPreviewRoles;delete host.dataset.barrierGapPreviewCount;delete host.dataset.barrierRangePreviewCount;for(const prefix of ['', 'viewport-']){$(prefix+'contact-legend').hidden=true;$(prefix+'barrier-gap-legend').hidden=true;}host.dataset.previewKind='none';delete host.dataset.sketchPreviewLines;if(preview){disposeObject(preview);preview=null;}}
function scheduleExtrusionRemoval(batch,timingRun=null){
 const revision=extrusionRemovalRevision,group=preview,model=features,editingId=selected,ready=extrusionResultCache.getExact(model,batch,editingId),complex=batch.reduce((sum,f)=>sum+(f.region?.outer.length||f.points?.length||0)+(f.region?.holes.reduce((n,h)=>n+h.length,0)||0),0)>256;
 setExtrusionAssessment('pending','簡易表示中・正確なCAD形状を確認中…');
 const compute=async()=>{if(revision!==extrusionRemovalRevision||preview!==group)return;if(extrusionDrag?.dragged||(precisionPreviewMode()==='adaptive'&&autoCutPending)){extrusionRemovalTimer=setTimeout(compute,80);return;}try{
  // A history edit of a bore can reuse the CAD worker used to apply and
  // save it. Avoid loading a second OpenCascade heap for the same hole.
  const holeEdit=editingId&&batch.length>0&&batch.every(f=>f.hole&&f.operation==='cut');
  const client=holeEdit?kernelClient:extrusionExactClient;
  const prepared=extrusionResultCache.get(model,batch,editingId);
  const method=holeEdit||complex||batch.some(f=>f.unextrudedOnly)?'runLatestExactExtrusion':'run';
  const result=ready||await client[method](model,{type:'exactExtrusionPreview',features:batch,editingId,...(prepared&&!prepared.contactOnly?{prepared}: {})},barrierPreviewUI.timingOptions(timingRun));
  if(revision!==extrusionRemovalRevision||preview!==group||features!==model||selected!==editingId)return;
  if(!ready)extrusionResultCache.storeExact(model,batch,result,editingId);
  try{unextrudedPreview.storeExact(model,batch,result,editingId);}catch{}
  showUnextrudedDimensions(batch,{results:batch.every(feature=>feature.operation==='new')?result.features.map(feature=>({outputs:feature.cadResult?.outputs})):undefined});
  extrusionExactView.show(result,group);host.dataset.extrusionExactDepths=JSON.stringify(batch.map(f=>f.depth));delete host.dataset.extrusionFastPreview;host.dataset.extrusionPreviewCount=String(batch.length);
  $('extrusion-tip-size').textContent='水色：加工後の形状（CAD計算済み）'+(!result.outputs.length?' ／ 対象ボディを全て切り取り':'');
  if(batch.length===1&&batch[0].operation==='new'&&batch[0].mode==='thin'){
   const outputs=result.features[0].cadResult?.outputs;
   if(outputs?.length===1)updateExtrusionTip(batch,[outputs[0].vertices],outputs);
  }
  const ids=batch[0].operation==='new'?[]:[...new Set([...result.outputs.map(o=>o.id),...result.remove])];
  setExtrusionAssessment('valid','CAD計算済み・確定と同じ形状を表示中',ids);$('status').textContent='加工後の形状を確認して確定してください（CAD計算済み）';if(extrusionTargetHighlight)extrusionTargetHighlight.visible=false;barrierPreviewUI.finish(timingRun);$('error').textContent='';$('viewport-depth-error').textContent='';
 }catch(error){if(revision!==extrusionRemovalRevision||preview!==group||features!==model||selected!==editingId)return;barrierPreviewUI.finish(timingRun,true);const draft=['preview-manual','timeout','preview-timeout-cached'].includes(error.code);setExtrusionAssessment(draft?'draft':'invalid',error.message);$('error').textContent=draft?'':appErrorMessage(error);$('viewport-depth-error').textContent=draft?'':appErrorMessage(error);}};extrusionRemovalTimer=setTimeout(compute,ready?0:complex?280:120);
}
function scheduleContactPreview(batch){
 const model=features,editingId=selected,showGap=barrierPreviewUI.showGap;
 const ready=batch[0].barrier?extrusionResultCache.getPreview(model,batch,editingId,showGap):null;
 const timingRun=batch[0].barrier?barrierPreviewUI.begin(!!ready):null;
 setExtrusionAssessment('pending','加工できるか確認中…');
 const autoDepth=batch[0].untilSolid&&contactAutoDepth,revision=extrusionRemovalRevision,group=preview,input=selected?features.slice(0,features.findIndex(f=>f.id===selected)):features;
 extrusionRemovalTimer=setTimeout(async()=>{
  try{
   let prepared;const results=[];
   if(batch[0].barrier){
    prepared=ready||await kernelClient.run(input,{type:'barrierPreparedPreview',features:batch,showBarrierGap:showGap},{...barrierPreviewUI.timingOptions(timingRun),document:model});results.push(...prepared.previews);
   }else for(const f of batch){if(revision!==extrusionRemovalRevision||preview!==group)return;results.push(await kernelClient.run(input,{type:'extrusionToolPreview',feature:autoDepth?{...f,depth:Math.sign(f.depth)*10000}:f},{...barrierPreviewUI.timingOptions(timingRun),document:model}));}
   if(revision!==extrusionRemovalRevision||preview!==group)return;
   if(features!==model||selected!==editingId)return;
   if(prepared&&!ready)extrusionResultCache.store(model,batch,prepared.features,editingId,{showGap,previews:prepared.previews});
   try{unextrudedPreview.store(model,batch,results,editingId);}catch{}
   showUnextrudedDimensions(batch,{results,checking:true});
   if(batch[0].barrier)barrierSelectionUI.showResults(results);
   for(const child of [...group.children])if(child.userData.fastExtrusion)disposeObject(child);delete host.dataset.extrusionFastPreview;
   for(const output of results.flatMap(result=>result.outputs)){
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(output.vertices,3));g.setIndex(output.triangles);g.computeVertexNormals();
    const fragment=output.fragmentKey!==undefined,discarded=fragment&&output.fragmentSelected===false,fragmentColor=barrierPartColors[(output.fragmentIndex||0)%barrierPartColors.length];
    const cut=batch[0].operation==='cut',uncontacted=output.role==='uncontacted',m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:discarded?'#8e969b':fragment?fragmentColor:uncontacted?0xeda22d:output.role==='contacted'?0x47bdd3:cut?0xe78065:0x47bdd3,transparent:true,opacity:discarded?.1:fragment?.62:uncontacted?.48:cut&&output.role!=='contacted'?cutPreviewOpacity:.38,depthWrite:false,roughness:.45,side:THREE.DoubleSide}));m.renderOrder=2;
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g,25),new THREE.LineBasicMaterial({color:discarded?'#8e969b':fragment?fragmentColor:uncontacted?0xa7670c:output.role==='contacted'?0x1f849b:cut?0xb15240:0x1f849b,transparent:true,opacity:.75})));
    group.add(m);
   }
   host.dataset.barrierFragmentCount=String(results.reduce((sum,result)=>sum+(result.barrierFragments?.length||0),0));
   const gaps=results.flatMap(result=>result.barrierClearance||[]),gapWarning=results.map(result=>result.barrierClearanceWarning).filter(Boolean).join(' / ');
   for(const output of gaps){
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(output.vertices,3));geometry.setIndex(output.triangles);
    const material=new THREE.MeshBasicMaterial({color:0xffa629,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    const mesh=new THREE.Mesh(geometry,material);mesh.userData.barrierClearance=true;mesh.renderOrder=3;
    const edges=new THREE.LineSegments(new THREE.EdgesGeometry(geometry,25),new THREE.LineBasicMaterial({color:0xd97706,transparent:true,opacity:.9}));edges.renderOrder=4;mesh.add(edges);group.add(mesh);
   }
   if(gaps.length)host.dataset.barrierGapPreviewCount=String(gaps.length);
   for(const prefix of ['', 'viewport-']){const legend=$(prefix+'barrier-gap-legend');legend.hidden=!gaps.length&&!gapWarning;legend.textContent=(gapWarning||'🟧 すき間 '+Number((batch[0].barrierGap??.2).toFixed(2))+' mm ／ 水色：押し出す形状')+(results.some(result=>result.barrierThreadRelief)?' ／ ねじの両端に入口の逃げを追加':'');const reports=results.flatMap(result=>result.barrierThreadProfiles||[]);if(reports.length)legend.textContent+=' ／ ねじ山残り高さ '+Math.min(...reports.map(report=>report.height)).toFixed(2)+' mm ／ すき間上限目安 '+Math.min(...reports.map(report=>report.maxGap)).toFixed(2)+' mm（計算上）';}
   const roles=[...new Set(results.flatMap(result=>result.outputs.map(output=>output.role)).filter(Boolean))];
   host.dataset.contactPreviewRoles=roles.join(',');
   for(const prefix of ['', 'viewport-']){
    $(prefix+'contact-legend').hidden=!roles.length;
    $(prefix+'contact-legend').querySelector('[data-contact-role=uncontacted]').hidden=!roles.includes('uncontacted');
   }
   const distances=results.map(result=>result.contactDepth).filter(Number.isFinite);
   if(distances.length){
    contactDistanceLimit=Math.sign(batch[0].depth)*Math.max(.1,Math.max(...distances));
    if(contactAutoDepth||Math.abs(depthValue())>Math.abs(contactDistanceLimit)){
     displayDepth(contactDistanceLimit);$('viewport-depth').value=depthDisplay(contactDistanceLimit);
    }
   }
   contactAutoDepth=false;
   if(batch[0].barrier){clearBarrierRangePreview(group);delete host.dataset.barrierRangePreviewCount;}
   updateExtrusionTip(batch,results.map(r=>r.outputs.filter(o=>o.fragmentSelected!==false).flatMap(o=>o.vertices)),results.map(r=>mergeDimensionMeshes(r.outputs.filter(o=>o.fragmentSelected!==false))));host.dataset.extrusionPreviewCount=String(results.length);$('error').textContent='';$('viewport-depth-error').textContent='';
   $('status').textContent=batch[0].barrier?'バリア押し出し：障害物とのすき間 '+Number((batch[0].barrierGap??.2).toFixed(2))+' mm のプレビューを確認してください':!batch[0].untilSolid?(batch[0].overlapOnly||batch[0].region?.overlapSource?'輪郭で区切られた範囲のプレビューを確認してください':'テーパーのプレビューを確認して確定してください'):Math.abs(depthValue())<Math.abs(contactDistanceLimit)-.01?'途中の距離で止めています。バーや数値で調整できます':(batch[0].contactOnly?'接触する部分だけを表面まで押し出します。バーを戻して途中停止できます':'接触部は表面まで、非接触部も最後の接触位置まで押し出します。バーを戻して途中停止できます');
    scheduleExtrusionRemoval(batch.map(f=>({...f,depth:depthValue()})),timingRun);
   }catch(error){if(revision===extrusionRemovalRevision&&preview===group){barrierPreviewUI.finish(timingRun,true);setExtrusionAssessment('invalid',error.message);$('error').textContent=appErrorMessage(error);$('viewport-depth-error').textContent=appErrorMessage(error);$('extrusion-tip-size').textContent='先端寸法：形状を確認してください';}}
 },ready?0:250);
}
function updateExtrusionTip(batch,vertices,meshes=[]){
 const combined=vertices.length===1&&batch.length>1,items=combined?[batch[0]]:batch;const lines=items.map((f,i)=>{const size=extrusionEndDimensions(f,vertices[i],{round:!combined});if(!size)return '先端寸法：取得できません';const label=f.untilSolid?'最遠端':combined?'先端（結合全体）':batch.length>1?'領域'+(i+1)+'の先端':'先端';if(f.mode==='thin'&&meshes[i]){const dimensions=thinEndDimensions(f,meshes[i],{round:!combined});if(dimensions)return label+'の寸法\n'+thinDimensionsText(dimensions,fmt);}return label+'：'+(size.diameter!==undefined?'外径 '+fmt(size.diameter)+' mm':'幅 '+fmt(size.width)+' × 奥行き '+fmt(size.height)+' mm');});
 $('extrusion-tip-size').textContent=lines.slice(0,3).join('\n')+(lines.length>3?'\nほか '+(lines.length-3)+' 領域':'');
}
import {installHoleSeats} from './countersink-controls.js';
import {installHoleHistory} from './hole-menu.js';
import {installHoleWorkshop} from './hole-workshop.js';
import {drillName as holeName} from './hole-plan.js';
import {commitHolePlans} from './hole-transaction.js';
import {previewHoles} from './hole-preview.js';
const holeEditOptions=document.createElement('div');
holeEditOptions.id='hole-edit-options';holeEditOptions.hidden=true;
holeEditOptions.innerHTML='<label><input id="hole-edit-counterbore" type="checkbox">座ぐりを付ける</label><label>座ぐり径 (mm)<input id="hole-edit-diameter" type="number" min="0.1" max="10000" step="any" value="18"></label><label>座ぐり深さ (mm)<input id="hole-edit-depth" type="number" min="0.1" max="10000" step="any" value="5"></label>';
$('through-all').parentElement.after(holeEditOptions);
function editHoleChanged(){
 showEditCounterbore();
 draftTouched=true;updatePreview();
}
function showEditCounterbore(){
 for(const id of ['hole-edit-diameter','hole-edit-depth']){
  $(id).closest('label').hidden=$(id).disabled=!$('hole-edit-counterbore').checked;
 }
}
function resetHoleDiameters(scope){
 dimensionBindings.delete(scope+'.diameter');
 dimensionBindings.delete(scope+'.countersinkDiameter');
 dimensionBindings.delete(scope+'.counterboreDiameter');
 dimensionBindings.delete(scope+'.counterboreDepth');
}
const editHoleShape=installHoleHistory(holeEditOptions,$,editHoleChanged);
const editSink=installHoleSeats({
 prefix:'hole-edit',diameter:$('diameter'),before:$('hole-edit-counterbore').closest('label'),
 counterbore:$('hole-edit-counterbore'),clearLinks:()=>resetHoleDiameters('shape'),onChange:editHoleChanged
});
for(const id of ['hole-edit-counterbore','hole-edit-diameter','hole-edit-depth'])$(id).addEventListener('input',editHoleChanged);
import {createThinFloorControls} from './thin-floor-controls.js';
const thinFloorControls=createThinFloorControls(()=>{draftTouched=true;syncFields();});
thinFloorControls.mount($('thin-hint'));
function syncThinFloor(){
 const active=stage==='extrusion'&&!pendingExtrude&&mode==='thin';
 const enabled=thinFloorControls.sync({mode,wall:$('wall').valueAsNumber,profile:$('profile').value,region:regionPayload,operation:$('operation').value,
  symmetric:$('extrusion-direction').value==='symmetric',depth:depthValue()},active,extrusionBusy);
 if(enabled)$('thin-hint').textContent='底の厚さは壁の高さに含まれます。';
}
const thinSourceFillLabel=document.createElement('label');thinSourceFillLabel.title='片側・外側の新規/結合で、元ソリッドの厚みが20 mm以下なら根元を裏面まで補完します';thinSourceFillLabel.innerHTML='<input id="thin-source-fill" type="checkbox" checked> 根元を補完（元厚20 mm以下）';$('thin-hint').before(thinSourceFillLabel);$('thin-source-fill').addEventListener('change',()=>{draftTouched=true;syncFields();});
function current(){const f={...defaults,id:selected||crypto.randomUUID(),name:$('name').value.trim()||(stage==='sketch'?'スケッチ':'押し出し'),kind:stage,mode};for(const k of settings) f[k]=k==='depth'?depthValue():numeric.includes(k)?Number($(k).value):$(k).value;for(const k of numeric)if($(k).value.trim()==='')f[k]=NaN;if(stage==='extrusion'){try{f.taperAngle=taperStoredAngle(f.taperAngle,f.taperReference);}catch{f.taperAngle=NaN;}}if(activeFrame)f.frame=clone(activeFrame);const source=features.find(x=>x.id===selected);if(source?.textOutline)f.textOutline=clone(source.textOutline);if(source?.historyGroup)f.historyGroup=source.historyGroup;if(source?.hole){f.hole=true;Object.assign(f,editSink.value());if($('hole-edit-counterbore').checked)Object.assign(f,{counterbore:true,counterboreDiameter:Number($('hole-edit-diameter').value),counterboreDepth:Number($('hole-edit-depth').value)});}if(source?.kind==='sketch'){if(f.kind==='sketch'&&source.sketchConstraints)f.sketchConstraints=clone(source.sketchConstraints);if(f.kind==='sketch'&&source.sketchConstraintsEnabled!==undefined)f.sketchConstraintsEnabled=source.sketchConstraintsEnabled;f.groupId=source.groupId;f.groupNumber=source.groupNumber;f.groupHidden=source.groupHidden;}if(['spline','polyline'].includes(f.profile)){f.points=clone(splinePoints);f.closed=f.profile==='spline'?splineClosed:features.find(x=>x.id===selected)?.closed||false;if(f.profile==='spline'&&Object.keys(splineTangents).length)f.tangents=clone(splineTangents);if(f.profile==='spline'&&Object.keys(splineTangentLengths).length)f.tangentLengths=clone(splineTangentLengths);}if(stage==='extrusion'&&mode==='thin')f.thinSourceFill=$('thin-source-fill').checked;else delete f.thinSourceFill;if(f.profile==='region')f.region=clone((stage==='extrusion'&&!selected?gapFillControls.region:null)??regionPayload);if(stage==='extrusion'&&mode==='solid'&&profileOffsetActive)f.profileOffset=profileOffsetDistance;if(stage==='extrusion'&&extrusionSourceSketchIds.length)f.sourceSketchIds=[...extrusionSourceSketchIds];if(channelMode&&stage==='sketch'&&f.profile==='rect')Object.assign(f,channelSketch(f,channelOpening.value,channelReverse));if(polygonMode&&stage==='sketch'){const count=Number($('polygon-sides').value),radius=f.diameter/2;if(!Number.isInteger(count)||count<3||count>64)throw Error('辺の数は3〜64で指定してください');const o=planeCoordinates(f),angle=f.angle*Math.PI/180;f.profile='polyline';f.closed=true;f.name=count+'角形';f.points=Array.from({length:count},(_,i)=>[o.u+radius*Math.cos(angle+i*Math.PI*2/count),o.v+radius*Math.sin(angle+i*Math.PI*2/count)]);}f.symmetric=stage==='extrusion'&&$('extrusion-direction').value==='symmetric';if(f.symmetric)f.depth=Math.abs(f.depth);f.holesOnly=f.operation==='newHoles';if(f.holesOnly)f.operation='new';f.throughAll=f.operation==='cut'&&$('through-all').checked;f.targetAllBodies=stage==='extrusion'&&f.operation!=='new'&&$('target').value===ALL_BODIES_TARGET;if($('target').value===ALL_BODIES_TARGET)f.target=(source?.kind==='extrusion'?source.target:null)||regionPayload?.cadFace?.bodyId||regionPayload?.bodyId||regionPayload?.gridSourceBodyId||availableTargets()[0]?.id||'';if(stage==='extrusion'&&f.operation!=='new'&&$('target').value===SELECTED_BODIES_TARGET){f.targetBodies=[...extrusionTargetBodies];f.target=f.targetBodies[0]||'';}else delete f.targetBodies;f.cutAllBodies=f.operation==='cut'&&f.targetAllBodies&&!$('until-solid').checked;f.gridExtentPlane=stage==='extrusion'&&$('grid-extent').checked?extrusionGridPlane:undefined;f.untilSolid=stage==='extrusion'&&$('until-solid').checked;f.contactOnly=f.untilSolid&&$('contact-only').checked;f.overlapOnly=stage==='extrusion'&&mode==='solid'&&!f.holesOnly&&$('overlap-only').checked;if(f.overlapOnly)f.overlapTargets=$('target').value===ALL_BODIES_TARGET?availableTargets().map(body=>body.id):$('target').value===SELECTED_BODIES_TARGET?[...extrusionTargetBodies]:[$('target').value];if(f.region?.overlapSource){f.overlapTargets=[...f.region.overlapTargets];f.overlapOnly=mode==='solid';}f.unextrudedOnly=stage==='extrusion'&&mode==='solid'&&!f.holesOnly&&['new','join'].includes(f.operation)&&!f.region?.overlapSource&&$('unextruded-only').checked;if(f.unextrudedOnly){f.overlapOnly=true;f.unextrudedTargetMode=unextrudedTargetMode;const ids=availableTargets().map(body=>body.id);f.overlapTargets=unextrudedTargetMode==='selected'?unextrudedTargetIds.filter(id=>ids.includes(id)):ids;}f.capHoles=stage==='extrusion'&&mode==='solid'&&f.profile==='region'&&$('cap-holes').checked;f.skipHoleWalls=stage==='extrusion'&&mode==='thin'&&f.profile==='region'&&$('skip-hole-walls').checked;if(f.holesOnly)f.capHoles=false;if(stage==='sketch'){if(sketchSectionSetting!==undefined)f.sketchSection=sketchSectionSetting;if(sketch&&f.profile==='line'?lineConstruction:source?.construction)f.construction=true;f.holesOnly=false;f.depth=defaults.depth;f.taperAngle=0;f.taperMode='all';f.wall=2;f.operation='new';f.mode=f.profile==='line'?'thin':'solid';}if(stage==='extrusion'){f.barrier=$('barrier').checked;if(f.barrier){f.barrierGap=Number($('barrier-gap').value.trim()||NaN);Object.assign(f,barrierSelectionUI.settings());}}if(stage==='extrusion'&&extrusionEndPlane){f.endPlane=clone(extrusionEndPlane);f.depth=depthToFacePlane(f,f.endPlane);}if(stage==='extrusion'&&f.operation==='join'&&f.targetAllBodies&&!f.barrier)f.joinSourceContacts=true;if(source?.joinSelectionExact&&f.operation==='join'&&f.targetBodies){f.joinSelectionExact=true;f.joinSourceContacts=source.joinSourceContacts===true;}
 if(source?.hole){
  editHoleShape.apply(f,source);
  if(f.name===holeName(source))f.name=holeName(f);
 }
 thinFloorControls.apply(f);
 const links=featureDimensionLinks(f);if(links)f.dimensionLinks=links;
 return f;}
function availableTargets(){if(!selected)return [...meshes.keys()].map(id=>({id,name:customBodyName(features,id)||bodyIndex(features).original.get(id)?.name||'ボディ'}));const list=selected?features.slice(0,features.findIndex(f=>f.id===selected)):features;const bodies=new Map();for(const f of list){const result=f.cadResult||(f.kind==='cadop'?f:null);if(result){for(const id of result.remove)bodies.delete(id);for(const o of result.outputs)if(!bodies.has(o.id))bodies.set(o.id,{id:o.id,name:f.name});}else if(f.operation==='new'&&f.kind!=='sketch'&&f.kind!=='plane'&&f.kind!=='referenceImage')bodies.set(f.id,f);}return [...bodies.values()].map(body=>({...body,name:customBodyName(features,body.id)||body.name}));}
let targetOptionsVersion=0,viewportTargetVersion=-1;
function updateTargets(preferred){
 const input=$('target'),old=preferred||input.value||ALL_BODIES_TARGET;
 // The editor is filled again before entering extrusion. While it is hidden,
 // don't materialize one option per body in both panels.
 if(stage!=='extrusion'){
  if(input.options.length!==1||input.value!==ALL_BODIES_TARGET){
   input.replaceChildren(new Option('全て',ALL_BODIES_TARGET));targetOptionsVersion++;
  }
  if($('viewport-target').options.length)$('viewport-target').replaceChildren();
  for(const id of ['target-bodies','viewport-target-bodies']){
   const box=$(id).querySelector('div');
   if(box?.dataset.signature){box.replaceChildren();delete box.dataset.signature;}
  }
  viewportTargetVersion=-1;
  syncExtrusionTargetChecks();return;
 }
 const targets=availableTargets(),ids=new Set(targets.map(t=>t.id));
 extrusionTargetBodies=extrusionTargetBodies.filter(id=>ids.has(id));
 if(input.options.length!==targets.length+2||input.options[0].disabled!==!ids.size||
    targets.some((t,i)=>input.options[i+2].value!==t.id||input.options[i+2].textContent!==t.name)){
  const all=new Option('全て',ALL_BODIES_TARGET),subset=new Option('複数を指定',SELECTED_BODIES_TARGET);
  all.disabled=subset.disabled=!ids.size;
  input.replaceChildren(all,subset,...targets.map(t=>new Option(t.name,t.id)));
  targetOptionsVersion++;
 }
 input.value=old===SELECTED_BODIES_TARGET||ids.has(old)?old:ALL_BODIES_TARGET;
 syncTargetSelectors();
}
function holesOnlySelectionProblem(){
 return holesOnlyProblem({holesOnly:true,mode,profile:$('profile').value,region:regionPayload},selectedRegions.length?selectedRegions:[regionPayload]);
}
function syncHolesOnlyOptions(){
 const problem=holesOnlySelectionProblem();
 for(const id of ['operation','viewport-operation']){
  const select=$(id),option=select.querySelector('[value="newHoles"]');
  if(option.disabled!==!!problem)option.disabled=!!problem;
  if(option.title!==problem)option.title=problem;
  if(select.title!==problem)select.title=problem;
 }
 return problem;
}
function syncFields({reuseExtrusionPreview=false}={}){
 // Reset the extrusion panel on exit, then leave it alone while clicking
 // around the model. Re-entering the tool always syncs from current inputs.
 const refreshExtrusion=stage!=='model'||pendingExtrude||!$('editor').classList.contains('model-stage');
 if(!needsAutoCut())cancelAutoCut();
 if(refreshExtrusion){
  $('hole-edit-options').hidden=!(stage==='extrusion'&&features.find(f=>f.id===selected)?.hole);
  taperOptionsUI.sync();
 }
 syncChannelControls();selectionPicker?.refresh();updateSketchEditingRows();if(stage!=='model')bodyDisplay?.stopExploded(true);
 let holesOnlyMessage='';
 if(stage==='extrusion'&&$('operation').value==='newHoles'){
  holesOnlyMessage=holesOnlySelectionProblem();
  if(holesOnlyMessage){$('operation').value='new';$('viewport-operation').value='new';}
 }
 if(refreshExtrusion){syncHolesOnlyOptions();syncCutOptions();syncTargetSelectors();}
 const allowGap=stage==='extrusion'&&!pendingExtrude&&!selected&&mode==='solid'&&$('profile').value==='region'&&
  ['new','join'].includes($('operation').value)&&!$('unextruded-only').checked&&!$('overlap-only').checked;
 gapFillControls.sync(selectedRegions,allowGap?regionPayload:null);
 const profile=$('profile').value;$('profile').querySelector('[value=rect]').textContent=channelMode?'コの字':'長方形';if(profile==='line'&&stage==='extrusion')mode='thin';$('width-label').firstChild.textContent=profile==='line'?'長さ':profile==='ellipse'?'長径':'幅';
 $('height-label').firstChild.textContent=profile==='ellipse'?'短径':'奥行き';
 $('width').min=$('height').min=profile==='ellipse'?'0':'0.1';
 $('draw').disabled=profile==='ellipse';
 document.querySelectorAll('[data-mode]').forEach(b=>{b.classList.toggle('active',b.dataset.mode===mode);b.disabled=stage==='extrusion'&&profile==='line'&&b.dataset.mode==='solid';});
 if(refreshExtrusion)$('thin-fields').hidden=mode!=='thin';
 $('width-label').hidden=profile==='point'||profile==='circle'||profile==='spline';$('height-label').hidden=!['rect','ellipse'].includes(profile);$('diameter-label').hidden=profile!=='circle';
 $('target-label').hidden=['new','newHoles'].includes($('operation').value)&&!$('overlap-only').checked;
 if(profile==='line'){$('side').options[0].textContent='左側';$('side').options[1].textContent='右側';$('thin-hint').textContent='直線の左側・右側・中心に壁を作ります。幅は線の長さです。';}
 else{$('side').options[0].textContent='内側';$('side').options[1].textContent='外側';$('thin-hint').textContent='輪郭に沿って壁を作ります。';}
 $('delete').hidden=!selected;
 const isSketch=stage==='sketch';if(!isSketch)cancelSketchEditView();sketchSectionSwitch?.sync({visible:isSketch,enabled:sketchSectionSetting===true});$('angle').disabled=profile==='spline';document.querySelector('.sketch-placement-fields').hidden=profile==='spline';document.querySelector('.sketch-instruction').textContent=profile==='ellipse'?'長径・短径と長軸の角度を変更できます。X、Y、Z は中心の座標です。':profile==='spline'?'フィット点をクリック・ドラッグで調整 → 始点で閉じる / Enterで確定':'線分はクリックごとにつながります。Escで作図終了 → スケッチを終了 → 領域を選択';
 $('editor').classList.toggle('sketch-stage',isSketch);$('editor').classList.toggle('model-stage',stage==='model');$('editor').classList.toggle('region-extrusion',!isSketch&&$('profile').value==='region');document.body.classList.toggle('sketch-selected',isSketch);$('workspace-mode').textContent=isSketch?'スケッチ':'ソリッド';$('finish-sketch-tool').hidden=!isSketch;
 $('editor-title').textContent=isSketch?'スケッチ':stage==='model'?(chosenRegion?'プロファイル選択':'デザイン'):$('operation').value==='cut'?'穴あけ（切り取り）':selected?'押し出しを編集':'押し出し';
 $('apply').textContent=isSketch?(selected?'変更を適用':'スケッチを終了'):selected?'変更を適用':'OK';$('apply').disabled=stage==='model'||(stage==='extrusion'&&pendingExtrude);
 $('solid-tool').classList.toggle('active',stage==='extrusion'&&mode==='solid'&&$('operation').value!=='cut');$('cut-tool').classList.toggle('active',stage==='extrusion'&&$('operation').value==='cut');$('thin-tool').classList.toggle('active',stage==='extrusion'&&mode==='thin');
 $('view-subtitle').textContent=isSketch?'スケッチ / 線で作図':'デザイン / ソリッド';
 if(refreshExtrusion){
  const disableExtrusion=isSketch||stage==='model';
  for(const el of document.querySelectorAll('.extrusion-only input,.extrusion-only select')){
   if(el.disabled!==disableExtrusion&&!el.closest('.unextruded-options,[id$="barrier-selection-options"]'))el.disabled=disableExtrusion;
  }
  syncBarrierSelection();
 }
 const connected=gapFillControls.region||(stage==='extrusion'&&selected&&regionPayload?.gapFill?regionPayload:null);
 $('region-selection').textContent=connected?'隙間を含む1領域 · '+fmt(connected.area)+' mm²':chosenRegion?(selectedRegions.length||1)+' 領域を選択 · '+fmt(selectedRegions.length?selectedRegions.reduce((sum,r)=>sum+r.area,0):chosenRegion.area)+' mm²':regionPayload?'保存済みの領域':'閉じた領域をクリックして選択';
 if(refreshExtrusion){
  if(regionPayload?.overlapSource||$('unextruded-only').checked)$('overlap-only').disabled=true;
  $('unextruded-only').disabled=stage!=='extrusion'||extrusionBusy||!!regionPayload?.overlapSource||mode!=='solid'||profile!=='region'||!['new','join'].includes($('operation').value)||!availableTargets().length;syncUnextrudedOptions();syncProfileOffsetControls();
  syncThinFloor();
  const fixedDepth=$('grid-extent').checked||($('operation').value==='cut'&&$('through-all').checked);$('depth').disabled=stage!=='extrusion'||fixedDepth;$('viewport-depth').disabled=fixedDepth;
 }
 const keepPreview=holesOnlyMessage&&reuseExtrusionPreview&&preview?.userData.extrusionOperation==='new'&&!preview.userData.holesOnly;if(!keepPreview)updatePreview();extrusionLoadView.refresh();refreshGrid();
 if(holesOnlyMessage){$('error').textContent=holesOnlyMessage;$('viewport-depth-error').textContent=holesOnlyMessage;notify(holesOnlyMessage);}
 splineEditor?.update();
}
function showSketchConstraintDiagnostic(error){
 let button=$('sketch-constraint-diagnose');if(!button&&error?.constraintDiagnostics){button=document.createElement('button');button.id='sketch-constraint-diagnose';button.type='button';button.textContent='拘束の原因・解除案を確認';$('error').after(button);}
 if(!button)return;button.hidden=!error?.constraintDiagnostics;button.onclick=null;if(button.hidden)return;
 const before=features,id=selected,draft=JSON.stringify(current());button.onclick=()=>reportConstraintProblem(error,{before,isCurrent:()=>features===before&&stage==='sketch'&&selected===id&&JSON.stringify(current())===draft});
}
function updatePreview(forceBarrier=false){showSketchConstraintDiagnostic(null);dropPreview({keepExactEngine:stage==='extrusion'&&!pendingExtrude});$('error').textContent='';$('viewport-depth-error').textContent='';try{if(stage==='model'||pendingExtrude)return;
 if(stage==='extrusion'&&!selected&&depthValue()===0){
  const hint='距離を入力するか、矢印をドラッグしてください';
  $('status').textContent=hint;$('extrusion-tip-size').textContent=hint;return;
 }
 if(stage==='extrusion')taperOptionsUI.nativeAngle();const f=current();if(stage==='extrusion')validateFeature(f);if(stage==='sketch'){if(!draftTouched)return;if(channelMode)validateFeature(f);if(sketch&&f.profile==='spline'){updateSplinePreview(lastDrawPoint);return;}
 const proposal=selected?solveSketchConstraints(features.map(item=>item.id===selected?f:item),{before:features}):[f],changed=selected?proposal.filter(item=>item.kind==='sketch'&&(item.id===selected||JSON.stringify(item)!==JSON.stringify(features.find(old=>old.id===item.id)))):drawingLineCopies(f);host.dataset.sketchPreviewLines=String(changed.length);preview=changed.length===1?sketchLine(makeSketchGeometry(changed[0]),{color:changed[0].construction?0x8a65b5:0x087ca5,construction:!!changed[0].construction,depthTest:false,order:5}):new THREE.Group();if(changed.length!==1)for(const item of changed)preview.add(sketchLine(makeSketchGeometry(item),{color:item.construction?0x8a65b5:0x087ca5,construction:!!item.construction,depthTest:false,order:5}));preview.renderOrder=5;scene.add(preview);host.dataset.previewKind='sketch-line';host.dataset.previewConstruction=String(!!f.construction);solidBoundaryFill?.preview(preview,f);
 $('status').textContent='線でスケッチ → スケッチを確定 → 押し出し';return;
 }host.dataset.previewKind='extrusion';const batch=!selected&&selectedRegions.length>1?regionExtrusions(f,selectedRegions,$('viewport-combine').value==='join'):[f];preview=new THREE.Group();preview.userData.extrusionOperation=f.operation;preview.userData.holesOnly=f.holesOnly;
 if(reusableUnextrudedPreview(batch)){
  let draft;try{draft=unextrudedPreview.create(features,batch,selected);}catch{}
  if(draft){preview.add(draft);showUnextrudedDimensions(batch,{checking:true});host.dataset.extrusionFastPreview=JSON.stringify({count:batch.length,operation:f.operation,depths:batch.map(item=>item.depth),unextrudedOnly:true,source:'native-tool'});$('extrusion-tip-size').textContent='水色：未押し出し部分の範囲（簡易表示・CAD確認中）';}
  if(draft||batch.every(item=>item.operation==='new')){scene.add(preview);scheduleExtrusionRemoval(batch);$('status').textContent='未押し出し部分のプレビューを更新しました。加工後のCAD形状を確認中…';return;}
 }
 if(!f.barrier&&!f.untilSolid&&!f.overlapOnly&&!f.region?.overlapSource){try{const draft=fastExtrusionPreview.create(batch.map(item=>{if(!item.throughAll)return item;const targets=extrusionTargetEntries(item,meshes).map(([,mesh])=>mesh),bounds=new THREE.Box3();for(const target of targets)bounds.union(new THREE.Box3().setFromObject(target));return bounds.isEmpty()?item:{...item,depth:throughDepth(item,[bounds.min.toArray(),bounds.max.toArray()])};}));preview.add(draft);host.dataset.extrusionFastPreview=JSON.stringify({count:batch.length,operation:f.operation,depths:batch.map(f=>f.depth)});$('extrusion-tip-size').textContent=(f.operation==='cut'?'赤：切り取り範囲':'水色：押し出す範囲')+'（簡易表示・CAD確認中）';}catch{}}
if(!f.barrier&&!f.untilSolid&&!f.overlapOnly&&!f.region?.overlapSource){scene.add(preview);scheduleExtrusionRemoval(batch);$('status').textContent='加工後のCAD形状を計算中…';return;}if(f.barrier){preview.add(barrierRangePreview(batch));host.dataset.barrierRangePreviewCount=String(batch.length);const action=barrierPreviewAction({barrier:true,manual:barrierPreviewUI.manual,force:forceBarrier,dragging:!!extrusionDrag?.dragged});if(action!=='calculate'){scene.add(preview);setExtrusionAssessment(action==='manual'?'manual':'range',action==='manual'?'範囲を表示中：形状を確認するには「プレビュー更新」を押してください':'指定範囲を表示中：ドラッグを離すと形状を確認します');$('extrusion-tip-size').textContent='水色の枠：指定した押し出し範囲';$('status').textContent=action==='manual'?'手動更新：水色の枠で範囲を調整して「プレビュー更新」を押してください':'水色の枠：指定した押し出し範囲';return;}}if(f.barrier||f.untilSolid||f.taperAngle||f.overlapOnly||f.region?.overlapSource){validateFeature(f);scene.add(preview);scheduleContactPreview(batch);$('status').textContent=f.barrier?'水色の枠：指定した押し出し範囲 ／ 障害物を避ける形状を計算中…':f.untilSolid?'ソリッドとの接触位置を計算中…':f.overlapOnly||f.region?.overlapSource?'ソリッドの輪郭で区切られた範囲を計算中…':'テーパー形状を計算中…';return;}}catch(e){if(stage==='sketch'&&selected)$('apply').disabled=true;if(stage==='extrusion')setExtrusionAssessment('invalid',e.message);const message=stage==='sketch'&&e.constraintDiagnostics?(showSketchConstraintDiagnostic(e),e.message):appErrorMessage(e);$('error').textContent=message;$('viewport-depth-error').textContent=message;$('extrusion-tip-size').textContent='先端寸法：形状を確認してください';}}
function fillForm(f){thinFloorControls.load(f);profileOffsetActive=Object.prototype.hasOwnProperty.call(f,'profileOffset');profileOffsetDistance=f.profileOffset??0;restoreDimensionBinding('depth',f.dimensionLinks?.depth);for(const key of ['width','height','diameter','counterboreDiameter','counterboreDepth','countersinkDiameter'])restoreDimensionBinding('shape.'+key,f.dimensionLinks?.[key]);sketchSectionSetting=sketchSectionPreference(f,features);$('hole-edit-diameter').value=f.counterboreDiameter??18;$('hole-edit-depth').value=f.counterboreDepth??5;const channel=stage==='sketch'?channelParameters(f):null;channelMode=!!channel;channelReverse=channel?.reversed??false;if(channel){channelOpening.value=channel.opening;f={...f,...channel,profile:'rect'};}barrierSelectionUI.load(f);$('barrier').checked=!!f.barrier;$('barrier-gap').value=f.barrierGap??.2;extrusionEndPlane=f.endPlane?clone(f.endPlane):null;extrusionSourceSketchIds=[...(f.sourceSketchIds||[])];$('extrusion-direction').value=f.symmetric?'symmetric':'one';extrusionTargetBodies=[...(f.unextrudedOnly?f.targetBodies||[]:f.overlapTargets||f.targetBodies||[])];contactAutoDepth=false;contactDistanceLimit=null;$('through-all').checked=!!f.throughAll;$('cut-all-bodies').checked=!!f.cutAllBodies;$('grid-extent').checked=!!f.gridExtentPlane;$('until-solid').checked=!!f.untilSolid;$('contact-only').checked=!!f.contactOnly;$('overlap-only').checked=!!f.overlapOnly&&!f.unextrudedOnly;$('unextruded-only').checked=!!f.unextrudedOnly;unextrudedTargetMode=f.unextrudedTargetMode||'all';unextrudedTargetIds=unextrudedTargetMode==='selected'?[...f.overlapTargets||[]]:[];extrusionGridPlane=f.gridExtentPlane||gridPlane;extrusionDefaultOperation=f.operation;extrusionManualOperation=!!selected;$('cap-holes').checked=!!f.capHoles;$('skip-hole-walls').checked=!!f.skipHoleWalls;$('thin-source-fill').checked=f.thinSourceFill??!selected;activeFrame=f.frame?clone(f.frame):null;if(['spline','polyline'].includes(f.profile)){splinePoints=clone(f.points||[]);splineClosed=!!f.closed;splineTangents=clone(f.tangents||{});splineTangentLengths=clone(f.tangentLengths||{});}draftTouched=false;regionPayload=f.region?clone(f.region):null;mode=f.mode;for(const k of settings)if(k==='depth')displayDepth(f.depth);else if(k!=='target')$(k).value=k==='operation'&&f.holesOnly?'newHoles':k==='taperAngle'?taperDisplayAngle(f.taperAngle??0,f.taperReference??'normal'):f[k]??defaults[k];editSink.load(f);editHoleShape.load(f);showEditCounterbore();$('name').value=f.name;updateTargets(f.unextrudedOnly?(f.targetBodies?SELECTED_BODIES_TARGET:allExtrusionTargets(f)||f.operation==='new'?ALL_BODIES_TARGET:f.target):f.overlapOnly?(f.overlapTargets?.length===1?f.overlapTargets[0]:SELECTED_BODIES_TARGET):f.targetBodies?SELECTED_BODIES_TARGET:allExtrusionTargets(f)||!selected?ALL_BODIES_TARGET:f.target);syncFields();}
function startFeature(profile='rect',newMode='solid',operation='new'){bodyDisplay?.stopExploded();if(editingSectionSplitId)sectionControl.cancel();centerRectangle=false;const preserveView=stage==='sketch'&&!selectedFace&&(sketch||!!activeSketchGroup||!!editingSketchGroup);if(stage!=='sketch'){activeSketchGroup=null;editingSketchGroup=null;}
 const workingFace=selectedFace||(stage==='sketch'?(pendingDrawingFace||sketchWorkingFace||activeSketchSectionPlane()):null);
 const previous=workingFace?{...current(),plane:'CUSTOM',frame:workingFace.frame,...Object.fromEntries(['x','y','z'].map((k,i)=>[k,workingFace.frame.n[i]*workingFace.offset]))}:(stage==='sketch'?current():{...defaults,plane:gridPlane});const keepPlane=previous.plane,keepOffset=planeCoordinates(previous).offset;
 chosenRegion=null;regionPayload=null;pendingExtrude=false;$('measurement').hidden=true;finishSketch(false);stage=operation==='cut'?'extrusion':'sketch';selected=null;const f={...defaults,...(previous.sketchSection!==undefined?{sketchSection:previous.sketchSection}:workingFace?.workingGrid||workingFace?.sectionSketch?{sketchSection:true}:{}),frame:previous.frame,plane:keepPlane,x:keepPlane==='YZ'?keepOffset:0,y:keepPlane==='XZ'?keepOffset:0,z:keepPlane==='XY'?keepOffset:0,profile,taperReference:'base',mode:profile==='line'?'thin':newMode,operation,name:operation==='cut'?'穴あけ':'スケッチ'};if(previous.frame)for(const [i,k] of ['x','y','z'].entries())f[k]=workingFace?.workOrigin?workingFace.anchor[i]:previous.frame.n[i]*keepOffset;pendingDrawingView=preserveView?{basis:basisFor(f),offset:planeCoordinates(f).offset}:null;pendingDrawingFace=workingFace;selectedFace=null;clearEdgeSelection();fillForm(f);renderTree();$('properties')?.scrollIntoView();if(stage==='sketch')notifySketchEntered(sketchEntryNumber(f));else enteredSketchNumber=null;
}
function refreshDrawingCoordinates(revision,records){
 // Imported meshes already have the original coordinates. The exact kernel
 // cannot refine them without a source solid.
 const pending=[...meshes].filter(([id,mesh])=>mesh.geometry.userData.cadCoordinatePrecision===false&&records.get(id)?.output?.brep),sources=[];
 if(bodyIndex(revision).hasFillets){
  for(const [id] of meshes){
   const source=filletGridSource(revision,id);
   if(!source)continue;
   for(let i=source.index-1;i>=0;i--){
    const output=(revision[i].cadResult?.outputs||revision[i].outputs)?.find(o=>o.id===source.bodyId);
    if(!output)continue;
    if(output.brep&&output.cadCoordinatePrecision!==true)sources.push({...source,output});
    break;
   }
  }
 }
 if(!pending.length&&!sources.length)return;
 const ready=kernelClient.run(revision,{type:'drawingCoordinates',targets:pending.map(([id])=>id),sources:sources.map(({bodyId,index})=>({bodyId,index}))}).then(result=>{
  if(features!==revision)return;
  const outputs=new Map(result.outputs.map(output=>[output.id,output]));
  for(const [id,mesh] of pending){if(meshes.get(id)!==mesh)continue;const output=outputs.get(id);if(!output)continue;
   const coordinates=restoreMeshCoordinates(Array.from(mesh.geometry.attributes.position.array),output.vertices);
   retainCadCoordinates(mesh.geometry,coordinates);mesh.geometry.userData.cadCoordinatePrecision=true;const edges=mesh.children[0]?.geometry;if(edges){retainEdgeCoordinates(edges,mesh.geometry);mesh.userData.references=solidReferencePoints(mesh.geometry,edges);}
  }
  for(const source of sources){const output=result.sources?.find(o=>o.id===source.bodyId&&o.index===source.index);if(output){source.output.vertices=restoreMeshCoordinates(source.output.vertices,output.vertices);source.output.cadCoordinatePrecision=true;}}
  filletGridReference.clear();sketchBoundarySnap.clear();gridBoundarySnap.clear();
 }).catch(error=>{if(features===revision)notify('作図用の精密な座標を取得できませんでした。'+error.message);});
 for(const [,mesh] of meshes)mesh.userData.drawingCoordinatesReady=ready;
}
let projectDetailRevision=0,detailController=null;
function renderBodies(next,options){
 return measureWork('ボディの表示',()=>renderBodyMeshes(next,options));
}
function renderBodyMeshes(next,{colorFeatures=features,progressive=false,displayStream}={}){
 delete host.dataset.paintOnly;
 requestViewportRender();
 clearSketchSnapChoice();extrusionBoundaryFeedback.clear();extrusionResultCache.clear();fastExtrusionPreview.clear();unextrudedPreview.clear();sectionControl?.beforeModelChange();workspaceImprovements?.beforeModelChange();selectionPicker?.close();printQuality?.invalidate();bodyDisplay?.stopExploded(true);const materialVolumes=volumeColorRecords(colorFeatures),splitStyles=sectionBodyStyles(colorFeatures),appearance=bodyAppearances(colorFeatures),faceColors=faceColorsByBody(colorFeatures),qrDisplays=qrBodyDisplays(colorFeatures);fragmentSelection=null;clearBodySelection();clearFaceSelection();
 invalidateBodyIndex(meshes);
 detailController?.abort();
 detailController=new AbortController();
 const {signal}=detailController;
 const detailRevision=++projectDetailRevision,detailQueue=[],bodyRecords=currentBodyMeshRecords(colorFeatures);delete host.dataset.projectDetail;
 const detailIndex=next.size>1?createBodyDetailIndex():null;
 let readWidth=1;
 const {circular}=bodyIndex(colorFeatures);
 function finishBodyDetails(final=!displayStream){
  host.dataset.detailReuse=String(detailIndex?.reused||0);
  host.dataset.mirrorDetailReuse=String(detailIndex?.mirrored||0);
  if(!final)return;
  indexBodyCollection(meshes,()=>!bodyDisplay?.exploded);
  refreshDrawingCoordinates(colorFeatures,bodyRecords);
  if(detailQueue.length)sectionControl?.refresh();
  bodyBatches.prepare(meshes.values());
  displayLevels.prepare(meshes.values());
 }
 if(displayStream)displayStream.complete=()=>{
  finishBodyDetails(true);warmSelection(meshes,signal,null,()=>priorityAt(camera,selectionBodyIds()));requestViewportRender();
 };
 const oldMeshes=new Map(meshes),oldChildren=[...modelGroup.children],retained=new Set();meshes.clear();let triangles=0,reused=0,created=0,skipped=0;
 for(const [id,brush] of next){
  const style=appearance.get(id),splitColor=splitStyles.get(id)?.color,baseColor=bodyMaterialOptions(style,{splitColor}).color;
  const context={style,splitColor,faceColors:faceColors.get(id),qr:qrDisplays.get(id),volumes:materialVolumes.get(id)},old=oldMeshes.get(id);
  if(brush.retained||featureEnabled('incrementalDisplay')&&old?.userData.renderDetailReady&&canReuseBodyRender(old.userData.renderSource,brush.geometry,context)){
   if(brush.retained)skipped++;
   old.geometry.userData.circularWalls=brush.retained?brush.walls:brush.geometry.userData.circularWalls;
   markRebuildSource(old.geometry,brush);
   if(brush.geometry&&brush.geometry!==old.geometry)brush.geometry.dispose();old.visible=!hiddenBodies.has(id);retained.add(old);old.userData.bodyNumber=meshes.size+1;meshes.set(id,old);reused++;
   if(!old.geometry.boundsTree&&denseBody(old.geometry))prepareDrawIndex(old,signal,(body,level)=>{
    displayLevels.install(body,level);requestViewportRender();
   });
   detailIndex?.include(old.geometry);
   for(const child of old.children)if(child.isLineSegments){child.visible=showEdges;child.geometry.userData.circularEdges=featureCircularEdges(circular.get(id)||[],id,child.geometry);}
   triangles+=(old.geometry.index?.count??old.geometry.attributes.position.count)/3;continue;
  }
  const renderSource=featureEnabled('incrementalDisplay')?captureBodyRenderSource(brush.geometry,context):null;created++;
  const qrGeometry=colorQrGeometry(brush.geometry,qrDisplays.get(id),baseColor);
  const geometry=prepareBodyPaint(qrGeometry,faceColors.get(id)),qrColors=!!geometry.userData.qrColors;
  if(geometry!==brush.geometry)brush.geometry.dispose();
  if(qrGeometry!==geometry&&qrGeometry!==brush.geometry)qrGeometry.dispose();
  const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial(applyBodyMeshPaint(geometry,style,splitColor)));mesh.userData.bodyAppearance=style;mesh.userData.qrColors=qrColors;mesh.userData.qrText=[...new Set((qrDisplays.get(id)||[]).map(d=>d.text))].join(' / ');mesh.userData.bodyId=id;mesh.visible=!hiddenBodies.has(id);
  markRebuildSource(geometry,brush);
  mesh.userData.renderSource=renderSource;mesh.userData.renderDetailReady=false;
  // A dense print surface has no native CAD faces or construction arcs to recover.
  const faceted=bodyRecords.get(id)?.output?.printRepairSurface===true&&(geometry.index?.count??geometry.attributes.position.count)>12000;
  const initialGeometry=geometry;
  const addDetail=(record,geometry=initialGeometry)=>{
   if(signal.aborted||mesh.geometry!==geometry||mesh.userData.renderDetailReady)return;
   // Dense interactive edits can be picked immediately by Three.js while
   // their full-resolution spatial index is being prepared off the UI thread.
   const pendingIndex=!record?.picking&&!record?.level&&prepareDrawIndex(mesh,signal,(body,level)=>{
    displayLevels.install(body,level);requestViewportRender();
   },progressive&&record?{faceted}:null);
   if(!pendingIndex)accelerateMeshPicking(mesh,record?.picking);
   const outline=record?restoreOutline(record):faceted?new THREE.EdgesGeometry(geometry,28):bodyEdges(geometry,28);
   outline.userData.circularEdges=faceted?new Map():featureCircularEdges(circular.get(id)||[],id,outline);
   mesh.userData.references=record?record.refs:faceted?[]:solidReferencePoints(geometry,outline);
   detailIndex?.remember(geometry,outline,mesh.userData.references);
   if(record?.level)displayLevels.install(mesh,record.level);
   centerRevision=null;
   const edges=new THREE.LineSegments(outline,new THREE.LineBasicMaterial({color:0x33332f,transparent:true,opacity:.85}));
   edges.visible=showEdges;mesh.add(edges);setVolumeDisplay(mesh,materialVolumes.get(id));syncBodyPaintRender(mesh);mesh.userData.renderDetailReady=true;
  };
  const background=progressive&&denseBody(geometry);
  const prepare=(lane,outline,urgent=false)=>{
   if(signal.aborted||mesh.geometry!==geometry||mesh.userData.renderDetailReady)return;
   const cached=detailIndex?.find(geometry,faceted);
   if(!cached&&background)return prepareDetail(geometry,faceted,signal,Math.floor(lane/readWidth),readWidth>1).then(async record=>{
    await displayBudget.wait(signal,urgent||task.priority===-1);
    addDetail(record);
   });
   addDetail(cached||outline);
  };
  const task={mesh,run:prepare,bytes:background?geometry.attributes.position.array.byteLength*4+(geometry.index?.array.byteLength||0):0};
  if(progressive&&!background&&next.size>=6&&typeof Worker!=='undefined'){
   task.smallBytes=smallOutlineBytes(geometry);
   task.cached=()=>{
    if(mesh.geometry!==geometry||mesh.userData.renderDetailReady)return true;
    const record=detailIndex?.find(geometry,faceted);
    if(!record)return false;
    addDetail(record);return true;
   };
  }
  const native=bodyRecords.get(id)?.output;
  const eligible=displayStream&&!displayStream.resident?.has(id)&&native?.brep&&!faceted&&!context.faceColors?.length&&!context.qr&&!context.volumes;
  const held=eligible&&displayStream.register(id,task,async(data,lane,apply,detail)=>{
   const g=cadGeometry({...data,cadCoordinatePrecision:true});
   try{
    const cached=detailIndex?.find(g,false);
    const prepared=cached||detail||(denseBody(g)?await prepareDetail(g,false,signal,lane):null);
    await displayBudget.wait(signal,task.priority===-1);
    if(signal.aborted)return false;
    return apply(()=>{
     if(meshes.get(id)!==mesh||mesh.geometry!==geometry||mesh.children.some(o=>!o.isLineSegments))return false;
     const snapshot=captureBodyRenderSource(g,context);
     bodyBatches.invalidate(mesh);
     for(const child of [...mesh.children])disposeObject(child);
     mesh.geometry=g;mesh.userData.renderSource=snapshot;mesh.userData.renderDetailReady=false;
     geometry.dispose();
     addDetail(prepared,g);
     triangles+=((g.index?.count??g.attributes.position.count)-(geometry.index?.count??geometry.attributes.position.count))/3;
     $('triangles').textContent=Math.round(triangles).toLocaleString()+' 面';
     requestViewportRender();
     return true;
    });
   }finally{if(mesh.geometry!==g)g.dispose();}
  });
  if(!held){
   // Primitive-only projects do not have a native verification pass.
   // Still queue large sets of their small outlines when opening a file.
   if(background||progressive===true||task.smallBytes&&next.size>=30)detailQueue.push(task);
   else prepare();
  }
  modelGroup.add(mesh);mesh.userData.bodyNumber=meshes.size+1;meshes.set(id,mesh);triangles+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3;
 }
 bodyBatches.retain(retained);
 if(detailQueue.length)displayLevels.prepare(meshes.values());
 for(const child of oldChildren)if(!retained.has(child))disposeObject(child);host.dataset.rebuildSkipped=String(skipped);host.dataset.renderReuse=JSON.stringify({reused,created,removed:oldChildren.filter(c=>!retained.has(c)).length});
 if(detailQueue.length){
  let finishDetails,lastOrder;
  const ready=new Promise(resolve=>{finishDetails=resolve;});
  signal.addEventListener('abort',finishDetails,{once:true});
  warmSelection(meshes,signal,ready,()=>priorityAt(camera,selectionBodyIds()));
  // Keep the same worker and memory caps. When previous results exist,
  // give each worker a few independent lookups in its own transaction.
  const capacity=detailConcurrency();
  const stored=detailQueue.length>=6&&detailQueue.some(task=>task.bytes)&&hasSavedViewport(signal);
  const advance=async()=>{
   readWidth=await stored?(capacity>1?3:2):1;
   if(detailRevision!==projectDetailRevision||signal.aborted)return;
   const onError=error=>notify('辺の表示を準備できませんでした。'+error.message);
   const small=detailQueue.filter(task=>task.smallBytes).length>=4;
   await runDetailQueue(detailQueue,{
    lanes:capacity*readWidth,
    smallGroup:small?(tasks,lane)=>prepareSmallDetails(tasks,signal,Math.floor(lane/readWidth),onError):null,
    signal,order(added){
     const picked=selectionBodyIds(),stamp=detailOrder(camera,picked);
     if(lastOrder!==stamp){prioritizeDetails(detailQueue,added,camera,picked);lastOrder=stamp;}
    },
    onError,
    progress(done){
     requestViewportRender();
     if(done<detailQueue.length)host.dataset.projectDetail=done+'/'+detailQueue.length;
    }
   });
   await displayBudget.wait(signal);
   if(signal.aborted)return;
   delete host.dataset.projectDetail;
   signal.removeEventListener('abort',finishDetails);
   try{finishBodyDetails();}finally{finishDetails();}
  };
  host.dataset.projectDetail='0/'+detailQueue.length;
  requestAnimationFrame(()=>requestAnimationFrame(advance));
 }else{finishBodyDetails();warmSelection(meshes,signal,null,()=>priorityAt(camera,selectionBodyIds()));}
 host.dataset.qrColoredBodies=JSON.stringify([...meshes].filter(([,mesh])=>mesh.userData.qrColors).map(([id,mesh])=>({id,...mesh.geometry.userData.qrColors})));bodyDisplay?.rebuild();sectionControl?.refresh();imageReferences?.refresh();$('triangles').textContent=`${Math.round(triangles).toLocaleString()} 面`;
}
const showBodyColorDialog=firstUse(createBodyColorDialog);
const showAutoColorDialog=firstUse(createAutoColorDialog);
let color3mfBusy=false,stlExportBusy=false;
function displayBodyColor(mesh,appearance,splitColor,repaint=false){
 delete mesh.userData.renderSource;
 const {geometry,material}=mesh;
 const lid=mesh.userData.slideLidTransparent;
 if(lid)setSlideLidTransparency(mesh,false);
 material.setValues(applyBodyMeshPaint(geometry,appearance,splitColor));
 material.needsUpdate=true;
 syncBodyPaintRender(mesh);
 if((repaint||geometry.attributes.color)&&!mesh.userData.qrColors){
  // The first coat can replace the indexed source. Later coats can change
  // only its colour attribute; wait until the new colours are installed.
  if(!prepareDrawIndex(mesh,detailController.signal,(body,level)=>{
   displayLevels.install(body,level);requestViewportRender();
  })&&!geometry.boundsTree&&repaint)accelerateMeshPicking(mesh);
 }
 if(lid)setSlideLidTransparency(mesh,true);
}
function applyBodyColorChanges(changes,{automatic=false}={}){
 let next=features;
 const changedIds=[];
 for(const [id,color] of changes){
  const updated=setBodyColor(next,id,color,{automatic});
  if(updated===next)continue;
  next=updated;
  changedIds.push(id);
 }
 if(!changedIds.length)return 0;
 past.push(historySnapshot());
 if(past.length>40)past.shift();
 future=[];
 sectionControl?.beforeModelChange();
 features=next;
 const appearances=bodyAppearances(next),splitStyles=sectionBodyStyles(next),materialVolumes=volumeColorRecords(next);
 for(const id of changedIds){
  const mesh=meshes.get(id),appearance=appearances.get(id);
  mesh.userData.bodyAppearance=appearance;
  displayBodyColor(mesh,appearance,splitStyles.get(id)?.color);
  setVolumeDisplay(mesh,materialVolumes.get(id));
 }
 clearBodySelection();
 clearFaceSelection();
 selectedBody=null;
 $('measurement').hidden=true;
 modified=true;
 sectionControl?.refresh();
 renderTree();
 return changedIds.length;
}

function autoColorModel(){
 if(stage!=='model'||!canSwitchSketchNumber())return;
 const original=features,splitStyles=sectionBodyStyles(features),materialVolumes=volumeColorRecords(features),parts=[];
 for(const [id,mesh] of meshes){
  if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
  const dimensions=mesh.geometry.boundingBox.getSize(new THREE.Vector3()).toArray();
  const paint=bodyPaint(mesh.geometry),appearance=mesh.userData.bodyAppearance;
  const baseColor=bodyColorHex(bodyColorValue(appearance,splitStyles.get(id)?.color));
  const regions=materialVolumes.get(id);
  parts.push({id,name:bodyDisplayName(id),dimensions,appearance,baseColor,hasBase:regions?false:paint?.hasBase,surfaceColors:regions?[...regions.map(part=>part.color),...(paint?.colors||[])]:paint?.colors});
 }
 const highlights=[bodySelectionHighlight,...regionGroup.children.filter(child=>child.userData.multiFace)].filter(item=>item?.visible);
 const previewed=new Set();
 const clear=()=>{
  for(const part of parts)if(previewed.has(part.id)&&features===original)displayBodyColor(meshes.get(part.id),part.appearance,splitStyles.get(part.id)?.color);
  previewed.clear();
  for(const item of highlights)item.visible=true;
 };
 showAutoColorDialog({
  preview(options){
   clear();
   const plan=automaticColorPlan(parts,options);
   if(plan.changes.size)for(const item of highlights)item.visible=false;
   for(const [id,color] of plan.changes){displayBodyColor(meshes.get(id),{color,customColor:true});previewed.add(id);}
   return plan;
  },
  clear,
  apply(changes){
   if(features!==original||!canSwitchSketchNumber())return;
   const count=applyBodyColorChanges(changes,{automatic:true});
   if(count)notify(count+'個のボディに自動彩色しました。');
  }
 });
}

function openBodyColors(ids,focusId){
 if(stage!=='model'||!canSwitchSketchNumber())return;
 const original=features,styles=sectionBodyStyles(features),first=meshes.get(ids[0]);
 if(!first)return;
 const name=ids.length===1?bodyDisplayName(ids[0]):ids.length+'個のボディを選択';
 const color=bodyColorHex(bodyColorValue(first.userData.bodyAppearance,styles.get(ids[0])?.color));
 showBodyColorDialog({name,color,title:ids.some(id=>volumeDisplayMeshes(meshes.get(id)).length)?'ボディ全体を単色に変更':'ボディの色',canReset:ids.some(id=>meshes.get(id)?.userData.bodyAppearance?.customColor),onApply:value=>{
  if(features!==original||stage!=='model'||!canSwitchSketchNumber()||ids.some(id=>!meshes.has(id)))return;
  try{
   if(!applyBodyColorChanges(ids.map(id=>[id,value])))return;
   notify(name+(value===null?'の色を元に戻しました':'の色を変更しました'));
   if(focusId)bodyRows.ensure(bodyRowCache.get(focusId))?.querySelector('.body-color-button')?.focus();
  }catch(error){notify(appErrorMessage(error));}
 }});
}

function applyPaintOnly(next){
 if(!featureEnabled('incrementalDisplay')||stage!=='model'||host.dataset.projectDetail||
    bodyDisplay?.exploded||[...meshes.values()].some(m=>!m.userData.renderDetailReady))return false;
 const before=features,changes=planPaintEdit(before,next,meshes);
 if(!changes)return false;
 const split=sectionBodyStyles(next);
 past.push(historySnapshot());if(past.length>40)past.shift();future=[];
 sectionControl?.beforeModelChange();workspaceImprovements?.beforeModelChange();selectionPicker?.close();
 closeSolidFaceMenu();clearBodySelection();clearFaceSelection();clearEdgeSelection();
 selectedSurface=selectedFace=selectedBody=fragmentSelection=null;
 $('measurement').hidden=true;printQuality?.invalidate();invalidateBodyIndex(meshes);
 features=next;
 for(const {id,mesh,appearance,plan} of changes){
  if(plan){
   bodyBatches.invalidate(mesh);
   const previous=mesh.geometry;
   mesh.geometry=plan.apply();
   if(mesh.geometry!==previous){
    previous.dispose();
   }
  }
  mesh.userData.bodyAppearance=appearance;
  displayBodyColor(mesh,appearance,split.get(id)?.color,!!plan);
 }
 modified=true;
 indexBodyCollection(meshes,()=>!bodyDisplay?.exploded);
 bodyBatches.prepare(meshes.values());displayLevels.prepare(meshes.values());
 host.dataset.paintOnly=String(changes.length);
 sectionControl?.refresh();renderTree();requestViewportRender();
 solidContinuation?.committed(before,true);
 return true;
}
function openFaceColors(){
 if(stage!=='model'||!canSwitchSketchNumber())return;
 const original=features,targets=[];
 for(const face of selectedFaces){
  const mesh=meshes.get(face.bodyId);
  if(!mesh)continue;
  let ranges=face.paintParts;
  if(!ranges)try{ranges=planarFace(mesh.geometry,face.paintSeed,{includeTriangles:true}).triangleRanges;}catch{continue;}
  const reference=facePaintReference(mesh.geometry,ranges.map(({start,count})=>({start,count})));
  if(!reference)continue;
  const layer=bodyPaint(mesh.geometry)?.layers.find(entry=>samePaintedFace(entry,reference));
  targets.push({id:face.bodyId,reference,color:layer?.color});
 }
 if(!targets.length||targets.length!==selectedFaces.length){notify('選択した面の色を変更できませんでした。');return;}
 const first=targets[0],style=meshes.get(first.id).userData.bodyAppearance;
 showBodyColorDialog({title:'面の色',name:targets.length+'面を選択',color:first.color??bodyColorHex(bodyColorValue(style,sectionBodyStyles(features).get(first.id)?.color)),canReset:targets.some(target=>target.color),onApply:async color=>{
  if(features!==original||stage!=='model'||!canSwitchSketchNumber())return;
  try{
   let next=features;
   for(const {id,reference} of targets)next=setBodyFaceColor(next,id,reference,color,samePaintedFace);
   if(next===features)return;
   if(!applyPaintOnly(next)){
    if(legacyRebuild.missing(next))await prepareLegacyForUI(next);
    setProject(next);
   }
   notify(color===null?'面をボディの色に戻しました。':'選択した面の色を変更しました。');
  }catch(error){notify(appErrorMessage(error));}
 }});
}

function bodyColorButton(id,mesh,splitColor){
 const button=document.createElement('button');
 button.type='button';
 button.className='body-color-button';
 button.textContent='色';
 button.title='ボディの色を変更';
 const name=bodyDisplayName(id);
 button.setAttribute('aria-label',name+'の色を変更');
 const color=bodyColorHex(bodyColorValue(mesh.userData.bodyAppearance,splitColor));
 if(isClearColor(color)){
  button.classList.add('is-clear-color');
  button.title='ボディの色を変更（'+colorChoiceLabel(color)+'）';
  button.style.setProperty('--clear-tint',colorChoiceRgb(color)+'80');
 }
 else button.style.setProperty('--body-color',color);
 const colors=[...new Set(volumeDisplayMeshes(mesh).map(part=>part.userData.volumeColor))];
 if(colors.length){button.classList.remove('is-clear-color');button.textContent=colors.length+'色';button.title='色別の立体：'+colors.map(colorChoiceLabel).join('、')+'。クリックでボディ全体を単色に変更します。';button.style.setProperty('--body-color','linear-gradient(90deg,'+colors.map((value,i)=>colorChoiceRgb(value)+' '+(i/colors.length*100)+'% '+((i+1)/colors.length*100)+'%').join(',')+')');}
 button.onclick=()=>openBodyColors([id],id);
 return button;
}

function facePaintReviewButton(id,count){
 const button=document.createElement('button');
 button.type='button';button.className='face-paint-review';
 button.textContent='面色 '+count+'件未反映';
 button.title='形状編集後の面を特定できませんでした。クリックすると未反映の面色の記録を消せます。';
 button.onclick=()=>{
  if(stage!=='model'||!canSwitchSketchNumber())return;
  const next=features.map(feature=>{
   const faces=feature.bodyFaceColors?.[id];
   if(!Array.isArray(faces)||!faces.some(face=>face?.unresolved))return feature;
   return {...feature,bodyFaceColors:{...feature.bodyFaceColors,[id]:faces.filter(face=>!face?.unresolved)}};
  });
  try{setProject(next);notify('未反映の面色の記録を消しました。');}catch(error){notify(appErrorMessage(error));}
 };
 return button;
}

const openBodyRenameDialog=firstUse(createBodyRenameDialog);
function bodyRenameButton(id){
 const button=document.createElement('button');
 button.type='button';
 button.className='body-rename-button';
 button.textContent='名前';
 button.title='ボディの名前を変更';
 button.setAttribute('aria-label',bodyDisplayName(id)+'の名前を変更');
 button.onclick=()=>{
  if(stage!=='model'||!canSwitchSketchNumber()){notify('操作を終了してからボディ名を変更してください');return;}
  const original=features,name=bodyDisplayName(id);
  openBodyRenameDialog(name,nextName=>{
   if(features!==original||!meshes.has(id)||nextName===name)return;
   try{
    const next=setBodyName(features,id,nextName);
    past.push(historySnapshot());if(past.length>40)past.shift();future=[];
    features=next;modified=true;
    if(selectedBodies.size===1&&selectedBodies.has(id))$('measurement-length').textContent=nextName;
    renderTree();updateTargets();notify('ボディ名を「'+nextName+'」に変更しました');
   }catch(error){notify(appErrorMessage(error));}
  });
 };
 return button;
}
installTreeRendering(document);
const bodyRows=createBodyRowWindow($('bodies'));
let bodyRowCache=new Map(),timelineRowCache=new Map();
function refreshTreeEye(eye,shown,label='ソリッド'){
 if(eye.getAttribute('aria-pressed')===String(shown))return;
 eye.innerHTML=visibilityIcon(!shown);
 eye.title=label+(shown?'を非表示':'を表示');
 eye.setAttribute('aria-label',eye.title);
 eye.setAttribute('aria-pressed',String(shown));
}
function toggleRowVisibility(id,mesh,visible){
 if(meshes.get(id)!==mesh)return;
 recordVisibilityHistory();
 const restored=bodyDisplay?.restoreIsolation(true);
 mesh.visible=visible;
 if(visible)hiddenBodies.delete(id);else hiddenBodies.add(id);
 const single=!restored&&stage==='model'&&!printSupportController?.active&&bodyRowCache.get(id)?.mesh===mesh;
 setWorkflowHiddenBodies([...hiddenBodies],single?{change:{id,hidden:!visible}}:{});
 sectionControl?.refresh();
 if(!visible){
  clearEdgeSelection();selectedFace=null;selectedSurface=null;selectedBody=null;chosenRegion=null;hoverEdge=null;
  $('measurement').hidden=true;$('edge-overlay').hidden=true;
 }
 bodyDisplay?.update();
 if(!single){renderTree(true);return;}
 const {eye}=bodyRowCache.get(id);
 if(eye)refreshTreeEye(eye,visible);
 requestViewportRender();
 $('undo').disabled=!past.length;$('redo').disabled=!future.length;
 $('dirty').textContent=modified?'•':'';
 if(!featureEnabled('independentExport'))$('export-color-3mf').disabled=color3mfBusy||!bodyDisplay.hasVisible();
 if(regionList.length||features.some(f=>f.kind==='sketch'))renderRegions();
}
// Use the same label for a searchable off-screen row and its live editor.
function jointBodyTitle(id,joints){
 if(!joints||customBodyName(features,id))return;
 const {cylinderHinge,snapLid,bossJoint,ballJoint,slideLid}=joints;
 if(cylinderHinge)return bodyDisplayName(id);
 if(snapLid)return id===snapLid.spec.target?'被せ蓋 本体':'被せ蓋 蓋';
 if(bossJoint)return b4BodyName(bossJoint,id)||(id===bossJoint.spec.target?'ボス接合 ボス側':'ボス接合 棒側');
 if(ballJoint)return id===ballJoint.spec.target?'ボールジョイント 球側':id===ballJoint.id+'-socket'?'ボールジョイント 受け側':'ボールジョイント ナット';
 if(slideLid)return id===slideLid.spec.target?'スライド蓋 本体':'スライド蓋 蓋';
}
function createBodyRow(row,id,mesh,bodyStyle,missed,joints,jointTitle){
 const isShown=()=>printSupportController?.active?bodyDisplay.isVisible(id):mesh.visible;
 const eye=document.createElement('button');eye.className='eye';refreshTreeEye(eye,isShown());
 eye.onclick=()=>toggleRowVisibility(id,mesh,!isShown());
 const label=document.createElement('button');label.className='row-label';
 const renamed=customBodyName(features,id);label.textContent=bodyDisplayName(id);
 if(mesh.userData.qrText){label.title=mesh.userData.qrText;
 const heading=document.createElement('span'),detail=document.createElement('small');heading.textContent=renamed||qrCodeBodyName('',mesh.userData.bodyNumber);detail.textContent=qrCodeSummary(mesh.userData.qrText);label.replaceChildren(heading,detail);}label.onclick=e=>chooseBody(id,e.ctrlKey||e.metaKey);row.dataset.bodyId=id;
 if(bodyStyle){label.textContent+=' · '+bodyStyle.label;
 if(bodyStyle.color!==undefined&&!mesh.userData.bodyAppearance?.customColor){row.dataset.bodyColor='#'+bodyStyle.color.toString(16);row.style.setProperty('--body-color',row.dataset.bodyColor);
 const swatch=document.createElement('span');swatch.className='body-color-swatch';swatch.setAttribute('aria-hidden','true');
 const title=document.createElement('span');title.textContent=label.textContent;title.prepend(swatch);label.replaceChildren(title);}}
 const slide=joints?.slideLid,ball=joints?.ballJoint,boss=joints?.bossJoint,snap=joints?.snapLid,joint=joints?.coilJoint;
 if(jointTitle)label.textContent=jointTitle;
 if(ball){const edit=document.createElement('button');edit.type='button';edit.className='coil-body-edit';edit.dataset.ballJointId=ball.id;edit.textContent='再編集';edit.title='ボールジョイントの寸法を再編集';edit.onclick=()=>selectFeature(ball.id);row.append(label,edit,eye);}else if(joint){if(!renamed)label.textContent=id===joint.spec.target?'コイル接合 本体':'コイル接合 蓋';
 const edit=document.createElement('button');edit.type='button';edit.className='coil-body-edit';edit.dataset.coilJointId=joint.id;edit.textContent='再編集';edit.title='コイル接合の詳細を再編集';edit.setAttribute('aria-label',label.textContent+'を再編集');edit.onclick=()=>selectFeature(joint.id);row.append(label,edit,eye);}else if(boss){const edit=document.createElement('button');edit.type='button';edit.className='coil-body-edit';edit.dataset.bossJointId=boss.id;edit.textContent='再編集';edit.title='ボスと棒の寸法を再編集';edit.setAttribute('aria-label',label.textContent+'を再編集');edit.onclick=()=>selectFeature(boss.id);row.append(label,edit,eye);}else if(slide){const edit=document.createElement('button');edit.type='button';edit.className='coil-body-edit';edit.dataset.slideLidId=slide.id;edit.textContent='再編集';edit.title='本体とスライド蓋の寸法を再編集';edit.setAttribute('aria-label',label.textContent+'を再編集');edit.onclick=()=>selectFeature(slide.id);row.append(label,edit,eye);}else if(snap){const edit=document.createElement('button');edit.type='button';edit.className='coil-body-edit';edit.dataset.snapLidId=snap.id;edit.textContent='再編集';edit.title='本体と被せ蓋の寸法を再編集';edit.onclick=()=>selectFeature(snap.id);row.append(label,edit,eye);}else row.append(label,eye);
 const isolate=document.createElement('button');isolate.type='button';isolate.className='body-isolate';isolate.textContent='単独';isolate.disabled=stage!=='model'||pendingExtrude||extrusionBusy||!!editingSectionSplitId;isolate.title='このボディだけ表示';isolate.setAttribute('aria-label',(renamed||label.textContent)+'だけ表示');isolate.onclick=()=>{if(stage!=='model'||pendingExtrude||extrusionBusy||editingSectionSplitId||document.querySelector('dialog[open]')||moveTool?.active)return;chooseBody(id);bodyDisplay?.isolate([id]);};row.insertBefore(bodyColorButton(id,mesh,bodyStyle?.color),eye);
 if(missed)row.insertBefore(facePaintReviewButton(id,missed),eye);row.insertBefore(isolate,eye);
 const cylinderHinge=joints?.cylinderHinge;
 if(cylinderHinge){
 const edit=document.createElement('button');edit.type='button';edit.className='coil-body-edit';edit.textContent='再編集';edit.title='円柱ヒンジ蓋の寸法を再編集';edit.dataset.cylinderHingeId=cylinderHinge.id;edit.onclick=()=>selectFeature(cylinderHinge.id);row.append(edit);}row.insertBefore(bodyRenameButton(id),isolate);
 return {row,eye,isolate,mesh};
}
function reconcileBodyRows(splitStyles,facePaintEntries){
 const next=new Map(),byBody=bodyIndex(features).joints;
 const isolateDisabled=stage!=='model'||!!pendingExtrude||!!extrusionBusy||!!editingSectionSplitId;
 for(const [id,mesh] of meshes){
  const joints=byBody.get(id),missed=facePaintEntries.get(id)?.filter(face=>face?.unresolved).length;
  const title=bodyDisplayName(id),bodyStyle=splitStyles.get(id);
  const key=JSON.stringify([title,customBodyName(features,id),bodyStyle,missed,joints,
   mesh.userData.bodyAppearance,
   mesh.userData.qrText,volumeDisplayMeshes(mesh).map(part=>part.userData.volumeColor)]);
  let cached=bodyRowCache.get(id);
  if(cached?.mesh!==mesh||cached.key!==key){
   bodyRows.forget(cached);
   const jointTitle=jointBodyTitle(id,joints),text=jointTitle||(bodyStyle?title+' · '+bodyStyle.label:title);
   cached=bodyRows.create(id,text,mesh,row=>createBodyRow(row,id,mesh,bodyStyle,missed,joints,jointTitle),!joints&&!missed&&!mesh.userData.qrText);
   cached.key=key;
  }
  bodyRows.sync(cached,meshes.size,next.size);
  if(cached.eye){
   refreshTreeEye(cached.eye,printSupportController?.active?bodyDisplay.isVisible(id):mesh.visible);
   if(cached.isolate.disabled!==isolateDisabled)cached.isolate.disabled=isolateDisabled;
  }
  next.set(id,cached);
 }
 for(const [id,entry]of bodyRowCache)if(!next.has(id))bodyRows.forget(entry);
 bodyRowCache=next;
 windowTreeRows($('bodies'),next.size);
 setTreeRows($('bodies'),[...next.values()].map(item=>item.row));
}
function reconcileTimeline(){
 const shownSketchGroups=new Set(),next=new Map(),timeline=new Map();
 const openingGroups=new Set(features.filter(hasOpeningSketchSource).map(f=>f.groupId));
 features.forEach((f,i)=>{
  if(f.kind==='sketch'){
   if(shownSketchGroups.has(f.groupId))return;
   shownSketchGroups.add(f.groupId);
  }
  const id=f.id,groupId=f.kind==='sketch'?f.groupId:null;
  const symbol=f.kind==='plane'?'▱':f.kind==='sketch'?'╱':f.operation==='cut'?'⊖':f.mode==='thin'?'▣':'▰';
  const title=f.kind==='sketch'?'スケッチ'+f.groupNumber:`${i+1}. ${historyFeatureName(f)}`;
  const description=f.spec?.type==='organic'?'有機造形 · クリックで再編集':f.spec?.type==='surfaceRelief'?fmt(f.spec.distance)+' mm · クリックで再編集':f.surfaceProjection?'3D曲線 · '+f.surfaceProjection.paths.length+' 経路':f.kind==='referenceImage'?'下絵 · '+fmt(f.width)+' mm':f.kind==='plane'?'構築平面 · '+fmt(f.offset)+' mm':f.kind==='cadop'?(isSectionSplit(f)?'断面で分離 · クリックで再編集':f.spec?.type==='fillet'?'フィレット · R'+fmt(f.spec.radius)+' mm · '+(filletSuppressionState(f.spec)==='suppressed'?'解除中 · クリックで編集':filletSuppressionState(f.spec)==='partial'?'一部解除中 · クリックで編集':'クリックで編集'):f.spec?.type==='shell'?'シェル · 壁 '+fmt(f.spec.thickness)+' mm · クリックで再編集':f.spec?.type==='circular'?'円形状パターン · '+f.spec.count+'個 · クリックで再編集':f.spec?.type==='revolve'?'回転 · '+fmt(f.spec.angle)+'° · クリックで再編集':f.spec?.type==='pipe'?'パイプ · クリックで編集':f.spec?.type==='enclose'?'囲み・蓋 · クリックで編集':f.spec?.type==='coilJoint'?'コイル接合 · クリックで再編集':f.spec?.type==='slideLid'?'自動シェル・スライド蓋 · クリックで再編集':f.spec?.type==='cylinderHinge'?'円柱・一体ヒンジ蓋 · クリックで再編集':f.spec?.type==='ballJoint'?'球・受け・締め付けナット · クリックで再編集':f.spec?.type==='bossJoint'?'ボスと差し込み棒 · クリックで再編集':'CAD形状操作'):f.kind==='sketch'?`${profileNames[f.profile]} · スケッチ`:`${profileNames[f.profile]} · ${f.depth} mm${f.mode==='thin'?' / 壁 '+f.wall+' mm':''}${f.thinFloor?' / 底 '+f.thinFloor+' mm':''}`;
  const suppress=suppressibleMachining(f),opening=f.kind==='sketch'&&openingGroups.has(groupId);
  const key=JSON.stringify([symbol,title,description,groupId,f.kind,suppress,suppress&&machiningSuppressed(f),f.name,opening]);
  let cached=timelineRowCache.get(id);
  if(cached?.key!==key){
   const row=document.createElement('div');
   row.dataset.historyFeature=id;row.className='tree-row';
   const icon=document.createElement('span');icon.className='icon';icon.textContent=symbol;
   const btn=document.createElement('button');btn.className='row-label';
   const name=document.createElement('span');name.textContent=title;
   const sub=document.createElement('small');sub.textContent=description;
   btn.append(name,sub);
   btn.onclick=f.kind==='sketch'?()=>editSketchGroup(groupId):()=>selectFeature(id);
   row.append(icon,btn);
   if(suppress){
    const off=machiningSuppressed(f),button=document.createElement('button');
    button.type='button';button.className='coil-body-edit';
    button.dataset.machiningSuppression=id;
    button.textContent=off?'再適用':'一時解除';
    button.setAttribute('aria-label',f.name+'を'+button.textContent);
    button.onclick=()=>openMachiningHistory(id);
    if(off){
     row.dataset.machiningSuppressed='true';
     row.querySelector('small').textContent='一時解除中 · クリックで形状を比較';
     row.querySelector('.row-label').onclick=button.onclick;
    }
    row.append(button);
   }
   if(opening)row.append(openingSketchEditButton(groupId));
   cached={key,row};
  }
  cached.row.classList.toggle('selected',id===selected||id===editingSectionSplitId);
  annotateTime(cached.row,f);
  next.set(id,cached);timeline.set(id,cached.row);
 });
 timelineRowCache=next;
 windowTreeRows($('features'),next.size);
 if(historyOrganizer)historyOrganizer.refresh(timeline);else syncChildren($('features'),[...timeline.values()]);
}
function syncTreeActions(){
 $('undo').disabled=!past.length;$('redo').disabled=!future.length;$('export').disabled=!meshes.size;$('export-color-3mf').disabled=color3mfBusy||!exportBodyIds().length;const printable=features.some(f=>f.kind==='cadop'&&f.spec?.type==='enclose'&&f.spec.hinge&&f.outputs?.slice(0,2).every(o=>meshes.has(o.id)));$('export-enclosure').hidden=!printable;$('dirty').textContent=modified?'•':'';renderProjectSaveStatus();renderRegions();
}
function renderTree(visibilityOnly=false){
 window.dispatchEvent(new Event('forma-design-change'));
 requestViewportRender();
 updatePrintCopyActions();
 printSupportController?.syncSavedExport();
 if(visibilityOnly===true&&meshes.size===bodyRowCache.size&&[...meshes].every(([id,mesh])=>bodyRowCache.get(id)?.mesh===mesh)){
  for(const [id,{eye,mesh}] of bodyRowCache)if(eye)refreshTreeEye(eye,printSupportController?.active?bodyDisplay.isVisible(id):mesh.visible);
  syncTreeActions();return;
 }
 const splitStyles=sectionBodyStyles(editingSectionSplitId?features.slice(0,features.findIndex(f=>f.id===editingSectionSplitId)):features);
 const facePaintEntries=faceColorsByBody(features);
 renderSketchGroups();
 reconcileSketchObjects(sketchGroup,features,selected,(feature,color)=>{
  const geometry=makeSketchGeometry(feature);
  if(feature.profile!=='point')return sketchLine(geometry,{color,construction:!!feature.construction,planeNormal:basisFor(feature).n});
  // Render points above the wide sketch strokes, including the selection highlight.
  const point=new THREE.Points(geometry,sketchPointMaterial());
  point.renderOrder=9.5;return point;
 },disposeObject);
 const hasSectionColor=[...meshes.keys()].some(id=>splitStyles.get(id)?.color!==undefined),colorToggle=$('reset-section-colors');colorToggle.hidden=![...meshes.keys()].some(id=>splitStyles.has(id));colorToggle.textContent=hasSectionColor?'色分け ON':'色分け OFF';colorToggle.setAttribute('aria-pressed',String(hasSectionColor));colorToggle.title=hasSectionColor?'断面分離の色分けを通常のボディ色に戻す':'断面分離の青・オレンジの色分けを表示する';$('reset-section-colors').disabled=stage!=='model'||pendingExtrude||extrusionBusy||!!editingSectionSplitId;$('body-count').textContent=meshes.size;$('feature-count').textContent=features.length;
 reconcileBodyRows(splitStyles,facePaintEntries);
 reconcileTimeline();
 syncTreeActions();
}
$('reset-section-colors').onclick=()=>{
 if(stage!=='model'||pendingExtrude||extrusionBusy||editingSectionSplitId||$('tools-dialog').open||moveTool?.active){notify('編集中の操作を終了してから色を戻してください。');return;}
 const styles=sectionBodyStyles(features);if(![...meshes.keys()].some(id=>styles.has(id)))return;const colorize=![...meshes.keys()].some(id=>styles.get(id)?.color!==undefined);
 past.push(historySnapshot());if(past.length>40)past.shift();future=[];
 features=features.map(f=>isSectionSplit(f)?{...f,spec:{...f.spec,colorize}}:f);
 const nextStyles=sectionBodyStyles(features);sectionControl?.beforeModelChange();for(const [id,mesh] of meshes){const splitColor=nextStyles.get(id)?.color,appearance=mesh.userData.bodyAppearance;displayBodyColor(mesh,appearance,splitColor);}
 modified=true;sectionControl?.refresh();renderTree();notify(colorize?'断面で分離したボディの色分けを表示しました。':'断面で分離したボディの色を通常の色に戻しました。');
};
const filletVisual=createFilletVisualPreview({scene,meshes,host,getFeatures:()=>features,getOverlays:()=>[regionGroup,sketchGroup,bodySelectionHighlight]});
const filletPreviewWorker=new KernelClient();let filletPreviewResult=null;
function clearFilletPreview(closing=false){if(closing||filletPreviewWorker.pending.size)filletPreviewWorker.reset();filletPreviewResult=null;filletVisual.clearPreview();}
const filletHistory=appEditor('フィレットの編集',()=>import('./fillet-history.js'),({createFilletHistoryDialog})=>createFilletHistoryDialog({onOpen:feature=>restoreDimensionBinding('fillet.radius',feature.dimensionLinks?.radius),getRadiusLink:radius=>machiningDimensionLinks({type:'fillet',radius})?.radius,getFeatures:()=>features,bodyName:bodyDisplayName,cancel:()=>kernelClient.reset(),clearPreview:clearFilletPreview,highlight:(id,bodyId)=>filletVisual.highlight(id,bodyId),preview:async(change,isCurrent,onProgress)=>{
 const result=await filletPreviewWorker.run(change.features,{type:'replay',before:change.before,start:change.start},{onProgress});
 if(!isCurrent())return;
 filletVisual.show(result.features,change.radius);filletPreviewResult={before:change.before,id:change.id,radius:change.radius,result};
},apply:async(change,isCurrent,onProgress)=>{
 const request=toolCancelRevision,cancel=()=>kernelClient.reset();pendingKernelCancel=cancel;
 try{
  const cached=filletPreviewResult,result=change.action==='radius'&&cached?.before===change.before&&cached.id===change.id&&cached.radius===change.radius&&JSON.stringify(cached.result.features[change.start].dimensionLinks)===JSON.stringify(change.features[change.start].dimensionLinks)?cached.result:await kernelClient.run(change.features,{type:'replay',before:change.before,start:change.start},{onProgress});
  if(features!==change.before||request!==toolCancelRevision||!isCurrent())throw Error('モデルが変更されました。フィレット工程を選び直してください');
  clearFilletPreview();filletVisual.clearHighlight();await checkDesignChange(result.features,namedDimensions,isCurrent);setProject(result.features);selected=null;stage='model';dropPreview();syncFields();notify(change.action==='radius'?'フィレットの半径を '+fmt(change.radius)+' mm に変更しました':change.action==='batch'?change.count+' 工程のフィレットをまとめて'+(change.suppressed?'解除':'再適用')+'しました':change.suppressed?'フィレットを解除しました。丸める前の形状に戻しました':'フィレットを再適用しました');
 }finally{if(pendingKernelCancel===cancel)pendingKernelCancel=null;}
}}));
const bodyFilletList=createBodyFilletList({getFeatures:()=>features,bodyName:bodyDisplayName,onHighlight:(id,bodyId)=>filletVisual.highlight(id,bodyId),onEdit:(id,bodyId)=>selectFeature(id,0,bodyId)});
const machiningHistoryWorker=new KernelClient();
const machiningHistory=appEditor('加工履歴の編集',()=>import('./machining-history-dialog.js'),({createMachiningHistoryDialog})=>createMachiningHistoryDialog({
 getFeatures:()=>features,
 replay:(change,onProgress)=>machiningHistoryWorker.run(change.features,{type:'replay',before:change.before,start:change.start},{onProgress}),
 cancel:()=>machiningHistoryWorker.reset(),
 showPreview:next=>filletVisual.show(next),
 clearPreview:()=>filletVisual.clearPreview(),
 async commit(next,off,valid){
  await checkDesignChange(next,namedDimensions,valid);setProject(next);selected=null;stage='model';syncFields();
  notify(off?'工程を一時解除しました':'工程を再適用しました');
 }
}));
function openMachiningHistory(id){
 if(stage!=='model'||pendingExtrude||extrusionBusy||holeActive||moveTool?.active||document.querySelector('dialog[open]')){
  notify('編集中の操作を終了してから、履歴の形状を比較してください');return;
 }
 bodyDisplay?.stopExploded();
 dropPreview();
 filletVisual.clearHighlight();
 void machiningHistory.open(id);
}
const selectedThreadSurface=()=>!selectedFace&&selectedSurface?.radius>0&&meshes.get(selectedSurface.bodyId)?.visible?selectedSurface:null;
function placeFastener(diameter,outsideRadius){
 const bounds=new THREE.Box3();
 for(const mesh of meshes.values())bounds.expandByObject(mesh);
 if(bounds.isEmpty())return [0,0,0];
 return [bounds.max.x+Math.max(5,diameter/2)+outsideRadius,bounds.getCenter(new THREE.Vector3()).y,0];
}
// Commands can be opened from the toolbar or from an existing history item.
// Reuse one editor for both paths, without building hidden forms on startup.

const freeScrewController=appEditor('ねじ部品',()=>import('./free-screw-dialog.js'),({createFreeScrewDialog})=>createFreeScrewDialog({
 kernel:new KernelClient(),scene,host,getFeatures:()=>features,getBody:id=>meshes.get(id),notify,
 canMakePocket:()=>[...meshes.values()].some(mesh=>mesh.visible),openPocket:source=>openNutPocket(source),
 place:settings=>placeFastener(settings.diameter,screwHeadOutsideRadius(settings)),
 placeNut:settings=>placeFastener(settings.diameter,(settings.diameter+2*settings.wall)/Math.sqrt(3)),
 fit(box){
  const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);
  if(center)resetViewControls(center,controls.enabled);
 },
 async apply(spec,result,editing,original,isCurrent,kernel,onProgress){
  const name='ねじ '+(spec.designation??'M'+spec.diameter)+' × '+spec.length;
  const part={...editing,kind:'cadop',id:spec.id,name,spec,...result};
  if(spec.nut)part.bodyNames={[spec.nut.id]:'ナット',...part.bodyNames};
  else if(editing?.spec.nut){
   if(part.bodyNames){part.bodyNames={...part.bodyNames};delete part.bodyNames[editing.spec.nut.id];}
   delete part.analysis;
  }
  let next;
  if(editing){
   const index=original.findIndex(feature=>feature.id===editing.id);
   if(index<0)throw Error('編集するねじが見つかりません');
   next=original.slice();next[index]=part;
   if(index+1<next.length){
    next=(await kernel.run(next,{type:'replay',before:original,start:index+1,refreshStart:true},{onProgress})).features;
   }
  }else next=[...original,part];
  if(!isCurrent())return;
  await checkDesignChange(next,namedDimensions,isCurrent);setProject(next);selected=null;stage='model';syncFields();
 }
}));
function openFreeScrew(feature=null,bolt=null){
 if(extrusionBusy||moveTool?.active||document.querySelector('dialog[open]:not(#tools-dialog)')){
  notify('編集中の操作を終了してからねじを作成してください');return;
 }
 if($('tools-dialog').open)$('tools-dialog').close();
 if(editingSectionSplitId)sectionControl.cancel();
 bodyDisplay?.stopExploded();finishSketch(false);cancelHole();closeSolidFaceMenu();
 selected=null;pendingExtrude=false;stage='model';dropPreview();syncFields();
 freeScrewController.open(feature,bolt);
}
function openScrewIfUnselected(type){
 if(type!=='thread'||selectedThreadSurface())return false;
 openFreeScrew();return true;
}
function openNutPocket(source,feature=null){
 if(extrusionBusy||moveTool?.active||document.querySelector('dialog[open]')){
  notify('編集中の操作を終了してから六角ナットの埋め込み穴を開いてください');return;
 }
 bodyDisplay?.stopExploded();sectionControl?.cancel();finishSketch(false);cancelHole();dropPreview();closeSolidFaceMenu();
 selectionPicker?.close();clearFaceSelection();clearEdgeSelection();$('measurement').hidden=true;
 nutPocketController.open(source,feature);
}
function filletInspectionOpen(){
 return !!extrusionJoinInspection||!!($('body-fillet-dialog')?.open||$('fillet-history-dialog')?.open||$('machining-history-dialog')?.open||$('free-screw-dialog')?.open);
}
// History previews leave the viewport interactive and keep editing commands blocked.
document.addEventListener('click',e=>{if((!filletInspectionOpen()&&!nutPocketController?.active)||(nutPocketController?.active&&e.target.closest('#snap-controls'))||e.target.closest('#production-precheck,#forma-manual,#manual-coach,button[data-manual],#body-fillet-dialog,#fillet-history-dialog,#machining-history-dialog,#free-screw-dialog,#nut-pocket-dialog,#extrusion-join-confirm,.view-cube,#canvas-host,#fit,#fit-selection,#redraw-view,#grid-toggle,#edges-toggle'))return;e.preventDefault();e.stopImmediatePropagation();},{capture:true});
function selectFeature(id,edgeIndex=0,filletBodyId=null){if(sketchSelectionLocked(features.find(f=>f.id===id))){notify('このスケッチは選択ロック中です。');return;}formTool?.close();++legacyUIRevision;if(editingCircularId){$('tools-dialog').close();clearCircularEdit();}if(editingRevolve){$('tools-dialog').close();clearRevolveEdit();}patternCenter=null;editingShellId=editingPipeId=editingEncloseId=editingCoilJointId=null;printQuality?.close();bodyDisplay?.stopExploded();if(editingSectionSplitId)sectionControl.cancel();$('center-pattern').hidden=true;clearEdgeSelection();selectedSurface=null;selectedFace=null;chosenRegion=null;pendingExtrude=false;finishSketch(false);selected=id;const f=features.find(f=>f.id===id);if(!f)return;const enteringSketch=f.kind==='sketch'&&(stage!=='sketch'||enteredSketchNumber!==f.groupNumber||editingSketchGroup!==f.groupId);workspaceImprovements?.history.open(id);if(f.spec?.type==='surfaceRelief'){selected=null;stage='model';syncFields();openSurfaceRelief(f.spec,f);return;}if(f.surfaceProjection){selected=null;stage='model';syncFields();showSurfaceSketch(f);return;}if(f.kind==='referenceImage'){selected=null;stage='model';syncFields();imageReferences.open(f.id);return;}if(f.kind==='plane'){chooseConstructionPlane(f);return;}if(f.kind==='cadop'){stage='model';selected=null;syncFields();if(f.spec?.type==='linkedCopy'){linkedCopies.open(f.spec.id);return;}if(f.spec?.type==='tSlotFrame'){tSlotFrameController.open(f.spec.target,f);return;}if(f.spec?.type==='organic'){openOrganicTool(f);return;}if(f.spec?.type==='form'){openFormTool(f);return;}if(isSectionSplit(f)){openSectionSplitEdit(f.id);return;}if(['storageTray','dovetail','offsetHinge','motionSetup','ratchet'].includes(f.spec?.type)){partWorkshop.open(f.spec.type,[],f);return;}if(f.spec?.type==='assemblyMate'){assemblyController.open(f);return;}if(f.spec?.type==='assemblyRelease'){assemblyController.open();return;}if(f.spec?.type==='reinforcementRibLayout'){getRibAutoLayout().open(f);return;}if(f.spec?.type==='reinforcementRibSupport'){getReinforcementRib().open(f.spec.target,f);return;}if(f.spec?.type==='printSupport'){getPrintSupport().open(f.spec.target,f);return;}if(['printLayout','printLayoutPlan'].includes(f.spec?.type)){printLayoutController.open(f);return;}if(f.spec?.type==='snapLid'){snapLidController.open(f);return;}if(f.spec?.type==='slideLid'){slideLidController.open(f);return;}if(f.spec?.type==='cylinderHinge'){cylinderHingeController.open(f);return;}if(f.spec?.type==='freeScrew'){openFreeScrew(f);return;}if(f.spec?.type==='nutPocket'){openNutPocket(f.spec.sourceBody,f);return;}if(f.spec?.type==='threadMate'){threadMateController.open(f.spec.target,f);return;}if(f.spec?.type==='ballJoint'){ballJointController.open(f);return;}if(f.spec?.type==='qrCode'){qrCodeController.open(f.spec,f);return;}if(f.spec?.type==='simpleBoss'){simpleBossController.open(f.spec,f);return;}if(f.spec?.type==='bossJoint'){bossJointController.open(f);return;}if(f.spec?.type==='honeycomb'){honeycombController.open(f.spec.target,f);return;}if(f.spec?.type==='svgWrap'){svgWrapController.open(null,f);return;}if(f.spec?.type==='fillet'){filletHistory.open(f.id,filletBodyId);return;}if(f.spec?.type==='shell'){openShellEdit(f.id);return;}if(f.spec?.type==='circular'){backgroundUI(()=>openCircularEdit(f.id));return;}if(f.spec?.type==='revolve'){backgroundUI(()=>openRevolveEdit(f.id));return;}if(f.spec?.type==='pipe'){backgroundUI(()=>openPipeEdit(f.id));return;}if(f.spec?.type==='enclose'){backgroundUI(()=>openEncloseEdit(f.id));return;}if(f.spec?.type==='coilJoint'){backgroundUI(()=>openCoilJointEdit(f.id));return;}notify(f.name+'：元に戻す、またはボディを選んで次の操作を行えます');return;}stage=f.kind==='sketch'?'sketch':'extrusion';if(f.kind==='sketch'){activeSketchGroup=f.groupId;editingSketchGroup=f.groupId;notifySketchEntered(f.groupNumber);}else enteredSketchNumber=null;fillForm(f);if(enteringSketch)viewSketchGroup(f);renderTree();showMeasurement(f,edgeIndex);}
async function commitToolChange(after,isCurrent){
 await checkDesignChange(after,namedDimensions,isCurrent);
 setProject(after);
}
async function checkDesignChange(after,values=namedDimensions,stillCurrent=()=>true){
 const before=features,token=projectDocumentRevision,oldValues=namedDimensions;
 const minWall=getPrintProfile().minWall;
 const current=()=>token===projectDocumentRevision&&features===before&&oldValues===namedDimensions&&stillCurrent();
 const needsCheck=hasGuards()||hasLimits()||after.some(f=>['enclose','shell','form'].includes(f.spec?.type)||f.kind==='extrusion'&&f.mode==='thin');
 if(needsCheck){
  const {beforeDimensionChange}=await import('./dimension-precheck.js');
  if(!current()||!await beforeDimensionChange({before,after,values,oldValues,minWall,current}))
   throw Object.assign(Error('変更は確定していません。寸法を見直してください。'),{code:'cancelled'});
 }
 if(!current())throw Object.assign(Error('編集中の設計か操作が変わりました。'),{code:'cancelled'});
 markGuardCheck(before,after);
}
function setProject(next,{record=true,extruded=[],inheritConstraints=true,keepTextEditor=false,dimensions=namedDimensions,rules,progressive=false,opening=false,openingMeshes,openingBodies,displayStream}={}){
 const beforeProject=features,historyInput=opening?next:features;
 if(record&&!opening)checkMates(next,features);
 if(record&&!opening&&hasGuards())validateProtectedEdit(features,next);
 // Synchronous primitive builds never pass through the kernel worker. Only
 // charge the current extrusion, and commit the sample after validation.
 const times=record&&extruded.length?new Map():null;
 const onExtrusion=times?(f,ms)=>times.set(f.id,ms):undefined;
 validateSolidBoundaryLinks(next);guardSolidBoundaryEdits(next,historyInput);partWorkshop?.close();if(inheritConstraints){next=inheritSketchConstraintSwitch(next,features);next=inheritBodyNames(inheritBodyColors(next,features),features);}next=reconcileSketchConstraints(next,historyInput);const constrained=solveSketchConstraints(next,{before:historyInput}),constraintStart=earliestSketchChange(next,constrained);if(constraintStart<next.length&&next.slice(constraintStart+1).some(f=>['cadop','extrusion'].includes(f.kind)))throw Error('拘束により他の線も変わります。スケッチ拘束の画面から変更するか、スケッチを再編集してください');next=constrained;for(const f of next)if(f.kind==='sketch')validateFeature(f);if(!keepTextEditor)textSketchController?.close();sketchMoveTool?.cancel();closeSolidFaceMenu();next=hideExtrudedSketches(inheritSketchHistoryGroups(assignSketchGroups(next,opening?[]:features)),extruded);selectedRegions=[];patternCenter=null;if(next.length>150)throw Error('工程数は150までです');selectedFace=null;selectedBody=null;selectedSurface=null;clearEdgeSelection();if(!needsBackgroundSketchAnalysis(next))findRegions(next,localSketchReuse);const added=next.at(-1),verifyCut=record&&next.length>features.length&&added?.operation==='cut'&&!added.cadResult;const generated=openingBodies?.take(next)||rebuildDisplay(next,record||inheritConstraints,verifyCut?added.target:undefined,openingMeshes?.ids,onExtrusion);if(verifyCut){const before=meshes.get(added.target),after=generated.get(added.target);if(before&&after&&volume(before.geometry)-volume(after.geometry)<=Math.max(1e-6,volume(before.geometry)*1e-8))throw Error('切り取り形状がボディと重なっていません。対象ボディ・方向・深さを確認してください');}if(record){past.push(historySnapshot());if(past.length>40)past.shift();future=[];}$('center-pattern').hidden=true;$('measurement').hidden=true;filletGridReference.clear();next=remapBodyFaceColors(next,generated,inheritConstraints?meshes:null);features=record?restoreHistory(next,features):ownedProjectCopy(next,openingMeshes);namedDimensions=dimensions;if(rules!==undefined)setDimensionRules(rules);renderBodies(generated,{progressive,displayStream});modified=!opening;
 if(times)for(const f of extruded)if(times.has(f.id))rememberDuration({id:f.id,type:'extrusion',ms:times.get(f.id)});
 renderTree();
 solidContinuation?.committed(beforeProject,record);
}
function applyFeature(){assertExtrusionReady();resolveAutoCut();assertExtrusionReady();if(stage==='extrusion'&&!selected)return applyCADExtrusion();if(stage==='extrusion'&&!selected&&selectedRegions.length>1){const batch=regionExtrusions(current(),selectedRegions,$('viewport-combine').value==='join');for(const f of batch)validateFeature(f);setProject([...features,...batch],{extruded:batch});finishExtrusionCommand(batch[0]);return {ids:batch.map(f=>f.id),bodies:meshes.size};}if(selected&&features.slice(features.findIndex(f=>f.id===selected)+1).some(f=>f.kind==='cadop'))throw Error('後続のCAD操作があります。元に戻してから寸法を変更してください');if(stage==='model'||pendingExtrude)throw Error('閉じた領域を選択してください');const f=current();validateFeature(f);if(features.length>=150&&!selected)throw Error('工程数は150までです。');const next=copyHistoryForEdit(features);let boundaryFill=null;if(selected)next[next.findIndex(x=>x.id===selected)]=f;else{const copies=drawingLineCopies(f);for(const [index,item] of copies.entries()){if(index){item.id=crypto.randomUUID();validateFeature(item);}next.push(item);}if(f.kind==='sketch'){boundaryFill=solidBoundaryFill?.complete(f);if(boundaryFill)next.push(...boundaryFill.added);}}setProject(next,{extruded:f.kind==='extrusion'?[f]:[]});finishSketch(false);selected=f.id;draftTouched=false;renderTree();$('editor-title').textContent='工程を編集';$('apply').textContent='変更を適用';$('delete').hidden=false;dropPreview();syncFields();dropPreview();$('status').textContent=stage==='sketch'?'スケッチを確定しました。押し出しを選ぶと立体化できます。':'形状を更新しました';if(f.kind==='extrusion'){finishExtrusionCommand(f);}else notify($('status').textContent);return {id:f.id,bodies:meshes.size,boundaryFill};}
$('editor').addEventListener('submit',async e=>{e.preventDefault();try{if(selected)await applyHistoryEdit();else if(stage==='sketch')await completeSketch();else await applyFeature();}catch(err){$('error').textContent=appErrorMessage(err);}});
async function applyHistoryEdit({isCurrent=()=>true}={}){
 assertExtrusionReady();const original=features;let index=features.findIndex(f=>f.id===selected);if(index<0)return applyFeature();
 const f=current();validateFeature(f);let next=copyHistoryForEdit(features);next[index]=f;next=solveSketchConstraints(next,{before:original});index=Math.min(index,earliestSketchChange(original,next));
 $('apply').disabled=true;$('error').textContent='後続の工程を再計算しています…';
 try{
  // A cached single extrusion can be correct for its own body but stale
  // for an earlier or later dependent, even when the driver is last.
  const coupled=followMates(next,original).start<next.length;
  const ready=f.kind==='extrusion'&&f.operation==='join'?await prepareExtrusionCommit(original,[f],{editingId:selected,input:original.slice(0,index),isCurrent}):extrusionResultCache.get(original,[f],selected);if(f.kind==='extrusion'&&f.operation==='join'&&!ready)return;
  if(ready&&!coupled)next[index]=ready.features[0];
  if(coupled||!(f.kind==='extrusion'&&f.operation==='join'))host.dataset.extrusionPreparedReused=String(!!ready&&!coupled);
  const result=coupled?await kernelClient.run(next,{type:'replay',before:original,start:index}):ready?.projectFeatures?{features:ready.projectFeatures}:ready?(index+1<next.length?await kernelClient.run(next,{type:'replay',before:original,start:index+1,refreshStart:true}):{features:next}):next.slice(index).some(f=>f.solidBoundaryLink?.enabled||f.offsetLink||(f.kind==='cadop'&&f.spec)||(f.kind==='extrusion'&&(f.operation!=='new'||f.thinFloor||f.capHoles||f.holesOnly||f.barrier||f.untilSolid||f.overlapOnly||f.taperAngle||f.cadResult)))?await kernelClient.run(next,{type:'replay',before:original,start:index}):{features:replayHistory(original,next,index)};if(features!==original||!isCurrent())throw Error('計算中にモデルが変更されました。もう一度適用してください');await checkDesignChange(result.features,namedDimensions,isCurrent);setProject(result.features,{extruded:f.kind==='extrusion'?[f]:[]});selected=f.id;finishSketch(false);draftTouched=false;if(channelParameters(f))fillForm(features.find(item=>item.id===f.id));dropPreview();renderTree();syncFields();$('error').textContent='';if(f.kind==='extrusion'){finishExtrusionCommand(f);}else notify('スケッチ・立体・後続工程を更新しました');}finally{$('apply').disabled=stage==='model';syncExtrusionConfirm();}
}
function autoCutEnabled(){return stage==='extrusion'&&!selected&&!pendingExtrude&&pendingOperation!=='cut'&&!extrusionManualOperation&&!gapFillControls.region&&!$('barrier').checked&&!$('until-solid').checked&&!$('overlap-only').checked&&!$('unextruded-only').checked&&meshes.size>0;}
function needsAutoCut(){const distance=Math.abs(depthValue());return distance>=.1&&distance<=10000&&autoCutEnabled();}
function cancelAutoCut(){
 if(autoCutFrame!==null){cancelAnimationFrame(autoCutFrame);autoCutFrame=null;}
 autoCutProbe.cancel();autoCutPending=false;delete host.dataset.autoCutPending;
}
function queueAutoCut(){
 if(autoCutFrame===null)autoCutFrame=requestAnimationFrame(()=>{autoCutFrame=null;resolveAutoCut();});
}
function resolveAutoCut(){
 if(!needsAutoCut()){cancelAutoCut();syncExtrusionConfirm();return;}
 const feature=current(),model=features,revision=autoCutRevision,source=regionPayload?.cadFace?.bodyId||regionPayload?.bodyId||regionPayload?.gridSourceBodyId||selectedFace?.bodyId;
 const apply=matches=>{autoCutPending=false;delete host.dataset.autoCutPending;const preferred=matches.some(item=>item.id===source)?source:matches[0]?.id||source,next=matches.length?'cut':extrusionDefaultOperation;let changed=false;if($('operation').value!==next){$('operation').value=next;updateTargets();changed=true;}if(preferred&&['cut','join'].includes(next)&&![ALL_BODIES_TARGET,SELECTED_BODIES_TARGET].includes($('target').value)&&$('target').value!==preferred){$('target').value=preferred;changed=true;}if(changed)syncFields();else syncExtrusionConfirm();};
 const visibleIds=[...meshes].filter(([,mesh])=>mesh.visible).map(([id])=>id);
 const known=extrusionCutCandidates(feature,source,visibleIds).matches??autoCutProbe.read(model,feature,source,meshes);
 if(known){apply(known);return;}
 // Keep the worker warm during drag. Once it finishes, probe the latest input.
 if(autoCutProbe.pending)return;
 autoCutPending=true;host.dataset.autoCutPending='true';syncExtrusionConfirm();
 autoCutProbe.run(model,feature,meshes,source).then(matches=>{
  if(features===model&&revision===autoCutRevision&&needsAutoCut())apply(matches);
 }).catch(error=>{
  if(features!==model||revision!==autoCutRevision||!needsAutoCut()||error.code==='cancelled')return;
  cancelAutoCut();setExtrusionAssessment('invalid','重なりの確認を完了できませんでした。操作を手動で選択してください');
 }).finally(()=>{if(autoCutPending&&revision!==autoCutRevision&&needsAutoCut())queueAutoCut();});
}
function scheduleAutoCut(){
 ++autoCutRevision;
 if(!needsAutoCut()){
  cancelAutoCut();
  if(depthValue()===0&&autoCutEnabled()&&$('operation').value!==extrusionDefaultOperation){$('operation').value=extrusionDefaultOperation;updateTargets();}
 }else{
  autoCutPending=true;host.dataset.autoCutPending='true';queueAutoCut();
 }
 syncExtrusionConfirm();
}for(const k of [...settings,'name'])$(k).addEventListener('input',()=>{
 if(k==='operation'&&stage==='extrusion'&&$('operation').value==='newHoles'&&holesOnlySelectionProblem()){extrusionManualOperation=true;syncFields({reuseExtrusionPreview:true});return;}
 draftTouched=true;
 if(k==='depth'){extrusionEndPlane=null;if($('extrusion-direction').value==='symmetric'&&depthValue()<0)displayDepth(Math.abs(depthValue()));if(!depthInputInternal)preciseDepth=null;contactAutoDepth=false;const value=depthValue();if($('until-solid').checked&&contactDistanceLimit&&Math.sign(value)===Math.sign(contactDistanceLimit)&&Math.abs(value)>Math.abs(contactDistanceLimit))displayDepth(contactDistanceLimit);}else{contactAutoDepth=false;contactDistanceLimit=null;}
 if(sketch&&['plane','x','y','z'].includes(k))finishSketch(false);
 if(k==='depth'&&pendingOperation==='cut'&&$('operation').value==='cut'&&depthValue()>0){
  const target=meshes.get($('target').value),r=regionPayload;
  if(target&&r){const center=new THREE.Box3().setFromObject(target).getCenter(new THREE.Vector3());if(center.dot(basisFor(r).n)<r.offset)displayDepth(-depthValue());}
 }
 if(k==='depth'||k==='taperAngle')scheduleAutoCut();
 if(k==='operation')updateTargets();
 syncFields();
});
for(const id of ['operation','target'])$(id).addEventListener('change',()=>{if(stage==='extrusion'){extrusionManualOperation=true;cancelAutoCut();syncViewportOperation();}});

document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;syncFields();});
function pickingSolidExtrusionProfile(){return stage==='model'&&pendingExtrude&&mode==='solid';}
function pickProfileRegion(event){
 if(!regionGroup.children.some(m=>m.userData.region))return null;
 const rect=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2);raycaster.setFromCamera(pointer,camera);
 return sketchRegionHit(raycaster.intersectObjects(regionGroup.children.filter(m=>m.userData.region),false),pickBodies(raycaster,meshes)[0],{whole:event.altKey,throughBody:pickingSolidExtrusionProfile()});
}
let hoveredRegionMesh=null,regionHoverStyle=null,regionHoverTime=0;
const regionHoverLabel=document.createElement('div');regionHoverLabel.id='region-hover-label';regionHoverLabel.hidden=true;regionHoverLabel.setAttribute('role','status');regionHoverLabel.style.cssText='position:absolute;z-index:12;pointer-events:none;padding:6px 10px;border-radius:6px;background:#173447;color:#fff;font-size:12px;box-shadow:0 2px 8px #0003';host.append(regionHoverLabel);
function clearRegionHover(){
 if(hoveredRegionMesh&&regionHoverStyle){const material=hoveredRegionMesh.material;material.color.setHex(regionHoverStyle.color);material.opacity=regionHoverStyle.opacity;material.depthTest=regionHoverStyle.depthTest;}
 hoveredRegionMesh=null;regionHoverStyle=null;if(!regionHoverLabel.hidden)regionHoverLabel.hidden=true;delete host.dataset.hoverRegion;delete host.dataset.hoverRegionSide;
}
function updateRegionHover(event){
 const command=$('tools-dialog').open?$('cad-command').value:null;
 if(sketch||holeActive||moveTool?.active||extrusionDrag||shiftOrbit||event.buttons||selectionMode!=='auto'&&!command&&!pickingSolidExtrusionProfile()||command&&!['revolve','loft','sketchOffset'].includes(command)||command==='revolve'&&revolvePicking!=='profile'){clearRegionHover();return;}
 if(performance.now()-regionHoverTime<40)return;regionHoverTime=performance.now();
 const hit=pickProfileRegion(event),mesh=hit?.object;
 if(mesh!==hoveredRegionMesh){clearRegionHover();if(mesh){const material=mesh.material;hoveredRegionMesh=mesh;regionHoverStyle={color:material.color.getHex(),opacity:material.opacity,depthTest:material.depthTest};material.color.setHex(0xffbe4f);material.opacity=.48;}}
 if(!hit)return;
 mesh.material.depthTest=regionHoverStyle.depthTest&&!hit.occluded;
 hoverEdge=null;host.style.cursor='pointer';host.dataset.hoverRegion=hit.region.id;host.dataset.hoverRegionSide=hit.region.overlapSource?(hit.region.partitionSide||'inside'):'whole';
 regionHoverLabel.textContent=(hit.region.overlapSource?partitionLabel(hit.region):'スケッチ領域')+' · '+fmt(hit.region.area)+' mm²'+(event.altKey?'（全体）':'');regionHoverLabel.hidden=false;
 const rect=host.getBoundingClientRect();regionHoverLabel.style.left=Math.max(8,Math.min(host.clientWidth-regionHoverLabel.offsetWidth-8,event.clientX-rect.left+14))+'px';regionHoverLabel.style.top=Math.max(8,Math.min(host.clientHeight-regionHoverLabel.offsetHeight-8,event.clientY-rect.top+14))+'px';
}
function renderRegions(){
 requestViewportRender();
 const analysisRevision=++regionAnalysisRevision,input=visibleSketchFeatures(),visibleForAnalysis=[...meshes.values()].filter(m=>m.visible),heavy=needsBackgroundSketchAnalysis(input)||input.some(f=>f.kind==='sketch')&&visibleForAnalysis.reduce((n,m)=>n+(m.geometry.index?.count||m.geometry.attributes.position.count),0)>15000;
 const analyzed=heavy?backgroundRegions.read(input,meshes):null;
 clearRegionHover();
 for(const c of [...regionGroup.children])disposeObject(c);
 if(heavy&&!analyzed){regionList=[];chosenRegion=null;selectedRegions=[];$('region-count').textContent='解析中…';host.dataset.sketchRegionAnalysis='calculating';backgroundRegions.run(input,meshes,features).then(()=>{if(analysisRevision===regionAnalysisRevision)renderRegions();}).catch(error=>{if(analysisRevision!==regionAnalysisRevision||error.code==='cancelled')return;host.dataset.sketchRegionAnalysis='error';$('region-count').textContent='解析を中断';$('error').textContent=error.message;$('sketch-analysis-retry').hidden=false;});return;}
 if(!heavy)backgroundRegions.cancel();host.dataset.sketchRegionAnalysis='ready';$('sketch-analysis-retry').hidden=true;
 try{regionList=analyzed?analyzed.regions:findRegions(input,localSketchReuse);}catch(e){$('error').textContent=appErrorMessage(e);regionList=[];}
 const signature=regionList.map(r=>r.id).join('|');
 const bodySignature=analyzed||!regionList.length?null:visibleForAnalysis.map(m=>{
  m.updateWorldMatrix(true,false);
  return sketchMeshStamp(m);
 }).join('|');
 if(analyzed||!sketchOverlapCache||sketchOverlapCache.features!==features||
    sketchOverlapCache.signature!==signature||sketchOverlapCache.bodySignature!==bodySignature){
  const regions=analyzed?analyzed.overlap:sketchSolidOverlapRegions(regionList,visibleForAnalysis,{includeOutside:true,reuse:localSketchReuse});
  sketchOverlapCache={features,signature,bodySignature,regions};
 }
 const overlapRegions=sketchOverlapCache.regions;
 if(chosenRegion)chosenRegion=selectedRegions.find(r=>r.id===chosenRegion.id)||regionList.find(r=>r.id===chosenRegion.id)||overlapRegions.find(r=>r.id===chosenRegion.id)||null;
 $('region-count').textContent=regionList.length;
 for(const p of features.filter(f=>f.kind==='plane')){const g=new THREE.PlaneGeometry(OFFSET_PLANE_SIZE,OFFSET_PLANE_SIZE),b=basisFor(p),m=new THREE.Matrix4().makeBasis(b.u,b.v,b.n);g.applyMatrix4(m);g.translate(...(p.anchor||b.n.clone().multiplyScalar(p.offset).toArray()));const plane=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xe4a046,transparent:true,opacity:OFFSET_PLANE_OPACITY,side:THREE.DoubleSide,depthWrite:false}));plane.userData.constructionPlane=true;plane.userData.planeId=p.id;plane.visible=$('construction-visible').checked;regionGroup.add(plane);}
 host.dataset.overlapRegionCount=String(overlapRegions.length);
 for(const r of [...regionList,...overlapRegions,...selectedRegions.filter(s=>(s.offsetGenerated||s.rimWidth)&&!regionList.some(r=>r.id===s.id))]){const active=chosenRegion?.id===r.id||selectedRegions.some(s=>s.id===r.id);const savedFace=analyzed?.faces.find(f=>f.id===r.id),geometry=savedFace?new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(savedFace.positions,3)):regionFaceGeometry(r);if(savedFace?.indices)geometry.setIndex(Array.from(savedFace.indices));const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:active?0x3868ad:r.overlapSource?0x159eac:0x2f9ede,transparent:true,opacity:active?.55:r.overlapSource?.24:.16,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));mesh.userData.region=r;mesh.renderOrder=r.overlapSource?2:1;regionGroup.add(mesh);}
}
const regionRetry=document.createElement('button');regionRetry.id='sketch-analysis-retry';regionRetry.type='button';regionRetry.textContent='プレビューを再試行';regionRetry.hidden=true;regionRetry.onclick=()=>{clearPreviewTimeouts();backgroundRegions.cancel();renderRegions();};$('region-count').after(regionRetry);installPreviewRetry();installPrecisionPreviewControls();installAutomaticPreviewStages({scene,meshes,host});
async function textSketchRegions(batch){if(!needsBackgroundSketchAnalysis(batch))return findRegions(batch);const document=features,result=await textRegions.run(batch,new Map(),document);if(features!==document)throw Error('モデルが変更されました');return result.regions;}
async function awaitRegionDisplay(){const document=features,input=visibleSketchFeatures();if(needsBackgroundSketchAnalysis(input))await backgroundRegions.run(input,meshes,document);if(features!==document)throw Error('モデルが変更されました');}
async function completeSketch(){if(selected&&draftTouched){try{await applyHistoryEdit();}catch(e){$('error').textContent=appErrorMessage(e);return;}}if(sketch&&$('profile').value==='spline'&&splinePoints.length>=2){try{applyFeature();}catch(e){notify(appErrorMessage(e));return;}}
 if(stage==='sketch'&&draftTouched&&!sketch){try{applyFeature();}catch(e){$('error').textContent=appErrorMessage(e);return;}}
 const session=sketchSession();finishSketch(false);activeSketchGroup=null;editingSketchGroup=null;stage='model';selected=null;draftTouched=false;pendingExtrude=false;dropPreview();syncFields();renderTree();notifySketchFinished(session);enteredSketchNumber=null;$('status').textContent=host.dataset.sketchRegionAnalysis==='calculating'?'スケッチの領域を解析中です。完了すると青い領域を選択できます。':regionList.length?'スケッチを終了しました。青い領域を選んで押し出します。':'閉じた領域がありません。線をつないで輪郭を閉じてください。';
}
$('start-sketch').onclick=()=>{startFeature('line','thin');if(pendingDrawingFace)$('draw').click();$('status').textContent='指定した平面で線分・長方形・円を描きます';};
$('finish-sketch-tool').onclick=completeSketch;
for(const [id,profile] of [['new-point','point'],['new-rect','rect'],['new-circle','circle'],['new-line','line'],['new-spline','spline']])$(id).onclick=()=>{startFeature(profile,profile==='line'?'thin':'solid');$('draw').click();};
$('new-center-rect').onclick=()=>{startFeature('rect','solid');centerRectangle=true;$('draw').click();};

const channelTool=document.createElement('button');channelTool.id='new-channel';channelTool.type='button';channelTool.title='対角の2点で、3本の線分がつながるコの字を描く';channelTool.innerHTML='<svg class="cad-tool-icon" width="28" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5h22v22H5"/></svg>コの字';$('new-center-rect').after(channelTool);
const channelDirection=document.createElement('label');channelDirection.id='channel-direction';channelDirection.hidden=true;channelDirection.textContent='コの字の開く向き ';const channelOpening=document.createElement('select');channelOpening.id='channel-opening';channelOpening.style.cssText='display:inline-block;width:auto;margin-left:6px';channelOpening.setAttribute('aria-label','コの字の開く向き');for(const [value,text] of [['left','左'],['right','右'],['up','上'],['down','下']])channelOpening.add(new Option(text,value));channelDirection.append(channelOpening);$('sketch-banner').append(channelDirection);
channelOpening.addEventListener('input',()=>{if(channelMode){if(selected&&!sketch)draftTouched=true;syncFields();}});
$('profile').addEventListener('input',()=>{channelMode=false;channelDirection.hidden=true;$('profile').querySelector('[value=rect]').textContent='長方形';},{capture:true});
channelTool.onclick=()=>{startFeature('rect','solid');$('draw').click();channelMode=true;channelDirection.hidden=false;$('name').value='コの字';syncFields();notify('対角の2点でコの字を作図 · 3本の線分として作成します');};

const channelEditDirection=document.createElement('label');channelEditDirection.id='channel-edit-direction';channelEditDirection.hidden=true;channelEditDirection.textContent='コの字の開く向き';const channelEditOpening=document.createElement('select');channelEditOpening.id='channel-edit-opening';channelEditOpening.setAttribute('aria-label','再編集するコの字の開く向き');for(const option of channelOpening.options)channelEditOpening.add(new Option(option.textContent,option.value));channelEditDirection.append(channelEditOpening);$('height-label').parentElement.after(channelEditDirection);
channelEditOpening.addEventListener('input',()=>{channelOpening.value=channelEditOpening.value;channelOpening.dispatchEvent(new Event('input',{bubbles:true}));});
function cycleChannelOpening(){if(channelResize?.dragging||!channelMode||stage!=='sketch'||!(sketch||selected)||document.querySelector('dialog[open]'))return;const directions=['left','up','right','down'];channelOpening.value=directions[(directions.indexOf(channelOpening.value)+1)%directions.length];channelOpening.dispatchEvent(new Event('input',{bubbles:true}));notify('コの字の開口：'+channelOpening.selectedOptions[0].textContent+' ／ 紫の矢印・右クリックで切替');}
channelArrow=createChannelOpeningArrow({host,project:screenPoint,onCycle:cycleChannelOpening});
function channelResizeFeature(){if(!channelMode||stage!=='sketch'||!selected||sketch||document.querySelector('dialog[open]'))return null;try{const f=current();validateFeature(f);return f;}catch{return null;}}
channelResize=createChannelResize({host,controls,project:screenPoint,getFeature:channelResizeFeature,getSnap:()=>({enabled:$('snap-enabled').checked,step:Number(host.dataset.sketchGridDisplayStep)||gridStep}),getReferences:f=>[...features.filter(other=>other.id!==f.id&&other.kind==='sketch'&&!other.groupHidden).flatMap(other=>other.profile==='point'?[new THREE.Vector3(other.x,other.y,other.z)]:sketchPoints(other).map(p=>worldPoint({...other,offset:planeCoordinates(other).offset},p))),...[...meshes.values()].filter(m=>m.visible).flatMap(m=>moveBodyPointReferences(m).filter(ref=>ref.kind==='vertex').map(ref=>new THREE.Vector3(...ref.point)))],onResize:(key,value)=>{$(key).value=value;$(key).dispatchEvent(new Event('input',{bubbles:true}));}});
const channelResizeHint=document.createElement('small');channelResizeHint.textContent='画面の青い↔・↕をドラッグで寸法調整（中心固定）。緑色は吸着中。Shiftで微調整・吸着解除。紫の矢印で開口切替。';channelResizeHint.style.cssText='display:block;font-size:12px;line-height:1.6;margin-top:6px';channelEditDirection.append(channelResizeHint);
function syncChannelControls(){channelDirection.hidden=!(channelMode&&sketch);channelEditDirection.hidden=!(channelMode&&stage==='sketch'&&selected&&!sketch);channelEditOpening.value=channelOpening.value;}
function restoreChannelSource(){if(channelHiddenSource){channelHiddenSource.object.visible=channelHiddenSource.visible;channelHiddenSource=null;}}
function updateChannelVisual(){
 const editing=channelMode&&stage==='sketch'&&selected&&!sketch,show=channelMode&&stage==='sketch'&&(editing||sketch&&firstPoint&&draftTouched)&&!document.querySelector('dialog[open]');
 if(!show){restoreChannelSource();channelArrow?.hide();channelResize?.hide();return;}
 let f;try{f=current();validateFeature(f);}catch{restoreChannelSource();channelArrow?.hide();channelResize?.hide();return;}channelArrow?.update(f,{clearance:editing?32:0});channelResize?.update(editing?f:null);
 const source=editing&&draftTouched&&preview&&host.dataset.previewKind==='sketch-line'?sketchGroup.children.find(o=>o.userData.featureId===selected):null;
 if(channelHiddenSource?.object!==source)restoreChannelSource();if(source&&!channelHiddenSource){channelHiddenSource={object:source,visible:source.visible};source.visible=false;}
}
function clearExtrusionEndHighlight(){if(extrusionEndHighlight){disposeObject(extrusionEndHighlight);extrusionEndHighlight=null;}delete host.dataset.extrusionEndPlane;}
const extrusionFaceHint=document.createElement('p');extrusionFaceHint.id='extrusion-face-target-hint';extrusionFaceHint.className='hint';extrusionFaceHint.style.cssText='font-size:12px;margin:8px 0;color:#376779';extrusionFaceHint.textContent='到達先の平行なソリッド面をクリックすると、その面の位置まで距離を合わせます。';$('extrusion-tip-size').after(extrusionFaceHint);
function planarExtrusionDestination(hit){
 const geometry=hit.object.geometry,group=cadFaceGroup(geometry,hit.faceIndex);
 if(group?.cylinder||group&&geometry.userData.planarFaces&&!geometry.userData.planarFaces.includes(group.faceId))throw Error('到達先は平面を選択してください。曲面には「ソリッドの表面まで」を使用できます');
 return cachedHoleFace(hit);
}
async function snapExtrusionToFace(hit){
 const original=features,source=regionPayload,revision=toolCancelRevision,mesh=hit.object;
 await mesh.userData.drawingCoordinatesReady;
 if(features!==original||regionPayload!==source||revision!==toolCancelRevision||stage!=='extrusion'||pendingExtrude||extrusionBusy)return;
 try{
  const face=planarExtrusionDestination(hit),plane={normal:face.frame.n,offset:face.offset,bodyId:mesh.userData.bodyId},f=current(),regions=selectedRegions.length?selectedRegions:[f.region].filter(Boolean);
  const depth=depthToFacePlane(f,plane);for(const region of regions)depthToFacePlane({...f,region},plane);
  // Picking an end face changes the extent, never the chosen join/cut/new operation.
  extrusionEndPlane=plane;extrusionManualOperation=true;contactAutoDepth=false;contactDistanceLimit=null;for(const id of ['until-solid','contact-only','grid-extent','through-all'])$(id).checked=false;
  displayDepth(depth);draftTouched=true;++autoCutRevision;syncFields();
  clearExtrusionEndHighlight();extrusionEndHighlight=new THREE.Mesh(regionFaceGeometry(face),new THREE.MeshBasicMaterial({color:0x16a575,transparent:true,opacity:.45,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));extrusionEndHighlight.renderOrder=7;scene.add(extrusionEndHighlight);host.dataset.extrusionEndPlane=JSON.stringify(plane);
  $('status').textContent='選択した面の位置まで '+fmt(Math.abs(depth))+' mm · 数値や矢印で再調整できます';notify($('status').textContent);
 }catch(error){notify(error.message);$('viewport-depth-error').textContent=error.message;}
}
function revealExtrusion(plane){const offset=plane.offset??planeCoordinates(plane).offset;if(meshes.size||plane.bodyId||plane.cadFace||plane.frame||!['XY','XZ','YZ'].includes(plane.plane)||Math.abs(offset)>1e-6)return;const view=extrusionView(camera,controls.target,basisFor(plane).n);if(!view)return;camera.position.copy(view.position);camera.up.copy(view.up);resetViewControls(controls.target.clone());camera.lookAt(controls.target);camera.updateMatrixWorld(true);$('view-label').textContent='俯瞰';}
async function beginExtrusion(nextMode='solid',{preserveView=false}={}){bodyDisplay?.stopExploded();if(editingSectionSplitId)sectionControl.cancel();activeSketchGroup=null;editingSketchGroup=null;
 if(selectedFaces.length>1){
  let regions;try{regions=faceExtrusionRegions(selectedFaces,selectionFacePlane);}catch(error){notify(error.message);$('error').textContent=error.message;return;}
  clearFaceSelection();selectedRegions=regions;selectedFace=regions.at(-1);chosenRegion=selectedFace;host.dataset.selectedRegionCount=String(regions.length);
 }
 if(selectedFace){chosenRegion=selectedFace;if(pendingOperation!=='cut')pendingOperation='join';selected=null;stage='model';}
 if(stage==='extrusion'&&selected&&pendingOperation==='cut'){selected=null;chosenRegion=null;stage='model';}else if(stage==='extrusion'&&selected){mode=nextMode;syncFields();return;}
 const saved=features.find(f=>f.id===selected);if(saved?.construction&&!chosenRegion){notify('補助線は押し出せません。通常線で作った領域を選択してください');return;}if(pendingOperation==='cut'&&!chosenRegion&&saved?.kind==='sketch')chosenRegion=regionList.find(r=>r.sourceIds.includes(saved.id))||null;finishSketch(false);draftTouched=false;$('measurement').hidden=true;
 if(nextMode==='thin'&&!chosenRegion&&saved?.kind==='sketch'&&saved.profile==='line'){
  if(!preserveView)revealExtrusion(saved);selected=null;stage='extrusion';mode='thin';pendingExtrude=false;
  const oriented=outwardExtrusion({...saved,sourceSketchIds:[saved.id],id:crypto.randomUUID(),kind:'extrusion',thinSourceFill:true,taperAngle:0,taperReference:'base',name:'薄い押し出し',depth:Math.abs(defaults.depth),operation:'new'},meshes);
  fillForm({...oriented,depth:0});return;
 }
 if(!chosenRegion){stage='model';selected=null;pendingExtrude=true;mode=nextMode;dropPreview();syncFields();renderRegions();$('status').textContent=nextMode==='thin'?'閉じた領域、または開いた線を選択してください':meshes.size?'閉じたスケッチを選択してください。Alt＋クリックでスケッチ全体を選べます':'青く塗られた閉じた領域をクリックしてください';notify($('status').textContent);return;}
 let r=chosenRegion;if(pendingOperation!=='cut'){
 const regions=selectedRegions.length?selectedRegions:[r],templates=regions.map(region=>({...defaults,profile:'region',region,plane:region.plane,frame:region.frame,mode:nextMode}));let oriented;
 const complex=meshes.size&&templates.some(f=>f.region.outer.length+f.region.holes.reduce((n,h)=>n+h.length,0)>=128);
 if(complex){const model=features,chosen=chosenRegion;stage='extrusion';pendingExtrude=true;dropPreview();syncFields();$('status').textContent='押し出す向きをバックグラウンドで確認中…';extrusionDirectionClient.reset();try{const plan=extrusionProbePlan(model,meshes,{direction:true,features:templates}),result=await extrusionDirectionClient.run(plan.history,plan.spec,{timeout:15000,document:model});if(features!==model||chosenRegion!==chosen||stage!=='extrusion'||!pendingExtrude)return;oriented=result.features.map(f=>f.region);}catch(error){if(features!==model||chosenRegion!==chosen||stage!=='extrusion'||!pendingExtrude)return;stage='model';pendingExtrude=false;syncFields();notify('押し出す向きを確認できませんでした。対象を絞って再実行してください');return;}}
 else oriented=templates.map(f=>outwardExtrusion(f,meshes).region);
 selectedRegions=selectedRegions.map(region=>oriented.find(v=>v.id===region.id)||region);r=chosenRegion=oriented.find(region=>region.id===r.id)||r;
}if(!preserveView)revealExtrusion(r);selected=null;stage='extrusion';pendingExtrude=false;mode=nextMode;extrusionManualOperation=false;
 const f={...defaults,taperReference:'base',profile:'region',region:clone(r),plane:r.plane,frame:r.frame,name:r.rimWidth?'一辺押出':pendingOperation==='cut'?'穴あけ':nextMode==='thin'?'薄い押し出し':'押し出し',depth:pendingOperation==='cut'?(selectedFace?-defaults.depth:defaults.depth):0,mode:nextMode,operation:pendingOperation,target:selectedFace?.bodyId||'',x:r.plane==='YZ'?r.offset:0,y:r.plane==='XZ'?r.offset:0,z:r.plane==='XY'?r.offset:0};
 if(r.overlapSource&&nextMode==='solid'){f.overlapOnly=true;f.overlapTargets=[...r.overlapTargets];}
 if(pendingOperation==='cut'){const target=meshes.get(f.target)||meshes.values().next().value;if(target){f.target=target.userData.bodyId;const center=new THREE.Box3().setFromObject(target).getCenter(new THREE.Vector3()),n=basisFor(r).n;f.depth=center.dot(n)<r.offset?-20:20;}}fillForm(f);renderTree();scheduleAutoCut();
}
function showSelectedRegionMeasurement(region){
 host.dataset.selectedRegionCount=String(selectedRegions.length);
 $('measurement').hidden=!chosenRegion;
 $('measurement-title').textContent=region.overlapSource?partitionLabel(region)+'を選択':selectedRegions.length+' 領域を選択';
 $('measurement-length').textContent=fmt(selectedRegions.reduce((sum,s)=>sum+s.area,0))+' mm²';
 $('measurement-angle').textContent=region.overlapSource?'Ctrl＋クリックで追加・解除 · Alt＋クリックで元の領域を選択':'Ctrl＋クリックで追加・解除';
}
function canUseWholeExtrusionSketch(){
 return stage==='extrusion'&&!pendingExtrude&&!selected&&regionPayload&&
  (regionPayload.overlapSource||selectedRegions.some(region=>region.overlapSource));
}
function useWholeExtrusionSketch(){
 if(!canUseWholeExtrusionSketch()||extrusionBusy)return;
 const original=regionPayload.overlapSource||regionPayload,parts=new Map();
 for(const region of selectedRegions){const source=region.overlapSource||region;parts.set(source.id,source);}
 parts.delete(original.id);
 selectedRegions=[...parts.values(),original];
 if(regionExtrudeAnchor?.id===regionPayload.id)regionExtrudeAnchor={...regionExtrudeAnchor,id:original.id};
 chosenRegion=regionPayload=original;
 $('overlap-only').checked=false;$('unextruded-only').checked=false;
 contactDistanceLimit=null;scheduleAutoCut();
 syncFields();renderRegions();showSelectedRegionMeasurement(original);
}
async function chooseRegion(r,add=false,point=null){if(r.sourceIds?.some(id=>sketchSelectionLocked(features.find(f=>f.id===id))))return;patternCenter=null;clearSketchSelection();regionExtrudeAnchor=point?{id:r.id,point:point.toArray()}:null;
 const previous=stage==='extrusion'&&!selected?current():null,previousManual=extrusionManualOperation,previousDefault=extrusionDefaultOperation;
 const shouldExtrude=pendingExtrude||!!previous,nextMode=mode;
 clearFaceSelection();$('center-pattern').hidden=true;selectedFace=null;finishSketch(false);selected=null;
 if(!add)selectedRegions=[];
 const index=selectedRegions.findIndex(s=>s.id===r.id);
 if(index>=0)selectedRegions.splice(index,1);else selectedRegions.push(r);
 chosenRegion=selectedRegions.at(-1)||null;stage='model';if(!shouldExtrude)mode='solid';
 draftTouched=false;dropPreview();
 if(!shouldExtrude){
  syncFields();renderRegions();showSelectedRegionMeasurement(r);
  $('status').textContent='領域を選択しました。押し出し・回転・ロフト・オフセットに使用できます';
 }
 if(shouldExtrude){
  host.dataset.selectedRegionCount=String(selectedRegions.length);
  await beginExtrusion(nextMode);
  if(previous&&chosenRegion&&stage==='extrusion'&&!pendingExtrude){
   displayDepth(previous.depth);$('extrusion-direction').value=previous.symmetric?'symmetric':'one';$('operation').value=previous.operation;$('target').value=previous.target;
   barrierSelectionUI.load(previous);$('barrier').checked=!!previous.barrier;$('barrier-gap').value=previous.barrierGap??.2;
   $('through-all').checked=!!previous.throughAll;$('cut-all-bodies').checked=!!previous.cutAllBodies;
   $('grid-extent').checked=!!previous.gridExtentPlane;$('until-solid').checked=!!previous.untilSolid;$('contact-only').checked=!!previous.contactOnly;$('overlap-only').checked=!!previous.overlapOnly&&!previous.unextrudedOnly&&!previous.region?.overlapSource;$('unextruded-only').checked=!!previous.unextrudedOnly;profileOffsetActive=Object.prototype.hasOwnProperty.call(previous,'profileOffset');profileOffsetDistance=previous.profileOffset??0;unextrudedTargetMode=previous.unextrudedTargetMode||'all';unextrudedTargetIds=unextrudedTargetMode==='selected'?[...previous.overlapTargets||[]]:[];extrusionGridPlane=previous.gridExtentPlane||gridPlane;
   extrusionDefaultOperation=previousDefault;extrusionManualOperation=previousManual;
   if(previous.gridExtentPlane)try{displayDepth(depthToGridPlane(current(),extrusionGridPlane));}catch(error){$('grid-extent').checked=false;$('error').textContent=appErrorMessage(error);}
   syncFields();scheduleAutoCut();
  }
 }
}$('solid-tool').onclick=()=>{pendingOperation='new';beginExtrusion('solid');};$('thin-tool').onclick=()=>{pendingOperation='new';beginExtrusion('thin');};$('cut-tool').onclick=startHole;
$('cancel').onclick=()=>{const endingSketch=stage==='sketch',session=endingSketch?sketchSession():null;activeSketchGroup=null;editingSketchGroup=null;selectedFace=null;finishSketch(false);stage='model';pendingExtrude=false;selected=null;chosenRegion=null;draftTouched=false;dropPreview();syncFields();renderTree();$('measurement').hidden=true;if(endingSketch)notifySketchFinished(session);enteredSketchNumber=null;};
$('delete').onclick=async()=>{if(!selected)return;if(features.slice(features.findIndex(f=>f.id===selected)+1).some(f=>f.kind==='cadop')){notify('後続のCAD操作を元に戻してから削除してください');return;}const f=features.find(x=>x.id===selected);const depends=features.filter(x=>x.target===selected);if(depends.length&&!confirm(`このボディを使う${depends.length}工程も削除しますか？`))return;try{const original=features,next=features.filter(x=>x.id!==selected&&x.target!==selected);await legacyRebuild.prepare(next);if(features!==original)return;setProject(next);selected=null;dropPreview();updateTargets();renderTree();$('delete').hidden=true;$('apply').textContent='作成';$('editor-title').textContent='新しい工程';notify('工程を削除しました');}catch(e){$('error').textContent=appErrorMessage(e);}};
async function travel(isRedo){
 const from=isRedo?future:past,to=isRedo?past:future;
 if(!from.length)return;
 textSketchController?.close();if(editingSectionSplitId)sectionControl.cancel();closeSolidFaceMenu();activeSketchGroup=null;editingSketchGroup=null;enteredSketchNumber=null;patternCenter=null;selectedFace=null;selectedBody=null;chosenRegion=null;stage='model';const next=from[from.length-1],original=features;try{await prepareLegacyForUI(next);if(features!==original||from.at(-1)!==next)return;const generated=rebuildDisplay(next);clearEdgeSelection();hoverEdge=null;selectedSurface=null;$('edge-overlay').hidden=true;to.push(historySnapshot(next));$('measurement').hidden=true;features=restoreHistory(from.pop(),features);namedDimensions=dimensionHistory.get(next)||readNamedDimensions();setDimensionRules(formulaHistory.get(next)||{});dimensionBindings.clear();restoreWorkflowHistory(workflowHistory.get(next));hiddenBodies.clear();for(const id of workflowState().hiddenBodies)if(generated.has(id))hiddenBodies.add(id);renderBodies(generated,{progressive:generated.size>=30?true:'dense'});selected=null;dropPreview();finishSketch(false);modified=true;renderTree();updateTargets();$('delete').hidden=true;$('apply').textContent='作成';$('editor-title').textContent='新しい工程';}catch(e){notify(appErrorMessage(e));}}
$('undo').onclick=()=>travel(false);$('redo').onclick=()=>travel(true);
const sketchProjection=installSketchProjection({
 after:$('select-sketch-edge'),scene,camera,canvas:renderer.domElement,getControls:()=>controls,
 findEdge:findScreenEdge,notify,dispose:disposeObject,render:requestViewportRender,
 context(){
  if(!['model','sketch'].includes(stage)||pendingExtrude||extrusionBusy||moveTool?.active||editingSectionSplitId||bodyDisplay?.exploded||document.querySelector('dialog[open]')){
   notify('現在の操作を終了してから投影を開始してください。');return;
  }
  if(stage==='sketch'&&(firstPoint||sketch&&splinePoints.length||!sketch&&draftTouched)){
   notify('作図中の線や変更を確定してから投影してください。');return;
  }
  const revision=features,planes=[];
  const available=id=>meshes.get(id)?.visible&&!bodySelectionLocked(id);
  if(![...meshes.keys()].some(available)){notify('投影する立体を表示してください。');return;}
  let initial=gridPlane;
  if(stage==='sketch'){
   const ref=sketchSession();
   if(sketchSelectionLocked(ref)){notify('このスケッチは選択ロック中です。');return;}
   const face=pendingDrawingFace||sketchWorkingFace||activeSketchSectionPlane();
   const f=ref?.kind==='sketch'?ref:current();
   const base=face?.frame&&!ref?.kind?{plane:'CUSTOM',frame:face.frame,offset:face.offset}:
    {plane:f.plane,frame:f.frame,offset:planeCoordinates(f).offset};
   const groupNumber=ref?.groupNumber||nextOpeningSketchNumber();
   planes.push({...base,id:'active',label:'編集中のスケッチ'+groupNumber,groupId:ref?.groupId,groupNumber});
   initial='active';
  }else if(selectedFace?.frame&&selectedFace.kind!=='plane'&&!selectedFaces.length){
   planes.push({id:'grid',label:'選択中の作図面',plane:'CUSTOM',frame:selectedFace.frame,offset:selectedFace.offset});
   initial='grid';
  }
  for(const f of features)if(f.kind==='plane'){
   const id='plane-'+f.id;
   planes.push({id,label:f.name||'構築平面',plane:'CUSTOM',frame:f.frame,offset:f.offset});
   if(selectedFace?.id===f.id)initial=id;
  }
  for(const plane of planes)plane.groupNumber??=nextOpeningSketchNumber();
  const sourceSketches=new Map(features.filter(f=>f.kind==='sketch'&&!f.groupHidden&&!sketchSelectionLocked(f)).map(f=>[f.id,f]));
  const preselected=[...selectedSketchSegments.keys()].filter(id=>sourceSketches.has(id));
  const profiles=(selectedRegions.length?selectedRegions:[chosenRegion]).filter(r=>r?.sourceIds?.length&&r.sourceIds.every(id=>sourceSketches.has(id)));
  if(!profiles.length&&!preselected.length&&!sketch&&sourceSketches.has(selected))preselected.push(selected);
  return {meshes,valid:()=>features===revision,planes,initial,capacity:150-features.length,
   sourceSketches,preselected,profiles,regionObjects:()=>regionGroup.children.filter(m=>m.userData.region&&!m.userData.region.overlapSource),
   overlays:[edgeSelectionPreview,edgeHighlight,sketchMarker,snapMarker,sketchSelectionHighlight,...regionGroup.children.filter(o=>o.userData.multiFace)],
   edges:selectedEdges.filter(e=>available(e.bodyId)),faces:selectedFaces.filter(f=>available(f.bodyId)&&Number.isInteger(f.paintSeed))};
 },
 commit(sketches){
  const f=sketches[0];
  if(f.surfaceProjection){
   setProject([...features,f]);
   finishSketch(false);dropPreview();selectionPicker?.close();selected=null;stage='model';draftTouched=false;
   activeSketchGroup=editingSketchGroup=null;enteredSketchNumber=null;pendingDrawingView=null;
   syncFields();renderTree();
   $('status').textContent='曲面投影を選ぶと、3D曲線の長さを確認したり、パイプの経路に使ったりできます。';
   notify('曲面に'+f.surfaceProjection.paths.length+' 経路を投影しました。');
   return;
  }
  const ref=features.find(item=>item.kind==='sketch'&&item.groupId===f.groupId);
  if(ref&&sketchSelectionLocked(ref))throw Error('このスケッチは選択ロック中です。');
  if(!ref)for(const feature of sketches)feature.groupNumber=nextOpeningSketchNumber();
  setProject([...features,...sketches]);
  finishSketch(false);dropPreview();selectionPicker?.close();selected=null;stage='sketch';draftTouched=false;
  pendingDrawingView=null;activeSketchGroup=editingSketchGroup=f.groupId;
  notifySketchEntered(f.groupNumber);
  fillForm({...defaults,kind:'sketch',profile:'line',mode:'thin',name:'スケッチ',plane:f.plane,frame:f.frame,x:f.x,y:f.y,z:f.z});
  renderTree();
  $('status').textContent='スケッチ'+f.groupNumber+' を編集中 · 作図を続けるか、スケッチを終了してください。';
  notify('スケッチ'+f.groupNumber+' に'+sketches.length+' 図形を投影しました。');
 }
});
let escapePressed=false;
function handleToolEscape(e){
 if(document.querySelector("#surface-relief-dialog[open],#surface-sketch-details[open],#forma-sculpt[open],.workspace-hub[open],#batch-visibility-dialog[open],#view-bookmarks-dialog[open],#completion-criteria-dialog[open],#forma-chat-preview[open],#save-conflict-dialog[open],#linked-copies-dialog[open],.usability-dialog[open]"))return;
 if(!['Escape','Esc'].includes(e.key)&&e.code!=='Escape')return;
 // The organic editor cancels the active stroke first. Consume the matching
 // keyup here if the dialog itself closes before that event is delivered.
 if($('organic-dialog')?.open){escapePressed=e.type==='keydown';return;}
 if(e.isComposing||e.keyCode===229){e.stopImmediatePropagation();return;}
 e.preventDefault();e.stopImmediatePropagation();
 if(e.type==='keydown'){if(e.repeat)return;escapePressed=true;}
 else if(escapePressed){escapePressed=false;return;}
 performToolEscape();
}
function performToolEscape(){
 if(selectionAssist?.escape())return;
 const snapDialog=$('sketch-snap-options');if(snapDialog?.open){snapDialog.close();return;}
 if(closeTopMenu()||solidWorkflow.escape()||solidActions?.escape())return;
 if(splitDrag){endSplitDrag({pointerId:splitDrag.id,type:'pointercancel'});return;}
if(usabilityTools?.escapePick())return;if(enclosureAnglePreview?.escape())return;
 if($('free-screw-dialog')?.open){$('free-screw-dialog').close();return;}
 if(nutPocketController?.active){nutPocketController.close();return;}
 if($('machining-history-dialog')?.open){$('machining-history-dialog').close();return;}
 if(offsetExtrusionDialog?.current?.escape())return;
 if(formTool?.active){formTool.close();return;}
 if(favoriteCommandsController?.escape())return;
 if(sketch&&$('profile').value==='point'&&boxSelection?.cancel()){down=null;return;}
 if(perpendicularSketchTool?.active){perpendicularSketchTool.cancel();return;}
 if(solidBoundaryFill?.active){solidBoundaryFill.close();return;}
 if(interiorEdgeTool?.busy){interiorEdgeTool.cancel();return;}
 if(partWorkshop?.active){partWorkshop.close();return;}
 if(honeycombController?.active){honeycombController.close();return;}
 if(dimensionMeasure?.escape())return;
 if(sketchConstraintsController?.escape())return;
 if(imageReferences?.escapeTrace())return;
 if(sketchVertexRotation?.active){sketchVertexRotation.escape();return;}
 if(outputDialog.active){outputDialog?.current?.cancel();return;}
 if(cancelEditorOpen()||publicSculpt?.cancelOpen?.())return;
 if(drawingTool.pending||supportTool.pending){drawingTool.cancel();supportTool.cancel();return;}
 if(drawingController?.escape())return;
 if(printSupportController?.active){printSupportController.close();return;}
 if(assemblyController?.cancelDrag())return;
 if(channelResize?.cancelDrag())return;
 if(textSketchController?.active){textSketchController.close();return;}
 if(sketchMoveTool?.active){sketchMoveTool.escape();return;}
 if(mirrorAxisDrag?.cancelInput())return;
 if(cancelExtrusionJoinConfirmation())return;
 if(moveTool?.escape())return;
 if(splineEditor?.closeMenu())return;
 if(splineEditor?.cancelDrag())return;
 if(bossJointController.current?.cancelDrag())return;
 if($('solid-face-menu')){closeSolidFaceMenu(true);return;}
 if($('sketch-group-menu')){$('sketch-group-menu').remove();return;}
 const endingSketch=stage==='sketch',session=endingSketch?sketchSession():null;cancelAllTools();if(endingSketch)notifySketchFinished(session);
}
window.addEventListener('keydown',handleToolEscape,{capture:true});
window.addEventListener('keyup',handleToolEscape,{capture:true});
window.addEventListener('keydown',e=>{if(filletInspectionOpen()||nutPocketController?.active)return;if(!e.ctrlKey&&!e.metaKey&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){if(e.key.toLowerCase()==='l')$('new-line').click();if(e.key.toLowerCase()==='e'){if(!pendingExtrude)pendingOperation='new';beginExtrusion('solid');}}if((e.ctrlKey||e.metaKey)&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){if(e.key.toLowerCase()==='z'){e.preventDefault();travel(e.shiftKey);}if(e.key.toLowerCase()==='y'){e.preventDefault();travel(true);}}});
function viewHeight(){return (camera.top-camera.bottom)/camera.zoom;}
function updateCameraDepth(){const apply=()=>fitCameraDepth(camera,controls.target,[grid,sketchGrid,axisGroup,modelGroup,sketchGroup,surfaceSketchGroup,regionGroup,preview,revolvePreview,solidMirrorPreview.group,editingRevolve?.view.group,sketchConstraintsController?.previewGroup,patternPreview?.group,formTool?.preview].filter(Boolean));if(bodyDisplay)bodyDisplay.withDisplay(apply);else apply();}
function visibilityRay(point){const ndc=point.clone().project(camera),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(ndc.x,ndc.y),camera);return ray;}
function fit(){
 const box=new THREE.Box3();
 if(editingRevolve)box.setFromObject(editingRevolve.view.group);
 else{
  if(bodyDisplay)bodyDisplay.withDisplay(()=>box.setFromObject(modelGroup));else box.setFromObject(modelGroup);
  box.union(new THREE.Box3().setFromObject(sketchGroup));
  box.union(new THREE.Box3().setFromObject(surfaceSketchGroup));
  if(imageReferences)box.union(new THREE.Box3().setFromObject(imageReferences.group));
 }
 if(box.isEmpty()){controls.target.set(0,0,0);camera.position.set(140,-180,150);camera.zoom=1;}else{const center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3()),direction=camera.position.clone().sub(controls.target).normalize();controls.target.copy(center);camera.position.copy(center).addScaledVector(direction,Math.max(size.length()*2,180));camera.zoom=200/(Math.max(size.length(),20)*1.25/Math.min(host.clientWidth/host.clientHeight,1));}camera.updateProjectionMatrix();controls.update();}

function hasFitSelection(){return [...selectedBodies].some(id=>meshes.get(id)?.visible)||selectedFaces.some(f=>meshes.get(f.bodyId)?.visible)||selectedEdges.length>0||selectedSketchSegments.size>0||!!selectedFace?.outer||!!features.find(f=>f.id===selected&&(f.kind==='sketch'||meshes.get(f.id)?.visible));}
function fitSelection(){
 const collect=()=>{const box=new THREE.Box3(),append=(geometry,matrix)=>{if(!geometry.boundingBox)geometry.computeBoundingBox();const bounds=geometry.boundingBox.clone();if(matrix)bounds.applyMatrix4(matrix);box.union(bounds);};
  if(selectedBodies.size){for(const id of selectedBodies){const mesh=meshes.get(id);if(mesh?.visible){mesh.updateMatrixWorld(true);append(mesh.geometry,mesh.matrixWorld);}}}
  else if(selectedFaces.length){for(const f of selectedFaces){const mesh=meshes.get(f.bodyId);if(mesh?.visible){mesh.updateMatrixWorld(true);append(f.geometry,mesh.matrixWorld);}}}
  else if(selectedEdges.length){for(const edge of selectedEdges)for(const point of (edge.curve||edge.circle||edge.arc)?.points||[edge.a,edge.b])box.expandByPoint(new THREE.Vector3(...point));}
  else if(selectedFace?.outer){for(const point of selectedFace.outer)box.expandByPoint(worldPoint(selectedFace,point).add(bodyDisplay?.offset(selectedFace.bodyId)||new THREE.Vector3()));}
  else{const ids=selectedSketchSegments.size?[...selectedSketchSegments.keys()]:[selected];for(const id of ids){const f=features.find(item=>item.id===id);if(f?.kind==='sketch'){const geometry=makeSketchGeometry(f);append(geometry);geometry.dispose();}else{const mesh=meshes.get(id);if(mesh?.visible){mesh.updateMatrixWorld(true);append(mesh.geometry,mesh.matrixWorld);}}}}return box;};
 const box=bodyDisplay?bodyDisplay.withDisplay(collect):collect(),enabled=controls.enabled,target=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(target)resetViewControls(target,enabled);
}
$('fit-selection').onclick=fitSelection;
function resetViewControls(target,enabled=true){controls.dispose();controls=new OrbitControls(camera,renderer.domElement);controls.addEventListener('change',requestCameraRender);controls.addEventListener('change',()=>projectTabs?.schedule());controls.zoomToCursor=true;controls.mouseButtons.LEFT=null;controls.mouseButtons.MIDDLE=THREE.MOUSE.PAN;controls.target.copy(target);controls.minDistance=2;controls.maxDistance=50000;controls.minZoom=.002;controls.maxZoom=10000;controls.update();controls.enableDamping=true;controls.dampingFactor=.12;controls.enabled=enabled&&!moveTool?.active;}
function setView(v){if(!(sketch&&$('profile').value==='point'))finishSketch(false);const dist=camera.position.distanceTo(controls.target);let direction;camera.up.set(0,0,1);if(v==='top'){direction=new THREE.Vector3(0,0,1);camera.up.set(0,1,0);}else if(v==='front')direction=new THREE.Vector3(0,-1,0);else if(v==='right')direction=new THREE.Vector3(1,0,0);else direction=new THREE.Vector3(1,-1.3,1).normalize();const target=controls.target.clone();camera.position.copy(target).addScaledVector(direction,dist);resetViewControls(target);$('view-label').textContent={top:'上面',front:'正面',right:'右側面',iso:'平行投影'}[v];}
let cubeOrbit=null;
function setCubeView(direction,label){if(!(sketch&&$('profile').value==='point'))finishSketch(false);const target=controls.target.clone(),distance=camera.position.distanceTo(target);camera.up.set(0,0,1);if(Math.abs(direction.z)>.999)camera.up.set(0,direction.z>0?1:-1,0);camera.position.copy(target).addScaledVector(direction,distance);camera.lookAt(target);resetViewControls(target);$('view-label').textContent=label+'の視点';viewCube.update();}
viewCube=createViewCube(document.querySelector('.view-cube'),{camera,onSelect:setCubeView,onHome:()=>setView('iso'),onDragStart:()=>{cubeOrbit={position:camera.position.clone(),target:controls.target.clone(),up:camera.up.clone(),enabled:controls.enabled};controls.enabled=false;},onDrag:(dx,dy)=>{const view=orbitView(cubeOrbit,dx,dy);camera.position.copy(view.position);camera.up.copy(view.up);camera.lookAt(view.target);camera.updateMatrixWorld(true);$('view-label').textContent='自由回転';},onDragEnd:()=>{resetViewControls(cubeOrbit.target,cubeOrbit.enabled);cubeOrbit=null;}});
document.querySelectorAll('[data-view]').forEach(b=>{if(!b.closest('.view-cube'))b.onclick=()=>setView(b.dataset.view);});$('fit').onclick=fit;$('grid-toggle').onclick=()=>{const plane=grid.userData.plane||'XY';gridVisibility[plane]=!gridVisibility[plane];applyGridVisibility();};$('edges-toggle').onclick=()=>{showEdges=!showEdges;for(const m of meshes.values())m.children[0].visible=showEdges;$('edges-toggle').setAttribute('aria-pressed',showEdges);};
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
function getBasis(){const f=current();if(f.frame)return basisFor(f);if(f.plane==='XZ')return {u:new THREE.Vector3(1,0,0),v:new THREE.Vector3(0,0,-1),n:new THREE.Vector3(0,1,0)};if(f.plane==='YZ')return {u:new THREE.Vector3(0,0,-1),v:new THREE.Vector3(0,1,0),n:new THREE.Vector3(1,0,0)};return {u:new THREE.Vector3(1,0,0),v:new THREE.Vector3(0,1,0),n:new THREE.Vector3(0,0,1)};}
let lastSketchPointer=null;
let sketchBasis,sketchOrigin,lastDrawPoint=null,snapMarker=null,sketchGrid=null,sketchGridKey="",connectedSketch=null;
const solidBoundaryFillLabel=document.createElement('label');solidBoundaryFillLabel.hidden=true;solidBoundaryFillLabel.className='line-angle-snap-option';solidBoundaryFillLabel.title='描いた線と同じ平面のソリッド境界を利用し、小さい閉領域の不足部分だけを通常のスケッチ線として取り込みます。取り込んだ線は元ソリッドの変更には追従しません';solidBoundaryFillLabel.innerHTML='<input id="solid-boundary-fill-toggle" type="checkbox" checked> ソリッド境界で自動的に囲む';$('sketch-banner').append(solidBoundaryFillLabel);solidBoundaryFillLabel.querySelector('input').onchange=()=>{solidBoundaryFill?.clear();if(sketch&&firstPoint&&lastDrawPoint)previewEndpoint(lastDrawPoint);};
const lineAngleSnapLabel=document.createElement('label');lineAngleSnapLabel.className='line-angle-snap-option';lineAngleSnapLabel.hidden=true;lineAngleSnapLabel.innerHTML='<input id="line-angle-snap" type="checkbox" checked>角度吸着 <select id="line-angle-step" aria-label="線分の吸着刻み"><option value="5">5°</option><option value="15" selected>15°</option><option value="30">30°</option><option value="45">45°</option></select>（Altで一時解除）';$('sketch-banner').append(lineAngleSnapLabel);
function refreshSketchSnap(altKey=lastSketchPointer?.altKey||false){
 if(!sketch||!lastSketchPointer||$('sketch-snap-options')?.open)return;
 const event={...lastSketchPointer,altKey};
 if(arcDrag){updateArcDrag(event);return;}
 const hit=planePoint(event);
 if(!hit)return;
 if(firstPoint&&['line','rect','circle'].includes($('profile').value))previewEndpoint(hit);
 else showSnap(hit);
}
$('line-angle-snap').onchange=()=>refreshSketchSnap();$('line-angle-step').onchange=()=>refreshSketchSnap();for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{if(e.key==='Alt')refreshSketchSnap(e.altKey);});
const lineSymmetryControls=document.createElement('span');
lineSymmetryControls.id='line-symmetry-controls';lineSymmetryControls.hidden=true;
lineSymmetryControls.setAttribute('role','group');lineSymmetryControls.setAttribute('aria-label','始点を通る軸で対称に作図');
let lineVerticalIsV=true;
for(const [id,label] of [['lr','左右対称'],['ud','上下対称']]){
 const button=document.createElement('button');button.type='button';button.id='line-symmetry-'+id;
 button.textContent=label;button.setAttribute('aria-pressed','false');
 button.title=(id==='lr'?'始点を通る縦軸':'始点を通る横軸')+'で線を折り返す。連続線では最初の始点が基準です';
 button.onclick=()=>{const active=button.getAttribute('aria-pressed')!=='true';button.setAttribute('aria-pressed',String(active));
  if(firstPoint&&lastDrawPoint)previewEndpoint(lastDrawPoint);};
 lineSymmetryControls.append(button);
}
$('end-sketch').before(lineSymmetryControls);
const lineSymmetryStyle=document.createElement('style');lineSymmetryStyle.textContent='#line-symmetry-controls:not([hidden]){display:inline-flex;gap:3px}#line-symmetry-controls button{white-space:nowrap}#line-symmetry-controls button[aria-pressed=true]{background:#087c84;color:white;border-color:#06636a}';document.head.append(lineSymmetryStyle);
function drawingLineCopies(f){
 if(!sketch||!firstPoint||selected||f.kind!=='sketch'||f.profile!=='line'||f.arc)return [f];
 const lr=$('line-symmetry-lr').getAttribute('aria-pressed')==='true',ud=$('line-symmetry-ud').getAttribute('aria-pressed')==='true';
 return symmetricSketchLines(f,chainStart||firstPoint,sketchBasis,{flipU:lineVerticalIsV?lr:ud,flipV:lineVerticalIsV?ud:lr});
}
const sketchSegmentToggle=document.createElement('button');sketchSegmentToggle.id='sketch-segment-toggle';sketchSegmentToggle.type='button';sketchSegmentToggle.hidden=true;sketchSegmentToggle.title='スプラインからの作図は右クリックで直線と曲線を切り替えます。通常の線分では右クリックで通常線／補助線を切り替えます';sketchSegmentToggle.onclick=()=>switchConnectedSketch();$('end-sketch').before(sketchSegmentToggle);
const constructionToggle=document.createElement('button');constructionToggle.id='sketch-construction-toggle';constructionToggle.type='button';constructionToggle.hidden=true;constructionToggle.onclick=()=>toggleLineConstruction();$('end-sketch').before(constructionToggle);
function updateLineConstructionUI(){const active=sketch&&$('profile').value==='line';constructionToggle.hidden=!active;constructionToggle.textContent=lineConstruction?'補助線 ON':'通常線';constructionToggle.title='通常線・補助線を切り替える。補助線は押し出し輪郭に含みません';constructionToggle.setAttribute('aria-pressed',String(lineConstruction));constructionToggle.style.cssText='border:1px dashed #8865af;background:'+(lineConstruction?'#eee4ff':'#f8f5ff')+';color:#674392;border-radius:5px';if(active)host.dataset.drawingConstruction=String(lineConstruction);else delete host.dataset.drawingConstruction;}
function toggleLineConstruction(){if(!sketch||$('profile').value!=='line'||arcDrag||document.querySelector('dialog[open]'))return false;lineConstruction=!lineConstruction;updateLineConstructionUI();if(firstPoint)previewEndpoint(lastDrawPoint||firstPoint.clone().addScaledVector(sketchBasis.u,10));notify(lineConstruction?'補助線に切替：紫の破線で作図します。輪郭には含みません':'通常線に切り替えました');return true;}
const autoTangentLabel=document.createElement('label');autoTangentLabel.hidden=true;autoTangentLabel.className='line-angle-snap-option';autoTangentLabel.innerHTML='<input id="spline-auto-tangent" type="checkbox" checked> 接線を自動で引き継ぐ';$('sketch-banner').append(autoTangentLabel);
 $('spline-auto-tangent').onchange=()=>{if(!sketch||!connectedSketch)return;const enabled=$('spline-auto-tangent').checked,angle=connectedSketch.lastDirection;if($('profile').value==='line'){if(connectedSketch.autoLineAngle!==undefined&&!enabled){$('lock-angle').checked=false;delete connectedSketch.autoLineAngle;}else if(enabled&&firstPoint&&Number.isFinite(angle)){connectedSketch.autoLineAngle=angle;$('lock-angle').checked=true;$('live-angle').value=angle;}if(firstPoint&&lastDrawPoint)previewEndpoint(lastDrawPoint);}else if($('profile').value==='spline'){if(!enabled&&connectedSketch.autoStartAngle!==undefined){if(splineTangents.start===connectedSketch.autoStartAngle)delete splineTangents.start;delete connectedSketch.autoStartAngle;}else if(enabled&&Number.isFinite(angle)){splineTangents.start=angle;connectedSketch.autoStartAngle=angle;}updateSplinePreview(lastDrawPoint);}updateConnectedSketchUI();};
 function updateConnectedSketchUI(){updateLineConstructionUI();
 lineAngleSnapLabel.hidden=!sketch||$('profile').value!=='line';solidBoundaryFillLabel.hidden=lineSymmetryControls.hidden=lineAngleSnapLabel.hidden;
 const active=sketch&&!!connectedSketch;sketchSegmentToggle.hidden=autoTangentLabel.hidden=!active;if(active)host.dataset.splineAutoTangent=String($('spline-auto-tangent').checked);else delete host.dataset.splineAutoTangent;
 if(!active){delete host.dataset.drawingSegmentMode;return;}
 const curve=$('profile').value==='spline';host.dataset.drawingSegmentMode=curve?'curve':'line';
 sketchSegmentToggle.textContent=curve?'直線に切替':'曲線に切替';
}
function switchConnectedSketch(){
 if(!sketch||!connectedSketch||splineEditBusy||splineEditor?.dragging||arcDrag||document.querySelector('dialog[open]'))return false;
 const curve=$('profile').value==='spline',f=current(),basis=sketchBasis,origin=sketchOrigin.clone(),face=sketchWorkingFace;
 const points=splinePoints.map(p=>[...p]),head=curve?(points.length?worldPoint({...f,offset:origin.dot(basis.n)},points.at(-1)):null):firstPoint?.clone();
 const session={...connectedSketch};if(curve&&points.length>=2)session.lastDirection=splineEndpoint(f,'end').angle;delete session.autoStartAngle;delete session.autoLineAngle;
 if(curve&&points.length>=2){
  try{applyFeature();}catch(error){notify(appErrorMessage(error));return true;}
  session.count+=points.length-1;
 }
 finishSketch(false);selected=null;stage='sketch';draftTouched=false;
 const next={...f,profile:curve?'line':'spline',mode:curve?'thin':'solid',name:'スケッチ',x:origin.x,y:origin.y,z:origin.z,width:defaults.width,angle:0,closed:false};
 splinePoints=!curve&&head?[[head.dot(basis.u),head.dot(basis.v)]]:[];splineClosed=false;splineTangents={};splineTangentLengths={};splineCloseHover=false;
 if(!curve){next.points=clone(splinePoints);next.tangents={};next.tangentLengths={};if($('spline-auto-tangent').checked&&Number.isFinite(session.lastDirection)){next.tangents.start=session.lastDirection;session.autoStartAngle=session.lastDirection;}}
 fillForm(next);sketch=true;sketchBasis=basis;sketchOrigin=origin;sketchWorkingFace=face;connectedSketch=session;
 firstPoint=curve?head:null;if(curve)lineVerticalIsV=Math.abs(sketchViewUp(camera,sketchBasis).dot(sketchBasis.v))>.5;chainStart=session.root?.clone()||head?.clone()||null;chainCount=session.count;lastDrawPoint=null;controls.enabled=false;
 $('continuous-line').checked=true;$('lock-length').checked=false;$('lock-angle').checked=false;if(curve&&head&&$('spline-auto-tangent').checked&&Number.isFinite(session.lastDirection)){session.autoLineAngle=session.lastDirection;$('lock-angle').checked=true;$('live-angle').value=session.lastDirection;}
 $('line-dimensions').hidden=!curve;$('place-line').disabled=!firstPoint;$('sketch-banner').hidden=false;host.style.cursor='crosshair';
 if(head){sketchMarker=new THREE.Points(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3()]),roundPointMaterial({color:0x087ba0,size:8,sizeAttenuation:false,depthTest:false}));sketchMarker.position.copy(head);sketchMarker.renderOrder=10;scene.add(sketchMarker);}
 updateConnectedSketchUI();if(!curve)updateSplinePreview();renderTree();syncFields();splineEditor?.update();
 $('status').textContent=(curve?'直線':'曲線')+'に切り替えました。'+(head?'直前の終点から続けて描けます。':'始点をクリックしてください。');
 return true;
}
const precise=n=>Number(n.toPrecision(14));
const fmt=n=>Number(n.toFixed(2)).toLocaleString('ja-JP',{maximumFractionDigits:2});
function refreshGrid(){
 const f={plane:gridPlane,x:0,y:0,z:0},basis=basisFor(f),step=Number($('snap-step').value)||10,extent=step*50,visible=gridVisibility[f.plane]!==false;
 const signature=JSON.stringify([f.plane,f.frame,0,step]);if(signature===gridSignature){applyGridVisibility();return;}gridSignature=signature;modelGridKey='';gridStep=step;lastGridStep=step;$('grid-scale').textContent='1目盛り：'+fmt(step)+' mm';host.dataset.gridStep=step;disposeObject(grid);grid=cadGrid(step,100);
 const matrix=new THREE.Matrix4().makeBasis(basis.u,basis.n.clone().negate(),basis.v);grid.applyMatrix4(matrix);
 const origin=new THREE.Vector3(f.x,f.y,f.z);grid.position.copy(basis.n).multiplyScalar(origin.dot(basis.n)-.03);grid.userData.plane=f.plane;host.dataset.gridOffset=String(origin.dot(basis.n));grid.visible=visible;scene.add(grid);applyGridVisibility();
}
$('snap-step').onchange=()=>{refreshGrid();nutPocketController?.current?.refreshGrid();if(sketch&&firstPoint&&['line','rect','circle'].includes($('profile').value))refreshSketchSnap();else if(sketch&&lastDrawPoint)previewEndpoint(lastDrawPoint);};
$('snap-enabled').onchange=()=>{if(snapMarker)snapMarker.visible=$('snap-enabled').checked;refreshSketchSnap();};
$('plane').addEventListener('change',()=>{if($('plane').value!=='CUSTOM'){activeFrame=null;gridPlane=$('plane').value;}refreshGrid();});

const sketchSnapCycle=createSketchSnapCycle(),sketchSnapFeedback=createSketchSnapFeedback(scene,host);let sketchGridSegmentsCache=null;
import {createSketchSnapIndex} from './sketch-snap-index.js';
const snapWindow=createSketchSnapIndex();
const snapReferences=createSnapReferenceCache(),inferenceView=createInferenceView(host,screenPoint);
const snapSettings=createSketchSnapSettings(()=>{clearSketchSnapChoice();refreshSketchSnap();});
const polygonSize=installPolygonSize(()=>{clearSketchSnapChoice();if(circleDiameterLocked||!lastSketchPointer)previewCircleInput();else refreshSketchSnap();});
let snapHistory={},activeInference=null,activeSizes=[];
const dimensionLayer=$('sketch-dim-guides').ownerSVGElement;
const drawRectangleSymmetry=createRectangleSymmetryGuide(dimensionLayer);
const drawEdgeSymmetries=[0,1].map(i=>createRectangleSymmetryGuide(dimensionLayer,i));
let rectangleGuide=null;
function beginRectangleGuide(hit){
 if($('profile').value!=='rect'||centerRectangle||channelMode)return null;
 // startFeature adopts the selected face's frame. Never use an expanded grid,
 // an offset construction plane or the combined limits of neighbouring bodies.
 const face=sketchWorkingFace;
 const selected=face?.bodyId&&face.outer?.length&&!face.workingGrid&&face.kind!=='plane';
 if(selected&&!meshes.get(face.bodyId)?.visible)return null;
 return rectangleGuides(sketchUV(hit),selected?{face}:{solids:snapHistory.refs?.solids});
}
function showRectangleGuides(){
 return sketch&&firstPoint&&rectangleGuide&&!lastSketchPointer?.altKey&&
  (!rectangleGuide.bodyId||meshes.get(rectangleGuide.bodyId)?.visible);
}
function availableRectangleGuide(){
 return showRectangleGuides()&&snapSettings.value.targets.symmetry&&!rectDimensionLocks.some(Boolean)?rectangleGuide.face:null;
}
function availableRectangleEdges(){
 return showRectangleGuides()&&snapSettings.value.targets.edgeSymmetry?rectangleGuide.edges:[];
}
const sketchUV=p=>[p.dot(sketchBasis.u),p.dot(sketchBasis.v)];
const sketchWorld=p=>sketchBasis.u.clone().multiplyScalar(p[0]).addScaledVector(sketchBasis.v,p[1]).addScaledVector(sketchBasis.n,sketchOrigin.dot(sketchBasis.n));
const sketchGridEnabled=()=>$('snap-enabled').checked&&snapSettings.value.targets.grid;
function clearSketchSnapChoice(){
 snapHistory={};activeInference=null;activeSizes=[];inferenceView.clear();sketchSnapCycle.clear();sketchSnapFeedback.clear();delete host.dataset.snapCandidates;delete host.dataset.snapCandidateIndex;}
function currentGridSketchSegments(offset){
 const visible=features.filter(f=>f.kind==='sketch'&&!f.groupHidden),key=[...sketchBasis.n.toArray(),offset,visible.map(f=>f.id).join(':')].join(',');
 if(sketchGridSegmentsCache?.revision===features&&sketchGridSegmentsCache.key===key)return sketchGridSegmentsCache.segments;
 const segments=[];for(const f of visible)if(f.profile!=='point')for(const {a,b}of sketchSegments(f))if([a,b].every(p=>Math.abs(p.dot(sketchBasis.n)-offset)<1e-5))segments.push([a,b]);
 sketchGridSegmentsCache={revision:features,key,segments};return segments;
}
function numericSketchSnapLocked(){return !!firstPoint&&($('profile').value==='line'&&($('lock-length').checked||$('lock-angle').checked)||$('profile').value==='rect'&&rectDimensionLocks.some(Boolean)||$('profile').value==='circle'&&circleDiameterLocked);}
function solidGridCrossings(displayGrid,offset,hit,options){
 const boundaries=sketchBoundarySnap.segments(meshes.values(),sketchBasis,offset);
 return gridBoundarySnap.candidates(displayGrid,boundaries,sketchBasis,offset,hit,screenPoint,options);
}
function sketchEdgeExtension(hit,offset,origin=null,direction=null,tolerance=8,near){
 const bodies=[...meshes.values()];
 const boundaries=sketchBoundarySnap.segments(bodies,sketchBasis,offset);
 const viewDirection=camera.getWorldDirection(new THREE.Vector3());
 return sketchBoundarySnap.extension(bodies,sketchBasis,offset,hit,screenPoint,{boundaries,origin,direction,viewDirection,tolerance,near,sourceVisible:p=>gridBoundaryPointVisible(p,camera,bodies)});
}
function sizeOptions(event){
 const {step,strength,targets}=snapSettings.value;
 const increment=targets.size&&$('snap-enabled').checked;
 return {step,strength,increment,altKey:event.altKey,enabled:increment||targets.equal};
}
function sizeSnapText(name,index=0){
 const ref=activeSizes[index]?.match;
 return (ref?ref.label+' '+Number(ref.size.toFixed(5))+' mm':name+'を'+snapSettings.value.step+' mm単位で吸着')+'（Altで解除）';
}
function snapSketchSize(point,event,refs){
 delete host.dataset.rectSnap;delete host.dataset.sizeSnap;
 activeSizes=[];
 if(!sketch||!firstPoint||arcDrag)return point;
 const profile=$('profile').value,kind=host.dataset.snapKind,previous=snapHistory.sizes||[];
 snapHistory.sizes=[];
 if(!['rect','line','circle'].includes(profile))return point;
 const options={...sizeOptions(event),start:firstPoint,point,project:screenPoint,kind,edge:snappedBoundaryEdge(point)};
 const matches=snapSettings.value.targets.equal?refs.matches:{};
 if(profile==='rect'){
  const locked=rectDimensionLocks.map((value,i)=>value||activeInference?.axes?.includes(i));
  const sliding=kind==='align'||kind==='edgeSymmetry'&&activeInference?.sliding&&!activeInference.fixed;
  const result=rectangleSizeSnap({...options,kind:sliding?'free':kind,basis:sketchBasis,locked,centered:centerRectangle,
   previous,matches:[matches.width,matches.height]});
  if(result.axes.length){
   host.dataset.rectSnap=result.axes.join(',');
   snapHistory.sizes=activeSizes=result.targets;
  }
  return result.point;
 }
 const diameter=profile==='circle',angleLocked=!diameter&&$('lock-angle').checked;
 const locked=diameter?circleDiameterLocked:$('lock-length').checked;
 if(angleLocked&&!locked&&kind==='free'&&$('live-angle').value&&Math.abs(Number($('live-angle').value))<=360)options.point=constrainedPoint(point);
 if(kind==='align'&&activeInference?.axes?.length===1){
  // Preserve the reference coordinate when an independent size can also fit.
  const direction=activeInference.axes[0]===0?sketchBasis.v:sketchBasis.u;
  options.kind='boundary';
  options.edge=[point.clone().addScaledVector(direction,-20000),point.clone().addScaledVector(direction,20000)];
 }
 const result=radialSizeResult({...options,factor:polygonMode?polygonSize.factor:diameter?2:1,polygon:polygonMode,angleLocked,locked,
  previous:previous[0],matches:polygonMode?[]:matches[diameter?'diameter':'length']});
 if(result){
  host.dataset.sizeSnap=polygonMode?'polygon':diameter?'diameter':'length';
  snapHistory.sizes=activeSizes=[result.target];
 }
 return result?.point??point;
}
function currentSizeSnap(){
 if(!sketch||!firstPoint||!lastDrawPoint||arcDrag)return '';
 if(polygonMode)return host.dataset.sizeSnap==='polygon'&&!circleDiameterLocked?polygonSize.name:'';
 if(host.dataset.sizeSnap==='diameter'&&$('profile').value==='circle'&&!circleDiameterLocked)return '直径';
 if(host.dataset.sizeSnap==='length'&&$('profile').value==='line'&&!$('lock-length').checked)return '長さ';
 return '';
}

// Infer directions and distances on the sketch plane. Orthographic camera
// projection is affine, so three samples suffice for all screen tolerances.
function smartCandidates(hit,event,context,angle,contact){
 if(event.altKey||arcDrag||context.rim)return [];
 const profile=$('profile').value;
 if(firstPoint&&(profile==='circle'&&circleDiameterLocked||profile==='line'&&$('lock-length').checked))return [];
 const zero=screenPoint(hit),u=screenPoint(hit.clone().add(sketchBasis.u)),v=screenPoint(hit.clone().add(sketchBasis.v));
 const distance=(a,b)=>Math.hypot((a[0]-b[0])*(u.x-zero.x)+(a[1]-b[1])*(v.x-zero.x),
  (a[0]-b[0])*(u.y-zero.y)+(a[1]-b[1])*(v.y-zero.y));
 const locked=profile==='rect'&&firstPoint?rectDimensionLocks:[];
 const edgeSymmetries=availableRectangleEdges();
 const items=inferenceCandidates({refs:context.refs,hit:sketchUV(hit),start:firstPoint?sketchUV(firstPoint):null,
  profile,options:snapSettings.value,distance,locked,angle,previous:snapHistory.smart,symmetry:availableRectangleGuide(),edgeSymmetries,
  contact:edgeSymmetries.length&&contact.kind!=='free'?{uv:sketchUV(contact.point),
   edge:(snappedBoundaryEdge(contact.point)??contact.boundary)?.map(sketchUV)}:null});
 return items.filter(c=>!locked.some(Boolean)||c.kind==='align'||c.kind==='edgeSymmetry').map(c=>({...c,point:sketchWorld(c.uv)}));
}

function snapToGrid(hit,event={}){
 const profile=$('profile').value,pointer=screenPoint(hit),offset=sketchOrigin.dot(sketchBasis.n);
 const {targets,strength}=snapSettings.value,threshold=snapThresholds(strength);
 const refs=snapReferences(features,meshes.values(),sketchBasis,offset,sketchBoundarySnap);
 const stamp=camera.isOrthographicCamera?[host.clientWidth,host.clientHeight,...camera.projectionMatrix.elements,
  ...camera.matrixWorldInverse.elements,offset,...sketchBasis.u.toArray(),...sketchBasis.v.toArray()].join(','):null;
 const near=snapWindow({stamp,cursor:pointer,project:screenPoint,uvToWorld:sketchWorld,tolerance:threshold.scale*8});
 const context={points:[],crossings:[],threshold,refs,targets,near};
 const lockedAngle=profile==='line'&&firstPoint&&$('lock-angle').checked&&!$('lock-length').checked?Number($('live-angle').value):null;
 const direction=lockedAngle!==null&&Number.isFinite(lockedAngle)?sketchBasis.u.clone().multiplyScalar(Math.cos(lockedAngle*Math.PI/180)).addScaledVector(sketchBasis.v,Math.sin(lockedAngle*Math.PI/180)):null;
 const bodies=[...meshes.values()],options={near,origin:direction?firstPoint:null,direction,tolerance:threshold.scale*8,accept:p=>gridBoundaryPointVisible(p,camera,bodies)};
 const key=JSON.stringify([sketchBasis.u.toArray(),sketchBasis.v.toArray(),offset,firstPoint?.toArray(),profile,polygonMode,centerRectangle,
  numericSketchSnapLocked(),lockedAngle,!!arcDrag,!!event.altKey,$('snap-enabled').checked,gridStep,camera.quaternion.toArray(),camera.zoom]);
 if(snapHistory.refs!==refs||snapHistory.key!==key)snapHistory={refs,key};
 if(!(firstPoint&&profile==='line'&&$('lock-length').checked)){
  if(sketchGridEnabled()&&targets.intersection){
   const displayGrid=sketchGrid?.visible?sketchGrid:grid;
   const solid=targets.boundary?solidGridCrossings(displayGrid,offset,hit,options):[];
   const drawn=gridBoundarySnap.candidates(displayGrid,currentGridSketchSegments(offset),sketchBasis,offset,hit,screenPoint,options);
   for(const [kind,crossings] of [['gridBoundary',solid],['gridSketch',drawn]])for(const c of crossings)context.crossings.push({...c,kind,segments:[c.boundary,c.gridLine]});
   context.crossings.sort((a,b)=>a.distance-b.distance);
  }
  if(!arcDrag&&targets.extension&&$('snap-enabled').checked)context.extension=sketchEdgeExtension(hit,offset,options.origin,direction,options.tolerance,near);
 }
 const automatic=automaticSketchSnap(hit,event,context),kind=host.dataset.snapKind;
 const distance=p=>{const q=screenPoint(p);return Math.hypot(q.x-pointer.x,q.y-pointer.y);};
 const locked=numericSketchSnapLocked()||arcDrag||context.rim;
 const extras=locked?[]:[...context.points.filter(c=>options.accept(c.point)),...context.crossings];
 if(context.extension)extras.push(context.extension);
 if(!locked){
  const boundary=targets.boundary&&sketchBoundarySnap.snap(meshes.values(),sketchBasis,offset,hit,screenPoint,options);
  if(boundary&&options.accept(boundary))extras.push({point:boundary,kind:'boundary',distance:distance(boundary)});
  const gridPoint=sketchGridIntersection(hit);
  if(gridPoint&&options.accept(gridPoint))extras.push({point:gridPoint,kind:'grid',distance:distance(gridPoint)});
 }
 const old=snapHistory.fixed;
 const exact=['center','endpoint','intersection','midpoint','circumference'].includes(kind);
 const releasePixels=(old?.kind==='midpoint'?2*threshold.scale:threshold.pixels)*threshold.release;
 if(old&&!exact&&distance(old.point)<releasePixels){
  extras.unshift(old);
 }
 const base=extras.find(c=>c.kind===kind&&c.point.distanceToSquared(automatic)<1e-12)||
  (kind==='gridLine'&&context.gridLine)||{point:automatic,kind,distance:distance(automatic)};
 const smart=smartCandidates(hit,event,context,lockedAngle,base);
 const suggested=smart[0];
 // Fixed contacts outrank suggestions. On a circular rim prefer the exact
 // tangent or quadrant over a point on its display tessellation.
 let preferred=base;
 if(!exact&&suggested){
  const rim=['quadrant','tangent'].includes(suggested.kind);
  if(kind==='free'||kind==='angle'&&(suggested.priority<1.5||suggested.distance+.25<base.distance)||
    rim&&(['boundary','referenceBoundary'].includes(kind)||
      ['grid','gridLine','gridSketch','gridBoundary'].includes(kind)&&suggested.point.distanceToSquared(base.point)<1e-10))preferred=suggested;
 }
 const samePoint=suggested&&suggested.point.distanceToSquared(base.point)<1e-10;
 if(suggested?.kind==='symmetry'&&(!exact||samePoint||suggested.distance<base.distance)){
  // Keep the opposite corner exact even when the grid or an offset is nearby.
  preferred=suggested;
 }else if(suggested?.kind==='edgeSymmetry'&&(!exact||samePoint)){
  // At a coincident grid crossing keep highlighting both original lines.
  preferred=samePoint&&base.segments?{...suggested,segments:base.segments}:suggested;
 }else if(old&&!exact&&extras.includes(old)&&(kind==='free'||kind==='angle'||base.distance>threshold.pixels*.5))preferred=old;
 let chosen=preferred;
 if(locked){
  sketchSnapCycle.clear();delete host.dataset.snapCandidates;delete host.dataset.snapCandidateIndex;
 }else{
  const items=[...extras,...smart];
  if(kind!=='free')items.push(base);
  items.sort((a,b)=>a.distance-b.distance);
  if(preferred.kind!=='free')items.unshift(preferred);
  chosen=sketchSnapCycle.resolve(items,pointer,refs,key)||base;
  host.dataset.snapCandidates=JSON.stringify(sketchSnapCycle.items.map(c=>({kind:c.kind,point:c.point.toArray()})));
  host.dataset.snapCandidateIndex=String(sketchSnapCycle.index);
 }
 snapHistory.fixed=!chosen.sliding&&['center','endpoint','midpoint','intersection','grid','gridSketch','gridBoundary','quadrant','tangent','spacing'].includes(chosen.kind)?chosen:null;
 activeInference=chosen.label?chosen:null;snapHistory.smart=activeInference?.id;
 host.dataset.snapKind=chosen.kind;sketchSnapFeedback.show(chosen,sketchBasis.n);
 return snapSketchSize(chosen.point,event,refs).clone();
}


window.addEventListener('keydown',e=>{
 if(e.key!=='Tab'||e.ctrlKey||e.altKey||e.metaKey||!sketch||arcDrag||!lastSketchPointer||numericSketchSnapLocked()||document.querySelector('dialog[open]')||document.activeElement?.matches('input:not([type=checkbox]):not([type=radio]),textarea,select,[contenteditable=true]'))return;
 const r=renderer.domElement.getBoundingClientRect(),p=referencePointer;if(!p||p.x<r.left||p.x>r.right||p.y<r.top||p.y>r.bottom||sketchSnapCycle.items.length<2)return;
 e.preventDefault();e.stopImmediatePropagation();sketchSnapCycle.cycle(e.shiftKey?-1:1);const hit=planePoint(lastSketchPointer);if(hit){if(firstPoint&&$('profile').value==='spline'){lastDrawPoint=hit.clone();updateSplinePreview(hit);showSnap(hit);}else if(firstPoint)previewEndpoint(hit);else showSnap(hit);}
},{capture:true});
renderer.domElement.addEventListener('pointerleave',e=>{if(!e.buttons)clearSketchSnapChoice();});

function sketchGridIntersection(hit){
 if(!sketchGridEnabled())return null;
 const point=localGridPoint(hit,sketchBasis,sketchWorkingFace,sketchOrigin.dot(sketchBasis.n),gridStep);
 const from=screenPoint(hit),to=screenPoint(point);
 return Math.hypot(to.x-from.x,to.y-from.y)<=snapThresholds(snapSettings.value.strength).pixels?point:null;
}
function automaticSketchSnap(hit,event={},context=null){
 delete host.dataset.sketchSnapAngle;
 delete host.dataset.sketchSnapAxis;
 
 const {targets,threshold,refs}=context,scale=threshold.scale;
 const pointer=screenPoint(hit),references=hingeReferences();
 const perimeterSnap=hingeCirclePerimeterPoint(pointer,references);
 if(targets.circle&&perimeterSnap){context.rim=true;host.dataset.snapKind='circumference';return perimeterSnap;}
 const directRim=hingeSketchUsesVisibleRim();
 let hingeSnap=null,hingeDistance=10,hingeDepth=Infinity;
 for(const ref of references){
  const points=directRim?hingeSketchRimPoints(ref):$('profile').value==='circle'?[]:[hingeSketchPoint(ref)].filter(Boolean);
  for(const p of points){
   const projected=screenPoint(p),distance=Math.hypot(projected.x-pointer.x,projected.y-pointer.y),depth=p.clone().project(camera).z;
   if(distance<hingeDistance-.5||Math.abs(distance-hingeDistance)<=.5&&depth<hingeDepth){hingeSnap=p;hingeDistance=distance;hingeDepth=depth;}
  }
 }
 if(targets.center&&hingeSnap){context.rim=true;host.dataset.snapKind='center';return hingeSnap;}
 const tolerance=threshold.pixels;let best=null,dist=tolerance,kind='grid';
 const consider=(p,k)=>{
  if(!targets[k])return;
  const a=screenPoint(p),d=Math.hypot(a.x-pointer.x,a.y-pointer.y);
  if(d>=(k==='midpoint'?2*scale:tolerance))return;
  context.points.push({point:p,kind:k,distance:d});
  if(d<dist){dist=d;best=p;kind=k;}
 };
 for(const {point,kind} of context.near(refs.points))consider(point,kind);
 if(targets.intersection)for(const p of context.near(getIntersectionPoints()))if(Math.abs(p.dot(sketchBasis.n)-sketchOrigin.dot(sketchBasis.n))<1e-4)consider(p,'intersection');
 if($('profile').value==='spline')for(const p of splinePoints)consider(sketchWorld(p),'endpoint');
 if(best){host.dataset.snapKind=kind;return best;}
 const lockedAngle=$('profile').value==='line'&&firstPoint&&$('lock-angle').checked&&!$('lock-length').checked?Number($('live-angle').value):null;
 const direction=lockedAngle!==null&&Number.isFinite(lockedAngle)?sketchBasis.u.clone().multiplyScalar(Math.cos(lockedAngle*Math.PI/180)).addScaledVector(sketchBasis.v,Math.sin(lockedAngle*Math.PI/180)):null;
 const offset=sketchOrigin.dot(sketchBasis.n),options={near:context.near,origin:direction?firstPoint:null,direction,tolerance:scale*8};
 const boundaryExtension=context?.extension?.projected||context?.extension?.boundaryCrossing?context.extension:null;
 if(sketchGridEnabled()&&!(firstPoint&&$('profile').value==='line'&&$('lock-length').checked)){
  const crossing=context?.crossings[0];
  if(crossing&&(!boundaryExtension||crossing.distance<=boundaryExtension.distance)){host.dataset.snapKind=crossing.kind;return crossing.point;}
 }
 if(targets.direction&&sketch&&firstPoint&&$('profile').value==='line'&&!arcDrag&&!$('lock-length').checked&&!event.altKey){
  const result=snapSketchLinePerpendicular(sketchUV(hit),sketchUV(firstPoint),context.near(refs.lines,'line'),{project:p=>screenPoint(sketchWorld(p)),angle:lockedAngle,scale});
  if(result.snapped){host.dataset.snapKind=result.kind==='solid'?'perpendicularBoundary':'perpendicularSketch';return sketchWorld(result.point);}
 }
 if(boundaryExtension){host.dataset.snapKind=boundaryExtension.kind;return boundaryExtension.point;}
 const boundary=targets.boundary&&sketchBoundarySnap.snap(meshes.values(),sketchBasis,offset,hit,screenPoint,options);
 const reference=targets.boundary&&sketchWorkingFace&&meshes.get(sketchWorkingFace.bodyId)?.visible?sketchBoundarySnap.reference(referenceFaceGrid(sketchWorkingFace),sketchBasis,offset,hit,screenPoint,options):null;
 const distance=p=>{const q=screenPoint(p);return Math.hypot(q.x-pointer.x,q.y-pointer.y);};
 if(reference&&(!boundary||distance(reference)<distance(boundary))){host.dataset.snapKind='referenceBoundary';return reference;}
 if(boundary&&(!context?.extension||distance(boundary)<=context.extension.distance)){host.dataset.snapKind='boundary';return boundary;}
 if(context?.extension){host.dataset.snapKind='edgeExtension';return context.extension.point;}
 if(sketch&&firstPoint&&$('profile').value==='line'&&!arcDrag&&!$('lock-length').checked&&!event.altKey&&targets.direction){const world=p=>sketchBasis.u.clone().multiplyScalar(p[0]).addScaledVector(sketchBasis.v,p[1]).addScaledVector(sketchBasis.n,offset),result=snapSketchLineAxis([hit.dot(sketchBasis.u),hit.dot(sketchBasis.v)],[firstPoint.dot(sketchBasis.u),firstPoint.dot(sketchBasis.v)],{project:p=>screenPoint(world(p)),angle:lockedAngle,scale});if(result.snapped){host.dataset.snapKind='axis';const labels={XY:['X','Y'],XZ:['X','Z'],YZ:['Z','Y'],CUSTOM:['作図X','作図Y']};host.dataset.sketchSnapAxis=(labels[$('plane').value]||labels.CUSTOM)[result.axis==='x'?0:1];return world(result.point);}}
 if(sketch&&firstPoint&&$('profile').value==='line'&&!arcDrag&&!$('lock-length').checked&&!event.altKey&&sketchGridEnabled()){
  const uv=p=>[p.dot(sketchBasis.u),p.dot(sketchBasis.v)],world=p=>sketchBasis.u.clone().multiplyScalar(p[0]).addScaledVector(sketchBasis.v,p[1]).addScaledVector(sketchBasis.n,offset),origin=uv(firstPoint),point=uv(hit),delta=[point[0]-origin[0],point[1]-origin[1]],angled=lockedAngle===null&&$('line-angle-snap').checked?snapSketchLineAngle(delta,{project:p=>screenPoint(world([origin[0]+p[0],origin[1]+p[1]])),step:sketchAngleStep($('line-angle-step').value),scale}):null,angle=lockedAngle??(angled?.snapped&&Math.abs(angled.angle/90-Math.round(angled.angle/90))<1e-9?angled.angle:null);
  if(angle!==null){const displayGrid=sketchGrid?.visible?sketchGrid:grid,segments=gridBoundarySnap.segments(displayGrid,sketchBasis,offset).map(segment=>({a:uv(segment[0]),b:uv(segment[1]),world:segment})),result=snapSketchLineToGrid(point,origin,segments,{angle,tolerance:8*scale,project:p=>screenPoint(world(p))});if(result.snapped){const target=world(result.point);if(gridBoundaryPointVisible(target,camera,[...meshes.values()])){host.dataset.snapKind='gridLine';host.dataset.sketchSnapAngle=String(angle);const candidate={point:target,kind:'gridLine',distance:result.distance,segments:[result.segment.world]};if(context){context.gridLine=candidate;context.points.push(candidate);}return target;}}}
 }
 const gridPoint=sketchGridIntersection(hit);
 if(gridPoint){host.dataset.snapKind='grid';return gridPoint;}
 if(sketch&&firstPoint&&$('profile').value==='line'&&!arcDrag&&!$('lock-angle').checked&&$('line-angle-snap').checked&&!event.altKey){const delta=hit.clone().sub(firstPoint),world=p=>firstPoint.clone().addScaledVector(sketchBasis.u,p[0]).addScaledVector(sketchBasis.v,p[1]),result=snapSketchLineAngle([delta.dot(sketchBasis.u),delta.dot(sketchBasis.v)],{project:p=>screenPoint(world(p)),step:sketchAngleStep($('line-angle-step').value),scale});if(result.snapped){host.dataset.snapKind='angle';host.dataset.sketchSnapAngle=String(result.angle);return world(result.point);}}
 host.dataset.snapKind='free';return hit.clone();
}
function showSnap(hit,basis=sketchBasis){
 const datum=sketch&&sketchWorkingFace?.workOrigin?datumUV(sketchWorkingFace,basis):null;
 const coordinate=activeInference?.kind==='symmetry'||activeInference?.kind==='edgeSymmetry'?n=>Number(n.toFixed(5)):datum?n=>fmt(Math.abs(n)<.005?0:n):fmt;
 if(sketch)sketchBannerPoint=hit;
 const kind=host.dataset.snapKind||'grid',labels={gridLine:'＋ グリッド線',gridSketch:'× グリッドとスケッチ線の交点',gridBoundary:'× グリッドとソリッドの交点',edgeExtension:'× ソリッドの辺を延長した交点',perpendicularBoundary:'⊥ ソリッド境界へ垂直',perpendicularSketch:'⊥ スケッチ線へ垂直',axis:'⊥ '+(host.dataset.sketchSnapAxis||'作図')+'軸へ垂直',angle:'∠ '+(host.dataset.sketchSnapAngle||'0')+'°（'+sketchAngleStep($('line-angle-step').value)+'°吸着）',endpoint:'□ 端点',midpoint:'△ 中点',center:'⊙ 中心',point:'● スケッチ点',circumference:'◯ 円周',boundary:'◇ ソリッド境界',referenceBoundary:'◇ フィレット前の境界',grid:'＋ 交点',free:'自由位置',intersection:'× 交点'},icons={gridLine:'+',gridSketch:'×',gridBoundary:'×',edgeExtension:'×',perpendicularBoundary:'⊥',perpendicularSketch:'⊥',axis:'⊥',angle:'∠',endpoint:'□',midpoint:'△',center:'⊙',point:'●',circumference:'◯',boundary:'◇',referenceBoundary:'◇',grid:'+',free:'○',intersection:'×'};if(activeInference?.kind===kind){labels[kind]=activeInference.label+(kind==='edgeSymmetry'?' ／ 座標':'');icons[kind]=inferenceSymbol(kind);}
 const p=hit.clone().project(camera);$('snap-icon').hidden=kind==='free'||kind==='grid'&&!$('snap-enabled').checked;$('snap-icon').textContent=icons[kind];$('snap-icon').style.color=inferenceSymbol(kind)||['gridLine','gridSketch','gridBoundary','edgeExtension','angle','axis','perpendicularBoundary','perpendicularSketch'].includes(kind)?'#087f5b':'';$('snap-icon').style.left=((p.x+1)/2*host.clientWidth)+'px';$('snap-icon').style.top=((-p.y+1)/2*host.clientHeight)+'px';$('snap-readout').hidden=false;$('snap-readout').textContent=labels[kind]+(datum?' 作業原点から ':' ')+coordinate(hit.dot(basis.u)-(datum?.[0]||0))+' , '+coordinate(hit.dot(basis.v)-(datum?.[1]||0))+' mm · '+(sketchGridEnabled()?'グリッド '+gridStep+' mm':'グリッド吸着 OFF')+(sketchSnapCycle.items.length>1?' ／ 候補 '+(sketchSnapCycle.index+1)+'/'+sketchSnapCycle.items.length+' · Tabで切替（Shiftで逆順）':'');
 const size=currentSizeSnap(),matching=[];
 if(size){
  const fixed=size==='長さ'&&$('lock-angle').checked;
  const detail=fixed?'角度を固定':$('snap-readout').textContent.replace(/^自由位置 /,'');
  $('snap-readout').textContent=sizeSnapText(size)+'　'+detail;
  if(activeSizes[0]?.match)matching.push(activeSizes[0].match);
 }else if(sketch&&firstPoint&&$('profile').value==='rect'&&host.dataset.rectSnap){
  const snapped=host.dataset.rectSnap.split(',').filter(i=>!rectDimensionLocks[i]);
  const summary=snapped.map(i=>{
   if(activeSizes[i]?.match)matching.push(activeSizes[i].match);
   return i==='0'?'幅':'高さ';
  });
  if(snapped.length)$('snap-readout').textContent=(matching.length?snapped.map((axis,i)=>sizeSnapText(summary[i],axis)).join(' ／ '):sizeSnapText(summary.join('・')))+'　'+$('snap-readout').textContent;
 }else if(arcDrag?.result&&host.dataset.sizeSnap==='arc'){
  $('snap-readout').textContent='半径 '+Number(arcDrag.result.radius.toFixed(5))+' mm ／ '+sizeSnapText('半径');
 }
 inferenceView.show(activeInference,matching,hit,sketchWorld);
}
function finishSketch(message=true){rectangleGuide=null;drawRectangleSymmetry();for(const draw of drawEdgeSymmetries)draw();if(sketch&&$('profile').value==='point')boxSelection?.cancel();splineDisplayFeature=null;splineEditor?.closeSimplify();clearSketchSnapChoice();lineConstruction=false;constructionToggle.hidden=true;solidBoundaryFillLabel.hidden=true;solidBoundaryFill?.clear({forget:true});delete host.dataset.drawingConstruction;lastSketchPointer=null;delete host.dataset.sizeSnap;sketchBannerPoint=null;delete host.dataset.sketchSnapAngle;delete host.dataset.sketchSnapAxis;connectedSketch=null;updateConnectedSketchUI();splineEditor?.cancelDrag();splineEditor?.closeMenu();pendingDrawingFace=sketchWorkingFace=null;$('sketch-dimensions').hidden=true;$('center-rectangle-guides').setAttribute('hidden','');$('center-rectangle-origin').setAttribute('hidden','');polygonMode=false;channelMode=false;channelReverse=false;channelDirection.hidden=true;channelEditDirection.hidden=true;channelResize?.hide();channelArrow?.hide();restoreChannelSource();$('profile').querySelector('[value=rect]').textContent='長方形';$('polygon-dimensions').hidden=true;clearArcDrag();$('circle-dimensions').hidden=true;if(!sketch)return;if(sketchPan){const id=sketchPan.id;sketchPan=null;if(renderer.domElement.hasPointerCapture(id))renderer.domElement.releasePointerCapture(id);}$('snap-icon').hidden=true;if(splinePreview){disposeObject(splinePreview);splinePreview=null;}delete host.dataset.splinePreviewPoints;sketch=false;firstPoint=null;lastDrawPoint=null;chainStart=null;chainCount=0;controls.enabled=true;$('sketch-banner').hidden=true;$('line-dimensions').hidden=true;$('snap-readout').hidden=true;host.style.cursor='';for(const marker of [sketchMarker,snapMarker])if(marker)disposeObject(marker);sketchMarker=null;snapMarker=null;if(message)notifySketchFinished(sketchSession());}
function stopLineDrawing(){if(stage!=='sketch'||$('profile').value!=='line')return false;$('cancel').click();$('status').textContent='線分の作図を終了しました。確定済みの線は残ります';return true;}
$('end-sketch').onclick=()=>{if(!stopLineDrawing())finishSketch();};
$('draw').onclick=()=>{dimensionMeasure?.close();const wasSketchStage=stage==='sketch',workingFace=pendingDrawingFace||sketchWorkingFace,previousZoom=camera.zoom;
 finishSketch(false);$('measurement').hidden=true;
 if(stage!=='sketch'||selected!==null){const existing=current();selected=null;stage='sketch';existing.name='スケッチ';fillForm(existing);renderTree();}
 rectDimensionLocks=[false,false];circleDiameterLocked=false;$('lock-diameter').checked=false;$('circle-dimension-error').textContent='';$('live-diameter').value=$('diameter').value;splinePoints=[];splineClosed=false;splineTangents={};splineTangentLengths={};splineCloseHover=false;draftTouched=false;syncFields();const f=current(),previousView=pendingDrawingView;pendingDrawingView=null;const basis=basisFor(f),preserveView=wasSketchStage&&previousView&&basis.n.distanceTo(previousView.basis.n)<1e-5&&basis.v.distanceTo(previousView.basis.v)<1e-5&&Math.abs(planeCoordinates(f).offset-previousView.offset)<1e-5;if(![f.x,f.y,f.z].every(Number.isFinite))return;
 if(!preserveView)controls.update();sketch=true;firstPoint=null;lastDrawPoint=null;sketchOrigin=new THREE.Vector3(f.x,f.y,f.z);sketchBasis=getBasis();connectedSketch=f.profile==='spline'?{root:null,count:0}:null;sketchWorkingFace=workingFace&&basisFor(workingFace).n.distanceTo(sketchBasis.n)<1e-5&&Math.abs(workingFace.offset-sketchOrigin.dot(sketchBasis.n))<1e-5?workingFace:null;refreshGrid();
 controls.enabled=false;if(!preserveView){const viewUp=sketchViewUp(camera,sketchBasis);controls.target.copy(sketchOrigin);camera.up.copy(viewUp);camera.position.copy(sketchOrigin).addScaledVector(sketchBasis.n,180);camera.zoom=previousZoom;camera.updateProjectionMatrix();resetViewControls(sketchOrigin,false);camera.lookAt(sketchOrigin);camera.updateMatrixWorld(true);if(sketchWorkingFace?.outer){const bounds=faceGridBounds(referenceFaceGrid(sketchWorkingFace),['100','200'].includes($('face-grid-scope').value)?$('face-grid-scope').value:'face'),box=new THREE.Box3();for(const u of bounds.u)for(const v of bounds.v)box.expandByPoint(worldPoint(sketchWorkingFace,[u,v]));const target=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(target){camera.zoom=Math.min(previousZoom,camera.zoom);camera.updateProjectionMatrix();controls.target.copy(target);resetViewControls(target,false);camera.lookAt(target);camera.updateMatrixWorld(true);}}}host.dataset.sketchViewAlignment=String(-camera.getWorldDirection(new THREE.Vector3()).dot(sketchBasis.n));const number=sketchEntryNumber(f);if(number!==enteredSketchNumber)notifySketchEntered(number);
 $('sketch-banner').hidden=false;host.style.cursor='crosshair';$('view-label').textContent=(f.plane==='CUSTOM'?'選択した平面':f.plane)+' スケッチ';
 updateConnectedSketchUI();$('line-dimensions').hidden=f.profile!=='line';$('line-dimensions-hint').textContent='始点をクリックしてください';$('place-line').disabled=true;
 $('lock-length').checked=false;$('lock-angle').checked=false;$('live-length').value=f.width;$('live-angle').value=f.angle;$('dimension-error').textContent='';
 notify(f.profile==='point'?'クリックで点を配置 · 左ドラッグで範囲の中心に点を配置 · Escで終了':f.profile==='spline'?'フィット点をクリック · Backspaceで1点戻す · 始点で閉じる / Enterで確定':f.profile==='circle'?'中心、円周の順にクリック':f.profile==='rect'&&centerRectangle?'中心、角の順にクリック。幅・高さで全体の寸法を指定できます':'始点、終点の順にクリック。Enterで確定、Escで中止できます');
};
function planePoint(event,{snap=true}={}){if(sketch&&snap)lastSketchPointer={clientX:event.clientX,clientY:event.clientY,altKey:!!event.altKey};const rect=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);const hit=new THREE.Vector3();return raycaster.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(sketchBasis.n,sketchOrigin),hit)?(snap?snapToGrid(hit,event):hit):null;}
function constrainedPoint(hit){if($('profile').value==='circle'&&firstPoint&&circleDiameterLocked){const diameter=polygonMode?polygonSize.radius()*2:Number($('live-diameter').value);if(!Number.isFinite(diameter)||diameter<.1||diameter>10000)throw Error('直径は0.1〜10000 mmで入力してください');const direction=hit.clone().sub(firstPoint);direction.addScaledVector(sketchBasis.n,-direction.dot(sketchBasis.n));if(direction.length()<1e-8)direction.copy(sketchBasis.u);return firstPoint.clone().addScaledVector(direction.normalize(),diameter/2);}
 if($('profile').value==='rect'&&firstPoint){const d=hit.clone().sub(firstPoint),values=[d.dot(sketchBasis.u),d.dot(sketchBasis.v)];for(let i=0;i<2;i++)if(rectDimensionLocks[i]){const input=$('sketch-dim-'+i),value=Number(input.value);if(!input.value||!Number.isFinite(value)||value<.1||value>10000)throw Error('幅・高さは0.1〜10000 mmで入力してください');values[i]=(values[i]<0?-1:1)*value/(centerRectangle?2:1);}return firstPoint.clone().addScaledVector(sketchBasis.u,values[0]).addScaledVector(sketchBasis.v,values[1]);}
 if($('profile').value!=='line'||!firstPoint)return hit;
 const delta=hit.clone().sub(firstPoint);let length=delta.length(),angle=Math.atan2(delta.dot(sketchBasis.v),delta.dot(sketchBasis.u))*180/Math.PI;
 if($('lock-length').checked){length=Number($('live-length').value);if(!$('live-length').value||!Number.isFinite(length)||length<.1||length>10000)throw Error('長さは0.1〜10000mmで入力してください');}
 if($('lock-angle').checked){angle=Number($('live-angle').value);if(!$('live-angle').value||!Number.isFinite(angle)||Math.abs(angle)>360)throw Error('角度は−360〜360°で入力してください');}
 return firstPoint.clone().addScaledVector(sketchBasis.u,length*Math.cos(angle*Math.PI/180)).addScaledVector(sketchBasis.v,length*Math.sin(angle*Math.PI/180));
}
function updateDraw(point){
 draftTouched=true;
 const delta=point.clone().sub(firstPoint),du=delta.dot(sketchBasis.u),dv=delta.dot(sketchBasis.v);let center;
 if($('profile').value==='circle'){center=firstPoint;$('diameter').value=precise(Math.max(.1,Math.hypot(du,dv)*2));$('angle').value=polygonMode?precise(Math.atan2(dv,du)*180/Math.PI):0;if(polygonMode&&!circleDiameterLocked)$('polygon-radius').value=Number((Math.hypot(du,dv)*polygonSize.factor).toFixed(5));if(!circleDiameterLocked&&document.activeElement!==$('live-diameter'))$('live-diameter').value=Number(Number($('diameter').value).toFixed(activeSizes[0]?.match?5:2));}
 else{center=$('profile').value==='rect'&&centerRectangle?firstPoint.clone():firstPoint.clone().add(point).multiplyScalar(.5);if($('profile').value==='line'){
  const length=Math.hypot(du,dv),angle=Math.atan2(dv,du)*180/Math.PI;$('width').value=precise(Math.max(.1,length));$('angle').value=precise(angle);
  if(!$('lock-length').checked)$('live-length').value=Number(length.toFixed(activeSizes[0]?.match?5:2));if(!$('lock-angle').checked)$('live-angle').value=Number(angle.toFixed(2));
 }else{$('width').value=precise(Math.max(.1,Math.abs(du)*(centerRectangle?2:1)));$('height').value=precise(Math.max(.1,Math.abs(dv)*(centerRectangle?2:1)));$('angle').value=0;}}
 for(const k of ['x','y','z'])$(k).value=precise(center[k]);syncFields();
}
function previewEndpoint(hit){try{lastDrawPoint=hit.clone();const p=constrainedPoint(hit);if(firstPoint)updateDraw(p);showSnap(p);if(firstPoint&&$('profile').value==='line'&&($('lock-length').checked||$('lock-angle').checked)&&host.dataset.snapKind!=='gridLine'){if(!currentSizeSnap()&&!activeInference)$('snap-readout').textContent='寸法を固定（交点吸着より優先）';if(snapMarker)snapMarker.visible=false;}$('dimension-error').textContent='';$('circle-dimension-error').textContent='';return p;}catch(e){$('dimension-error').textContent=appErrorMessage(e);$('circle-dimension-error').textContent=appErrorMessage(e);return null;}}
function placeEndpoint(hit){
 const p=previewEndpoint(hit);if(!p)return;const delta=p.clone().sub(firstPoint);if(delta.length()<($('profile').value==='circle'?.049999:$('profile').value==='rect'&&centerRectangle?.049999:.1)||($('profile').value==='rect'&&(Math.abs(delta.dot(sketchBasis.u))<(centerRectangle?.05:.1)||Math.abs(delta.dot(sketchBasis.v))<(centerRectangle?.05:.1)))){notify(activeInference?.kind==='edgeSymmetry'?'辺の点対称に合っています。辺から直角に動かして幅や高さを決めてください。':'始点から離れた終点を指定してください');return;}
 const repeatRectangle=$('profile').value==='rect',repeatChannel=channelMode,continuous=$('profile').value==='line'&&$('continuous-line').checked;
 const nextConstruction=lineConstruction;const nextConnected=connectedSketch?{...connectedSketch,count:connectedSketch.count+1,lastDirection:Math.atan2(delta.dot(sketchBasis.v),delta.dot(sketchBasis.u))*180/Math.PI,autoLineAngle:undefined}:null;
 const nextOrigin=sketchOrigin.clone(),nextBasis=sketchBasis,nextFace=sketchWorkingFace,root=chainStart?.clone()||firstPoint.clone(),count=chainCount+1,closed=count>=3&&root.distanceTo(p)<1e-5;
 try{selected=null;const placed=applyFeature();if(continuous&&!closed){
  selected=null;stage='sketch';sketch=true;firstPoint=p.clone();lastDrawPoint=null;sketchOrigin=nextOrigin;sketchBasis=nextBasis;sketchWorkingFace=nextFace;connectedSketch=nextConnected;lineConstruction=nextConstruction;updateConnectedSketchUI();chainStart=root;chainCount=count;controls.enabled=false;draftTouched=false;dropPreview();
  $('sketch-banner').hidden=false;$('line-dimensions').hidden=false;$('place-line').disabled=false;$('line-dimensions-hint').textContent='次の終点をクリック · Escで線分を終了';$('lock-length').checked=false;$('lock-angle').checked=false;host.style.cursor='crosshair';
  sketchMarker=new THREE.Points(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3()]),roundPointMaterial({color:0x087ba0,size:8,sizeAttenuation:false,depthTest:false}));sketchMarker.position.copy(p);sketchMarker.renderOrder=10;scene.add(sketchMarker);$('status').textContent='線を追加しました。続けて終点をクリック（Escで終了）';
 }else if(repeatRectangle){
  channelMode=repeatChannel;channelDirection.hidden=!channelMode;selected=null;stage='sketch';sketch=true;firstPoint=null;lastDrawPoint=null;chainStart=null;chainCount=0;sketchOrigin=nextOrigin;sketchBasis=nextBasis;sketchWorkingFace=nextFace;controls.enabled=false;draftTouched=false;rectDimensionLocks=[false,false];dropPreview();syncFields();renderTree();
  $('sketch-banner').hidden=false;$('sketch-dimensions').hidden=true;$('line-dimensions').hidden=true;$('place-line').disabled=true;host.style.cursor='crosshair';
  if(document.activeElement?.closest('#sketch-dimensions'))document.activeElement.blur();
  notify(channelMode?'コの字を追加しました。次の始点をクリック · Escで作図終了':centerRectangle?'中心長方形を追加しました。次の中心をクリック · Escで作図終了':'長方形を追加しました。次の始点をクリック · Escで作図終了');
 }else{draftTouched=false;notify(closed?'輪郭が閉じました。スケッチを終了して領域を選択してください':'図形を追加しました');}if(placed?.boundaryFill){const count=placed.boundaryFill.added.reduce((n,f)=>n+f.points.length-(f.closed?0:1),0);notify('ソリッド境界 '+count+'辺をスケッチ線として取り込み、輪郭を閉じました');}}
 catch(e){$('dimension-error').textContent=appErrorMessage(e);notify(appErrorMessage(e));}
}
for(const part of ['length','angle']){
 $('live-'+part).addEventListener('input',()=>{if(part==='angle'&&connectedSketch)delete connectedSketch.autoLineAngle;$('lock-'+part).checked=true;if(firstPoint)previewEndpoint(lastDrawPoint||firstPoint.clone().addScaledVector(sketchBasis.u,50));});
 $('lock-'+part).addEventListener('change',()=>{
  if(part==='angle'&&connectedSketch)delete connectedSketch.autoLineAngle;
  if(!firstPoint)return;
  if(!$('lock-'+part).checked&&lastSketchPointer&&lastDrawPoint)refreshSketchSnap();
  else previewEndpoint(lastDrawPoint||firstPoint.clone().addScaledVector(sketchBasis.u,50));
 });
}
$('line-dimensions').onsubmit=e=>{e.preventDefault();if(!firstPoint)return;$('lock-length').checked=true;$('lock-angle').checked=true;placeEndpoint(lastDrawPoint||firstPoint.clone().addScaledVector(sketchBasis.u,50));};
renderer.domElement.addEventListener('wheel',e=>{
 if(!moveTool?.active)return;
 e.preventDefault();
 e.stopImmediatePropagation();
 if(e.shiftKey){
  const raw=Math.abs(e.deltaY)>1e-6?e.deltaY:e.deltaX;
  if(!Number.isFinite(raw)||!raw)return;
  const pixels=raw*(e.deltaMode===1?16:e.deltaMode===2?host.clientHeight:1),step=THREE.MathUtils.clamp(pixels,-180,180)*.3;
  const start={position:camera.position.clone(),target:controls.target.clone(),up:camera.up.clone(),origin:false},view=orbitView(start,step,0);
  camera.position.copy(view.position);camera.up.copy(view.up);controls.target.copy(view.target);camera.lookAt(view.target);camera.updateMatrixWorld(true);
  host.dataset.cameraHeight=String(camera.position.z);
  return;
 }
 const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?100:1)*(e.ctrlKey?10:1);
 if(!Number.isFinite(delta)||!delta)return;
 zoomAtPointer(camera,controls.target,renderer.domElement.getBoundingClientRect(),e.clientX,e.clientY,THREE.MathUtils.clamp(camera.zoom*Math.pow(.95,controls.zoomSpeed*delta*.01),controls.minZoom,controls.maxZoom));
},{capture:true,passive:false});
renderer.domElement.addEventListener('wheel',e=>{if(!sketch)return;e.preventDefault();zoomAtPointer(camera,controls.target,renderer.domElement.getBoundingClientRect(),e.clientX,e.clientY,THREE.MathUtils.clamp(camera.zoom*Math.exp(-Math.sign(e.deltaY)*.15),.002,10000));refreshGrid();},{passive:false});
function updateSplinePreview(hit=null){
 if(sketch&&preview)dropPreview();
 const points=splinePoints.map(p=>[...p]);
 splineCloseHover=false;
 if(hit&&points.length>=3){const f=current(),start=screenPoint(worldPoint({...f,offset:planeCoordinates(f).offset},points[0])),end=screenPoint(hit);splineCloseHover=Math.hypot(start.x-end.x,start.y-end.y)<=11;}
 if(hit&&points.length&&!splineCloseHover&&!splineClosed){const next=[hit.dot(sketchBasis.u),hit.dot(sketchBasis.v)],last=points.at(-1);if(Math.hypot(next[0]-last[0],next[1]-last[1])>1e-7)points.push(next);}
 splineDisplayFeature={...current(),points,closed:splineClosed||splineCloseHover};host.dataset.splinePreviewPoints=String(points.length);
 if(points.length<2){if(splinePreview){disposeObject(splinePreview);splinePreview=null;}return;}
 const geometry=makeSketchGeometry(splineDisplayFeature);
 if(splinePreview){updateSketchLine(splinePreview,geometry);}
 else{splinePreview=sketchLine(geometry,{color:0x087ca5,depthTest:false,order:5});splinePreview.renderOrder=5;scene.add(splinePreview);}
}
renderer.domElement.addEventListener('pointermove',e=>{if(holeActive){if(e.buttons){holeHoverFace=null;$('snap-icon').hidden=true;$('snap-readout').hidden=true;return;}hoverHolePoint(e);return;}if(!sketch||splineEditor?.menuOpen)return;if(arcDrag){updateArcDrag(e);return;}const hit=planePoint(e);if(hit){if($('profile').value==='spline'){lastDrawPoint=hit.clone();updateSplinePreview(hit);showSnap(hit);return;}if(firstPoint)previewEndpoint(hit);else showSnap(hit);}});
renderer.domElement.addEventListener('pointerleave',()=>{if(sketch||holeActive){$('snap-icon').hidden=true;$('snap-readout').hidden=true;if(holeActive)holeHoverFace=null;if(sketch&&$('profile').value==='spline')updateSplinePreview();}});
function placeSketchPoint(hit){
 try{
  const point={...current(),id:crypto.randomUUID(),name:'点',x:hit.x,y:hit.y,z:hit.z};
  validateFeature(point);setProject([...features,point]);selected=null;draftTouched=false;
  notify('点を配置しました · 続けてクリックまたはドラッグ / Escで終了');
 }catch(error){notify(appErrorMessage(error));}
}
let down=null;renderer.domElement.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};startArcDrag(e);});
renderer.domElement.addEventListener('pointerup',e=>{
 if(perpendicularSketchTool?.active)return;
 if(filletInspectionOpen())return;
 if(nutPocketController?.active){if(e.button===0&&down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<=5)nutPocketController?.current?.pick(e);return;}
 if(printSupportController?.active){if(e.button===0&&down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<=5)printSupportController.pick(e);return;}
 if(assemblyController?.active){if(e.button===0&&down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<=5)assemblyController.pick(e);return;}
 if(arcDrag){const dragged=arcDrag.moved;if(dragged){commitArcDrag(e);return;}clearArcDrag();}if(deletingSketch){if(e.button===0)eraseSketchAt(e);return;}if(moveTool?.active||sketchMoveTool?.active||sketchVertexRotation?.active)return;if(e.button!==0||!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)return;fragmentSelection=null;
 if(solidWorkflow.active){solidWorkflow.pick(e);return;}
 if(selectionAssist?.click(e))return;
 if(interiorEdgeTool?.pickAdjustment(camera,renderer.domElement.getBoundingClientRect(),e.clientX,e.clientY))return;
 if(threadMateController?.active){threadMateController?.current?.pick(e);return;}if($('tools-dialog').open){if(!offsetPlanePreview?.interacting)pickCommandReference(e).catch(error=>{if($('tools-dialog').open)$('cad-error').textContent=appErrorMessage(error);});return;}if(holeActive){pickHolePoint(e);return;}if(!sketch&&['model','sketch'].includes(stage)&&!pendingExtrude&&!extrusionBusy&&sketchConstraintsController?.pickPoint(e))return;if(!sketch&&['model','sketch'].includes(stage)&&!pendingExtrude&&!extrusionBusy&&!e.ctrlKey&&!e.metaKey&&(stage==='sketch'||selectionMode==='auto')&&pickSketchVertex(e))return;if(!sketch&&stage==='sketch'&&pickSketchEdge(e))return;if(sketch){const hit=planePoint(e);if(!hit)return;if($('profile').value==='point'){placeSketchPoint(hit);return;}if($('profile').value==='spline'){if(closeConnectedSpline(hit))return;if(splineEditor?.nearStart(e)){closeSpline();return;}if(splinePoints.length>=200){notify('フィット点は200点までです');return;}const next=[hit.dot(sketchBasis.u),hit.dot(sketchBasis.v)];if(splinePoints.some(p=>Math.hypot(p[0]-next[0],p[1]-next[1])<1e-7)){notify('同じ位置には点を追加できません');return;}splinePoints.push(next);if(connectedSketch&&!connectedSketch.root)connectedSketch.root=hit.clone();updateSplinePreview();draftTouched=false;$('status').textContent=splinePoints.length+' 点を配置 · 右クリックで曲線・直線切替 / Enterで確定 / Escで中止';return;}if(!firstPoint){firstPoint=hit;lineVerticalIsV=Math.abs(sketchViewUp(camera,sketchBasis).dot(sketchBasis.v))>.5;if(connectedSketch&&!connectedSketch.root)connectedSketch.root=hit.clone();chainStart=hit.clone();chainCount=0;lastDrawPoint=null;sketchMarker=new THREE.Points(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3()]),roundPointMaterial({color:0x087ba0,size:8,sizeAttenuation:false,depthTest:false}));sketchMarker.position.copy(hit);sketchMarker.renderOrder=10;scene.add(sketchMarker);$('place-line').disabled=false;$('line-dimensions-hint').textContent='終点をクリック、または長さ・角度を入力';showSnap(hit);
  rectangleGuide=beginRectangleGuide(hit);
  const sides=availableRectangleEdges();
  // Prefer the diagonal across a real rim. At a corner with two possible
  // sides, leave both guides visible and keep the existing face default.
  const initial=(sides.length===1?sides[0].rim:null)??availableRectangleGuide();
  if(initial){
   lastDrawPoint=sketchWorld(initial.uv);
   if(initial===sides[0]?.rim)updateDraw(lastDrawPoint);
   inferenceView.clear();
  }
 }else placeEndpoint(hit);return;}
 const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);
 raycaster.params.Line.threshold=viewHeight()/r.height*7;
 const explicitProfile=pickingSolidExtrusionProfile()||(e.altKey&&!e.shiftKey&&!edgeSelectionMode&&selectionMode==='auto');
 if(explicitProfile){const hit=pickProfileRegion(e);if(hit){chooseRegion(hit.region,e.ctrlKey||e.metaKey,hit.point);return;}}
 let bodyHit=pickBodies(raycaster,meshes)[0];if(stage==='model'&&['auto','face'].includes(selectionMode)&&faceSelectionFeedback?.preferPlane&&bodyHit)bodyHit=preferNearbyPlanarFace(bodyHit,{project:screenPoint,cameraDirection:camera.getWorldDirection(new THREE.Vector3()),isVisible:hit=>{const q=hit.point.clone().project(camera),test=new THREE.Raycaster();test.setFromCamera(new THREE.Vector2(q.x,q.y),camera);const front=pickBodies(test,meshes)[0];return front?.object===hit.object&&front.point.distanceTo(hit.point)<.001;}});
 if(stage==='extrusion'&&!pendingExtrude&&!extrusionBusy&&bodyHit&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){const profileHit=pickProfileRegion(e);if(!profileHit){snapExtrusionToFace(bodyHit);return;}}
 if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&pickMeasuredFaceOpening(e.clientX-r.left,e.clientY-r.top))return;
  selectionSwitch.remember(null);solidContinuation?.cancel();
  if(stage==='model'&&!pendingExtrude&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&selectionPicker){
  const frontSketch=raycaster.intersectObjects([...sketchGroup.children,...regionGroup.children].filter(m=>m.visible&&!m.userData.multiFace&&!m.userData.displayBodyId),false)[0],rect=renderer.domElement.getBoundingClientRect(),vertices=bodyDisplay?.exploded?[]:screenVertexCandidates([...meshes.values()],camera,rect.width,rect.height,e.clientX-rect.left,e.clientY-rect.top);
  if((bodyHit||selectionMode==='edge'||vertices.length)&&(!frontSketch||!bodyHit||frontSketch.distance>bodyHit.distance+.05)){
   const hits=allMeshHits(raycaster,[...meshes.values()].filter(m=>m.visible));if(bodyHit?.planePreferred)hits.unshift(bodyHit);const edges=bodyDisplay?.exploded?[]:screenEdgeCandidates([...meshes.values()],camera,rect.width,rect.height,e.clientX-rect.left,e.clientY-rect.top),midpoints=bodyDisplay?.exploded?[]:screenMidpointCandidates([...meshes.values()],camera,rect.width,rect.height,e.clientX-rect.left,e.clientY-rect.top,edges),candidates=selectionCandidates(hits,edges,{mode:selectionMode,name:bodyDisplayName,features,midpoints,vertices,pointMode:pointDistance.active}),revision=features;
   if(!pointDistance.active)selectionSwitch.remember({hits,edges,vertices,midpoints,history:revision,x:e.clientX-rect.left,y:e.clientY-rect.top});
   queueMicrotask(()=>{if(features===revision)selectionPicker.open(candidates,e,revision);});
  }
 }
 if(stage==='model'&&!pendingExtrude&&!explicitProfile&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&
    !edgeSelectionMode&&!bodyDisplay?.exploded&&!dimensionMeasure?.active&&!document.querySelector('dialog[open]')&&
    (selectionMode==='body'||!bodyHit&&selectionMode!=='edge')){
  const mouth=pickOpenBore(r,bodyHit);
  if(mouth){chooseOpenBore(mouth);return;}
 }
 if(!pendingExtrude&&selectionMode!=='auto'){
 if(selectionMode==='body'){
  if(bodyHit){
   chooseBody(bodyHit.object.userData.bodyId,e.ctrlKey||e.metaKey);
   if(selectedBodies.size===1&&selectedBodies.has(bodyHit.object.userData.bodyId))solidClickPoints.set(selectedBodies,{point:bodyHit.point.toArray(),normal:bodyHit.face?.normal?.toArray()});
  }else if(!e.ctrlKey&&!e.metaKey)clearBodySelection();
  return;
 }
 if(selectionMode==='edge'){pickBodyEdge(e);return;}
 if(bodyHit){chooseFace(bodyHit,e.ctrlKey||e.metaKey);return;}
 }
 const faceGroup=bodyHit?.object.geometry.userData.faceGroups?.find(f=>bodyHit.faceIndex*3>=f.start&&bodyHit.faceIndex*3<f.start+f.count);
 if(!explicitProfile&&!e.shiftKey&&!edgeSelectionMode&&selectionMode==='auto'){
  const hit=pickProfileRegion(e);
  if(hit?.region.overlapSource){chooseRegion(hit.region,e.ctrlKey||e.metaKey,hit.point);return;}
 }
 if(!pendingExtrude&&(e.ctrlKey||e.metaKey)&&pickBodyEdge(e,bodyHit))return;
 if(!pendingExtrude&&!edgeSelectionMode&&faceGroup&&!bodyHit.object.geometry.userData.planarFaces?.includes(faceGroup.faceId)){chooseFace(bodyHit,e.shiftKey||e.ctrlKey||e.metaKey);return;}
 if(!pendingExtrude&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey&&pickBodyEdge(e,bodyHit))return;
 const sketchHit=raycaster.intersectObjects(sketchGroup.children,false)[0];if(sketchHit&&(!pendingExtrude||mode==='thin')&&(!bodyHit||sketchHit.distance<=bodyHit.distance+.05)){const thinPending=pendingExtrude&&mode==='thin';
 const hitFeature=stage==='model'&&!pendingExtrude&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey?features.find(f=>f.id===sketchHit.object.userData.featureId):null;
 if(hitFeature?.profile==='point'){selectPatternCenter({point:[hitFeature.x,hitFeature.y,hitFeature.z],normal:basisFor(hitFeature).n.toArray(),name:'スケッチ点',kind:'center'});return;}
 if(!thinPending&&pickSketchEdge(e))return;selectFeature(sketchHit.object.userData.featureId,sketchHit.index||0);if(thinPending)beginExtrusion('thin');return;}const regionHit=explicitProfile?null:pickProfileRegion(e);if(regionHit){chooseRegion(regionHit.region,e.ctrlKey||e.metaKey,regionHit.point);return;}
 const planeHit=raycaster.intersectObjects(regionGroup.children.filter(m=>m.userData.planeId&&m.visible),false)[0];if(planeHit&&(!bodyHit||planeHit.distance<bodyHit.distance-.05)){chooseConstructionPlane(features.find(f=>f.id===planeHit.object.userData.planeId));return;}const hit=bodyHit;if(hit){chooseFace(hit,e.shiftKey||e.ctrlKey||e.metaKey);}else if(!selectFaceGrid())$('measurement').hidden=true;
});
function showMeasurement(f,edgeIndex=0){if(f.profile==='point'){$('measurement').hidden=false;$('measurement-title').textContent='スケッチ点';$('measurement-length').textContent=[f.x,f.y,f.z].map(fmt).join(', ')+' mm';$('measurement-angle').textContent='目標点';return;}
 $('measurement').hidden=f.kind!=='sketch';if(f.kind!=='sketch')return;sketchMirrorEdge=!f.arc&&['line','rect','polyline','region'].includes(f.profile)?{featureId:f.id,index:f.profile==='line'?0:edgeIndex}:null;
 if(f.profile==='spline'){const ps=sketchPoints(f);let length=0;for(let i=1;i<ps.length;i++)length+=Math.hypot(ps[i][0]-ps[i-1][0],ps[i][1]-ps[i-1][1]);$('measurement-title').textContent='フィット点スプライン';$('measurement-length').textContent='曲線長 約 '+fmt(length)+' mm';$('measurement-angle').textContent=f.points.length+' フィット点';return;}if(f.profile==='ellipse'){
  $('measurement-title').textContent='選択した楕円';
  $('measurement-length').textContent='長径 '+fmt(f.width)+' mm  ×  短径 '+fmt(f.height)+' mm';
  $('measurement-angle').textContent='長軸の角度 '+fmt(f.angle)+'°';
  return;
 }
 if(f.profile==='circle'){$('measurement-title').textContent='選択した円';$('measurement-length').textContent='直径 '+fmt(f.diameter)+' mm';$('measurement-angle').textContent='円周 '+fmt(Math.PI*f.diameter)+' mm';}
 else{const edge=f.profile==='line'?0:edgeIndex%4,length=f.profile==='line'||edge%2===0?f.width:f.height,angle=((f.angle+(f.profile==='rect'?edge*90:0)+180)%360+360)%360-180;
 $('measurement-title').textContent=f.profile==='line'?'選択した線':'選択した長方形の辺';$('measurement-length').textContent=fmt(length)+' mm';$('measurement-angle').textContent='角度 '+fmt(angle)+'° · '+f.plane+' 平面';}
}
function download(data,name,type){const url=URL.createObjectURL(data instanceof Blob&&data.type===type?data:new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}
// Always derive export names from the current file, including after Save As.
function projectExportStem(){return exportFileStem(projectFileName);}
function supportExportName(){return projectExportStem()+'-support.3mf';}
let projectFileName='design.forma.json',projectLibraryId=null,projectDocumentRevision=0,projectFileCompressed=false;
const compressedSaveButton=document.createElement('button');compressedSaveButton.id='save-compressed';compressedSaveButton.type='button';compressedSaveButton.textContent='軽量保存';compressedSaveButton.title='履歴・寸法・再編集用の形状を保って圧縮保存。現在のFORMA CADで開けます。';$('save').after(compressedSaveButton);
let projectSavedAt=null,projectLoaded=false,projectSaveError=null,projectSaving=false,projectDownloaded=false;
let sourceAccess=new Map(),projectFileTarget=makeProjectFileTarget();
function makeProjectFileTarget(){return createProjectFileTarget({host:window,onConflict:info=>showSaveConflict(info,{async compare(file,comparisonCurrent){
  assertProjectBytes(file.size,'比較するファイル');const original=features,dimensions=namedDimensions,data=await readProjectDocument(await file.text());
  if(!comparisonCurrent()||features!==original)throw Error('比較を中止しました。');
  await compareModels({before:data.next,after:original,beforeDimensions:data.dimensions,afterDimensions:dimensions,message:'左：保存先の現在の内容 ／ 右：編集中のモデル。ファイルや編集中の形は変更しません。',readOnly:true,acceptLabel:'閉じる',isCurrent:()=>comparisonCurrent()&&features===original});
 }})});}
function setProjectFileName(name){projectFileName=name;const label=document.querySelector('.filename');$('project-file-name').textContent=name;label.title=name;$('save-overwrite').title='上書き保存（Ctrl+S）：'+name+'。保存先が未指定の場合はファイルを選びます。';}
function renderProjectSaveStatus(){
 const state=projectSaving?'saving':projectSaveError?'error':modified?'unsaved':projectDownloaded?'downloaded':projectSavedAt?'saved':projectLoaded?'loaded':'unsaved';
 const label=$('project-save-state'),time=$('project-save-time'),target=$('project-save-target');
 const names={saving:'保存中…',error:'保存失敗・未保存',unsaved:'未保存',downloaded:'ダウンロード開始',saved:'保存済み',loaded:'読み込み済み'};
 if(label.textContent!==names[state])label.textContent=names[state];label.dataset.state=state;
 label.title=projectSaveError||({downloaded:'保存データをダウンロードしました。ファイルへの保存完了はブラウザー側で確認してください。',loaded:'読み込んだ内容から変更はありません。',unsaved:'まだファイルに保存していないデータ、または変更があります。'}[state]||'');
 time.hidden=!projectSavedAt;
 if(projectSavedAt){const value=(projectDownloaded?'出力 ':'最終保存 ')+projectSavedAt.toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit',second:'2-digit'});if(time.textContent!==value)time.textContent=value;time.dateTime=projectSavedAt.toISOString();time.title=(projectDownloaded?'ダウンロード開始：':'保存完了：')+projectSavedAt.toLocaleString('ja-JP');}
 else{time.textContent='';time.removeAttribute('datetime');time.removeAttribute('title');}
 const configured=projectFileTarget.hasTarget,value=configured?'上書き先設定済み':'上書き先未指定';
 if(target.textContent!==value)target.textContent=value;target.dataset.configured=String(configured);
 projectTabs?.render();projectDrafts?.observe();
 scheduleArchive();
 target.title=configured?projectFileName+' に上書き保存できます。':'「上書き保存」の初回に保存先を選択してください。';
}
function attachProjectFile({name='design.forma.json',handle=null,file=null,libraryId=null,loaded=false,compressed=false,designRevision,replaceDocument=true}={}){
 if(replaceDocument){
  practiceDocument=false;sourceAccess=new Map();
  activateRevision(designRevision);
  restoreTimes(null);
  window.dispatchEvent(new Event('forma-design-replaced'));
 }
 projectDocumentRevision++;projectLibraryId=libraryId;projectFileCompressed=compressed;projectFileTarget.attach(handle,{file});setProjectFileName(name);
 projectSavedAt=null;projectLoaded=loaded;projectSaveError=null;projectDownloaded=false;renderProjectSaveStatus();
}
function projectFileControls(busy){
 projectSaving=busy;
 for(const id of ['save','save-compressed','save-overwrite','load','load-images','clear'])$(id).disabled=busy;
 // With an idle viewport there may be no further animation frame after a save.
 sketchNumberTabs?.update({active:stage==='sketch'?enteredSketchNumber:null,enabled:canSwitchSketchNumber()});
 renderProjectSaveStatus();
}
const projectLoadPreview=createProjectLoadPreview({
 onChoose:()=>chooseProjectFile(),
 async onOpen(item){
  const current=()=>item.request===toolCancelRevision&&!projectFileTarget.busy&&(item.read===undefined||item.read===projectReadRevision);
  if(!current()){item.openingBodies?.dispose();return;}
  notify('モデルを表示しています…');
  await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
  if(!current()){item.openingBodies?.dispose();return;}
  const end=beginWork('ファイルを開く・表示');
  let fork;
  try{
   if(item.newTab){
    if(!tabsReady()||!projectTabs)throw Error('編集中の操作を確定してから新しいタブを開いてください。');
    fork=projectTabs.beginOpen();
   }
   projectDrafts?.leave();projectDrafts?.begin(item.draftSource,item.next);
   savedView.clear();cancelAllTools();activeSketchGroup=null;editingSketchGroup=null;sectionControl?.reset();
   const verify=item.progressive&&item.hasNative&&!item.displayCheck?.verified;
   // A single native part already arrives with the final reply. Avoid
   // transmitting and analysing a second copy for large one-piece imports.
   const displayStream=verify&&featureEnabled('incrementalDisplay')&&liveCadOutputs(item.next).length>1&&
    !liveLinkedCopies(item.next).size?createDisplayStream(item.next):null;
   if(displayStream)displayStream.resident=item.displayCheck?.resident?.checks;
   delete host.dataset.displayStream;
   const openingMeshes=openingDisplayMeshes(item.next,item.displayCheck?.resident?.records||item.displayCheck?.records);
   host.dataset.openingSlices=String(item.openingBodies?.turns||0);
   setProject(item.next,{record:false,opening:true,openingMeshes,openingBodies:item.openingBodies,displayStream,inheritConstraints:false,dimensions:item.dimensions,progressive:item.progressive||'dense'});
   host.dataset.displayReuse=item.cacheResult||'none';
   loadDrawingState(item.drawingData);dimensionMeasure?.loadState(item.measurementData);
   selected=null;chosenRegion=null;regionPayload=null;stage='model';pendingExtrude=false;
   hiddenBodies.clear();for(const mesh of meshes.values())mesh.visible=true;
   dropPreview();finishSketch(false);updateTargets();
   // Display tessellation is derived data. Opening a verified or repaired file is a clean load.
   modified=false;
   host.dataset.projectDisplayRepair=JSON.stringify(item.displayRepair||{count:0,warnings:[]});
   if(fork)projectFileTarget=makeProjectFileTarget();
   attachProjectFile({name:item.file.name,handle:item.handle,file:item.file,libraryId:item.libraryId,loaded:true,compressed:item.compressed,designRevision:item.designRevision});
   publicSculpt?.restore(item.sculptDraft);restoreProjectSession(item.projectSessionData);
   past.length=0;
   future.length=0;
   renderTree();fork?.commit();fork=null;
   $('delete').hidden=true;$('apply').textContent='作成';$('editor-title').textContent='新しい工程';fit();
   projectCompactor.prepare(features,item.preparedSave,item.next);
   if(verify)verifyLoadedProjectDisplay(features,item.displayCheck,displayStream,item.displaySource,item.file);
   else if(!item.displayRepair?.warnings?.length)void openingHints.remember(item.file);
   if(item.restoreSupport&&item.supportFailure){
    getPrintSupport().restoreFailure(item.supportFailure,{fromFile:true});
    notify('モデルと失敗時のサポート設定を読み込みました。計算は自動実行しません');
   }else notify(item.displayRepair?.count?'作業データを読み込み、'+item.displayRepair.count+'ボディの面の表示を修復しました（寸法・履歴は保持）':item.displayRepair?.warnings?.length?'作業データを読み込みました。一部の表示確認を完了できませんでした':'作業データを読み込みました');
   end();
  }catch(error){fork?.cancel();end(workOutcome(error));notify('読み込みできません: '+error.message);}
  finally{item.openingBodies?.dispose();}
 }
});
function displayStatistics(repair,verified=false){
 return {count:repair.records.length,warnings:repair.warnings,timings:repair.timings,reusedParts:repair.reusedParts||0,
  placedParts:repair.placedParts||0,routedParts:repair.routedParts||0,engineWarm:!!repair.engineWarm,engineBytes:repair.engineBytes||0,quickBatches:repair.quickBatches||0,rebalancedBatches:repair.rebalancedBatches||0,
  lanes:repair.lanes||0,minLanes:repair.minLanes||0,laneChanges:repair.laneChanges||0,batches:repair.batches||0,reusedPackets:repair.reusedPackets||0,residentParts:repair.residentParts||0,
  learnedParts:repair.learnedParts||0,deferredParts:repair.deferredParts||0,fallbacks:repair.fallbacks||0,wholeFile:!!verified};
}
import {displayEngineIdleMs,canKeepDisplayEngine,cancelDisplayVerification,displayOpeningHints} from './display-engine.js';
const openingHints=displayOpeningHints();
const projectDisplayVerifier=new KernelClient(undefined,{idleTimeoutMs:displayEngineIdleMs});
document.addEventListener('visibilitychange',()=>{if(document.hidden)projectDisplayVerifier.releaseIfIdle();});
async function verifyLoadedProjectDisplay(original,displayCheck,stream,source=original,file){
 const installed=new WeakMap(),resident=displayCheck?.resident?.checks;
 let alreadyShown=0;
 const delayStart=displayBudget.delayed;
 cancelDisplayVerification(projectDisplayVerifier);
 const documentRevision=projectDocumentRevision,finishPreparation=projectCompactor.beginPreparation(original);
 let live=original,settled=false;
 const signal=detailController.signal;
 const current=()=>documentRevision===projectDocumentRevision&&features===live&&!signal.aborted;
 // Cold tools capture the current feature list before their dialog exists.
 // Replacing that list during the import would discard a valid first click.
 const busy=()=>stage!=='model'||selectionBodyIds().length||isEditorOpening()||drawingTool.pending||supportTool.pending||
  document.querySelector('dialog[open]')||moveTool?.active||projectSaving||color3mfBusy||stlExportBusy||$('section-panel')?.hidden===false;
 stream?.bind({signal,priority:priorityAt(camera,selectionBodyIds()),
  pointed:event=>pointedDetail(event,renderer.domElement,camera,meshes),selected:selectionBodyIds,apply(record,commit){
  if(!current()||modified||busy())return false;
  const next=applyProjectDisplayRepairs(live,[record]);
  if(!commit())return false;
  // Only replace derived fields. Keep the original input immutable for the
  // authoritative verification and for any already-started history step.
  live=features=next;
  host.dataset.displayStream=String(stream.progress().shown+1);
  return true;
 }});
 try{
  const view=watchDisplayView(controls,()=>displayView(camera,meshes,selectionBodyIds(),hiddenBodies),
   next=>{if(current())projectDisplayVerifier.updateDisplayView(next);});
  const packet=await projectDisplayVerifier.run(source,{type:'repairProjectDisplay',prepareSave:'early',
   displayTicket:displayCheck?.ticket,streamDisplay:!!stream,directDetails:stream?.directSlots(),view:view.initial},{
   foreground:true,signal,onProgress({preparedSave,displayPart}){
    if(displayPart){
     if(!current()){displayPart.port?.close();return;}
     if(displayPart.port)return analyzeVerifiedPort(displayPart.port,signal,detailConcurrency());
     if(displayPart.resident&&resident){
      const f=original[displayPart.featureIndex],o=(f?.cadResult||f)?.outputs?.[displayPart.outputIndex];
      if(o&&resident.get(o.id)===displayPart.resident){
       const {vertices,triangles,normals,faceGroups,planarFaces}=o;
       installed.set(displayPart.mesh,{vertices,triangles,normals,faceGroups,planarFaces});
       alreadyShown++;return;
      }
     }
     stream?.accept(displayPart);return;
    }
    if(!preparedSave)return;
    if(current()&&!document.hidden)projectCompactor.prepare(live,preparedSave);
    finishPreparation();
   }
  }).then(result=>{
   if(!canKeepDisplayEngine(result))projectDisplayVerifier.releaseIfIdle();
   return result;
  },error=>{projectDisplayVerifier.releaseIfIdle();throw error;}).finally(()=>view.close());
  if(!current())return;
  if(packet.reusedPackets)await stream?.settle();
  if(!current())return;
  const repair=await restoredDisplay(packet,original,mesh=>installed.get(mesh)||streamedMesh(mesh));
  if(!current())return;
  void displayCheck?.remember(repair);
  if(!repair.warnings?.length)void openingHints.remember(file);
  const progress=await stream?.settle({fallback:!repair.records.length});
  if(!current())return;
  await displayBudget.wait(signal);
  if(!current())return;
  const statistics={...displayStatistics(repair),...progress,alreadyShown,delayedUpdates:displayBudget.delayed-delayStart};
  if(!repair.records.length){
   host.dataset.projectDisplayRepair=JSON.stringify(statistics);
   stream?.complete?.();settled=true;return;
  }
  // Never invalidate a selected face or an active command.
  while(current()&&busy())await new Promise(resolve=>setTimeout(resolve,250));
  if(!current())return;
  // Only skip the final traversal when every authoritative slot was
  // installed with exactly these buffers. A retry may have sent new data.
  const complete=progress?.shown+alreadyShown===repair.records.length&&repair.records.every(({featureIndex,outputIndex,mesh})=>{
   const feature=live[featureIndex],o=(feature.cadResult||feature).outputs[outputIndex];
   return o.vertices===mesh.vertices&&o.triangles===mesh.triangles&&o.normals===mesh.normals&&
    o.faceGroups===mesh.faceGroups&&o.planarFaces===mesh.planarFaces&&meshes.get(o.id)?.userData.renderDetailReady;
  });
  if(complete){
   stream.complete?.();settled=true;
   host.dataset.projectDisplayRepair=JSON.stringify({...statistics,retained:true});
   notify(repair.records.length+' ボディの面の表示を修復しました');
   return;
  }
  const next=applyProjectDisplayRepairs(live,repair.records),generated=rebuildDisplay(next);
  settled=true;
  features=next;renderBodies(generated,{progressive:true});renderTree();
  host.dataset.projectDisplayRepair=JSON.stringify(statistics);
  notify(repair.records.length+' ボディの面の表示を修復しました');
 }catch(error){if(error.code!=='cancelled'&&current())notify('保存された面の表示確認を完了できませんでした。');}
 finally{
  finishPreparation();
  if(current()){idleArchive?.cancel();scheduleArchive();}
  if(stream){
   if(!settled&&!signal.aborted){
    await stream.settle({fallback:true});
    if(!signal.aborted)stream.complete?.();
   }
   stream.close();
  }
 }
}
const readProjectForPreview=text=>readProjectDocument(text,{deferDisplay:true});
async function readProjectDocument(text,{deferDisplay=false}={}){
 idleArchive?.cancel();
 const {document:documentData,compressed,displayKey,draftSource}=(typeof text==='string'||text instanceof Blob)?await decodeProjectDocument(text,{draftSource:deferDisplay}):{document:text,compressed:false},validated=validateProject(documentData);let supportFailure=null,supportFailureWarning='';
 try{if(documentData?.failure?.editing?.support)supportFailure=(await import('./print-support-failure.js')).printSupportFailureFromDocument(documentData);}catch(error){supportFailureWarning=error.message;}
 const {progressive,hasNative}=projectDisplayPlan(validated);
 const details={next:validated,draftSource,designRevision:documentData.designRevision,
  dimensions:resolveDimensionRules(documentData.namedDimensions,readEngineeringState(documentData.engineeringState).dimensionRules),
  drawingData:readDrawingState(documentData.drawing),
  measurementData:readMeasurementState(documentData.measurements),
  preview:documentData.preview,compressed,progressive,hasNative,supportFailure,supportFailureWarning,
  sculptDraft:readPublicSculptDraft(documentData),
  projectSessionData:{production:readProduction(documentData.production),featureTimes:documentData.featureTimes,designLimits:readLimits(documentData.designLimits),selectionGroups:documentData.selectionGroups,ribViewState:documentData.ribViewState,ribSearches:documentData.ribSearches,
  engineeringState:readEngineeringState(documentData.engineeringState),
  usabilityState:readUsabilityState(documentData.usabilityState),workflowState:documentData.workflowState,
  exportRepairHistory:documentData.exportRepairHistory,fitCalibrations:documentData.fitCalibrations,
  ribCalibrations:readRibCalibrations(documentData.ribCalibrations),ribPresets:readRibPresets(documentData.ribPresets),ribTrials:readRibTrials(documentData.ribTrials),
  printProfile:readPrintProfile(documentData.printProfile||documentData.chatWorkspace?.printSettings),
  chatWorkspace:documentData.chatWorkspace,chatHistory:documentData.chatHistory}
 };
 // Reading the library only needs a validated document and its saved image.
 // Start geometric checks when the preview is shown, before replacing anything.
 const prepareDisplay=signal=>measureWork('ファイルを開く・形状準備',()=>prepareProjectDisplay(signal));
 async function prepareProjectDisplay(signal){
  const displayCheck=hasNative&&displayKey?await displayVerification(displayKey,validated,progressive):null;
  signal?.throwIfAborted();
  const verify=!progressive&&hasNative&&!displayCheck?.verified;
  const repair=verify?await restoredDisplay(await kernelClient.run(validated,{type:'repairProjectDisplay',prepareSave:'reuse',displayTicket:displayCheck?.ticket},{signal}),validated)
   :{records:displayCheck?.records||[],warnings:[],residentParts:displayCheck?.residentParts};
  if(verify)void displayCheck?.remember(repair);
  signal?.throwIfAborted();
  const next=importBodyAppearance(applyProjectDisplayRepairs(validated,displayCheck?.resident?.records||repair.records),documentData.modelInfo);
  const cacheResult=await legacyRebuild.prepare(next,{signal,persist:true});
  // Leave matching bodies in the existing renderer on a same-tab reopen.
  const existing=meshes.size&&(displayCheck?.resident?.records||repair.records).some(({featureIndex,outputIndex})=>{
   const feature=next[featureIndex];
   return meshes.has((feature?.cadResult||feature)?.outputs?.[outputIndex]?.id);
  });
  const openingBodies=progressive&&!existing&&signal&&featureEnabled('incrementalDisplay')
   ?await prepareOpeningBodies(next,signal):null;
  return {next,displayCheck,openingBodies,cacheResult:cacheResult||(displayCheck?.verified?(repair.records.length?'repaired':'verified'):null),preparedSave:repair.compacted,preview:repair.records.length?null:documentData.preview,
   displaySource:progressive&&displayCheck?.ticket?validated:undefined,displayRepair:displayStatistics(repair,displayCheck?.verified)};
 }
 if(deferDisplay)return {...details,prepareDisplay};
 return {...details,...await prepareDisplay()};
}
const projectLibrary=createProjectLibrary({parse:readProjectForPreview,onChoose:item=>projectLoadPreview.show(item),getRevision:()=>toolCancelRevision,getModified:()=>modified});
$('load-images').onclick=()=>{projectLoadPreview.cancel();projectLibrary.open();};
const savedView=createProjectPreviewCache();
function scheduleArchive(){
 if(!idleArchive||projectSaving||projectFileTarget.busy)return;
 if(!features.length||document.hidden||projectSavedAt&&projectFileCompressed&&!modified){
  idleArchive.cancel();return;
 }
 idleArchive.schedule(features,projectDocumentRevision,projectSessionRevision(),modified,namedDimensions);
}
if(typeof Worker==='function'&&typeof CompressionStream==='function'){
 idleArchive=createIdleCompression({
  ready:()=>!document.hidden&&!projectSaving&&!projectFileTarget.busy&&stage==='model'&&
   !host.dataset.projectDetail&&!projectDisplayVerifier.pending.size&&!kernelClient.pending.size&&
   !document.querySelector('dialog[open]')&&!moveTool?.active&&!color3mfBusy&&!stlExportBusy,
  prepare:signal=>canPrepareArchive(features)&&!liveLinkedCopies(features).size&&
   projectSaveSnapshot({compress:true,download:true,idleSignal:signal}),
  report:state=>{if(state)host.dataset.archivePreparation=state;else delete host.dataset.archivePreparation;}
 });
 for(const event of ['pointerdown','keydown','wheel'])window.addEventListener(event,idleArchive.touch,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>document.hidden?idleArchive.cancel():scheduleArchive());
 window.addEventListener('pagehide',idleArchive.cancel);
}

async function captureSavePreview(idleSignal){
 motionQuality.restore();
 try{return await savedView.get({renderer,camera,meshes:meshes.values(),sketches:sketchGroup.children,asyncRead:true,idleSignal});}
 catch(error){if(!idleSignal)console.warn('モデル画像を保存できませんでした',error);return null;}
}
async function projectSaveSnapshot({compress=projectFileCompressed,documentOnly=false,download=false,idleSignal}={}){
 if(idleSignal)idleSignal.throwIfAborted();
 else{
  await idleArchive?.foreground(compress&&!documentOnly);
  setWorkflowHiddenBodies([...hiddenBodies],{silent:true});
 }
 const sessionRevision=projectSessionRevision(),sculptSnapshot=publicSculpt?.capture();
 const source=features,dimensions=namedDimensions,drawing=drawingController?.getState()||null,measurements=dimensionMeasure?.getState()||null,documentRevision=projectDocumentRevision,drawingText=JSON.stringify(drawing),measurementsText=JSON.stringify(measurements);
 let preview=idleSignal?null:captureSavePreview();
 let savedFeatures=source;
 if(liveLinkedCopies(source).size){const snapshot=await kernelClient.run(source,{type:'snapshotLinkedCopies'});savedFeatures=withLinkedSnapshots(source,snapshot.outputs);}
 try{savedFeatures=await projectCompactor.compact(savedFeatures,{preparedOnly:!!idleSignal});}catch(error){if(idleSignal||error.code==='cancelled')throw error;console.warn('保存データの最適化を省略し、元のデータを保存します',error);}
 if(!savedFeatures)return false;
 if(idleSignal){
  await (globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0)));
  idleSignal.throwIfAborted();
  preview=captureSavePreview(idleSignal);
 }
 const sculptDraft=await portableSculptDraft(sculptSnapshot?.draft,{features:source,namedDimensions:dimensions},{features:savedFeatures,namedDimensions:dimensions});
 const data={format:'forma-cad',version:1,units:'mm',...revisionFields(),...savedTimes(source),features:savedFeatures,drawing,measurements,...await portableProjectSessionFields(sculptDraft,{features:source,namedDimensions:dimensions},{features:savedFeatures,namedDimensions:dimensions},{chat:!publicSculpt}),...(Object.keys(dimensions).length?{namedDimensions:dimensions}:{})};
 if(idleSignal){
  const image=await preview;
  return !!image&&prepareLightweightArchive(data,image,idleSignal);
 }
 const encoded=await encodeProjectDocument(data,{compress,documentOnly,download,allowBlobOnly:!documentOnly,pendingPreview:preview});
 const previewImage=await preview;
 return {...encoded,data:{next:savedFeatures,preview:previewImage},source,dimensions,drawingText,measurementsText,documentRevision,sculptSnapshot,sessionRevision};
}
function markProjectSaved(snapshot,{downloaded=false}={}){
 if(snapshot.documentRevision!==projectDocumentRevision)return;
 projectSavedAt=new Date();projectLoaded=false;projectSaveError=null;projectSaving=false;projectDownloaded=downloaded;
 if(snapshot.sessionRevision===projectSessionRevision()&&(!publicSculpt||publicSculpt.isSnapshotCurrent(snapshot.sculptSnapshot))&&snapshot.source===features&&snapshot.dimensions===namedDimensions&&snapshot.drawingText===JSON.stringify(drawingController?.getState()||null)&&snapshot.measurementsText===JSON.stringify(dimensionMeasure?.getState()||null)){modified=false;projectDrafts?.saved();}
 $('dirty').textContent=modified?'•':'';renderProjectSaveStatus();
}
async function rememberProjectSave(snapshot,name,replaceId=null){
 try{const id=await projectLibrary.remember({name,text:snapshot.text,blob:snapshot.blob,data:snapshot.data,replaceId});if(snapshot.documentRevision===projectDocumentRevision)projectLibraryId=id;}
 catch{notify(name+' のファイル保存は完了しました。画像一覧への登録に失敗したため「ファイルを追加」で選んでください。');}
}
function projectSizeLabel(snapshot){const bytes=snapshot.bytes,size=bytes<1024*1024?fmt(bytes/1024)+' KB':fmt(bytes/1024/1024)+' MB',reduction=snapshot.compressed?Math.round((1-bytes/snapshot.originalBytes)*100):0;return '（'+size+(reduction?'・圧縮で'+reduction+'%削減':'')+'）';}
async function saveProjectAs(compress){
 if(projectSaving||projectFileTarget.busy)return;
 const entered=await askProjectSaveName(projectFileName);if(entered===null)return;
 let name=entered.trim().replace(/[<>:"/\\|?*\u0000-\u001f]/g,'_');if(!name){notify('ファイル名を入力してください');return;}if(!/\.forma\.json$/i.test(name))name=name.replace(/\.json$/i,'')+'.forma.json';
 projectFileControls(true);
 try{
  const snapshot=await projectSaveSnapshot({compress,download:true});if(snapshot.documentRevision!==projectDocumentRevision)return;
  download(snapshot.blob??snapshot.text,name,'application/json');attachProjectFile({name,compressed:compress,replaceDocument:false});snapshot.documentRevision=projectDocumentRevision;markProjectSaved(snapshot,{downloaded:true});
  notify(name+' を保存しました'+projectSizeLabel(snapshot)+(!snapshot.data.preview&&meshes.size?'（プレビュー画像なし）':''));
  await rememberProjectSave(snapshot,name);
 }catch(error){projectSaveError=error.message;notify('保存できません: '+error.message);}
 finally{projectFileControls(false);}
}
$('save').onclick=()=>saveProjectAs(false);
compressedSaveButton.onclick=()=>saveProjectAs(true);
$('save-overwrite').onclick=async()=>{
 if(projectSaving||projectFileTarget.busy)return;
 projectFileControls(true);
 try{
  const snapshot=await projectFileTarget.save(projectSaveSnapshot,{suggestedName:projectFileName});if(!snapshot)return;
  if(snapshot.documentRevision!==projectDocumentRevision)return;
  const replaceId=snapshot.name===projectFileName?projectLibraryId:null;
  setProjectFileName(snapshot.name);markProjectSaved(snapshot);
  notify(snapshot.name+(snapshot.savedAsCopy?' に別名で保存しました':' に上書き保存しました')+projectSizeLabel(snapshot)+(!snapshot.data.preview&&meshes.size?'（プレビュー画像なし）':''));
  await rememberProjectSave(snapshot,snapshot.name,replaceId);
 }catch(error){projectSaveError=error.message;notify('上書き保存できません: '+error.message);}
 finally{projectFileControls(false);}
};
window.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();if(!e.repeat&&!document.querySelector('dialog[open]'))$(e.shiftKey?'save':'save-overwrite').click();}});
let projectReadRevision=0;
async function previewProjectFile(file,handle,request,read){
 try{
  assertProjectBytes(file.size,'ファイル');
  if(request!==toolCancelRevision||read!==projectReadRevision)return;
  void openingHints.prime(projectDisplayVerifier,file,()=>request===toolCancelRevision&&read===projectReadRevision);
  const [data,{id:libraryId}]=await Promise.all([readProjectForPreview(file),projectLibraryEntry({name:file.name,blob:file})]);
  if(request!==toolCancelRevision||read!==projectReadRevision)return;
  projectLoadPreview.show({file,handle,libraryId,...data,modified,request,read});
 }
 catch(e){if(request===toolCancelRevision&&read===projectReadRevision)notify('読み込みできません: '+e.message);}
}
async function chooseProjectFile(){
 if(projectFileTarget.busy)return;legacyRebuild.cancel();
 projectLibrary.cancel();projectLoadPreview.cancel();
 if(typeof window.showOpenFilePicker!=='function'){$('file').click();return;}
 const request=toolCancelRevision,read=++projectReadRevision;
 try{const [handle]=await window.showOpenFilePicker({types:[{description:'FORMA CAD 作業データ',accept:{'application/json':['.json','.forma']}}],multiple:false});if(handle&&read===projectReadRevision&&request===toolCancelRevision)await previewProjectFile(await handle.getFile(),handle,request,read);}
 catch(error){if(error.name!=='AbortError'&&read===projectReadRevision)notify('読み込みできません: '+error.message);}
}
$('load').onclick=chooseProjectFile;
$('file').onchange=async()=>{legacyRebuild.cancel();const file=$('file').files[0];if(!file||projectFileTarget.busy)return;const request=toolCancelRevision,read=++projectReadRevision;projectLoadPreview.cancel();try{await previewProjectFile(file,null,request,read);}finally{if(read===projectReadRevision)$('file').value='';}};
const exportRepairUI=createExportRepairUI({getName:bodyDisplayName,selectBody:id=>{setSelectionMode('body');commitBodySelection(new Set([id]));},notify});
function repairExportOptions(format='stl'){return {format,cache:featureEnabled('exportReuse')?exportRepairCache:null,reviewRepair:(result,options)=>exportRepairUI.review(result,options)};}
function reportExportRepair(token,report,prepared,format='stl'){stlInspection.result(token,report,prepared);exportRepairUI.record(report,{format,policy:report?.policy||repairPolicy()});}
stlInspection=createStlInspectionView({scene,host,meshes,getFeatures:()=>features,getBodyName:bodyDisplayName,onTrace:options=>workspaceImprovements?.historyTrace.open(options),onCompare:exportRepairUI.compare,onAiRepair:row=>{outputDialog?.current?.cancel();exportRepairUI.ai(row);},onPrintRepair:()=>{outputDialog?.current?.cancel();openOutput('repairModel');}});
async function color3mfBodyParts(original,ids,isCurrent){
 const records=currentBodyMeshRecords(original),styles=sectionBodyStyles(original),parts=[];
 const refreshed=await refreshLinkedExportBodies(original,[...ids].map(id=>({id})),kernelClient.run.bind(kernelClient));
 if(!isCurrent())throw Error('モデルが変更されたため3MF出力を中止しました。');
 for(const item of refreshed)if(item.brep&&records.has(item.id))records.get(item.id).output={...records.get(item.id).output,brep:item.brep};
 for(const id of ids){
  const mesh=meshes.get(id),record=records.get(id),volumes=volumeParts(record,id),name=codedName(id,bodyDisplayName(id));
  if(!mesh)throw Error('出力するボディが見つかりません。'+name);
  if(volumes?.length)for(const [i,part] of volumeSurfaceParts(mesh,volumes).entries())parts.push({...part,disableAutoSupport:record.disableAutoSupport,brimWidth:record.brimWidth,ribPlate:record.ribPlate,id:id+'-material-'+i,name:name+' · '+colorChoiceLabel(part.color),group:{id,name}});
  else parts.push({...colorMeshSnapshot(mesh,name,styles.get(id)?.color,{readOnly:true}),id,disableAutoSupport:record?.disableAutoSupport,brimWidth:record?.brimWidth,ribPlate:record?.ribPlate,brep:record?.output?.brep});
 }
 return prepareColor3mfParts(parts,{isCurrent,remesh:remesh3mfPart,repair:colorRepairHandler(original,isCurrent)});
}
function colorRepairHandler(original,isCurrent){return featureEnabled('colorRepair')&&featureEnabled('stlAutoRepair')?async part=>{
  const token=stlInspection.begin(original),current=()=>isCurrent()&&stlInspection.current(token),audit=inspectStlMesh(part),initial={outputs:[part],inspection:stlInspectionSummary([{id:part.id,modelBodyId:part.group?.id||part.id,...audit,ok:false,issues:audit.ok?[{code:'invalid-mesh'}]:audit.issues}])};
  try{const prepared=await prepareCheckedExport([part],stlInspection.kernel.run.bind(stlInspection.kernel),{...repairExportOptions('3mf'),initial,isCurrent:current,onProgress:p=>stlInspection.progress(token,p),onInspection:(report,result)=>reportExportRepair(token,report,result,'3mf')});return {...prepared.outputs[0],exportRepair:prepared};}
  catch(error){stlInspection.error(token,error);throw error;}
 }:undefined;}

async function remesh3mfPart(part){
 const result=await kernelClient.run([],{type:'stlMeshes',bodies:[{id:part.id,brep:part.brep}]});
 if(!result.inspection?.ok||result.outputs.length!==1)throw Error('出力用メッシュの検査に合格しませんでした。');
 return result.outputs[0];
}
function colorOutputEntry(ids,label,loadParts,run,{plateSize,getPlacement,getPainter}={}){
 const rows=ids.map(id=>({id,label:bodyDisplayName(id)}));
 return {label,rows,run,async load(isCurrent){
  const data=await loadParts(isCurrent),parts=color3mfPreviewParts(data,{rawColors:!!getPainter}),colors=new Map();
  const ribPlates=data.some(p=>p.ribPlate),placement=ribPlates?undefined:getPlacement?.(data);
  const painter=getPainter?.(parts,rows);
  let display=parts,profileLabel=ribPlates?'補強リブの配置どおり、拡大縮小せずプレートごとの3MFに保存します。ブリム幅と自動サポート設定を引き継ぎます。':'';
  if(placement){
   const {scale,size}=placement;
   display=bambuPreviewParts(parts,placement);
   const profile=getPrintProfile();profileLabel='A1 mini・'+profile.nozzleDiameter+' mm・'+profile.material+'。印刷寸法 '+size.map(n=>n.toFixed(1)).join(' × ')+' mm（'+(scale*100).toFixed(2)+'%）。';
  }
  for(const {id,color} of parts)if(!colors.has(id))colors.set(id,colorChoiceRgb(color));
  const comparisons=data.flatMap(p=>p.exportRepair?.comparisons||[]);
  return {scopePlacement:placement,rows:rows.map(row=>({...row,color:colors.get(row.id)})),parts:display,plateSize:ribPlates?undefined:plateSize,data,painter,
   printCheck:{scale:placement?.scale??1,placement,lineWidth:bambuOuterLineWidth(getPrintProfile()),printProfile:getPrintProfile()},
   ...(comparisons.length&&featureEnabled('repairReview')?{compare:()=>exportRepairUI.compare({comparisons},isCurrent)}:{}),detail:[profileLabel,color3mfRepairMessage(data)].filter(Boolean).join(' ')};
 }};
}
function bambuColorOutputEntry(ids,label,original){
 let fit=true,four=false,checked,painter;
 const entry=colorOutputEntry(ids,label,async active=>{
  const parts=checked??await color3mfBodyParts(original,ids,active);
  if(!active())throw Error('出力対象が変わりました。');checked=parts;return parts;
 },
  (parts,paint)=>saveColor3mf(paint?.changed||paint?.filamentOrder?parts.map((part,i)=>fourColorPrintPart(part,paint,i)):parts,original,{bambuA1Mini:true,fit,filamentOrder:paint?.filamentOrder}),
  {plateSize:180,getPlacement:parts=>bambuModelPlacement(parts,fit),getPainter:(parts,rows)=>four?(painter??=createFourColorPainter(parts,rows)):null});
 entry.repairInFourColors=()=>four;
 entry.controls=(host,refresh)=>{
  const colors=document.createElement('label'),limit=document.createElement('input');
  limit.type='checkbox';limit.id='bambu-four-colors';limit.checked=four;limit.onchange=()=>{four=limit.checked;refresh();};
  colors.append(limit,' 4色以内にまとめて出力');host.append(colors);
  const records=currentBodyMeshRecords(original);if(ids.some(id=>records.get(id)?.ribPlate))return;
  const label=document.createElement('label'),box=document.createElement('input');
  box.type='checkbox';box.checked=fit;box.onchange=()=>{fit=box.checked;refresh();};
  label.append(box,' 大きいモデルをプレートに収める');host.append(label);
 };
 return entry;
}
async function saveColor3mf(parts,original,{copies=false,bambuA1Mini=false,fit=false,filamentOrder}={}){
 if(color3mfBusy||features!==original||!canSwitchSketchNumber()||stage!=='model')return;
 const button=$('export-color-3mf');
 const fileName=productionStem(projectExportStem(),parts.map(p=>p.group?.id??p.id));
 color3mfBusy=true;button.disabled=true;
 try{
  if(parts.some(p=>p.ribPlate)){const file=await packRibPlateFiles(parts,{name:fileName,printProfile:getPrintProfile(),isCurrent:()=>features===original,bambuA1Mini,filamentOrder});download(file.data,file.name,file.type);notify('プレートごとの3MFとブリム・サポート設定を保存しました。');return;}
  const {data,colorCount}=await packColor3mfAsync(parts,{asBlob:bambuA1Mini,isCurrent:()=>features===original,printProfile:getPrintProfile(),bambuA1Mini,filamentOrder,assemblyName:bambuA1Mini&&!copies?fileName:undefined,
   placement:bambuA1Mini?bambuModelPlacement(parts,fit):undefined});
  if(features!==original)throw Error('モデルが変更されたため3MF出力を中止しました。');
  download(data,fileName+(copies?'-print-copies':'')+(bambuA1Mini?'-A1-mini':'')+'.3mf','model/3mf');
  notify('色付き3MFを出力しました。'+colorCount+'色を含みます。'+color3mfRepairMessage(parts)+(parts.some(part=>part.group)?' 色ごとの立体は別パーツです。':''));
 }catch(error){notify(error.message);}
 finally{color3mfBusy=false;button.disabled=!exportBodyIds().length;}
}
async function exportCheckedStl(original,ids,{copies=false}={}){
 let token=null,removedOverlapFaces=0,autoRepairedBodies=0;
 const current=()=>features===original&&(token===null||stlInspection.current(token));
 try{
  const bodies=stlMeshSnapshot(original,meshes,ids);
  const message=await saveStl(async()=>{
   if(!current())throw Error('モデルが変更されたためSTL出力を中止しました');
   token=stlInspection.begin(original);
   const refreshed=await refreshLinkedExportBodies(original,bodies,stlInspection.kernel.run.bind(stlInspection.kernel));
   return createPreciseStl(refreshed,stlInspection.kernel.run.bind(stlInspection.kernel),{...repairExportOptions(),isCurrent:current,onProgress:p=>stlInspection.progress(token,p),onInspection:(report,prepared)=>{
    removedOverlapFaces=report?.removedOverlapFaces||0;autoRepairedBodies=report?.autoRepairedBodies||0;
    reportExportRepair(token,report,prepared);
   }});
  },download,{isCurrent:current,suggestedName:productionStem(projectExportStem(),Array.from(ids))+(copies?'-print-copies':'')+'.stl'});
  if(message)notify(message+(autoRepairedBodies?autoRepairedBodies+' 部品を自動修復して再検査しました。元のモデルは変更していません。':removedOverlapFaces?' 重なった面を'+removedOverlapFaces.toLocaleString()+'枚取り除き、再検査しました。':'（出力メッシュ検査済み）'));
 }catch(error){if(token!==null)stlInspection.error(token,error);throw error;}
}
const printSupport3mfLabel='3MF（連結リブサポートの設定付き）';
const supportBlockersId=Symbol('support-blockers');
function supportOutputEntry({original,ids=[],previews=[],run,label='本体とリブ'}){
 const bodyNames=new Map(),targets=new Set(),savedRibs=new Set(),previewRibs=new Map();
 const include=id=>{if(!bodyNames.has(id))bodyNames.set(id,bodyDisplayName(id));};
 for(const id of ids){
  const feature=original.find(item=>item.id===id);
  const spec=feature.spec;
  targets.add(spec.target);include(spec.target);
  const rib=spec.id||id;savedRibs.add(rib);include(rib);
  for(const base of feature.analysis?.supportExport?.baseBodyIds??feature.analysis?.printSupport?.baseBodyIds??[])include(base);
 }
 for(const [index,{target,id,pkg}] of previews.entries()){
  targets.add(target);
  previewRibs.set(id,previews.length===1?'プレビュー中のリブ':'プレビュー中のリブ '+(index+1));
  for(const body of pkg.bodies)include(body.id);
 }
 const blocker={id:supportBlockersId,label:'自動サポートの除外範囲',color:'#8f6bd2'};
 function bodyRow(id){
  const [kind,color]=savedRibs.has(id)?['作成済みのリブ','#d47a20']:previewRibs.has(id)?['未確定のプレビュー','#b468cb']:
   targets.has(id)?['本体','#3e8bc2']:['土台','#3b9a83'];
  const hidden=meshes.has(id)&&!previewRibs.has(id)&&!bodyDisplay.isVisible(id);
  const name=previewRibs.has(id)&&!savedRibs.has(id)?previewRibs.get(id):bodyNames.get(id);
  return {id,label:name,detail:kind+(hidden?' ／ 非表示':''),
   color};
 }
 return {label,rows:[...[...bodyNames.keys()].map(bodyRow),blocker],detail:'Bambu Studioで「プロジェクト」として開きます。',run,
  async load(isCurrent){
   const packages=previews.map(({pkg})=>pkg);
   if(ids.length){
    const saved=await kernelClient.run(original,{type:'printSupportSavedExport',ids},{document:original});
    if(!isCurrent())return {};
    packages.unshift(saved);
   }
   const data=packages.length===1?packages[0]:mergeSupportPackages(packages);
   for(const {id} of data.bodies)include(id);
   if(featureEnabled('independentExport'))for(const body of data.bodies)if(meshes.has(body.id)&&!exportIncluded(body.id))throw Error('連結サポートの出力には '+bodyDisplayName(body.id)+' も必要です。出力対象に含めてください。');
   const byId=new Map(data.bodies.map(body=>[body.id,body]));
   const rows=[...bodyNames.keys()].filter(id=>byId.has(id)).map(bodyRow);
   const parts=rows.map(({id,color})=>({...byId.get(id),color}));
   parts.push(...data.blockers.map(mesh=>({...mesh,id:blocker.id,color:blocker.color,overlay:true})));
   const autoFaces=(data.autoSupportFaces||[]).map((face,index)=>({
    ...face,id:Symbol('auto-support-face-'+(index+1)),label:bodyDisplayName(face.bodyId)+' ／ '+supportAutoFaceLabel(face.reason)+' '+(index+1),
    detail:supportAutoFaceMessage(face.reason),color:supportAutoFaceColor,autoFace:true,
   }));
   parts.push(...autoFaces);
   return {rows:[...rows,{...blocker,detail:data.blockers.length+'範囲'}],parts,autoFaces,data};
  }
 };
}
function supportOutputConfigurations(original,visible){
 const saved=savedSupportExportIds(original,meshes.keys());
 const shownSupports=savedSupportExportIds(original,visible);
 const batches=savedSupportExportGroups(original,meshes.keys());
 const configurations=[];
 if(shownSupports.length>1&&shownSupports.length<=100)
  configurations.push({ids:shownSupports,label:'表示中のリブをまとめる（'+shownSupports.length+'件）'});
 for(const batch of batches)if(batch.ids.length>1&&batch.ids.length<saved.length){
  configurations.push({ids:batch.ids,label:'工程 '+(batch.index+1)+' の一括配置（'+batch.ids.length+'件）'});
 }
 for(const id of [...shownSupports,...saved.filter(id=>!shownSupports.includes(id))]){
  const index=original.findIndex(feature=>feature.id===id);
  configurations.push({ids:[id],label:'工程 '+(index+1)+' ／ '+bodyDisplayName(original[index].spec.target)+(shownSupports.includes(id)?'':'（非表示）')});
 }
 if(saved.length>1&&saved.length<=100&&saved.length!==shownSupports.length)
  configurations.push({ids:saved,label:'非表示のリブも含めてまとめる（'+saved.length+'件）'});
 return {saved,configurations};
}
let drawingPrintSetBusy=false;
function openDrawingPrintSet(request){
 if(outputDialog.active||drawingPrintSetBusy||!request.isCurrent())return;
 const original=features,visible=bodyDisplay.visibleIds(),visibleKey=JSON.stringify(visible);
 const {configurations}=supportOutputConfigurations(original,visible);
 if(!configurations.length){request.status('作成済みの連結リブサポートを確認してください');return;}
 const valid=()=>request.isCurrent()&&features===original&&JSON.stringify(bodyDisplay.visibleIds())===visibleKey;
 const fallback=projectExportStem();
 let fileName=drawingPrintSetName(request.name,fallback);
 const blocked=request.issues.some(issue=>issue.kind==='layout');
 const action=blocked?'PDFの配置を確認する':request.issues.length?'確認した内容でZIP保存':'ZIPでまとめて保存';
 const drawingRows=[
  ...request.targets.map(id=>({label:bodyDisplayName(id),detail:'PDFの対象ボディ'})),
  ...request.rows.map(row=>({...row,label:'PDF '+row.label})),
 ];
 async function save(pkg){
  if(!valid()||drawingPrintSetBusy)return;
  if(blocked){
   try{await request.openPDFReview();}catch(error){request.status(error.message);}
   return;
  }
  drawingPrintSetBusy=true;
  request.status('PDFと3MFを作成しています…');
  try{
   const drawing=await request.createPDF();
   if(!valid())throw Error('図面やモデルが変更されました。出力セットを開き直してください');
   const archive=packDrawingPrintSet(drawingPrintSetName(fileName,fallback),drawing,printSupport3mf(pkg));
   download(archive.data,archive.fileName,'application/zip');
   request.status('PDFと3MFを '+archive.fileName+' に保存しました');
  }catch(error){request.status('出力セットを保存できませんでした。'+error.message);}
  finally{drawingPrintSetBusy=false;}
 }
 const entries=configurations.map(({ids,label})=>{
  const support=supportOutputEntry({original,ids,label});
  const describe=rows=>[...rows.map(row=>({...row,detail:'3MF ／ '+(row.detail??'')})),...drawingRows];
  const pdfTargets=new Set(request.targets);
  const outside=[...new Set(ids.map(id=>original.find(f=>f.id===id).spec.target).filter(id=>!pdfTargets.has(id)))];
  const detail=(blocked?'PDFのはみ出し・表題欄の重なりを調整してください。':'PDFと設定付き3MFを、同じ名前で1つのZIPに保存します。')+
   (outside.length?' 3MFにのみ含まれる本体は「'+outside.map(bodyDisplayName).join('、')+'」です。':'');
  return {label,rows:describe(support.rows),detail,action,run:save,
   controls(owner){drawingPrintSetControls(owner,{fileName,onName:value=>{fileName=value;},issues:request.issues});},
   async load(current){
    const loaded=await support.load(current);
    return current()?{...loaded,rows:describe(loaded.rows),detail,action}:{};
   }};
 });
 const preferred=configurations.findIndex(({ids})=>ids.every(id=>request.targets.includes(original.find(f=>f.id===id).spec.target)));
 outputDialog.open({title:'図面と印刷データの出力',initial:'printSet',initialTarget:Math.max(0,preferred),isCurrent:valid,
  choices:[{id:'printSet',label:'出力セット（PDF＋3MF）',entries}]});
}
function exportBodyIds(){return featureEnabled('independentExport')?[...meshes.keys()].filter(exportIncluded):bodyDisplay.visibleIds();}
function modelFourColorOutput(label,ids,original,valid){
 return fourColorEntry({label,lineWidth:bambuOuterLineWidth(getPrintProfile()),printProfile:getPrintProfile(),read:()=>modelColorSources(original,meshes,ids,bodyDisplayName),apply(bodies,{palette,bodyColors,count,partPaint,filaments,refinedSources,brushBases}){
  if(!valid()||!canSwitchSketchNumber())return;
  try{
   const next=applyModelPalette(original,bodies,palette,bodyColors,partPaint,filaments,refinedSources,brushBases);
   if(next===original)return;
   if(!applyPaintOnly(next))setProject(next,{progressive:true});
   notify(count+'色の配色をモデルに適用しました。');
  }catch(error){notify('色を変更できませんでした。'+error.message);}
 }});
}
function modelRepairOutput(group,original,valid){
 const name=(group.ids.length===1?bodyDisplayName(group.ids[0]):projectFileName.replace(/(?:\.forma)?\.json$|\.forma$/i,''))+'（印刷用）';
 return printRepairEntry({...group,name,async calculate(ids,{signal,progress}){
  const records=currentBodyMeshRecords(original),styles=sectionBodyStyles(original),parts=[];
  for(const id of ids){
   const mesh=meshes.get(id),volumes=volumeParts(records.get(id),id),name=bodyDisplayName(id);
   if(!mesh)throw Error('修復対象のボディが見つかりません。');
   if(volumes?.length)for(const [i,v] of volumeSurfaceParts(mesh,volumes).entries())parts.push({...v,id:id+'-volume-'+i,name});
   else parts.push({...colorMeshSnapshot(mesh,name,styles.get(id)?.color),id});
  }
  const worker=new KernelClient(),cancel=()=>worker.reset();
  signal.addEventListener('abort',cancel,{once:true});
  try{
   if(signal.aborted||!valid())throw Error('修復対象が変わりました。');
   return await worker.run([],{type:'repairPrintModel',parts},{onProgress:p=>progress(p.stage+(p.total?'（'+p.current+' / '+p.total+'）':''))});
  }finally{signal.removeEventListener('abort',cancel);worker.reset();}
 },saveBambu:part=>saveColor3mf([part],original,{bambuA1Mini:true,fit:true}),apply(result,ids,label){
  try{
   if(!valid())throw Error('修復対象が変わりました。');
   const feature=printRepairFeature(result,ids,label);setProject([...original,feature],{progressive:true});
   clearBodySelection();clearFaceSelection();selected=null;stage='model';dropPreview();syncFields();renderTree();
   notify('印刷用のモデルを作成しました。「出力」からSTLまたは3MFで保存できます。');
  }catch(error){notify('印刷用の修復を適用できませんでした。'+error.message);}
 }});
}
function openOutput(initial){
 if(!meshes.size||outputDialog.active||stlExportBusy||color3mfBusy)return;
 partWorkshop?.close();
 const original=features,allVisible=exportBodyIds(),shown=new Set(allVisible);
 const frames=original.filter(f=>f.spec?.type==='tSlotFrame'&&f.analysis?.tSlotBox&&f.outputs.some(o=>meshes.has(o.id))&&
  (shown.has(f.spec.target)||f.outputs.some(o=>shown.has(o.id)))&&f.outputs.filter(o=>meshes.has(o.id)).every(o=>shown.has(o.id)));
 const frameBodyIds=new Set(frames.flatMap(f=>f.outputs.map(o=>o.id)));
 const visible=allVisible.filter(id=>!frameBodyIds.has(id));
 const selectedIds=selectionBodyIds(),picked=selectedIds.filter(id=>shown.has(id)&&!frameBodyIds.has(id));
 const groups=[
  ...(visible.length?[{label:featureEnabled('independentExport')?'出力対象のボディ（非表示を含む）':'表示中のボディ',ids:visible}]:[]),
  ...(picked.length&&picked.length<visible.length?[{label:'選択中のボディ',ids:picked}]:[]),
 ];
 const bodyEntries=run=>groups.map(group=>({label:group.label,scopeIds:group.ids,
  rows:group.ids.map(id=>({id,label:bodyDisplayName(id)})),run:()=>run(new Set(group.ids))}));
 const {saved,configurations}=supportOutputConfigurations(original,visible);
 if(!visible.length&&!saved.length&&!frames.length)groups.push({label:'出力対象なし',ids:[]});
 const visibleSnapshot=JSON.stringify(allVisible);
 const valid=()=>features===original&&JSON.stringify(exportBodyIds())===visibleSnapshot;
 const supportEntries=configurations.map(({ids,label})=>supportOutputEntry({original,ids,label,async run(pkg){
  try{if(await savePrintSupport3mf(pkg,download,valid,supportExportName()))notify('現在の配置で3MFを出力しました');}
  catch(error){if(error.code!=='cancelled')notify('3MFを保存できませんでした。'+error.message);}
 }}));
 for(const {feature,index,later} of printSupportExportCandidates(original,visible)){
  supportEntries.push({label:'工程 '+(index+1)+' の形状を使う',rows:[{label:bodyDisplayName(feature.spec.target),detail:'この工程の本体とリブ'}],
   detail:later?'このリブを作成した時点の形状でプレビューします。':'本体・薄壁と除外範囲をプレビューします。',
   action:'リブの出力画面を開く',run:()=>getPrintSupport().openForExport(feature)});
 }
 const frameEntries=frameOutputEntries(frames,{bodyName:bodyDisplayName,download,notify,isCurrent:valid,
  name:projectExportStem()});
 const frameIndex=frames.findIndex(f=>selectedIds.includes(f.spec.target)||f.outputs.some(o=>selectedIds.includes(o.id)));
 const defaultFrame=frames.length&&(!selectedIds.length||frameIndex>=0);
 const format=initial??(defaultFrame?'frame3mf':'stl');
 outputDialog.open({scope:()=>[...meshes].map(([id,b])=>{const p=cadPosition(b.geometry);return {id,label:bodyDisplayName(id),hidden:hiddenBodies.has(id),excluded:!shown.has(id),vertices:p.array,triangles:b.geometry.index?.array??Array.from({length:p.count},(_,i)=>i)};}),initial:format,initialTarget:format==='frame3mf'&&frames.length>1&&frameIndex>=0?frameIndex+1:0,isCurrent:valid,choices:[
  {id:'frame3mf',label:'3MF（T溝フレーム・180 mmプレート）',entries:frameEntries},
  {id:'repairModel',label:'印刷用に修復（一体化）',entries:stage==='model'?groups.filter(g=>g.ids.length).map(g=>modelRepairOutput(g,original,valid)):[]},
  {id:'fourColors',label:'4色にまとめる',entries:stage==='model'?[
   modelFourColorOutput('モデル全体（非表示の部品を含む）',[...meshes.keys()],original,valid),
   ...(selectedIds.length&&selectedIds.length<meshes.size?[modelFourColorOutput('選択中の部品',selectedIds,original,valid)]:[])
  ]:[]},
  {id:'stl',label:'STL（形状）',entries:bodyEntries(async ids=>{
   if(stlExportBusy)return;
   stlExportBusy=true;$('export').disabled=true;
   try{await exportCheckedStl(original,ids);}
   catch(error){if(error.code!=='cancelled')notify('STL保存に失敗しました。'+error.message);}
   finally{stlExportBusy=false;$('export').disabled=!meshes.size;}
  }).map(entry=>({...entry,blocked:!entry.scopeIds.length,detail:saved.length?'形状を保存します。自動サポートの除外範囲は設定付き3MFで保存できます。':''}))},
  {id:'color3mf',label:'3MF（色付き）',entries:stage==='model'?groups.map(({ids,label})=>colorOutputEntry(ids,label,
   isCurrent=>color3mfBodyParts(original,ids,isCurrent),parts=>saveColor3mf(parts,original))).map((entry,i)=>({...entry,scopeIds:groups[i].ids,blocked:!groups[i].ids.length})):[]},
  {id:'bambu3mf',label:'3MF（Bambu Studio・A1 mini）',entries:stage==='model'?groups.map(({ids,label})=>({...bambuColorOutputEntry(ids,label,original),scopeIds:ids,blocked:!ids.length})):[]},
  {id:'support3mf',label:printSupport3mfLabel,entries:supportEntries},
  {id:'pdf',label:'PDF（図面）',entries:visible.length?[{label:'図面のページ',rows:[],
   detail:'図面でページ構成を確認してから保存できます。',action:'図面を開く',run:()=>getDrawing().openForPDF()}]:[]},
  {id:'printSet',label:'出力セット（PDF＋3MF）',entries:visible.length&&saved.length?[{label:'図面と作成済みリブ',rows:[],
   detail:'図面のページと、3MFに含める本体・リブを確認できます。',action:'出力セットを確認する',run:()=>getDrawing().openForPrintSet()}]:[]},
 ]});
}
$('export').onclick=()=>openOutput();
$('export-color-3mf').onclick=()=>openOutput('color3mf');
const printCopyActions=document.createElement('details');
printCopyActions.id='print-copy-actions';printCopyActions.hidden=true;
printCopyActions.innerHTML='<summary>印刷用コピー</summary><select id="print-copy-group" aria-label="印刷用コピーの作成工程"></select><div class="body-display-tools"><button type="button" id="print-copy-select">まとめて選択</button><button type="button" id="print-copy-stl">コピーをSTL出力</button><button type="button" id="print-copy-3mf">コピーを3MF出力</button><button type="button" id="print-copy-review">3MFの出力対象を確認</button></div>';
$('bodies').before(printCopyActions);
let printCopyGroups=new Map(),printCopyExportBusy=false;
function updatePrintCopyActions(){
 printCopyGroups=new Map(features.flatMap((feature,index)=>{
  if(feature.spec?.type!=='printLayout'||feature.spec.copy!==true)return [];
  const ids=feature.outputs.filter(o=>meshes.has(o.id)).map(o=>o.id);
  return ids.length?[[feature.id,{ids,label:(index+1)+'工程目（'+ids.length+'部品）'}]]:[];
 }));
 const select=$('print-copy-group'),prior=select.value;
 select.replaceChildren(...[...printCopyGroups].reverse().map(([id,group])=>new Option(group.label,id)));
 if(printCopyGroups.has(prior))select.value=prior;
 select.hidden=printCopyGroups.size<2;
 printCopyActions.hidden=!printCopyGroups.size;
}
function printCopyTargets(){
 if(printCopyExportBusy||stage!=='model'||!canSwitchSketchNumber()||document.querySelector('dialog[open]'))return null;
 return printCopyGroups.get($('print-copy-group').value)?.ids;
}
$('print-copy-select').onclick=()=>{
 const ids=printCopyTargets();if(!ids)return;
 bodyDisplay?.restoreIsolation(true);
 for(const id of ids){hiddenBodies.delete(id);meshes.get(id).visible=true;}
 commitBodySelection(new Set(ids));sectionControl?.refresh();renderTree();
};
$('print-copy-review').onclick=()=>{
 const ids=printCopyTargets();if(!ids||stlExportBusy||color3mfBusy)return;
 const original=features;
 outputDialog.open({initial:'color3mf',isCurrent:()=>features===original,choices:[
  {id:'color3mf',label:'3MF（色付き）',entries:[colorOutputEntry(ids,'印刷用コピー',
   isCurrent=>color3mfBodyParts(original,ids,isCurrent),parts=>saveColor3mf(parts,original,{copies:true}))]},
 ]});
};
for(const format of ['stl','3mf'])$('print-copy-'+format).onclick=async()=>{
 const ids=printCopyTargets();if(!ids||stlExportBusy||color3mfBusy)return;
 printCopyExportBusy=true;
 if(format==='stl')stlExportBusy=true;
 $('print-copy-stl').disabled=$('print-copy-3mf').disabled=true;
 try{
  if(format==='stl')await exportCheckedStl(features,new Set(ids),{copies:true});
  else{
   const original=features,parts=await color3mfBodyParts(original,ids,()=>features===original);
   saveColor3mf(parts,original,{copies:true});
  }
 }catch(error){if(error.code!=='cancelled')notify('印刷用コピーを保存できませんでした。'+error.message);}
 finally{if(format==='stl')stlExportBusy=false;printCopyExportBusy=false;$('print-copy-stl').disabled=$('print-copy-3mf').disabled=false;}
};
async function checkedGeneratedStl(outputs,{isCurrent=()=>true,onProgress}={}){
 if(!isCurrent())throw Error('設定が変更されたためSTL出力を中止しました');const original=features,token=stlInspection.begin(original),bodies=outputs.map(({id,brep,vertices,triangles})=>({id,brep,vertices,triangles}));
 try{return await createPreciseStl(bodies,stlInspection.kernel.run.bind(stlInspection.kernel),{...repairExportOptions(),isCurrent:()=>isCurrent()&&stlInspection.current(token),onProgress:p=>{if(!isCurrent())stlInspection.close();else{stlInspection.progress(token,p);onProgress?.(p);}},onInspection:(report,prepared)=>reportExportRepair(token,report,prepared)});}catch(error){stlInspection.error(token,error);throw error;}
}
function hingeReference(feature,selectedId=null){
 const p=feature.spec,hardwareScale=Number.isFinite(p.hardwareScale)?p.hardwareScale:1,source=meshes.get(p?.target);
 if(!p?.hinge)return null;
 const normal={XY:2,XZ:1,YZ:0}[p.enclosureSplit],sideAxis='XYZ'.indexOf(p.hingeEdge?.slice(1)),axisIndex=[0,1,2].find(i=>i!==normal&&i!==sideAxis),side=p.hingeEdge?.[0]==='+'?1:-1;
 if(normal===undefined||sideAxis<0||sideAxis===normal||axisIndex===undefined||!['+','-'].includes(p.hingeEdge?.[0]))return null;
 const frame=feature.analysis?.hingeFrame,finitePoint=point=>Array.isArray(point)&&point.length===3&&point.every(Number.isFinite);
 const exact=frame&&frame.normal===normal&&frame.sideAxis===sideAxis&&frame.axisIndex===axisIndex&&frame.side===side&&finitePoint(frame.point)&&finitePoint(frame.a)&&finitePoint(frame.b)&&Array.isArray(frame.rimPositions)&&frame.rimPositions.length===6&&frame.rimPositions.every(Number.isFinite);
 let point,a,b,rimPositions;
 if(exact){
  point=[...frame.point];a=[...frame.a];b=[...frame.b];rimPositions=[...frame.rimPositions];
 }else{
  if(![p.clearance,p.thickness,p.hingeRadialGap,p.splitOffset,feature.analysis?.boxExtra||0,p.hingeAxialGap].every(Number.isFinite))return null;
  const body=meshes.get(p.id),lid=meshes.get(p.id+'-part2');
  if(!source&&!body&&!lid)return null;
  const padding=p.clearance+(feature.analysis?.boxExtra||0)+p.thickness;
  const pinRadius=Math.max(1,p.thickness*.55)*hardwareScale,radius=pinRadius+p.hingeRadialGap+Math.max(.9,p.thickness*.65)*hardwareScale;
  const bounds=new THREE.Box3().setFromObject(source||body||lid),lo=bounds.min.toArray(),hi=bounds.max.toArray();
  point=[0,0,0];point[axisIndex]=(lo[axisIndex]+hi[axisIndex])/2;
  point[sideAxis]=source?(side===1?hi[sideAxis]+padding:lo[sideAxis]-padding)+side*(radius+p.thickness*.4):(side===1?hi[sideAxis]-radius:lo[sideAxis]+radius);
  point[normal]=p.splitOffset;
  // The body spans the full BOX width; its pin circles give exact cap positions.
  const outerLo=lo[axisIndex]-(source?padding:0),outerHi=hi[axisIndex]+(source?padding:0),margin=Math.min(1,Math.max(.2,(outerHi-outerLo)*.05));
  a=[...point];b=[...point];a[axisIndex]=outerLo+margin;b[axisIndex]=outerHi-margin;
  // Legacy projects have no hingeFrame. Recover the axis from generated pin
  // and sleeve circles, even if a later operation removed the original solid.
  const circles=[p.id,p.id+'-part2'].flatMap(bodyId=>{
   const entries=meshes.get(bodyId)?.children[0]?.geometry?.userData.circularEdges?.values()||[];
   const expected=bodyId===p.id?pinRadius:pinRadius+p.hingeRadialGap;
   return [...new Set(entries)].filter(c=>finitePoint(c.center)&&Number.isFinite(c.radius)&&Math.abs(c.radius-expected)<Math.max(.08,expected*.03)&&Math.abs(c.center[normal]-p.splitOffset)<.2).map(c=>({bodyId,center:c.center}));
  });
  circles.sort((x,y)=>source?Math.abs(x.center[sideAxis]-point[sideAxis])-Math.abs(y.center[sideAxis]-point[sideAxis]):side*(y.center[sideAxis]-x.center[sideAxis]));
  const axisCircle=circles[0];
  if(!source&&!axisCircle)return null;
  if(axisCircle&&(!source||Math.abs(axisCircle.center[sideAxis]-point[sideAxis])<Math.max(2,radius))){
   point[sideAxis]=a[sideAxis]=b[sideAxis]=axisCircle.center[sideAxis];
   point[normal]=a[normal]=b[normal]=axisCircle.center[normal];
   const onAxis=bodyId=>circles.filter(c=>c.bodyId===bodyId&&Math.abs(c.center[sideAxis]-point[sideAxis])<.1&&Math.abs(c.center[normal]-point[normal])<.1).map(c=>c.center[axisIndex]).sort((x,y)=>x-y);
   const bodyCaps=onAxis(p.id),sleeveCaps=onAxis(p.id+'-part2'),caps=bodyCaps.length>=2?bodyCaps:sleeveCaps;
   if(caps.length>=2){
    const left=caps[0],right=caps.at(-1),middle=(left+right)/2;
    const halfLength=right-left+(caps===sleeveCaps?2*p.hingeAxialGap:0);
    if(halfLength>0){a[axisIndex]=middle-halfLength;b[axisIndex]=middle+halfLength;point[axisIndex]=middle;}
   }
  }
  const length=b[axisIndex]-a[axisIndex],end=length*.25;
  rimPositions=[a[axisIndex],a[axisIndex]+end,a[axisIndex]+end+p.hingeAxialGap,b[axisIndex]-end-p.hingeAxialGap,b[axisIndex]-end,b[axisIndex]];
 }
 const direction=[0,0,0];direction[axisIndex]=1;
 const rimPoints=rimPositions.map((position,i)=>{const center=[...point];center[axisIndex]=position;return {point:center,bodyId:i===2||i===3?p.id+'-part2':p.id};});
 const outerDiameter=2*(Math.max(1,p.thickness*.55)*hardwareScale+p.hingeRadialGap+Math.max(.9,p.thickness*.65)*hardwareScale);
 if(exact){const pose=enclosureHingePose(features,feature);if(!pose)return null;const primary=pose.frames[selectedId===p.id+'-part2'?1:0];return {...primary,normal,sideAxis,axisIndex,side,normalVector:pose.normalVector,sideVector:pose.sideVector,lidNormal:pose.lidNormal,rimPoints:rimPoints.map((rim,i)=>({...rim,point:new THREE.Vector3(...rim.point).applyMatrix4(pose.matrices[i===2||i===3?1:0]).toArray()})),outerDiameter,outputIds:[p.id,p.id+'-part2'],name:'ヒンジ軸中心'};}
 return {point,a,b,direction,normal,sideAxis,axisIndex,side,rimPoints,outerDiameter,outputIds:[p.id,p.id+'-part2'],name:'ヒンジ軸中心'};
}
function hingeReferences(selectedId=null){return features.filter(f=>f.kind==='cadop'&&f.spec?.type==='enclose'&&f.spec.hinge&&[f.spec.id,f.spec.id+'-part2'].some(id=>meshes.get(id)?.visible||id===selectedId)).map(feature=>hingeReference(feature,selectedId)).filter(Boolean);}
function hingeSketchPoint(ref){
 const point=new THREE.Vector3(...ref.point),offset=sketchOrigin.dot(sketchBasis.n)-point.dot(sketchBasis.n);
 if(Math.abs(offset)>1e-4){if(Math.abs(new THREE.Vector3(...ref.direction).dot(sketchBasis.n))<.999)return null;point.addScaledVector(sketchBasis.n,offset);}
 return point;
}
function hingeSketchUsesVisibleRim(){
 return sketch&&($('profile').value==='point'||$('profile').value==='circle'&&!firstPoint);
}
function hingeSketchRimPoints(ref){
 const alongNormal=Math.abs(new THREE.Vector3(...ref.direction).dot(sketchBasis.n))>.999;
 const offset=sketchOrigin.dot(sketchBasis.n);
 return ref.rimPoints.filter(r=>meshes.get(r.bodyId)?.visible).map(r=>new THREE.Vector3(...r.point))
  .filter(point=>alongNormal||Math.abs(point.dot(sketchBasis.n)-offset)<1e-4);
}
function hingeCirclePerimeterPoint(pointer,references){
 if(!sketch||$('profile').value!=='circle'||!firstPoint||polygonMode||circleDiameterLocked)return null;
 const ndc=new THREE.Vector2(pointer.x/host.clientWidth*2-1,1-pointer.y/host.clientHeight*2);
 const ray=new THREE.Raycaster();ray.setFromCamera(ndc,camera);
 let best=null,bestDistance=10;
 for(const ref of references){
  const axis=new THREE.Vector3(...ref.direction).normalize();
  if(Math.abs(axis.dot(sketchBasis.n))<.999||Math.abs(ray.ray.direction.dot(axis))<.05)continue;
  for(const rim of ref.rimPoints){
   if(!meshes.get(rim.bodyId)?.visible)continue;
   const center=new THREE.Vector3(...rim.point);
   if(center.distanceTo(firstPoint)>1e-4)continue;
   const onCap=new THREE.Vector3();
   if(!ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(axis,center),onCap))continue;
   const radial=onCap.sub(center);radial.addScaledVector(axis,-radial.dot(axis));
   if(radial.lengthSq()<1e-12)continue;
   const candidate=center.clone().addScaledVector(radial.normalize(),ref.outerDiameter/2);
   const projected=screenPoint(candidate),distance=Math.hypot(projected.x-pointer.x,projected.y-pointer.y);
   if(distance<bestDistance){best=candidate;bestDistance=distance;}
  }
 }
 return best;
}
function printEnclosurePose(feature){
 const reference=hingeReference(feature);
 if(!reference)throw Error('分割平面とヒンジの辺を確認してください');
 const {normal,sideAxis,axisIndex,side,point:hinge}=reference;
 const axis=new THREE.Vector3(...reference.direction).normalize();
 const outward=reference.sideVector?new THREE.Vector3(...reference.sideVector):new THREE.Vector3().setComponent(sideAxis,side);
 const unitNormal=reference.normalVector?new THREE.Vector3(...reference.normalVector):new THREE.Vector3().setComponent(normal,1);
 const handed=axis.clone().cross(outward).dot(unitNormal);
 if(!Number.isFinite(feature.spec.hingeAngle)||Math.abs(Math.abs(handed)-1)>1e-6)throw Error('蓋の角度とヒンジ軸を確認してください');
 const sign=Math.sign(handed),current=reference.lidNormal?Math.atan2(axis.dot(unitNormal.clone().cross(new THREE.Vector3(...reference.lidNormal))),unitNormal.dot(new THREE.Vector3(...reference.lidNormal)))*180/Math.PI:-feature.spec.hingeAngle*sign;
 let turnAngle=-90*sign-current;while(turnAngle>180)turnAngle-=360;while(turnAngle< -180)turnAngle+=360;
 return {axis,hinge,turnAngle};
}
function validatePrintMesh(mesh,label){
 const geometry=mesh.geometry,position=geometry.getAttribute('position'),index=geometry.getIndex();
 if(!position||position.itemSize!==3||position.count<3||!index||!index.count||index.count%3)throw Error(label+'のSTL用メッシュが不正です。BOX工程を作り直してください');
 for(let i=0;i<position.count;i++)for(let j=0;j<3;j++)if(!Number.isFinite(position.getComponent(i,j)))throw Error(label+'のSTL用メッシュに不正な座標があります');
 for(let i=0;i<index.count;i++)if(index.getX(i)<0||index.getX(i)>=position.count)throw Error(label+'のSTL用メッシュに不正な面があります');
}
function printEnclosureStl(feature){
 const p=feature.spec,body=meshes.get(p.id),lid=meshes.get(p.id+'-part2');
 if(!body||!lid)throw Error('BOX本体と蓋が必要です');
 const {axis,hinge,turnAngle}=printEnclosurePose(feature);
 validatePrintMesh(body,'BOX本体');validatePrintMesh(lid,'蓋');
 const turn=new THREE.Matrix4().makeTranslation(-hinge[0],-hinge[1],-hinge[2]);
 turn.premultiply(new THREE.Matrix4().makeRotationAxis(axis,turnAngle*Math.PI/180));turn.premultiply(new THREE.Matrix4().makeTranslation(...hinge));
 const geometries=[body.geometry.clone(),lid.geometry.clone()];geometries[1].applyMatrix4(turn);
 const printMatrix=new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(axis,new THREE.Vector3(0,0,1)));
 for(const geometry of geometries)geometry.applyMatrix4(printMatrix);
 let bottom=Infinity;for(const geometry of geometries){geometry.computeBoundingBox();bottom=Math.min(bottom,geometry.boundingBox.min.z);}
 const group=new THREE.Group();for(const geometry of geometries){geometry.translate(0,0,-bottom);geometry.computeVertexNormals();group.add(new THREE.Mesh(geometry));}
 try{return checkedGeneratedStl(group.children.map((mesh,i)=>({id:i?p.id+'-part2':p.id,vertices:Array.from(mesh.geometry.attributes.position.array),triangles:Array.from(mesh.geometry.index.array)})));}finally{for(const geometry of geometries)geometry.dispose();}
}
$('export-enclosure').onclick=async()=>{
 const candidates=features.filter(f=>f.kind==='cadop'&&f.spec?.type==='enclose'&&f.spec.hinge&&f.outputs?.slice(0,2).every(o=>meshes.has(o.id)));
 const feature=candidates.at(-1),original=features;if(!feature)return;
 const button=$('export-enclosure');button.disabled=true;
 try{
  let check;
  const message=await saveStl(async()=>{
   const pair=enclosureHingePairs(original,new Set(meshes.keys())).find(pair=>pair.id===feature.id);if(!pair)throw Error('本体と蓋を確認できません');const axes=await kernelClient.run(original,{type:'encloseHingeInspect',pair});if(!axes.aligned)throw Error('本体と蓋のヒンジがずれています。位置を戻してから出力してください');
   const pose=printEnclosurePose(feature),p=feature.spec;
   check=await kernelClient.run(original,{type:'enclosePrintValidate',bodyId:p.id,lidId:p.id+'-part2',hinge:pose.hinge,axis:pose.axis.toArray(),turnAngle:pose.turnAngle});
   if(features!==original)throw Error('モデルが変更されたためSTL保存を中止しました');return printEnclosureStl(feature);
  },download,{isCurrent:()=>features===original,suggestedName:projectExportStem()+'.stl'});
  if(message)notify('蓋を90°開いた姿勢をCAD形状で検証しました。BOX本体との最小すき間 '+check.clearance.toFixed(2)+' mm。スライサーで張り出しとサポートを確認してください。'+message);
 }catch(error){notify('BOX印刷STLに失敗しました：'+error.message);}
 finally{button.disabled=false;}
};
const sample=()=>[{...defaults,id:'sample-base',name:'ベースプレート',width:80,height:60,depth:4},{...defaults,id:'sample-wall',name:'薄い押し出し',mode:'thin',width:80,height:60,wall:3,depth:26,z:4,operation:'join',target:'sample-base'}];
$('sample').onclick=async()=>{if(projectFileTarget.busy)return;if(modified&&!confirm('未保存の変更があります。サンプルを開きますか？'))return;
 const next=sample(),read=projectReadRevision,revision=projectDocumentRevision;
 $('sample').disabled=true;
 try{
  await prepareLegacyForUI(next);
  if(projectFileTarget.busy||read!==projectReadRevision||revision!==projectDocumentRevision)return;
  setProject(next,{inheritConstraints:false});
  attachProjectFile();publicSculpt?.restore(null);restoreProjectSession();loadDrawingState(null);dimensionMeasure?.loadState(null);hiddenBodies.clear();for(const m of meshes.values())m.visible=true;selectFeature('sample-wall');dropPreview();setView('iso');fit();notify('底面＋壁厚3mmのサンプルです');
 }catch(error){if(error.code!=='cancelled')notify(error.message);}
 finally{$('sample').disabled=false;}
};
$('clear').onclick=()=>{if(projectFileTarget.busy)return;if(features.length&&!confirm('新しいデザインを作成しますか？現在の作業は「戻す」で復元できます。'))return;projectDrafts?.leave();cancelAllTools();sectionControl?.reset();setProject([],{dimensions:readNamedDimensions()});attachProjectFile();publicSculpt?.restore(null);restoreProjectSession();loadDrawingState(null);dimensionMeasure?.loadState(null);hiddenBodies.clear();stage='model';selected=null;chosenRegion=null;pendingExtrude=false;draftTouched=false;fillForm({...defaults,name:'スケッチ'});dropPreview();syncFields();fit();};
fillForm({...defaults,name:'スケッチ'});setProject([],{record:false});stage='model';selected=null;syncFields();dropPreview();modified=false;renderTree();fit();$('status').textContent='スケッチを作成し、閉じた領域から立体を作ります';
// A single real action is shared by the visible editor and WebMCP.
const context=document.modelContext;
if(context?.registerTool){try{Promise.resolve(context.registerTool({name:'create_cad_feature',title:'CAD工程を作成',description:'指定寸法で新規ボディの押し出し工程を作成する。単位mm。',inputSchema:{type:'object',properties:{profile:{type:'string',enum:['rect','circle','line']},mode:{type:'string',enum:['solid','thin']},width:{type:'number'},height:{type:'number'},diameter:{type:'number'},depth:{type:'number'},wall:{type:'number'},side:{type:'string',enum:['inside','outside','center']},x:{type:'number'},y:{type:'number'},z:{type:'number'}},required:['profile','mode','depth'],additionalProperties:false},annotations:{readOnlyHint:false,untrustedContentHint:false},execute(input){if(!input||typeof input!=='object')throw Error('設定が必要です');const allowed=['profile','mode','width','height','diameter','depth','wall','side','x','y','z'];for(const k of Object.keys(input))if(!allowed.includes(k))throw Error('未対応の設定: '+k);const f=validateFeature({...defaults,...input,id:crypto.randomUUID(),name:'押し出し',operation:'new'});selected=null;stage='extrusion';fillForm(f);const result=applyFeature();return result;}})).catch(()=>{});}catch{}}



function clearBodySelection(){selectedBodies.clear();if(bodySelectionHighlight){disposeObject(bodySelectionHighlight);bodySelectionHighlight=null;}host.dataset.selectedBodyCount='0';}
function chooseBody(id,add=false,toggle=true){if(bodySelectionLocked(id)){notify('この部品は選択ロック中です。「一括表示・整理」で解除できます。');return;}
 const previous=add?new Set(selectedBodies):new Set();if(previous.has(id)&&toggle)previous.delete(id);else previous.add(id);commitBodySelection(previous);
}
function chooseBodyRange(ids,add){const selected=add?new Set(selectedBodies):new Set();for(const id of ids)selected.add(id);commitBodySelection(selected);}
function commitBodySelection(previous){previous=new Set([...previous].filter(id=>!bodySelectionLocked(id)));patternCenter=null;clearRegionHover();selectionPicker?.close();
 clearEdgeSelection();clearFaceSelection();selectedSurface=null;selectedFace=null;chosenRegion=null;fragmentSelection=null;selected=null;stage='model';selectedBodies=previous;selectedBody=[...previous].at(-1)||null;dropPreview();syncFields();
 bodySelectionHighlight=new THREE.Group();
 for(const key of previous){
  const original=meshes.get(key);
  if(!original?.visible)continue;
  // Selection changes only the material. The original owns the buffers.
  const m=new THREE.Mesh(original.geometry,new THREE.MeshBasicMaterial({color:0x3868ad,transparent:!!original.userData.qrColors,opacity:original.userData.qrColors?.12:1,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  m.userData.sharedGeometry=true;m.userData.displayBodyId=key;m.renderOrder=5;
  bodySelectionHighlight.add(m);
 }
 scene.add(bodySelectionHighlight);
 if($('tools-dialog').open&&['fillet','chamfer'].includes($('cad-command').value)){$('cad-target').value=selectedBody||$('cad-target').value;renderEdgeTreatmentScope();$('cad-fields').dispatchEvent(new Event('input',{bubbles:true}));}
 host.dataset.selectedBodyCount=String(previous.size);$('measurement').hidden=!previous.size;$('measurement-title').textContent=previous.size+' ボディを選択';$('measurement-length').textContent=previous.size===1?bodyDisplayName(selectedBody):'ボディ全体';$('measurement-angle').textContent='Ctrl＋クリックで追加・解除 / Deleteで削除';$('status').textContent=previous.size+' ボディを選択';
}
function selectionBodyIds(){return [...new Set([...selectedBodies,...selectedFaces.map(f=>f.bodyId),...selectedEdges.map(e=>e.bodyId),selectedFace?.bodyId,selectedSurface?.bodyId])].filter(id=>meshes.get(id)?.visible&&!bodySelectionLocked(id));}
function setSelectionMode(value){selectionAssist?.reset({keepScope:true,keepMirror:['edge','face','auto'].includes(value)});const bodyIds=value==='body'&&stage==='model'&&!sketch&&!pendingExtrude?selectionBodyIds():[];patternCenter=null;selectionPicker?.close();if(value==='edge')bodyDisplay?.stopExploded();selectionMode=value;clearEdgeSelection();clearFaceSelection();selectedFace=null;selectedSurface=null;selectedBody=null;chosenRegion=null;fragmentSelection=null;hoverEdge=null;edgeSelectionMode=value==='edge';$('measurement').hidden=true;host.dataset.selectionMode=value;updateCenterMarkers();if(bodyIds.length)commitBodySelection(new Set(bodyIds));}
$('selection-mode').onchange=e=>setSelectionMode(e.target.value);
let edgeSelectionPreview=null,compartmentPreview=null,shownCompartmentFaces=[];
interiorEdgeTool=createInteriorEdgeTool({onPreview:showEdgeSelectionPreview,onFillet:openSelectedEdgeFillet,container:$('measurement'),getFeatures:()=>features,getSelectedEdge:()=>selectedEdges.length===1?selectedEdges[0]:null,getSelectedFaces:()=>selectedFaces.map(({bodyId,point,normal})=>({bodyId,point,normal})),isBodyVisible:id=>meshes.get(id)?.visible,getSelectionKey:()=>JSON.stringify([[...selectedBodies],selectedFaces.map(f=>[f.bodyId,f.key,f.geometry?.uuid,f.point]),selectedFace?.id,selectedSurface?.faceId,selectedEdges.map(e=>[e.bodyId,e.point])]),notify,onSelect:(edges,analysis,mode)=>{
 bodyDisplay?.stopExploded();selectionPicker?.close();$('selection-mode').value='edge';setSelectionMode('edge');clearEdgeSelection();clearFaceSelection();
 for(const [i,e]of edges.entries()){const mesh=meshes.get(e.bodyId);chooseEdgeHit({mesh,a:new THREE.Vector3(...e.a),b:new THREE.Vector3(...e.b),point:new THREE.Vector3(...e.point),...(e.curved?{curve:{key:e.key,points:e.points,length:e.length}}:{}),nativeReference:e.reference},true,false,i<edges.length-1);}
 const exterior=mode==='exteriorVerticalEdges';
 host.dataset[exterior?'exteriorVerticalEdgeSelection':'interiorEdgeSelection']=JSON.stringify(analysis);
 $('measurement-title').textContent=(exterior?'外側の辺（'+analysis.axis+'）':'内側の辺')+'を '+edges.length+' 本選択';
}});
function showCompartmentPreview(faces){
 if(!faces.length&&!compartmentPreview)return;
 if(faces.length===shownCompartmentFaces.length&&faces.every((face,i)=>face===shownCompartmentFaces[i]))return;
 if(compartmentPreview)disposeObject(compartmentPreview);
 compartmentPreview=null;
 shownCompartmentFaces=faces;
 delete host.dataset.interiorCompartmentFaceCount;
 if(!faces.length)return;
 const positions=new Float32Array(faces.reduce((count,face)=>count+face.positions.length,0));
 let offset=0;
 for(const face of faces){positions.set(face.positions,offset);offset+=face.positions.length;}
 const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(positions,3));
 const material=new THREE.MeshBasicMaterial({color:0x24b9a7,transparent:true,opacity:.34,side:THREE.DoubleSide,
  depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
 compartmentPreview=new THREE.Mesh(geometry,material);
 compartmentPreview.renderOrder=20;
 scene.add(compartmentPreview);
 host.dataset.interiorCompartmentFaceCount=String(faces.length);
}
function showEdgeSelectionPreview(edges,mode,omitted=[],faces=[]){
 showCompartmentPreview(faces);
 if(edgeSelectionPreview){disposeObject(edgeSelectionPreview);edgeSelectionPreview=null;}
 delete host.dataset.exteriorEdgePreviewCount;delete host.dataset.interiorEdgePreviewCount;delete host.dataset.interiorEdgeExcludedCount;
 if(!edges.length&&!omitted.length)return;
 edgeSelectionPreview=new THREE.Group();
 for(const [items,color] of [[edges,0x00c6ba],[omitted,0xe36166]]){
  if(!items.length)continue;
  const positions=[];
  for(const edge of items){
   const points=edge.points||[edge.a,edge.b];
   for(let i=1;i<points.length;i++)positions.push(...points[i-1],...points[i]);
  }
  const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  const line=new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color,depthTest:false,depthWrite:false}));
  line.renderOrder=21;
  edgeSelectionPreview.add(line);
 }
 scene.add(edgeSelectionPreview);
 host.dataset[mode==='interiorEdges'?'interiorEdgePreviewCount':'exteriorEdgePreviewCount']=String(edges.length);
 if(omitted.length)host.dataset.interiorEdgeExcludedCount=String(omitted.length);
}
const wholeBodyButton=document.createElement('button');wholeBodyButton.id='select-whole-body';wholeBodyButton.type='button';wholeBodyButton.hidden=true;wholeBodyButton.textContent='このソリッド全体を選択';wholeBodyButton.title='選択した面・辺が属するソリッドを、裏側の面も含めて選択';wholeBodyButton.onclick=()=>{if(wholeBodyButton.hidden)return;$('selection-mode').value='body';setSelectionMode('body');};$('measurement').append(wholeBodyButton);
bodySelectionActions=createBodySelectionActions({
 canCut:()=>selectableSolidIds(meshes,2).length===2,
 canEditFillet:()=>hasBodyFillet(features,selectedBodies),
 onRibMinimum:()=>openRibAutoLayout({mode:'minimum'}),container:$('measurement'),onMove:()=>startBodyQuickMove(false),onCopy:()=>startBodyQuickMove(true),onCut:openBodyQuickCut,onMirror:()=>openDirectCommand('mirror'),onDimensions:()=>printDimensionsView?.open(),onFillet:()=>{if(!selectedBodies.size||stage!=='model'||sketch||pendingExtrude||moveTool?.active||document.querySelector('dialog[open]'))return;selectionPicker?.close();bodyDisplay?.stopExploded();bodyFilletList.open([...selectedBodies],selectedBody);}});
function startBodyQuickMove(copy){
 if(!selectedBodies.size)return;selectionPicker?.close();bodyDisplay?.stopExploded();if(editingSectionSplitId)sectionControl.cancel();moveTool.start({copy});
}
function openBodyQuickCut(){
 const target=selectedBody;if(!selectedBodies.has(target))return;selectionPicker?.close();openDirectCommand('join');$('cad-target').value=target;
 if($('cad-other').value===target)$('cad-other').value=[...$('cad-other').options].find(option=>option.value!==target)?.value||'';
 $('cad-combineMode').value='切り取り';$('cad-combineMode').dispatchEvent(new Event('input',{bubbles:true}));
}
$('selection-mode').title='面や辺を選んでから「ボディ」に切り替えると、そのソリッド全体を選択';
let edgeTurnBusy=false,edgeTurnState=null;
const edgeTurnButton=document.createElement('button');edgeTurnButton.id='edge-quarter-turn';edgeTurnButton.type='button';edgeTurnButton.hidden=true;edgeTurnButton.textContent='上側のソリッドを90°回転';edgeTurnButton.title='選択した直線の辺を軸に、接する上側のソリッドを90°回転します。初回はZがマイナスになりにくい方向、連続操作は同じ方向に回転します。';$('measurement').append(edgeTurnButton);
const edgeReverseTurnButton=document.createElement('button');edgeReverseTurnButton.id='edge-quarter-turn-reverse';edgeReverseTurnButton.type='button';edgeReverseTurnButton.hidden=true;edgeReverseTurnButton.textContent='逆方向へ90°回転';edgeReverseTurnButton.title='同じ辺とソリッドを、通常の回転ボタンとは逆の方向へ90°回転します。続けて押すと同じ逆方向に回転します。';$('measurement').append(edgeReverseTurnButton);
const edgeTurnActions=document.createElement('div');edgeTurnActions.id='edge-turn-actions';edgeTurnActions.hidden=true;edgeTurnActions.append(edgeTurnButton,edgeReverseTurnButton);$('measurement').append(edgeTurnActions);
edgeTurnButton.onclick=()=>rotateUpperEdgeBody(false);
edgeReverseTurnButton.onclick=()=>rotateUpperEdgeBody(true);
const edgeBodyRevolveButton=document.createElement('button');edgeBodyRevolveButton.id='edge-body-revolve';edgeBodyRevolveButton.type='button';edgeBodyRevolveButton.hidden=true;edgeBodyRevolveButton.textContent='この辺を軸に回転形成';edgeBodyRevolveButton.title='この辺が属するボディを回転させた通り道を埋めます。角度と方向を確認して元のボディへ結合します';edgeBodyRevolveButton.style.cssText='pointer-events:auto;background:#e7f5fb;color:#24566f;border-color:#8ebbd0';edgeTurnActions.after(edgeBodyRevolveButton);
edgeBodyRevolveButton.onclick=()=>{if(edgeBodyRevolveButton.hidden||edgeBodyRevolveButton.disabled||selectedEdges.length!==1||document.querySelector('dialog[open]'))return;try{edgeBodyRevolveOptions(selectedEdge);openDirectCommand('revolve');}catch(error){notify(appErrorMessage(error));}};
async function rotateUpperEdgeBody(reverse=false){
 if(edgeTurnBusy||sketch||stage!=='model'||selectedEdges.length!==1||selectedEdge?.circle||selectedEdge?.arc||selectedEdge?.curve||moveTool?.active||document.querySelector('dialog[open]'))return;
 const original=features,request=toolCancelRevision,edge=clone(selectedEdge);let cancel=null;
 try{
  const frame=edgeTurnFrame(edge),continuous=edgeTurnState?.features===original&&edgeTurnState.key===frame.key&&edgeTurnState.bodyId===edge.bodyId;
  const mesh=continuous?meshes.get(edgeTurnState.bodyId):upperEdgeBody([...meshes.values()],edge);
  if(!mesh)throw Error('回転するソリッドがありません');
  const direction=continuous?edgeTurnState.angle:edgeQuarterTurn(mesh,edge).angle;
  const placement=edgeQuarterTurn(mesh,edge,reverse?-direction:direction),id=crypto.randomUUID(),spec={type:'move',id,target:mesh.userData.bodyId,...placement.transform,edgeQuarterTurn:{axis:placement.axis,angle:placement.angle}};
  edgeTurnBusy=true;edgeTurnButton.disabled=edgeReverseTurnButton.disabled=true;(reverse?edgeReverseTurnButton:edgeTurnButton).textContent='90°回転しています…';cancel=()=>kernelClient.reset();pendingKernelCancel=cancel;
  const result=await kernelClient.run(original,spec);
  if(features!==original||request!==toolCancelRevision||stage!=='model'||!selectedEdge||selectedEdges.length!==1||selectedEdge.bodyId!==edge.bodyId||edgeTurnFrame(selectedEdge).key!==frame.key)throw Error('操作が変更されました。辺を選び直してください');
  const next=[...original,{kind:'cadop',id,name:reverse?'辺を軸に逆方向へ90°回転':'辺を軸に90°回転',spec,...result}];setProject(next);selected=null;stage='model';syncFields();
  const rotated=meshes.get(spec.target),a=new THREE.Vector3(...placement.axis[0]),b=new THREE.Vector3(...placement.axis[1]);
  chooseEdgeHit({mesh:rotated,a,b,point:a.clone().add(b).multiplyScalar(.5)});
  edgeTurnState={features,key:placement.key,bodyId:spec.target,angle:direction};
  $('measurement-angle').textContent=(reverse?'逆方向へ':'辺を軸に')+'90°回転しました · 同じボタンで続けて回転';
  host.dataset.edgeTurn=JSON.stringify({bodyId:spec.target,angle:placement.angle,minZ:placement.range.min,continuous:!!continuous});
  notify('上側のソリッドを'+(reverse?'逆方向へ':'')+'90°回転しました。同じボタンを続けて押すと同じ方向に回転します');
 }catch(error){notify(appErrorMessage(error));}finally{if(pendingKernelCancel===cancel)pendingKernelCancel=null;edgeTurnBusy=false;edgeTurnButton.disabled=edgeReverseTurnButton.disabled=false;edgeTurnButton.textContent='上側のソリッドを90°回転';edgeReverseTurnButton.textContent='逆方向へ90°回転';}
}
let oppositePlaneBusy=false;
let faceMirrorBusy=false;
const solidMirrorPreview=createSolidMirrorPreview({scene,meshes,host});
let faceMirrorPreviewFace=null,faceMirrorEditing=false;
function clearFaceMirrorPreview(){
 if(!faceMirrorPreviewFace)return;
 solidMirrorPreview.clear();faceMirrorPreviewFace=null;requestViewportRender();
}
function faceMirrorPlacement(gap){
 return {...selectedMirrorPlane('FACE'),offset:faceMirrorOffset(gap)};
}
function showFaceMirrorPreview(gap){
 solidMirrorPreview.show([selectedFace.bodyId],faceMirrorPlacement(gap));
 faceMirrorPreviewFace=selectedFace;requestViewportRender();
}
function previewFaceMirror(){
 if(faceMirrorBusy||faceMirrorEditing||faceMirrorButton.hidden)return;
 try{showFaceMirrorPreview(0);}catch{clearFaceMirrorPreview();}
}
perpendicularSketchTool=createPerpendicularSketchTool({scene,camera,canvas:renderer.domElement,host,controls,measurement:$('measurement'),getMeshes:()=>[...meshes.values()],getFeatures:()=>features,getSource:()=>selectedFace?.bodyId&&selectedFaces.length<=1&&meshes.get(selectedFace.bodyId)?.visible?selectedFace:null,canUse:()=>stage==='model'&&!sketch&&!pendingExtrude&&!extrusionBusy&&!moveTool?.active&&!sketchMoveTool?.active&&!sketchVertexRotation?.active&&!holeActive&&!editingSectionSplitId&&!solidBoundaryFill?.active&&!document.querySelector('dialog[open]'),getSnap:()=>({enabled:$('snap-enabled').checked,step:Number(host.dataset.gridDisplayStep)||gridStep}),onPrepare:()=>{selectionPicker?.close();closeSolidFaceMenu();dropPreview();bodyDisplay?.stopExploded();$('measurement').hidden=true;},onSketch:face=>{selectionPicker?.close();pointDistance.reset();patternCenter=null;clearBodySelection();clearFaceSelection();clearEdgeSelection();selectedSurface=null;selected=null;chosenRegion=null;stage='model';selectedFace={...face,id:crypto.randomUUID(),workingGrid:true};startFeature('line','thin');$('draw').click();notify('基準平面を変えず、指定した紫グリッドでスケッチを開始しました');},notify});
const facePhotoButton=document.createElement('button');facePhotoButton.id='photo-selected-face';facePhotoButton.type='button';facePhotoButton.style.cssText='pointer-events:auto;color:#155971;border:1px solid #8ab5c6;padding:8px 12px;margin-top:5px;background:#e8f7ff;font-size:12px;border-radius:4px';facePhotoButton.hidden=true;facePhotoButton.textContent='この面に写真を貼る';facePhotoButton.onclick=()=>{if(!facePhotoButton.hidden&&selectedFace?.bodyId)try{imageReferences.openOnFace(clone(selectedFace));}catch(error){notify(appErrorMessage(error));}};$('measurement').append(facePhotoButton);
const faceColorButton=document.createElement('button');
faceColorButton.id='color-selected-faces';faceColorButton.type='button';faceColorButton.hidden=true;
faceColorButton.textContent='選択した面の色';faceColorButton.onclick=openFaceColors;
$('measurement').append(faceColorButton);
const facePhotoActions=createFacePhotoActions({measurement:$('measurement'),getFeatures:()=>features,getFace:()=>selectedFace,canUse:()=>!facePhotoButton.hidden,apply:next=>{const entry=selectedFaces[0],face=selectedFace,point=entry?.point&&new THREE.Vector3(...entry.point),normal=face&&basisFor(face).n;imageReferences.cancel();setProject(next);updateTargets();if(point&&normal){const ray=new THREE.Raycaster(point.clone().addScaledVector(normal,1),normal.clone().negate(),0,2),body=meshes.get(face.bodyId),hit=body&&ray.intersectObject(body,false)[0];if(hit)chooseFace(hit);}},notify});
const faceMirrorButton=document.createElement('button');faceMirrorButton.id='mirror-selected-face';faceMirrorButton.type='button';faceMirrorButton.hidden=true;faceMirrorButton.textContent='この面でミラー';faceMirrorButton.title='選んだ面とコピー側の面の間隔を mm で指定し、ボディ全体をミラーします';$('measurement').append(faceMirrorButton);
async function applyFaceMirror(mode='コピー',gap=0,valid=null){
 if(faceMirrorBusy||stage!=='model'||sketch||pendingExtrude||extrusionBusy||moveTool?.active||document.querySelector('dialog[open]')||selectedFaces.length>1||!selectedFace?.bodyId||!meshes.has(selectedFace.bodyId)){
  if(valid)throw Error('基準にする平面を選び直してください');
  return;
 }
 const face=selectedFace,original=features,revision=toolCancelRevision;let cancel=null;
 try{
  const spec={type:'mirror',id:crypto.randomUUID(),target:face.bodyId,mirrorMode:mode,plane:'FACE',...faceMirrorPlacement(gap),quickFaceMirror:true};
  clearFaceMirrorPreview();closeSolidFaceMenu();faceMirrorBusy=true;faceMirrorJoinButton.disabled=true;faceMirrorButton.disabled=true;faceMirrorButton.textContent='ミラーを作成しています…';cancel=()=>kernelClient.reset();pendingKernelCancel=cancel;
  const result=await kernelClient.run(original,spec);
  if(valid&&!valid())return;
  if(features!==original||toolCancelRevision!==revision||selectedFace!==face||stage!=='model')throw Error('操作が変更されました。ミラーの基準面を選び直してください');
  Object.assign(spec,result.analysis?.mirrorPlane||{});delete spec.mirrorFace;
  const name=mode==='ミラー＋結合'?'選択面でミラー＋結合':gap?'選択面でミラー（間隔 '+gap+' mm）':'選択面でミラー';
  setProject([...original,{kind:'cadop',id:spec.id,name,spec,...result}]);
  selected=null;stage='model';syncFields();$('measurement').hidden=true;fit();
  notify(result.analysis?.mirrors?.[0]?.action==='joined'?'ミラーして元のボディと結合しました':
   mode==='ミラー＋結合'?'一体化できる接触がないため、ミラーコピーを別ボディで作成しました':
   gap?'面と面を '+gap+' mm 空けてミラーコピーを作成しました':'選択した面を基準にミラーコピーを作成しました。戻すで取り消せます');
 }catch(error){if(valid)throw error;notify(appErrorMessage(error));}
 finally{if(pendingKernelCancel===cancel)pendingKernelCancel=null;faceMirrorBusy=false;faceMirrorJoinButton.disabled=false;faceMirrorButton.disabled=false;faceMirrorButton.textContent='この面でミラー';}
};
faceMirrorButton.onclick=()=>{
 if(faceMirrorBusy||faceMirrorButton.hidden||!selectedFace?.bodyId)return;
 selectionPicker?.close({force:true});
 solidActions.openFaceMirror({
  preview(gap){
   faceMirrorEditing=true;
   if(gap==null)clearFaceMirrorPreview();else showFaceMirrorPreview(gap);
  },
  fit(){
   const mesh=meshes.get(faceMirrorPreviewFace?.bodyId),copy=solidMirrorPreview.group;
   if(!mesh||!copy)return;
   const box=new THREE.Box3().setFromObject(mesh).expandByObject(copy);
   // Centre the pair in the visible workspace, leaving the menu where the user placed it.
   const view=host.getBoundingClientRect(),menu=measurementPanel.getBoundingClientRect();
   const nav=measurementNavigation?.getBoundingClientRect(),snap=$('snap-controls').getBoundingClientRect();
   const ref=$('reference-plane-control')?.getBoundingClientRect();
   const top=snap.height?Math.max(0,snap.bottom-view.top):0;
   const bottom=Math.max(solidMenuDock.expandedBottom,nav?.height?view.bottom-nav.top:0);
   let left=0,right=0;
   if(measurementPanel.dataset.panelPosition!=='manual'){
    if(measurementPanel.dataset.solidDock==='right')right=menu.width+10;else left=menu.width+10;
   }else if(menu.right-view.left<view.right-menu.left)left=Math.max(0,menu.right-view.left);
   else right=Math.max(0,view.right-menu.left);
   if(ref?.width&&ref.left-view.left-left>view.width*.35)right=Math.max(right,view.right-ref.left);
   const width=Math.max(view.width*.3,view.width-left-right),height=Math.max(view.height*.5,view.height-top-bottom);
   const target=fitSelectionBox(camera,box,width,height);
   if(target){
    camera.zoom*=height/view.height;camera.updateProjectionMatrix();
    const shift=new THREE.Vector3(right-left,top-bottom,0).multiplyScalar(viewHeight()/(2*view.height)).applyQuaternion(camera.quaternion);
    camera.position.add(shift);target.add(shift);
    resetViewControls(target,controls.enabled);requestViewportRender();
   }
  },
  clear(){faceMirrorEditing=false;clearFaceMirrorPreview();requestViewportRender();},
  apply:(gap,valid)=>applyFaceMirror('コピー',gap,valid)
 });
};
const faceMirrorJoinButton=document.createElement('button');faceMirrorJoinButton.id='mirror-join-selected-face';faceMirrorJoinButton.type='button';faceMirrorJoinButton.hidden=true;faceMirrorJoinButton.textContent='ミラー＋結合';faceMirrorJoinButton.title='この面でミラーし、元とコピーが一体化できる場合は結合します';$('measurement').append(faceMirrorJoinButton);faceMirrorJoinButton.onclick=()=>applyFaceMirror('ミラー＋結合');
for(const button of [faceMirrorButton,faceMirrorJoinButton]){button.addEventListener('pointerenter',previewFaceMirror);button.addEventListener('focus',previewFaceMirror);for(const event of ['pointerleave','blur'])button.addEventListener(event,()=>{if(!faceMirrorBusy&&!faceMirrorEditing)clearFaceMirrorPreview();});}

const faceContactButton=document.createElement('button');faceContactButton.id='move-contact-selected-face';faceContactButton.type='button';faceContactButton.hidden=true;faceContactButton.textContent='ぶつかるまで移動';$('measurement').append(faceContactButton);
let faceContactBusy=false,faceContactCache=null;
function selectedFaceContact(){
 const face=selectedFace,mesh=face?.bodyId&&meshes.get(face.bodyId);if(!mesh?.visible)return null;
 const groupIds=assemblyTargets(features,[face.bodyId],new Set(meshes.keys())),group=new Set(groupIds),members=groupIds.map(id=>meshes.get(id)),targets=[...meshes.values()].filter(m=>!group.has(m.userData.bodyId)&&m.visible),normal=basisFor(face).n.toArray();
 if(!targets.length)return null;
 const key=JSON.stringify([normal,...[...members,...targets].map(m=>{m.updateMatrixWorld(true);return [m.uuid,m.geometry.uuid,m.geometry.attributes.position.version,m.geometry.index?.version,...m.matrixWorld.elements];})]);
 if(faceContactCache?.face===face&&faceContactCache.key===key)return faceContactCache.hit;
 const moving=new THREE.Group();for(const member of members){member.updateWorldMatrix(true,false);const clone=new THREE.Mesh(member.geometry,member.material);clone.matrixAutoUpdate=false;clone.matrix.copy(member.matrixWorld);moving.add(clone);}const hit=faceMoveContact(moving,targets,normal);if(hit)hit.groupTargets=groupIds;faceContactCache={face,key,hit};return hit;
}
function updateFaceContact(){
 const available=stage==='model'&&!sketch&&!pendingExtrude&&!extrusionBusy&&!moveTool?.active&&!document.querySelector('dialog[open]')&&!faceMirrorBusy&&!oppositePlaneBusy&&selectedFaces.length<=1&&selectedFace?.bodyId;
 let hit=null;if(available&&!faceContactBusy)try{hit=selectedFaceContact();}catch{faceContactCache=null;}
 faceContactButton.hidden=!faceContactBusy&&!hit;faceContactButton.disabled=faceContactBusy;
 if(hit){faceContactButton.title=bodyDisplayName(hit.mesh.userData.bodyId)+'まで '+fmt(hit.distance)+' mm 移動します。ボディ全体を移動し、結合はしません';faceContactButton.dataset.contact=JSON.stringify({target:hit.mesh.userData.bodyId,distance:hit.distance,translation:hit.translation});}else delete faceContactButton.dataset.contact;
}
faceContactButton.onclick=async()=>{
 updateFaceContact();if(faceContactBusy||faceContactButton.hidden||pendingKernelCancel)return;
 const face=selectedFace,original=features,revision=toolCancelRevision;let cancel=null;
 try{
  const hit=selectedFaceContact();if(!hit)return;
  const [x,y,z]=hit.translation,spec={type:'move',id:crypto.randomUUID(),target:face.bodyId,targets:hit.groupTargets,x,y,z,rotation:[0,0,0],faceContactMove:true,contactTarget:hit.mesh.userData.bodyId,contactMove:{normal:basisFor(face).n.toArray(),start:[0,0,0],obstacles:[...meshes.values()].filter(m=>m.visible&&!hit.groupTargets.includes(m.userData.bodyId)).map(m=>m.userData.bodyId)}};
  clearFaceMirrorPreview();closeSolidFaceMenu();faceContactBusy=true;faceContactButton.disabled=true;faceContactButton.textContent='接触位置へ移動しています…';cancel=()=>kernelClient.reset();pendingKernelCancel=cancel;
  const result=await kernelClient.run(original,spec);
  if(features!==original||toolCancelRevision!==revision||selectedFace!==face||stage!=='model')throw Error('操作が変更されました。移動する面を選び直してください');
  if(result.analysis?.contactMove){Object.assign(spec,result.analysis.contactMove.transform);spec.contactTarget=result.analysis.contactMove.target;delete spec.contactMove;}
  setProject([...original,{kind:'cadop',id:spec.id,name:'選択面の方向にぶつかるまで移動',spec,...result}]);clearFaceSelection();selected=null;chosenRegion=null;stage='model';syncFields();$('measurement').hidden=true;notify('選択したボディを '+bodyDisplayName(spec.contactTarget)+' に接触する位置まで移動しました。戻すで取り消せます');
 }catch(error){notify(appErrorMessage(error));}
 finally{if(pendingKernelCancel===cancel)pendingKernelCancel=null;faceContactBusy=false;faceContactCache=null;faceContactButton.disabled=false;faceContactButton.textContent='ぶつかるまで移動';}
};

const oppositePlaneButton=document.createElement('button');oppositePlaneButton.id='opposite-face-ground';oppositePlaneButton.type='button';oppositePlaneButton.hidden=true;oppositePlaneButton.textContent='反対面をXYに接地';oppositePlaneButton.title='選択した平面の反対側をXY平面（Z=0）に合わせます。ソリッド全体を回転・移動します。';$('measurement').append(oppositePlaneButton);
oppositePlaneButton.onclick=groundOppositeFace;
const groupOppositePlaneButton=document.createElement('button');groupOppositePlaneButton.id='enclosure-pair-ground';groupOppositePlaneButton.type='button';groupOppositePlaneButton.hidden=true;groupOppositePlaneButton.textContent='本体と蓋をまとめて接地';groupOppositePlaneButton.title='選択面の反対側を下に向け、本体と蓋を同じ回転・移動で配置します。全体が床に食い込まない高さに合わせます';groupOppositePlaneButton.onclick=()=>groundOppositeFace({withHinge:true});$('measurement').append(groupOppositePlaneButton);
enclosureHingeView=createEnclosureHingeView({scene,host,anchor:$('export-enclosure'),read:()=>({features,meshes,busy:!!moveTool?.active||!!document.querySelector('dialog[open]')})});
function selectedEnclosurePair(){return enclosureHingePairs(features,new Set(meshes.keys())).filter(pair=>pair.targets.includes(selectedFace?.bodyId)).at(-1);}
function updateEnclosureTools(){groupOppositePlaneButton.hidden=oppositePlaneButton.hidden||!selectedEnclosurePair();}
function addEnclosureGroundMenu(menu){if(!selectedEnclosurePair())return;const button=document.createElement('button');button.type='button';button.id='context-enclosure-pair-ground';button.setAttribute('role','menuitem');button.textContent=groupOppositePlaneButton.textContent;button.title=groupOppositePlaneButton.title;button.onclick=()=>groundOppositeFace({withHinge:true});menu.prepend(button);}

async function groundOppositeFace({withHinge=false,useSelected=false}={}){
 closeSolidFaceMenu();if(oppositePlaneBusy)return;const face=selectedFace,mesh=face?.bodyId&&meshes.get(face.bodyId);if(!mesh){notify('ソリッドの平面を1つ選択してください');return;}
 const original=features,geometries=[];try{
  const pair=withHinge&&selectedEnclosurePair();if(withHinge&&!pair)throw Error('同じ囲みBOXの本体と蓋を確認できません');
  const targets=withHinge?assemblyTargets(original,pair.targets,new Set(meshes.keys())):[face.bodyId];
  for(const id of targets){const member=meshes.get(id);member.updateMatrixWorld(true);geometries.push(member.geometry.clone().applyMatrix4(member.matrixWorld));}
  const selectedGeometry=geometries[targets.indexOf(face.bodyId)];
  const placement=useSelected?printBedPlacement(selectedGeometry,face):oppositeFacePlacement(selectedGeometry,face);
  if(!placement)throw Error('この面を下にすると別の部分がプレートに埋まります。外側の平面を選んでください。');
  const grounded=withHinge?enclosureGroupGrounding(placement,geometries):placement,{oppositeArea,selectedNormal,...transform}=grounded;
  const spec={type:'move',id:crypto.randomUUID(),target:face.bodyId,...(withHinge?{targets,enclosurePairGround:pair.id}:{}),...transform,...(!useSelected?{oppositeFaceGround:true}:{}),groundPlane:'XY',selectedNormal};
  oppositePlaneBusy=true;oppositePlaneButton.disabled=groupOppositePlaneButton.disabled=true;pendingKernelCancel=()=>kernelClient.reset();const result=await kernelClient.run(original,spec);if(features!==original)throw Error('モデルが変更されました。平面を選び直してください');pendingKernelCancel=null;
  setProject([...original,{kind:'cadop',id:spec.id,name:useSelected?'選択面を印刷底面に':withHinge?'本体と蓋をまとめて接地':'反対面をXYに接地',spec,...result}]);clearFaceSelection();clearEdgeSelection();selectedFace=null;selectedSurface=null;chosenRegion=null;selected=null;stage='model';syncFields();$('measurement').hidden=true;
  if(!useSelected)fit();
  notify(useSelected?'選んだ面を下向きにし、Z = 0 mm に接地しました。':withHinge?'本体と蓋の位置関係を保って全体を接地しました。元に戻すで取消できます':'反対側の面をXY平面（Z=0）に合わせました。戻すで元の位置に戻せます');
 }catch(error){notify(appErrorMessage(error));}finally{geometries.forEach(g=>g.dispose());pendingKernelCancel=null;oppositePlaneBusy=false;oppositePlaneButton.disabled=groupOppositePlaneButton.disabled=false;}
}

async function deleteBodies(ids){
 const spec={type:'deleteBodies',targets:[...ids]},original=features;
 try{
  const result=await kernelClient.run(original,spec);
  if(features!==original)return;
  setProject([...original,{kind:'cadop',id:crypto.randomUUID(),name:'ボディを削除',spec,...result}]);
  syncFields();notify('選択したボディを削除しました。戻すで復元できます');
 }catch(err){notify(appErrorMessage(err));}
}
window.addEventListener('keydown',e=>{if(e.key!=='Delete'||e.repeat||!selectedBodies.size||sketch||document.querySelector('dialog[open]')||e.target.closest('input,textarea,select'))return;e.preventDefault();e.stopImmediatePropagation();deleteBodies(selectedBodies);});
function clearFaceSelection(){for(const f of selectedFaces)f.geometry.dispose();selectedFaces=[];host.dataset.selectedFaceCount='0';for(const child of [...regionGroup.children])if(child.userData.multiFace)disposeObject(child);}
async function chooseFace(hit,add=false,canChoose=()=>true){if(bodySelectionLocked(hit.object.userData.bodyId))return false;
 const original=hit.object,revision=features;await original.userData.drawingCoordinatesReady;if(features!==revision||meshes.get(original.userData.bodyId)!==original||!canChoose())return false;
 edgeSelectionMode=false;
 if(pendingExtrude){clearFaceSelection();chooseSingleFace(hit);return;}
 const previous=add?[...selectedFaces]:[];if(!add)clearFaceSelection();
 selectingFaces=true;try{chooseSingleFace(hit);}finally{selectingFaces=false;}
 const g=hit.object.geometry,group=cadFaceGroup(g,hit.faceIndex);
 const highlight=regionGroup.children.find(c=>c.isMesh&&!c.userData.planeId);
 if(!highlight&&!group)return;
 const geometry=group?cadFaceGeometry(g,group):highlight.geometry.clone(),bounds=new THREE.Box3().setFromBufferAttribute(geometry.attributes.position);
 const key=group?cadFaceKey(hit.object.userData.bodyId,group):hit.object.userData.bodyId+':'+JSON.stringify([bounds.min.toArray(),bounds.max.toArray()].flat().map(n=>Math.round(n*1e4)));
 const found=previous.findIndex(f=>f.key===key);
 if(found>=0){previous[found].geometry.dispose();previous.splice(found,1);geometry.dispose();}
 else previous.push({key,bodyId:hit.object.userData.bodyId,point:hit.point.toArray(),normal:hit.face.normal.toArray(),geometry,paintSeed:hit.faceIndex,paintParts:group?.parts??(group?[group]:null),cadSelections:cadFaceSelections(g,group),plane:selectedFace,surface:{...selectedSurface}});
 selectedFaces=previous;selectedSurface=previous.at(-1)?.surface||null;selectedFace=previous.length===1?selectionFacePlane(previous[0]):null;chosenRegion=selectedFace;
 for(const child of [...regionGroup.children])if(!child.userData.planeId)disposeObject(child);
 for(const f of selectedFaces){const mesh=new THREE.Mesh(f.geometry.clone(),new THREE.MeshBasicMaterial({color:0x3868ad,opacity:1,transparent:false,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));mesh.userData.multiFace=true;mesh.userData.displayBodyId=f.bodyId;mesh.renderOrder=5;regionGroup.add(mesh);}
 host.dataset.selectedFaceCount=String(selectedFaces.length);
 if(selectedFaces.length!==1){selectedFace=null;chosenRegion=null;$('measurement-title').textContent=selectedFaces.length+' 面を選択';$('measurement-length').textContent='複数平面をまとめて押し出し／プレス・プル';}
 else if(add&&selectedFace?.outer)showPlanarFaceMeasurement(selectedFace);
 $('measurement-angle').textContent='Ctrl＋クリックで追加・解除 / 押し出し（E）・プレス／プル';
 if(!selectedFaces.length){selectedSurface=null;$('measurement').hidden=true;}
}

function selectionFacePlane(entry){
 // Resolve curved-face measurements only when one selected face remains.
 if(entry.surfaceSeed){const {geometry,index,bodyId}=entry.surfaceSeed;const curved=cylindricalSelection(features,bodyId,geometry,index,new THREE.Vector3(...entry.point));if(curved){Object.assign(entry.surface,{radius:curved.radius,internal:curved.internal});curved.geometry.dispose();}delete entry.surfaceSeed;}
 if(!entry.plane&&entry.planeSeed){const {geometry,index,bodyId}=entry.planeSeed;if(!cadFaceGroup(geometry,index)?.cylinder)try{const face=planarFace(geometry,index);entry.plane={...face,bodyId,cadFace:{bodyId,point:entry.point,normal:face.frame.n}};}catch{}}
 return entry.plane||null;
}
function chooseFaceRange(hits,add){hits=hits.filter(hit=>!bodySelectionLocked(hit.object.userData.bodyId));
 if(hits.length===1&&!add)return chooseFace(hits[0]);
 const previous=add?[...selectedFaces]:[],keys=new Set(previous.map(f=>f.key));
 selectingFaces=true;try{clearEdgeSelection();}finally{selectingFaces=false;}
 if(!add)clearFaceSelection();
 for(const hit of hits){
  const g=hit.object.geometry,bodyId=hit.object.userData.bodyId,group=cadFaceGroup(g,hit.faceIndex);let geometry,key,plane=null,surface={bodyId,point:hit.point.toArray()};
  if(group){key=cadFaceKey(bodyId,group);if(keys.has(key))continue;geometry=cadFaceGeometry(g,group);}
  else{
   const curved=cylindricalSelection(features,bodyId,g,hit.faceIndex,hit.point);
   if(curved){geometry=curved.geometry;surface.radius=curved.radius;surface.internal=curved.internal;}
   else{try{plane={...planarFace(g,hit.faceIndex),bodyId};geometry=regionFaceGeometry(plane);}catch{continue;}}
   const box=new THREE.Box3().setFromBufferAttribute(geometry.attributes.position);key=bodyId+':'+JSON.stringify([box.min.toArray(),box.max.toArray()].flat().map(n=>Math.round(n*1e4)));if(keys.has(key)){geometry.dispose();continue;}
  }
  keys.add(key);previous.push({key,bodyId,point:hit.point.toArray(),normal:hit.face.normal.toArray(),geometry,paintSeed:hit.faceIndex,paintParts:group?.parts??(group?[group]:null),cadSelections:cadFaceSelections(g,group),plane,surface,...(group&&!group.cylinder&&g.userData.planarFaces?.includes(group.faceId)?{planeSeed:{geometry:g,index:hit.faceIndex,bodyId}}:group?{surfaceSeed:{geometry:g,index:hit.faceIndex,bodyId}}:{})});
 }
 selectedFaces=previous;selectedSurface=previous.at(-1)?.surface||null;selectedFace=previous.length===1?selectionFacePlane(previous[0]):null;selectedBody=previous.at(-1)?.bodyId||null;chosenRegion=selectedFace;fragmentSelection=null;selected=null;pendingExtrude=false;stage='model';dropPreview();syncFields();
 for(const child of [...regionGroup.children])if(!child.userData.planeId)disposeObject(child);
 for(const f of selectedFaces){const highlight=new THREE.Mesh(f.geometry.clone(),new THREE.MeshBasicMaterial({color:0x3868ad,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));highlight.userData.multiFace=true;highlight.userData.displayBodyId=f.bodyId;highlight.renderOrder=5;regionGroup.add(highlight);}
 host.dataset.selectedFaceCount=String(previous.length);$('measurement').hidden=!previous.length;$('measurement-title').textContent=previous.length+' 面を選択';$('measurement-length').textContent='複数平面をまとめて押し出し／プレス・プル';$('measurement-angle').textContent='Ctrl＋クリックで追加・解除 / 押し出し（E）・プレス／プル';
 if(selectedFace?.outer)showPlanarFaceMeasurement(selectedFace);
}
let openingHighlight=null;
let openingSketchSelection=null;
function canUseFaceOpening(face){
 return !!face&&stage==='model'&&!sketch&&!measurementPanel.hidden&&selectedFace===face&&
  selectedFaces.length<=1&&meshes.get(face.bodyId)?.visible===true&&
  !bodyDisplay?.exploded&&!dimensionMeasure?.active&&canSwitchSketchNumber();
}
function clearOpeningHighlight(row){
 if(!openingHighlight||(row&&openingHighlight.row!==row))return;
 openingHighlight.row.classList.remove('opening-highlighted');
 disposeObject(openingHighlight.line);
 openingHighlight=null;
}
function highlightFaceOpening(face,index,row){
 if(openingHighlight?.row===row||!canUseFaceOpening(face))return;
 clearOpeningHighlight();
 const line=drawOpeningOutline(openingSketchSelection.rows[index].points,0xf29b14,25);
 openingHighlight={face,row,line};
 row.classList.add('opening-highlighted');
}
function drawOpeningOutline(points,color,order){
 const line=sketchLine(new THREE.BufferGeometry().setFromPoints(points),{color,depthTest:false,order});
 scene.add(line);
 return line;
}
function clearOpeningSketchPreview(state){
 for(const line of state.lines)disposeObject(line);
 state.lines=[];
}
function updateOpeningHighlight(){
 const state=openingSketchSelection;
 const available=state&&canUseFaceOpening(state.face)&&state.controls.isConnected;
 const expanded=!measurementPanel.hasAttribute('data-collapsed');
 if(openingHighlight&&(!available||!expanded||!openingHighlight.row.matches(':hover,:focus-within')))clearOpeningHighlight();
 if(!state)return;
 if(!available||!expanded)clearOpeningSketchPreview(state);
 else if(state.views?.length&&!state.lines.length)renderOpeningSketchPreview(state);
 if(selectedFace!==state.face||!state.controls.isConnected)openingSketchSelection=null;
}
function pickMeasuredFaceOpening(x,y){
 const state=openingSketchSelection;
 if(!state||!canUseFaceOpening(state.face)||!['auto','face'].includes(selectionMode)||edgeSelectionMode||pointDistance.active)return false;
 if(raycaster.ray.direction.dot(basisFor(state.face).n)>=-1e-4)return false;
 let closest=null,limit=7;
 const cursor=new THREE.Vector3(x,y,0),segment=new THREE.Line3(),point=new THREE.Vector3();
 for(const entry of state.rows){
  let previous;
  for(const [i,world] of entry.points.entries()){
   const screen=screenPoint(world);
   if(previous&&Math.abs(previous.z)<=1&&Math.abs(screen.z)<=1){
    segment.start.set(previous.x,previous.y,0);
    segment.end.set(screen.x,screen.y,0);
    if(segment.distanceSq()>1e-8){
     const t=segment.closestPointToPointParameter(cursor,true);
     const distance=segment.at(t,point).distanceTo(cursor);
     if(distance<limit){limit=distance;closest={entry,world:entry.points[i-1].clone().lerp(world,t)};}
    }
   }
   previous=screen;
  }
 }
 if(!closest)return false;
 const ray=visibilityRay(closest.world);
 ray.far=ray.ray.origin.distanceTo(closest.world)-.001;
 if(pickBodies(ray,meshes).length)return false;
 selectionPicker?.close();
 if(measurementPanel.hasAttribute('data-collapsed'))measurementToggle.click();
 closest.entry.copy.focus({preventScroll:true});
 const row=closest.entry.row.getBoundingClientRect(),panel=measurementPanel.getBoundingClientRect();
 const top=measurementHeader.getBoundingClientRect().bottom+4;
 if(row.top<top)measurementPanel.scrollTop+=row.top-top;
 else if(row.bottom>panel.bottom-4)measurementPanel.scrollTop+=row.bottom-panel.bottom+4;
 solidActions.aimRim(closest.world.toArray());
 return true;
}
function commitFaceOpeningSketches(face,sketches){
 if(!canUseFaceOpening(face))return;
 try{
  setProject([...features,...sketches]);
  selectionPicker?.close();
  syncFields();
  notify(sketches.length+'箇所の開口をスケッチ'+sketches[0].groupNumber+'に作成しました');
 }catch(error){notify(appErrorMessage(error));}
}
function nextOpeningSketchNumber(){return Math.max(0,...features.map(feature=>feature.groupNumber||0))+1;}
function renderOpeningSketchPreview(state){
 for(const {face,original,plan,error} of state.views){
  const draw=(points,color,order)=>state.lines.push(drawOpeningOutline(points.map(p=>worldPoint(face,p)),color,order));
  const closed=points=>[...points,points[0]];
  draw(closed(original),0xf29b14,24);
  if(plan?.sketch.openingSketch.clearance>0)draw(sketchPoints(plan.sketch),0x00b58f,26);
  const issues=error?(error.openingContours||[original]):plan.lost;
  for(const ring of issues)draw(closed(ring),0xe53948,27);
 }
}
function openingClearance(input){
 if(input.value===''||!input.validity.valid)throw Error('すき間を0 mm以上で入力してください');
 return input.valueAsNumber;
}
function updateOpeningPreviewRow(row,plan,error){
 row.result.textContent=error?error.message:plan
  ?openingDimensionLabel(plan.original)+' → '+openingDimensionLabel(plan.result)+(plan.lost.length?' ／ 細い部分が消えます':'')
  :'';
 row.result.toggleAttribute('data-issue',!!error||!!plan?.lost.length);
}
function refreshOpeningSketchPreview(state){
 clearOpeningSketchPreview(state);
 state.plan=null;
 state.views=[];
 state.apply.disabled=true;
 state.status.textContent='';
 const groupNumber=nextOpeningSketchNumber(),groupId=crypto.randomUUID(),sketches=[],problems=[];
 for(const [index,row] of state.rows.entries()){
  row.overrideLabel.hidden=!row.check.checked;
  let plan,error;
  if(row.check.checked){
   try{
    const clearance=openingClearance(row.override.value===''&&!row.override.validity.badInput?state.distance:row.override);
    plan=planFaceOpeningSketch(state.face,index,groupNumber,{groupId,clearance});
    sketches.push(plan.sketch);
   }catch(e){error=e;problems.push('開口 '+(index+1));}
   state.views.push({face:state.face,original:state.face.holes[index],plan,error});
  }
  updateOpeningPreviewRow(row,plan,error);
 }
 if(!state.views.length)return;
 renderOpeningSketchPreview(state);
 if(problems.length){state.status.textContent=problems.join('・')+' の設定を確認してください（赤）';return;}
 if(features.length+sketches.length>150){state.status.textContent='工程数は150までです。選ぶ開口を減らしてください';return;}
 state.plan=sketches;
 state.apply.disabled=false;
 state.status.textContent=sketches.length+'箇所 ／ 橙は元の輪郭'+(sketches.some(f=>f.openingSketch.clearance>0)?'・緑は作成する輪郭':'')+
  (state.views.some(({plan})=>plan.lost.length)?'・赤は消える部分':'');
}
function openingSketchEditButton(groupId){
 const button=document.createElement('button');
 button.type='button';
 button.className='opening-sketch-reedit';
 button.textContent='すき間を再編集';
 button.onclick=()=>openOpeningSketchEdit(groupId);
 return button;
}
function openOpeningSketchEdit(groupId){
 if(stage!=='model'||!canSwitchSketchNumber()){notify('操作を終了してから開口のすき間を変更してください');return;}
 const before=features,members=before.filter(f=>f.groupId===groupId&&hasOpeningSketchSource(f));
 if(!members.length)return;
 const dialog=document.createElement('dialog');
 dialog.id='opening-sketch-edit';
 dialog.setAttribute('aria-labelledby','opening-sketch-edit-title');
 dialog.innerHTML='<form><div class="dialog-heading"><h2 id="opening-sketch-edit-title"></h2></div><div class="opening-sketch-edit-rows"></div><small>橙は元の開口・緑は作成する輪郭・赤は消える部分</small><div class="opening-sketch-edit-status" role="status"></div><div class="editor-actions"><button type="button" data-cancel>キャンセル</button><button type="submit" class="accent">変更を確定</button></div></form>';
 dialog.querySelector('h2').textContent='スケッチ'+members[0].groupNumber+'の開口のすき間';
 const container=dialog.querySelector('.opening-sketch-edit-rows'),status=dialog.querySelector('[role=status]'),apply=dialog.querySelector('[type=submit]');
 const state={lines:[],views:[]};
 const rows=[];
 let busy=false,editPlan=null,cancel;
 for(const feature of members){
  const row=document.createElement('div'),result=document.createElement('span');
  row.className='opening-sketch-edit-row';
  result.className='opening-preview-result';
  try{
   const source=openingSketchSource(feature),label=document.createElement('label'),input=document.createElement('input');
   input.type='number';input.min='0';input.max='10000';input.step='any';input.value=source.clearance;
   input.oninput=refresh;
   label.append('開口 '+(source.index+1)+' のすき間 (mm)',input);
   row.append(label);
   rows.push({feature,source,input,result});
  }catch(error){updateOpeningPreviewRow({result},null,error);}
  row.append(result);
  container.append(row);
 }
 function refresh(){
  clearOpeningSketchPreview(state);
  state.views=[];
  const edits=[];
  for(const row of rows){
   const {feature,source,input}=row,{face,index,outline}=source;
   let plan,error;
   try{
    plan=planFaceOpeningSketch(face,index,feature.groupNumber,{groupId,clearance:openingClearance(input),contour:outline});
    edits.push({id:feature.id,plan});
   }catch(e){error=e;}
   updateOpeningPreviewRow(row,plan,error);
   state.views.push({face,original:outline,plan,error});
  }
  renderOpeningSketchPreview(state);
  editPlan=edits.length===rows.length?planOpeningSketchEdit(before,edits):null;
  apply.disabled=!editPlan||editPlan.start===before.length;
  status.textContent='';
 }
 function close(){
  cancel?.();
  clearOpeningSketchPreview(state);
  dialog.remove();
 }
 dialog.addEventListener('close',close,{once:true});
 dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();
 dialog.querySelector('form').onsubmit=async event=>{
  event.preventDefault();
  if(busy||!editPlan||apply.disabled)return;
  const {features:next,start}=editPlan;
  const activeCancel=()=>kernelClient.reset();
  busy=apply.disabled=true;
  rows.forEach(({input})=>input.disabled=true);
  status.textContent='後続の工程を更新しています…';
  try{
   const native=next.slice(start+1).some(f=>f.kind==='cadop'&&f.spec||f.solidBoundaryLink?.enabled||
    f.kind==='extrusion'&&(f.cadResult||f.operation!=='new'||f.taperAngle||f.untilSolid||f.overlapOnly||f.profileOffset||f.thinFloor||f.capHoles||f.holesOnly||f.barrier));
   cancel=activeCancel;
   pendingKernelCancel=cancel;
   const result=native?await kernelClient.run(next,{type:'replay',before,start},{onProgress:info=>status.textContent=info.stage}):{features:replayHistory(before,next,start)};
   if(!dialog.open)return;
   if(features!==before)throw Error('モデルが変わりました。履歴を開き直してください');
   await checkDesignChange(result.features,namedDimensions,()=>dialog.open);setProject(result.features);
   selected=null;chosenRegion=null;dropPreview();syncFields();
   cancel=null;
   dialog.close();
   notify('開口スケッチのすき間を更新しました');
  }catch(error){if(dialog.open)status.textContent=appErrorMessage(error);}
  finally{
   if(pendingKernelCancel===activeCancel)pendingKernelCancel=null;
   cancel=null;
   busy=false;
   rows.forEach(({input})=>input.disabled=false);
   apply.disabled=false;
  }
 };
 document.body.append(dialog);
 clearOpeningHighlight();
 if(openingSketchSelection)clearOpeningSketchPreview(openingSketchSelection);
 dialog.showModal();
 refresh();
}
function showPlanarFaceMeasurement(face){
 clearOpeningHighlight();
 if(openingSketchSelection)clearOpeningSketchPreview(openingSketchSelection);
 openingSketchSelection=null;
 const {diameter,sides,outline,openings,rimThickness}=planarFaceMeasurement(face);
 const mm=value=>fmt(value)+' mm',pair=values=>values.map(mm).join(' × ');
 const length=$('measurement-length');
 $('measurement-title').textContent='選択したソリッドの平面';
 length.textContent=diameter
  ?(openings.length?'外径 ':'直径 ')+mm(diameter)
  :(outline?'外形 ':openings.length?'外寸 ':'')+pair(sides);
 const rows=[];
 function addDetail(text,index){
  const detail=document.createElement('small');
  detail.className='measurement-face-detail';
  if(index===undefined)detail.textContent=text;
  else{
   const value=document.createElement('span'),copy=document.createElement('button'),check=document.createElement('input'),label=document.createElement('label');
   const overrideLabel=document.createElement('label'),override=document.createElement('input'),result=document.createElement('span');
   check.type='checkbox';
   check.setAttribute('aria-label','開口 '+(index+1)+' をスケッチ化する対象に追加');
   check.onchange=override.oninput=()=>refreshOpeningSketchPreview(state);
   override.type='number';
   override.min='0';
   override.max='10000';
   override.step='any';
   override.placeholder='共通';
   override.setAttribute('aria-label','開口 '+(index+1)+' の個別すき間 (mm)');
   overrideLabel.className='measurement-opening-override';
   overrideLabel.hidden=true;
   overrideLabel.append('個別のすき間 (mm)',override);
   result.className='opening-preview-result';
   result.setAttribute('aria-live','polite');
   label.className='measurement-opening-label';
   detail.classList.add('measurement-opening-row');
   value.className='measurement-opening-size';
   value.textContent=text;
   copy.type='button';
   copy.textContent='スケッチ化';
   copy.setAttribute('aria-label','開口 '+(index+1)+' の輪郭をスケッチ化');
   copy.title='この開口の輪郭を同じ平面にスケッチとして作成';
   copy.onclick=()=>{
    if(!canUseFaceOpening(face))return;
    try{commitFaceOpeningSketches(face,[createFaceOpeningSketch(face,index,nextOpeningSketchNumber())]);}
    catch(error){notify(appErrorMessage(error));}
   };
   for(const event of ['pointerenter','focusin'])detail.addEventListener(event,()=>highlightFaceOpening(face,index,detail));
   for(const event of ['pointerleave','focusout'])detail.addEventListener(event,()=>{
    if(!detail.matches(event==='pointerleave'?':focus-within':':hover'))clearOpeningHighlight(detail);
   });
   const ring=face.holes[index],points=[...ring,ring[0]].map(p=>worldPoint(face,p));
   rows.push({row:detail,points,copy,check,override,overrideLabel,result});
   label.append(check,value);
   detail.append(label,copy,overrideLabel,result);
  }
  length.append(detail);
 }
 openings.forEach((opening,i)=>{
  const label=openings.length>1?'開口 '+(i+1):'開口';
  if(opening.diameter)addDetail((openings.length>1?label+' ':'')+'内径 '+mm(opening.diameter),i);
  else addDetail(label+(opening.outline?'の外形 ':' ')+pair(opening.sides),i);
 });
 if(rimThickness!==undefined)addDetail('縁の厚さ '+mm(rimThickness));
 if(!rows.length)return;
 const controls=document.createElement('span'),label=document.createElement('label'),distance=document.createElement('input'),apply=document.createElement('button'),status=document.createElement('small');
 controls.className='measurement-opening-controls';
 distance.type='number';
 distance.min='0';
 distance.max='10000';
 distance.step='any';
 distance.value='0';
 label.append('共通のすき間 (mm)',distance);
 apply.type='button';
 apply.textContent='選んだ開口をスケッチ化';
 apply.disabled=true;
 status.setAttribute('role','status');
 controls.append(label,apply,status);
 const state={face,rows,controls,distance,apply,status,lines:[],plan:null};
 openingSketchSelection=state;
 distance.oninput=()=>refreshOpeningSketchPreview(state);
 for(const input of [distance,...rows.map(row=>row.override)])input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();apply.click();}};
 apply.onclick=()=>{if(state.plan)commitFaceOpeningSketches(face,state.plan);};
 length.append(controls);
}
function chooseSingleFace(hit){if(bodySelectionLocked(hit.object.userData.bodyId))return;patternCenter=null;fragmentSelection={bodyId:hit.object.userData.bodyId,point:hit.point.toArray()};$('center-pattern').hidden=true;clearEdgeSelection();selectedSurface={bodyId:hit.object.userData.bodyId,point:hit.point.toArray()};const curved=cylindricalSelection(features,hit.object.userData.bodyId,hit.object.geometry,hit.faceIndex,hit.point);if(curved){selectedSurface.radius=curved.radius;selectedSurface.internal=curved.internal;finishSketch(false);selectedFace=null;selectedBody=hit.object.userData.bodyId;selected=null;chosenRegion=null;pendingExtrude=false;stage='model';dropPreview();syncFields();for(const c of [...regionGroup.children])disposeObject(c);const m=new THREE.Mesh(curved.geometry,new THREE.MeshBasicMaterial({color:0x3868ad,transparent:false,opacity:1,side:THREE.DoubleSide,depthTest:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.renderOrder=5;regionGroup.add(m);$('measurement').hidden=false;$('wrap-selected-cylinder').hidden=curved.internal===true;$('pattern-selected-cylinder').hidden=curved.internal===true;if($('image-relief-selected-cylinder'))$('image-relief-selected-cylinder').hidden=curved.internal===true;$('measurement-title').textContent=curved.internal===true?'選択した穴の内壁':curved.internal===false?'選択した円柱の側面':'選択した曲面';$('measurement-length').textContent=curved.radius?'直径 '+fmt(curved.radius*2)+' mm':'ボディの面';$('measurement-angle').textContent=curved.internal?'この内壁をねじ化 / プレス・プル':'この側面をねじ化 / 側面の模様を作成';notify('曲面を選択しました。全コマンドからプレス／プルやねじを実行できます');return;}try{const groups=hit.object.geometry.userData.faceGroups,planar=hit.object.geometry.userData.planarFaces;if(groups&&planar){const group=groups.find(g=>hit.faceIndex*3>=g.start&&hit.faceIndex*3<g.start+g.count);if(group&&!planar.includes(group.faceId))throw Error('曲面には直接作図できません。平面を選択してください');}selectedBody=hit.object.userData.bodyId;const face=planarFace(hit.object.geometry,hit.faceIndex);const bounds=new THREE.Box3().setFromBufferAttribute(hit.object.geometry.attributes.position);if(face.area<bounds.getSize(new THREE.Vector3()).lengthSq()*.00001)throw Error('曲面上には直接スケッチできません。平面を選んでください');const pending=pendingExtrude,desired=mode;finishSketch(false);selectedFace={...face,bodyId:hit.object.userData.bodyId,cadFace:hit.object.geometry.userData.faceGroups?{bodyId:hit.object.userData.bodyId,point:hit.point.toArray(),normal:face.frame.n}:undefined};chosenRegion=selectedFace;selected=null;stage='model';activeFrame=face.frame;dropPreview();syncFields();for(const c of [...regionGroup.children])disposeObject(c);const m=new THREE.Mesh(regionFaceGeometry(face),new THREE.MeshBasicMaterial({color:0x3868ad,transparent:false,opacity:1,side:THREE.DoubleSide,depthTest:false}));regionGroup.add(m);$('measurement').hidden=false;showPlanarFaceMeasurement(selectedFace);$('measurement-angle').textContent='スケッチを作成 / 押し出し（E）';$('status').textContent='面を選択しました。スケッチを作成、または押し出し（E）';if(pending)beginExtrusion(desired);}catch(e){selectedFace=null;selectedBody=hit.object.userData.bodyId;selected=null;chosenRegion=null;stage='model';dropPreview();syncFields();$('measurement').hidden=false;$('measurement-title').textContent='選択した曲面';$('measurement-length').textContent='ボディの面';$('measurement-angle').textContent='円柱側面なら「ねじ」を実行できます';notify('面を選択しました。円柱の側面には「ねじ」を使用できます');}}
window.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.closest('#sketch-banner button'))return;
 if(e.key==='Enter'&&sketch&&firstPoint&&lastDrawPoint&&$('profile').value==='rect'&&!e.defaultPrevented&&!e.isComposing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!document.querySelector('dialog[open]')&&!e.target.closest('input,textarea,select,[contenteditable]')){e.preventDefault();placeEndpoint(lastDrawPoint);return;}
 if(e.key==='Enter'&&sketch&&$('profile').value==='line'&&!e.defaultPrevented&&!e.isComposing&&e.keyCode!==229&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!document.querySelector('dialog[open]')&&!e.target.closest('input:not([type=checkbox]),textarea,select,[contenteditable],#line-dimensions button,#line-symmetry-controls button')){
  e.preventDefault();
  let placed=false;
  if(firstPoint&&chainCount===0&&lastDrawPoint){const count=features.length;placeEndpoint(lastDrawPoint);placed=features.length>count;if(!placed)return;}
  finishSketch(false);draftTouched=false;dropPreview();
  $('status').textContent=placed?'線分を確定しました。スケッチを終了するか別のツールを選択':'線分コマンドを終了しました。スケッチを終了するか別のツールを選択';
  return;
 }
 if(e.key==='Enter'&&sketch&&firstPoint&&lastDrawPoint&&$('profile').value==='circle'&&!['INPUT','SELECT','BUTTON'].includes(document.activeElement.tagName)){e.preventDefault();placeEndpoint(lastDrawPoint);return;}
 if(e.key==='Enter'&&sketch&&$('profile').value==='spline'&&!e.defaultPrevented&&!e.isComposing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!document.querySelector('dialog[open]')&&!e.target.closest('input,textarea,select,button:not(.spline-fit-point):not(.spline-tangent-handle),[contenteditable]')){e.preventDefault();if(splinePoints.length<2){notify('点を2つ以上指定してください');return;}try{applyFeature();}catch(e){notify(appErrorMessage(e));}}
});
window.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.defaultPrevented&&!e.isComposing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,button,[contenteditable]')&&confirmVisibleForm())e.preventDefault();});
const commandHelp={chamfer:'辺をクリックして選択し、面取り幅 C を指定します。Ctrl＋クリックで複数の辺を追加できます。面を選択するとその面の外周、未選択なら対象ボディの全ての角が対象です。隣り合う2面から同じ幅だけ削ります（直角の角では45°）。',imageRelief:'PNG・JPEG画像の明暗を円柱側面の凹凸に変換します。',surfacePattern:'円柱の側面に10種類の凹凸模様を自動生成します。',svgWrap:'円柱の側面にSVGの凹凸模様を1周巻き付けます。',coilJoint:'円柱・角柱を、コイルで開閉する本体と蓋に変換します。',enclose:'対象を囲む殻を作ります。BOXは開口面を選ばなければ閉じた直方体です。面を選ぶと同じ向きのBOX面を開けます。ヒンジは「BOXを作る」→「ヒンジを付ける」で追加できます。対象ボディのすぐ下で分割平面と位置を先に指定できます。ヒンジを付けるとき、分割平面が未設定ならXY中央に設定します。BOXを外した場合はモデルの面をクリックして開口を選べます。BOXを作る場合は宝箱風の丸屋根と帯飾りも選べます。',trimSurface:'基準面をクリックし、切り取るボディを指定してください。矢印の方向を削ります。「削る側」で反転できます。平面は延長した面全体、円筒・円錐は選択面の高さの範囲で切り取ります。加工後のプレビューを確認して実行してください。',pipe:'スケッチの線・円弧・円・スプラインを経路にしてパイプを作成します。同じスケッチ内で端点がつながる直線・曲線は1本の経路として扱います。画面の線をクリックするか一覧で選択し、外径と中実／中空を指定してください。',sphere:'半径と中心位置を指定して、新しい球体ボディを作成します。初期値ではXYグリッドに接する位置に作成します。',revolve:"閉じた領域と直線の軸を選んで立体を作ります。角度・方向・操作を変更するとプレビューが更新されます。",shell:'開口にする面を選択してから実行します。Shift＋クリックで複数面を選択できます。壁厚と内側／外側を指定して中空化します。',fillet:'辺をクリックしてから実行すると、その辺だけを丸めます。面を選択してから開くと、その面の外周の辺が対象です。未選択ならボディの全辺が対象です。',pull:'平面・曲面をクリックし、Shift＋クリックで複数選択できます。負の距離で選択面を引っ込め、正の距離で盛り上げます。例：-0.1 mmでねじ山のかみ合わせに余裕を作ります。',move:'ボディを原点を通る軸で回転し、XYZ方向に移動します。',join:'結合は一体化、切り取りは対象からツールが重なる部分を除去、交差は重なる部分だけを残します。赤色は切り取りで除去／交差で残す範囲です。対象ボディとツールボディを指定してください。ツールは保持することもできます。',split:'ソリッドの平面を先に選択するか、分割面の一覧から構築平面・基準平面を指定します。距離0でその面を使用します。面が対象ボディを横切る必要があります。',sketchOffset:'スケッチの線または閉じた領域を選び、片側または全周囲に等距離の輪郭を作ります。全周囲は線の両側と端を囲みます。元の線を残すか置き換えるかを選び、作成後に押し出しへ進めます。',offset:'紫の平面が作成位置です。「距離」の矢印で移動、「角度」のリングで傾きを調整します。角度は15°単位で吸着し、Shiftで微調整できます。数値入力も可能です。回転中心は表示した平面の中心です。',thread:'円柱の側面または穴の内壁を選択します。雄ねじは外周に溝を削り、雌ねじは穴の内側にねじ山を作ります。径・ピッチ・方向を合わせ、必要な余裕は自動プルで調整できます。規格公差には未対応です。',coil:'円形断面のらせんを作成します。軸はZ方向です。',loft:'異なる平面上の閉じた領域を2つ以上選択します。チェックした一覧の順番で接続します。',circular:'個数は原型を含みます。配置番号でオン・オフを切り替えられます。「切り取りのみ」は穴・くぼみ、「新規かつ切り取り」は実体の複製と穴あけを行います。',rectangular:'X・Yハンドルをドラッグして間隔を調整します。2点間モードは、中心をA・Bに置く従来方式と、ソリッド全体を内側に収めて両端の余白・ボディ間のすきまを均等にする方式を選べます。原型も移動します。',spline:'フィット点をクリックして曲線を描きます。右クリックで曲線・直線を切り替え、直前の終点から続けて描けます。Enterで確定、Escで中止。',mirror:'基準平面から指定距離の平面に対して、ボディを反転コピーします。'};
const fieldNames={planeAngleX:'基準平面のX軸回り (°)',planeAngleY:'基準平面のY軸回り (°)',planeAngleZ:'基準平面の法線回り (°)',chamferDistance:'面取り幅 C (mm)',mirrorMode:'操作',moveMode:'操作',offsetMode:'範囲',filletVerticalRadius:'縦角の希望半径 (mm)',filletCapRadius:'端面の希望半径 (mm)',jointAxis:'変換する軸（自動は押し出し方向）',closeAngle:'締め位置の角度補正 (°)',stopFaceSetback:'回転止め面の引き込み (mm)',latchStyle:'固定形状',latchGap:'固定部のすき間 (mm)',latchEngagement:'固定部の掛かり量 (mm)',jointGap:'かみ合わせのすき間・片側 (mm)',jointSeam:'合わせ目のすき間 (mm)',jointSplit:'分割位置・底から (mm、0は自動)',hand:'ねじの向き',jointPose:'表示・保存する姿勢',clearance:'対象とのすき間 (mm)',enclosureSplit:'２分割する平面',splitOffset:'分割平面の位置 (mm)',trimSide:'削る側',path:'経路のスケッチ',diameter:'外径 (mm)',wall:'肉厚 (mm)',bodyBoreWall:'本体内穴の壁厚 (mm、0は連動)',hollow:'断面',operation:'操作',combineMode:'操作',keepTools:'ツールボディ',cutClearance:'切り取りのすき間・片側 (mm)',thickness:'壁厚 (mm)',direction:'方向',center:'回転中心',target:'対象ボディ',other:'結合するボディ',radius:'半径 (mm)',wire:'断面の太さ (mm)',pitch:'ピッチ (mm)',turns:'巻き数',x:'X移動 / 位置 (mm)',y:'Y移動 / 位置 (mm)',z:'Z移動 / 位置 (mm)',angle:'角度 (°)',axis:'回転軸',plane:'基準平面',offset:'オフセット距離 (mm)',count:'個数 / X個数',count2:'Y個数',spacing:'X間隔 (mm)',spacing2:'Y間隔 (mm)',distance:'距離 (mm)'};
let trimWall=null,trimArrow=null;
function clearTrimArrow(){if(trimArrow){disposeObject(trimArrow);trimArrow=null;}delete host.dataset.trimDirection;}
function updateTrimArrow(){
 clearTrimArrow();if($('cad-command').value!=='trimSurface'||!trimWall?.normal)return;
 const n=new THREE.Vector3(...trimWall.normal).normalize();if($('cad-trimSide')?.value==='反転')n.negate();
 const mesh=meshes.get(trimWall.bodyId),size=mesh?new THREE.Box3().setFromObject(mesh).getSize(new THREE.Vector3()).length():40,length=Math.max(2,size*.16);
 trimArrow=new THREE.ArrowHelper(n,new THREE.Vector3(...trimWall.point),length,0xd45732,length*.25,length*.13);
 for(const part of [trimArrow.line,trimArrow.cone]){part.geometry=part.geometry.clone();part.material.depthTest=false;part.renderOrder=20;}
 scene.add(trimArrow);host.dataset.trimDirection=JSON.stringify(n.toArray());
}
$('tools-dialog').addEventListener('close',clearTrimArrow);
$('cad-command').addEventListener('change',updateTrimArrow);
$('cad-fields').addEventListener('input',updateTrimArrow);
function trimWallStatus(){const el=$('trim-wall-status');if(el)el.textContent=trimWall?'基準面：'+bodyDisplayName(trimWall.bodyId)+'（選択済み）':'基準面：画面の面をクリックしてください';}
const schemas={coilJoint:{target:'body',jointAxis:['自動','X','Y','Z'],closeAngle:0,stopFaceSetback:0,filletVerticalRadius:2,filletCapRadius:2,latchGap:.05,latchEngagement:1.6,latchStyle:['ridge','claw'],wire:2,pitch:4.1,turns:2,wall:4.2,bodyBoreWall:1.5,jointGap:.4,jointSeam:0,jointSplit:0,hand:['右ねじ','左ねじ'],jointPose:['分けて並べる','閉じた状態','1回転開く','開閉スライダー']},enclose:{target:'body',thickness:3,clearance:0,enclosureSplit:['分割しない','XY','XZ','YZ'],splitOffset:0},trimSurface:{target:'body',trimSide:['通常','反転']},pipe:{path:'sketch',diameter:5,hollow:['中実','中空'],wall:1,operation:['新規ボディ','結合','切り取り'],target:'body'},sphere:{radius:10,x:0,y:0,z:10},revolve:{},shell:{target:'body',thickness:2,direction:['内側','外側']},fillet:{target:'body',radius:2},chamfer:{target:'body',distance:1},pull:{distance:-.1},move:{target:'body',moveMode:['移動','複製して移動'],x:0,y:0,z:0,axis:['X','Y','Z'],angle:0},join:{target:'body',other:'body',combineMode:['結合','切り取り','交差'],keepTools:['削除','保持'],cutClearance:0},split:{target:'body',plane:['SELECTED','XY','XZ','YZ'],offset:0},offset:{plane:['SELECTED','XY','XZ','YZ'],offset:10,planeAngleX:0,planeAngleY:0,planeAngleZ:0},sketchOffset:{offsetMode:['片側','全周囲'],distance:2},thread:{},coil:{radius:15,pitch:8,turns:3,wire:3,x:0,y:0,z:0},loft:{},circular:{target:'body',center:['SELECTED','ORIGIN'],axis:['NORMAL','Z','X','Y'],count:4,angle:360,operation:['結合','新規ボディ','新規かつ切り取り','切り取りのみ']},rectangular:{target:'body',count:2,count2:2,spacing:80,spacing2:60,operation:['結合','新規ボディ']},spline:{},mirror:{target:'body',mirrorMode:['コピー','反転移動','ミラー＋結合'],plane:['YZ','XZ','XY','FACE','LINE','GRID','POINTS'],offset:0}};
function pipeSketchSources(){const index=features.findIndex(f=>f.id===editingPipeId),items=(index>=0?features.slice(0,index):features).filter(f=>f.kind==='sketch'&&f.profile!=='point');const saved=index>=0?features[index].spec?.pathFeature:null;const paths=pipeSketchPaths(items);paths.push(...projectedPipePaths(index>=0?features.slice(0,index):features));if(saved&&!saved.pathSegments){const index=paths.findIndex(f=>f.pathSegments&&pipePathIncludes(f,saved.id));if(index>=0)paths[index]=items.find(f=>f.id===saved.id)||saved;}if(saved&&!paths.some(f=>pipePathIncludes(f,saved.id)))paths.push(saved);return paths;}
function openShellEdit(id){
 const feature=features.find(f=>f.id===id);if(!feature?.spec)return;
 editingPipeId=editingEncloseId=editingCoilJointId=null;editingShellId=id;
 $('cad-command').value='shell';$('cad-command').disabled=true;renderCommand();
 $('cad-target').replaceChildren(new Option(bodyDisplayName(feature.spec.target),feature.spec.target));$('cad-target').disabled=true;
 $('cad-thickness').value=feature.spec.thickness;restoreDimensionBinding('thickness',feature.dimensionLinks?.thickness);$('cad-direction').value=feature.spec.direction;
 $('cad-shell-opening-recess').checked=feature.spec.includeOpeningRecess===true;
 $('cad-shell-extrusion-only').checked=feature.spec.extrusionOnly===true;
 syncShellExtrusionScope();
 $('cad-help').textContent='壁厚と方向を変更できます。元の開口面を保持し、後続工程も更新します。';
 if(decoratedShellHistory(features.slice(0,features.indexOf(feature)),feature.spec.target)){$('cad-direction').querySelector('option[value="外側"]').disabled=true;$('cad-help').textContent='SVG模様を保つ内側シェルの壁厚を変更できます。元の開口面を保持し、後続工程も更新します。';}
 openToolsDialog();scheduleMachiningPreview();
}
async function applyMachiningEdit(spec,editingId=editingShellId,message='シェルの壁厚を更新しました'){
 const original=features,index=features.findIndex(f=>f.id===editingId);if(index<0)throw Error('編集する工程が見つかりません');
 spec.id=original[index].spec.id||editingId;const cached=machiningResultCache.get(original,spec,editingId),next=copyHistoryForEdit(original);
 next[index]={...next[index],spec,...(cached||{})};
 if(spec.type==='shell'){delete next[index].dimensionLinks;const links=machiningDimensionLinks(spec);if(links)next[index].dimensionLinks=links;}
 const commit=spec.type==='coilJoint'?machiningPreviewClient:kernelClient;
 cancelMachiningPreview(spec.type!=='coilJoint');$('cad-apply').disabled=true;pendingKernelCancel=()=>commit.reset();
 $('cad-error').textContent=cached?'確認済みの形状を適用しています…':'形状と後続工程を再計算しています…';
 const start=index+(cached?1:0),result=start>=next.length?{features:next}:await commit.run(next,{type:'replay',before:original,start});
 if(features!==original||spec.type==='revolve'&&(editingRevolve?.id!==editingId||!$('tools-dialog').open))throw Error('モデルまたは編集中の工程が変わりました。もう一度編集してください');
 pendingKernelCancel=null;if(cached)rememberDuration({id:spec.id,type:spec.type,mode:'reuse',ms:0});host.dataset.machiningCacheApplied=String(!!cached);await checkDesignChange(result.features,namedDimensions,()=>$('tools-dialog').open);setProject(result.features);selected=null;stage='model';syncFields();$('tools-dialog').close();notify(message);
}
async function openCircularEdit(id){
 const f=features.find(item=>item.id===id);if(!f?.spec)return;
 if($('tools-dialog').open)$('tools-dialog').close();
 const prefix=features.slice(0,features.indexOf(f)),view=circularPatternEditView({scene,generated:await rebuildForUI(prefix),objects:[...meshes.values(),regionGroup,sketchGroup,bodySelectionHighlight]});
 editingCircularId=id;circularEditState={prefix,view};
 patternCenter={point:f.spec.origin||[0,0,0],normal:f.spec.axisVector||{X:[1,0,0],Y:[0,1,0],Z:[0,0,1]}[f.spec.axis]||[0,0,1],name:f.spec.centerSource||'保存した回転中心',kind:'saved'};
 $('cad-command').value='circular';$('cad-command').disabled=true;renderCommand();
 for(const key of Object.keys(schemas.circular))if(f.spec[key]!==undefined)$('cad-'+key).value=f.spec[key];
 $('cad-operation').value=f.spec.operation||'新規ボディ';$('cad-center').value=f.spec.center||(f.spec.origin?.some(v=>Math.abs(v)>1e-8)?'SELECTED':'ORIGIN');$('cad-axis').value=f.spec.axis||'Z';
 circularPatternTool.restore(f.spec);$('tools-dialog').querySelector('h2').textContent='円形状パターンを再編集';$('cad-help').textContent='作成前の原型で個数・角度・配置・穴の選択を変更します。確定すると後続工程も再計算します。';
 openToolsDialog();scheduleMachiningPreview();
}
async function openPipeEdit(id){
 const f=features.find(f=>f.id===id);if(!f?.spec)return;const prefix=features.slice(0,features.indexOf(f)),bodies=await rebuildForUI(prefix);editingPipeId=id;$('cad-command').value='pipe';$('cad-command').disabled=true;renderCommand();$('cad-target').replaceChildren();for(const [id,b] of bodies){$('cad-target').add(new Option(features.find(f=>f.id===id)?.name||'ボディ',id));b.geometry.dispose();}
 for(const [key,value] of Object.entries(f.spec))if($('cad-'+key))$('cad-'+key).value=key==='path'?(pipeSketchSources().find(path=>pipePathIncludes(path,value))?.id||value):value;
 $('cad-help').textContent='外径・肉厚・経路を変更できます。経路の形は元のスケッチを編集してください。プレビューはこの工程の時点を表示し、確定時に後続工程も再計算します。';openToolsDialog();scheduleMachiningPreview();
}

function renderJoinClearanceOptions(){
 const input=$('cad-cutClearance');input.min=0;input.max=1000;input.step=.05;
 const note=document.createElement('p');note.id='join-clearance-note';note.textContent='0 mmで通常の切り取り。0.2 mmなら周囲に片側0.2 mmのすき間を作ります。';$('cad-fields').append(note);
 const update=()=>{const cutting=$('cad-combineMode').value==='切り取り';input.closest('label').hidden=!cutting;input.disabled=!cutting;note.hidden=!cutting;$('cad-other').closest('label').firstChild.textContent=cutting?'切り抜くボディ':'結合するボディ';};$('cad-combineMode').addEventListener('change',update);update();
}
function renderCoilJointOptions(){
 machiningPreviewClient.primeCoilEngine();
 coilPrintTools?.destroy();coilPrintTools=null;
 const zero=document.createElement('input');zero.type='hidden';zero.id='cad-closeAngleZero';zero.value='2';$('cad-fields').append(zero);$('cad-hand').addEventListener('input',()=>{if(Number(zero.value)!==0)zero.value=$('cad-hand').value==='右ねじ'?'2':'-2';syncCoilAngleReferenceUI();});
 installCoilPresets($('cad-fields'),{read:()=>Object.fromEntries(coilPresetFields.map(key=>[key,['autoAdjust','alignStop','rimSeat','jointLatch','verifyMotion','latchFirm','latchExtraFirm','autoFillet','filletBodyBottom','filletLidTop','filletVertical'].includes(key)?$('cad-'+key).checked:key==='filletRadius'?Number($('cad-filletCapRadius').value):['hand','latchStyle'].includes(key)?$('cad-'+key).value:$('cad-'+key).value.trim()===''?NaN:Number($('cad-'+key).value)])),apply:values=>{for(const [key,value] of Object.entries(values)){if(key==='filletRadius')continue;const input=$('cad-'+key);if(input.type==='checkbox')input.checked=value;else input.value=value;}syncCoilFilletUI();syncCoilLatchUI(true);syncCoilAngleReferenceUI();scheduleMachiningPreview();}});
 const autoFillet=document.createElement('input');autoFillet.type='checkbox';autoFillet.id='cad-autoFillet';const filletLabel=document.createElement('label');filletLabel.className='coil-joint-check';filletLabel.append(autoFillet,' 本体・蓋の外側に自動フィレットを付ける');const verticalRadius=$('cad-filletVerticalRadius'),verticalLabel=verticalRadius.closest('label'),filletHelp=document.createElement('span');filletHelp.className='coil-joint-field-help';filletHelp.textContent='本体の底・蓋の上部・多角形の縦の角を丸めます。合わせ目と内側の穴は対象外です。作成できない半径は縮小します。';verticalLabel.append(filletHelp);verticalLabel.before(filletLabel);for(const [key,statusId] of [['filletVerticalRadius','coil-fillet-vertical-effective'],['filletCapRadius','coil-fillet-cap-effective']]){const input=$('cad-'+key),status=document.createElement('span');input.min=.05;input.max=10;input.step=.05;status.id=statusId;status.className='coil-fillet-effective';status.setAttribute('role','status');status.setAttribute('aria-live','polite');input.closest('label').append(status);}
 const locations=document.createElement('fieldset');locations.id='coil-fillet-locations';locations.innerHTML='<legend>丸める箇所</legend>';for(const [key,text] of [['filletBodyBottom','本体の底'],['filletLidTop','蓋の上部'],['filletVertical','多角形の縦の角']]){const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.id='cad-'+key;input.checked=true;label.append(input,' '+text);locations.append(label);}filletLabel.after(locations);autoFillet.addEventListener('input',syncCoilFilletUI);syncCoilFilletUI();
 const sectionButton=document.createElement('button');sectionButton.type='button';sectionButton.id='coil-section-show';sectionButton.textContent='すき間の断面図を表示';sectionButton.onclick=()=>coilSection.open();$('cad-jointSeam').closest('label').after(sectionButton);
 const fieldHelp={jointGap:'コイルの山と受け溝の間の余裕です。大きくすると回しやすくなりますが、がたつきが増えます。小さくするとがたつきは減りますが、印刷誤差で固くなりやすくなります。筒の直径差はこの値の2倍です。',jointSeam:'閉じたときの本体と蓋の間に残る上下のすき間です。大きくすると縁が当たりにくくなりますが、合わせ目が広がります。小さくすると合わせ目が狭くなりますが、印刷誤差で閉じにくくなる場合があります。「縁の面で止める」では0 mmに固定します。'};
 for(const [key,text] of Object.entries(fieldHelp)){const input=$('cad-'+key),help=document.createElement('span');help.id=input.id+'-help';help.className='coil-joint-field-help';help.textContent=text;input.setAttribute('aria-label',fieldNames[key]);input.setAttribute('aria-describedby',help.id);input.closest('label').append(help);}
 const input=document.createElement('input');input.type='checkbox';input.id='cad-autoAdjust';input.checked=true;
 const label=document.createElement('label');label.className='coil-joint-check';label.append(input,' 開閉に必要な寸法を自動調整');const flip=document.createElement('input');flip.type='checkbox';flip.id='cad-flipLidToGrid';const flipLabel=document.createElement('label');flipLabel.className='coil-joint-check';flipLabel.append(flip,' 蓋を逆さにしてXYグリッドに置く');
 const stop=document.createElement('input');stop.type='checkbox';stop.id='cad-alignStop';stop.checked=false;const stopLabel=document.createElement('label');stopLabel.className='coil-joint-check';stopLabel.append(stop,' 締め位置を揃える回転止めを付ける');const alignmentNote=document.createElement('p');alignmentNote.className='coil-joint-note';alignmentNote.textContent='角度補正は、その工程に保存した0°の基準から調整します。新規作成の0°には締め過ぎ2°の補正を含みます。印刷後のずれに合わせて、固定部付きは±10°、固定部なしは±180°で調整してください。回転止めは厚さ1.4 mm以上で作ります。必要に応じて壁厚が増え、内径が小さくなります。';const rim=document.createElement('input');rim.type='checkbox';rim.id='cad-rimSeat';rim.checked=true;const rimLabel=document.createElement('label');rimLabel.className='coil-joint-check';rimLabel.append(rim,' 縁の面で締め位置を止める');const rimNote=document.createElement('p');rimNote.className='coil-joint-note';rimNote.textContent='合わせ目を0 mmにして本体と蓋の縁を接触させます。小さな回転止めは付けません。壁厚は最低1.8 mmです。印刷後の向きのずれは角度補正で調整できます。開く方向の緩みを固定するロックではありません。';rim.addEventListener('input',()=>syncCoilRimSeatUI());
 const latch=document.createElement('input');latch.type='checkbox';latch.id='cad-jointLatch';latch.checked=false;const latchLabel=document.createElement('label');latchLabel.className='coil-joint-check';latchLabel.append(latch,' 接合部の内側に固定を付ける');const latchNote=document.createElement('p');latchNote.className='coil-joint-note';latchNote.id='coil-latch-note';latchNote.textContent='接合部の内側で爪が掛かり、閉じた位置からの逆回転を抑えます。開く方向に回すと斜面で爪がたわみ、外れます。縁で止める設定を使用します。爪付きでも角度補正を±10°で調整できます。本体と蓋の両方を印刷し直してください。保持力・開ける力・耐久性は実物で確認してください。';latch.addEventListener('input',()=>syncCoilLatchUI());$('cad-latchStyle').addEventListener('input',()=>{const style=$('cad-latchStyle'),previous=style.dataset.previousStyle||'ridge',current=style.value;if(previous!==current){const gap=$('cad-latchGap'),height=$('cad-latchEngagement');style.dataset[previous+'Gap']=gap.value;style.dataset[previous+'Height']=height.value;gap.value=style.dataset[current+'Gap']??(current==='ridge'?'.05':'.15');height.value=style.dataset[current+'Height']??(current==='ridge'?'1.6':'1.1');style.dataset.previousStyle=current;}syncCoilLatchUI();});
 const firm=document.createElement('input');firm.type='checkbox';firm.id='cad-latchFirm';firm.checked=true;const firmLabel=document.createElement('label');firmLabel.className='coil-joint-check';firmLabel.append(firm,' 爪の腕と受け側を強化する');const firmNote=document.createElement('p');firmNote.className='coil-joint-note';firmNote.id='coil-firm-note';firmNote.textContent='腕を短く・幅広にして、たわみにくくします。回転止めの上部の当たり面も0.7 mmから1.2 mmへ厚くします。受け溝の奥には最低1.2 mmの壁を残します。多角形では厚い角の付近に爪を配置し、収まらない場合は掛かり量を自動調整します。強化の推奨値は爪のすき間0.2 mm・掛かり量0.9 mmです。開ける力も増えるため、固すぎる場合は掛かり量を少し下げてください。';const stronger=document.createElement('button');stronger.type='button';stronger.id='coil-stronger-latch';stronger.textContent='従来の強化値を適用';stronger.onclick=()=>{latch.checked=true;firm.checked=true;extra.checked=false;$('cad-latchGap').value='.2';$('cad-latchEngagement').value='.9';syncCoilLatchUI();scheduleMachiningPreview();};
 const extra=document.createElement('input');extra.type='checkbox';extra.id='cad-latchExtraFirm';extra.checked=true;const extraLabel=document.createElement('label');extraLabel.className='coil-joint-check';extraLabel.append(extra,' 爪の保持力をさらに強化する');const extraNote=document.createElement('p');extraNote.className='coil-joint-note';extraNote.id='coil-extra-note';extraNote.textContent='強化した腕をさらに0.1 mm厚く、0.5 mm短く、0.4 mm幅広くします。外側には突起を増やしません。推奨値は肉厚3.3 mm・爪の掛かり量1.1 mm・爪と受けのすき間0.15 mmです。肉厚を増やすと収納する内側の空間は小さくなります。開く力も増えます。本体と蓋の両方を再印刷してください。';extra.addEventListener('input',()=>{if(extra.checked)firm.checked=true;syncCoilLatchUI();});firm.addEventListener('input',()=>{if(!firm.checked)extra.checked=false;syncCoilLatchUI();});const extraApply=document.createElement('button');extraApply.type='button';extraApply.id='coil-extra-stronger-latch';extraApply.textContent='追加強化の推奨値を適用';extraApply.onclick=()=>{latch.checked=true;firm.checked=true;extra.checked=true;$('cad-wall').value='3.3';$('cad-latchGap').value='.15';$('cad-latchEngagement').value='1.1';syncCoilLatchUI();scheduleMachiningPreview();};
 $('cad-fields').append(latchLabel,latchNote,firmLabel,firmNote,stronger,extraLabel,extraNote,extraApply);
 for(const [key,text] of Object.entries({latchGap:'大きくすると動かしやすくなりますが、閉じたときの遊びが増えます。小さすぎると印刷誤差で爪がはまらなくなります。',latchEngagement:'大きくすると爪が深く掛かり、開くときの力と必要なたわみ量が増えます。小さくすると開けやすくなりますが、掛かりが弱くなります。自動調整では壁の厚さに収まる掛かり量に調整します。'})){const input=$('cad-'+key),help=document.createElement('span');help.className='coil-joint-field-help';help.id='coil-'+key+'-detail';help.textContent=text;input.closest('label').append(help);input.min=key==='latchGap'?.05:.4;input.max=key==='latchGap'?1:1.6;input.step=.05;}
 $('cad-fields').append(rimLabel,rimNote,stopLabel,alignmentNote);$('cad-closeAngle').min=-180;$('cad-closeAngle').max=180;const stopInset=$('cad-stopFaceSetback');stopInset.min=0;stopInset.max=1;stopInset.step=.05;
 const compensate=document.createElement('button');compensate.type='button';compensate.id='coil-correct-two-degrees';compensate.textContent='締め過ぎをさらに2°補正';compensate.onclick=()=>{const input=$('cad-closeAngle'),hand=$('cad-hand').value==='右ねじ'?1:-1;input.value=Math.max(Number(input.min),Math.min(Number(input.max),(Number(input.value)||0)+hand*2));input.dispatchEvent(new Event('input',{bubbles:true}));};$('cad-closeAngle').closest('label').after(compensate);const angleHelp=document.createElement('span');angleHelp.id='coil-angle-reference-help';angleHelp.className='coil-joint-field-help';$('cad-closeAngle').closest('label').append(angleHelp);syncCoilAngleReferenceUI();
 const slider=document.createElement('fieldset');slider.id='coil-opening-controls';slider.innerHTML='<legend>蓋の開閉</legend><label>開く回転数<input id="cad-opening-range" type="range" min="0" max="10" step="0.01" value="0" disabled></label><label>回転数を入力<input id="cad-jointOpenTurns" type="number" min="0" max="10" step="any" value="0" required disabled></label><p id="coil-opening-value" role="status"></p><p>右へ動かすと蓋が回転して上がります。右端で取り外した状態になります。この姿勢で実行・保存できます。</p>';$('cad-fields').append(slider);
 const result=document.createElement('p');result.id='coil-joint-result';result.setAttribute('role','status');
 const note=document.createElement('p');note.className='coil-joint-note';note.textContent='水色は本体、橙色は蓋です。新規作成時は本体と蓋を自動でXYグリッド上に並べます。再編集では表示姿勢も変更できます。蓋だけを逆さに置くチェックでは、本体の位置を保ち、蓋を横に並べます。すき間は片側の値です。印刷の収縮や表面の粗さに合わせて調整してください。';
 $('cad-fields').append(label,flipLabel,result,note);$('cad-jointPose').addEventListener('input',()=>syncCoilOpeningUI());for(const id of ['cad-opening-range','cad-jointOpenTurns'])$(id).addEventListener('input',e=>{e.stopPropagation();if(e.target.value==='')return;const turns=Math.max(0,Math.min(Number(e.target.max),Number(e.target.value)));if(!Number.isFinite(turns))return;$('cad-opening-range').value=turns;$('cad-jointOpenTurns').value=turns;updateCoilOpeningPreview();});syncCoilOpeningUI();$('cad-wire').closest('label').firstChild.textContent='コイルの太さ・直径 (mm)';$('cad-wall').closest('label').firstChild.textContent='接合部・蓋・底板の厚さ (mm)';$('cad-bodyBoreWall').min=0;$('cad-bodyBoreWall').step=.1;$('cad-jointSplit').min=0;for(const key of ['wall','jointGap','jointSeam'])$('cad-'+key).min=key==='wall'?.1:key==='jointSeam'?.01:.05;organizeCoilJointSettings();syncCoilLatchUI();
}
function organizeCoilJointSettings(){
 const parent=$('cad-fields'),help=document.createElement('details');help.id='coil-settings-help';help.className='coil-settings-fold';help.innerHTML='<summary>詳しい説明</summary>';
 const explanation=(title,node)=>{const h=document.createElement('h4');h.textContent=title;help.append(h,node);};
 const overview=document.createElement('p');overview.textContent='円柱・直方体・凸多角形の角柱が対象です。穴・段差・テーパー・凹形状は対象外です。外形を保ち、接合部と開口は円形で作ります。本体がオス、蓋がメスです。右ねじは上から見て反時計回りに開きます。';explanation('変換できる形状',overview);
 const names={jointAxis:'変換する軸',jointSplit:'分割位置・底から (mm)',wall:'接合部の肉厚 (mm)',bodyBoreWall:'本体内穴の壁厚 (mm、0は連動)',wire:'コイルの太さ (mm)',jointGap:'かみ合わせ・片側 (mm)',jointSeam:'合わせ目 (mm)',closeAngle:'角度補正 (°)',stopFaceSetback:'回転止め面の引き込み (mm)',filletVerticalRadius:'縦角の希望半径 (mm)',filletCapRadius:'端面の希望半径 (mm)'};for(const [key,text] of Object.entries(names))$('cad-'+key).closest('label').firstChild.textContent=text;
 const shortHelp={jointSplit:'0で自動。',wall:'厚くすると山を高くできますが、内穴は狭くなります。',bodyBoreWall:'小さくすると本体の穴だけ広がります。0は肉厚に連動。',jointGap:'大きいほど回しやすく、小さいほど遊びが減ります。',jointSeam:'閉じたときの上下のすき間。縁で止める場合は0 mm。',latchGap:'小さいほど遊びが減ります。',latchEngagement:'大きいほど深く掛かり、開く力も増えます。',filletVerticalRadius:'角柱の縦角に適用。',filletCapRadius:'本体の底・蓋の上部に適用。',closeAngle:'＋は反時計回り、−は時計回り。',stopFaceSetback:'大きいほど山側の止め面を引き込みます。初期値は0 mm。'};
 for(const [key,text] of Object.entries(shortHelp)){const input=$('cad-'+key),label=input.closest('label'),long=label.querySelector('.coil-joint-field-help');if(long)explanation(fieldNames[key],long);const brief=document.createElement('span');brief.className='coil-field-hint';brief.id=input.id+'-hint';brief.textContent=text;input.setAttribute('aria-describedby',[brief.id,label.querySelector('.coil-fillet-effective')?.id].filter(Boolean).join(' '));label.append(brief);}
 const effective=document.createElement('span');effective.id='coil-latch-effective';effective.className='coil-latch-effective';effective.setAttribute('role','status');effective.hidden=true;$('cad-latchEngagement').closest('label').append(effective);
 const titles=['固定方法','腕と受けの強化','追加強化と推奨値','縁で締め止め','角度補正と回転止め','配置・印刷'];[...parent.querySelectorAll('.coil-joint-note')].forEach((node,i)=>explanation(titles[i]||'補足',node));
 const compactLabels={jointLatch:' 内側にロックを付ける',latchFirm:' 腕と受けを強化する',latchExtraFirm:' 保持力をさらに強化する',autoFillet:' 外側の角を丸める',rimSeat:' 縁で締め止め',alignStop:' 回転止めを付ける'};for(const [key,text] of Object.entries(compactLabels))$('cad-'+key).closest('label').lastChild.textContent=text;
 const field=key=>$('cad-'+key).closest('label'),group=(id,title,nodes)=>{const box=document.createElement('fieldset'),legend=document.createElement('legend');box.id=id;box.className='coil-settings-group';legend.textContent=title;box.append(legend,...nodes);parent.append(box);return box;};
 group('coil-basic-settings','基本寸法',['target','jointAxis','jointSplit','wall','bodyBoreWall','wire','turns','pitch','hand','jointGap','autoAdjust'].map(field));
 group('coil-latch-settings','固定方法',['jointLatch','latchStyle','latchEngagement','latchGap','latchFirm','latchExtraFirm'].map(field).concat($('coil-extra-stronger-latch')));
 group('coil-alignment-settings','締め位置',[field('closeAngle'),$('coil-correct-two-degrees'),field('stopFaceSetback'),field('rimSeat'),field('jointSeam'),field('alignStop'),$('coil-section-show')]);
 group('coil-fillet-settings','フィレット',[field('autoFillet'),field('filletVerticalRadius'),field('filletCapRadius'),$('coil-fillet-locations')]);
 const poseGroup=group('coil-pose-settings','配置',[field('jointPose'),field('flipLidToGrid'),$('coil-opening-controls')]);poseGroup.hidden=!editingCoilJointId;if(!editingCoilJointId){const placement=document.createElement('p');placement.id='coil-auto-placement';placement.className='coil-field-hint';placement.textContent='作成時に本体と蓋を自動で並べ、蓋を逆さにしてXYグリッドに置きます。作成後は本体・蓋の「再編集」で詳細や表示姿勢を変更できます。';parent.append(placement);}
 coilPrintTools=createCoilPrintTools(parent,{scene,getOutputs:coilPrintOutputs,exportPiece:exportCoilTestPiece,onState:stats=>{if(stats)host.dataset.coilPrintWarnings=JSON.stringify(stats);else delete host.dataset.coilPrintWarnings;}});
 const preset=document.createElement('details');preset.id='coil-preset-fold';preset.className='coil-settings-fold';preset.innerHTML='<summary>印刷設定プリセット</summary>';const box=$('coil-presets');box.querySelector('legend').textContent='保存・呼び出し';box.querySelector('p:not([id])').textContent='このブラウザーに保存します。呼び出した後は再計算します。';preset.append(box);parent.append(preset);
 const previous=document.createElement('details');previous.id='coil-previous-strength';previous.className='coil-settings-fold';previous.innerHTML='<summary>従来の強化値を使う</summary><p>すき間0.2 mm・掛かり量0.9 mm。追加強化はOFFにします。</p>';previous.append($('coil-stronger-latch'));help.append(previous);
 const result=$('coil-joint-result'),calculation=document.createElement('details');calculation.id='coil-calculation-details';calculation.className='coil-settings-fold';calculation.innerHTML='<summary>計算結果の詳細</summary><label class="coil-joint-check"><input type="checkbox" id="cad-verifyMotion"> ロックなしでも開閉の干渉を検査する</label><p id="coil-calculation-text"></p>';parent.append(result,calculation,help);
 if(hasCoilArchive()){
  const note=document.createElement('p'),clear=document.createElement('button');
  note.textContent='確定した本体と蓋の形状・表示データを、このブラウザーに各6件まで保存します。寸法が同じ側だけでも再利用できます。図面や検査結果は保存しません。';
  clear.type='button';clear.id='coil-cache-clear';clear.textContent='保存した接合部のキャッシュを消去';
  clear.onclick=async()=>{
   clear.disabled=true;
   note.setAttribute('role','status');
   note.textContent=await clearCoilArchive()?'保存したキャッシュを消去しました。編集中のモデルには影響しません。':'保存領域を利用できません。接合部はそのまま作成できます。';
   clear.disabled=false;
  };
  calculation.append(note,clear);
 }
}
function syncCoilAngleReferenceUI(){const help=$('coil-angle-reference-help');if(!help)return;const calibrated=Number($('cad-closeAngleZero').value)!==0;help.textContent=(calibrated?'この0°は、従来の締め過ぎ2°補正を含む新しい基準です。':'この工程・プリセットは従来の角度基準です。')+' ＋は蓋を上から見て反時計回り、−は時計回りに追加補正します。固定部付きは±10°で微調整できます。角度だけの変更なら蓋のみを再印刷します。';}
function syncCoilFilletUI(){const active=$('cad-autoFillet')?.checked;for(const key of ['filletVerticalRadius','filletCapRadius','filletBodyBottom','filletLidTop','filletVertical'])if($('cad-'+key))$('cad-'+key).disabled=!active;updateCoilFilletEffectiveUI();updateCoilFilletOverlay();}
function syncCoilRimSeatUI(reset=false){
 const rim=$('cad-rimSeat'),seam=$('cad-jointSeam'),stop=$('cad-alignStop');if(!rim)return;
 if(reset){delete rim.dataset.active;delete rim.dataset.seam;delete rim.dataset.stop;}
 if(rim.checked){
  if(!rim.dataset.active){rim.dataset.seam=Number(seam.value)>=.01?seam.value:'.15';rim.dataset.stop=String(stop.checked);rim.dataset.active='true';}
  seam.value='0';seam.min=0;seam.disabled=true;stop.checked=false;stop.disabled=true;
 }else{
  if(rim.dataset.active){seam.value=rim.dataset.seam;stop.checked=rim.dataset.stop==='true';delete rim.dataset.active;}
  seam.min=.01;seam.disabled=false;stop.disabled=false;
 }
}
function syncCoilLatchUI(reset=false){
 const latch=$('cad-jointLatch'),rim=$('cad-rimSeat'),angle=$('cad-closeAngle');if(!latch)return;
 const style=$('cad-latchStyle'),ridge=style.value==='ridge',setHidden=(el,hidden)=>{if(!el)return;el.hidden=hidden;el.style.display=hidden?'none':'';};
 if(reset){delete latch.dataset.active;delete latch.dataset.rim;for(const key of ['ridgeGap','ridgeHeight','clawGap','clawHeight'])delete style.dataset[key];style.dataset.previousStyle=style.value;}else if(!style.dataset.previousStyle)style.dataset.previousStyle=style.value;
 if(latch.checked){
  if(!latch.dataset.active){latch.dataset.rim=String(rim.checked);latch.dataset.active='true';}
  rim.checked=true;rim.disabled=true;
 }else{
  if(latch.dataset.active){rim.checked=latch.dataset.rim==='true';delete latch.dataset.active;}
  rim.disabled=false;angle.disabled=false;
 }
 angle.disabled=false;angle.min=latch.checked?-10:-180;angle.max=latch.checked?10:180;angle.step='any';
 setHidden($('cad-verifyMotion')?.closest('label'),latch.checked);
 for(const key of ['latchGap','latchEngagement'])setHidden($('cad-'+key).closest('label'),!latch.checked);
 style.disabled=!latch.checked;setHidden(style.closest('label'),!latch.checked);const stopInset=$('cad-stopFaceSetback');if(stopInset){stopInset.disabled=!latch.checked||!ridge;setHidden(stopInset.closest('label'),!latch.checked||!ridge);}
 style.options[0].textContent='山と溝';style.options[1].textContent='従来の爪';
 for(const key of ['latchGap','latchEngagement'])$('cad-'+key).disabled=!latch.checked;
 for(const key of ['latchFirm','latchExtraFirm']){const control=$('cad-'+key);control.disabled=!latch.checked||ridge;setHidden(control.closest('label'),ridge||!latch.checked);}
 const extraButton=$('coil-extra-stronger-latch');setHidden(extraButton,ridge||!latch.checked);extraButton.disabled=!latch.checked||ridge;
 setHidden($('coil-previous-strength'),ridge);
 $('coil-stronger-latch').textContent=latch.checked?'従来の強化値を適用':'内側ロックを有効にして従来の強化値を適用';
 const note=$('coil-latch-note');note.textContent=!latch.checked?'内側ロックを付けない場合も、縁で締め止める設定は使えます。開閉の干渉検査だけ追加するには「計算結果の詳細」を開いてください。':ridge?'接合部の内側の山と溝をかみ合わせ、閉じた位置からの逆回転を抑えます。すき間と山の高さを調整できます。本体と蓋の両方を再印刷し、保持力と開ける力を実物で確認してください。':'接合部の内側で爪が掛かり、閉じた位置からの逆回転を抑えます。開く方向に回すと斜面で爪がたわみ、外れます。縁で止める設定を使用します。本体と蓋の両方を印刷し直してください。保持力・開ける力・耐久性は実物で確認してください。';
 for(const id of ['coil-firm-note','coil-extra-note']){const el=$(id);setHidden(el,ridge);if(el.previousElementSibling?.tagName==='H4')setHidden(el.previousElementSibling,ridge);}
 for(const [key,clawLabel,ridgeLabel,clawHint,ridgeHint,clawDetail,ridgeDetail] of [
  ['latchGap','爪と受けのすき間 (mm)','山と溝のすき間 (mm)','小さいほど遊びが減ります。','小さいほど遊びが減ります。印刷誤差に注意。','大きくすると動かしやすくなりますが、閉じたときの遊びが増えます。小さすぎると印刷誤差で爪がはまらなくなります。','山と溝の間の余裕です。小さいほど遊びが減りますが、印刷誤差で固くなる場合があります。'],
  ['latchEngagement','爪の掛かり量 (mm)','山の高さ (mm)','大きいほど深く掛かり、開く力も増えます。','大きいほど保持力と開く力が増えます。','大きくすると爪が深く掛かり、開くときの力と必要なたわみ量が増えます。小さくすると開けやすくなりますが、掛かりが弱くなります。自動調整では壁の厚さに収まる掛かり量に調整します。','山を高くすると溝への掛かりが深くなります。開く力も増えるため、印刷後に確かめて調整してください。']
 ]){
  const input=$('cad-'+key),label=input.closest('label'),title=ridge?ridgeLabel:clawLabel;
  label.firstChild.textContent=title;input.setAttribute('aria-label',title);
  const hint=$(input.id+'-hint');if(hint)hint.textContent=ridge?ridgeHint:clawHint;
  const detail=$('coil-'+key+'-detail');if(detail){detail.textContent=ridge?ridgeDetail:clawDetail;if(detail.previousElementSibling?.tagName==='H4')detail.previousElementSibling.textContent=title;}
 }
 updateCoilLatchEffective();syncCoilRimSeatUI(reset);syncCoilOpeningUI();
}
function updateCoilLatchEffective(q){
 const el=$('coil-latch-effective');if(!el)return;
 el.hidden=!$('cad-jointLatch')?.checked||$('cad-latchStyle')?.value!=='ridge';
 if(el.hidden){el.textContent='';delete el.dataset.adjusted;return;}
 if(q===false){el.textContent='モデルの山高さ：計算できません';delete el.dataset.adjusted;return;}
 if(!q){el.textContent='モデルの山高さ：計算中…';delete el.dataset.adjusted;return;}
 const actual=q.latchEngagement,requested=q.requestedLatchEngagement;
 if(!Number.isFinite(actual)){el.textContent='モデルの山高さ：計算できません';delete el.dataset.adjusted;return;}
 const mm=n=>Number(n.toFixed(3)).toLocaleString('ja-JP',{maximumFractionDigits:3});
 const adjusted=Number.isFinite(requested)&&actual<requested-1e-4;
 el.textContent='モデルの山高さ：'+mm(actual)+' mm'+(adjusted?'（指定 '+mm(requested)+' mm、壁厚を残すため自動調整。指定どおりにするには接合部の肉厚を増やしてください）':'（指定どおり）');
 el.dataset.adjusted=String(adjusted);
}
function coilJointExtraSpec(){const rimSeat=$('cad-rimSeat').checked;return {...(!editingCoilJointId?{jointPose:'分けて並べる'}:{}),...($('cad-jointLatch').checked&&$('cad-latchStyle').value==='claw'?{latchVersion:'internal-v1'}:{}),autoFillet:$('cad-autoFillet').checked,filletBodyBottom:$('cad-filletBodyBottom').checked,filletLidTop:$('cad-filletLidTop').checked,filletVertical:$('cad-filletVertical').checked,closeAngleZero:Number($('cad-closeAngleZero').value),jointLatch:$('cad-jointLatch').checked,verifyMotion:$('cad-verifyMotion').checked,latchFirm:$('cad-latchFirm').checked,latchExtraFirm:$('cad-latchExtraFirm').checked,autoAdjust:$('cad-autoAdjust').checked,flipLidToGrid:!!editingCoilJointId&&$('cad-flipLidToGrid').checked,jointOpenTurns:editingCoilJointId?Number($('cad-jointOpenTurns').value):0,rimSeat,alignStop:!rimSeat&&$('cad-alignStop').checked,...(rimSeat?{jointSeam:0}:{})};}
function syncCoilOpeningUI(analysis){
 if(!$('coil-opening-controls'))return;if(analysis)coilPreviewAnalysis=analysis;const active=$('cad-jointPose').value==='開閉スライダー',q=coilPreviewAnalysis;$('coil-opening-controls').hidden=!active;$('cad-flipLidToGrid').disabled=active;if(active)$('cad-flipLidToGrid').checked=false;
 for(const id of ['cad-opening-range','cad-jointOpenTurns']){const el=$(id);el.disabled=!q||!active||$('cad-apply').disabled;if(q)el.max=coilOpeningLimit(q);}
 $('coil-opening-controls').querySelector('p:last-child').textContent=$('cad-jointLatch')?.checked?'開く方向に回して固定部が外れた後の回転・上昇を表示します。固定部のたわみは表示しません。':'右へ動かすと蓋が回転して上がります。右端で取り外した状態になります。この姿勢で実行・保存できます。';if(q){const value=Math.min(coilOpeningLimit(q),Math.max(0,Number($('cad-jointOpenTurns').value)||0));$('cad-jointOpenTurns').value=value;$('cad-opening-range').value=value;}
}
function applyCoilViewTransforms(spec){
 if(!machiningPreview||!coilSectionSource||coilSectionSource.original!==features)return false;
 const matrices=coilViewTransforms(coilSectionSource.result.analysis,spec);
 if(!matrices)return false;
 const meshes=machiningPreview.children.filter(m=>typeof m.userData.coilJointLid==='boolean');
 if(meshes.length!==2)return false;
 for(const mesh of meshes){
  matrices[mesh.userData.coilJointLid?1:0].decompose(mesh.position,mesh.quaternion,mesh.scale);
  mesh.updateMatrixWorld(true);
 }
 return true;
}
function switchCoilPose(event){
 if(!editingCoilJointId||!['cad-jointPose','cad-flipLidToGrid'].includes(event?.target?.id)||
    !coilSectionSource||!machiningPreview||machiningBusy||$('cad-apply').disabled||$('cad-command').value!=='coilJoint')return false;
 try{
  const key=({jointPose,flipLidToGrid,jointOpenTurns,...geometry})=>JSON.stringify(geometry);
  const spec=machiningSpec();
  if(key(spec)!==key(coilSectionSource.spec)||!applyCoilViewTransforms(spec))return false;
  const q=coilSectionSource.result.analysis;
  if(spec.jointPose==='開閉スライダー')updateCoilOpeningPreview();
  else{delete host.dataset.coilOpening;coilPrintTools?.poseChanged();}
  setCoilFilletAnchor();setCoilSplitPreview(q);setCoilStopFacePreview(q);
  return true;
 }catch{return false;}
}
function updateCoilOpeningPreview(){
 if(!coilPreviewAnalysis||!machiningPreview||$('cad-jointPose').value!=='開閉スライダー'||$('cad-apply').disabled)return;
 const pose=coilOpeningTransform(coilPreviewAnalysis,$('cad-jointOpenTurns').value);
 if(!applyCoilViewTransforms({jointPose:'開閉スライダー',jointOpenTurns:pose.turns}))for(const mesh of machiningPreview.children)if(mesh.userData.coilJointLid){mesh.position.copy(pose.position);mesh.quaternion.copy(pose.quaternion);mesh.updateMatrixWorld(true);}
 coilPrintTools?.poseChanged();
 $('coil-opening-value').textContent=fmt(pose.turns)+' 回転 / '+fmt(pose.turns*360)+'° / 上昇 '+fmt(pose.travel)+' mm';host.dataset.coilOpening=JSON.stringify({turns:pose.turns,angle:pose.angle,travel:pose.travel,max:pose.max,position:pose.position.toArray(),quaternion:pose.quaternion.toArray()});setCoilFilletAnchor();
}
function coilJointProgress(progress){if(!progress.stage||!$('tools-dialog').open||$('cad-command').value!=='coilJoint')return;$('cad-error').textContent=progress.stage+(progress.total?' '+progress.current+' / '+progress.total:'')+'…';}
function updateCoilFilletEffectiveUI(q,waiting='プレビューで実際の半径を表示'){
 const fillet=q?.fillet||{},active=$('cad-autoFillet')?.checked;
 for(const [kind,id,enabled,actual,requested,reason] of [
  ['縦角','coil-fillet-vertical-effective',$('cad-filletVertical')?.checked&&(!q||!!q.profile),fillet.verticalRadius,q?.requestedVerticalFilletRadius??fillet.requestedVerticalRadius,fillet.verticalReason],
  ['端面','coil-fillet-cap-effective',$('cad-filletBodyBottom')?.checked||$('cad-filletLidTop')?.checked,fillet.capRadius,q?.requestedCapFilletRadius??fillet.requestedCapRadius,fillet.capReason]
 ]){
  const el=$(id);if(!el)continue;
  if(!active){el.textContent='自動フィレットOFF';delete el.dataset.adjusted;continue;}
  if(!enabled){el.textContent=kind==='縦角'&&q&&!q.profile?'円柱では対象外':'この箇所はOFF';delete el.dataset.adjusted;continue;}
  if(!q||!Number.isFinite(actual)){el.textContent=waiting;delete el.dataset.adjusted;continue;}
  const desired=Number.isFinite(requested)?requested:Number($('cad-fillet'+(kind==='縦角'?'Vertical':'Cap')+'Radius').value),adjusted=Number.isFinite(desired)&&actual<desired-1e-4;
  const reasonText=reason?.label||'形状計算の制約';
  el.textContent=actual<.05?'丸められません'+(reason?'（'+reasonText+'）':''):'実際 R'+fmt(actual)+' mm'+(adjusted?'（指定 R'+fmt(desired)+' mm → '+reasonText+'）':'（指定どおり）');
  el.dataset.adjusted=String(adjusted);
 }
}
function coilFilletEffectiveText(q){
 const fillet=q.fillet||{},parts=[];
 if(q.profile&&q.filletVertical)parts.push('縦角 R'+fmt(fillet.verticalRadius??fillet.radius??q.filletVerticalRadius??q.filletRadius??0)+' mm');
 if(q.filletBodyBottom||q.filletLidTop)parts.push('端面 R'+fmt(fillet.capRadius??fillet.radius??q.filletCapRadius??q.filletRadius??0)+' mm');
 return parts.join('、');
}
function coilJointStatus(analysis){
 const q=analysis,el=$('coil-joint-result');if(!el||!q)return;
 updateCoilLatchEffective(q);updateCoilFilletEffectiveUI(q);
 const inspected=q.motion.status==='clear';
 const status=inspected?'開閉の干渉検査済み（'+q.motion.checks.length+'姿勢）。':
  q.motion.status==='skipped'?'内側ロックなし。開閉の干渉検査は省略します。':'開閉の干渉を確認中です。';
 el.textContent=(q.shapeType==='polygon'?'角柱・'+q.profile.length+'辺 / 接合部の外径 ':'外径 ')+fmt(q.radius*2)+' mm / 全高 '+fmt(q.height)+' mm / 分割位置 '+fmt(q.split)+' mm。コイル '+fmt(q.wire)+' mm、'+q.turns+'巻、ピッチ '+fmt(q.pitch)+' mm、接合部 '+fmt(q.wall)+' mm、本体内穴 Ø'+fmt(q.innerRadius*2)+' mm（穴まわり '+fmt(q.bodyBoreWall)+' mm）。'+(q.notes.length?'自動調整：'+q.notes.join(' / ')+'。':'')+(q.jointLatch?(q.latchStyle==='ridge'?'内側の山と溝で逆回転を抑えます。':'内側の爪で逆回転を抑えます。開く方向に回すと爪がたわんで解除されます。'):'')+(q.rimSeat?'縁の面で止めます（合わせ目0 mm、補正 '+fmt(q.closeAngleAdjustment??q.closeAngle)+'°）。':q.alignStop?'締め位置の補正 '+fmt(q.closeAngleAdjustment??q.closeAngle)+'°、回転止め付き（厚さ '+fmt(q.stop.outer-q.stop.inner)+' mm）。':'')+(q.autoFillet?'外側のフィレット（実際の半径：'+coilFilletEffectiveText(q)+'）。':'')+(q.motion.status==='clear'?(q.jointLatch?(q.latchStyle==='ridge'?'山と溝の解除に必要なたわみを仮定し、':'爪が内側へたわむ量を仮定し、'):'開閉の ')+q.motion.checks.length+' 姿勢で形状の干渉を検査済みです。':status);const detail=$('coil-calculation-text');if(detail)detail.textContent=el.textContent;el.textContent=status+(q.autoFillet?' 自動フィレット：'+coilFilletEffectiveText(q)+'。':'')+(q.bodyBoreWall!==q.wall?' 本体内穴 Ø'+fmt(q.innerRadius*2)+' mm。':'')+(q.notes.length?' 自動調整：'+q.notes.join(' / '):'');syncCoilOpeningUI(q);updateCoilOpeningPreview();
}
async function openCoilJointEdit(id){
 const f=features.find(f=>f.id===id);if(!f?.spec)return;await prepareLegacyForUI(features.slice(0,features.indexOf(f)));editingCoilJointId=id;$('cad-command').value='coilJoint';$('cad-command').disabled=true;renderCommand();
 const bodies=rebuild(features.slice(0,features.indexOf(f)));$('cad-target').replaceChildren();for(const [bodyId,b] of bodies){$('cad-target').add(new Option(features.find(item=>item.id===bodyId)?.name||'ボディ',bodyId));b.geometry.dispose();}
 for(const [key,value] of Object.entries(f.spec))if(key in schemas.coilJoint&&$('cad-'+key))$('cad-'+key).value=value;
 $('cad-closeAngleZero').value=f.spec.closeAngleZero??0;syncCoilAngleReferenceUI();$('cad-autoFillet').checked=f.spec.autoFillet===true;for(const key of ['filletVerticalRadius','filletCapRadius'])$('cad-'+key).value=f.spec[key]??f.spec.filletRadius??2;for(const key of ['filletBodyBottom','filletLidTop','filletVertical'])$('cad-'+key).checked=f.spec[key]??true;syncCoilFilletUI();$('cad-jointLatch').checked=f.spec.jointLatch===true;$('cad-verifyMotion').checked=f.spec.verifyMotion===true;$('cad-latchStyle').value=f.spec.latchStyle==='ridge'?'ridge':'claw';$('cad-latchFirm').checked=f.spec.latchFirm===true;$('cad-latchExtraFirm').checked=f.spec.latchExtraFirm===true;$('cad-latchGap').value=f.spec.latchGap??.3;$('cad-latchEngagement').value=f.spec.latchEngagement??.8;$('cad-rimSeat').checked=f.spec.rimSeat===true;$('cad-alignStop').checked=f.spec.alignStop??f.analysis?.shapeType==='polygon';$('cad-autoAdjust').checked=f.spec.autoAdjust!==false;$('cad-flipLidToGrid').checked=f.spec.flipLidToGrid===true;$('cad-jointOpenTurns').value=f.spec.jointOpenTurns??0;$('cad-opening-range').value=f.spec.jointOpenTurns??0;syncCoilLatchUI(true);syncCoilOpeningUI();
 for(const output of f.outputs||[]){const mesh=meshes.get(output.id);if(mesh){editingEncloseVisibility.push([mesh,mesh.visible]);mesh.visible=false;}}
 $('tools-dialog').querySelector('h2').textContent='コイル接合を再編集';$('cad-help').textContent=commandHelp.coilJoint+' 寸法・山と溝・フィレットなどの詳細を変更できます。「変更を適用」で本体と蓋を再計算します。'+(f.spec.jointLatch&&f.spec.latchStyle!=='ridge'&&f.analysis?.latchVersion!=='internal-v1'?' この工程は旧型の外側の爪です。「変更を適用」で内部の爪に作り直します。本体と蓋の両方を再印刷してください。':'');openToolsDialog();scheduleMachiningPreview();
}

async function openEncloseEdit(id){
 const f=features.find(f=>f.id===id);if(!f?.spec)return;await prepareLegacyForUI(features.slice(0,features.indexOf(f)));editingEncloseId=id;$('cad-command').value='enclose';$('cad-command').disabled=true;renderCommand();
 const prefix=features.slice(0,features.indexOf(f)),bodies=rebuild(prefix);$('cad-target').replaceChildren();for(const [bodyId,b] of bodies){$('cad-target').add(new Option(features.find(item=>item.id===bodyId)?.name||'ボディ',bodyId));b.geometry.dispose();}
 for(const [key,value] of Object.entries(f.spec))if(key in schemas.enclose&&$('cad-'+key))$('cad-'+key).value=value;
 enclosureFaces=clone(f.spec.faces||[]);$('cad-encloseRoundedCorners').checked=f.spec.roundedCorners!==false;$('cad-boxMode').checked=!!f.spec.boxMode;$('cad-chestStyle').checked=f.spec.chestStyle===true;$('cad-hinge').checked=!!f.spec.hinge;$('cad-autoExpandMotion').checked=!!f.spec.autoExpandMotion;$('cad-snapLatch').checked=!!f.spec.snapLatch;
 for(const key of ['hingeRadialGap','hingeAxialGap','hingeAngle','motionGap','latchGap'])if(Number.isFinite(f.spec[key]))$('cad-'+key).value=f.spec[key];
 $('cad-latchEngagement').value=Number.isFinite(f.spec.latchEngagement)?f.spec.latchEngagement:Number((1.15-(Number.isFinite(f.spec.latchGap)?f.spec.latchGap:.45)).toFixed(2));
 $('cad-seamGap').value=Number.isFinite(f.spec.seamGap)?f.spec.seamGap:(Number.isFinite(f.spec.hingeRadialGap)?f.spec.hingeRadialGap:.5);
 $('cad-enclosureSplit').dispatchEvent(new Event('enclose-options-update'));$('cad-hingeEdge').value=f.spec.hingeEdge||$('cad-hingeEdge').options[0]?.value;
 enclosureStatus();$('cad-help').textContent='編集中は作成済みのBOXを一時的に隠します。元ソリッドの面を選んで開口でき、蓋の角度も変更できます。';
 for(const output of f.outputs||[]){const mesh=meshes.get(output.id);if(mesh){editingEncloseVisibility.push([mesh,mesh.visible]);mesh.visible=false;}}
 const source=meshes.get(f.spec.target);if(source&&!source.visible){editingEncloseVisibility.push([source,false]);source.visible=true;}
 renderTree();openToolsDialog();restoreEncloseSelection();scheduleMachiningPreview();
}
$('tools-dialog').addEventListener('close',()=>{editingPipeId=null;editingEncloseId=null;editingCoilJointId=null;$('cad-command').disabled=false;queueMicrotask(()=>{for(const [mesh,visible] of editingEncloseVisibility)if(mesh.parent)mesh.visible=visible;editingEncloseVisibility=[];renderTree();});});
function shellCommandFaces(target){
 if(editingShellId)return clone(features.find(f=>f.id===editingShellId).spec.faces);
 const saved=recoveredMachining?.spec;
 if(saved?.type==='shell'&&saved.target===target)return saved.faces.map(face=>({...clone(face),bodyId:face.bodyId||target}));
 return selectedFaces.length?selectedFaces.flatMap(({bodyId,point,normal,cadSelections})=>(cadSelections||[{point,normal}]).map(face=>({bodyId,...face}))):selectedSurface?[{bodyId:selectedSurface.bodyId,point:selectedSurface.point,normal:selectedFace?basisFor(selectedFace).n.toArray():undefined}]:[];
}
function readShellOpening(spec){
 spec.faces=shellCommandFaces(spec.target);
 if(spec.direction==='内側'&&$('cad-shell-opening-recess').checked)spec.includeOpeningRecess=true;
 const scope=$('cad-shell-extrusion-only');
 if(!scope.disabled&&scope.checked)spec.extrusionOnly=true;
}
function syncShellExtrusionScope(){
 const scope=$('cad-shell-extrusion-only'),target=$('cad-target').value;
 const end=editingShellId?features.findIndex(f=>f.id===editingShellId):features.length;
 scope.disabled=shellExtrusionIndex(features,target,end)<0||$('cad-direction').value!=='内側';
 scope.closest('label').hidden=scope.disabled;
}
function renderShellOpening(){
 const label=document.createElement('label'),input=document.createElement('input');
 label.style.cssText='flex-direction:row;align-items:center';
 label.title='内側のシェルでリング状の開口を作るとき、開口側の中央のくぼみも一緒に取り除きます。';
 input.type='checkbox';
 input.id='cad-shell-opening-recess';
 label.append(input,'開口側のくぼみも取り除く');
 const scopeLabel=document.createElement('label'),scope=document.createElement('input');
 scopeLabel.style.cssText='flex-direction:row;align-items:center';
 scopeLabel.title='直前に結合した押し出しの先端面を選びます。押し出し部分だけに壁と底を作り、結合前の形状を保ちます。';
 scope.type='checkbox';
 scope.id='cad-shell-extrusion-only';
 scopeLabel.append(scope,'直前の押し出し部分だけを中空にする');
 $('cad-fields').append(label,scopeLabel);
 $('cad-target').addEventListener('input',syncShellExtrusionScope);
 $('cad-direction').addEventListener('input',syncShellExtrusionScope);
 syncShellExtrusionScope();
}
function currentEdgeTreatmentSpec(spec){
 const reduced=filletRadiusTool?.applySelection(spec);if(reduced&&reduced!==spec)return reduced;
 const saved=recoveredMachining?.spec;
 if(saved?.type===spec.type&&saved.target===spec.target){
  const references={};
  for(const key of ['targets','edges','face','edgePoint'])if(saved[key]!==undefined)references[key]=clone(saved[key]);
  return {...spec,...references};
 }
 return edgeTreatmentSpec(spec,{bodyIds:[...selectedBodies],faces:selectedFaces,edges:selectedEdge?edgeFilletReferences(selectedEdges):[],face:selectedFace,allBodies:!!$('cad-selection-all')?.checked});}
function renderEdgeTreatmentScope(){
 filletRadiusTool?.render();
 $('cad-body-scope')?.remove();const target=$('cad-target');if(!target)return;target.onchange=null;const targetRow=target.closest('label');target.disabled=false;targetRow.hidden=false;
 const ids=edgeTreatmentBodyIds({bodyIds:[...selectedBodies],faces:selectedFaces}).filter(id=>meshes.has(id));if(selectedEdge||ids.length<2)return;
 const panel=document.createElement('section');panel.id='cad-body-scope';panel.style.cssText='border:1px solid #6098af;border-radius:6px;padding:10px';panel.dataset.bodyIds=JSON.stringify(ids);
 const label=document.createElement('label');label.style.cssText='flex-direction:row;align-items:center';const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.id='cad-selection-all';checkbox.checked=true;checkbox.style.width='auto';label.append(checkbox,document.createTextNode('選択した '+ids.length+' ボディすべての辺に適用'));const status=document.createElement('p');status.id='cad-body-scope-status';status.setAttribute('role','status');status.style.cssText='font-size:13px;line-height:1.6;margin:8px 0 0';panel.append(label,status);$('cad-fields').prepend(panel);
 function sync(){target.disabled=checkbox.checked;targetRow.hidden=checkbox.checked;status.textContent=checkbox.checked?'対象 '+ids.length+' ボディ：'+ids.map(bodyDisplayName).join('、'):'対象 1 ボディ：'+bodyDisplayName(target.value);}
 checkbox.addEventListener('input',sync);checkbox.addEventListener('change',sync);target.onchange=sync;sync();
}
function renderCommand(){if($('cad-command').value==='organic'){$('tools-dialog').close();$('cad-command').value='fillet';openOrganicTool();return true;}if($('cad-command').value==='reinforcementRibSupport'){$('tools-dialog').close();$('cad-command').value='fillet';openReinforcementRib();return true;}if($('cad-command').value==='tSlotFrame'){$('tools-dialog').close();openTSlotFrame();return true;}filletRadiusTool?.resetSelection();if($('cad-command').value==='form'){$('cad-command').value='loft';if($('tools-dialog').open)$('tools-dialog').close();openFormTool();return true;}dimensionBindings.delete('thickness');dimensionBindings.delete('cutClearance');dimensionBindings.delete('fillet.radius');recoveredMachining=null;if(circularEditState&&$('cad-command').value!=='circular')clearCircularEdit();mirrorGridAxis?.clear();$('cad-apply').disabled=false;printQuality?.close();cancelMachiningPreview(true);clearSplitPreview();clearLoftHighlights();const type=$('cad-command').value;if(['storageTray','dovetail','offsetHinge','motionSetup','ratchet'].includes(type)){$('tools-dialog').close();openPartWorkshop(type);return;}if(type==='honeycomb'){$('tools-dialog').close();openHoneycomb();return;}if(type==='cylinderHinge'){$('tools-dialog').close();openCylinderHinge();return;}if(type==='ballJoint'){$('tools-dialog').close();openBallJoint();return;}if(type==='bossJoint'){$('tools-dialog').close();openBossJoint();return;}$('cad-help').textContent=commandHelp[type];$('cad-error').textContent='';$('tools-dialog').classList.toggle('thread-dialog',type==='thread');$('tools-dialog').classList.toggle('coil-joint-dialog',type==='coilJoint');$('tools-dialog').querySelector('h2').textContent=type==='thread'?'ねじ':'全コマンド';$('cad-apply').textContent=(editingPipeId&&type==='pipe')||(editingEncloseId&&type==='enclose')||(editingCoilJointId&&type==='coilJoint')||(editingShellId&&type==='shell')||(editingCircularId&&type==='circular')?'変更を適用':type==='thread'?'OK':'実行';if(type==='thread')$('cad-help').textContent='選択した円筒面に、実際のねじ山を作成します。';$('cad-fields').replaceChildren();if(type==='svgWrap'||type==='surfacePattern'||type==='imageRelief'){$('tools-dialog').close();openSvgWrap(type==='surfacePattern'?'generated':type==='imageRelief'?'image':'svg');return;}if(type==='revolve'){renderRevolve();return;}if(type==='thread'){const surface=editingThread?.surface||selectedThreadSurface();renderThreadDialog(surface);if(editingThread)restoreThreadEdit(editingThread);if(!surface){const create=document.createElement('button');create.type='button';create.id='thread-create-standalone';create.textContent='ねじを新規作成';create.onclick=()=>openFreeScrew();$('cad-fields').prepend(create);}return;}for(const [key,value] of Object.entries(schemas[type])){const label=document.createElement('label');label.textContent=type==='chamfer'&&key==='distance'?fieldNames.chamferDistance:type==='enclose'&&key==='thickness'?'囲みの厚み (mm)':type==='trimSurface'&&key==='target'?'切り取るボディ':type==='sphere'&&['x','y','z'].includes(key)?'中心'+key.toUpperCase()+' (mm)':fieldNames[key];let input;if(value==='body'||value==='sketch'||Array.isArray(value)){input=document.createElement('select');const choices=value==='sketch'?pipeSketchSources().map(f=>[f.id,pipePathLabel(f)]):value==='body'?[...(type==='circular'?circularBodies():meshes).keys()].map(id=>[id,bodyDisplayName(id)]):value.map(x=>[x,x==='FACE'?'選択したソリッドの面':x==='LINE'?'選択した直線・辺':x==='GRID'?'グリッド線を1クリック':x==='POINTS'?'グリッド上の2点':x==='SELECTED'?(type==='circular'?'選択した中心':'選択した平面'):x==='ORIGIN'?'原点':x==='NORMAL'?'中心の平面に垂直':x]);if(['offset','split'].includes(type)&&key==='plane')for(const f of features.filter(f=>f.kind==='plane'))choices.push([f.id,f.name+' / '+fmt(f.offset)+' mm']);for(const [val,text] of choices){const opt=new Option(text,val);input.add(opt);}if(value==='body'&&(selectedFace?.bodyId||selectedBody))input.value=selectedFace?.bodyId||selectedBody;if(value==='body'&&['circular','rectangular'].includes(type)){for(const f of features.filter(f=>f.kind==='sketch'))input.add(new Option('スケッチ：'+f.name,f.id));if(features.some(f=>f.id===selected&&f.kind==='sketch'))input.value=selected;label.textContent='対象（ボディ／スケッチ）';}}else{input=document.createElement('input');input.type='number';input.step='any';input.value=value;input.required=true;input.min=['count','count2','turns'].includes(key)?1:['radius','wire','pitch','thickness'].includes(key)?.1:-10000;if(type==='chamfer'&&key==='distance')input.min=.01;if(type==='offset'&&key.startsWith('planeAngle'))input.min=-360;input.max=type==='offset'&&key.startsWith('planeAngle')?360:['count','count2'].includes(key)?20:key==='turns'?30:10000;}if(['offset','split'].includes(type)&&key==='plane'&&!selectedFace)input.value=['XY','XZ','YZ'].includes($('plane').value)?$('plane').value:'XY';if(type==='circular'&&!patternCenter&&key==='center')input.value='ORIGIN';if(type==='circular'&&(!patternCenter||['midpoint','intersection'].includes(patternCenter.kind))&&key==='axis')input.value='Z';input.id='cad-'+key;label.append(input);$('cad-fields').append(label);}if(['circular','rectangular'].includes(type)){const update=()=>{const sketch=features.some(f=>f.id===$('cad-target').value&&f.kind==='sketch');$('cad-operation').disabled=sketch;$('cad-operation').closest('label').hidden=sketch;if(sketch&&['新規かつ切り取り','切り取りのみ'].includes($('cad-operation').value))$('cad-operation').value='新規ボディ';};$('cad-target').addEventListener('change',update);update();}if(type==='coil'&&selectedEdge?.circle){const c=selectedEdge.circle;for(const [key,value] of Object.entries({radius:c.radius,x:c.center[0],y:c.center[1],z:c.center[2]})){$('cad-'+key).value=value;$('cad-'+key).disabled=true;}$('cad-help').textContent='選択円周が開始位置（0）です。円筒がある側を＋として作成し、自動で円筒に結合します。線材が0よりマイナス側へ出ないよう、開始位置を調整します。';}if(type==='mirror'){renderSketchMirrorFields();if(!mirrorSketchSources().length&&selectedFace)$('cad-plane').value='FACE';else if(!mirrorSketchSources().length&&(selectedEdge||selectedSketchSegments.size))$('cad-plane').value='LINE';if(!mirrorSketchSources().length)$('cad-help').textContent='水色がミラーのコピー先です。対象をチェックで複数選択できます。ミラー＋結合は元とコピーをペアごとに結合し、一体化できない場合は別ボディで残します。基準面は共通です。';}if(type==='join'){const ids=joinSelectedIds();const button=document.createElement('button');button.type='button';button.id='join-selected';button.textContent='選択中の '+ids.length+' ボディに一括実行';button.disabled=ids.length<2;button.onclick=()=>{joinAll=true;$('tools-form').requestSubmit();};$('cad-fields').append(button);renderJoinClearanceOptions();bindJoinBodyFields($('cad-target'),$('cad-other'));}if(type==='loft'){loftSections=chosenRegion?[{key:chosenRegion.id,region:clone(chosenRegion),name:(chosenRegion.overlapSource?partitionLabel(chosenRegion):'スケッチ領域')+' / '+fmt(chosenRegion.area)+' mm²'}]:[];$('cad-help').textContent='つなぐ面を画面で順にクリックしてください。スケッチ領域とソリッドの平面を選べます。同じ面を再クリックすると解除します。';renderLoftSelection();}if(['fillet','chamfer'].includes(type))renderEdgeTreatmentScope();if(type==='pipe'){const id=[...selectedSketchSegments.keys()][0]||selected;const path=pipeSketchSources().find(f=>pipePathIncludes(f,id));if(path)$('cad-path').value=path.id;if($('tools-dialog').open)selectPipePath();}if(type==='trimSurface'){trimWall=selectedSurface?{bodyId:selectedSurface.bodyId,point:[...selectedSurface.point],normal:selectedFaces.at(-1)?.normal||(selectedFace?basisFor(selectedFace).n.toArray():undefined)}:null;const status=document.createElement('p');status.id='trim-wall-status';status.setAttribute('role','status');$('cad-fields').append(status);trimWallStatus();updateTrimArrow();}if(type==='rectangular')rectangularPatternTool?.render();if(type==='circular')circularPatternTool?.render();if(type==='sketchOffset')renderSketchOffsetOptions();if(type==='coilJoint')renderCoilJointOptions();if(type==='enclose')renderEncloseOptions();if(type==='shell')renderShellOpening();if(type==='pull')renderThreadPullOptions(features,[...meshes.keys()],selectedBody||selectedFace?.bodyId,!selectedFaces.some(f=>f.plane)&&!selectedFace,bodyDisplayName);}
$('advanced-tools').onclick=()=>{editingShellId=null;editingEncloseId=null;editingPipeId=null;editingCoilJointId=null;$('cad-command').disabled=false;finishSketch(false);if(renderCommand()===true)return;if(!['bossJoint','ballJoint','cylinderHinge'].includes($('cad-command').value))openToolsDialog();};$('cad-command').onchange=()=>{if(openScrewIfUnselected($('cad-command').value))return;renderCommand();const input=$('cad-fields').querySelector('input[type=number]:not(:disabled)');if(input){input.focus();input.select();}};$('tools-close').onclick=()=>{clearTrimArrow();$('tools-dialog').close();};$('cad-cancel').onclick=()=>{clearTrimArrow();$('tools-dialog').close();};
$('tools-form').onsubmit=async e=>{e.preventDefault();if($('cad-apply').disabled)return;const type=$('cad-command').value,spec={type,id:crypto.randomUUID()},originalFeatures=features;for(const [key,value] of Object.entries(schemas[type]))spec[key]=value==='body'||value==='sketch'||Array.isArray(value)?$('cad-'+key).value:Number($('cad-'+key).value);try{if(type==='rectangular')Object.assign(spec,rectangularPatternTool.spec());if(type==='mirror'&&await applySketchMirror())return;if(type==='coilJoint'){
 Object.assign(spec,coilJointExtraSpec());if(editingCoilJointId){
  const original=features,index=features.findIndex(f=>f.id===editingCoilJointId);if(index<0)throw Error('編集する接合部が見つかりません');spec.id=features[index].spec.id||editingCoilJointId;const next=copyHistoryForEdit(features);next[index]={...next[index],spec};
  cancelMachiningPreview();$('cad-apply').disabled=true;$('cad-error').textContent='接合部と後続工程を再計算しています…';pendingKernelCancel=()=>machiningPreviewClient.reset();const result=await machiningPreviewClient.run(next,{type:'replay',before:original,start:index},{onProgress:coilJointProgress});if(features!==original)throw Error('モデルが変更されました。もう一度編集してください');pendingKernelCancel=null;await checkDesignChange(result.features,namedDimensions,()=>$('tools-dialog').open);setProject(result.features);selected=null;stage='model';syncFields();$('tools-dialog').close();notify('本体と蓋のコイル接合を更新しました');return;
 }
}
 if(type==='enclose'){Object.assign(spec,encloseExtraSpec());spec.faces=clone(enclosureFaces);if(editingEncloseId){await applyMachiningEdit(spec,editingEncloseId,'囲みと後続工程を更新しました');return;}}if(type==='trimSurface'){if(!trimWall)throw Error('基準にする面をクリックしてください');spec.faces=[clone(trimWall)];}if(type==='pipe'){const path=pipeSketchSources().find(f=>f.id===spec.path);if(!path)throw Error('経路にするスケッチを選択してください');spec.pathFeature=clone(path);if(editingPipeId){await applyMachiningEdit(spec,editingPipeId,'パイプと後続工程を更新しました');return;}}if(type==='revolve'){
 Object.assign(spec,revolveSpec());
 if(editingRevolve){
  ++revolveRevision;clearTimeout(revolveTimer);clearRevolvePreview();
  $('cad-fields').inert=true;
  try{await applyMachiningEdit(spec,editingRevolve.id,'回転と後続工程を更新しました');}
  finally{$('cad-fields').inert=false;}
  return;
 }
 }if(type==='coil'&&selectedEdge?.circle){spec.target=selectedEdge.bodyId;spec.rim={center:[...selectedEdge.circle.center],radius:selectedEdge.circle.radius};}if(type==='shell'){readShellOpening(spec);if(!spec.faces.length)throw Error('開口にする面を先に選択してください');if(spec.faces.some(f=>f.bodyId&&f.bodyId!==spec.target))throw Error('同じ対象ボディの開口面を選択してください');if(editingShellId){await applyMachiningEdit(spec);return;}}if(type==='join'&&joinAll){joinAll=false;const ids=joinSelectedIds();if(ids.length<2)throw Error('2つ以上のボディを選択してください');if(!ids.includes(spec.target))spec.target=ids[0];spec.others=ids.filter(id=>id!==spec.target);}if(type==='pull')Object.assign(spec,pullCommandOptions());if(['count','count2','turns'].some(k=>k in spec&&!Number.isInteger(spec[k])))throw Error('個数・巻き数は整数で指定してください');if((spec.count||1)*(spec.count2||1)>60)throw Error('一度の複製は60個以内にしてください');if(type==='pull'&&!spec.allThreadFaces&&!selectedFaces.length){if(!selectedFace)throw Error('先にソリッドの平面をクリックしてください');$('tools-dialog').close();beginExtrusion('solid');displayDepth(spec.distance);$('operation').value=spec.distance<0?'cut':'join';syncFields();return;}if(type==='split'&&!['XY','XZ','YZ'].includes(spec.plane)){const base=spec.plane==='SELECTED'?selectedFace:features.find(f=>f.kind==='plane'&&f.id===spec.plane);if(!base)throw Error('分割に使用する平面を先に選択してください');const b=basisFor(base);spec.splitFrame={u:b.u.toArray(),v:b.v.toArray(),n:b.n.toArray()};spec.offset+=base.offset;}if(type==='offset'){const state=offsetPlaneState();if(!state)throw Error('基準にする平面を選択してください');const planeFeature=offsetPlaneFeature(spec.id,state);validateFeature(planeFeature);offsetPlanePreview?.clear();setProject([...features,planeFeature]);selectedFace=planeFeature;$('tools-dialog').close();startFeature('line','thin');$('draw').click();notify('オフセット平面でスケッチを開始しました');return;}if(type==='spline'){$('tools-dialog').close();startFeature('spline','solid');$('draw').click();return;}if(['fillet','chamfer'].includes(type))Object.assign(spec,currentEdgeTreatmentSpec(spec));if(type==='fillet'&&!spec.edges?.length&&!spec.face&&!spec.edgePoint)spec.partialMode='offer';if(type==='thread'){
  if(editingThread){
   if(features!==editingThread.history||solidActionUnavailable(editingThread.spec.target))
    throw Error('対象部品が変更されました。ねじを選び直してください');
   const next=changedThreadSpec(editingThread,threadDialogSpec(editingThread.surface));
   await applyMachiningEdit(next,editingThread.id,'ねじと後続工程を更新しました');return;
  }
  Object.assign(spec,threadDialogSpec(selectedThreadSurface()));
 }
 if(type==='sketchOffset'){applySketchOffset(spec);return;}if(type==='circular'){Object.assign(spec,patternSpec());if(editingCircularId){await applyMachiningEdit(spec,editingCircularId,'円形状パターンと後続工程を更新しました');return;}}if(['circular','rectangular'].includes(type)){const source=features.find(f=>f.id===spec.target&&f.kind==='sketch');if(source){const copies=patternSketch(source,spec);setProject([...features,...copies]);selected=null;stage='model';syncFields();$('tools-dialog').close();notify('スケッチのパターンを作成しました');return;}}if(type==='mirror'){spec.targets=solidMirrorTargets();if(!spec.targets.length)throw Error('ミラーするボディを1個以上選択してください');spec.target=spec.targets[0];if(['FACE','LINE','GRID','POINTS'].includes(spec.plane))Object.assign(spec,dialogMirrorPlane(spec.plane));}if(type==='loft')spec.sections=loftSections.map(s=>clone(s.region));const dimensionLinks=machiningDimensionLinks(spec);const cached=(type==='revolve'?revolveResultCache:machiningResultCache).get(features,spec);
 if(e.submitter?.id==='cad-background'){
  designDesk.queue({name:$('cad-command').selectedOptions[0].textContent,spec,dimensionLinks,cached});
  return;
 }
 // The closed coil solids live in the preview worker even for a simple sketch
 // with no transferable BREP. Queue OK behind its preview so the native cache
 // can compare the resolved geometry. Cancel still resets the whole job.
 const coilCommit=type==='coilJoint';cancelMachiningPreview(!coilCommit);$('cad-apply').disabled=true;$('cad-error').textContent=cached?'確認済みの形状を適用しています…':'形状を計算中… 初回はCADエンジンを読み込みます';const commitClient=coilCommit||machiningPreviewClient.canCommitPreview(features,spec)?machiningPreviewClient:kernelClient;
 pendingKernelCancel=()=>commitClient.reset();const result=cached||await commitClient.run(features,spec,{onProgress:progress=>{if(type==='coilJoint')coilJointProgress(progress);else if(['join','fillet','chamfer','thread'].includes(type)&&$('tools-dialog').open&&$('cad-command').value===type&&$('cad-apply').disabled)$('cad-error').textContent=(progress.stage||'結合を計算中…')+' ／ キャンセルで中止できます';}});host.dataset.machiningCacheApplied=String(!!cached);pendingKernelCancel=null;if(type==='join'&&spec.combineMode==='結合'){displayMachiningPreview(result,spec,originalFeatures);const accepted=await joinPreviewView.confirm(result,spec,()=>features===originalFeatures&&$('tools-dialog').open&&$('cad-command').value==='join');if(!accepted){$('cad-error').textContent='確定していません。位置や対象を調整できます';return;}if(result.analysis?.connectionCheck?.bodies.some(b=>b.count>1))result.analysis.connectionCheck.userAcceptedDisconnected=true;cancelMachiningPreview();}if(type==='fillet'&&result.analysis?.partialFillet){const accepted=await confirmPartialFillet(result,spec,{scene,meshes,host,toolsDialog:$('tools-dialog'),fields:$('cad-fields'),isCurrent:()=>features===originalFeatures&&$('tools-dialog').open});if(!accepted){if(features===originalFeatures&&$('tools-dialog').open)machiningResultCache.store(features,spec,result);$('cad-error').textContent='適用をキャンセルしました。元のボディは変更していません';return;}const confirmed=acceptedFilletSpec(spec,result.analysis.partialFillet);for(const key of Object.keys(spec))delete spec[key];Object.assign(spec,confirmed);}if(type==='mirror'&&(features!==originalFeatures||!$('tools-dialog').open))throw Error('操作が変更されました。もう一度実行してください');if(type==='mirror'&&result.analysis?.mirrorPlane){Object.assign(spec,result.analysis.mirrorPlane);delete spec.mirrorFace;}if(type==='fillet')delete spec.partialMode;const f={kind:'cadop',id:spec.id,name:$('cad-command').selectedOptions[0].textContent,spec,...result,...(machiningDimensionLinks(spec)?{dimensionLinks:machiningDimensionLinks(spec)}:{})};const after=[...(type==='shell'?hideShellProfiles(features,spec.target):features),f];await checkDesignChange(after,namedDimensions,()=>$('tools-dialog').open);setProject(after);selectedFace=null;chosenRegion=null;selected=null;stage='model';syncFields();$('tools-dialog').close();fit();notify(f.name+'を作成しました');}catch(err){$('cad-error').textContent=appErrorMessage(err);designDesk?.rescue(type,err);}finally{pendingKernelCancel=null;$('cad-apply').disabled=false;}};

$('tools-dialog').addEventListener('close',()=>{pendingKernelCancel?.();});

function extrusionAnchor(){const f=current(),normal=basisFor(f).n;let base;if(f.profile==='region'&&f.region){const r=f.region;const box=new THREE.Box2().setFromPoints(r.outer.map(p=>new THREE.Vector2(...p))),c=box.getCenter(new THREE.Vector2());base=worldPoint(r,[c.x,c.y]);}else base=new THREE.Vector3(f.x,f.y,f.z);return {base,normal,depth:$('extrusion-direction').value==='symmetric'?Math.abs(depthValue()):depthValue()};}
let offsetPlaneBoundsCache=null;
function offsetPlaneState(){
 if(!$('tools-dialog').open||$('cad-command').value!=='offset')return null;
 const name=$('cad-plane')?.value,source=name==='SELECTED'?selectedFace:['XY','XZ','YZ'].includes(name)?{plane:name,offset:0}:features.find(f=>f.kind==='plane'&&f.id===name);
 if(!source)throw Error('基準にする平面を選択してください');
 const distance=$('cad-offset').value.trim()===''?NaN:Number($('cad-offset').value),angles=['X','Y','Z'].map(axis=>{const input=$('cad-planeAngle'+axis);return !input||input.value.trim()===''?NaN:Number(input.value);});
 const sourceKey=JSON.stringify([name,source.offset,source.frame,source.anchor,source.outer,selectedBody]);
 if(!offsetPlaneBoundsCache||offsetPlaneBoundsCache.features!==features||offsetPlaneBoundsCache.key!==sourceKey){
  const box=new THREE.Box3(),target=meshes.get(source.bodyId||selectedBody);
  for(const mesh of target?[target]:[...meshes.values()].filter(m=>m.visible))box.union(new THREE.Box3().setFromObject(mesh));
  const basis=basisFor(source);let center=null,width=120,height=120;
  if(source.outer?.length){const min=[Infinity,Infinity],max=[-Infinity,-Infinity];for(const point of source.outer)for(let i=0;i<2;i++){min[i]=Math.min(min[i],point[i]);max[i]=Math.max(max[i],point[i]);}center=basis.u.clone().multiplyScalar((min[0]+max[0])/2).addScaledVector(basis.v,(min[1]+max[1])/2).addScaledVector(basis.n,source.offset);width=Math.max(20,(max[0]-min[0])*1.2);height=Math.max(20,(max[1]-min[1])*1.2);}
  else if(!box.isEmpty()){center=source.anchor?new THREE.Vector3(...source.anchor):box.getCenter(new THREE.Vector3());const size=box.getSize(new THREE.Vector3());width=height=Math.max(30,size.length()*1.15);}
  offsetPlaneBoundsCache={features,key:sourceKey,center,width,height};
 }
 const {center,width,height}=offsetPlaneBoundsCache;return {...offsetPlanePlacement(source,distance,angles,center),width,height};
}
offsetPlanePreview=createOffsetPlanePreview({scene,camera,canvas:renderer.domElement,host,controls,measurement:$('measurement'),getState:offsetPlaneState,setValues:values=>{
 if(values.distance!==undefined)$('cad-offset').value=Number(values.distance.toFixed(4));
 if(values.angles)for(const [i,axis]of ['X','Y','Z'].entries())$('cad-planeAngle'+axis).value=Number(values.angles[i].toFixed(4));
 $('cad-error').textContent='';
},getSnap:()=>({enabled:$('snap-enabled').checked,step:gridStep}),onError:error=>{$('cad-error').textContent=error.message;}});
$('tools-dialog').addEventListener('close',()=>offsetPlanePreview.clear());
$('cad-command').addEventListener('change',()=>offsetPlanePreview.clear());
$('cad-fields').addEventListener('input',()=>offsetPlanePreview.update());
function screenPoint(p){const q=p.clone().project(camera);return {x:(q.x+1)*host.clientWidth/2,y:(1-q.y)*host.clientHeight/2,z:q.z};}
// The split and enclosure tools share the same screen-space handle. The
// enclosure seam is an absolute XY/XZ/YZ coordinate, with no base offset.
const splitPlaneHit=document.createElementNS('http://www.w3.org/2000/svg','path');
splitPlaneHit.id='enclose-split-edge';
splitPlaneHit.setAttribute('fill','none');splitPlaneHit.setAttribute('stroke','transparent');
splitPlaneHit.setAttribute('stroke-width','16');
splitPlaneHit.style.cssText='pointer-events:stroke;cursor:grab;touch-action:none';
$('split-guide').append(splitPlaneHit);
function splitOffsetInput(){
 const type=$('cad-command').value;
 return type==='split'?$('cad-offset'):type==='enclose'?$('cad-splitOffset'):null;
}
function writeSplitPosition(value){
 const input=splitOffsetInput();
 if(!input||!Number.isFinite(value)||input.valueAsNumber===value)return;
 input.value=String(value);
 input.dispatchEvent(new Event('input',{bubbles:true}));
}
const splitControls=installSplitControls({
 host,panel:$('split-distance'),handle:$('split-offset-handle'),dialog:$('tools-dialog'),
 getStep:()=>$('snap-enabled').checked?gridStep:0,write:writeSplitPosition
});
function setSplitControlsVisible(visible){
 // Unlike HTML controls, an SVG can retain its hidden attribute after .hidden=false.
 const guide=$('split-guide'),hidden=!visible;
 guide.toggleAttribute('hidden',hidden);
 for(const el of [guide,$('split-offset-handle'),$('split-distance')])if(el.hidden!==hidden)el.hidden=hidden;
}
function clearSplitPreview(){
 if(splitDrag){
  controls.enabled=splitDrag.enabled;
  splitDrag=null;
  const handle=$('split-offset-handle');
  if(handle.hasPointerCapture?.(handle._splitPointerId))handle.releasePointerCapture(handle._splitPointerId);
 }
 if(splitPreviewPlane){disposeObject(splitPreviewPlane);splitPreviewPlane=null;}
 splitPreviewKey='';splitStateCache=null;splitStateKey='';
 splitControls.reset();setSplitControlsVisible(false);
 delete host.dataset.splitPreview;
}
function splitPreviewState(){
 if(!$('tools-dialog').open)return null;
 const offsetInput=splitOffsetInput();if(!offsetInput)return null;
 const enclose=offsetInput.id==='cad-splitOffset';
 const plane=$(enclose?'cad-enclosureSplit':'cad-plane')?.value;
 if(!plane||enclose&&(enclosurePicking||!['XY','XZ','YZ'].includes(plane)))return null;
 const target=$('cad-target')?.value,mesh=meshes.get(target);if(!mesh)return null;
 const relative=offsetInput.valueAsNumber;
 if(!Number.isFinite(relative))return splitStateCache?.offsetInput===offsetInput&&splitStateCache.plane===plane&&splitStateCache.target===target?splitStateCache:null;
 const source=['XY','XZ','YZ'].includes(plane)?{plane,offset:0}:plane==='SELECTED'?selectedFace:features.find(f=>f.kind==='plane'&&f.id===plane);
 if(!source)return null;
 const rim=enclose?Math.max(0,Number($('cad-thickness')?.value)||0)+Math.max(0,Number($('cad-clearance')?.value)||0):0;
 const stateKey=JSON.stringify([enclose,target,mesh.geometry.uuid,plane,relative,source.offset,source.frame,rim]);
 if(splitStateCache?.offsetInput===offsetInput&&splitStateKey===stateKey)return splitStateCache;
 const basis=basisFor(source),baseOffset=Number(source.offset)||0,absoluteOffset=baseOffset+relative,box=new THREE.Box3().setFromObject(mesh);
 if(box.isEmpty())return null;
 const u=basis.u,v=basis.v,n=basis.n;
 let minU=Infinity,maxU=-Infinity,minV=Infinity,maxV=-Infinity;
 for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
  const point=new THREE.Vector3(x,y,z),pu=point.dot(u),pv=point.dot(v);
  minU=Math.min(minU,pu);maxU=Math.max(maxU,pu);minV=Math.min(minV,pv);maxV=Math.max(maxV,pv);
 }
 const padU=rim+Math.max((maxU-minU)*.12,1),padV=rim+Math.max((maxV-minV)*.12,1);
 minU-=padU;maxU+=padU;minV-=padV;maxV+=padV;
 const midU=(minU+maxU)/2,midV=(minV+maxV)/2,planarCenter=u.clone().multiplyScalar(midU).addScaledVector(v,midV);
 const start=planarCenter.clone().addScaledVector(n,baseOffset),end=planarCenter.clone().addScaledVector(n,absoluteOffset);
 // Moving the plane should never rescan a large part's vertices.
 const limits=splitStateCache?.mesh===mesh&&splitStateCache.basis.n.equals(n)?splitStateCache.limits:projectedLimits(mesh,n);
 splitStateKey=stateKey;
 splitStateCache={enclose,offsetInput,plane,target,mesh,limits,baseOffset,rim,basis,relative,absoluteOffset,minU,maxU,minV,maxV,start,end,key:stateKey};
 return splitStateCache;
}
function makeSplitPreviewPlane(state){
 const {basis,absoluteOffset,minU,maxU,minV,maxV}=state,{u,v,n}=basis;
 const point=(a,b)=>u.clone().multiplyScalar(a).addScaledVector(v,b).addScaledVector(n,absoluteOffset);
 const corners=[point(minU,minV),point(maxU,minV),point(maxU,maxV),point(minU,maxV)];
 const group=new THREE.Group(),geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(corners.flatMap(p=>p.toArray()),3));
 geometry.setIndex([0,1,2,0,2,3]);geometry.computeVertexNormals();
 const face=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:0x11a4ca,transparent:true,opacity:state.enclose?.09:.26,side:THREE.DoubleSide,depthTest:false,depthWrite:false}));
 face.renderOrder=12;group.add(face);
 const outline=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(corners),new THREE.LineBasicMaterial({color:0x057da3,depthTest:false,transparent:true,opacity:.95}));
 outline.renderOrder=13;group.add(outline);
 const midU=(minU+maxU)/2,midV=(minV+maxV)/2;
 const cross=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([point(minU,midV),point(maxU,midV),point(midU,minV),point(midU,maxV)]),new THREE.LineBasicMaterial({color:0x067fa6,depthTest:false,transparent:true,opacity:.56}));
 cross.renderOrder=13;group.add(cross);
 group.userData.corners=corners;
 return group;
}
function updateSplitPreview(){
 const state=splitPreviewState();
 if(!state){if(splitPreviewPlane||!$('split-offset-handle').hidden)clearSplitPreview();return;}
 if(splitPreviewKey!==state.key){
  if(splitPreviewPlane)disposeObject(splitPreviewPlane);
  splitPreviewPlane=makeSplitPreviewPlane(state);scene.add(splitPreviewPlane);splitPreviewKey=state.key;
  const label=state.enclose?'分割平面の位置':'分離面のオフセット距離';
  $('split-distance').querySelector('label').textContent=label;
  $('split-viewport-offset').setAttribute('aria-label',state.enclose?'画面上の分割平面の位置':'画面上の分離面オフセット距離');
  $('split-offset-handle').title=label+'を変更。Shiftで細かく、Altで吸着を一時解除、Escでドラッグを取り消し';
  $('split-offset-handle').setAttribute('aria-label',state.enclose?'分割平面の位置をドラッグ':'分離平面の位置をドラッグ');
 }
 host.dataset.splitPreview='true';
 setSplitControlsVisible(true);
 // Only the rim intercepts pointer events. The face interior stays available for selection and orbit.
 const outline=splitPreviewPlane.userData.corners.map(screenPoint);
 const d=outline.map((p,i)=>(i?'L':'M')+p.x.toFixed(2)+' '+p.y.toFixed(2)).join('')+'Z';
 if(splitPlaneHit.getAttribute('d')!==d)splitPlaneHit.setAttribute('d',d);
 const start=screenPoint(state.start),end=screenPoint(state.end),normalTip=screenPoint(state.end.clone().add(state.basis.n));
 const x=Math.max(20,Math.min(host.clientWidth-20,end.x)),y=Math.max(20,Math.min(host.clientHeight-20,end.y));
 const handle=$('split-offset-handle');handle.style.left=x+'px';handle.style.top=y+'px';
 const dx=normalTip.x-end.x,dy=normalTip.y-end.y,angle=Math.hypot(dx,dy)<.1?0:Math.atan2(dy,dx)*180/Math.PI+90;
 handle.style.transform='translate(-50%,-50%) rotate('+angle+'deg)';
 splitControls.update(state,x,y,splitDrag,outline);
 const guide=$('split-guide-line');guide.setAttribute('x1',start.x);guide.setAttribute('y1',start.y);guide.setAttribute('x2',end.x);guide.setAttribute('y2',end.y);
}
$('split-viewport-offset').addEventListener('input',()=>{
 const offset=splitOffsetInput();if(!offset)return;
 offset.value=$('split-viewport-offset').value;offset.dispatchEvent(new Event('input',{bubbles:true}));
});
$('cad-fields').addEventListener('input',e=>{
 if(e.target===splitOffsetInput()){
  updateSplitPreview();
 }
});
function beginSplitDrag(e){
 if(e.button!==0||splitDrag)return;
 const state=splitPreviewState();if(!state)return;
 e.preventDefault();e.stopPropagation();document.activeElement?.blur();
 const p=screenPoint(state.end),q=screenPoint(state.end.clone().add(state.basis.n));
 let dx=q.x-p.x,dy=q.y-p.y;
 if(Math.hypot(dx,dy)<.1){dx=0;dy=-host.clientHeight/viewHeight();}
 splitDrag={id:e.pointerId,input:state.offsetInput,original:state.offsetInput.value,fine:e.shiftKey,free:e.altKey,x:e.clientX,y:e.clientY,offset:state.relative,dx,dy,enabled:controls.enabled};
 controls.enabled=false;
 const handle=$('split-offset-handle');handle._splitPointerId=e.pointerId;handle.setPointerCapture(e.pointerId);
}
$('split-offset-handle').addEventListener('pointerdown',beginSplitDrag);
splitPlaneHit.addEventListener('pointerdown',beginSplitDrag);
$('split-offset-handle').addEventListener('pointermove',e=>{
 const drag=splitDrag;if(!drag||drag.id!==e.pointerId)return;
 const delta=((e.clientX-drag.x)*drag.dx+(e.clientY-drag.y)*drag.dy)/(drag.dx*drag.dx+drag.dy*drag.dy);
 if(drag.input!==splitOffsetInput())return;
 drag.fine=e.shiftKey;drag.free=e.altKey;
 writeSplitPosition(dragPosition(drag.offset+delta,$('snap-enabled').checked?gridStep:0,e));
});
function endSplitDrag(e){
 if(!splitDrag||splitDrag.id!==e.pointerId)return;
 const drag=splitDrag;splitDrag=null;controls.enabled=drag.enabled;
 const handle=$('split-offset-handle');if(handle.hasPointerCapture(e.pointerId))handle.releasePointerCapture(e.pointerId);
 if(e.type!=='pointerup'&&drag.input===splitOffsetInput()&&drag.input.value!==drag.original){
  drag.input.value=drag.original;
  drag.input.dispatchEvent(new Event('input',{bubbles:true}));
 }
}
$('split-offset-handle').addEventListener('pointerup',endSplitDrag);
$('split-offset-handle').addEventListener('pointercancel',endSplitDrag);
$('split-offset-handle').addEventListener('lostpointercapture',endSplitDrag);

let taperControlPosition=null;
function updateTaperControl(anchor,rotation){
 const control=$('taper-control'),handle=$('taper-handle'),viewport=host.parentElement,displayAngle=Number($('taperAngle').value);let angle;try{angle=taperOptionsUI.nativeAngle();}catch{control.hidden=true;return;}if(!Number.isFinite(angle)){control.hidden=true;return;}
 const rect=viewport.getBoundingClientRect(),obstacles=[];
 if(!taperDrag){
  for(const el of viewport.querySelectorAll('#snap-controls,.view-cube,#reference-plane-control,.navigation,#measurement,.viewport-title,#extrude-handle,#extrude-distance,#extrude-operation-wheel')){if(el.hidden)continue;const r=el.getBoundingClientRect();if(r.width&&r.height)obstacles.push({left:r.left-rect.left,top:r.top-rect.top,right:r.right-rect.left,bottom:r.bottom-rect.top});}
  taperControlPosition=findPanelSpace({width:host.clientWidth,height:host.clientHeight,panelWidth:140,panelHeight:140,anchor,previous:taperControlPosition,obstacles,gap:6})||{x:Math.max(2,Math.min(host.clientWidth-142,anchor.x+35)),y:Math.max(2,Math.min(host.clientHeight-142,anchor.y-70))};
  control.style.left=taperControlPosition.x+'px';control.style.top=taperControlPosition.y+'px';
 }else rotation=taperDrag.rotation;
 control.dataset.rotation=String(rotation);
 const center={x:70,y:70},point=value=>taperArcPoint(center,48,value,rotation),from=point(-80),to=point(80),zero=point(0),knob=point(angle),arc=(start,end,sweep)=>'M '+start.x+' '+start.y+' A 48 48 0 0 '+sweep+' '+end.x+' '+end.y;
 $('taper-arc-track').setAttribute('d',arc(from,to,1));$('taper-arc-active').setAttribute('d',Math.abs(angle)<.001?'':arc(zero,knob,angle>0?1:0));
 const line=$('taper-arc-zero');for(const [name,value] of Object.entries({x1:70,y1:70,x2:zero.x,y2:zero.y}))line.setAttribute(name,value);
 handle.style.left=knob.x+'px';handle.style.top=knob.y+'px';const text=fmt(displayAngle)+'°';if($('taper-arc-value').textContent!==text)$('taper-arc-value').textContent=text;if(handle.getAttribute('aria-valuenow')!==String(displayAngle))handle.setAttribute('aria-valuenow',String(displayAngle));handle.setAttribute('aria-valuetext',($('taperReference').value==='base'?'底面から ':'押し出し方向から ')+text);
}
function setTaperAngle(value){const display=taperDisplayAngle(value,$('taperReference').value);if($('taperAngle').value.trim()!==''&&Number($('taperAngle').value)===display)return;$('viewport-taper-angle').value=String(display);$('viewport-taper-angle').dispatchEvent(new Event('input',{bubbles:true}));}
$('taper-handle').addEventListener('pointerdown',e=>{
 if(e.button!==0||taperDrag||extrusionBusy||$('apply').disabled)return;e.preventDefault();e.stopPropagation();document.activeElement?.blur();const r=$('taper-control').getBoundingClientRect();
 taperDrag={id:e.pointerId,center:{x:r.left+70,y:r.top+70},rotation:Number($('taper-control').dataset.rotation),angle:taperOptionsUI.nativeAngle(),enabled:controls.enabled};controls.enabled=false;$('taper-handle').setPointerCapture(e.pointerId);
});
$('taper-handle').addEventListener('pointermove',e=>{const d=taperDrag;if(!d||d.id!==e.pointerId)return;setTaperAngle(taperDragAngle({x:e.clientX,y:e.clientY},d.center,d.rotation,taperOptionsUI.nativeAngle(),{fine:e.shiftKey}));});
function endTaperDrag(e){const d=taperDrag;if(!d||d.id!==e.pointerId)return;controls.enabled=d.enabled;taperDrag=null;if($('taper-handle').hasPointerCapture(e.pointerId))$('taper-handle').releasePointerCapture(e.pointerId);}
for(const name of ['pointerup','pointercancel','lostpointercapture'])$('taper-handle').addEventListener(name,endTaperDrag);
$('taper-handle').addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)||extrusionBusy||$('apply').disabled)return;e.preventDefault();const sign=['ArrowRight','ArrowUp'].includes(e.key)?1:-1,base=$('taperReference').value==='base',limit=base?90:80,raw=e.key==='Home'?(base?90:0):Math.max(-limit,Math.min(limit,Number($('taperAngle').value)+sign*(e.shiftKey?.1:1))),display=base&&Math.abs(raw)<10?(raw<0?-10:10):raw;setTaperAngle(taperStoredAngle(Number(display.toFixed(1)),$('taperReference').value));
});
let extrusionOverlayPosition=null,extrusionOverlayDocked=false;
function clearExtrusionOverlayPosition(){
 extrusionOverlayPosition=null;extrusionOverlayDocked=false;taperControlPosition=null;
 const viewport=host.parentElement;delete viewport.dataset.extrusionDocked;viewport.style.removeProperty('--extrusion-dock-width');
}
function extrusionOverlayObstacles(){
 const objects=[...meshes.values(),...sketchGroup.children,...regionGroup.children.filter(o=>o.userData.region),...(preview?.children.flatMap(child=>child.userData.barrierRangePreview?child.children:[child])||[])];
 const obstacles=objects.map(o=>projectedBounds(o,camera,host.clientWidth,host.clientHeight)).filter(Boolean),viewport=host.parentElement.getBoundingClientRect();
 for(const element of host.parentElement.querySelectorAll('#snap-controls,.view-cube,#reference-plane-control,.navigation,#measurement,.viewport-title,#extrude-handle')){
  if(element.hidden)continue;const r=element.getBoundingClientRect();if(r.width&&r.height)obstacles.push({left:r.left-viewport.left,top:r.top-viewport.top,right:r.right-viewport.left,bottom:r.bottom-viewport.top});
 }
 return obstacles;
}
const extrusionReadout=createExtrusionReadout($('extrude-handle'));
function updateExtrusionOverlay(){
 const visible=stage==='extrusion'&&!pendingExtrude;
 for(const id of ['extrude-handle','extrude-distance','extrude-guide','extrude-operation-wheel','taper-control'])$(id).toggleAttribute('hidden',!visible);
 if(!visible){extrusionReadout.prepare('');extrusionBoundaryFeedback.clear();extrusionTipWheel.element.hidden=true;if(extrusionOverlayPosition||extrusionOverlayDocked)clearExtrusionOverlayPosition();return;}
 const throughAll=$('operation').value==='cut'&&$('through-all').checked;
 $('extrude-handle').hidden=$('grid-extent').checked||throughAll;syncViewportOperation();
 $('viewport-combine-label').hidden=selectedRegions.length<2||!!selected||$('operation').value!=='new'||!!gapFillControls.region;
 const a=extrusionAnchor();
 extrusionReadout.prepare(throughAll?'':depthDisplay(a.depth),$('extrusion-direction').value==='symmetric');
 if(!Number.isFinite(a.depth))return;
 const start=screenPoint($('extrusion-direction').value==='symmetric'?a.base.clone().addScaledVector(a.normal,-Math.abs(a.depth)):a.base),end=screenPoint(a.base.clone().addScaledVector(a.normal,a.depth)),direction=screenPoint(a.base.clone().addScaledVector(a.normal,a.depth+1));
 const axis=extrusionDragAxis(end,direction,host.clientHeight/viewHeight()),angle=extrusionArrowAngle(axis,a.depth);
 const x=Math.max(32,Math.min(host.clientWidth-32,end.x)),y=Math.max(36,Math.min(host.clientHeight-36,end.y));
 $('extrude-handle').style.left=x+'px';$('extrude-handle').style.top=y+'px';
 $('extrude-handle').style.transform='translate(-50%,-50%)';$('extrude-handle-arrow').style.transform='rotate('+angle+'deg)';
 const boundary=host.dataset.extrusionBoundarySnap?JSON.parse(host.dataset.extrusionBoundarySnap):null;const hint=boundary?'ソリッド境界に吸着：'+boundary.name+' ／ '+fmt(a.depth)+' mm':$('extrusion-direction').value==='symmetric'?'対称：ドラッグで両方向の距離を変更（片側 '+fmt(Math.abs(a.depth))+' mm）':$('extrude-handle').dataset.snapped==='true'?extrusionSnapStep(gridStep,extrusionDrag?.lastPointer?.shiftKey)+' mm 刻み：'+fmt(a.depth)+' mm':'クリックで確定・ドラッグで距離を変更'+($('snap-enabled').checked?'（1 mm 刻み・Shiftで0.1 mm）':'（自由）');if($('extrude-handle').title!==hint)$('extrude-handle').title=hint;
 const viewport=host.parentElement,panel=$('extrude-distance'),wheel=extrusionWheel.element,wheelHeight=wheel.offsetHeight;
 panel.style.maxHeight=Math.max(120,viewport.clientHeight-wheelHeight-24)+'px';
 const groupWidth=Math.max(panel.offsetWidth,wheel.offsetWidth),groupHeight=panel.offsetHeight+wheelHeight+8;
 if(panel.dataset.panelPosition!=='manual'){
  if(!extrusionOverlayDocked){
   extrusionOverlayPosition=findPanelSpace({width:viewport.clientWidth,height:viewport.clientHeight,panelWidth:groupWidth,panelHeight:groupHeight,anchor:{x,y},previous:extrusionOverlayPosition,obstacles:extrusionOverlayObstacles()});
   if(!extrusionOverlayPosition){extrusionOverlayDocked=true;viewport.dataset.extrusionDocked='true';viewport.style.setProperty('--extrusion-dock-width',(groupWidth+16)+'px');}
  }
  if(extrusionOverlayDocked)extrusionOverlayPosition={x:viewport.clientWidth-groupWidth-8,y:Math.max(8,(viewport.clientHeight-groupHeight)/2)};
  panel.style.left=(extrusionOverlayPosition.x+(groupWidth-panel.offsetWidth)/2)+'px';panel.style.top=(extrusionOverlayPosition.y+wheelHeight+8)+'px';
 }
 wheel.style.left=(panel.offsetLeft+(panel.offsetWidth-wheel.offsetWidth)/2)+'px';wheel.style.top=(panel.offsetTop-wheelHeight-8)+'px';
 updateTaperControl({x,y},angle);
 const tipWheel=extrusionTipWheel.element,rect=viewport.getBoundingClientRect(),obstacles=[...viewport.querySelectorAll('#extrude-distance,#extrude-operation-wheel,#taper-control,#snap-controls,.view-cube,#reference-plane-control,.navigation,#measurement,.viewport-title')].filter(el=>!el.hidden&&el.getClientRects().length&&getComputedStyle(el).display!=='none').map(el=>{const r=el.getBoundingClientRect();return {left:r.left-rect.left,top:r.top-rect.top,right:r.right-rect.left,bottom:r.bottom-rect.top};});
 const spot=extrusionTipWheelPosition({width:host.clientWidth,height:host.clientHeight,x,y,angle,size:104,obstacles});
 tipWheel.hidden=$('extrude-handle').hidden||!spot;
 if(spot&&!tipWheel.hidden){
  tipWheel.style.left=spot.x+'px';tipWheel.style.top=spot.y+'px';
  obstacles.push({left:spot.x,top:spot.y,right:spot.x+104,bottom:spot.y+104});
 }
 extrusionReadout.place({x,y,width:host.clientWidth,height:host.clientHeight,obstacles});
 if(document.activeElement!==$('viewport-taper-angle'))$('viewport-taper-angle').value=$('taperAngle').value;
 if(document.activeElement!==$('viewport-depth'))$('viewport-depth').value=depthDisplay(depthValue());
 const line=$('extrude-guide-line');line.setAttribute('x1',start.x);line.setAttribute('y1',start.y);line.setAttribute('x2',end.x);line.setAttribute('y2',end.y);
}
function setExtrusionDistance(value){const entered=Number(value);if($('extrusion-direction').value==='symmetric'&&value!==''&&Number.isFinite(entered))value=Math.abs(entered);const n=Number(value);if($('until-solid').checked&&contactDistanceLimit&&Math.sign(n)===Math.sign(contactDistanceLimit)&&Math.abs(n)>Math.abs(contactDistanceLimit))value=contactDistanceLimit;if(document.activeElement!==$('viewport-depth')||Number(value)!==entered)$('viewport-depth').value=depthDisplay(value);displayDepth(value);depthInputInternal=true;try{$('depth').dispatchEvent(new Event('input',{bubbles:true}));}finally{depthInputInternal=false;}$('viewport-depth-error').textContent=$('error').textContent;}
function formatDepthInputs(){const value=$('depth').value.trim()===''?'':depthValue();displayDepth(value);if(document.activeElement!==$('viewport-depth'))$('viewport-depth').value=depthDisplay(value);}
$('depth').addEventListener('blur',formatDepthInputs);
$('viewport-depth').addEventListener('blur',formatDepthInputs);
$('viewport-taper-angle').addEventListener('input',()=>{$('taperAngle').value=$('viewport-taper-angle').value;$('taperAngle').dispatchEvent(new Event('input',{bubbles:true}));});
$('viewport-taper-reset').onclick=()=>{$('viewport-taper-angle').value=$('taperReference').value==='base'?'90':'0';$('viewport-taper-angle').dispatchEvent(new Event('input',{bubbles:true}));};
$('viewport-depth').addEventListener('input',()=>setExtrusionDistance($('viewport-depth').value));
$('extrude-distance').onsubmit=async e=>{e.preventDefault();try{if(selected)await applyHistoryEdit();else await applyFeature();$('viewport-depth-error').textContent='';}catch(err){$('viewport-depth-error').textContent=appErrorMessage(err);}};
$('viewport-extrude-cancel').onclick=()=>$('cancel').click();
function startExtrusionDrag(e,{owner=$('extrude-handle'),depth,start,dragged=false}={}){
 if(stage!=='extrusion'||pendingExtrude||extrusionBusy||$('grid-extent').checked||($('operation').value==='cut'&&$('through-all').checked))return false;
 e.preventDefault();e.stopPropagation();contactAutoDepth=false;document.activeElement?.blur();
 const a=extrusionAnchor(),oblique=extrusionObliqueView(camera,controls.target,a.normal,a.base);
 if(oblique){const enabled=controls.enabled;camera.position.copy(oblique.position);camera.up.copy(oblique.up);camera.lookAt(oblique.target);resetViewControls(oblique.target,enabled);camera.updateMatrixWorld(true);$('view-label').textContent='押し出しが見える斜め視点';host.dataset.extrusionAutoView=oblique.style;host.dataset.extrusionAutoViewAngle=String(oblique.angle);updateExtrusionOverlay();}
 const end=a.base.clone().addScaledVector(a.normal,a.depth),p=screenPoint(end),q=screenPoint(end.clone().add(a.normal)),{dx,dy}=extrusionDragAxis(p,q,host.clientHeight/viewHeight());
 extrusionDrag={id:e.pointerId,x:start?.x??e.clientX,y:start?.y??e.clientY,depth:depth??a.depth,dx,dy,dragged,enabled:controls.enabled,owner,normal:a.normal,boundaries:null,snapFeatures:!selected&&selectedRegions.length>1?regionExtrusions(current(),selectedRegions,$('viewport-combine').value==='join'):[current()]};
 const drag=extrusionDrag,ready=[...new Set([...meshes.values()].filter(mesh=>mesh.geometry.userData.cadCoordinatePrecision===false).map(mesh=>mesh.userData.drawingCoordinatesReady).filter(Boolean))];
 if(ready.length)Promise.allSettled(ready).then(()=>{if(extrusionDrag!==drag)return;drag.boundaries=null;if(drag.lastPointer)moveExtrusionDrag(drag.lastPointer);});
 delete $('extrude-handle').dataset.snapped;delete $('extrude-handle').dataset.snapKind;extrusionBoundaryFeedback.clear();controls.enabled=false;owner.setPointerCapture(e.pointerId);return true;
}
function moveExtrusionDrag(e){
 const d=extrusionDrag;if(!d||e.pointerId!==d.id)return;d.lastPointer={pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY,shiftKey:e.shiftKey};
 if(!d.dragged){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<=4)return;d.dragged=true;}
 if(!d.boundaries){d.boundaries=extrusionBoundaryCandidates(d.snapFeatures,meshes);host.dataset.extrusionBoundaryCandidateCount=String(d.boundaries.length);}
 const delta=((e.clientX-d.x)*d.dx+(e.clientY-d.y)*d.dy)/(d.dx*d.dx+d.dy*d.dy),raw=d.depth+delta,options={snapEnabled:$('snap-enabled').checked,pixelsPerMm:Math.hypot(d.dx,d.dy)},result=extrusionBoundaryDistance(raw,d.boundaries,{...options,step:gridStep,fine:e.shiftKey}),boundary=result.boundary;
 if(depthValue()!==result.value)setExtrusionDistance(result.value);const snapped=result.snapped&&Math.abs(depthValue()-result.value)<1e-8;$('extrude-handle').dataset.snapped=String(snapped);$('extrude-handle').dataset.snapKind=snapped?(boundary?'boundary':'grid'):'';
 if(boundary&&snapped)extrusionBoundaryFeedback.show(boundary,d.normal,bodyDisplayName(boundary.bodyId));else extrusionBoundaryFeedback.clear();
}
$('extrude-handle').addEventListener('pointerdown',e=>{if(e.button===0)startExtrusionDrag(e);});
$('extrude-handle').addEventListener('pointermove',moveExtrusionDrag);
function confirmExtrusionArrow(){
 if(stage!=='extrusion'||pendingExtrude||extrusionBusy||$('apply').disabled)return;
 confirmVisibleForm();
}
function endExtrusionDrag(e){
 const drag=extrusionDrag;if(!drag||drag.id!==e.pointerId)return;
 const clicked=e.type==='pointerup'&&e.button===0&&!drag.dragged&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<=4;
 controls.enabled=drag.enabled;extrusionDrag=null;delete $('extrude-handle').dataset.snapped;delete $('extrude-handle').dataset.snapKind;extrusionBoundaryFeedback.clear();delete host.dataset.extrusionBoundaryCandidateCount;
 const owner=drag.owner||$('extrude-handle');if(owner.hasPointerCapture(e.pointerId))owner.releasePointerCapture(e.pointerId);
 if(clicked)confirmExtrusionArrow();else if(drag.dragged&&stage==='extrusion'&&$('barrier').checked&&!barrierPreviewUI.manual)updatePreview();
}
$('extrude-handle').addEventListener('pointerup',endExtrusionDrag);$('extrude-handle').addEventListener('pointercancel',endExtrusionDrag);$('extrude-handle').addEventListener('lostpointercapture',endExtrusionDrag);
// Pointer releases are handled above; native keyboard/assistive clicks have detail 0.
$('extrude-handle').addEventListener('click',e=>{if(e.detail===0)confirmExtrusionArrow();});
$('extrude-handle').innerHTML='<span class="extrude-handle-arrow-slot"><span id="extrude-handle-arrow" aria-hidden="true">↑</span></span><span id="extrude-handle-confirm-label" aria-hidden="true">+決定</span>';

function applyGridVisibility(){const plane=grid.userData.plane||'XY';grid.visible=gridVisibility[plane]!==false;host.dataset.gridVisible=String(grid.visible);$('grid-toggle').setAttribute('aria-pressed',String(grid.visible));$('grid-toggle').textContent='▦ '+(plane==='CUSTOM'?'作図面':plane)+' グリッド';for(const input of document.querySelectorAll('[data-grid-plane]'))input.checked=gridVisibility[input.dataset.gridPlane];}
for(const input of document.querySelectorAll('[data-grid-plane]'))input.onchange=()=>{gridVisibility[input.dataset.gridPlane]=input.checked;applyGridVisibility();};
$('construction-visible').onchange=()=>{for(const child of regionGroup.children)if(child.userData.constructionPlane)child.visible=$('construction-visible').checked;};
$('offset-plane-tool').onclick=()=>{finishSketch(false);$('cad-command').value='offset';renderCommand();openToolsDialog();};

const edgeChamferButton=document.createElement('button');edgeChamferButton.id='edge-chamfer';edgeChamferButton.type='button';edgeChamferButton.style.cssText='pointer-events:auto;color:#155971;border:1px solid #8ab5c6;padding:6px 10px;margin-top:4px;background:#e8f7ff';edgeChamferButton.textContent='面取り';edgeChamferButton.hidden=true;edgeChamferButton.onclick=()=>{if(selectedEdge)openDirectCommand('chamfer');};$('edge-fillet').after(edgeChamferButton);
function clearEdgeSelection(){showEdgeSelectionPreview([]);delete host.dataset.interiorEdgeSelection;delete host.dataset.exteriorVerticalEdgeSelection;edgeTurnState=null;delete host.dataset.edgeTurn;clearBodySelection();clearSketchSelection();selectedRegions=[];if(!selectingFaces)clearFaceSelection();selectedEdge=null;selectedEdges=[];host.dataset.selectedEdgeCount='0';$('edge-fillet').hidden=true;if($('edge-chamfer'))$('edge-chamfer').hidden=true;host.dataset.selectedEdge='false';if(edgeHighlight){disposeObject(edgeHighlight);edgeHighlight=null;}}
function findScreenEdge(event,bodies=meshes,faceHit=null){
 if(bodyDisplay?.exploded)return null;
 return directScreenEdge({bodies,camera,event,rect:renderer.domElement.getBoundingClientRect(),
  radii:selectionAssist?.radii(event)??pickRadii(),getFace:typeof faceHit==='function'?faceHit:()=>faceHit});
}
// Only narrow the direct hit area when a face competes with the edge.
// Axis tools and operations that request an edge keep the larger target.
function primaryEdgeAt(event,faceHit){
 const command=$('tools-dialog').open?$('cad-command').value:'';
 if(command){
  if(['shell','pull','thread','trimSurface','offset','split','enclose'].includes(command))return null;
  if(!['mirror','join','fillet','chamfer'].includes(command))return findScreenEdge(event);
 }
 if(selectionMode==='edge'||edgeSelectionMode)return findScreenEdge(event);
 if(selectionMode==='face'||!command&&(selectionMode!=='auto'||event.shiftKey))return null;
 return findScreenEdge(event,meshes,()=>faceHit===undefined?commandBodyHit(event):faceHit);
}
function pickBodyEdge(event,faceHit){const selected=(event.ctrlKey||event.metaKey)?pickedInteriorEdge(selectedEdges,camera,renderer.domElement.getBoundingClientRect(),event.clientX,event.clientY):null;const hit=selected?{mesh:meshes.get(selected.bodyId),a:new THREE.Vector3(...selected.a),b:new THREE.Vector3(...selected.b),point:new THREE.Vector3(...selected.point),circle:selected.circle,arc:selected.arc,curve:selected.curve,nativeReference:selected.nativeReference}:primaryEdgeAt(event,faceHit);if(hit&&!selected&&selectionAssist?.vertexAt(event,hit))return true;return hit?chooseEdgeHit(hit,event.ctrlKey||event.metaKey):false;}
function chooseEdgeHit(hit,add=false,toggle=true,defer=false){if(bodySelectionLocked(hit.mesh.userData.bodyId))return false;patternCenter=null;$('center-pattern').hidden=true;if(!add)clearEdgeSelection();else clearFaceSelection();const {mesh,a,b,point,circle,arc,curve,nativeReference}=hit,path=curve||arc,edge={bodyId:mesh.userData.bodyId,point:point.toArray(),a:path?path.points[0]:a.toArray(),b:path?path.points.at(-1):b.toArray(),circle,arc,curve,...(nativeReference?{nativeReference}:{})};
const same=(x,y)=>x.bodyId===y.bodyId&&(x.curve||y.curve?!!x.curve&&!!y.curve&&x.curve.key===y.curve.key:x.arc||y.arc?!!x.arc&&!!y.arc&&x.arc.key===y.arc.key:(x.circle&&y.circle?new THREE.Vector3(...x.circle.center).distanceTo(new THREE.Vector3(...y.circle.center))<1e-5&&Math.abs(x.circle.radius-y.circle.radius)<1e-5:!x.circle&&!y.circle&&((new THREE.Vector3(...x.a).distanceTo(new THREE.Vector3(...y.a))<1e-5&&new THREE.Vector3(...x.b).distanceTo(new THREE.Vector3(...y.b))<1e-5)||(new THREE.Vector3(...x.a).distanceTo(new THREE.Vector3(...y.b))<1e-5&&new THREE.Vector3(...x.b).distanceTo(new THREE.Vector3(...y.a))<1e-5))));
const index=selectedEdges.findIndex(x=>same(x,edge)||matchesInteriorEdge(x,edge));if(index>=0){if(!toggle)return true;selectedEdges.splice(index,1);}else selectedEdges.push(edge);if(defer)return true;selectedEdge=selectedEdges.at(-1)||null;fragmentSelection=selectedEdge;selectedSurface=null;selectedFace=null;selectedBody=selectedEdge?.bodyId||mesh.userData.bodyId;selected=null;chosenRegion=null;stage='model';dropPreview();syncFields();if(edgeHighlight)disposeObject(edgeHighlight);edgeHighlight=new THREE.Group();for(const e of selectedEdges){const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(((e.curve||e.circle||e.arc)?.points||[e.a,e.b]).map(p=>new THREE.Vector3(...p))),new THREE.LineBasicMaterial({color:0xffa000,depthTest:false}));line.renderOrder=20;line.userData.displayBodyId=e.bodyId;edgeHighlight.add(line);}scene.add(edgeHighlight);$('measurement').hidden=!selectedEdge;$('measurement-title').textContent=selectedEdges.length>1?selectedEdges.length+' 辺を選択':selectedEdge?.circle?'選択した円周':selectedEdge?.arc?'選択した円弧':selectedEdge?.curve?'選択した曲線':'選択した辺';$('measurement-length').textContent=fmt(selectedEdges.reduce((sum,e)=>sum+((e.curve||e.circle||e.arc)?.length??new THREE.Vector3(...e.a).distanceTo(new THREE.Vector3(...e.b))),0))+' mm';$('measurement-angle').textContent=(selectedEdges.length===1&&selectedEdge?.circle?'直径 '+fmt(selectedEdge.circle.radius*2)+' mm · ':selectedEdges.length===1&&selectedEdge?.arc?'半径 '+fmt(selectedEdge.arc.radius)+' mm · ':'')+'Ctrl＋クリックで追加・解除 / 選択した辺をまとめてフィレット／面取り';$('edge-fillet').hidden=!selectedEdge;$('edge-chamfer').hidden=!selectedEdge;host.dataset.selectedEdge=String(!!selectedEdge);host.dataset.selectedEdgeCount=String(selectedEdges.length);return true;
}

function chooseConstructionPlane(f){if(!f)return;clearEdgeSelection();selectedSurface=null;selectedFace={...f,plane:'CUSTOM'};selected=null;chosenRegion=null;stage='model';dropPreview();syncFields();$('measurement').hidden=false;$('measurement-title').textContent='選択した構築平面';$('measurement-length').textContent=f.name;$('measurement-angle').textContent='スケッチを作成 / オフセット平面';}
$('sketch-mirror-tool').onclick=()=>openDirectCommand('mirror');
$('sketch-offset-tool').onclick=()=>{finishSketch(false);$('cad-command').value='sketchOffset';renderCommand();openToolsDialog();};
host.addEventListener('pointerdown',e=>{
 const moving=moveTool?.active;
 const onViewport=e.target===renderer.domElement||moving&&e.target.closest?.('#move-axis-candidates,#move-center-candidates,#move-point-candidates,#move-face-alignment-labels');
 const panButton=moving?e.button===1:sketch&&[1,2].includes(e.button);
 if(!onViewport||!panButton||sketchPan||shiftOrbit||e.button===1&&e.shiftKey)return;
 e.preventDefault();e.stopImmediatePropagation();
 sketchPan={id:e.pointerId,x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId);host.style.cursor='grabbing';
},{capture:true});
renderer.domElement.addEventListener('pointermove',e=>{
 if(!sketchPan||e.pointerId!==sketchPan.id)return;
 e.preventDefault();e.stopImmediatePropagation();
 const dx=e.clientX-sketchPan.x,dy=e.clientY-sketchPan.y;sketchPan.x=e.clientX;sketchPan.y=e.clientY;
 if(!dx&&!dy)return;
 camera.updateMatrixWorld(true);
 const right=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0),up=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,1),scale=viewHeight()/host.clientHeight;
 const movement=right.multiplyScalar(-dx*scale).addScaledVector(up,dy*scale);
 camera.position.add(movement);controls.target.add(movement);camera.updateMatrixWorld(true);
},{capture:true});
function endSketchPan(e){
 if(!sketchPan||e.pointerId!==sketchPan.id)return;
 e.preventDefault();e.stopImmediatePropagation();sketchPan=null;down=null;host.style.cursor=sketch?'crosshair':'';
 if(renderer.domElement.hasPointerCapture(e.pointerId))renderer.domElement.releasePointerCapture(e.pointerId);
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])renderer.domElement.addEventListener(type,endSketchPan,{capture:true});
renderer.domElement.addEventListener('contextmenu',e=>{if(sketch)e.preventDefault();});
renderer.domElement.addEventListener('pointerdown',e=>{if(moveTool?.active)controls.enabled=false;if((!e.shiftKey&&!filletInspectionOpen())||![0,1].includes(e.button)||(sketch&&!host.dataset.projecting&&e.button===0&&$('profile').value!=='point'))return;e.preventDefault();e.stopImmediatePropagation();shiftOrbit={id:e.pointerId,button:e.button,origin:e.button===1,x:e.clientX,y:e.clientY,position:camera.position.clone(),target:controls.target.clone(),up:camera.up.clone(),enabled:controls.enabled};controls.enabled=false;renderer.domElement.setPointerCapture(e.pointerId);},{capture:true});
renderer.domElement.addEventListener('pointermove',e=>{if(!shiftOrbit||e.pointerId!==shiftOrbit.id)return;e.preventDefault();e.stopImmediatePropagation();if(Math.hypot(e.clientX-shiftOrbit.x,e.clientY-shiftOrbit.y)>=5)shiftOrbit.dragged=true;const view=orbitView(shiftOrbit,e.clientX-shiftOrbit.x,e.clientY-shiftOrbit.y);camera.position.copy(view.position);camera.up.copy(view.up);controls.target.copy(view.target);camera.lookAt(view.target);camera.updateMatrixWorld(true);host.dataset.cameraHeight=String(camera.position.z);},{capture:true});
function endShiftOrbit(e){if(!shiftOrbit||e.pointerId!==shiftOrbit.id)return;e.stopImmediatePropagation();const click=shiftOrbit.button===0&&!shiftOrbit.dragged&&e.type==='pointerup'&&Math.hypot(e.clientX-shiftOrbit.x,e.clientY-shiftOrbit.y)<5;if(click&&extrusionJoinInspection){controls.enabled=shiftOrbit.enabled;shiftOrbit=null;down=null;if(renderer.domElement.hasPointerCapture(e.pointerId))renderer.domElement.releasePointerCapture(e.pointerId);extrusionJoinInspection.toggleAt(e.clientX,e.clientY);return;}resetViewControls(controls.target.clone(),shiftOrbit.enabled);shiftOrbit=null;down=null;if(renderer.domElement.hasPointerCapture(e.pointerId))renderer.domElement.releasePointerCapture(e.pointerId);if(click&&!host.dataset.projecting&&!sketch&&!filletInspectionOpen()&&!nutPocketController?.active){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);const hit=pickBodies(raycaster,meshes)[0];if(hit){if(selectionMode==='body'&&!$('tools-dialog').open)chooseBody(hit.object.userData.bodyId,true);else if(selectionMode==='edge'&&!$('tools-dialog').open)pickBodyEdge({...e,clientX:e.clientX,clientY:e.clientY,ctrlKey:true});else chooseFace(hit,true);}}}
renderer.domElement.addEventListener('pointerup',endShiftOrbit,{capture:true});renderer.domElement.addEventListener('pointercancel',endShiftOrbit,{capture:true});renderer.domElement.addEventListener('lostpointercapture',endShiftOrbit,{capture:true});

const edgeOverlaySize=new THREE.Vector2(),edgeOverlayPoint=new THREE.Vector3();
function updateEdgeOverlay(){
 const edge=selectedEdge||hoverEdge;
 $('edge-overlay').toggleAttribute('hidden',!edge);
 if(!edge)return;
 // The renderer already has the CSS pixel size from ResizeObserver.
 // Do not force a layout while hover styles and the SVG are changing.
 const {x:width,y:height}=renderer.getSize(edgeOverlaySize),q=edgeOverlayPoint;
 const project=point=>{
  if(point.isVector3)q.copy(point);else q.fromArray(point);
  q.project(camera);
  return {x:(q.x+1)*width/2,y:(1-q.y)*height/2};
 };
 const projected=e=>((e.curve||e.circle||e.arc)?.points||[e.a,e.b]).map(project);
 const path=points=>points.map((p,i)=>(i?'L':'M')+p.x+','+p.y).join(' ');
 const points=projected(edge),a=points[0],b=points.at(-1);
 const data=selectedEdges.length>1?selectedEdges.map(e=>path(projected(e))).join(' '):path(points);
 for(const id of ['edge-overlay-line','edge-overlay-halo']){
  const line=$(id);
  if(line.getAttribute('d')!==data)line.setAttribute('d',data);
  const size=String(id==='edge-overlay-halo'?(selectedEdge?(edge.circle||edge.arc?9:11):8):(selectedEdge?(edge.circle||edge.arc?5:7):4));
  if(line.getAttribute('stroke-width')!==size)line.setAttribute('stroke-width',size);
 }
 const stroke=selectedEdge?'#ff8c00':'#ff8000',line=$('edge-overlay-line');
 if(line.getAttribute('stroke')!==stroke)line.setAttribute('stroke',stroke);
 for(const [id,p]of [['edge-end-a',a],['edge-end-b',b]]){
  const endpoint=$(id);
  endpoint.style.display=selectedEdge&&selectedEdges.length===1&&!edge.circle&&!edge.curve?.closed?'':'none';
  if(endpoint.getAttribute('cx')!==String(p.x))endpoint.setAttribute('cx',p.x);
  if(endpoint.getAttribute('cy')!==String(p.y))endpoint.setAttribute('cy',p.y);
 }
}
let pendingEdgeHover;
function clearEdgeHover(){
 clearTimeout(pendingEdgeHover);
 if(hoverEdge)host.style.cursor='';
 hoverEdge=null;
 delete host.dataset.hoverEdge;
}
function updateEdgeHover(e){
 clearTimeout(pendingEdgeHover);
 if(holeActive||sketch||pendingExtrude||extrusionDrag||shiftOrbit||e.buttons){
  clearEdgeHover();return;
 }
 // Sample the last movement too. A quick move from the line onto a narrow
 // face must not leave a stale blue edge under the stationary pointer.
 const wait=40-(performance.now()-hoverTime);
 if(wait>0){pendingEdgeHover=setTimeout(()=>updateEdgeHover(e),Math.ceil(wait));return;}
 hoverTime=performance.now();
 if(selectionAssist?.hover(e))return;
 hoverEdge=primaryEdgeAt(e);
 host.dataset.hoverEdge=String(!!hoverEdge);
 host.style.cursor=hoverEdge?'pointer':'';
 requestViewportRender();
}
renderer.domElement.addEventListener('pointermove',updateEdgeHover);
renderer.domElement.addEventListener('pointerdown',()=>clearTimeout(pendingEdgeHover));
renderer.domElement.addEventListener('pointerleave',clearEdgeHover);
renderer.domElement.addEventListener('pointermove',updateRegionHover);
renderer.domElement.addEventListener('pointerleave',clearRegionHover);
renderer.domElement.addEventListener('pointerdown',clearRegionHover);
function openSelectedEdgeFillet(){
 if(!selectedEdge)return false;
 $('cad-command').value='fillet';
 renderCommand();
 openToolsDialog();
 return $('tools-dialog').open;
}
$('edge-fillet').onclick=openSelectedEdgeFillet;
const edgeRadiusSearch=document.createElement('button');
edgeRadiusSearch.id='selected-edge-radius-search';
edgeRadiusSearch.type='button';
edgeRadiusSearch.className=$('edge-fillet').className;
edgeRadiusSearch.style.cssText=edgeChamferButton.style.cssText;
edgeRadiusSearch.textContent='共通のフィレット半径を調べる';
edgeRadiusSearch.hidden=true;
edgeRadiusSearch.onclick=()=>{if(selectedEdges.length>1&&openSelectedEdgeFillet())filletRadiusTool.start();};
$('edge-chamfer').after(edgeRadiusSearch);

function updateCircleInput(){const panel=polygonMode?$('polygon-dimensions'):$('circle-dimensions');$('polygon-dimensions').hidden=!polygonMode||!sketch||!firstPoint;$('circle-dimensions').hidden=polygonMode||!sketch||!firstPoint||$('profile').value!=='circle';panel.hidden=!(sketch&&firstPoint&&$('profile').value==='circle');const snapped=currentSizeSnap()==='直径';
 $('circle-dimensions').classList.toggle('size-snapped',snapped);
 if(panel.hidden)return;
 $('polygon-dimensions').classList.toggle('size-snapped',polygonMode&&!!currentSizeSnap());
 const hint=snapped?sizeSnapText('直径'):'';
 if(!polygonMode&&$('live-diameter').title!==hint)$('live-diameter').title=hint;
 const point=screenPoint(firstPoint),width=panel.offsetWidth,height=panel.offsetHeight;
 // Reserve enough room to draw around the centre. The field stays in
 // place as the pointer moves, so it remains easy to click or type into.
 const right=host.clientWidth-point.x-width-10,left=point.x-width-10;
 const onRight=right>=135||right>=left;
 const gap=Math.min(135,Math.max(28,onRight?right:left));
 const x=onRight?point.x+gap:point.x-width-gap;
 const bottom=Math.max(8,measurementNavigation.offsetTop-height-45);
 panel.style.left=Math.max(8,Math.min(host.clientWidth-width-8,x))+'px';
 panel.style.top=Math.max(8,Math.min(Math.max(point.y-height*.35,8),bottom))+'px';
}
function previewCircleInput(){if(!firstPoint)return;previewEndpoint(lastDrawPoint||firstPoint.clone().addScaledVector(sketchBasis.u,Number($('live-diameter').value)/2||15));}
installDirectDimensionInput(()=>{
 if($('tools-dialog').open)return $('cad-fields').querySelector('input[type="number"]:not(:disabled)');
 if(stage==='extrusion'&&!pendingExtrude&&!$('extrude-distance').hidden)return $('viewport-depth');
 if(holeActive&&!$('hole-panel').hidden)return $('hole-diameter');
 if(sketch&&firstPoint){if($('profile').value==='circle'){updateCircleInput();return polygonMode?$('polygon-radius'):$('live-diameter');}if(['line','rect'].includes($('profile').value)){updateSketchDimensions();return $('sketch-dim-0');}}
 return null;
});
$('live-diameter').addEventListener('focus',()=>{circleDiameterLocked=true;$('lock-diameter').checked=true;previewCircleInput();});
$('live-diameter').addEventListener('input',()=>{circleDiameterLocked=true;$('lock-diameter').checked=true;previewCircleInput();});
$('lock-diameter').onchange=()=>{
 circleDiameterLocked=$('lock-diameter').checked;
 if(!circleDiameterLocked&&lastSketchPointer&&lastDrawPoint)refreshSketchSnap();
 else previewCircleInput();
};
$('circle-dimensions').onsubmit=e=>{e.preventDefault();if(!firstPoint)return;circleDiameterLocked=true;$('lock-diameter').checked=true;placeEndpoint(lastDrawPoint||firstPoint.clone().addScaledVector(sketchBasis.u,15));};
window.addEventListener('keydown',e=>{if(e.key!=='Tab'||e.ctrlKey||e.altKey||e.metaKey||!sketch||!firstPoint)return;const profile=$('profile').value,ids=polygonMode?['polygon-radius','polygon-sides']:profile==='circle'?['live-diameter']:['line','rect'].includes(profile)?['sketch-dim-0','sketch-dim-1']:[];if(!ids.length)return;e.preventDefault();e.stopPropagation();updateCircleInput();updateSketchDimensions();const i=ids.indexOf(document.activeElement.id),next=i<0?(e.shiftKey?ids.length-1:0):(i+(e.shiftKey?-1:1)+ids.length)%ids.length,input=$(ids[next]);input.focus();input.select();},{capture:true});

// Thousands of references can be present, but only the nearest visible
// reference is interactive. Keep the candidates as data and mount one button.
let activeCenterMarker=null;
function renderCenterMarker(group,hit){
 let button=group.firstElementChild;
 if(!hit){
  if(activeCenterMarker&&button)button.style.visibility='hidden';
  activeCenterMarker=null;
  return;
 }
 // Replacing a button invalidates ancestor :has() rules throughout the CAD
 // workspace. Reuse one hit target and its text node across all references.
 if(!button){
  button=document.createElement('button');
  button.type='button';button.className='center-marker';
  button.append(document.createTextNode(''));
  let pressed=null;
  button.onpointerdown=()=>{pressed=activeCenterMarker;};
  button.onclick=event=>{
   if(activeCenterMarker&&(!event.detail||!pressed||pressed===activeCenterMarker))chooseCenterMarker(activeCenterMarker);
   pressed=null;
  };
  group.append(button);
 }
 if(activeCenterMarker!==hit.candidate){
  activeCenterMarker=hit.candidate;
  const {kind,name}=hit.candidate;
  const symbol=kind==='intersection'?'×':kind==='midpoint'?'△':'⊙';
  const label=kind==='intersection'?'スケッチの交点を選択':name==='ヒンジ軸中心'?'ヒンジ軸中心を選択':name+(kind==='midpoint'?'の中点を選択':'の中心を選択');
  if(button.firstChild.data!==symbol)button.firstChild.data=symbol;
  if(button.title!==label){button.title=label;button.setAttribute('aria-label',label);}
  if(button.style.visibility)button.style.visibility='';
 }
 button.style.left=hit.x+'px';button.style.top=hit.y+'px';
 button.classList.toggle('selected',!!patternCenter&&patternCenter.point.every((v,i)=>Math.abs(v-hit.candidate.point[i])<1e-5));
}
function chooseCenterMarker(c){
 if(rectangularPatternTool?.picking){rectangularPatternTool.acceptPoint(c.point);return;}
 const offer=stage==='model'&&!sketch&&(c.kind==='midpoint'||c.kind==='center'&&c.bodyId);
 selectPatternCenter(c);
 if(!offer)return;
 const world=new THREE.Vector3(...c.point),screen=screenPoint(world),rect=renderer.domElement.getBoundingClientRect();
 const event={clientX:rect.left+screen.x,clientY:rect.top+screen.y},list=[...meshes.values()];
 pointer.set(screen.x/rect.width*2-1,1-screen.y/rect.height*2);raycaster.setFromCamera(pointer,camera);
 const hits=allMeshHits(raycaster,list.filter(m=>m.visible)),edges=screenEdgeCandidates(list,camera,rect.width,rect.height,screen.x,screen.y);
 const midpoints=screenMidpointCandidates(list,camera,rect.width,rect.height,screen.x,screen.y,edges);
 selectionPicker?.open(selectionCandidates(hits,edges,{mode:selectionMode,name:bodyDisplayName,features,midpoints,
  vertices:screenVertexCandidates(list,camera,rect.width,rect.height,screen.x,screen.y),pointMode:pointDistance.active}),event,features);
}
function updateCenterMarkers(){
 const group=$('center-markers');
 const hidden=!!(host.dataset.solidMode||filletInspectionOpen()||nutPocketController?.active||printSupportController?.active||bodyDisplay?.exploded||
  perpendicularSketchTool?.active||deletingSketch||threadMateController?.active||(!sketch&&selectionMode!=='auto')||($('tools-dialog').open&&['loft','revolve','offset'].includes($('cad-command').value))||moveTool?.active||pendingExtrude||stage==='extrusion'||edgeSelectionMode||selectedEdges.length>0);
 if(group.hidden!==hidden)group.hidden=hidden;
 group.classList.toggle('sketching',!!(sketch||holeActive));
 if(hidden||!referencePointer){
  renderCenterMarker(group,null);centerHoverRevision=null;return;
 }
 const centerPlane=sketch?[...sketchBasis.n.toArray(),sketchOrigin.dot(sketchBasis.n)].join(','):'';
 const centerMode=sketch?$('profile').value+':'+String(!!firstPoint):'';
 let visibleMeshes=centerRevision?.meshes;
 let changed=!visibleMeshes,at=0;
 if(!changed)for(const mesh of meshes.values())if(mesh.visible&&visibleMeshes[at++]!==mesh){changed=true;break;}
 if(changed||at!==visibleMeshes?.length||centerRevision?.features!==features||centerRevision?.sketch!==sketch||centerRevision?.plane!==centerPlane||centerRevision?.mode!==centerMode){
  visibleMeshes=[...meshes.values()].filter(mesh=>mesh.visible);
  centerRevision={features,sketch,plane:centerPlane,meshes:visibleMeshes,mode:centerMode};
  centerCandidates=[];centerHoverRevision=null;
  const candidatePoints=referencePointIndex();
  const add=(point,normal,name,kind='center',bodyId=null)=>{
   if(candidatePoints.add(point))centerCandidates.push({point,normal,name,kind,bodyId});
  };
  for(const point of getIntersectionPoints())add(point.toArray(),[0,0,1],'スケッチ交点','intersection');
  for(const ref of hingeReferences()){if(sketch){if(hingeSketchUsesVisibleRim())for(const point of hingeSketchRimPoints(ref))add(point.toArray(),ref.direction,ref.name,'hinge-rim');else{const point=hingeSketchPoint(ref);if(point)add(point.toArray(),ref.direction,ref.name);}}else for(const rim of ref.rimPoints)if(meshes.get(rim.bodyId)?.visible)add(rim.point,ref.direction,ref.name);}
  for(const [bodyId,mesh] of meshes)for(const r of mesh.userData.references||[])add(r.point,r.normal,r.name,r.kind,bodyId);
  for(const f of features)if(f.kind==='sketch'&&!f.groupHidden&&['point','circle','ellipse','rect'].includes(f.profile))add([f.x,f.y,f.z],basisFor(f).n.toArray(),f.profile==='point'?'スケッチ点':f.profile==='circle'?'円':f.profile==='ellipse'?'楕円':'長方形');
  for(const f of features.filter(f=>f.kind==='sketch'&&!f.groupHidden)){const r={...f,offset:planeCoordinates(f).offset};
  for(const p of sketchMidpoints(f))add(worldPoint(r,p).toArray(),basisFor(f).n.toArray(),'スケッチ辺','midpoint');}
  for(const r of regionList){if(r.outer.length!==4||r.holes.length)continue;const p=r.outer,rect=p.every((a,i)=>{const b=p[(i+1)%4],c=p[(i+2)%4];return Math.abs((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))<1e-5;});if(rect){const center=[p.reduce((s,q)=>s+q[0]/4,0),p.reduce((s,q)=>s+q[1]/4,0)];add(worldPoint(r,center).toArray(),basisFor(r).n.toArray(),'長方形領域');}}
 }
 // The 16 px midpoint button must not cover a strip of the adjacent face.
 // Sketch snapping, point picking and other placement workflows keep their reach.
 const directSolidPick=stage==='model'&&!sketch&&!holeActive&&!pointDistance.active&&!rectangularPatternTool?.picking&&!$('tools-dialog').open;
 const rect=directSolidPick?hoverRect(host):host.getBoundingClientRect(),width=host.clientWidth,height=host.clientHeight;
 const px=referencePointer.x-rect.left,py=referencePointer.y-rect.top;
 const hoverKey=JSON.stringify([directSolidPick,!!hoverEdge,px,py,camera.matrixWorld.elements,camera.projectionMatrix.elements,
  width,height,patternCenter?.point,host.dataset.sectionActive,$('section-offset')?.value]);
 if(centerHoverRevision===hoverKey)return;
 centerHoverRevision=hoverKey;
 const hits=[],world=new THREE.Vector3(),projected=new THREE.Vector3();
 for(const candidate of nearbyPoints(centerCandidates,camera,width,height,px,py,28)){
  world.fromArray(candidate.point);projected.copy(world).project(camera);
  const x=(projected.x+1)*width/2,y=(1-projected.y)*height/2,z=projected.z;
  const reach=directSolidPick&&candidate.bodyId&&candidate.kind==='midpoint'?(hoverEdge?2:.5):28;
  if(Math.abs(px-x)>reach||Math.abs(py-y)>reach||z< -1||z>1||x<0||x>width||y<0||y>height)continue;
  const distance=Math.hypot(px-x,py-y);
  if(distance>reach)continue;
  if(sketch&&candidate.kind!=='hinge-rim'&&Math.abs(world.dot(sketchBasis.n)-sketchOrigin.dot(sketchBasis.n))>=1e-4)continue;
  if(candidate.bodyId){
   if(!meshes.get(candidate.bodyId)?.visible)continue;
   const ray=visibilityRay(world);
   ray.far=ray.ray.origin.distanceTo(world)-.001;
   if(pickBodies(ray,visibleMeshes).length)continue;
  }
  hits.push({candidate,x,y,z,distance});
 }
 const hinges=hits.filter(h=>h.candidate.name==='ヒンジ軸中心');
 let nearest=hits;
 if(hinges.length){
  const outputs=new Set(features.filter(f=>f.kind==='cadop'&&f.spec?.type==='enclose'&&f.spec.hinge).flatMap(f=>[f.spec.id,f.spec.id+'-part2']));
  nearest=hits.filter(c=>!outputs.has(c.candidate.bodyId)||!hinges.some(h=>Math.hypot(c.x-h.x,c.y-h.y)<16));
 }
 nearest.sort((a,b)=>Math.abs(a.distance-b.distance)>.5?a.distance-b.distance:a.z-b.z);
 renderCenterMarker(group,nearest[0]);
}
function selectPatternCenter(center){if(deletingSketch)return;clearFaceSelection();clearBodySelection();clearEdgeSelection();finishSketch(false);selected=null;selectedFace=null;selectedSurface=null;chosenRegion=null;patternCenter={point:[...center.point],normal:[...center.normal],name:center.name,kind:center.kind,faceName:center.faceName,bodyId:center.bodyId||null};selectedBody=center.bodyId||null;const point=new THREE.Vector3(...center.point);chosenRegion=regionList.find(r=>{const b=basisFor(r);return Math.abs(point.dot(b.n)-r.offset)<1e-5&&regionContains(r,[point.dot(b.u),point.dot(b.v)]);})||null;stage='model';dropPreview();syncFields();showSelectedPointInfo();pointDistance.accept(patternCenter);patternPreview?.update();notify(pointDistance.active?'測定点Bを選択しました。距離と各軸の差を表示します':'点を選択しました。穴あけ・回転中心・原点への移動・円形状パターンに使えます');}
$('center-pattern').onclick=()=>{if(!patternCenter)return;$('cad-command').value='circular';renderCommand();openToolsDialog();};
const pointActions=document.createElement('div');pointActions.id='selected-point-actions';pointActions.hidden=true;
for(const [id,label,action]of [['point-rotate','この点を回転中心にする','rotate'],['point-to-origin','この点を原点に合わせる','origin']]){
 const button=document.createElement('button');button.type='button';button.id=id;button.textContent=label;
 button.onclick=()=>{if(!patternCenter)return;const reference=clone(patternCenter);pointDistance.reset();selectionPicker?.close();try{moveTool.fromPoint(reference,action);}catch(error){notify(appErrorMessage(error));}};pointActions.append(button);
}
const pointRevolve=document.createElement('button');pointRevolve.type='button';pointRevolve.id='point-revolve';pointRevolve.textContent='回転（生成）';
pointRevolve.title='この点を通る軸で、領域・面またはボディを回転して立体を作成';
pointRevolve.onclick=()=>{
 if(!patternCenter)return;
 const reference=clone(patternCenter);pointDistance.reset();selectionPicker?.close();
 openDirectCommand('revolve');startPointRevolve(reference);scheduleRevolve();
};
pointActions.querySelector('#point-rotate').after(pointRevolve);
$('center-pattern').after(pointActions);
const pointMeasure=document.createElement('button');pointMeasure.id='point-measure';pointMeasure.type='button';pointMeasure.textContent='この点から距離を測る';pointMeasure.onclick=()=>{if(!patternCenter)return;selectionPicker?.close();showSelectedPointInfo();pointDistance.begin(patternCenter);};pointActions.append(pointMeasure);
const pointHole=document.createElement('button');pointHole.id='point-hole';pointHole.type='button';pointHole.textContent='この点に穴をあける';pointHole.onclick=()=>{if(!patternCenter)return;try{const placement=holeFromSelectedPoint(patternCenter);pointDistance.reset();selectionPicker?.close();startHole();placeHolePoint(placement);$('hole-diameter').focus();$('hole-diameter').select();}catch(error){notify(appErrorMessage(error));}};pointActions.prepend(pointHole);
const pointDistance=createPointDistance({host,canvas:renderer.domElement,camera,container:$('measurement'),getRevision:()=>features,getBodyName:bodyDisplayName,isVisible:ref=>!ref.bodyId||!!meshes.get(ref.bodyId)?.visible,onHint:notify});
dimensionMeasure=createDimensionMeasure({camera,canvas:renderer.domElement,host,getFeatures:()=>features,getMeshes:()=>meshes,getSnap:()=>({enabled:$('snap-enabled').checked,step:gridStep}),getPlane:()=>sketchWorkingFace||selectedFace||{plane:gridPlane,x:0,y:0,z:0,offset:0},canUse:()=>['model','sketch'].includes(stage)&&!pendingExtrude&&!extrusionBusy&&!moveTool?.active&&!sketchMoveTool?.active&&!sketchVertexRotation?.active&&!holeActive&&!document.querySelector('dialog[open]'),beforeStart:()=>{finishSketch(false);dropPreview();selectionPicker?.close();pointDistance.reset();selectedSketchSegments.clear();selected=null;chosenRegion=null;stage='model';syncFields();$('measurement').hidden=true;sketchConstraintsController?.selectionChanged();},onHint:notify,buttonHost:$('new-line'),onChange:()=>{modified=true;renderTree();}});
function showSelectedPointInfo(){
 if(!patternCenter)return;pointHole.disabled=!patternCenter.bodyId||patternCenter.kind!=='center';pointHole.title=pointHole.disabled?'ソリッドの平面の中心を選択してください':'選択した面の中心・面の向きで穴あけを開始';$('measurement').hidden=false;$('measurement-title').textContent='選択した '+pointReferenceLabel(patternCenter,bodyDisplayName);$('measurement-length').textContent=patternCenter.point.map(fmt).join(', ')+' mm';$('measurement-angle').textContent='この点から穴あけ・移動・回転・円形状パターン';$('center-pattern').hidden=false;
}
const selectedPointMarker=createSelectedPointMarker({host,canvas:renderer.domElement,camera,getBodyName:bodyDisplayName,onActivate:()=>{if(!patternCenter||moveTool?.active||sketch||stage!=='model'||pendingExtrude||document.querySelector('dialog[open]'))return;selectionPicker?.close();showSelectedPointInfo();}});
function updateSelectedPoint(){dimensionMeasure?.update();
 const available=!!patternCenter&&!holeActive&&!bodyDisplay?.exploded&&stage==='model'&&!sketch&&!pendingExtrude&&!moveTool?.active&&(!patternCenter.bodyId||meshes.get(patternCenter.bodyId)?.visible);
 selectedPointMarker.update(patternCenter,available&&!document.querySelector('dialog[open]'));pointActions.hidden=!available||$('measurement').hidden||$('center-pattern').hidden;
 if(sketch||stage!=='model'||pendingExtrude||moveTool?.active)pointDistance.reset();
 if(pointDistance.update(stage==='model'&&!sketch&&!pendingExtrude&&!moveTool?.active&&!bodyDisplay?.exploded&&!document.querySelector('dialog[open]')))$('measurement').hidden=false;
}


function gridViewBounds(basis,offset){return planeViewBounds(camera,basis,offset,controls.target);}
function updateModelGrid(){
 const basis=basisFor({plane:gridPlane}),layout=viewportGridLayout(gridViewBounds(basis,0),gridStep),key=JSON.stringify([gridPlane,layout.step,layout.divisions,layout.u,layout.v]);
 if(key!==modelGridKey){modelGridKey=key;disposeObject(grid);grid=cadGrid(layout.step,layout.divisions,true,[layout.u,layout.v]);grid.applyMatrix4(new THREE.Matrix4().makeBasis(basis.u,basis.n.clone().negate(),basis.v));grid.userData.plane=gridPlane;scene.add(grid);}
 grid.position.copy(basis.u).multiplyScalar(layout.u).addScaledVector(basis.v,layout.v).addScaledVector(basis.n,-.03);grid.visible=gridVisibility[gridPlane]!==false;
 host.dataset.gridBounds=JSON.stringify(layout.bounds);host.dataset.gridDisplayStep=String(layout.step);
 const label=layout.step===gridStep?'1目盛り：'+fmt(gridStep)+' mm':'表示1目盛り：'+fmt(layout.step)+' mm（吸着：'+fmt(gridStep)+' mm）';if($('grid-scale').textContent!==label)$('grid-scale').textContent=label;
 return layout;
}
const sketchOnFaceGrid=document.createElement('button');sketchOnFaceGrid.id='sketch-on-face-grid';sketchOnFaceGrid.type='button';sketchOnFaceGrid.hidden=true;Object.assign(sketchOnFaceGrid.style,{gridColumn:'1 / -1',padding:'6px 8px',color:'#59358a',background:'#f5edff',border:'1px solid #b58bd8',borderRadius:'4px',fontSize:'12px'});sketchOnFaceGrid.textContent='紫グリッドでスケッチ';sketchOnFaceGrid.title='基準平面の設定を変えず、選択した面の紫グリッドで作図';sketchOnFaceGrid.onclick=()=>{if(!selectedFace||sketch||holeActive)return;startFeature('line','thin');$('draw').click();};$('reference-plane-control').append(sketchOnFaceGrid);
const selectionCommands=createSelectionCommands({
 container:$('measurement'),
 sketchButton:sketchOnFaceGrid,
 edgeButtons:{fillet:$('edge-fillet'),chamfer:edgeChamferButton},
 secondaryControls:[facePhotoButton,faceColorButton,faceMirrorButton,faceMirrorJoinButton],
 getState(){
  if(!canOfferSolidActions())return {available:false};
  let faceCount=0,planarFaces=0,cylinder=false,faceBody=null,faceBodies=0;
  for(const entry of selectedFaces){
   if(!meshes.get(entry.bodyId)?.visible)continue;
   faceCount++;
   if(entry.plane?.outer||entry.planeSeed)planarFaces++;
   if(Number.isFinite(entry.surface?.radius))cylinder=true;
   if(faceBody!==entry.bodyId)faceBodies=faceBody===null?1:2;
   faceBody=entry.bodyId;
  }
  if(!selectedFaces.length){
   faceBody=selectedFace?.bodyId||selectedSurface?.bodyId;
   if(meshes.get(faceBody)?.visible){
    faceBodies=faceCount=1;
    planarFaces=selectedFace?.outer?1:0;
    cylinder=Number.isFinite(selectedSurface?.radius);
   }
  }
  let hasOtherBody=false,bodies=0;
  if(planarFaces){
   for(const [id,mesh] of meshes){
    if(id!==faceBody&&mesh.visible&&!bodySelectionLocked(id)){hasOtherBody=true;break;}
   }
  }
  for(const id of selectedBodies)if(!solidActionUnavailable(id)&&++bodies===2)break;
  const edges=selectedEdges.some(edge=>meshes.get(edge.bodyId)?.visible);
  return {available:true,planarFaces,faceCount,faceBodies,edges,cylinder,bodies,hasOtherBody,canExtrude:faceCount>0&&planarFaces===faceCount&&!!selectedExtrudeShortcut()};
 },
 run(action){
  if(action==='extrude'){openFaceExtrusionShortcut();return;}
  const originalButtons={hole:'cut-tool',boss:'boss-joint-tool',shell:'shell-tool',pull:'direct-pull',join:'join-tool'};
  if(action!=='align'){$(originalButtons[action])?.click();return;}
  const faces=selectedFaces.length?selectedFaces:[{bodyId:selectedFace?.bodyId,point:selectedSurface?.point,plane:selectedFace}];
  const references=faces.map(entry=>{
   const plane=selectionFacePlane(entry);
   return plane?.outer&&entry.point?{bodyId:entry.bodyId,point:[...entry.point],normal:basisFor(plane).n.toArray()}:null;
  });
  if(references.some(reference=>!reference)){
   notify('位置合わせに使う平面を選び直してください');
   return;
  }
  const [source,destination]=references;
  assemblyController?.open(null,{source,destination});
 }
});
const solidClickPoints=new WeakMap();
function solidFocusPoint(){
 if(patternCenter)return patternCenter.point;
 if(selectedBodies.size)return solidClickPoints.get(selectedBodies)?.point;
 if(selectedEdges.length)return selectedEdges.length===1?selectedEdge?.point:null;
 return selectedFaces.length===1?selectedFaces[0].point:selectedFaces.length?null:selectedSurface?.point;
}
function canOfferSolidActions(){
 // Reading the manual makes the canvas inert but should keep the picked
 // hole, the inline form and its controls available for "場所を表示".
 return !solidWorkflow.active&&!measurementPanel.hidden&&stage==='model'&&!sketch&&!holeActive&&!pendingExtrude&&!extrusionBusy&&
  !machiningBusy&&!deletingSketch&&!moveTool?.active&&!dimensionMeasure?.active&&!bodyDisplay?.exploded&&
  !imageReferences?.picking&&!document.querySelector('dialog[open]:not(#forma-manual)');
}
function solidActionContext(){
 if(!canOfferSolidActions()||pointDistance.active||interiorEdgeTool?.busy||perpendicularSketchTool?.active||
    printSupportController?.active||nutPocketController?.active||threadMateController?.active||assemblyController?.active)return null;
 const ids=patternCenter?[patternCenter.bodyId].filter(id=>id&&!solidActionUnavailable(id)):selectionBodyIds();
 if(!ids.length)return null;
 const faces=selectedFaces.length,edges=selectedEdges.length;
 const key=patternCenter||(selectedBodies.size?selectedBodies:edges?selectedEdge:faces?selectedFaces.at(-1):selectedFace||selectedSurface);
 if(!key)return null;
 const available=selectableSolidIds(meshes);
 const plane=!!selectedFace?.outer&&faces<=1;
 return {key,history:features,ids,meshes,available,count:available.length,plane,size:selectedBodies.size||edges||faces,
  kind:patternCenter?'point':ids.length>1?'multi':edges?'edge':plane?'plane':faces?'surface':'body',
  point:solidFocusPoint(),normal:patternCenter?.normal||selectedFaces[0]?.normal||solidClickPoints.get(selectedBodies)?.normal,
  surfaceGeometry:faces===1?selectedFaces[0].geometry:null,
  edges:selectedEdges,face:selectedFace,faceCount:faces,surface:selectedSurface,sketchReady:!sketchOnFaceGrid.hidden,
  margin:Math.min(.55,viewHeight()/Math.max(1,renderer.getSize(edgeOverlaySize).y)*4),
  pull:plane||faces===1&&Number.isFinite(selectedSurface?.radius)||faces>1&&selectedFaces.every(f=>f.plane?.outer||f.planeSeed),
  circle:edges===1&&!!selectedEdge?.circle};
}
function solidActionUnavailable(id){
 if(bodySelectionLocked(id))return '対象部品の選択ロックを解除してください';
 if(!meshes.get(id)?.visible)return '相手部品も表示してください';
 return '';
}
let editingThread=null;
function runSolidAction(item,ids,holeIds){
 if((item.pair||ids).some(id=>solidActionUnavailable(id)))return;
 selectionPicker?.close({force:true});
 if(item.id==='dovetail-tool'&&item.entryEdge){openPartWorkshop('dovetail',item.entryEdge);return;}
 if(item.id==='selection-print-bed'){groundOppositeFace({useSelected:true});return;}
 if(item.holeId){
  if(!holeIds.has(item.holeId))return;
  patternCenter=null;$('center-pattern').hidden=true;
  clearFaceSelection();clearBodySelection();startHole();
  holeWorkshop.editExisting(item.holeId,holeIds);
  $('status').textContent='既存の穴を変更：種類と寸法を確認して「穴を変更」';
  return;
 }
 if(item.thread){
  if(!ids.includes(item.thread.spec.target))return;
  editingThread={...item.thread,history:features};
  clearFaceSelection();clearBodySelection();clearEdgeSelection();patternCenter=null;measurementPanel.hidden=true;
  selectedFace=null;selectedSurface=null;chosenRegion=null;
  $('cad-command').value='thread';$('cad-command').disabled=true;
  renderCommand();openToolsDialog();workspaceImprovements?.syncSelection();return;
 }
 if(item.editId){
  clearFaceSelection();clearBodySelection();measurementPanel.hidden=true;
  selectFeature(item.editId,0,ids.length===1?ids[0]:null);return;
 }
 if(item.id==='rename'||item.id==='hide'){
  const row=bodyRows.ensure(bodyRowCache.get(ids[0]));
  row?.querySelector(item.id==='rename'?'.body-rename-button':'.eye')?.click();return;
 }
 if(item.id==='delete'){
  if(confirm((ids.length===1?bodyDisplayName(ids[0]):ids.length+'個のボディ')+'を削除しますか？'))deleteBodies(ids);
  return;
 }
 // Whole-body operations also work when the selection was a face or an
 // edge. Keep the user's selection filter for their next canvas click.
 if(item.pair||item.whole&&!selectedBodies.size){
  commitBodySelection(new Set(item.pair||ids));
  updateSelectionUI();
 }
 item.button.click();
}
function selectRelated(ctx,kind,query=false,loop,signal){
 if(kind==='start-path'){selectionAssist?.startPath(ctx);return;}
 if(query)return queryRelated(ctx,kind,signal);
 const edges=kind==='parallel'||kind==='loop'||kind==='group';
 const choices=loop??(edges?parallelEdges(meshes.get(ctx.ids[0]),ctx.edges[0]):coplanarFaces(ctx));
 if(choices.length<(kind==='group'?1:2))throw Error(edges?'この部品にほかの平行な直線辺はありません。':'同じ高さ・向きの平面はほかにありません。');
 selectionPicker?.close({force:true});
 patternCenter=null;$('center-pattern').hidden=true;
 if(edges){
  clearEdgeSelection();
  choices.forEach((hit,i)=>chooseEdgeHit(hit,true,false,i<choices.length-1));
 }else chooseFaceRange(choices,false);
 updateSelectionUI();workspaceImprovements?.syncSelection();requestViewportRender();
}
const solidPreview=createSolidPreview({scene,host,render:requestViewportRender,
 selectionLayers:()=>[bodySelectionHighlight,edgeHighlight,regionGroup]});
const repeatHoleGrid=createSolidHoleGrid({host,scene,render:requestViewportRender,history:()=>features,
 meshes,faceForHit:planarHoleFace,project:screenPoint,getStep:()=>gridStep,enabled:()=>$('snap-enabled').checked});
// Copy mode remembers only the identity of the last undo step. Do not hold
// snapshots after they have rolled out of the document's undo history.
const solidUndoIds=new WeakMap();
function solidUndoMarker(){
 const item=past.at(-1);
 if(!item)return;
 if(!solidUndoIds.has(item))solidUndoIds.set(item,Symbol());
 return solidUndoIds.get(item);
}
const selectionSwitch=createSelectionSwitch({project:screenPoint,highlight:previewSelectionCandidate,
 async choose(c){
  if(solidActionUnavailable(c.bodyId))return;
  selectionPicker?.close({force:true});patternCenter=null;$('center-pattern').hidden=true;
  const prior=edgeSelectionMode;
  if(c.kind==='body'){
   chooseBody(c.bodyId,false,false);
   solidClickPoints.set(selectedBodies,{point:c.hit.point.toArray(),normal:c.hit.face?.normal?.toArray()});
  }else if(c.kind==='face')await chooseFace(c.hit);
  else if(c.kind==='edge')chooseEdgeHit(c.hit,false,false);
  else selectPatternCenter(c.hit.reference);
  edgeSelectionMode=prior;updateSelectionUI();workspaceImprovements?.syncSelection();solidActions.update();requestViewportRender();
 }});
const solidMenuDock=solidDock({host,panel:measurementPanel,nav:measurementNavigation,meshes,camera,project:screenPoint});
solidContinuation=createSolidContinuation({history:()=>features,
 ready:()=>stage==='model'&&!pendingExtrude&&!sketch&&!holeActive&&!extrusionBusy&&!machiningBusy&&!moveTool?.active&&
  !document.querySelector('dialog[open]')&&!solidWorkflow.active,
 available:id=>!solidActionUnavailable(id),
 restore(ids){
  selectionPicker?.close({force:true});selectionSwitch.remember(null);
  commitBodySelection(new Set(ids));updateSelectionUI();workspaceImprovements?.syncSelection();requestViewportRender();
 }});
const solidWorkflow=createSolidWorkflow({
 continuation:solidContinuation,
 partners:partnerLights({scene,host,render:requestViewportRender}),
 holeGrid:repeatHoleGrid,meshes,
 undoMarker:solidUndoMarker,
 async undoStep(marker){
  if(!marker||solidUndoMarker()!==marker)throw Error('直前の配置を確認できません。');
  await travel(false);
  if(solidUndoMarker()===marker)throw Error('配置を取り消せませんでした。');
  notify('直前の加工を取り消しました');
 },
 host,canvas:renderer.domElement,preview:solidPreview,history:()=>features,unavailable:solidActionUnavailable,bodyName:bodyDisplayName,
 allowed:()=>stage==='model'&&!sketch&&!pendingExtrude&&!extrusionBusy&&!holeActive&&!machiningBusy&&
  !moveTool?.active&&!dimensionMeasure?.active&&!bodyDisplay?.exploded&&!document.querySelector('dialog[open]'),
 dismiss(){
  selectionPicker?.close({force:true});clearEdgeSelection();clearFaceSelection();patternCenter=null;
  selectedFace=null;selectedSurface=null;chosenRegion=null;selectedBody=null;selected=null;
  $('center-pattern').hidden=true;measurementPanel.hidden=true;requestViewportRender();
 },
 resolve(e,type){
  if(type==='thread'){
   const hit=commandBodyHit(e);
   if(!hit)return null;
   const mesh=hit.object,bodyId=mesh.userData.bodyId;
   const surface=cylindricalSelection(features,bodyId,mesh.geometry,hit.faceIndex,hit.point);
   if(!surface)return null;
   const {radius,internal}=surface;
   surface.geometry.dispose();
   return radius>0?{bodyId,mesh,point:hit.point,radius,internal,normal:hit.face.normal}:null;
  }
  if(type==='hole')return repeatHoleGrid.resolve(commandBodyHit(e),e.altKey);
  if(type==='transfer'){
   const hit=commandBodyHit(e),rect=renderer.domElement.getBoundingClientRect();
   const holes=solidHoles(features,selectableSolidIds(meshes));
   const entry=pickSolidOpening(holes,raycaster.ray,viewHeight()/rect.height,hit?hit.distance+.03:Infinity);
   if(entry||!hit)return entry;
   const bodyId=hit.object.userData.bodyId;
   const target=holeAtPoint(holes,bodyId,hit.point.toArray(),Math.min(.35,viewHeight()/rect.height*3));
   return target?{bodyId,id:target.id}:null;
  }
  if(type==='pair'){
   const mesh=commandBodyHit(e)?.object;
   return mesh?{bodyId:mesh.userData.bodyId,mesh}:null;
  }
  const hit=findScreenEdge(e);
  if(!hit)return null;
  const {mesh,a,b,point,circle,arc,curve,nativeReference}=hit,path=curve||arc,bodyId=mesh.userData.bodyId;
  return {bodyId,edge:{bodyId,point:point.toArray(),a:path?path.points[0]:a.toArray(),b:path?path.points.at(-1):b.toArray(),
   circle,arc,curve,nativeReference},meshes};
 },
 runPair(item,ids){
  commitBodySelection(new Set(ids));
  selectedBody=ids[0];
  updateSelectionUI();workspaceImprovements?.syncSelection();
  runSolidAction(item,ids,new Set());
  if(ids.length===2&&$('tools-dialog').open&&$('cad-command').value==='join'){
   const other=$('cad-other');
   if(other&&other.value!==ids[1]){
    other.value=ids[1];other.dispatchEvent(new Event('input',{bubbles:true}));
   }
  }
 },
 commit(next,message){
  setProject(next);selected=null;stage='model';dropPreview();syncFields();notify(message);
 },
 describeError:appErrorMessage
});
const solidActions=createSolidActionMenu({container:measurementPanel,header:measurementHeader,
 selectionSwitch,continuation:solidContinuation,dock:solidMenuDock,
 inspectHole(mouth){
  bodyDisplay?.stopExploded();
  sectionControl.inspectHole(mouth,holeInspection(mouth,meshes,camera.getWorldDirection(new THREE.Vector3())));
  selectionPicker?.close({force:true});measurementPanel.hidden=true;requestViewportRender();
 },
 getContext:solidActionContext,bodyName:bodyDisplayName,unavailable:solidActionUnavailable,run:runSolidAction,
 selectRelated,placement:{host,project:screenPoint,getStep:()=>$('snap-enabled').checked?gridStep:0},
 workflow:solidWorkflow,preview:solidPreview,describeError:appErrorMessage});

// A ray through the middle of a through hole may never hit the solid.
function pickOpenBore(rect,hit){
 const ids=hit?[hit.object.userData.bodyId]:[...meshes.keys()];
 const holes=solidHoles(features,ids.filter(id=>!solidActionUnavailable(id)));
 return pickSolidOpening(holes,raycaster.ray,viewHeight()/rect.height,hit?hit.distance+.03:Infinity);
}
function chooseOpenBore(mouth){
 chooseBody(mouth.bodyId,false,false);
 const found=solidHoles(features,[mouth.bodyId]).find(h=>h.id===mouth.id)?.mouths[0];
 if(found&&selectedBodies.has(mouth.bodyId))
  solidClickPoints.set(selectedBodies,{point:[found.x,found.y,found.z]});
 solidActions.aim(selectedBodies,mouth.id);
}
const measurementPlacement=createMeasurementPlacement({
 panel:$('measurement'),host,camera,
 getTargets:()=>{
  const parts=(patternCenter?.bodyId?[patternCenter.bodyId]:selectionBodyIds()).map(id=>meshes.get(id)).filter(Boolean);
  const picked=selectedEdges.length?edgeHighlight?.children||[]:
   selectedFaces.length||selectedFace?.bodyId||selectedSurface?.bodyId
    ?regionGroup.children.filter(child=>child.isMesh&&!child.userData.planeId&&(!selectedFaces.length||child.userData.multiFace)):[];
  if(faceMirrorEditing&&solidMirrorPreview.group)parts.push(...solidMirrorPreview.group.children);
  return [...picked,...parts];
 },
 getPoint:solidFocusPoint,
 canMove:()=>stage==='model'&&!sketch&&!pendingExtrude,
});
let sketchGridPatchCache=null;
function workingGridPatches(face,basis,step){
 const offset=sketchOrigin.dot(basis.n),key=JSON.stringify([face.id,basis.n.toArray(),offset,step]);
 if(sketchGridPatchCache?.features!==features||sketchGridPatchCache.key!==key){
  const points=[];for(const f of features){if(f.kind!=='sketch'||f.groupHidden)continue;const b=basisFor(f),o=planeCoordinates(f);if(Math.abs(b.n.dot(basis.n))<.999999)continue;for(const p of sketchPoints(f)){const world=worldPoint({...f,offset:o.offset},p);if(Math.abs(world.dot(basis.n)-offset)<1e-5)points.push([world.dot(basis.u),world.dot(basis.v)]);}}
  sketchGridPatchCache={features,key,patches:faceGridPatches(face,points,step)};
 }
 const points=[];if(firstPoint){points.push([firstPoint.dot(basis.u),firstPoint.dot(basis.v)]);if(lastDrawPoint)try{const p=constrainedPoint(lastDrawPoint);points.push([p.dot(basis.u),p.dot(basis.v)]);}catch{}}
 if($('profile').value==='spline'&&splinePoints.length){points.push(...splinePoints);if(lastDrawPoint)points.push([lastDrawPoint.dot(basis.u),lastDrawPoint.dot(basis.v)]);}
 const patches=new Map();for(const p of [...sketchGridPatchCache.patches,...faceGridPatches(face,points,step)])patches.set(JSON.stringify(p),p);return [...patches.values()].sort((a,b)=>a.u[0]-b.u[0]||a.v[0]-b.v[0]);
}
function updateSketchGrid(){
 const face=textSketchController?.current?.reference||sketchMoveTool?.reference||(sketch?sketchWorkingFace:stage==='model'?(holeActive?holeHoverFace:selectedFace):null),basis=sketch?sketchBasis:face?basisFor(face):null;
 const originPlane=sketch?(Math.abs(basis.n.z)>.999999?'XY':Math.abs(basis.n.y)>.999999?'XZ':Math.abs(basis.n.x)>.999999?'YZ':null):null;
 const originSketch=!face?.workingGrid&&!face?.bodyId&&face?.kind!=='plane'&&!!originPlane&&originPlane===gridPlane&&Math.abs(sketchOrigin.dot(basis.n))<1e-5;
 const visible=!!basis&&!originSketch&&gridVisibility[sketch?$('plane').value:face?.plane||'CUSTOM']!==false;
 const construction=face?.kind==='plane',workingGrid=face?.workingGrid===true,scopedFace=construction||workingGrid||face?.bodyId&&face.outer?referenceFaceGrid(face):null,scope=scopedFace?(construction||workingGrid?'face':$('face-grid-scope').value):'unlimited';
 const referenceType=workingGrid?'working-grid':construction?'construction-plane':scopedFace?.filletGridReference?'before-fillet':'current';
 if(host.dataset.faceGridReference!==referenceType)host.dataset.faceGridReference=referenceType;
 const row=$('face-grid-scope-row'),hideScope=!scopedFace||construction||workingGrid;
 if(row.hidden!==hideScope)row.hidden=hideScope;
 const hideAction=!!(sketch||stage!=='model'||!scopedFace||holeActive);
 if(sketchOnFaceGrid.hidden!==hideAction)sketchOnFaceGrid.hidden=hideAction;
 // Keep the origin plane alongside the working grid.
 updateModelGrid();
 if(host.dataset.gridVisible!==String(grid.visible))host.dataset.gridVisible=String(grid.visible);
 const worldNormal=new THREE.Vector3(0,1,0).applyQuaternion(grid.quaternion),normal=basis?.n||worldNormal;
 const planeName=Math.abs(normal.z)>.999999?'XY':Math.abs(normal.y)>.999999?'XZ':Math.abs(normal.x)>.999999?'YZ':'任意平面';
 $('reference-plane').value=gridPlane;
 const activeLabel=face?.workOrigin?(sketch?'作図中：':'選択面：')+face.name:basis?(sketch?'作図中：':holeActive?'穴あけ面：':'選択面：')+planeName+(scopedFace?.filletGridReference?'（フィレット前のグリッド）':''):'表示中：'+gridPlane;
 if($('active-plane').textContent!==activeLabel)$('active-plane').textContent=activeLabel;
 if(host.dataset.activePlane!==planeName)host.dataset.activePlane=planeName;
 if(host.dataset.referencePlane!==gridPlane)host.dataset.referencePlane=gridPlane;
 axisGroup.children.forEach((axis,i)=>{axis.visible=(grid.visible&&Math.abs(worldNormal.getComponent(i))<1e-6)||(visible&&Math.abs(normal.getComponent(i))<1e-6);});
 const axisLabel=axisGroup.children.map((axis,i)=>axis.visible?'XYZ'[i]:'').join('');
 if(host.dataset.visibleAxes!==axisLabel)host.dataset.visibleAxes=axisLabel;
 if(!visible){if(sketchGrid)sketchGrid.visible=false;if(host.dataset.sketchGridVisible!=='false')host.dataset.sketchGridVisible='false';delete host.dataset.sketchGridBounds;delete host.dataset.sketchGridDisplayStep;delete host.dataset.sketchGridExtensions;const label='1目盛り：'+fmt(gridStep)+' mm';if(basis&&!originSketch&&$('grid-scale').textContent!==label)$('grid-scale').textContent=label;return;}
 const offset=sketch?sketchOrigin.dot(basis.n):face.offset+(bodyDisplay?.offset(face.bodyId).dot(basis.n)||0),view=gridViewBounds(basis,offset);
 const scoped=scopedFace&&scope!=='unlimited',layout=scoped?null:viewportGridLayout(view,gridStep),bounds=scoped?faceGridBounds(scopedFace,scope):layout.bounds;
 let displayStep=scoped?gridStep:layout.step;if(scoped)while(Math.max(bounds.u[1]-bounds.u[0],bounds.v[1]-bounds.v[0])/displayStep>180)displayStep*=2;
 const patches=sketch&&scopedFace&&scope==='face'&&!construction?workingGridPatches(scopedFace,basis,displayStep):[];host.dataset.sketchGridExtensions=JSON.stringify(patches);
 const key=JSON.stringify([basis.u.toArray(),basis.v.toArray(),offset,displayStep,scope,!!scopedFace,scoped?scopedFace.id:layout.divisions,construction?bounds:null,patches,face?.workOrigin]);
 if(key!==sketchGridKey){if(sketchGrid)disposeObject(sketchGrid);sketchGridKey=key;sketchGrid=scoped?scopedFaceGrid(scopedFace,scope,gridStep,patches).grid:cadGrid(displayStep,layout.divisions,false);sketchGrid.applyMatrix4(new THREE.Matrix4().makeBasis(basis.u,basis.n.clone().negate(),basis.v));sketchGrid.traverse(o=>{if(o.material){o.material.vertexColors=false;o.material.color.set(scopedFace?0xb678e8:0x9554c9);o.material.transparent=true;o.material.opacity=scopedFace ? .85 : .3;o.material.depthWrite=false;o.material.depthTest=true;}});sketchGrid.renderOrder=3;scene.add(sketchGrid);}
 // Lift face grids slightly above their supporting face; depth testing still hides them behind solids.
 sketchGrid.position.copy(basis.n).multiplyScalar(offset+(scopedFace?.02:0));if(!scoped)sketchGrid.position.addScaledVector(basis.u,layout.u).addScaledVector(basis.v,layout.v);else{const shift=bodyDisplay?.offset(scopedFace.bodyId)||new THREE.Vector3();sketchGrid.position.addScaledVector(basis.u,shift.dot(basis.u)).addScaledVector(basis.v,shift.dot(basis.v));}
 const displayBounds=scoped?Object.fromEntries(['u','v'].map(axis=>{const delta=(bodyDisplay?.offset(scopedFace.bodyId)||new THREE.Vector3()).dot(basis[axis]);return [axis,bounds[axis].map(value=>value+delta)];})):bounds;
 host.dataset.sketchGridBounds=JSON.stringify(displayBounds);host.dataset.sketchGridDisplayStep=String(displayStep);host.dataset.faceGridScope=scope;
 const label=displayStep===gridStep?'1目盛り：'+fmt(gridStep)+' mm':'表示1目盛り：'+fmt(displayStep)+' mm（吸着：'+fmt(gridStep)+' mm）';if($('grid-scale').textContent!==label)$('grid-scale').textContent=label;
 sketchGrid.visible=true;host.dataset.sketchGridVisible='true';host.dataset.sketchGridOffset=String(offset);
}
function selectFaceGrid(){
 if(!selectedFace||!sketchGrid?.visible||stage!=='model')return false;
 const face=selectedFace,b=basisFor(face),shift=bodyDisplay?.offset(face.bodyId)||new THREE.Vector3(),point=raycaster.ray.intersectPlane(new THREE.Plane(b.n,-face.offset-shift.dot(b.n)),new THREE.Vector3());
 if(!point)return false;point.sub(shift);
 if((face.kind==='plane'||face.workingGrid||face.bodyId&&face.outer)&&!faceGridContains(referenceFaceGrid(face),[point.dot(b.u),point.dot(b.v)],face.kind==='plane'?'face':$('face-grid-scope').value))return false;
 clearFaceSelection(); clearEdgeSelection();selected=null;selectedSurface=null;selectedBody=face.bodyId||selectedBody;chosenRegion=face.outer?face:null;activeFrame=face.frame;syncFields();
 $('measurement').hidden=false;$('measurement-title').textContent='選択した面のグリッド';$('measurement-length').textContent='1目盛り：'+fmt(gridStep)+' mm';$('measurement-angle').textContent='スケッチ / オフセット平面 / 分割'+(face.outer?' / 押し出し':'');$('status').textContent='作業平面を選択しました。上のツールからコマンドを選んでください';host.dataset.selectedFaceGrid='true';return true;
}

function startHole(){
 for(const key of ['diameter','depth','counterboreDiameter','counterboreDepth','countersinkDiameter'])dimensionBindings.delete('hole.'+key);
 if(!meshes.size){notify('先にボディを作成してください');return;}
 if(holeActive)cancelHole();
 finishSketch(false);clearEdgeSelection();selected=null;pendingExtrude=false;stage='model';dropPreview();$('measurement').hidden=true;
 holeActive=true;holePlacement=null;holeHoverFace=null;host.dataset.snapKind='free';
 $('snap-icon').hidden=true;$('snap-readout').hidden=true;
 holeWorkshop.reset();syncFields();holeInputsChanged();$('hole-panel').hidden=false;$('hole-panel').scrollTop=0;$('hole-apply').disabled=true;$('hole-error').textContent='';
 $('hole-position').textContent='ソリッドの平面上で中心点をクリック';
 $('status').textContent='穴あけ：中心点を指定 → 直径・深さを入力 → 穴を開ける';
}
function holeControls(busy){
 holeWorkshop.setBusy(busy);
 const count=holeWorkshop.count();
 $('hole-apply').disabled=busy||!holePlacement;
 $('hole-apply').textContent=busy?'計算中…':count>1?count+'か所を穴あけ':'穴を開ける';
}
function cancelHole(){
 clearHoleGuide();
 if(holeJob)$('status').textContent='穴あけを中止しました';
 holeJob=null;holeActive=false;holePlacement=null;holeHoverFace=null;holeWorkshop.reset();holeControls(false);
 $('snap-icon').hidden=true;$('snap-readout').hidden=true;
 $('hole-panel').hidden=true;dropPreview();
 highlightWorkflowCandidate(null);workspaceImprovements?.failure.clear('hole');
}
const holeFaceCache=new WeakMap();
function cachedHoleFace(hit){
 const geometry=hit.object.geometry,triangle=hit.faceIndex;
 let entry=holeFaceCache.get(geometry);
 if(!entry){entry={triangles:new Map(),faces:[]};holeFaceCache.set(geometry,entry);}
 let face=entry.triangles.get(triangle);
 if(face)return face;
 for(const cached of entry.faces){
  const basis=basisFor(cached);
  if(hit.face.normal.dot(basis.n)<.999999||Math.abs(hit.point.dot(basis.n)-cached.offset)>1e-4)continue;
  if(regionContains(cached,[hit.point.dot(basis.u),hit.point.dot(basis.v)])){face=cached;break;}
 }
 if(!face){face=planarFace(geometry,triangle);entry.faces.push(face);}
 entry.triangles.set(triangle,face);
 return face;
}
function planarHoleFace(hit){
 const geometry=hit.object.geometry;
 const group=geometry.userData.faceGroups?.find(g=>hit.faceIndex*3>=g.start&&hit.faceIndex*3<g.start+g.count);
 if(group&&geometry.userData.planarFaces&&!geometry.userData.planarFaces.includes(group.faceId))throw Error('平面を選択してください');
 return cachedHoleFace(hit);
}
const holeGuide=holeSnapGuide(host,screenPoint);
let holePointer=null;
function holeSnapCandidate(event){
 const hit=commandBodyHit(event);
 if(!hit)return null;
 const face=planarHoleFace(hit),basis=basisFor(face),bodyId=hit.object.userData.bodyId,screen=screenPoint(hit.point);
 if(holeActive&&event.altKey)return {face,point:hit.point.clone(),bodyId,kind:'free'};
 const screenDistance=point=>{const p=screenPoint(point);return Math.hypot(p.x-screen.x,p.y-screen.y);};
 const sketchPoint=nearestHolePoint(sketchPointsOnFace(features,face,basis),screenDistance);
 if(sketchPoint)return {face,point:sketchPoint,bodyId,kind:'point'};
 let point=hit.point.clone(),kind='free',nearest=6;
 for(const ref of hit.object.userData.references||[]){
  const p=new THREE.Vector3(...ref.point),d=screenDistance(p);
  if(Math.abs(p.dot(basis.n)-face.offset)<1e-4&&d<nearest){point=p;nearest=d;kind=ref.kind||'center';}
 }
 for(const p of getIntersectionPoints()){
  const d=screenDistance(p);
  if(Math.abs(p.dot(basis.n)-face.offset)<1e-4&&d<nearest){point=p.clone();nearest=d;kind='intersection';}
 }
 if(nearest===6&&$('snap-enabled').checked){
  const step=holeActive?viewportGridLayout(gridViewBounds(basis,face.offset),gridStep).step:gridStep;
  const candidate=nearestFaceGridPoint(face,basis,point,step,screenDistance,6);
  if(candidate){point=candidate;kind='grid';}
 }
 if(holeActive&&$('snap-enabled').checked&&kind!=='intersection'){
  const local=p=>[p.dot(basis.u),p.dot(basis.v)];
  const snap=holeWorkshop.snapAt(face,bodyId,local(hit.point),local(kind==='grid'?point:hit.point));
  if(snap)return {face,point:worldPoint(face,snap.uv),bodyId,kind:'center',snap};
 }
 return {face,point,bodyId,kind};
}
function showHoleSnap({point,face,kind,snap}){
 host.dataset.snapKind=snap?.kind||kind;
 if(snap){
  $('snap-icon').hidden=true;$('snap-readout').hidden=false;
  const b=basisFor(face);
  $('snap-readout').textContent=holeSnapLabels[snap.kind]+'　U '+fmt(point.dot(b.u))+'　V '+fmt(point.dot(b.v))+' mm　Alt で解除';
 }else showSnap(point,basisFor(face));
 holeGuide.show(snap,face);
}
function hoverHolePoint(event){
 holePointer={clientX:event.clientX,clientY:event.clientY,altKey:event.altKey};
 try{
  const candidate=holeSnapCandidate(event);
  holeHoverFace=candidate?.face||null;
  highlightWorkflowCandidate(candidate?{face:candidate.face,bodyId:candidate.bodyId,kind:'face'}:null);
  if(!candidate){holeGuide.clear();$('snap-icon').hidden=true;$('snap-readout').hidden=true;host.dataset.snapKind='free';return;}
  showHoleSnap(candidate);
 }catch{
  holeGuide.clear();highlightWorkflowCandidate(null);holeHoverFace=null;$('snap-icon').hidden=true;$('snap-readout').hidden=true;host.dataset.snapKind='free';
 }
}
for(const type of ['keyup','keydown'])document.addEventListener(type,e=>{
 if(holeActive&&!holeJob&&holePointer&&e.key==='Alt'&&!e.repeat)hoverHolePoint({...holePointer,altKey:e.type==='keydown'});
});
function clearHoleGuide(){
 holePointer=null;holeGuide.clear();
 if(holeActive&&holeSnapLabels[host.dataset.snapKind]){
  $('snap-readout').hidden=true;host.dataset.snapKind='free';
 }
}
for(const type of ['pointerleave','pointerdown','wheel'])renderer.domElement.addEventListener(type,clearHoleGuide,{passive:true});
window.addEventListener('blur',clearHoleGuide);
$('snap-enabled').addEventListener('change',clearHoleGuide);
function holeFromSelectedPoint(reference){
 const mesh=meshes.get(reference.bodyId);
 if(!mesh?.visible||reference.kind!=='center')throw Error('ソリッドの平面の中心を選択してください');
 const point=new THREE.Vector3(...reference.point),normal=new THREE.Vector3(...reference.normal).normalize();
 const ray=new THREE.Raycaster(point.clone().addScaledVector(normal,.01),normal.clone().negate(),0,.02);
 const hit=allMeshHits(ray,[mesh]).find(h=>h.point.distanceTo(point)<1e-4&&h.face.normal.clone().applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld)).dot(normal)>.999999);
 if(!hit)throw Error('この点はソリッドの平面上にありません。平面の中心を選択してください');
 const group=cadFaceGroup(mesh.geometry,hit.faceIndex);
 if(group&&mesh.geometry.userData.planarFaces&&!mesh.geometry.userData.planarFaces.includes(group.faceId))throw Error('穴あけには平面の中心を選択してください');
 const face=cachedHoleFace(hit),basis=basisFor(face);
 if(Math.abs(point.dot(basis.n)-face.offset)>1e-4||!regionContains(face,[point.dot(basis.u),point.dot(basis.v)]))throw Error('この点は穴あけできる平面上にありません');
 return {face,point,bodyId:reference.bodyId,kind:reference.kind};
}
function placeHolePoint(placement){
 if(holeJob)return;
 workspaceImprovements?.failure.clear('hole');
 holeWorkshop.pick(placement);
}
function selectHolePoint(placement){
 holePointer=null;
 holePlacement=placement;holeHoverFace=placement?.face||null;
 if(!placement){
  clearHoleGuide();
  dropPreview();$('hole-apply').disabled=true;$('hole-error').textContent='';
  $('hole-position').textContent='ソリッドの平面上で中心点をクリック';
  $('snap-icon').hidden=true;$('snap-readout').hidden=true;return;
 }
 const {face,bodyId,point}=placement;
 selectedFace={...face,bodyId};
 showHoleSnap(placement);
 $('hole-position').textContent='中心：'+point.toArray().map(fmt).join(', ')+' mm';
 updateHolePreview();
}
function pickHolePoint(event){
 try{
  if(holeWorkshop.pickEdit(event))return;
  const candidate=holeSnapCandidate(event);
  if(!candidate){notify('ソリッドの平面上に中心点を指定してください');return;}
  placeHolePoint(candidate);
 }catch(e){$('hole-error').textContent=appErrorMessage(e);}
}
function updateHolePreview(){
 dropPreview();$('hole-error').textContent='';
 try{
  const plans=holeWorkshop.plans();
  preview=previewHoles(plans,holePlacement,cutPreviewOpacity);
  scene.add(preview);host.dataset.previewKind='hole';$('hole-apply').disabled=false;
  $('hole-apply').textContent=holeWorkshop.editing()?(plans.length>1?plans.length+'穴を変更':'穴を変更'):(plans.length>1?plans.length+'か所を穴あけ':'穴を開ける');
 }catch(e){$('hole-error').textContent=appErrorMessage(e);$('hole-apply').disabled=true;}
}
function holeInputsChanged(){
 if(holeJob)return;
 $('hole-counterbore-fields').hidden=!$('hole-counterbore').checked;
 holeWorkshop.sync();
 if(holePlacement)updateHolePreview();
}
const holeSink=installHoleSeats({
 prefix:'hole',diameter:$('hole-diameter'),before:$('hole-diameter').closest('label'),
 counterbore:$('hole-counterbore'),clearLinks:()=>resetHoleDiameters('hole'),onChange:holeInputsChanged
});
const holeWorkshop=installHoleWorkshop({
 byId:$,meshes:()=>meshes,targets:availableTargets,bodyName:id=>bodyDisplayName(id),
 history:()=>features,host,canvas:renderer.domElement,camera,project:screenPoint,getProfile:getPrintProfile,
 snap:()=>$('snap-enabled').checked?gridStep:0,
 locked:id=>bodySelectionLocked(id),select:selectHolePoint,refresh:holeInputsChanged,
 seats:holeSink,links:f=>featureDimensionLinks(f,true)
});
for(const id of ['hole-diameter','hole-depth','hole-through','hole-counterbore','hole-counterbore-diameter','hole-counterbore-depth'])$(id).addEventListener('input',holeInputsChanged);
$('hole-cancel').onclick=cancelHole;
async function runHole({previewOnly=false}={}){
 if(holeJob||!holeActive||!holePlacement)return;
 const original=features,placement=holePlacement,job={};holeJob=job;let f;
 try{
  const plans=holeWorkshop.plans();f=plans.find(p=>p.point===placement.point)?.feature;
  holeControls(true);$('hole-error').textContent='';$('status').textContent='CAD形状で穴あけを計算中…';
  const edit=holeWorkshop.editing();
  const next=await commitHolePlans(original,plans,edit,
   (history,spec)=>kernelClient.run(history,spec,{document:original}),
   ()=>holeJob===job&&holeActive&&holePlacement===placement&&features===original,
   message=>{$('status').textContent=message;});
  if(holeJob!==job||!holeActive||holePlacement!==placement)return;
  if(features!==original)throw Error('計算中にモデルが変更されました。中心点を指定し直してください');
  if(previewOnly){updateHolePreview();$('status').textContent='穴あけの形状を確認できました。「穴を開ける」で確定できます';workspaceImprovements?.failure.clear('hole');return;}
  const count=plans.length,paired=plans.some(p=>p.mate);
  await checkDesignChange(next,namedDimensions,()=>holeJob===job&&holeActive&&holePlacement===placement);setProject(next);cancelHole();selected=null;stage='model';syncFields();
  $('status').textContent='穴あけ加工を確定しました';
  notify((edit?count+'か所の穴を変更しました':count+'か所に穴を開けました')+(paired?'。相手部品も加工しました':''));
 }catch(error){if(holeJob===job){
  const spec={type:'hole',target:placement.bodyId,point:placement.point.toArray(),feature:f};
  const failure=cadErrorAdvice(error,spec);
  $('hole-error').textContent=failure.message;$('status').textContent='穴あけに失敗しました。元の形状を保持しています';
  if(f)workspaceImprovements?.failure.show(failure,spec,original);
 }}
 finally{if(holeJob===job){holeJob=null;holeControls(false);}}
}
$('hole-panel').onsubmit=e=>{e.preventDefault();runHole();};
document.addEventListener('click',e=>{if(holeActive&&e.target.closest('.toolbar, .command-toolbar')&&!e.target.closest('#cut-tool'))cancelHole();},{capture:true});
import {installDirectDimensionInput} from './direct-dimension-input.js';
boxSelection=installBoxSelection(renderer.domElement,host,{
 enabled:()=>printSupportController?.ribRangeActive||!nutPocketController?.active&&!partWorkshop?.active&&!printSupportController?.active&&!assemblyController?.active&&!selectionLibrary?.active&&!imageReferences?.picking&&!deletingSketch&&!moveTool?.active&&(!sketch||$('profile').value==='point')&&!holeActive&&!pendingExtrude&&!extrusionDrag&&!$('tools-dialog').open,
 getControls:()=>controls,
 pointMode:()=>sketch&&$('profile').value==='point',
 resolvePoint:({clientX,clientY},{snap=true}={})=>{
  const hit=planePoint({clientX,clientY},{snap:false});
  if(!hit)return null;
  if(!snap||!$('snap-enabled').checked)return {clientX,clientY,point:hit,snapped:false};
  const from=screenPoint(hit),gridPoint=sketchGridIntersection(hit);
  let point=gridPoint,to=point?screenPoint(point):null;
  if(meshes.size){
   const displayGrid=sketchGrid?.visible?sketchGrid:grid,offset=sketchOrigin.dot(sketchBasis.n);
   const [crossing]=solidGridCrossings(displayGrid,offset,hit,{accept:p=>gridBoundaryPointVisible(p,camera,[...meshes.values()])});
   const extension=sketchEdgeExtension(hit,offset);
   const candidate=extension&&(!crossing||extension.distance<crossing.distance)?extension:crossing;
   if(candidate&&(!to||candidate.distance<Math.hypot(to.x-from.x,to.y-from.y))){
    point=candidate.point;to=screenPoint(point);
   }
  }
  if(!point)return {clientX,clientY,point:hit,snapped:false};
  return {clientX:clientX+to.x-from.x,clientY:clientY+to.y-from.y,point,snapped:true};
 },
 onPoint:point=>{
  down=null;
  $('snap-icon').hidden=true;$('snap-readout').hidden=true;
  placeSketchPoint(point);
 },
 onSelect:async rect=>{
  if(printSupportController?.ribRangeActive){down=null;printSupportController.selectRibRange(rect);return;}
  const original=features,retained=rect.add?new Map([...selectedSketchSegments].map(([id,indices])=>[id,new Set(indices)])):new Map();
  const addSketches=hits=>{selectedSketchSegments=retained;for(const [id,indices]of hits){if(!selectedSketchSegments.has(id))selectedSketchSegments.set(id,new Set());for(const i of indices)selectedSketchSegments.get(id).add(i);}if(selectedSketchSegments.size)showSketchSelection();};
  down=null;hoverEdge=null;
  if(selectionMode==='body'){const ids=bodyDisplay?bodyDisplay.withDisplay(()=>rangeBodyIds(features,[...meshes.values()].filter(m=>!bodySelectionLocked(m.userData.bodyId)),camera,host.clientWidth,host.clientHeight,rect)):rangeBodyIds(features,[...meshes.values()].filter(m=>!bodySelectionLocked(m.userData.bodyId)),camera,host.clientWidth,host.clientHeight,rect);chooseBodyRange(ids,rect.add);addSketches(rangeSketchHits(visibleSketchFeatures(),camera,host.clientWidth,host.clientHeight,rect));return;}
  if(!sketch)rect.scope=selectionAssist?.rangeScope;
  if(selectionMode==='edge'){
   const hits=rangeEdgeHits([...meshes.values()],camera,host.clientWidth,host.clientHeight,rect);
   if(!rect.add)clearEdgeSelection();
   for(const hit of hits)chooseEdgeHit(hit,true,false);
   requestViewportRender();return;
  }
  const hits=bodyDisplay?bodyDisplay.withDisplay(()=>rangeFaceHits(features,[...meshes.values()],camera,host.clientWidth,host.clientHeight,rect)):rangeFaceHits(features,[...meshes.values()],camera,host.clientWidth,host.clientHeight,rect);if(bodyDisplay?.exploded)for(const hit of hits)hit.point.sub(bodyDisplay.offset(hit.object.userData.bodyId));const sketchHits=rangeSketchHits(visibleSketchFeatures(),camera,host.clientWidth,host.clientHeight,rect);if(selectionMode==='auto'&&sketchHits.size&&(stage==='sketch'||!hits.length)){if(!rect.add){clearEdgeSelection();clearFaceSelection();selectedFace=null;selectedSurface=null;chosenRegion=null;}for(const [id,indices] of sketchHits){if(!selectedSketchSegments.has(id))selectedSketchSegments.set(id,new Set());for(const i of indices)selectedSketchSegments.get(id).add(i);}selected=null;dropPreview();showSketchSelection();return;}if(!rect.add)clearSketchSelection();
  if(!rect.add){clearEdgeSelection();clearFaceSelection();selectedFace=null;selectedSurface=null;chosenRegion=null;$('measurement').hidden=true;}
  await chooseFaceRange(hits,rect.add);if(features!==original)return;if(selectionMode==='auto')addSketches(sketchHits);
  $('status').textContent=selectedFaces.length+' 面を選択 · 全コマンド → プレス／プル';notify(selectedFaces.length?'範囲内の '+selectedFaces.length+' 面を選択しました':'選択範囲に対象の面がありません');
 }
});
moveTool=createMoveTool({fitPreview:(box,panel)=>{const target=fitMovePreviewBox(camera,box,renderer.domElement.getBoundingClientRect(),panel.getBoundingClientRect());if(target){resetViewControls(target,false);updateCameraDepth();}},expandSelection:ids=>assemblyTargets(features,ids,new Set(meshes.keys())),getSelection:selectionBodyIds,getBodyName:bodyDisplayName,onClose:({targets,applied,force})=>{if(!applied&&!force&&features===moveSelectionFeatures&&targets.length)commitBodySelection(new Set(targets.filter(id=>meshes.get(id)?.visible)));},getReferenceLines:()=>[...features.filter(f=>f.kind==='sketch'&&!f.groupHidden&&!f.arc&&!['point','circle','ellipse','spline'].includes(f.profile)).flatMap(f=>sketchSegments(f).map(s=>({a:s.a.toArray(),b:s.b.toArray(),name:'スケッチの直線：'+f.name}))),...hingeReferences(moveTool?.selectedBodyId).map(ref=>({a:ref.a,b:ref.b,bodyId:moveTool?.selectedBodyId,name:'ヒンジ軸'}))],getGridPlane:()=>({normal:basisFor({plane:gridPlane}).n.toArray(),offset:0}),getGridSnap:()=>({enabled:$('snap-enabled').checked&&gridVisibility[gridPlane]!==false,step:gridStep,plane:gridPlane}),scene,camera,canvas:renderer.domElement,host,getReferencePoints:()=>[...features.filter(f=>f.kind==='sketch'&&f.profile==='point'&&!f.groupHidden).map(f=>({point:[f.x,f.y,f.z],normal:basisFor(f).n.toArray(),name:'スケッチ点',kind:'sketch'})),...hingeReferences(moveTool?.selectedBodyId).flatMap(ref=>ref.rimPoints.filter(rim=>meshes.get(rim.bodyId)?.visible||rim.bodyId===moveTool?.selectedBodyId).map(rim=>({point:rim.point,name:ref.name,kind:'center',bodyId:rim.bodyId,a:ref.a,b:ref.b})))],getMeshes:()=>[...meshes.values()],getControls:()=>controls,getSelectedEdge:()=>selectedEdge?{...selectedEdge,a:[...selectedEdge.a],b:[...selectedEdge.b]}:null,onStart:()=>{moveSelectionFeatures=features;bodyDisplay?.stopExploded();finishSketch(false);cancelHole();clearEdgeSelection();clearFaceSelection();clearBodySelection();selectedFace=null;selectedSurface=null;chosenRegion=null;pendingExtrude=false;stage='model';dropPreview();syncFields();$('measurement').hidden=true;},onApply:async spec=>{spec={...spec,id:crypto.randomUUID()};const result=await kernelClient.run(features,spec);if(result.analysis?.contactMove){Object.assign(spec,result.analysis.contactMove.transform);delete spec.contactMove;}setProject([...features,{kind:'cadop',id:spec.id,name:spec.copy?'複製して移動':'移動／回転',spec,...result}]);selected=null;stage='model';syncFields();notify(spec.copy?'ボディを複製して移動しました':'ボディを移動／回転しました');}});
$('move-tool').onclick=()=>{const reference=activeSketchMoveReference();if(reference)startConnectedSketchMove(reference);else moveTool.start();};
assemblyController=appEditor('位置合わせ・固定',()=>import('./assembly-dialog.js'),({createAssemblyDialog})=>createAssemblyDialog({host,scene,camera,canvas:renderer.domElement,meshes,kernel:new KernelClient(),getFeatures:()=>features,bodyName:bodyDisplayName,notify,getGridSnap:()=>({enabled:$('snap-enabled').checked,step:gridStep}),
 onStart:()=>{cancelAllTools();finishSketch(false);cancelHole();clearEdgeSelection();clearFaceSelection();clearBodySelection();selected=null;selectedFace=null;selectedSurface=null;chosenRegion=null;pendingExtrude=false;stage='model';dropPreview();syncFields();$('measurement').hidden=true;},
 apply:async(spec,result,editing,original,isCurrent)=>{
  if(features!==original||!isCurrent())throw Error('モデルが変更されました。開き直してください');
  let next;if(editing){const index=original.findIndex(f=>f.id===editing.id);if(index<0)throw Error('固定の工程がありません');next=copyHistoryForEdit(original);next[index]={...next[index],spec,...result};if(index+1<next.length){const replay=await kernelClient.run(next,{type:'replay',before:original,start:index+1});next=replay.features;}}
  else next=[...original,{kind:'cadop',id:spec.id,name:spec.mode==='axis'?'同軸合わせ・固定':'面合わせ・固定',spec,...result}];
  if(features!==original||!isCurrent())throw Error('更新をキャンセルしました');await checkDesignChange(next,namedDimensions,isCurrent);setProject(next);stage='model';syncFields();
 },release:async(linkId,original)=>{const spec={type:'assemblyRelease',id:crypto.randomUUID(),linkId},result=await kernelClient.run(original,spec);if(features!==original)throw Error('モデルが変更されました');setProject([...original,{kind:'cadop',id:spec.id,name:'部品の固定を解除',spec,...result}]);syncFields();}
}));
const assemblyButton=document.createElement('button');assemblyButton.id='assembly-tool';assemblyButton.type='button';assemblyButton.textContent='位置合わせ・固定';assemblyButton.title='平面または円筒面を2つ選んで位置を合わせ、別ボディのまま一緒に動かす';$('move-tool').after(assemblyButton);assemblyButton.onclick=()=>assemblyController.open();
document.addEventListener('click',event=>{if(assemblyController.active&&event.target.closest('.toolbar,.command-toolbar')&&!event.target.closest('#assembly-tool'))assemblyController.close();},{capture:true});

$('reference-plane').onchange=()=>{const value=$('reference-plane').value;moveTool?.cancel();finishSketch(false);cancelHole();clearEdgeSelection();selectedFace=null;selectedSurface=null;chosenRegion=null;selected=null;activeFrame=null;pendingExtrude=false;stage='model';gridPlane=value;gridVisibility[value]=true;dropPreview();fillForm({...defaults,plane:value,name:'スケッチ'});$('measurement').hidden=true;refreshGrid();notify('基準平面を '+value+' に切り替えました');};
const patternSource=id=>(circularEditState?circularEditState.view.bodies.get(id):meshes.get(id))||sketchGroup.children.find(o=>o.userData.featureId===id);
rectangularPatternTool=createRectangularPatternTool({host,canvas:renderer.domElement,camera,controls,getSource:()=>{const id=$('cad-target')?.value,object=patternSource(id);if(!object)return null;const box=new THREE.Box3().setFromObject(object);return {object,box,center:box.getCenter(new THREE.Vector3()),solid:meshes.has(id)};},getFrame:()=>selectedFace?{basis:basisFor(selectedFace),offset:selectedFace.offset}:{basis:basisFor({plane:gridPlane}),offset:0},getReferences:()=>[...[...meshes.values()].filter(m=>m.visible).flatMap(moveBodyPointReferences),...features.filter(f=>f.kind==='sketch'&&!f.groupHidden).flatMap(f=>f.profile==='point'?[{point:[f.x,f.y,f.z]}]:['circle','rect'].includes(f.profile)?[{point:[f.x,f.y,f.z]}]:sketchSegments(f).flatMap(e=>[{point:e.a.toArray()},{point:e.b.toArray()}]))],getSnap:()=>({enabled:$('snap-enabled').checked,step:gridStep}),fitPreview:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)controls.target.copy(center);controls.update();}});
circularPatternTool=createCircularPatternTool({scene,host,canvas:renderer.domElement,camera,kernel:kernelClient,getFeatures:circularInput,getBodies:()=>[...circularBodies().keys()].map(id=>({id,name:bodyDisplayName(id)})),getSpec:()=>patternSpec(false),getSource:patternSource});
patternPreview=installPatternPreview({scene,host,getMesh:patternSource,getSpec:patternSpec,getExactPreview:()=>$('tools-dialog').open&&$('cad-command').value==='circular'&&['新規かつ切り取り','切り取りのみ'].includes($('cad-operation')?.value)?machiningPreview:null,fitPreview:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)controls.target.copy(center);controls.update();}});

let joinAll=false;
function joinSelectedIds(){const ids=[...selectedBodies,...selectedFaces.map(f=>f.bodyId),...selectedEdges.map(f=>f.bodyId)];if(!ids.length)ids.push(selectedFace?.bodyId||selectedBody);return [...new Set(ids)].filter(id=>meshes.has(id));}
function openDirectCommand(type){if(openScrewIfUnselected(type))return;editingThread=null;if(editingSectionSplitId)sectionControl.cancel();editingShellId=null;editingEncloseId=null;editingPipeId=null;editingCoilJointId=null;$('cad-command').disabled=false;finishSketch(false);deletingSketch=false;joinAll=false;$('cad-command').value=type;renderCommand();if(type==='join'&&joinSelectedIds().length>1)joinAll=true;openToolsDialog();}
$('join-tool').onclick=()=>openDirectCommand('join');$('split-tool').onclick=()=>openDirectCommand('split');
$('delete-line-tool').onclick=()=>{if(selectedSketchSegments.size){deleteSelectedSketches();return;}finishSketch(false);moveTool?.cancel();cancelHole();pendingExtrude=false;dropPreview();deletingSketch=!deletingSketch;$('delete-line-tool').setAttribute('aria-pressed',String(deletingSketch));notify(deletingSketch?'交点や角までの不要な線をクリックして削除 · Escで終了':'線分削除を終了しました');};
function eraseSketchAt(e){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);raycaster.setFromCamera(pointer,camera);raycaster.params.Line.threshold=viewHeight()/r.height*7;raycaster.params.Points.threshold=viewHeight()/r.height*7;const hit=raycaster.intersectObjects(sketchGroup.children,false)[0];if(!hit)return;const f=features.find(f=>f.id===hit.object.userData.featureId);if(!f)return;setProject(features.flatMap(x=>x.id===f.id?trimSketch(f,features,hit.point):[x]));selected=null;stage='model';syncFields();notify('スケッチの線を削除しました · 続けてクリック / Escで終了');}
document.addEventListener('click',e=>{if(e.target.closest('.toolbar, .command-toolbar')&&!e.target.closest('#delete-line-tool')){deletingSketch=false;closeSolidFaceMenu();$('delete-line-tool').setAttribute('aria-pressed','false');}});
function patternSpec(withOptions=true){const type=$('cad-command').value,p={type};for(const [key,value] of Object.entries(schemas[type]))p[key]=value==='body'||value==='sketch'||Array.isArray(value)?$('cad-'+key).value:Number($('cad-'+key).value);if(type==='rectangular')Object.assign(p,rectangularPatternTool.spec());if(type==='circular'){if(['新規かつ切り取り','切り取りのみ'].includes(p.operation))p.targets=[...circularBodies().keys()];if(p.center==='SELECTED'){if(!patternCenter)throw Error('中心を選択してください');p.origin=patternCenter.point;p.centerSource=patternCenter.name;}else p.origin=[0,0,0];if(p.axis==='NORMAL'){if(!patternCenter)throw Error('中心を選択してください');p.axisVector=patternCenter.normal;}if(withOptions)Object.assign(p,circularPatternTool?.spec()||{});}return p;}
historyOrganizer=createHistoryOrganizer({timeline:document.querySelector('.timeline'),container:$('features'),getFeatures:()=>features,getBodies:()=>[...meshes.keys()].map(id=>({id,name:bodyDisplayName(id)})),canModify:()=>stage==='model'&&!sketch&&!pendingExtrude&&!moveTool?.active&&!extrusionBusy&&!machiningBusy&&!pendingKernelCancel&&!projectSaving&&!projectFileTarget.busy&&!document.querySelector('dialog[open]:not(#history-organizer-dialog)'),onSelect:id=>{const feature=features.find(f=>f.id===id);if(feature?.kind==='sketch')editSketchGroup(feature.groupId);else selectFeature(id);},onApply:(ids,name)=>{
 const next=assignHistoryGroup(features,ids,name);if(next.every((f,i)=>f===features[i]))return;
 past.push(historySnapshot());if(past.length>40)past.shift();future=[];features=next;modified=true;renderTree();notify(name?'履歴を「'+name+'」にまとめました':'履歴のグループを解除しました');
}});
const bodyNames=document.createElement('div');bodyNames.id='join-body-names';bodyNames.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:7;overflow:hidden';host.append(bodyNames);
const labelBox=new THREE.Box3(),labelPoint=new THREE.Vector3();
function updateBodyNames(cameraOnly=false){
 const visible=$('tools-dialog').open&&$('cad-command').value!=='offset';
 if(!visible){if(!bodyNames.hidden)bodyNames.hidden=true;return;}
 // Measure once before changing any label. Interleaving layout reads with
 // text/position changes forces a fresh layout for every visible body.
 const width=host.clientWidth,height=host.clientHeight;
 if(bodyNames.hidden)bodyNames.hidden=false;
 let count=0,ordinal=0;
 for(const [id,mesh] of meshes){
  ordinal++;
  if(!mesh.visible)continue;
  let el=bodyNames.children[count++];
  if(!el){
   el=document.createElement('span');
   el.style.cssText='position:absolute;transform:translate(-50%,-50%);background:white;color:#16364d;border:1px solid #226a9a;border-radius:4px;padding:4px 7px;font:600 14px sans-serif;white-space:nowrap';
   bodyNames.append(el);
  }
  if(!cameraOnly||el.labelId!==id||el.ordinal!==ordinal){
   const name=bodyDisplayNameAt(id,ordinal);
   if(el.textContent!==name)el.textContent=name;
   el.labelId=id;el.ordinal=ordinal;
  }
  const p=labelBox.setFromObject(mesh).getCenter(labelPoint).project(camera);
  const hidden=p.z< -1||p.z>1||id===splitStateCache?.target;
  if(el.hidden!==hidden)el.hidden=hidden;
  const left=(p.x+1)*width/2,top=(1-p.y)*height/2;
  if(el.labelX!==left){el.style.left=left+'px';el.labelX=left;}
  if(el.labelY!==top){el.style.top=top+'px';el.labelY=top;}
 }
 while(bodyNames.children.length>count)bodyNames.lastChild.remove();
}
function bodyDisplayName(id){return bodyDisplayNameAt(id);}
function bodyDisplayNameAt(id,ordinal){
 const mesh=meshes.get(id);
 return indexedBodyName(features,id,ordinal??mesh?.userData.bodyNumber??0,mesh?.userData.qrText,qrCodeBodyName);
}

const sketchMirrorButton=document.createElement('button');sketchMirrorButton.id='mirror-connected-sketch';sketchMirrorButton.type='button';sketchMirrorButton.hidden=true;sketchMirrorButton.textContent='ミラー（つながる線）';$('measurement').append(sketchMirrorButton);
const sketchMirrorChoices=document.createElement('div');sketchMirrorChoices.id='connected-sketch-mirror-choices';sketchMirrorChoices.hidden=true;sketchMirrorChoices.setAttribute('role','group');sketchMirrorChoices.setAttribute('aria-label','つながる線のミラー方法');sketchMirrorChoices.innerHTML='<button type="button" id="mirror-connected-copy">隣にコピー</button><button type="button" id="mirror-connected-adjust">位置を調整してミラー</button>';$('measurement').append(sketchMirrorChoices);sketchMirrorButton.setAttribute('aria-controls',sketchMirrorChoices.id);sketchMirrorButton.setAttribute('aria-expanded','false');
function closeSketchMirrorChoices(){sketchMirrorChoices.hidden=true;sketchMirrorButton.setAttribute('aria-expanded','false');}
function activeSketchMirrorEdge(){
 if(!sketchMirrorEdge||sketch||pendingExtrude||extrusionBusy||moveTool?.active||document.querySelector('dialog[open]')||!['model','sketch'].includes(stage))return null;
 const f=features.find(f=>f.id===sketchMirrorEdge.featureId&&f.kind==='sketch'&&!f.groupHidden);
 return f&&!f.arc&&['line','rect','polyline','region'].includes(f.profile)&&(selected===f.id||selectedSketchSegments.get(f.id)?.has(sketchMirrorEdge.index))?f:null;
}
sketchMirrorButton.onclick=()=>{if(!activeSketchMirrorEdge())return;sketchMirrorChoices.hidden=!sketchMirrorChoices.hidden;sketchMirrorChoices.dataset.reference=JSON.stringify(sketchMirrorEdge);sketchMirrorButton.setAttribute('aria-expanded',String(!sketchMirrorChoices.hidden));};
$('mirror-connected-copy').onclick=()=>{
 const source=activeSketchMirrorEdge();if(!source)return;const reference={...sketchMirrorEdge};
 try{const result=mirrorConnectedSketch(features,reference);for(const copy of result.copies)validateFeature(copy);if(result.features.length>150)throw Error('工程数が150を超えるためミラーできません');closeSketchMirrorChoices();finishSketch(false);setProject(result.features);selected=null;stage='model';draftTouched=false;syncFields();$('measurement').hidden=true;notify('クリックした辺を基準に、つながる線・図形 '+result.copies.length+' 個をミラーしました');}
 catch(error){notify(appErrorMessage(error));}
};
$('mirror-connected-adjust').onclick=()=>{
 if(!activeSketchMirrorEdge())return;const reference={...sketchMirrorEdge};
 try{
  const {sources}=connectedSketchSources(features,reference);closeSketchMirrorChoices();clearSketchSelection();for(const source of sources)selectedSketchSegments.set(source.id,new Set(sketchSegments(source).map(edge=>edge.index)));sketchMirrorEdge=reference;selected=null;showSketchSelection();openDirectCommand('mirror');
  const axis=$('sketch-mirror-axis'),value=JSON.stringify([reference.featureId,reference.index]);if(![...axis.options].some(option=>option.value===value))axis.add(new Option('クリックした辺',value));axis.value=value;$('cad-plane').value='LINE';setMirrorDialogOffset(0,false);$('cad-plane').dispatchEvent(new Event('change',{bubbles:true}));
 }catch(error){notify(appErrorMessage(error));}
};
document.addEventListener('pointerdown',event=>{if(event.target!==sketchMirrorButton&&!sketchMirrorChoices.contains(event.target))closeSketchMirrorChoices();});
function clearSketchSelection(){sketchVertexRotation?.cancel();sketchMoveReference=null;sketchMirrorEdge=null;selectedSketchSegments.clear();if(sketchSelectionHighlight){disposeObject(sketchSelectionHighlight);sketchSelectionHighlight=null;}host.dataset.selectedSketchCount='0';}
function showSketchSelection(){for(const id of selectedSketchSegments.keys())if(sketchSelectionLocked(features.find(f=>f.id===id)))selectedSketchSegments.delete(id);sketchConstraintsController?.selectionChanged();if(sketchSelectionHighlight)disposeObject(sketchSelectionHighlight);const points=[],selectedPoints=[];let length=0,approximate=false;for(const f of features){const indices=selectedSketchSegments.get(f.id);if(!indices)continue;if(f.profile==='point'){selectedPoints.push(new THREE.Vector3(f.x,f.y,f.z));continue;}const edges=sketchSegments(f);let subtotal=0;for(const edge of edges)if(indices.has(edge.index)){points.push(edge.a,edge.b);subtotal+=edge.a.distanceTo(edge.b);}if(f.profile==='circle'&&indices.size===edges.length)subtotal=Math.PI*f.diameter;else if(f.profile==='spline'||f.profile==='ellipse'||f.arc)approximate=true;length+=subtotal;}sketchSelectionHighlight=sketchLine(new THREE.BufferGeometry().setFromPoints(points),{color:0xf18b13,depthTest:false,order:9,segments:true});sketchSelectionHighlight.renderOrder=9;if(selectedPoints.length){const marks=new THREE.Points(new THREE.BufferGeometry().setFromPoints(selectedPoints),roundPointMaterial({color:0xf18b13,size:13,sizeAttenuation:false,depthTest:false}));marks.renderOrder=10;sketchSelectionHighlight.add(marks);}scene.add(sketchSelectionHighlight);host.dataset.selectedSketchCount=String(points.length/2+selectedPoints.length);$('measurement').hidden=!points.length&&!selectedPoints.length;$('measurement-title').textContent=selectedSketchSegments.size>1?'選択したスケッチの合計長さ':'選択したスケッチの長さ';$('measurement-length').textContent=(approximate?'約 ':'')+fmt(length)+' mm';$('measurement-angle').textContent='線分削除 / 選択した辺をオフセット';if(selectedPoints.length){$('measurement-title').textContent='スケッチの選択';$('measurement-length').textContent=selectedPoints.length+' 点'+(points.length?' / 線 '+fmt(length)+' mm':'');$('measurement-angle').textContent='Deleteキー / 線分削除で削除';}$('status').textContent='スケッチを選択しました · Ctrl＋ドラッグで追加 / Escで解除';}

const sketchMoveButton=document.createElement('button');sketchMoveButton.id='move-connected-sketch';sketchMoveButton.type='button';sketchMoveButton.hidden=true;sketchMoveButton.textContent='移動（つながる線）';sketchMoveButton.style.cssText='pointer-events:auto;background:#e5f4fa;color:#17475a;border:1px solid #91b6c8';$('measurement').append(sketchMoveButton);
function activeSketchMoveReference(){
 if(sketchVertexRotation?.active||sketchMoveTool?.active||sketch||pendingExtrude||extrusionBusy||moveTool?.active||holeActive||deletingSketch||document.querySelector('dialog[open]')||!['model','sketch'].includes(stage))return null;
 const ids=[...selectedSketchSegments.keys()],f=features.find(f=>f.id===(sketchMoveReference?.featureId||ids[0]||selected)&&f.kind==='sketch'&&!f.groupHidden&&f.profile!=='point');
 if(!f||!(selected===f.id||selectedSketchSegments.has(f.id)))return null;return sketchMoveReference?.featureId===f.id?sketchMoveReference:{featureId:f.id,index:0};
}
function startConnectedSketchMove(reference){try{sketchMoveTool.start(reference);}catch(error){notify(appErrorMessage(error));}}
sketchMoveButton.onclick=()=>{const reference=activeSketchMoveReference();if(reference)startConnectedSketchMove(reference);};
const constraintKernel=new KernelClient();
sketchConstraintsController=createSketchConstraints({container:$('measurement'),scene,getFeatures:()=>features,getSelection:()=>selectedSketchSegments.size?selectedSketchSegments:new Map(features.filter(f=>f.id===selected&&f.kind==='sketch'&&!f.groupHidden).map(f=>[f.id,new Set(sketchSegments(f).map(e=>e.index))])),getObjects:()=>[...sketchGroup.children],getOverlays:()=>[regionGroup,sketchSelectionHighlight],camera,canvas:renderer.domElement,controls,getSnap:()=>({enabled:$('snap-enabled').checked,step:Number(host.dataset.sketchGridDisplayStep)||gridStep}),canUse:()=>['model','sketch'].includes(stage)&&!solidBoundaryFill?.active&&!sketchConnectionsView?.repairing&&!sketch&&!pendingExtrude&&!extrusionBusy&&!moveTool?.active&&!sketchMoveTool?.active&&!sketchVertexRotation?.active&&!holeActive&&!document.querySelector('dialog[open]:not(#sketch-constraints-dialog)'),onStart:()=>{selectionPicker?.close();closeSketchMirrorChoices();dropPreview();},onCancelWork:()=>constraintKernel.reset(),notify,onApply:async(original,next,isCurrent,selectionState)=>{
 const keepSketchStage=selectionState?.direct&&stage==='sketch';const start=earliestSketchChange(original,next);if(start<next.length&&next.slice(start+1).some(f=>['cadop','extrusion'].includes(f.kind))){const result=await constraintKernel.run(next,{type:'replay',before:original,start});if(!isCurrent()||features!==original)throw Error('モデルが変更されました。拘束を開き直してください');next=result.features;}
 if(!isCurrent()||features!==original)throw Error('拘束の編集を中止しました');const selection=new Map();for(const ref of (selectionState?.entities||[selectionState?.first,selectionState?.second]).filter(Boolean)){if(!selection.has(ref.featureId))selection.set(ref.featureId,new Set());const source=next.find(f=>f.id===ref.featureId);if(ref.whole||source?.profile==='circle'||source?.profile==='ellipse'||source?.profile==='spline'||source?.arc)for(const edge of sketchSegments(source))selection.get(ref.featureId).add(edge.index);else selection.get(ref.featureId).add(ref.index);}if(!selection.size)for(const [id,indices]of selectedSketchSegments)selection.set(id,new Set(indices));setProject(next);selected=null;stage=keepSketchStage?'sketch':'model';draftTouched=false;syncFields();selectedSketchSegments=selection;showSketchSelection();notify('スケッチの拘束と関連する形状を更新しました');
}});
const sketchMoveKernel=new KernelClient();
sketchMoveTool=createSketchMoveTool({scene,camera,canvas:renderer.domElement,host,getFeatures:()=>features,getControls:()=>controls,getSketchObjects:()=>[...sketchGroup.children],getOverlays:()=>[regionGroup,sketchSelectionHighlight],getSnap:()=>({enabled:$('snap-enabled').checked,step:Number(host.dataset.sketchGridDisplayStep)||gridStep}),
 getMeshes:()=>[...meshes.values()],
 getAngleSnap:()=>({enabled:$('line-angle-snap').checked,step:$('line-angle-step').value}),onCancelWork:()=>sketchMoveKernel.reset(),
 onStart:()=>{workspaceImprovements?.beforeModelChange();selectionPicker?.close();bodyDisplay?.stopExploded();closeSketchMirrorChoices();finishSketch(false);dropPreview();selected=null;stage='model';syncFields();$('measurement').hidden=true;},
 onClose:({original,sources})=>{if(features!==original)return;clearSketchSelection();for(const source of sources)selectedSketchSegments.set(source.id,new Set(sketchSegments(source).map(e=>e.index)));showSketchSelection();},
 onApply:async(original,next,ids,isCurrent)=>{
  const start=next.findIndex((f,i)=>f.kind==='sketch'&&f!==original[i]);for(const f of next.filter(f=>ids.includes(f.id)))validateFeature(f);
  if(original.slice(start+1).some(f=>['cadop','extrusion'].includes(f.kind))){const result=await sketchMoveKernel.run(next,{type:'replay',before:original,start});if(!isCurrent()||features!==original)throw Error('モデルが変更されました。移動をやり直してください');next=result.features;}
  if(!isCurrent()||features!==original)throw Error('移動を中止しました');await checkDesignChange(next);setProject(next);selected=null;stage='model';draftTouched=false;syncFields();for(const id of ids)selectedSketchSegments.set(id,new Set(sketchSegments(features.find(f=>f.id===id)).map(e=>e.index)));showSketchSelection();notify('つながる線・曲線 '+ids.length+' 要素を移動しました');
 }
});

const sketchVertexKernel=new KernelClient();
sketchVertexRotation=createSketchVertexRotation({container:$('measurement'),scene,host,camera,canvas:renderer.domElement,controls,getSnapOptions:()=>({step:sketchAngleStep($('line-angle-step').value),grid:$('snap-enabled').checked,gridStep}),onAngleStepChange:step=>{$('line-angle-step').value=String(step);},getFeatures:()=>features,getSketchObjects:()=>[...sketchGroup.children],getOverlays:()=>[regionGroup,sketchSelectionHighlight],isAvailable:()=>!sketch&&!pendingExtrude&&!extrusionBusy&&!moveTool?.active&&!sketchMoveTool?.active&&!document.querySelector('dialog[open]'),onCancelWork:()=>sketchVertexKernel.reset(),onApply:async(original,next,selection,isCurrent)=>{
 const ids=selection.sources.map(f=>f.id),start=Math.min(...ids.map(id=>original.findIndex(f=>f.id===id)));for(const f of next.filter(f=>ids.includes(f.id)))validateFeature(f);
 if(original.slice(start+1).some(f=>['cadop','extrusion'].includes(f.kind))){const result=await sketchVertexKernel.run(next,{type:'replay',before:original,start});if(!isCurrent()||features!==original)throw Error('モデルが変更されました。角度変更をやり直してください');next=result.features;}
 if(!isCurrent()||features!==original)throw Error('角度変更を中止しました');await checkDesignChange(next);setProject(next);selected=null;stage='model';draftTouched=false;syncFields();for(const id of ids)selectedSketchSegments.set(id,new Set(sketchSegments(features.find(f=>f.id===id)).map(e=>e.index)));showSketchSelection();notify('選択した頂点を中心にスケッチの角度を変更しました');
}});
function pickSketchVertex(event){
 const rect=renderer.domElement.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;let selectedVertex=null,distance=8;
 for(const candidate of sketchVertexRotationCandidates(features)){const p=screenPoint(candidate.point);if(p.z< -1||p.z>1)continue;const d=Math.hypot(p.x-x,p.y-y);if(d>=distance)continue;const ray=visibilityRay(candidate.point);ray.far=ray.ray.origin.distanceTo(candidate.point)-.001;if(pickBodies(ray,meshes).length)continue;selectedVertex=candidate;distance=d;}
 if(!selectedVertex)return false;clearEdgeSelection();clearFaceSelection();selected=null;selectedFace=null;selectedSurface=null;chosenRegion=null;dropPreview();for(const f of selectedVertex.sources)selectedSketchSegments.set(f.id,new Set(sketchSegments(f).map(e=>e.index)));showSketchSelection();$('measurement-title').textContent='選択したスケッチの頂点';$('measurement-length').textContent='閉じた枠（'+selectedVertex.sources.length+'要素）';$('measurement-angle').textContent='この頂点を中心に枠全体を回転';sketchVertexRotation.open(selectedVertex);return true;
}

function deleteSelectedSketches(){finishSketch(false);const next=deleteSketchSelection(features,selectedSketchSegments);setProject(next);selected=null;stage='model';dropPreview();syncFields();notify('選択したスケッチの線・点を削除しました');}
window.addEventListener('keydown',e=>{if(e.key==='Delete'&&selectedSketchSegments.size&&!e.target.matches('input,textarea,select')&&!$('tools-dialog').open){e.preventDefault();deleteSelectedSketches();}});

$('viewport-combine').onchange=()=>{updatePreview();updateExtrusionOverlay();};

$('shell-tool').onclick=()=>openDirectCommand('shell');

import {draggablePanel,cancelPanelDrags} from './draggable-panel.js';
const measurementDrag=draggablePanel(measurementPanel,'選択メニュー',{handle:measurementHandle,resizeTarget:host.parentElement});
measurementReset.onclick=()=>measurementDrag.reset();
for(const [id,title] of [['extrude-distance','押し出し'],['hole-panel','穴あけ'],['line-dimensions','線分'],['circle-dimensions','円'],['move-panel','移動／回転']])draggablePanel($(id),title,{topMargin:()=>id==='extrude-distance'?extrusionWheel.element.offsetHeight+16:0,resetOnHide:id==='extrude-distance'});

import {installCombinePreview} from './combine-preview.js';
installCombinePreview({scene,host,getMesh:id=>meshes.get(id),getSelectedIds:joinSelectedIds,getFeatures:()=>features});

import {fitCommandToolbar} from './command-toolbar.js';
const chamferButton=document.createElement('button');chamferButton.id='direct-chamfer';chamferButton.type='button';chamferButton.dataset.directCommand='chamfer';chamferButton.dataset.overflowPriority='1';chamferButton.title='選択した辺の角を斜めに削る';chamferButton.innerHTML='<svg class="cad-tool-icon" width="28" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 27V13l8-8h14v22Z"/><path d="M5 13h8V5M13 13l14 14"/><path d="M5 5h8M5 5v8" stroke-dasharray="2 3" opacity=".45"/></svg>面取り';$('direct-fillet').after(chamferButton);
$('cad-command').add(new Option('面取り','chamfer'));
for(const button of document.querySelectorAll('[data-direct-command]'))button.onclick=()=>openDirectCommand(button.dataset.directCommand);
fitCommandToolbar(document.querySelector('.command-toolbar'));

// Preload after the initial screen has rendered, without blocking interaction.
// Start the separate exact extrusion worker only when its first preview is requested.
warmKernelOnInteraction(kernelClient,window,()=>$('cad-command')?.value==='coilJoint'?$('tools-dialog'):null);

const chooseExtrusionOperation=value=>{$('viewport-operation').value=value;$('viewport-operation').dispatchEvent(new Event('change',{bubbles:true}));};
const extrusionWheel=createExtrusionWheel(host.parentElement,chooseExtrusionOperation),extrusionTipWheel=createExtrusionWheel(host.parentElement,chooseExtrusionOperation,{compact:true});
const thinExtrusionControls=createThinExtrusionControls({panel:$('extrude-distance'),side:$('side'),wall:$('wall'),hint:$('thin-hint'),sourceFill:$('thin-source-fill')});
thinFloorControls.mount($('viewport-thin-hint'),'viewport-');
function syncTargetSelectors(){
 if(stage!=='extrusion'){updateTargets();return !!meshes.size;}
 const source=$('target'),target=$('viewport-target'),hasTarget=source.options.length>2;
 if(viewportTargetVersion!==targetOptionsVersion){
  target.replaceChildren(...Array.from(source.options,o=>o.cloneNode(true)));
  viewportTargetVersion=targetOptionsVersion;
 }
 if(target.value!==source.value)target.value=source.value;
 for(const option of $('viewport-operation').options)if(['join','cut'].includes(option.value)&&option.disabled!==!hasTarget)option.disabled=!hasTarget;
 syncExtrusionTargetChecks();return hasTarget;
}
function syncViewportOperation(){
 syncThinFloor();
 thinExtrusionControls.sync({active:stage==='extrusion'&&!pendingExtrude&&mode==='thin',busy:extrusionBusy});
 if($('viewport-operation').value!==$('operation').value)$('viewport-operation').value=$('operation').value;
 const hasTarget=syncTargetSelectors();$('viewport-target-label').hidden=['new','newHoles'].includes($('operation').value)&&!$('overlap-only').checked;
 const holesProblem=syncHolesOnlyOptions();
 extrusionWheel.update($('operation').value,{hasTarget,busy:extrusionBusy,holesProblem});extrusionTipWheel.update($('operation').value,{hasTarget,busy:extrusionBusy||!!extrusionDrag,holesProblem});syncExtrusionConfirm();
}
$('viewport-operation').onchange=()=>{extrusionManualOperation=true;$('operation').value=$('viewport-operation').value;$('operation').dispatchEvent(new Event('input',{bubbles:true}));syncViewportOperation();};
for(const prefix of ['','viewport-'])$(prefix+'target-bodies').addEventListener('change',event=>{const input=event.target;if(input.type!=='checkbox')return;extrusionTargetBodies=input.checked?[...new Set([...extrusionTargetBodies,input.value])]:extrusionTargetBodies.filter(id=>id!==input.value);extrusionManualOperation=true;syncExtrusionTargetChecks();syncFields();});
$('viewport-target').onchange=()=>{extrusionManualOperation=true;$('target').value=$('viewport-target').value;$('target').dispatchEvent(new Event('input',{bubbles:true}));};

// Draw in the same screen coordinates as the live dimensions, including
// rectangles drawn from the centre, in reverse, or on a tilted workplane.
const rectangleEdges=(()=>{
 const guides=$('sketch-dim-guides');
 const layer=document.createElementNS(guides.namespaceURI,'g');
 layer.id='rectangle-dimension-edges';layer.setAttribute('aria-hidden','true');
 const stroke=(color,width)=>{
  const path=document.createElementNS(guides.namespaceURI,'path');
  path.setAttribute('fill','none');path.setAttribute('stroke',color);
  path.setAttribute('stroke-width',width);path.setAttribute('stroke-linecap','round');
  layer.append(path);return path;
 };
 const border=stroke('white',6),line=stroke('#f07800',3.5);
 guides.after(layer);
 let last='';
 return (points,axis)=>{
  const key=axis===0?'width':axis===1?'height':'';
  if(layer.dataset.dimension!==key){
   layer.dataset.dimension=key;
   for(let i=0;i<2;i++){
    const field=$('sketch-dim-'+i).parentElement;
    field.style.borderBottomColor=axis===i?'#f07800':'';
    field.style.borderBottomWidth=axis===i?'3px':'';
   }
  }
  let d='';
  if(key)for(const j of [axis,axis+2]){
   const a=points[j],b=points[j+1];
   if(Math.hypot(b.x-a.x,b.y-a.y)>.5)d+='M'+a.x+','+a.y+'L'+b.x+','+b.y;
  }
  if(last!==d){border.setAttribute('d',d);line.setAttribute('d',d);last=d;}
 };
})();
let rectDimensionLocks=[false,false];
function updateSketchDimensions(){
 const profile=$('profile').value,visible=sketch&&firstPoint&&!arcDrag&&['line','rect'].includes(profile);document.querySelector('#sketch-banner .continuous-label').hidden=profile!=='line';
 $('sketch-dimensions').hidden=!visible;$('center-rectangle-guides').toggleAttribute('hidden',!(visible&&profile==='rect'&&centerRectangle));$('center-rectangle-origin').toggleAttribute('hidden',!(visible&&profile==='rect'&&centerRectangle));if(!visible){delete host.dataset.rectSnap;rectangleEdges(null,-1);return;}
 let end;try{end=constrainedPoint(lastDrawPoint||firstPoint.clone().addScaledVector(sketchBasis.u,30).addScaledVector(sketchBasis.v,20));}catch{return;}
 const drawingStart=$('profile').value==='rect'&&centerRectangle?firstPoint.clone().multiplyScalar(2).sub(end):firstPoint;
 const start=screenPoint(drawingStart),finish=screenPoint(end),delta=end.clone().sub(firstPoint),du=delta.dot(sketchBasis.u),dv=delta.dot(sketchBasis.v);
 const rect=profile==='rect',values=rect?[Math.abs(du)*(centerRectangle?2:1),Math.abs(dv)*(centerRectangle?2:1)]:[delta.length(),Math.atan2(dv,du)*180/Math.PI];
 const corner=screenPoint(drawingStart.clone().addScaledVector(sketchBasis.u,du*(rect&&centerRectangle?2:1)));
 const points=rect?[start,corner,finish,screenPoint(drawingStart.clone().addScaledVector(sketchBasis.v,dv*(centerRectangle?2:1))),start]:[start,finish];const sizes=[0,1].map(i=>{const f=$('sketch-dim-'+i).parentElement;return {width:f.offsetWidth,height:f.offsetHeight};});
 const guide=rect?availableRectangleGuide():null;
 const tip=guide?screenPoint(sketchWorld(guide.uv)):null;
 const isSymmetric=!!guide&&activeInference?.kind==='symmetry';
 const edgeSnap=activeInference?.kind==='edgeSymmetry'?activeInference:null;
 const guides=rect?availableRectangleEdges().map(edge=>{
  if(edge.axes.some(i=>rectDimensionLocks[i]))return null;
  const project=p=>screenPoint(sketchWorld(p));
  const rim=!rectDimensionLocks.some(Boolean)&&edge.rim;
  return {tip:project(rim?rim.uv:edge.uv),foot:project(edge.uv),
   end:edge.normalEnd?project(edge.normalEnd):null,rim:!!rim};
 }):[];
 const w=host.clientWidth,h=host.clientHeight;
 const tips=[tip,...guides.map(g=>g?.tip)].filter(p=>p&&p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h);
 const atTarget=tips.some(p=>Math.hypot(finish.x-p.x,finish.y-p.y)<1e-5);
 const occupied=tips.map(p=>({x:p.x-8,y:p.y,width:16}));
 drawRectangleSymmetry(start,tip,isSymmetric,w,h,occupied);
 drawEdgeSymmetries.forEach((draw,i)=>{
  const g=guides[i],matched=edgeSnap?.edgeIndex===i&&(!g?.rim||edgeSnap.rimCorner);
  draw(start,g?.tip,!!matched,w,h,occupied,g);
 });
 const layout=!rect&&!lastDrawPoint?[start]:[...points,...tips];
 const positions=dimensionPositions(layout,sizes,w,h);
 for(let i=0;i<2;i++){const input=$('sketch-dim-'+i),locked=rect?rectDimensionLocks[i]:$(i?'lock-angle':'lock-length').checked;
 $('sketch-dim-label-'+i).textContent=rect?(i?'高さ mm':'幅 mm'):(i?'角度 °':'長さ mm');
 const edgeMatched=edgeSnap?.axes.includes(i);
 const snapped=!locked&&(rect?isSymmetric||edgeMatched||host.dataset.rectSnap?.split(',').includes(String(i)):i===0&&currentSizeSnap()==='長さ');
 input.parentElement.classList.toggle('size-snapped',!!snapped);
 input.title=isSymmetric?'面の中心で点対称（Altで解除）':edgeMatched?'辺の点対称（Altで解除）':snapped?sizeSnapText(rect?(i?'高さ':'幅'):'長さ',i):'';
 // Typing locks the dimension. After unlocking, reflect the snapped
 // length even if the floating input still has keyboard focus.
 if(!locked&&(document.activeElement!==input||snapped)){
  const value=String(Number(values[i].toFixed(atTarget||edgeMatched||snapped&&activeSizes[i]?.match?5:2)));
  if(input.value!==value)input.value=value;
 }
 const field=input.parentElement;const active=document.activeElement;const waiting=active===input||(i===0&&!active?.matches('input,textarea,select'));field.classList.toggle('input-ready',waiting);field.classList.toggle('locked',locked);field.style.left=positions[i][0]+'px';field.style.top=positions[i][1]+'px';}
 const axis=rect?[0,1].find(i=>$('sketch-dim-'+i).parentElement.classList.contains('input-ready')):-1;
 rectangleEdges(points,axis??-1);
 if(rect&&centerRectangle){const center=screenPoint(firstPoint),other=points[3];$('center-rectangle-guides').setAttribute('d','M'+start.x+','+start.y+'L'+finish.x+','+finish.y+'M'+corner.x+','+corner.y+'L'+other.x+','+other.y);$('center-rectangle-origin').setAttribute('cx',center.x);$('center-rectangle-origin').setAttribute('cy',center.y);}
 $('sketch-dim-guides').setAttribute('d',rect?'M'+start.x+','+start.y+'L'+corner.x+','+corner.y+'L'+finish.x+','+finish.y:'M'+start.x+','+start.y+'L'+finish.x+','+finish.y);
}
$('sketch-dimensions').addEventListener('focusin',updateSketchDimensions);
$('sketch-dimensions').addEventListener('focusout',()=>queueMicrotask(updateSketchDimensions));
for(let i=0;i<2;i++){const input=$('sketch-dim-'+i);input.addEventListener('input',()=>{if($('profile').value==='rect'){
  rectDimensionLocks[i]=true;
  if(activeInference?.kind==='symmetry'||activeInference?.kind==='edgeSymmetry'&&activeInference.axes.includes(i)){clearSketchSnapChoice();host.dataset.snapKind='free';}
 }else{const target=$(i?'live-angle':'live-length');target.value=input.value;$(i?'lock-angle':'lock-length').checked=true;}if(firstPoint)previewEndpoint(lastDrawPoint||firstPoint.clone().addScaledVector(sketchBasis.u,30).addScaledVector(sketchBasis.v,20));});input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();if(firstPoint)placeEndpoint(lastDrawPoint||firstPoint.clone().addScaledVector(sketchBasis.u,30).addScaledVector(sketchBasis.v,20));}});}

// Keep the line-mode toggle without the duplicate dimensions panel.
$('sketch-banner').append(document.querySelector('#line-dimensions .continuous-label'));

function selectSketchPath(path){
 clearEdgeSelection();clearFaceSelection();
 for(const [id,indices] of pipePathSelection(features,path))selectedSketchSegments.set(id,indices);
 selected=null;selectedFace=null;selectedSurface=null;chosenRegion=null;dropPreview();showSketchSelection();
 if(selectedSketchSegments.size>1){$('measurement-title').textContent='連続パス（'+selectedSketchSegments.size+'要素）';$('status').textContent='つながったパス全体を選択しました · Ctrl＋クリックで個別に追加・解除';}
}
function selectPipePath(){const path=pipeSketchSources().find(f=>f.id===$('cad-path')?.value);if(path)selectSketchPath(path);}
$('cad-fields').addEventListener('input',event=>{if(event.target.id==='cad-path'&&$('cad-command').value==='pipe')selectPipePath();});
function pickSketchEdge(event){const bounds=renderer.domElement.getBoundingClientRect(),x=event.clientX-bounds.left,y=event.clientY-bounds.top;let best=null,distance=8;for(const f of features.filter(f=>f.kind==='sketch'&&!f.groupHidden&&!sketchSelectionLocked(f)))for(const edge of sketchSegments(f)){const a=screenPoint(edge.a),b=screenPoint(edge.b),dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x-a.x-t*dx,y-a.y-t*dy);if(a.z>=-1&&a.z<=1&&d<distance){distance=d;best={f,edge,point:edge.a.clone().lerp(edge.b,t).toArray()};}}if(!best)return false;const mirrorReference=!best.f.arc&&['line','rect','polyline','region'].includes(best.f.profile)?{featureId:best.f.id,index:best.edge.index}:null;const pipe=$('tools-dialog').open&&$('cad-command').value==='pipe';if(pipe){const path=pipeSketchSources().find(f=>pipePathIncludes(f,best.f.id));if(path){selectSketchPath(path);sketchMirrorEdge=mirrorReference;sketchMoveReference={featureId:best.f.id,index:best.edge.index,point:best.point};return true;}}if(!event.ctrlKey&&!event.metaKey&&!$('tools-dialog').open&&(!sketchConstraintsEnabled(features)||!constraintEdges(best.f).length)){const path=pipeSketchPaths(features.filter(f=>!f.groupHidden)).find(f=>pipePathIncludes(f,best.f.id));if(path?.pathSegments?.length>1&&!path.pathError){selectSketchPath(path);sketchMirrorEdge=mirrorReference;sketchMoveReference={featureId:best.f.id,index:best.edge.index,point:best.point};return true;}}if(!event.ctrlKey&&!event.metaKey){clearEdgeSelection();clearFaceSelection();}const {f,edge}=best;if(['ellipse','spline'].includes(f.profile)&&!event.ctrlKey&&!event.metaKey&&!$('tools-dialog').open){selectFeature(f.id,edge.index);selectedSketchSegments.set(f.id,new Set(sketchSegments(f).map(e=>e.index)));sketchMoveReference={featureId:f.id,index:edge.index,point:best.point};return true;}const indices=(['circle','ellipse','spline'].includes(f.profile)||f.arc)?sketchSegments(f).map(e=>e.index):[edge.index];let chosen=selectedSketchSegments.get(f.id)||new Set();const remove=indices.every(i=>chosen.has(i));for(const i of indices)remove?chosen.delete(i):chosen.add(i);if(chosen.size)selectedSketchSegments.set(f.id,chosen);else selectedSketchSegments.delete(f.id);selected=null;selectedFace=null;selectedSurface=null;chosenRegion=null;dropPreview();sketchMirrorEdge=mirrorReference;sketchMoveReference={featureId:best.f.id,index:best.edge.index,point:best.point};showSketchSelection();return true;}
function selectedSketchAt(event){
 const bounds=renderer.domElement.getBoundingClientRect(),x=event.clientX-bounds.left,y=event.clientY-bounds.top;
 const candidates=new Map(selectedSketchSegments),selectedFeature=features.find(f=>f.id===selected&&f.kind==='sketch'&&!f.groupHidden);
 if(selectedFeature&&!candidates.has(selectedFeature.id))candidates.set(selectedFeature.id,new Set(sketchSegments(selectedFeature).map(edge=>edge.index)));
 let best=null,distance=12;
 for(const [id,indices] of candidates){
  const f=features.find(item=>item.id===id&&item.kind==='sketch'&&!item.groupHidden);if(!f)continue;
  for(const edge of sketchSegments(f)){if(!indices.has(edge.index))continue;
   const a=screenPoint(edge.a),b=screenPoint(edge.b);if(a.z<-1||a.z>1||b.z<-1||b.z>1)continue;
   const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x-a.x-t*dx,y-a.y-t*dy);
   if(d<distance){distance=d;best=f;}
  }
 }
 return best;
}
let gridCellHighlight=null;
function closeSolidFaceMenu(restoreFocus=false){if(gridCellHighlight){disposeObject(gridCellHighlight);gridCellHighlight=null;}const menu=$('solid-face-menu');if(!menu)return;const focused=menu.contains(document.activeElement);menu.remove();if(restoreFocus&&focused)renderer.domElement.focus();}
function addEndpointPoint(source,point){
 const f=features.find(f=>f.id===source.id&&f.kind==='sketch'&&!f.groupHidden);if(!f)return;
 if(existingEndpointPoint(features,f,point)){notify('この端点にはすでに点があります');return;}
 try{const next=endpointSketchPoint(f,point,crypto.randomUUID());validateFeature(next);setProject([...features,next]);notify('スケッチ'+f.groupNumber+' の端点に点を追加しました');}catch(error){notify(appErrorMessage(error));}
}
function openSketchEndpointMenu(event){
 if(stage==='extrusion'||pendingExtrude||deletingSketch||holeActive||moveTool?.active||imageReferences?.picking||extrusionBusy||document.querySelector('dialog[open]')||!faceMenuPointerTarget(event))return false;
 const rect=renderer.domElement.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;let best=null,distance=11;
 for(const f of features)for(const point of sketchEndpoints(f)){
  if(sketch&&Math.abs(point.dot(sketchBasis.n)-sketchOrigin.dot(sketchBasis.n))>1e-5)continue;
  const p=screenPoint(point),d=Math.hypot(p.x-x,p.y-y);if(p.z<-1||p.z>1||d>=distance)continue;
  distance=d;best={f,point};
 }
 if(!best)return false;const {f,point}=best;
 closeSolidFaceMenu();$('sketch-group-menu')?.remove();selectionPicker?.close();splineEditor?.closeMenu();
 const menu=document.createElement('div');menu.id='solid-face-menu';menu.setAttribute('role','menu');menu.setAttribute('aria-label','スケッチ端点の操作');
 const title=document.createElement('div');title.className='solid-face-menu-title';title.textContent='スケッチ'+f.groupNumber+' の端点 · X '+fmt(point.x)+' / Y '+fmt(point.y)+' / Z '+fmt(point.z)+' mm';
 const button=document.createElement('button');button.id='context-sketch-endpoint-point';button.type='button';button.setAttribute('role','menuitem');button.textContent=existingEndpointPoint(features,f,point)?'この端点には点を配置済み':'この端点に点を追加';button.disabled=!!existingEndpointPoint(features,f,point);button.onclick=()=>{closeSolidFaceMenu();addEndpointPoint(f,point);};menu.append(title,button);
 document.body.append(menu);const box=menu.getBoundingClientRect();menu.style.left=Math.max(8,Math.min(event.clientX,innerWidth-box.width-8))+'px';menu.style.top=Math.max(8,Math.min(event.clientY,innerHeight-box.height-8))+'px';if(!button.disabled)button.focus({preventScroll:true});return true;
}
function addQrGridMenuButton(menu,point,basis){
 const center=point.clone();if($('snap-enabled').checked){const uv=[center.dot(basis.u),center.dot(basis.v)].map(v=>Math.round(v/gridStep)*gridStep),offset=center.dot(basis.n);center.copy(basis.u).multiplyScalar(uv[0]).addScaledVector(basis.v,uv[1]).addScaledVector(basis.n,offset);}
 const placement={point:center.toArray(),frame:Object.fromEntries(['u','v','n'].map(k=>[k,basis[k].toArray()]))};const button=document.createElement('button');button.id='context-qr-code';button.type='button';button.setAttribute('role','menuitem');button.textContent='QRコード作成';button.onclick=()=>{closeSolidFaceMenu();bodyDisplay?.stopExploded();finishSketch(false);dropPreview();clearFaceSelection();clearEdgeSelection();selectedFace=null;selected=null;stage='model';chosenRegion=null;selectedRegions=[];syncFields();$('measurement').hidden=true;qrCodeController.open(placement);};menu.append(button);return button;
}
function openQrGridMenu(event){
 if(stage==='extrusion'||pendingExtrude||holeActive||deletingSketch||moveTool?.active||imageReferences?.picking||extrusionBusy||document.querySelector('dialog[open]')||event.target!==renderer.domElement)return false;
 if(canResumeSelectedSketch()&&selectedSketchAt(event))return false;
 const face=referenceFaceGrid(sketch?sketchWorkingFace:selectedFace),basis=face?basisFor(face):sketch?sketchBasis:basisFor({plane:gridPlane});if(!(sketchGrid?.visible||grid.visible))return false;
 const offset=face?face.offset:sketch?sketchOrigin.dot(basis.n):0,rect=renderer.domElement.getBoundingClientRect(),shift=face?.bodyId&&!sketch?bodyDisplay?.offset(face.bodyId)||new THREE.Vector3():new THREE.Vector3();pointer.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2);raycaster.setFromCamera(pointer,camera);const point=raycaster.ray.intersectPlane(new THREE.Plane(basis.n,-offset-shift.dot(basis.n)),new THREE.Vector3());if(!point)return false;
 const hit=pickBodies(raycaster,meshes)[0];if(hit&&hit.distance<point.distanceTo(raycaster.ray.origin)-.05)return false;point.sub(shift);if(face?.kind==='plane'&&!faceGridContains(face,[point.dot(basis.u),point.dot(basis.v)],'face'))return false;
 closeSolidFaceMenu();$('sketch-group-menu')?.remove();selectionPicker?.close();const menu=document.createElement('div');menu.id='solid-face-menu';menu.setAttribute('role','menu');menu.setAttribute('aria-label','グリッド位置の操作');const button=addQrGridMenuButton(menu,point,basis);document.body.append(menu);const box=menu.getBoundingClientRect();menu.style.left=Math.max(8,Math.min(event.clientX,innerWidth-box.width-8))+'px';menu.style.top=Math.max(8,Math.min(event.clientY,innerHeight-box.height-8))+'px';button.focus();return true;
}
function openGridCellMenu(event){
 if(!sketchGrid?.visible||stage==='extrusion'||pendingExtrude||holeActive||moveTool?.active||imageReferences?.picking||extrusionBusy||document.querySelector('dialog[open]')||event.target!==renderer.domElement)return false;
 const face=referenceFaceGrid(sketch?sketchWorkingFace:selectedFace);if(!face)return false;const basis=basisFor(face),shift=sketch?new THREE.Vector3():bodyDisplay?.offset(face.bodyId)||new THREE.Vector3(),offset=sketch?sketchOrigin.dot(basis.n):face.offset;
 const rect=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2);raycaster.setFromCamera(pointer,camera);const point=raycaster.ray.intersectPlane(new THREE.Plane(basis.n,-offset-shift.dot(basis.n)),new THREE.Vector3());if(!point)return false;
 const hit=pickBodies(raycaster,meshes)[0];if(hit&&hit.distance<point.distanceTo(raycaster.ray.origin)-.05)return false;
 point.sub(shift);const step=Number(host.dataset.sketchGridDisplayStep)||gridStep,scope=face.kind==='plane'?'face':face.bodyId&&face.outer?$('face-grid-scope').value:'unlimited',patches=JSON.parse(host.dataset.sketchGridExtensions||'[]'),cellPoint=[point.dot(basis.u),point.dot(basis.v)],occluders=gridCellOccluders({...face,offset},cellPoint,step,[...meshes.values()],{shift,displayOffset:id=>bodyDisplay?.offset(id)||new THREE.Vector3()}),regions=faceGridCellRegions({...face,offset},cellPoint,step,{mode:scope,patches,occluders});if(!regions.length)return false;
 closeSolidFaceMenu();$('sketch-group-menu')?.remove();selectionPicker?.close();gridCellHighlight=new THREE.Group();for(const r of regions){const mesh=new THREE.Mesh(regionFaceGeometry(r),new THREE.MeshBasicMaterial({color:0x087eac,transparent:true,opacity:.45,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));mesh.renderOrder=6;gridCellHighlight.add(mesh);}scene.add(gridCellHighlight);
 const menu=document.createElement('div');menu.id='solid-face-menu';menu.setAttribute('role','menu');menu.setAttribute('aria-label','紫グリッドの1マスの操作');const title=document.createElement('div');title.className='solid-face-menu-title';title.textContent='紫グリッド '+fmt(step)+' × '+fmt(step)+' mm（'+fmt(regions.reduce((s,r)=>s+r.area,0))+' mm²）';
 const button=document.createElement('button');button.id='context-grid-cell-extrude';button.type='button';button.setAttribute('role','menuitem');button.textContent='この1マスを押し出す';button.onclick=()=>{closeSolidFaceMenu();const source=face.bodyId;finishSketch(false);clearFaceSelection();clearEdgeSelection();selectedFace=null;selected=null;stage='model';selectedRegions=regions;chosenRegion=regions.at(-1);pendingOperation=source?'join':'new';beginExtrusion('solid',{preserveView:true});$('status').textContent='グリッドの残っている部分を押し出します。距離と操作を指定してください';};menu.append(title,button);
 if(face.bodyId){
  const uv=cellPoint.map(value=>(Math.floor(value/step)+.5)*step),center=basis.u.clone().multiplyScalar(uv[0]).addScaledVector(basis.v,uv[1]).addScaledVector(basis.n,offset);
  for(const [role,label] of [['male','ここに簡易ボスのオスを追加'],['female','ここに簡易ボスのメス穴を追加']]){const add=document.createElement('button');add.id='context-simple-boss-'+role;add.type='button';add.setAttribute('role','menuitem');add.textContent=label;add.onclick=()=>{closeSolidFaceMenu();finishSketch(false);dropPreview();clearFaceSelection();clearEdgeSelection();selectedFace=null;selected=null;stage='model';chosenRegion=null;selectedRegions=[];syncFields();$('measurement').hidden=true;simpleBossController.open({target:face.bodyId,point:center.toArray(),normal:basis.n.toArray(),role});};menu.append(add);}
 }
 addQrGridMenuButton(menu,point,basis);
 addEnclosureGroundMenu(menu);
 if(!sketch&&selectedFace?.bodyId){const ground=document.createElement('button');ground.id='context-opposite-face-ground';ground.type='button';ground.setAttribute('role','menuitem');ground.textContent='反対面をXYに接地';ground.onclick=groundOppositeFace;menu.append(ground);}
 document.body.append(menu);const bounds=menu.getBoundingClientRect();menu.style.left=Math.max(8,Math.min(event.clientX,innerWidth-bounds.width-8))+'px';menu.style.top=Math.max(8,Math.min(event.clientY,innerHeight-bounds.height-8))+'px';button.focus();return true;
}
function openRibMinimumMenu(event){
 const ids=selectionBodyIds().filter(id=>meshes.get(id)?.visible);if(!ids.length||(ids.length===1&&!selectedBodies.has(ids[0]))||!canResumeSelectedSketch()||stage!=='model'||extrusionBusy||machiningBusy)return false;
 closeSolidFaceMenu();$('sketch-group-menu')?.remove();const menu=document.createElement('div');menu.id='solid-face-menu';const existing=selectedRibFeature(features,ids),pitch=addRibContextOptions(menu,options=>{closeSolidFaceMenu();if(options.mode==='remove'){if(!features.includes(existing)){notify('モデルが変更されました。選び直してください。');return;}ribRemovalController.open(existing,ids);return;}if(options.mode==='edit'){if(!features.includes(existing)){notify('モデルが変更されました。選び直してください。');return;}if(existing.spec.type==='reinforcementRibLayout')getRibAutoLayout().open(existing);else getReinforcementRib().open(existing.spec.target,existing);return;}openRibAutoLayout(options);},{selectedCount:ids.length,existing});document.body.append(menu);const bounds=menu.getBoundingClientRect();menu.style.left=Math.max(8,Math.min(event.clientX,innerWidth-bounds.width-8))+'px';menu.style.top=Math.max(8,Math.min(event.clientY,innerHeight-bounds.height-8))+'px';pitch.focus();pitch.select?.();return true;
}
function openSolidFaceMenu(event){
 closeSolidFaceMenu();$('sketch-group-menu')?.remove();
 if(!canResumeSelectedSketch()||stage==='extrusion'||oppositePlaneBusy)return false;
 const r=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-r.left)/r.width*2-1,1-(event.clientY-r.top)/r.height*2);raycaster.setFromCamera(pointer,camera);
 const hit=pickBodies(raycaster,meshes)[0];if(!hit)return false;
 clearBodySelection();chooseFace(hit);if(!selectedFace?.bodyId)return false;
 const menu=document.createElement('div');menu.id='solid-face-menu';menu.setAttribute('role','menu');menu.setAttribute('aria-label','選択したソリッド平面の操作');
 const title=document.createElement('div');title.className='solid-face-menu-title';title.textContent='選択したソリッドの平面';
 const button=document.createElement('button');button.id='context-opposite-face-ground';button.type='button';button.setAttribute('role','menuitem');button.textContent='反対面をXYに接地';button.title=oppositePlaneButton.title;button.onclick=groundOppositeFace;
 menu.append(title,button);addEnclosureGroundMenu(menu);document.body.append(menu);const bounds=menu.getBoundingClientRect();menu.style.left=Math.max(8,Math.min(event.clientX,innerWidth-bounds.width-8))+'px';menu.style.top=Math.max(8,Math.min(event.clientY,innerHeight-bounds.height-8))+'px';button.focus();return true;
}
function canResumeSelectedSketch(){return !sketch&&!deletingSketch&&!moveTool?.active&&!holeActive&&!pendingExtrude&&!imageReferences?.picking&&!document.querySelector('dialog[open]');}
function openSketchResumeMenu(event,f){
 $('sketch-group-menu')?.remove();
 const menu=document.createElement('button');menu.id='sketch-group-menu';menu.type='button';menu.textContent='このスケッチグループを続きから描く';
 Object.assign(menu.style,{position:'fixed',left:Math.max(0,Math.min(event.clientX,innerWidth-280))+'px',top:Math.max(0,Math.min(event.clientY,innerHeight-52))+'px',zIndex:1000,background:'white',color:'#173a4f',padding:'10px 16px',border:'1px solid #84aabd',borderRadius:'6px',boxShadow:'0 4px 14px #173a4f33'});
 menu.onclick=()=>{menu.remove();editSketchGroup(f.groupId);$('new-line').click();$('status').textContent='スケッチ'+f.groupNumber+' に線を追加します。新しい始点をクリックしてください';};
 menu.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();menu.remove();}};
 document.body.append(menu);menu.focus();
}
let sketchRightDown=null;
function faceMenuPointerTarget(event){return event.target===renderer.domElement||!!event.target.closest?.('.center-marker');}
document.addEventListener('pointerdown',e=>{if(e.button===2&&faceMenuPointerTarget(e)){sketchRightDown={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,menuOpen:!!($('solid-face-menu')||$('sketch-group-menu'))};if(sketch&&$('profile').value==='spline')updateSplinePreview();}},{capture:true});
document.addEventListener('pointermove',e=>{if(e.pointerId===sketchRightDown?.id&&Math.hypot(e.clientX-sketchRightDown.x,e.clientY-sketchRightDown.y)>5)sketchRightDown.moved=true;},{capture:true});
document.addEventListener('pointerup',e=>{
 if(filletInspectionOpen()||nutPocketController?.active){sketchRightDown=null;return;}
 if(e.button!==2||e.pointerId!==sketchRightDown?.id)return;
 const menuOpen=sketchRightDown.menuOpen,moved=sketchRightDown.moved||Math.hypot(e.clientX-sketchRightDown.x,e.clientY-sketchRightDown.y)>5;sketchRightDown=null;if(moved)return;
 e.preventDefault();
 if((sketch||selected)&&stage==='sketch'&&channelMode&&!document.querySelector('dialog[open]')){
  cycleChannelOpening();return;
 }
 if(ribContactMenu.open(e))return;
 if(menuOpen)return;
 if(openRibMinimumMenu(e))return;
 if(switchConnectedSketch())return;
 if(toggleLineConstruction())return;
 if(openSketchEndpointMenu(e))return;
 if(splineEditor?.openPointMenu(e))return;
 if(openGridCellMenu(e))return;
 if(openQrGridMenu(e))return;
 if(canResumeSelectedSketch()){
  const f=selectedSketchAt(e);if(f){closeSolidFaceMenu();openSketchResumeMenu(e,f);return;}
  if(openSolidFaceMenu(e))return;
 }
 // Share the Escape action without changing the keyboard's pressed/keyup state.
 queueMicrotask(performToolEscape);
},{capture:true});
document.addEventListener('contextmenu',e=>{if(faceMenuPointerTarget(e))e.preventDefault();});
for(const type of ['pointercancel','lostpointercapture'])document.addEventListener(type,e=>{if(e.pointerId===sketchRightDown?.id)sketchRightDown=null;});
window.addEventListener('blur',()=>{sketchRightDown=null;});
$('select-sketch-edge').onclick=()=>{finishSketch(false);stage='sketch';selected=null;dropPreview();syncFields();$('status').textContent='スケッチの線や点をクリック · Ctrl＋クリックで複数選択';};

let arcDrag=null,arcPreview=null;
function clearArcDrag(){if(arcDrag){clearSketchSnapChoice();delete host.dataset.sizeSnap;}if(arcPreview){disposeObject(arcPreview);arcPreview=null;}arcDrag=null;delete host.dataset.arcPreview;}
function startArcDrag(e){if(e.button!==0||!sketch||!firstPoint||$('profile').value!=='line')return;const rect=host.getBoundingClientRect(),p=screenPoint(firstPoint);if(Math.hypot(e.clientX-rect.left-p.x,e.clientY-rect.top-p.y)>12)return;let tangent=[1,0];for(const f of [...features].reverse()){if(f.kind!=='sketch'||f.groupHidden)continue;const edges=sketchSegments(f),last=edges.at(-1),first=edges[0];if(last&&last.b.distanceTo(firstPoint)<1e-5){const d=last.b.clone().sub(last.a);tangent=f.arc?.endTangent||[d.dot(sketchBasis.u),d.dot(sketchBasis.v)];break;}if(first&&first.a.distanceTo(firstPoint)<1e-5){const d=first.a.clone().sub(first.b);tangent=[d.dot(sketchBasis.u),d.dot(sketchBasis.v)];break;}}const candidates=[];for(const f of features.filter(f=>f.kind==='sketch'&&!f.groupHidden))for(const edge of sketchSegments(f)){let d;if(edge.a.distanceTo(firstPoint)<1e-5)d=edge.a.clone().sub(edge.b);else if(edge.b.distanceTo(firstPoint)<1e-5)d=edge.b.clone().sub(edge.a);if(d){const t=[d.dot(sketchBasis.u),d.dot(sketchBasis.v)],length=Math.hypot(...t);if(length>1e-7)candidates.push(t.map(v=>v/length));}}arcDrag={start:firstPoint.clone(),tangent,candidates,x:e.clientX,y:e.clientY,moved:false,result:null};renderer.domElement.setPointerCapture(e.pointerId);}
function updateArcDrag(e){if(!arcDrag)return;if(Math.hypot(e.clientX-arcDrag.x,e.clientY-arcDrag.y)<5&&!arcDrag.moved)return;arcDrag.moved=true;let hit=planePoint(e);if(!hit)return;const uv=p=>[p.dot(sketchBasis.u),p.dot(sketchBasis.v)];if(!arcDrag.sideChosen){const d=hit.clone().sub(arcDrag.start);if(arcDrag.candidates.length){const uv=[d.dot(sketchBasis.u),d.dot(sketchBasis.v)];arcDrag.tangent=arcDrag.candidates.reduce((best,t)=>Math.abs(t[0]*uv[0]+t[1]*uv[1])>Math.abs(best[0]*uv[0]+best[1]*uv[1])?t:best,arcDrag.candidates[0]);}const t=sketchBasis.u.clone().multiplyScalar(arcDrag.tangent[0]).addScaledVector(sketchBasis.v,arcDrag.tangent[1]).normalize(),along=d.dot(t);if(Math.abs(along)>viewHeight()/host.clientHeight*5){if(along<0)arcDrag.tangent=arcDrag.tangent.map(v=>-v);arcDrag.sideChosen=true;}}
 let arc=tangentArc(uv(arcDrag.start),uv(hit),arcDrag.tangent);
 const result=arc&&arcRadiusSnap({...sizeOptions(e),enabled:$('snap-enabled').checked&&snapSettings.value.targets.size,
  start:arcDrag.start,point:hit,project:screenPoint,kind:host.dataset.snapKind,radius:arc.radius,previous:snapHistory.arc});
 snapHistory.arc=result?.target;
 if(result){
  hit=result.point;arc=tangentArc(uv(arcDrag.start),uv(hit),arcDrag.tangent);
  host.dataset.sizeSnap='arc';
 }
 arcDrag.result=arc;arcDrag.end=hit.clone();dropPreview();if(arcPreview){disposeObject(arcPreview);arcPreview=null;}if(!arc){$('status').textContent='円弧になる方向へドラッグしてください';return;}const offset=sketchOrigin.dot(sketchBasis.n),points=arc.points.map(p=>sketchBasis.u.clone().multiplyScalar(p[0]).addScaledVector(sketchBasis.v,p[1]).addScaledVector(sketchBasis.n,offset));arcPreview=sketchLine(new THREE.BufferGeometry().setFromPoints(points),{color:0x087ca5,depthTest:false,order:10});arcPreview.renderOrder=10;scene.add(arcPreview);host.dataset.arcPreview='true';showSnap(hit);$('status').textContent='接線円弧 · 半径 '+fmt(arc.radius)+' mm · 離して確定 / Escで中止';}
function commitArcDrag(e){updateArcDrag(e);const drag=arcDrag;if(!drag?.result){clearArcDrag();return;}const arc=drag.result,end=drag.end.clone(),f={...current(),id:crypto.randomUUID(),name:'接線円弧',kind:'sketch',mode:'solid',profile:'polyline',points:arc.points,closed:false,arc:{endTangent:arc.endTangent},x:sketchOrigin.x,y:sketchOrigin.y,z:sketchOrigin.z};try{setProject([...features,f]);clearArcDrag();firstPoint=end;lastDrawPoint=null;chainCount++;draftTouched=false;dropPreview();$('lock-length').checked=false;$('lock-angle').checked=false;sketchMarker?.position.copy(end);if(!$('continuous-line').checked||(chainCount>=3&&chainStart?.distanceTo(end)<1e-5))finishSketch(false);$('status').textContent='円弧を追加しました · 続けてクリックで線分 / 終点からドラッグで円弧';}catch(error){clearArcDrag();notify(appErrorMessage(error));}}
renderer.domElement.addEventListener('pointercancel',()=>clearArcDrag());

let mirrorSketchSelection=[],mirrorSourceSelection=new Map(),solidMirrorFaceReference=null,mirrorDistanceState=null;
function solidMirrorTargets(){return [...($('solid-mirror-targets')?.querySelectorAll('input:checked')||[])].map(input=>input.value);}
function dialogMirrorPlane(kind){return kind==='FACE'&&solidMirrorFaceReference?clone(solidMirrorFaceReference):selectedMirrorPlane(kind);}
function mirrorSketchSources(){
 const target=$('cad-target')?.value;
 if(target==='sketch-selection')return mirrorSketchSelection;
 if(target?.startsWith('sketch-group:'))return features.filter(f=>f.kind==='sketch'&&f.groupId===target.slice(13));
 const f=features.find(f=>f.id===target&&f.kind==='sketch');return f?[f]:[];
}
function renderSketchMirrorFields(){
 mirrorDistanceState=null;solidMirrorFaceReference=selectedFace?.bodyId?selectedMirrorPlane('FACE'):null;
 const bodies=document.createElement('fieldset');bodies.id='solid-mirror-targets';const legend=document.createElement('legend');legend.textContent='まとめてミラーするボディ';bodies.append(legend);
 const initial=new Set(selectionBodyIds());if(!initial.size&&$('cad-target').value)initial.add($('cad-target').value);
 for(const id of meshes.keys()){const row=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.value=id;input.checked=initial.has(id);row.append(input,document.createTextNode(bodyDisplayName(id)));bodies.append(row);}
 const count=document.createElement('p');count.id='solid-mirror-count';count.className='hint';bodies.append(count);$('cad-mirrorMode').closest('label').before(bodies);
 bodies.addEventListener('input',()=>{count.textContent=solidMirrorTargets().length+' ボディを同じ基準面でミラー';previewSketchMirror();});
 count.textContent=solidMirrorTargets().length+' ボディを同じ基準面でミラー';
 $('cad-target').addEventListener('change',()=>{for(const input of bodies.querySelectorAll('input'))input.checked=input.value===$('cad-target').value;count.textContent=solidMirrorTargets().length+' ボディを同じ基準面でミラー';previewSketchMirror();});

 mirrorSourceSelection=new Map([...selectedSketchSegments].map(([id,edges])=>[id,new Set(edges)]));
 mirrorSketchSelection=features.filter(f=>f.kind==='sketch'&&selectedSketchSegments.has(f.id)).flatMap(f=>selectedSketchParts(f,selectedSketchSegments.get(f.id)));
 const target=$('cad-target'),plane=$('cad-plane');target.closest('label').firstChild.textContent='対象（ボディ／スケッチ）';
 const groups=new Map();for(const f of features.filter(f=>f.kind==='sketch')){target.add(new Option('スケッチ図形：'+f.name,f.id));if(f.groupId&&!groups.has(f.groupId))groups.set(f.groupId,f.groupNumber);}
 for(const [id,number] of groups)target.add(new Option('スケッチ'+number+' 全体','sketch-group:'+id));
 if(mirrorSketchSelection.length)target.add(new Option('選択したスケッチの線・図形（'+mirrorSketchSelection.length+'個）','sketch-selection'));
 if(mirrorSketchSelection.length)target.value='sketch-selection';else if(features.some(f=>f.id===selected&&f.kind==='sketch'))target.value=selected;
 plane.add(new Option('作図面の横軸（横に走る軸）','U'));plane.add(new Option('作図面の縦軸（縦に走る軸）','V'));
 const label=document.createElement('label');label.id='sketch-mirror-axis-label';label.textContent='基準にする直線';
 const axis=document.createElement('select');axis.id='sketch-mirror-axis';axis.add(new Option('画面で直線・辺を選択',''));
 for(const f of features.filter(f=>f.kind==='sketch'&&!f.groupHidden&&!f.arc&&['line','rect','polyline'].includes(f.profile)))for(const edge of sketchSegments(f).slice(0,500)){if(edge.a.distanceTo(edge.b)>1e-7)axis.add(new Option(f.name+' · 辺'+(edge.index+1),JSON.stringify([f.id,edge.index])));}
 label.append(axis);$('cad-fields').append(label);
 const placement=document.createElement('fieldset');placement.id='mirror-placement-options';placement.innerHTML='<legend>コピーの位置</legend><div class="mirror-reset-actions"><button type="button" id="mirror-reset-origin" title="元とコピーの中心を重ねます">元と重ねる（0 mm）</button><button type="button" id="mirror-reset-reference">選んだ辺の隣に戻す</button></div><label>配置方法<select id="mirror-placement-mode"><option value="distance">中心の移動距離で指定</option><option value="gap">端と端のすき間で指定</option></select></label><div id="mirror-gap-fields" hidden><label>すき間 (mm)<input id="mirror-gap" type="number" min="0" max="10000" step="any" value="0"></label><label>配置する側<select id="mirror-gap-side"><option value="1">今の側</option><option value="-1">反対側</option></select></label><p class="hint">選んだ図形全体とコピーの、ミラー方向の端から端までのすき間です。</p></div>';$('cad-offset').closest('label').after(placement);
 placement.dataset.direction='1';const placementMode=$('mirror-placement-mode');placementMode.addEventListener('input',event=>event.stopPropagation());
 placementMode.addEventListener('change',()=>{if(placementMode.value==='gap'&&mirrorDistanceState){const d=mirrorCopyTravel(mirrorDistanceState.center,mirrorDistanceState.spec,mirrorDistanceState.offset);if($('cad-offset').value.trim()===''||!Number.isFinite(Number($('cad-offset').value)))$('cad-offset').value=mirrorDistanceState.value;placement.dataset.direction=String(Math.sign(d)||Math.sign(mirrorCopyTravel(mirrorDistanceState.center,mirrorDistanceState.spec,0))||1);$('mirror-gap-side').value='1';}updateMirrorPlacementUI();previewSketchMirror();});
 for(const id of ['mirror-gap','mirror-gap-side'])$(id).addEventListener('input',event=>{event.stopPropagation();previewSketchMirror();});
 const reset=original=>{try{const sources=mirrorSketchSources();if(!sources.length)return;placementMode.value='distance';updateMirrorPlacementUI();$('cad-offset').value=mirrorDistanceState?.value??0;sketchMirrorSpec(sources[0]);setMirrorDialogOffset(original?mirrorCopyOffset(mirrorDistanceState.center,mirrorDistanceState.spec,0):0);}catch(error){$('cad-error').textContent=appErrorMessage(error);}};
 $('mirror-reset-origin').onclick=()=>reset(true);$('mirror-reset-reference').onclick=()=>reset(false);
 const gridAxis=document.createElement('div');gridAxis.id='mirror-grid-axis-controls';gridAxis.innerHTML='<p id="mirror-grid-axis-status" class="hint" role="status"></p><button id="mirror-grid-axis-reset" type="button">2点を選び直す</button>';$('cad-fields').append(gridAxis);$('mirror-grid-axis-reset').onclick=()=>{mirrorGridAxis.clear();updateMirrorGridStatus();previewSketchMirror();};
 const update=()=>{const sketch=mirrorSketchSources().length>0,offset=$('cad-offset');updateMirrorPlacementUI();offset.closest('label').firstChild.textContent=sketch?'コピーの移動距離 (mm)':'オフセット距離 (mm)';offset.min=sketch?-20000:-10000;offset.max=sketch?20000:10000;bodies.hidden=sketch;const joinOption=[...$('cad-mirrorMode').options].find(o=>o.value==='ミラー＋結合');joinOption.disabled=sketch;if(sketch&&$('cad-mirrorMode').value==='ミラー＋結合')$('cad-mirrorMode').value='コピー';for(const option of plane.options)if(['U','V'].includes(option.value))option.disabled=!sketch;if(!sketch&&['U','V'].includes(plane.value))plane.value='YZ';label.hidden=!sketch||plane.value!=='LINE';gridAxis.hidden=!['GRID','POINTS'].includes(plane.value);updateMirrorGridStatus();$('cad-help').textContent=sketch?'コピーは元を残し、反転移動は元を置き換えます。グリッド線は1クリックで指定できます。入力値と矢印の表示は、元の図形の中心からコピーの中心までの移動距離です。元と同じ位置が0 mmです。グリッド吸着中は緑色、Shiftで微調整できます。':'コピー先を水色でプレビューします。ミラー＋結合は元とコピーをペアごとに結合し、一体化できない場合は別ボディで残します。対象はチェックで複数選べます。基準面は共通です。';};
 if(mirrorSketchSources().length)plane.value='V';
 target.addEventListener('change',()=>{mirrorGridAxis.clear();update();});plane.addEventListener('input',update);plane.addEventListener('change',()=>{mirrorGridAxis.clear();update();previewSketchMirror();});update();
}
function updateMirrorGridStatus(message){
 const status=$('mirror-grid-axis-status');if(!status)return;const points=mirrorGridAxis?.points||[],lineMode=$('cad-plane').value==='GRID',picking=$('cad-command').value==='mirror'&&['GRID','POINTS'].includes($('cad-plane').value);
 $('mirror-grid-axis-controls').hidden=!picking;$('mirror-grid-axis-reset').disabled=!points.length;$('mirror-grid-axis-reset').textContent=lineMode?'線を選び直す':'2点を選び直す';
 status.textContent=message||(lineMode?(points.length===2?'グリッド線を指定しました。別の線をクリックして変更できます。':'グリッド線にカーソルを合わせ、強調された線をクリックしてください。'):points.length===2?'2点を通る線を指定しました。距離で基準の位置をずらせます。':points.length?'1点目を指定しました。2点目をクリックしてください。':'グリッド上の1点目、2点目を順にクリックしてください。グリッド吸着がオンなら交点や線に吸着します。')+(points.length?' '+points.map((p,i)=>(i+1)+'点目：'+p.toArray().map(fmt).join(', ')+' mm').join(' / '):'');
 if(picking)$('cad-apply').disabled=points.length!==2;else $('cad-apply').disabled=false;
 host.dataset.mirrorGridPoints=String(points.length);
}
function mirrorGridFrame(){
 const source=mirrorSketchSources()[0];if(source)return {basis:basisFor(source),offset:planeCoordinates(source).offset};
 const face=selectedFace;return face?{basis:basisFor(face),offset:face.offset}:{basis:basisFor({plane:gridPlane}),offset:0};
}
mirrorGridAxis=createMirrorGridAxis({scene,canvas:renderer.domElement,camera,project:screenPoint,active:()=>$('tools-dialog').open&&$('cad-command').value==='mirror'&&['GRID','POINTS'].includes($('cad-plane')?.value),getMode:()=>$('cad-plane').value,getSpan:()=>viewHeight()*2,getFrame:mirrorGridFrame,getSnap:()=>({step:gridStep,enabled:$('snap-enabled').checked}),onChange:message=>{updateMirrorGridStatus(message);if(!message){$('cad-error').textContent='';previewSketchMirror();}}});
$('tools-dialog').addEventListener('close',()=>{mirrorGridAxis.clear();$('cad-apply').disabled=false;delete host.dataset.mirrorGridPoints;});

function updateMirrorPlacementUI(){
 const panel=$('mirror-placement-options');if(!panel)return;const sketch=mirrorSketchSources().length>0,gap=$('mirror-placement-mode').value==='gap';panel.hidden=!sketch;$('mirror-gap-fields').hidden=!gap;for(const id of ['mirror-gap','mirror-gap-side'])$(id).disabled=!sketch||!gap;$('mirror-gap').required=sketch&&gap;$('cad-offset').readOnly=sketch&&gap;$('mirror-reset-reference').textContent=$('cad-plane').value==='LINE'?'選んだ辺の隣に戻す':'基準位置に戻す';
}
function mirrorDialogOffset(){
 const text=$('cad-offset').value,value=Number(text);if(text.trim()===''||!Number.isFinite(value))throw Error('移動距離を入力してください');if(!mirrorSketchSources().length)return value;
 if(!mirrorDistanceState)return value/2;
 return value===mirrorDistanceState.value?mirrorDistanceState.offset:mirrorCopyOffset(mirrorDistanceState.center,mirrorDistanceState.spec,value);
}
function setMirrorDialogOffset(offset,preview=true){
 if(preview&&$('mirror-placement-mode')?.value==='gap'){$('mirror-placement-mode').value='distance';updateMirrorPlacementUI();}
 const input=$('cad-offset');if(mirrorSketchSources().length&&mirrorDistanceState){mirrorDistanceState.offset=offset;mirrorDistanceState.value=Number(mirrorCopyTravel(mirrorDistanceState.center,mirrorDistanceState.spec,offset).toFixed(4));input.value=mirrorDistanceState.value;}else input.value=offset;
 if(preview)input.dispatchEvent(new Event('input',{bubbles:true}));
}
function syncMirrorCopyDistance(spec){
 let offset=mirrorDialogOffset();const sources=mirrorSketchSources(),sourceChanged=!mirrorDistanceState||sources.length!==mirrorDistanceState.sources.length||sources.some((f,i)=>f!==mirrorDistanceState.sources[i]);let center=mirrorDistanceState?.center;
 if(sourceChanged){const box=new THREE.Box3();for(const f of sources){const g=makeSketchGeometry(f);box.union(new THREE.Box3().setFromBufferAttribute(g.attributes.position));g.dispose();}center=box.getCenter(new THREE.Vector3());}
 const referenceChanged=sourceChanged||['mirrorNormal','mirrorOrigin'].some(key=>spec[key].some((v,i)=>Math.abs(v-mirrorDistanceState.spec[key][i])>1e-9)),gapMode=$('mirror-placement-mode')?.value==='gap';let range=referenceChanged?null:mirrorDistanceState.range;
 if(gapMode){const text=$('mirror-gap').value;if(text.trim()==='')throw Error('すき間を入力してください');if(!range)range=mirrorSketchRange(sources,new THREE.Vector3(...spec.mirrorNormal));if(referenceChanged)$('mirror-placement-options').dataset.direction=String(Math.sign(mirrorCopyTravel(center,spec,0))||1);const side=Number($('mirror-placement-options').dataset.direction)*Number($('mirror-gap-side').value);offset=mirrorGapOffset(range,spec,Number(text),side);}
 const value=referenceChanged||gapMode?Number(mirrorCopyTravel(center,spec,offset).toFixed(4)):Number($('cad-offset').value);
 mirrorDistanceState={sources,center,spec,offset,value,range};if(referenceChanged||gapMode)$('cad-offset').value=value;return offset;
}
function sketchMirrorSpec(source){
 const spec={plane:$('cad-plane').value,offset:0};
 if(['GRID','POINTS'].includes(spec.plane))Object.assign(spec,mirrorGridAxis.spec);
 else if(spec.plane==='LINE'&&$('sketch-mirror-axis').value){
  const [id,index]=JSON.parse($('sketch-mirror-axis').value),f=features.find(f=>f.id===id),edge=f&&sketchSegments(f).find(e=>e.index===index);
  if(!edge)throw Error('基準にする直線を選択してください');
  spec.mirrorNormal=edge.b.clone().sub(edge.a).cross(basisFor(f).n).normalize().toArray();spec.mirrorOrigin=edge.a.toArray();
 }else if(spec.plane==='LINE'&&selectedEdge){
  if(selectedEdge.circle||selectedEdge.arc||selectedEdge.curve)throw Error('基準にする直線の辺を選択してください');
  spec.mirrorNormal=new THREE.Vector3(...selectedEdge.b).sub(new THREE.Vector3(...selectedEdge.a)).cross(basisFor(source).n).normalize().toArray();spec.mirrorOrigin=[...selectedEdge.a];
 }else if(['FACE','LINE'].includes(spec.plane))Object.assign(spec,selectedMirrorPlane(spec.plane));
 const base=sketchMirrorPlane(source,spec),offset=syncMirrorCopyDistance({mirrorNormal:base.normal.toArray(),mirrorOrigin:base.origin.toArray()});return {mirrorNormal:base.normal.toArray(),mirrorOrigin:base.origin.addScaledVector(base.normal,offset).toArray(),offset:0};
}
function mirrorWorkflow(sources,spec){return mirrorSketchWorkflow(features,sources,spec,{move:$('cad-mirrorMode').value==='反転移動',selection:$('cad-target').value==='sketch-selection'?mirrorSourceSelection:null});}
function previewSketchMirror(){
 if(!$('tools-dialog').open||$('cad-command').value!=='mirror')return;
 const sources=mirrorSketchSources();
 clearMachiningPreview(false,!sources.length);
 try{
  let spec,center;
  if(sources.length){
   spec=sketchMirrorSpec(sources[0]);const result=mirrorWorkflow(sources,spec);for(const f of result.copies)validateFeature(f);
   machiningPreview=new THREE.Group();
   if(result.changedIds.length){
    for(const line of sketchGroup.children)if(result.changedIds.includes(line.userData.featureId)){machiningSaved.push([line,line.visible]);line.visible=false;}
    for(const group of [regionGroup,sketchSelectionHighlight].filter(Boolean)){machiningSaved.push([group,group.visible]);group.visible=false;}
    for(const f of result.retained.filter(f=>f.kind==='sketch'&&!features.includes(f)))machiningPreview.add(sketchLine(makeSketchGeometry(f),{planeNormal:basisFor(f).n}));
   }
   for(const f of result.copies){const g=makeSketchGeometry(f);const line=sketchLine(g,{color:0xe7a43b,depthTest:true,order:9});line.traverse(o=>{if(o.material?.color&&o.material.color.getHex()!==0xffffff)o.userData.mirrorPreviewColor=0xe7a43b;});machiningPreview.add(line);}
   center=mirrorDistanceState.center.clone();const normal=new THREE.Vector3(...spec.mirrorNormal);center.addScaledVector(normal,2*(new THREE.Vector3(...spec.mirrorOrigin).sub(center).dot(normal)));scene.add(machiningPreview);host.dataset.sketchMirrorPreview=String(result.copies.length);
  }else{
   const plane=$('cad-plane').value,offset=Number($('cad-offset').value);spec=['FACE','LINE','GRID','POINTS'].includes(plane)?{...dialogMirrorPlane(plane),offset}:{mirrorNormal:{XY:[0,0,1],XZ:[0,1,0],YZ:[1,0,0]}[plane],mirrorOrigin:[0,0,0],offset};
   const ids=solidMirrorTargets();if(!ids.length)throw Error('ミラーするボディを1個以上選択してください');solidMirrorPreview.show(ids,spec);const box=new THREE.Box3();for(const id of ids){const mesh=meshes.get(id);if(mesh)box.union(new THREE.Box3().setFromObject(mesh));}center=box.getCenter(new THREE.Vector3());
  }
  const distance=mirrorDialogOffset(),baseSpec=sources.length?{...spec,mirrorOrigin:new THREE.Vector3(...spec.mirrorOrigin).addScaledVector(new THREE.Vector3(...spec.mirrorNormal),-distance).toArray(),offset:distance}:spec;
  mirrorAxisDrag?.setReference(mirrorAxisReference(mirrorGridFrame(),baseSpec,center,{followCopy:!!sources.length,sourceCenter:sources.length?mirrorDistanceState.center:null}));$('cad-error').textContent='';
 }catch(error){solidMirrorPreview.clear();$('cad-error').textContent=appErrorMessage(error);mirrorAxisDrag?.clear();}
}
async function applySketchMirror(){
 const sources=mirrorSketchSources();if(!sources.length)return false;
 const spec=sketchMirrorSpec(sources[0]),workflow=mirrorWorkflow(sources,spec);for(const f of workflow.copies)validateFeature(f);
 const original=features;let next=workflow.features;cancelMachiningPreview(true);
 if(workflow.changedIds.length){
  const start=Math.min(...workflow.changedIds.map(id=>original.findIndex(f=>f.id===id)));
  if(original.slice(start+1).some(f=>['cadop','extrusion'].includes(f.kind))){
   $('cad-apply').disabled=true;pendingKernelCancel=()=>kernelClient.reset();const result=await kernelClient.run(next,{type:'replay',before:original,start});
   if(features!==original||!$('tools-dialog').open)throw Error('モデルが変更されました。もう一度実行してください');next=result.features;pendingKernelCancel=null;
  }
 }
 setProject(next);clearSketchSelection();selected=null;draftTouched=false;stage='model';syncFields();$('tools-dialog').close();notify(workflow.copies.length+'個のスケッチ図形を'+(workflow.changedIds.length?'反転移動しました':'ミラーしました'));return true;
}
mirrorAxisDrag=createMirrorAxisDrag({host,controls,project:screenPoint,active:()=>$('tools-dialog').open&&$('cad-command').value==='mirror'&&!$('cad-error').textContent,onConfirm:()=>{if(!$('cad-apply').disabled)$('cad-apply').click();},getDistance:mirrorDialogOffset,getDisplayDistance:()=>Number($('cad-offset').value),getEditOptions:()=>({min:Number($('cad-offset').min),max:Number($('cad-offset').max)}),onEditDistance:value=>{if(!mirrorDistanceState||!mirrorSketchSources().length)throw Error('ミラーする図形を選択してください');const offset=mirrorCopyOffset(mirrorDistanceState.center,mirrorDistanceState.spec,value);if(Math.abs(offset)>10000)throw Error('配置が移動できる範囲を超えています');setMirrorDialogOffset(offset);},setDistance:setMirrorDialogOffset,getOptions:()=>({snap:$('snap-enabled').checked,step:gridStep}),getSpan:()=>viewHeight()*2,onSnapChange:snapped=>{machiningPreview?.traverse(o=>{if(o.userData.mirrorPreviewColor!==undefined)o.material.color.setHex(snapped?0x159965:o.userData.mirrorPreviewColor);});solidMirrorPreview.setSnapped(snapped);}});
function selectedMirrorPlane(kind){if(['GRID','POINTS'].includes(kind))return mirrorGridAxis.spec;if(kind==='FACE'){if(!selectedFace)throw Error('基準にするソリッドの平面を先に選択してください');const n=basisFor(selectedFace).n,reference=selectedFace.cadFace||(selectedFace.bodyId&&selectedSurface?.bodyId===selectedFace.bodyId?{bodyId:selectedFace.bodyId,point:selectedSurface.point,normal:n.toArray()}:null);return {mirrorNormal:n.toArray(),mirrorOrigin:n.multiplyScalar(selectedFace.offset).toArray(),...(reference?{mirrorFace:clone(reference)}:{})};}
 let a,b,n;if(selectedEdge){if(selectedEdge.circle||selectedEdge.arc||selectedEdge.curve)throw Error('円周・円弧ではなく直線の辺を選択してください');a=new THREE.Vector3(...selectedEdge.a);b=new THREE.Vector3(...selectedEdge.b);n=basisFor({plane:gridPlane}).n;}else{const entries=[...selectedSketchSegments];if(entries.length!==1||entries[0][1].size!==1)throw Error('基準にする直線を1本選択してください');const f=features.find(f=>f.id===entries[0][0]);if(!f||f.arc||['circle','ellipse','spline'].includes(f.profile))throw Error('基準にする直線を選択してください');const edge=sketchSegments(f).find(e=>entries[0][1].has(e.index));a=edge.a;b=edge.b;n=basisFor(f).n;}
 const normal=b.clone().sub(a).cross(n);if(normal.length()<1e-7)throw Error('辺が基準平面に垂直です。右上の基準平面を切り替えてください');return {mirrorNormal:normal.normalize().toArray(),mirrorOrigin:a.toArray()};}

$('new-polygon').onclick=()=>{startFeature('circle','solid');$('draw').click();polygonMode=true;circleDiameterLocked=false;polygonSize.update();$('polygon-radius').value=Number((15*polygonSize.factor).toFixed(6));notify('中心、頂点の順にクリック · 半径または対辺寸法を選べます');};
$('polygon-radius').addEventListener('input',()=>{circleDiameterLocked=true;previewCircleInput();});
$('polygon-sides').addEventListener('input',()=>{polygonSize.update();clearSketchSnapChoice();if(!firstPoint)return;if(circleDiameterLocked||!lastSketchPointer)previewCircleInput();else refreshSketchSnap();});
$('polygon-dimensions').onsubmit=e=>{e.preventDefault();if(firstPoint)placeEndpoint(lastDrawPoint||firstPoint.clone().addScaledVector(sketchBasis.u,polygonSize.radius()));};

function visibleSketchFeatures(){return features.filter(f=>f.kind!=='sketch'||!f.groupHidden);}
function assignSketchGroups(next,previous=features){
 const numbered=new Map(next.filter(f=>f.kind==='sketch'&&f.groupId&&Number.isInteger(f.groupNumber)&&f.groupNumber>0).map(f=>[f.groupId,f.groupNumber]));
 let number=Math.max(0,...previous.map(f=>f.groupNumber||0),...numbered.values());
 let ref=next.find(f=>f.groupId===activeSketchGroup)||previous.find(f=>f.groupId===activeSketchGroup);
 return next.map(f=>{
  if(f.kind!=='sketch')return f;
  if(f.groupId){
   if(!numbered.has(f.groupId))numbered.set(f.groupId,++number);
   return f.groupNumber===numbered.get(f.groupId)?f:{...f,groupNumber:numbered.get(f.groupId)};
  }
  const old=previous.find(x=>x.id===f.id);
  if(old?.groupId)return {...f,groupId:old.groupId,groupNumber:old.groupNumber,groupHidden:old.groupHidden};
  const same=ref&&!ref.groupHidden&&basisFor(ref).n.distanceTo(basisFor(f).n)<1e-5&&Math.abs(planeCoordinates(ref).offset-planeCoordinates(f).offset)<1e-5;
  const result={...f,groupId:same?ref.groupId:crypto.randomUUID(),groupNumber:same?ref.groupNumber:++number,groupHidden:false};
  ref=result;activeSketchGroup=result.groupId;return result;
 });
}
function updateSketchEditingRows(){
 const number=stage==='sketch'?sketchSession()?.groupNumber:null;
 for(const row of $('sketches').querySelectorAll('[data-sketch-group]')){
  if(row.dataset.pendingSketch&&(stage!=='sketch'||Number(row.dataset.sketchNumber)!==number||features.some(f=>f.kind==='sketch'&&f.groupNumber===number))){forgetTreeRow($('sketches'),row);continue;}
  const editing=number!==null&&Number(row.dataset.sketchNumber)===number;
  row.classList.toggle('sketch-editing',editing);
  const label=row.querySelector('.row-label');
  if(editing)label.setAttribute('aria-current','true');else label.removeAttribute('aria-current');
  row.querySelector('.sketch-editing-badge').hidden=!editing;
 }
 $('sketch-count').textContent=$('sketches').querySelectorAll('[data-sketch-group],[data-surface-projection]').length;
}
async function beginRemainingExtrusions(id){
 if(stage!=='model'||pendingExtrude||extrusionBusy||document.querySelector('dialog[open]')||moveTool?.active){notify('編集中の操作を終了してから残りを押し出してください');return;}
 const progress=sketchExtrusionProgress(features).get(id);
 if(!progress?.remaining.length){notify('未押し出しの閉じた領域はありません');return;}
 if(features.length+progress.remaining.length>150){notify('工程数は150までです。残りの領域を一度に押し出せません');return;}
 finishSketch(false);clearFaceSelection();clearEdgeSelection();selected=null;selectedFace=null;stage='model';
 selectedRegions=progress.remaining.map(r=>({...r,offsetGenerated:true}));chosenRegion=selectedRegions.at(-1);pendingOperation='new';
 host.dataset.selectedRegionCount=String(selectedRegions.length);
 await beginExtrusion('solid',{preserveView:true});
 if(stage==='extrusion'){applyPreviousUnextrudedSettings();if(availableTargets().length){$('unextruded-only').checked=true;$('overlap-only').checked=false;}extrusionManualOperation=true;syncFields();}
 $('status').textContent='未押し出し '+progress.remaining.length+'領域を選択しました。距離と操作を指定してください';
}
function toggleSurfaceSketch(id){
 const next=features.map(f=>f.id!==id?f:{...f,surfaceProjection:{...f.surfaceProjection,hidden:!f.surfaceProjection.hidden}});
 setProject(next);
}
function openSurfaceRelief(initial,feature=null){
 const original=features,index=feature?original.indexOf(feature):original.length;
 const prefix=feature?original.slice(0,index):original;
 const bodies=[...meshes].filter(([id,mesh])=>mesh.visible&&!bodySelectionLocked(id)&&(!feature||id===initial.target))
  .map(([id])=>({id,name:bodyDisplayName(id)}));
 if(!bodies.length){notify('加工するボディを表示して、選択ロックを解除してください。');return;}
 const check=()=>{if(features!==original)throw Error('モデルが変更されました。曲面投影を開き直してください。');};
 const clear=()=>{if(machiningPreview?.userData.finished?.command==='surfaceRelief'){clearMachiningPreview();requestViewportRender();}};
 surfaceReliefEditor.open({
  initial,bodies,editing:!!feature,formatError:appErrorMessage,clear,
  compute:async spec=>{check();const result=await kernelClient.run(prefix,spec);check();return result;},
  preview:(result,spec)=>{
   displayMachiningPreview(result,spec,original,feature?.id);
   machiningSaved.push([surfaceSketchGroup,surfaceSketchGroup.visible]);surfaceSketchGroup.visible=false;
   requestViewportRender();
  },
  onCancel:()=>kernelClient.reset(),
  async apply(result,spec,current){
   check();
   const name=spec.operation==='cut'?'曲面切り取り':'曲面押し出し';
   let next=original.slice();next[index]={...feature,id:feature?.id||spec.id,kind:'cadop',name,spec,...result};
   if(index+1<next.length)next=(await kernelClient.run(next,{type:'replay',before:original,start:index+1})).features;
   check();if(!current())return;
   setProject(next);selected=null;selectedFace=null;chosenRegion=null;stage='model';syncFields();
   notify(name+' '+fmt(spec.distance)+' mm を確定しました。');
  }
 });
}
function showSurfaceSketch(f){
 surfaceSketchDetails(f,{
  relief:(index,operation)=>{
   try{
    const data=f.surfaceProjection,contour=surfaceContour(data,index);
    openSurfaceRelief({id:crypto.randomUUID(),type:'surfaceRelief',operation,distance:2,target:data.bodyId,contour});
   }catch(error){notify(appErrorMessage(error));}
  },
  toggle:()=>toggleSurfaceSketch(f.id),
  remove:()=>{setProject(features.filter(t=>t.id!==f.id));syncFields();},
  pipe:pathId=>{
   openDirectCommand('pipe');
   const field=$('cad-path');
   if(!field)return;
   field.value=pathId;
   field.dispatchEvent(new Event('input',{bubbles:true}));
   field.dispatchEvent(new Event('change',{bubbles:true}));
  }
 });
}
let sketchRowCache=new Map(),curveRowCache=new Map(),sketchMemberCache=new Map();
function createSketchRow(id,f,opening,textId,channels,summary){
  const row=document.createElement('div');row.className='tree-row';row.dataset.sketchGroup=id;row.dataset.sketchNumber=f.groupNumber;
  if(f.pending)row.dataset.pendingSketch='true';
  const label=document.createElement('button');label.className='row-label';
  const title=document.createElement('span');title.textContent='╱ スケッチ'+f.groupNumber;
  const badge=document.createElement('span');badge.className='sketch-editing-badge';badge.textContent='編集中';badge.hidden=true;
  label.append(title,badge);label.onclick=()=>editSketchGroup(id);
  const eye=document.createElement('button');eye.className='eye';eye.hidden=!!f.pending;
  refreshTreeEye(eye,!f.groupHidden,'スケッチ');
  eye.onclick=()=>{
   const hide=eye.getAttribute('aria-pressed')==='true';
   finishSketch(false);dropPreview();
   if(hide&&activeSketchGroup===id){activeSketchGroup=null;editingSketchGroup=null;selected=null;stage='model';draftTouched=false;syncFields();}
   setProject(features.map(x=>x.groupId===id?{...x,groupHidden:hide}:x));
  };
  row.append(label,eye);
  if(opening)row.insertBefore(openingSketchEditButton(id),eye);
  if(textId){const edit=document.createElement('button');edit.type='button';edit.className='text-reedit';edit.dataset.textId=textId;edit.textContent='文字を再編集';edit.title='文字の内容・フォント・サイズ・配置を変更';edit.onclick=()=>backgroundUI(()=>openTextEdit(textId));row.insertBefore(edit,eye);}
  if(channels.length){let target=null;if(channels.length>1){target=document.createElement('select');target.className='channel-edit-target';target.setAttribute('aria-label','再編集するコの字');target.style.cssText='min-width:0;max-width:95px';for(const [i,member] of channels.entries())target.add(new Option('コの字'+(i+1),member));if(channels.includes(selected))target.value=selected;row.insertBefore(target,eye);}const edit=document.createElement('button');edit.type='button';edit.className='channel-reedit';edit.textContent='コの字を再編集';edit.title='幅・高さ・開口方向を変更';edit.onclick=()=>selectFeature(target?.value||channels[0]);row.insertBefore(edit,eye);}
  if(summary){
   const status=document.createElement('small');status.className='sketch-extrusion-progress';status.textContent='済み'+summary.done+'／残り'+summary.remaining.length;
   status.title=summary.total?'閉じた領域の押し出し状況':'押し出せる閉じた領域はありません';
   row.dataset.extrudedRegionCount=String(summary.done);row.dataset.remainingRegionCount=String(summary.remaining.length);row.append(status);
   const extrude=document.createElement('button');extrude.type='button';extrude.className='sketch-remaining-extrude';extrude.textContent='残りを押し出す（'+summary.remaining.length+'）';
   extrude.title='未押し出しの閉じた領域だけを選択して押し出す';extrude.setAttribute('aria-label','スケッチ'+f.groupNumber+'の残り'+summary.remaining.length+'領域を押し出す');
   extrude.hidden=!summary.remaining.length;extrude.disabled=stage!=='model'||!!pendingExtrude;extrude.onclick=async()=>{try{await beginRemainingExtrusions(id);}catch(e){notify(appErrorMessage(e));}};row.append(extrude);
  }
  row.oncontextmenu=e=>{e.preventDefault();if(f.pending)return;document.getElementById('sketch-group-menu')?.remove();const menu=document.createElement('button');menu.id='sketch-group-menu';menu.textContent='再編集';Object.assign(menu.style,{position:'fixed',left:Math.min(e.clientX,innerWidth-140)+'px',top:Math.min(e.clientY,innerHeight-50)+'px',zIndex:1000,background:'white',color:'#173a4f',padding:'10px 24px',border:'1px solid #84aabd',borderRadius:'6px'});menu.onclick=()=>{menu.remove();editSketchGroup(id);};document.body.append(menu);};
 return row;
}
function renderSketchGroups(){
 const rows=[],nextSketches=new Map(),nextCurves=new Map(),children=new Map();
 const progress=sketchExtrusionProgress(features),groups=new Map([...progress].map(([id,g])=>[id,g.members]));
 if(stage==='sketch'&&enteredSketchNumber!==null&&!features.some(f=>f.kind==='sketch'&&f.groupNumber===enteredSketchNumber)){
  const id='pending-sketch-'+enteredSketchNumber;groups.set(id,[{groupId:id,groupNumber:enteredSketchNumber,groupHidden:false,pending:true}]);
 }
 const projected=features.filter(f=>f.surfaceProjection);
 $('sketch-count').textContent=groups.size+projected.length;
 for(const child of [...surfaceSketchGroup.children])disposeObject(child);
 for(const feature of projected){
  drawSurfaceSketch(surfaceSketchGroup,feature);
  const {id,surfaceProjection:curve}=feature,key=[curve.paths.length,!!curve.hidden].join(':');
  let cached=curveRowCache.get(id);
  if(cached?.key!==key)cached={key,row:surfaceSketchRow(feature,{toggle:()=>toggleSurfaceSketch(id),details:()=>selectFeature(id)})};
  nextCurves.set(id,cached);rows.push(cached.row);
 }
 for(const [id,members] of groups){
  const {groupNumber,groupHidden,pending}=members[0],summary=progress.get(id);
  const opening=members.some(hasOpeningSketchSource),textId=members.find(m=>m.textOutline)?.textOutline.id;
  const channels=members.filter(member=>channelParameters(member)).map(m=>m.id);
  const key=JSON.stringify([groupNumber,pending,opening,textId,channels,summary?.done,summary?.total,summary?.remaining.length]);
  let cached=sketchRowCache.get(id);
  if(cached?.key!==key){
   const row=createSketchRow(id,{groupNumber,groupHidden,pending},opening,textId,channels,summary);
   cached={key,row,eye:row.querySelector('.eye'),extrude:row.querySelector('.sketch-remaining-extrude'),target:row.querySelector('.channel-edit-target')};
  }else{
   const disabled=stage!=='model'||!!pendingExtrude;
   refreshTreeEye(cached.eye,!groupHidden,'スケッチ');
   if(cached.extrude&&cached.extrude.disabled!==disabled)cached.extrude.disabled=disabled;
   if(cached.target&&channels.includes(selected))cached.target.value=selected;
  }
  rows.push(cached.row);nextSketches.set(id,cached);
  if(editingSketchGroup===id&&stage==='sketch')for(const [i,member] of members.entries()){
   const featureId=member.id,title='　'+(i+1)+'. '+member.name;
   let child=sketchMemberCache.get(featureId);
   if(!child){
    child=document.createElement('button');child.className='row-label sketch-member';child.onclick=()=>selectFeature(featureId);
   }
   if(child.dataset.sketchMemberOf!==id)child.dataset.sketchMemberOf=id;
   if(child.textContent!==title)child.textContent=title;
   children.set(featureId,child);rows.push(child);
  }
 }
 sketchRowCache=nextSketches;curveRowCache=nextCurves;sketchMemberCache=children;
 setTreeRows($('sketches'),rows);
 updateSketchEditingRows();
 syncSketchNumberTabs();
}
function editSketchGroup(id){const first=features.find(f=>f.groupId===id);if(!first)return;if(sketchSelectionLocked(first)){notify('このスケッチは選択ロック中です。');return;}finishSketch(false);activeSketchGroup=id;editingSketchGroup=id;selectFeature(first.id);renderTree();$('status').textContent='スケッチ'+first.groupNumber+' を編集中 · 一覧から線を選んで寸法変更、作図ツールで追加';}

function canSwitchSketchNumber(){return !extrusionBusy&&!machiningBusy&&!pendingKernelCancel&&!projectSaving&&!projectFileTarget.busy&&!pendingExtrude&&!holeActive&&!moveTool?.active&&!sketchMoveTool?.active&&!sketchVertexRotation?.active&&!document.querySelector('dialog[open]')&&stage!=='extrusion'&&!editingSectionSplitId;}
function syncSketchNumberTabs(){
 if(!sketchNumberTabs)return;const groups=new Map();
 for(const f of features)if(f.kind==='sketch'&&!groups.has(f.groupId))groups.set(f.groupId,{id:f.groupId,number:f.groupNumber,plane:f.plane==='CUSTOM'?'任意平面':f.plane,hidden:!!f.groupHidden});
 if(stage==='sketch'&&enteredSketchNumber!==null&&![...groups.values()].some(g=>g.number===enteredSketchNumber))groups.set('pending',{id:'pending',number:enteredSketchNumber,plane:$('plane').value,pending:true});
 sketchNumberTabs.sync({groups:[...groups.values()].sort((a,b)=>a.number-b.number),active:stage==='sketch'?enteredSketchNumber:null,enabled:canSwitchSketchNumber()});
}
function switchSketchNumber(id){
 if(!canSwitchSketchNumber())return;
 if(stage==='sketch'&&(activeSketchGroup===id||id==='pending')){$('finish-sketch-tool').click();return;}
 if(!features.some(f=>f.kind==='sketch'&&f.groupId===id))return;
 selectionPicker?.close();clearBodySelection();clearFaceSelection();editSketchGroup(id);startFeature('line','thin');pendingDrawingView=null;$('draw').click();
}
document.addEventListener('pointerdown',e=>{const faceMenu=$('solid-face-menu');if(faceMenu&&!faceMenu.contains(e.target))closeSolidFaceMenu();const menu=$('sketch-group-menu');if(menu&&!menu.contains(e.target))menu.remove();});

function renderSketchOffsetOptions(){
 const controls=document.createElement('div');controls.id='sketch-offset-options';controls.innerHTML='<label>元の線<select id="cad-offset-original"><option value="keep">残す</option><option value="replace">置き換える（選択した線だけ）</option></select></label><label class="offset-extrude-check" id="cad-offset-close-label"><input id="cad-offset-close" type="checkbox" checked> 開いた端を元の線につないで閉じる</label><label class="offset-extrude-check"><input id="cad-offset-extrude" type="checkbox" checked> 作成後に押し出す</label><p id="sketch-offset-result" class="hint" role="status"></p>';$('cad-fields').append(controls);
 const note=document.createElement('p');note.id='sketch-offset-note';note.className='hint';$('cad-fields').append(note);
 const update=()=>{const allAround=$('cad-offsetMode').value==='全周囲',input=$('cad-distance');$('cad-offset-close-label').style.display=allAround?'none':'';input.min=allAround?.001:-10000;if(allAround&&Number(input.value)<0)input.value=Math.abs(Number(input.value));note.textContent=allAround?'線の両側と端を等距離で囲みます。距離2 mmなら全幅4 mm。矢印をドラッグして距離を変更、Shiftで微調整できます。':'閉じた輪郭は正で外側、負で内側。開いた線は正で進行方向の左側。「開いた端を元の線につないで閉じる」がオンなら、両端を直線で結んで押し出せる輪郭にします。矢印をドラッグして距離を変更できます。';};
 $('cad-offsetMode').addEventListener('input',update);update();
}
function sketchOffsetSources(){
 if(selectedSketchSegments.size)return features.filter(f=>f.kind==='sketch'&&selectedSketchSegments.has(f.id)&&f.profile!=='point').flatMap(f=>selectedSketchParts(f,selectedSketchSegments.get(f.id)));
 const source=features.find(f=>f.id===selected&&f.kind==='sketch');if(source)return [source];
 if(chosenRegion){const r=chosenRegion,b=basisFor(r),p=b.n.clone().multiplyScalar(r.offset),source={...defaults,id:'region',kind:'sketch',name:'輪郭',profile:'polyline',plane:r.plane,frame:r.frame,x:p.x,y:p.y,z:p.z,points:r.outer,closed:true};return [source,...r.holes.map(points=>({...source,points}))];}
 throw Error('スケッチの線または閉じた領域を選択してください');
}
function sketchOffsetOutput(distance,allAround=false){
 const options={allAround,closeEnds:$('cad-offset-close').checked};if(selectedSketchSegments.size)return offsetSketchSelection(features,selectedSketchSegments,distance,options);
 const sources=sketchOffsetSources();return allAround?offsetSketchAllAround(sources,distance):offsetSketch(sources[0],distance,options);
}
function sketchOffsetKept(){return $('cad-offset-original').value==='replace'?replaceOffsetSources(features,{selection:selectedSketchSegments,sourceId:features.some(f=>f.id===selected&&f.kind==='sketch')?selected:null,region:chosenRegion}):features;}
function applySketchOffset(spec){
 const allAround=spec.offsetMode==='全周囲',sources=sketchOffsetSources(),kept=sketchOffsetKept();let copies=sketchOffsetOutput(spec.distance,allAround);if(chosenRegion?.overlapSource&&(chosenRegion.sourceIds||[]).every(id=>kept.some(f=>f.id===id)))copies=linkRegionOffset(copies,chosenRegion,spec.distance,allAround);for(const f of [...copies,...kept])validateFeature(f);
 const regions=offsetExtrusionRegions(copies,sources,allAround),extrude=$('cad-offset-extrude').checked&&regions.length>0;
 cancelMachiningPreview(true);setProject([...kept,...copies]);clearSketchSelection();selected=null;draftTouched=false;stage='model';syncFields();$('tools-dialog').close();
 if(extrude){selectedRegions=regions.map(r=>({...r,offsetGenerated:true}));chosenRegion=selectedRegions[0];host.dataset.selectedRegionCount=String(selectedRegions.length);pendingOperation='new';beginExtrusion('solid',{preserveView:true});notify('オフセットの領域を選択しました。押し出し距離を指定してください');}
 else notify(regions.length?'オフセットした輪郭を追加しました':'開いた線を追加しました。押し出すには輪郭を閉じるか、全周囲を選んでください');
}
function previewSketchOffset(){
 if(!$('tools-dialog').open||$('cad-command').value!=='sketchOffset')return;
 clearMachiningPreview();
 try{const allAround=$('cad-offsetMode').value==='全周囲',distance=$('cad-distance').value.trim()===''?NaN:Number($('cad-distance').value),sources=sketchOffsetSources(),copies=sketchOffsetOutput(distance,allAround),kept=sketchOffsetKept();for(const f of [...copies,...kept])validateFeature(f);const regions=offsetExtrusionRegions(copies,sources,allAround);machiningPreview=new THREE.Group();
  for(const f of copies)machiningPreview.add(sketchLine(makeSketchGeometry(f),{color:0xe7a43b,depthTest:true,order:9,planeNormal:basisFor(f).n}));
  for(const r of regions){const fill=new THREE.Mesh(regionFaceGeometry(r),new THREE.MeshBasicMaterial({color:0xe7a43b,transparent:true,opacity:.15,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));fill.renderOrder=2;machiningPreview.add(fill);}
  if(kept!==features){const retained=new Map(kept.map(f=>[f.id,f]));for(const line of sketchGroup.children)if(retained.get(line.userData.featureId)!==features.find(f=>f.id===line.userData.featureId)){machiningSaved.push([line,line.visible]);line.visible=false;}for(const f of kept.filter(f=>f.kind==='sketch'&&!features.includes(f)))machiningPreview.add(sketchLine(makeSketchGeometry(f),{planeNormal:basisFor(f).n}));if(sketchSelectionHighlight){machiningSaved.push([sketchSelectionHighlight,sketchSelectionHighlight.visible]);sketchSelectionHighlight.visible=false;}}
  scene.add(machiningPreview);host.dataset.sketchOffsetPreview=String(copies.length);$('cad-error').textContent='';$('cad-offset-extrude').disabled=!regions.length;$('cad-apply').textContent=regions.length&&$('cad-offset-extrude').checked?'作成して押し出し':'実行';$('sketch-offset-result').textContent=regions.length?regions.length+'領域を押し出せます。元の線は'+($('cad-offset-original').value==='replace'?'選択した部分を置き換えます。':'残します。'):'開いた輪郭です。「開いた端を元の線につないで閉じる」をオンにすると閉じた領域を作れます。';sketchOffsetDrag?.setReferences(offsetDragReferences(sources,allAround));
 }catch(error){$('cad-error').textContent=appErrorMessage(error);sketchOffsetDrag?.clear();}
}
sketchOffsetDrag=createSketchOffsetDrag({host,controls,project:screenPoint,onConfirm:()=>{if($('tools-dialog').open&&$('cad-command').value==='sketchOffset'&&!$('cad-apply').disabled&&!$('cad-error').textContent)$('cad-apply').click();},active:()=>$('tools-dialog').open&&$('cad-command').value==='sketchOffset'&&!$('cad-error').textContent,getDistance:()=>Number($('cad-distance').value),setDistance:value=>{$('cad-distance').value=value;$('cad-distance').dispatchEvent(new Event('input',{bubbles:true}));},getOptions:()=>({allAround:$('cad-offsetMode').value==='全周囲',snap:$('snap-enabled').checked,step:gridStep}),getDialog:()=>$('tools-dialog')});
// A docked sketch editor observes viewport resizes only up to the next
// command. Its pending refit would rebuild every stroke's bounds and change
// the user's zoom when opening or dismissing the machining dialog.
function openToolsDialog(){cancelSketchEditView();bodyDisplay?.stopExploded();finishSketch(false);deletingSketch=false;cancelHole();pendingExtrude=false;dropPreview();$('tools-dialog').show();patternPreview?.update();if($('cad-command').value==='pipe')selectPipePath();previewSketchMirror();previewSketchOffset();offsetPlanePreview?.update();}
let commandReferenceRevision=0;
$('tools-dialog').addEventListener('close',()=>{++commandReferenceRevision;});
$('cad-command').addEventListener('change',()=>{++commandReferenceRevision;});
async function pickCommandReference(e){
 if(editingThread&&$('cad-command').value==='thread')return;
 const revision=++commandReferenceRevision,original=features,command=$('cad-command').value,referencePlane=$('cad-plane')?.value,canChoose=()=>revision===commandReferenceRevision&&features===original&&$('tools-dialog').open&&$('cad-command').value===command&&$('cad-plane')?.value===referencePlane;if($('partial-fillet-confirm')?.open)return;if(command==='fillet'){const edge=filletRadiusHighlight?.pick(e);if(edge){filletRadiusTool.exclude(edge);return;}}if(rectangularPatternTool?.pick(e))return;if(circularPatternTool?.pick(e))return;if($('cad-command').value==='sketchOffset'){const hit=pickProfileRegion(e);if(hit){clearEdgeSelection();chooseRegion(hit.region);previewSketchOffset();}else if(pickSketchEdge(e))previewSketchOffset();return;}if($('cad-command').value==='mirror'&&['GRID','POINTS'].includes($('cad-plane').value)){mirrorGridAxis.pick(e);return;}if($('cad-command').value!=='mirror')clearMachiningPreview();if($('cad-command').value==='enclose'){pickEncloseFace(e);return;}if($('cad-command').value==='trimSurface'){if($('cad-apply').disabled)return;const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);raycaster.setFromCamera(pointer,camera);const hit=pickBodies(raycaster,meshes)[0];if(hit){const target=$('cad-target').value;chooseFace(hit);trimWall={bodyId:hit.object.userData.bodyId,point:hit.point.toArray(),normal:hit.face.normal.toArray()};$('cad-target').value=target;trimWallStatus();updateTrimArrow();$('cad-error').textContent='';scheduleMachiningPreview();}return;}if($('cad-command').value==='pipe'){if(pickSketchEdge(e)){const id=[...selectedSketchSegments.keys()].at(-1);const path=pipeSketchSources().find(f=>pipePathIncludes(f,id));if(path){$('cad-path').value=path.id;$('cad-path').dispatchEvent(new Event('input',{bubbles:true}));}}return;}if($('cad-command').value==='loft'){pickLoftSection(e);return;}
 if($('cad-command').value==='revolve'){pickRevolveReference(e);return;}
 if($('cad-apply').disabled)return;
 const hit=commandBodyHit(e);
 let kind=null;
 if(pickBodyEdge(e,hit))kind='LINE';
 else if(!hit&&pickSketchEdge(e))kind='LINE';
 else if(hit){if(await chooseFace(hit,e.ctrlKey||e.metaKey,canChoose)===false||!canChoose())return;kind=selectedFace?'FACE':null;}
 else return;
 const type=$('cad-command').value;
 recoveredMachining=null;
 if(type==='mirror'&&kind){if(kind==='FACE')solidMirrorFaceReference=selectedMirrorPlane('FACE');if($('sketch-mirror-axis'))$('sketch-mirror-axis').value='';$('cad-plane').value=kind;$('cad-plane').dispatchEvent(new Event('change',{bubbles:true}));return;}
 if(['split','offset'].includes(type)&&kind==='FACE')$('cad-plane').value='SELECTED';
 if(type!=='mirror'&&$('cad-target')&&selectedBody)$('cad-target').value=selectedBody;
 if(type==='join')syncJoinBodyFields($('cad-target'),$('cad-other'));
 if(['fillet','chamfer'].includes(type))renderEdgeTreatmentScope();
 $('cad-error').textContent='';
 $('cad-fields').dispatchEvent(new Event('input',{bubbles:true}));
}
window.addEventListener('keydown',e=>{if(!$('tools-dialog').open)return;if(!e.target.matches('input,textarea,select')&&['e','l','z','y'].includes(e.key.toLowerCase()))e.stopImmediatePropagation();},{capture:true});

function visibilityIcon(hidden){return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'+(hidden?'<path d="m3 3 18 18"/>':'')+'</svg>';}
const revolveBodies=()=>editingRevolve?.view.bodies||meshes;
function clearRevolveEdit(){
 if(!editingRevolve)return;
 clearRevolvePreview();
 editingRevolve.view.close();
 editingRevolve=null;
}
async function openRevolveEdit(id){
 const original=features,index=original.findIndex(f=>f.id===id),feature=original[index],spec=feature?.spec;
 if(spec?.type!=='revolve')return;
 if(!spec.origin?.every(Number.isFinite)||spec.origin.length!==3||!spec.axisVector?.every(Number.isFinite)||spec.axisVector.length!==3||Math.hypot(...spec.axisVector)<1e-8)throw Error('この回転工程の回転軸を復元できません');
 const prefix=original.slice(0,index),generated=await rebuildForUI(prefix);
 if(features!==original||$('tools-dialog').open){for(const body of generated.values())body.geometry.dispose();return;}
 const view=circularPatternEditView({scene,generated,objects:[modelGroup,regionGroup,sketchGroup,bodySelectionHighlight]});
 try{
  for(const [bodyId,mesh] of view.bodies){
   const edges=bodyEdges(mesh.geometry,28);
   edges.userData.circularEdges=featureCircularEdges(prefix,bodyId,edges);
   mesh.add(new THREE.LineSegments(edges,new THREE.LineBasicMaterial({color:0x33332f})));
  }
  for(const sketch of prefix.filter(f=>f.kind==='sketch'&&!f.groupHidden&&f.profile!=='point'))view.group.add(sketchLine(makeSketchGeometry(sketch),{construction:!!sketch.construction,planeNormal:basisFor(sketch).n}));
  editingRevolve={id,spec,prefix,view,draft:createOperationDraftPreview({scene,meshes:view.bodies,host})};
  $('cad-command').value='revolve';
  $('cad-command').disabled=true;
  renderCommand();
  $('tools-dialog').querySelector('h2').textContent='回転を再編集';
  $('cad-apply').textContent='変更を適用';
  $('cad-help').textContent='角度・方向・回転軸を変更できます。画面には回転前の形状を表示しています。適用すると後続工程も再計算します。';
  openToolsDialog();
  scheduleRevolve();
 }catch(error){view.close();editingRevolve=null;$('cad-command').disabled=false;throw error;}
}
function renderRevolve(){
 revolvePoint=null;
 const edgeBody=!editingRevolve&&selectedEdges.length===1&&selectedEdge&&!selectedEdge.circle&&!selectedEdge.arc&&!selectedEdge.curve&&meshes.has(selectedEdge.bodyId)?edgeBodyRevolveOptions(selectedEdge):null;
 revolveRegion=chosenRegion?clone(chosenRegion):null;revolveEdge=selectedEdge&&!selectedEdge.circle&&!selectedEdge.arc&&!selectedEdge.curve?{a:selectedEdge.a,b:selectedEdge.b}:null;revolvePicking=revolveRegion?'axis':'profile';
 $('cad-fields').innerHTML='<label>回転の対象<select id="revolve-kind"><option value="profile">領域・面</option><option value="body">ボディ</option></select></label><label id="revolve-body-label" hidden>回転するボディ<select id="revolve-body"></select></label><button type="button" id="revolve-pick-profile">領域を画面で選択</button><label>プロファイル<select id="revolve-profile"><option value="">領域を選択</option></select></label><button type="button" id="revolve-pick-axis">軸を画面で選択</button><label>回転軸<select id="revolve-axis"><option value="SELECTED">選択した直線・辺</option><option>X</option><option>Y</option><option>Z</option></select></label><small id="revolve-axis-status">軸は未選択</small><label>角度 (°)<input id="revolve-angle" type="number" min="0.01" max="360" step="any" value="360" required></label><label>方向<select id="revolve-direction"><option>片側</option><option>逆方向</option><option>対称</option></select></label><label>操作<select id="revolve-operation"><option value="new">新規ボディ</option><option value="join">結合</option><option value="cut">切り取り</option></select></label><label id="revolve-target-label" hidden>対象ボディ<select id="revolve-target"></select></label><label id="revolve-keep-source-label" hidden><input type="checkbox" id="revolve-keep-source">回転元のボディを残す</label>';
 const regions=[...regionList,...(sketchOverlapCache?.regions||[])];if(revolveRegion&&!regions.some(r=>r.id===revolveRegion.id))regions.push(revolveRegion);
 for(const [i,r] of regions.entries())$('revolve-profile').add(new Option((i+1)+'. '+(r.overlapSource?partitionLabel(r)+' / ':'')+r.plane+' / '+fmt(r.area)+' mm²',r.id));
 if(revolveRegion)$('revolve-profile').value=revolveRegion.id;
 for(const [id] of revolveBodies()){const name=editingRevolve?(editingRevolve.prefix.find(f=>f.id===id)?.name||'ボディ')+'（'+([...revolveBodies().keys()].indexOf(id)+1)+'）':bodyDisplayName(id);$('revolve-target').add(new Option(name,id));$('revolve-body').add(new Option(name,id));}if(selectedBody)$('revolve-body').value=selectedBody;
 $('revolve-kind').onchange=()=>{const body=$('revolve-kind').value==='body';$('revolve-body-label').hidden=!body;$('revolve-profile').parentElement.hidden=body;$('revolve-pick-profile').textContent=body?'ボディを画面で選択':'領域を画面で選択';$('revolve-operation').replaceChildren(...([['new','新規ボディ'],['join','結合'],['cut','切り取り']]).map(([v,t])=>new Option(t,v)));$('revolve-direction').replaceChildren(...(['片側','逆方向','対称']).map(v=>new Option(v,v)));$('revolve-angle').value='360';if(body&&$('revolve-body').value)$('revolve-target').value=$('revolve-body').value;revolvePicking='profile';$('cad-help').textContent=body?'ボディが回転して通る範囲をソリッドにします。'+(revolvePoint?'自動では選択した点の法線方向、X・Y・Zもその点を通ります。':'X・Y・Zは原点を通る軸です。'):'閉じた領域または平面を回転して立体を作成します';scheduleRevolve();};
 $('revolve-profile').onchange=()=>{revolveRegion=clone([chosenRegion,...regions].find(r=>r?.id===$('revolve-profile').value)||null);scheduleRevolve();};
 $('revolve-pick-profile').onclick=()=>{revolvePicking='profile';$('cad-help').textContent=$('revolve-kind').value==='body'?'回転させるボディをクリックしてください':'回転させる閉じたスケッチ領域、またはソリッドの平面をクリックしてください';};
 $('revolve-pick-axis').onclick=()=>{++revolveRevision;clearTimeout(revolveTimer);clearRevolvePreview();revolvePicking='axis';$('cad-help').textContent='回転軸にするスケッチの直線、またはソリッドの直線の辺をクリックしてください';};
 if(editingRevolve){
  const {spec}=editingRevolve,body=!!spec.sourceBody;
  $('revolve-kind').value=body?'body':'profile';
  if(body)$('revolve-body').value=spec.sourceBody;
  $('revolve-kind').onchange();
  revolveRegion=body?null:clone(spec.region);
  revolveEdge={a:[...spec.origin],b:spec.origin.map((value,i)=>value+spec.axisVector[i])};
  revolvePicking='axis';
  $('revolve-axis-status').textContent='履歴の回転軸を復元済み';
  $('revolve-angle').value=String(spec.angle);
  $('revolve-direction').value=spec.direction||'片側';
  if(spec.operation==='move')$('revolve-operation').add(new Option('移動','move'));
  $('revolve-operation').value=spec.operation;
  $('revolve-target').value=spec.target||'';
  $('revolve-keep-source').checked=spec.keepSourceBody!==false;
  for(const id of ['revolve-kind','revolve-body','revolve-profile','revolve-operation','revolve-target'])$(id).disabled=true;
  $('revolve-pick-profile').hidden=true;
  if(!body){$('revolve-profile').replaceChildren(new Option('履歴に保存した領域・面','saved'));$('revolve-profile').value='saved';}
  return;
 }
 if(revolveEdge)$('revolve-axis-status').textContent='直線の軸を選択済み';
 if(edgeBody){const frame=edgeTurnFrame(selectedEdge);revolveEdge={a:frame.a.toArray(),b:frame.b.toArray()};revolveRegion=null;$('revolve-kind').value='body';$('revolve-body').value=edgeBody.sourceBody;$('revolve-kind').onchange();$('revolve-angle').value=String(edgeBody.angle);$('revolve-axis').value='SELECTED';$('revolve-operation').value=edgeBody.operation;$('revolve-target').value=edgeBody.target;revolvePicking='axis';$('revolve-axis-status').textContent=bodyDisplayName(edgeBody.sourceBody)+' の選択辺を回転軸に設定済み';$('cad-help').textContent='選択辺が属する '+bodyDisplayName(edgeBody.sourceBody)+' の回転した通り道を埋め、元のボディへ結合します。角度と方向をプレビューで確認してください。';scheduleRevolve();}
}
function startPointRevolve(reference){
 revolvePoint=reference;
 const axis=$('revolve-axis');
 axis.add(new Option('選択した点を通る軸（自動）','POINT'),0);
 for(const direction of ['X','Y','Z']){
  const option=[...axis.options].find(item=>item.value===direction);
  option.value=direction;option.textContent='選択した点を通る '+direction+' 軸';
 }
 axis.value='POINT';
 const body=$('revolve-body'),linked=meshes.get(reference.bodyId)?.visible;
 body.add(new Option('回転するボディを選択',''),0);
 body.value=linked?reference.bodyId:'';
 if(linked||(!revolveRegion&&[...meshes.values()].some(mesh=>mesh.visible))){
  $('revolve-kind').value='body';$('revolve-kind').onchange();
 }else $('cad-help').textContent='選択した点を軸の基準にしました。閉じた領域か平面を選択してください。軸はその面と同じ平面内に指定します。';
}
function revolveSpec(){
 const body=$('revolve-kind').value==='body';if(body&&!$('revolve-body').value)throw Error('回転させるボディを選択してください');if(!body&&!revolveRegion)throw Error('回転させる領域を選択してください');
 const type=$('revolve-axis').value,n=body?new THREE.Vector3():basisFor(revolveRegion).n;let origin,axis;
 if(type==='SELECTED'){if(!revolveEdge)throw Error('回転軸にする直線・辺を選択してください');origin=new THREE.Vector3(...revolveEdge.a);axis=new THREE.Vector3(...revolveEdge.b).sub(origin).normalize();}
 else{
  origin=revolvePoint?new THREE.Vector3(...revolvePoint.point):body?new THREE.Vector3():n.clone().multiplyScalar(revolveRegion.offset);
  if(type==='POINT'){
   axis=body?new THREE.Vector3(...revolvePoint.normal).normalize():basisFor(revolveRegion).u;
   if(body){
    const source=revolveBodies().get($('revolve-body').value);
    if(source&&new THREE.Box3().setFromObject(source).getCenter(new THREE.Vector3()).sub(origin).dot(axis)<-1e-8)axis.negate();
   }
  }else axis=new THREE.Vector3(...{X:[1,0,0],Y:[0,1,0],Z:[0,0,1]}[type]);
 }
 const transform={origin:origin.toArray(),axisVector:axis.toArray(),angle:Number($('revolve-angle').value),direction:$('revolve-direction').value};
 if(editingRevolve){
  const saved=editingRevolve.spec;
  const canKeep=saved.bodySweep&&saved.sourceBody&&(saved.operation==='new'||saved.operation==='join'&&saved.target!==saved.sourceBody);
  return {...saved,...transform,...(canKeep?{keepSourceBody:$('revolve-keep-source').checked}:{})};
 }
 return {type:'revolve',sourceBody:body?$('revolve-body').value:undefined,bodySweep:body,keepSourceBody:body?$('revolve-keep-source').checked:undefined,region:body?undefined:clone(revolveRegion),...transform,operation:$('revolve-operation').value,target:$('revolve-target').value};
}
function pickRevolveReference(e){
 if($('cad-apply').disabled)return;const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);raycaster.setFromCamera(pointer,camera);
 if(recoveredMachining)recoveredMachining.paused=false;
 if(revolvePicking==='profile'&&$('revolve-kind').value==='body'){const hit=pickBodies(raycaster,meshes)[0];if(!hit)return;$('revolve-body').value=hit.object.userData.bodyId;revolvePicking='axis';$('cad-help').textContent=bodyDisplayName(hit.object.userData.bodyId)+' を選択しました。回転軸を指定してください';scheduleRevolve();return;}
 if(revolvePicking==='profile'){
 const hit=pickProfileRegion(e);
 if(hit){revolveRegion=clone(hit.region);clearEdgeSelection();chooseRegion(hit.region);}else{const solid=pickBodies(raycaster,meshes)[0];if(!solid)return;try{revolveRegion={...planarFace(solid.object.geometry,solid.faceIndex),bodyId:solid.object.userData.bodyId,id:'solid-profile'};}catch{notify('閉じた領域または平面を選択してください');return;}}
 const select=$('revolve-profile');if(![...select.options].some(o=>o.value===revolveRegion.id))select.add(new Option('選択した平面',revolveRegion.id));select.value=revolveRegion.id;revolvePicking='axis';$('cad-help').textContent='領域を選択しました。軸の直線をクリックするか、X・Y・Zを指定してください';
 }else{
 const edge=findScreenEdge(e,revolveBodies());if(edge&&!edge.circle&&!edge.arc&&!edge.curve)revolveEdge={a:edge.a.toArray(),b:edge.b.toArray()};else{let best=null,distance=8;for(const f of (editingRevolve?.prefix||features).filter(f=>f.kind==='sketch'&&!f.groupHidden&&!f.arc&&['line','rect','polyline'].includes(f.profile)))for(const edge of sketchSegments(f)){const a=screenPoint(edge.a),b=screenPoint(edge.b),x=e.clientX-r.left,y=e.clientY-r.top,dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x-a.x-t*dx,y-a.y-t*dy);if(d<distance){distance=d;best=edge;}}if(!best){notify('直線の辺をクリックしてください');return;}revolveEdge={a:best.a.toArray(),b:best.b.toArray()};}
 $('revolve-axis').value='SELECTED';$('revolve-axis-status').textContent='直線の軸を選択済み';
 }
 scheduleRevolve();
}
const revolveResultCache=new MachiningPreviewCache(),revolvePreviewClient=new KernelClient(),revolveDraft=createOperationDraftPreview({scene,meshes,host}),revolvePhase=document.createElement('p');
revolvePhase.id='revolve-preview-phase';
revolvePhase.setAttribute('aria-live','polite');
$('cad-help').after(revolvePhase);
let revolveHiddenSource=null,revolveTargetMaterial=null;
function clearRevolvePreview(){
 if(revolveHiddenSource){const [mesh,visible]=revolveHiddenSource;mesh.visible=visible;revolveHiddenSource=null;}
 if(revolveTargetMaterial){
  const {mesh,original,tint,visible}=revolveTargetMaterial;
  mesh.material=original;mesh.visible=visible;tint.dispose();revolveTargetMaterial=null;
 }
 revolveResultCache.clear();revolvePreviewClient.reset();(editingRevolve?.draft||revolveDraft).clear();revolvePhase.textContent='';
 if(revolvePreview){disposeObject(revolvePreview);revolvePreview=null;}
 delete host.dataset.revolvePreview;
}
function showRevolvePreview(result,spec){
 const bodies=revolveBodies(),source=bodies.get(spec.sourceBody),target=spec.operation==='join'?bodies.get(spec.target):null;
 revolvePreview=new THREE.Group();
 for(const output of result.outputs){
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(output.vertices,3));
  geometry.setIndex(output.triangles);geometry.computeVertexNormals();
  const material=new THREE.MeshStandardMaterial({color:spec.operation==='cut'?0xe34c40:0x438fcb,transparent:true,opacity:spec.operation==='cut'?cutPreviewOpacity:target ? .76 : .5,depthWrite:false,side:THREE.DoubleSide,polygonOffset:!!target,polygonOffsetFactor:2,polygonOffsetUnits:2});
  revolvePreview.add(new THREE.Mesh(geometry,material));
 }
 const origin=new THREE.Vector3(...spec.origin),axis=new THREE.Vector3(...spec.axisVector).normalize();
 const points=source?[new THREE.Box3().setFromObject(source).getCenter(new THREE.Vector3())]:(spec.region?.outer||[]).map(p=>worldPoint(spec.region,p));
 const extent=Math.max(20,...points.map(p=>p.distanceTo(origin)))*1.3;
 const axisLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints([origin.clone().addScaledVector(axis,-extent),origin.clone().addScaledVector(axis,extent)]),new THREE.LineBasicMaterial({color:0xf18b13,depthTest:false}));
 axisLine.renderOrder=10;revolvePreview.add(axisLine);
 if(source&&(result.remove.includes(spec.sourceBody)||spec.operation==='move')){revolveHiddenSource=[source,source.visible];source.visible=false;}
 if(target){
  const original=target.material,tint=original.clone();
  tint.color.setHex(0xd79830);tint.vertexColors=false;target.material=tint;
  revolveTargetMaterial={mesh:target,original,tint,visible:target.visible};target.visible=true;
 }
 revolvePhase.textContent='精密プレビュー';
 if(spec.operation==='join'){
  const count=result.outputs.find(output=>output.id===spec.target)?.shapeMetrics?.solids;
  const status=document.createElement('strong');
  status.className='revolve-join-status';
  status.dataset.parts=Number.isInteger(count)?String(count):'';
  status.textContent=count===1?'結合後 1ボディ（つながっています）':count>1?'結合後 '+count+'個の塊（分離あり）':'結合後の接続を判定できません';
  const legend=document.createElement('span');
  legend.className='revolve-join-legend';
  const targetName=$('revolve-target').selectedOptions[0]?.textContent||'対象ボディ';
  const targetLabel=document.createElement('span'),resultLabel=document.createElement('span');
  targetLabel.textContent='結合先 '+targetName;
  resultLabel.textContent='回転・結合結果';
  legend.append(targetLabel,resultLabel);revolvePhase.append(status,legend);
  if(source&&source!==target&&!result.remove.includes(spec.sourceBody)){
   const note=document.createElement('small');note.textContent='回転元は別ボディとして残ります。';revolvePhase.append(note);
  }
 }
 scene.add(revolvePreview);host.dataset.revolvePreview=String(spec.angle);
}
function scheduleRevolve(){
 clearTimeout(revolveTimer);const revision=++revolveRevision;clearRevolvePreview();
 if(!$('tools-dialog').open||$('cad-command').value!=='revolve')return;
 const operation=$('revolve-operation').value,body=$('revolve-kind').value==='body',axis=$('revolve-axis').value;
 const axisStatus=$('revolve-axis-status');
 if(axis==='POINT')axisStatus.textContent=body?'選択した点を通る軸（点の法線方向）':'選択した点を通る軸（対象面に沿う方向）';
 else if(axis!=='SELECTED')axisStatus.textContent=(revolvePoint?'選択した点を通る ':'')+axis+'軸を使用';
 else if(revolvePoint||axisStatus.textContent.endsWith('軸を使用'))axisStatus.textContent=revolveEdge?'直線の軸を選択済み':'軸は未選択';
 $('revolve-target-label').hidden=operation==='new'||operation==='move';
 $('revolve-keep-source-label').hidden=!body||editingRevolve&&!editingRevolve.spec.bodySweep||operation==='cut'||operation==='move'||operation==='join'&&$('revolve-target').value===$('revolve-body').value;
 const draft=editingRevolve?.draft||revolveDraft;
 try{const spec=revolveSpec();draft.show({...spec,target:spec.sourceBody||spec.target});revolvePhase.textContent='簡易表示：回転する対象の範囲。操作を止めると精密形状を計算します。';}catch{}
 if(recoveredMachining?.paused){revolvePhase.textContent='入力条件を復元しました。変更するとプレビューします。';return;}
 const document=features,edit=editingRevolve,input=edit?.prefix||document;
 revolveTimer=setTimeout(async()=>{
  try{
   const spec={...revolveSpec(),id:'revolve-preview'};
   $('cad-error').textContent='プレビューを計算中…';
   const result=await designCompute.preview(document,spec,()=>revolvePreviewClient.run(spec.sourceBody||spec.region?.overlapSource||spec.operation!=='new'?input:[],spec,{automaticPreview:true,document}),()=>revision===revolveRevision&&features===document&&$('tools-dialog').open,{editing:!!edit});
   if(revision!==revolveRevision||features!==document||editingRevolve!==edit||!$('tools-dialog').open)return;
   if(!edit)revolveResultCache.store(document,spec,result);
   draft.clear();showRevolvePreview(result,spec);$('cad-error').textContent='';
  }catch(error){
   if(revision!==revolveRevision)return;
   revolvePhase.textContent=error.code==='preview-manual'?error.message:'精密プレビューを中断しました';
   $('cad-error').textContent=appErrorMessage(error);
  }
 },designCompute.delay('revolve'));
}
$('cad-fields').addEventListener('input',event=>{
 if(recoveredMachining&&event.target!==$('cad-fields')){
  if(event.target.id==='cad-target')recoveredMachining=null;
  else recoveredMachining.paused=false;
 }
 if($('cad-command').value==='revolve')scheduleRevolve();
},true);
$('cad-command').addEventListener('change',scheduleRevolve);
$('tools-dialog').addEventListener('close',()=>{if($('tools-dialog').open)return;++revolveRevision;clearTimeout(revolveTimer);clearRevolvePreview();clearRevolveEdit();});
new MutationObserver(scheduleRevolve).observe($('tools-dialog'),{attributes:true,attributeFilter:['open']});
function clearLoftHighlights(){if(loftHighlight){disposeObject(loftHighlight);loftHighlight=null;}for(const marker of loftMarkers)marker.el.remove();loftMarkers=[];}
function renderLoftSelection(){
 clearLoftHighlights();$('cad-fields').replaceChildren();const info=document.createElement('p');info.id='loft-selection-count';info.textContent=loftSections.length+' 面を選択 · クリックした順に接続';$('cad-fields').append(info);loftHighlight=new THREE.Group();const centers=[];
 loftSections.forEach((section,i)=>{const color=i%2?'#e58a24':'#268bd2',row=document.createElement('div');row.className='check-row';const text=document.createElement('span');text.textContent=(i+1)+'. '+section.name;text.style.color=color;const remove=document.createElement('button');remove.type='button';remove.textContent='解除';remove.onclick=()=>{loftSections.splice(i,1);renderLoftSelection();};row.append(text,remove);$('cad-fields').append(row);
 const g=regionFaceGeometry(section.region),mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.65,side:THREE.DoubleSide,depthTest:false}));mesh.renderOrder=8;loftHighlight.add(mesh);g.computeBoundingBox();const point=g.boundingBox.getCenter(new THREE.Vector3());centers.push(point);const el=document.createElement('span');el.textContent='断面 '+(i+1);el.style.cssText='position:absolute;pointer-events:none;z-index:10;background:white;padding:4px 8px;border:2px solid '+color+';color:'+color+';border-radius:5px;font-weight:bold;transform:translate(-50%,-50%)';host.append(el);loftMarkers.push({el,point});
 });if(centers.length>1){const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(centers),new THREE.LineDashedMaterial({color:0xe58a24,dashSize:3,gapSize:2,depthTest:false}));line.computeLineDistances();line.renderOrder=9;loftHighlight.add(line);}scene.add(loftHighlight);host.dataset.loftSectionCount=String(loftSections.length);
}
function pickLoftSection(e){
 if($('cad-apply').disabled)return;const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);raycaster.setFromCamera(pointer,camera);
 const sketchHit=pickProfileRegion(e),bodyHit=pickBodies(raycaster,meshes)[0];let section;
 if(sketchHit){const region=sketchHit.region;section={key:region.id,region:clone(region),name:(region.overlapSource?partitionLabel(region):'スケッチ領域')+' / '+fmt(region.area)+' mm²'};}
 else if(bodyHit){try{const region=planarFace(bodyHit.object.geometry,bodyHit.faceIndex),n=basisFor(region).n;section={key:bodyHit.object.userData.bodyId+':'+[...n.toArray(),region.offset,...region.outer.flat()].map(v=>v.toFixed(4)).join(','),region:{...region,bodyId:bodyHit.object.userData.bodyId},name:bodyDisplayName(bodyHit.object.userData.bodyId)+' の面'};}catch{notify('ロフトには平面を選択してください');return;}}
 else return;
 const index=loftSections.findIndex(s=>s.key===section.key);if(index>=0)loftSections.splice(index,1);else loftSections.push(section);$('cad-error').textContent='';renderLoftSelection();
}
function updateLoftMarkers(){for(const {el,point} of loftMarkers){const p=screenPoint(point);el.hidden=p.z< -1||p.z>1;el.style.left=p.x+'px';el.style.top=p.y+'px';}}
$('tools-dialog').addEventListener('close',clearLoftHighlights);$('cad-command').addEventListener('change',()=>{if($('cad-command').value!=='loft')clearLoftHighlights();});
let enclosureFaces=[],enclosurePicking=false,enclosureSelectionRevision=0;
const enclosureHint=document.createElement('p');enclosureHint.id='enclose-viewport-hint';enclosureHint.hidden=true;enclosureHint.setAttribute('role','status');host.append(enclosureHint);
$('tools-dialog').addEventListener('close',()=>{enclosureSelectionRevision++;enclosurePicking=false;enclosureHint.hidden=true;host.dataset.enclosurePicking='false';});
$('cad-command').addEventListener('change',()=>{enclosureSelectionRevision++;enclosurePicking=false;enclosureHint.hidden=true;host.dataset.enclosurePicking='false';});
function enclosureStatus(){
 const button=$('enclose-pick');if(!button)return;
 button.textContent=enclosurePicking?'選択を終えてプレビュー':'開口面を選択';button.setAttribute('aria-pressed',String(enclosurePicking));
 const box=$('cad-boxMode')?.checked,sides=[...new Set(enclosureFaces.map(face=>{const n=face.normal||[0,0,1],axis=n.reduce((best,value,i)=>Math.abs(value)>Math.abs(n[best])?i:best,0);return (n[axis]>=0?'+':'-')+'XYZ'[axis];}))];
 $('enclose-face-status').textContent=enclosureFaces.length?enclosureFaces.length+' 面を開口に指定しました'+(box?' → BOXの '+sides.join('・')+' 側を開きます':''):'開口面は未選択です（'+(box?'閉じたBOX':'閉じた囲み')+'になります）';
 $('enclose-face-guide').textContent=enclosurePicking?box?'対象ソリッドの開けたい側の面を順にクリック。複数追加でき、同じ面を再クリックすると解除できます。同じ方向のBOX面が開きます。選び終えたら「選択を終えてプレビュー」を押してください。':'3Dモデルの開けたい面をクリック。青く選ばれた面が開口になります。別の面も追加でき、同じ面を再クリックすると解除できます。選び終えたら「選択を終えてプレビュー」を押してください。':box?'開口が必要な場合だけ、対象ソリッドの面を選んでください。複数の面を選べます。選んだ面と同じ向きのBOX面が開きます。':'開口を作る場合は「開口面を選択」を押し、3Dモデルの開けたい面を順にクリックしてください。複数選択でき、同じ面を再クリックすると解除できます。';
 enclosureHint.hidden=!enclosurePicking;enclosureHint.textContent='開口面を選択中 · '+enclosureFaces.length+' 面指定 · モデルの面をクリック';host.dataset.enclosurePicking=String(enclosurePicking);
}
function encloseExtraSpec(){
 const boxMode=$('cad-boxMode').checked,hinge=boxMode&&$('cad-enclosureSplit').value!=='分割しない'&&$('cad-hinge').checked;
 return {boxMode,roundedCorners:$('cad-encloseRoundedCorners').checked,chestStyle:boxMode&&$('cad-chestStyle').checked,hinge,hardwareScale:1.3,latchProfile:'triangle',hingeEdge:$('cad-hingeEdge').value,hingeRadialGap:Number($('cad-hingeRadialGap').value),seamGap:Number($('cad-seamGap').value),hingeAxialGap:Number($('cad-hingeAxialGap').value),hingeAngle:Number($('cad-hingeAngle').value),autoExpandMotion:hinge&&$('cad-autoExpandMotion').checked,motionGap:Number($('cad-motionGap').value),snapLatch:hinge&&$('cad-snapLatch').checked,latchGap:Number($('cad-latchGap').value),latchEngagement:Number($('cad-latchEngagement').value)};
}
function renderEncloseOptions(){
 enclosureSelectionRevision++;enclosureFaces=[];enclosurePicking=false;clearFaceSelection();selectedFace=null;selectedSurface=null;chosenRegion=null;
 $('cad-clearance').min=0;
 const controls=document.createElement('div');controls.className='enclose-options';
 controls.innerHTML='<label class="enclose-check"><input type="checkbox" id="cad-boxMode">BOXを作る（直方体の容器）</label><label class="enclose-check" id="enclose-rounded-option"><input type="checkbox" id="cad-encloseRoundedCorners" checked>角を丸める（自動フィレット）</label><small id="enclose-rounded-guide">OFFにすると、新しく角を丸めずに囲みます。元のソリッドの曲面は引き継ぎます。</small><p id="enclose-box-guide">BOXは対象の外接直方体から作ります。開口面を選ばなければ閉じたBOXです。上の分割平面で位置を先に指定できます。未設定のままヒンジを付けるとXY中央に分割されます。</p><label class="enclose-check" id="enclose-chest-option"><input type="checkbox" id="cad-chestStyle">宝箱風にする（丸屋根と帯飾り）</label><p id="enclose-chest-guide">内側の収納寸法を保ち、蓋を丸屋根にします。上面の外周フレーム・帯と、前後の広い面の縁を浅く浮き出させます。狭い左右の側面は張り出させません。蓋の内側も丸屋根に沿って空洞にし、設定した壁厚と両端の壁を残します。分割面が未設定ならXY中央に設定し、ヒンジ・爪を有効にします。ヒンジと爪は下で調整できます。</p><div id="enclose-face-controls"><h3>開口面（複数選択可）</h3><p id="enclose-face-guide"></p><div class="enclose-face-actions"><button type="button" id="enclose-pick" aria-pressed="false">開口面を選択</button><button type="button" id="enclose-clear">開口面を解除</button></div><p id="enclose-face-status" role="status"></p></div>';
 $('cad-fields').insertBefore(controls,$('cad-thickness').closest('label'));
 const centerButton=document.createElement('button');centerButton.type='button';centerButton.id='enclose-center';centerButton.textContent='分割位置を対象の中央に';
 const splitSettings=document.createElement('fieldset');splitSettings.id='enclose-split-settings';
 const splitTitle=document.createElement('legend');splitTitle.textContent='分割平面・位置';
 splitSettings.append(splitTitle,$('cad-enclosureSplit').closest('label'),$('cad-splitOffset').closest('label'),centerButton);
 $('cad-target').closest('label').after(splitSettings);
 const hingePanel=document.createElement('div');hingePanel.id='enclose-hinge-options';hingePanel.className='enclose-options';hingePanel.innerHTML='<h3>ヒンジ設定</h3><label class="enclose-check"><input type="checkbox" id="cad-hinge">ヒンジを付ける（一体印刷）</label><p id="enclose-hinge-hint"></p><div id="enclose-hinge-fields"><label>ヒンジを付ける辺<select id="cad-hingeEdge"></select></label><label>軸と穴のすき間 (mm)<input id="cad-hingeRadialGap" type="number" min="0.2" max="3" step="0.05" value="0.5" required></label><label>蓋と本体の合わせ目 (mm)<input id="cad-seamGap" type="number" min="0.1" max="3" step="0.05" value="0.3" required></label><label>軸方向のすき間 (mm)<input id="cad-hingeAxialGap" type="number" min="0.2" max="3" step="0.05" value="0.5" required></label><label>蓋の角度 (°)<input id="cad-hingeAngle" type="number" min="0" max="180" step="1" value="0" required></label><div class="enclose-face-actions"><button type="button" id="enclose-close-lid">閉じる 0°</button><button type="button" id="enclose-print-pose">蓋を90°開く</button></div><label class="enclose-check"><input type="checkbox" id="cad-autoExpandMotion">開閉中の元ソリッドとの干渉を確認しBOXを自動拡大</label><label id="enclose-motion-gap">開閉時の必要すき間 (mm)<input id="cad-motionGap" type="number" min="0.2" max="3" step="0.05" value="0.5" required></label><p id="enclose-motion-result" role="status"></p><label class="enclose-check"><input type="checkbox" id="cad-snapLatch">反対側に角形の爪・受け溝と指掛かりを付ける</label><label id="enclose-latch-gap">爪と溝のすき間 (mm)<input id="cad-latchGap" type="number" min="0.2" max="0.8" step="0.05" value="0.3" required></label><label id="enclose-latch-engagement">爪の基本掛かり量 (mm)<input id="cad-latchEngagement" type="number" min="0.1" max="1.5" step="0.05" value="1.3" required></label><button type="button" id="enclose-stronger-latch">既存BOXに改善値を適用</button><p>爪の推奨値は基本掛かり量1.3 mm、溝とのすき間0.3 mmです。四角い爪先だけ、設定した掛かり量より箱側へ1.0 mm長く作ります。爪は幅広の角形で、腕の自由端は指を掛けやすい丸い形です。腕を箱に近づけ、爪先を受け溝の内側まで伸ばし、受け溝を壁厚が残る範囲で箱側へ深くします。初期値の3 mm壁では溝の奥に約1.2 mmの壁が残ります。爪の掛かる上面と受け溝の面を水平に合わせ、腕を少し厚くして変形しにくくします。閉じる途中は腕が外側へたわみます。印刷済みのBOXが掛からない場合は改善値を適用し、変更を確定してSTLを再出力してください。印刷後に閉まり具合と保持力を確認し、きつい場合は掛かり量を少し下げるかすき間を増やしてください。</p><p>印刷用STLは元の対象ソリッドを除外し、蓋を90°開いてヒンジ軸を縦に配置します。固定側のヒンジと芯の端面はBOXの端面にそろえ、印刷面から浮かない形にします。芯はBOX本体に固定され、蓋の筒との間には指定のすき間が残ります。張り出しやBOX内の天井はスライサーでサポートの要否を確認してください。</p></div>';
 controls.insertBefore(hingePanel,$('enclose-face-controls'));
 const update=()=>{
  const split=$('cad-enclosureSplit').value,hasSplit=split!=='分割しない',box=$('cad-boxMode').checked;
  $('enclose-rounded-option').hidden=box;$('enclose-rounded-guide').hidden=box;
  $('cad-splitOffset').closest('label').hidden=!hasSplit;$('enclose-center').hidden=!hasSplit;
  $('enclose-box-guide').hidden=!box;$('enclose-chest-option').hidden=!box;$('enclose-chest-guide').hidden=!box;if(!box||!hasSplit)$('cad-chestStyle').checked=false;
  $('enclose-hinge-options').hidden=!box;
  if(!box||!hasSplit)$('cad-hinge').checked=false;
  $('enclose-hinge-fields').hidden=!$('cad-hinge').checked;$('enclose-motion-gap').hidden=!$('cad-autoExpandMotion').checked;$('enclose-latch-gap').hidden=!$('cad-snapLatch').checked;$('enclose-latch-engagement').hidden=!$('cad-snapLatch').checked;$('enclose-stronger-latch').hidden=!$('cad-snapLatch').checked||!editingEncloseId;
  $('enclose-hinge-hint').textContent=hasSplit?'分割面の4辺からヒンジの位置を選べます。蓋は0°で閉じ、180°まで開けられます。スライダーは0°・90°・180°に吸着します。':'チェックするとXY平面で対象の中央を自動分割します。分割平面と位置は上の欄で先に指定できます。';
  enclosureStatus();
  const edge=$('cad-hingeEdge'),before=edge.value,axis={XY:['X','Y'],XZ:['X','Z'],YZ:['Y','Z']}[split]||[];
  edge.replaceChildren();for(const coordinate of axis)for(const sign of ['-','+'])edge.add(new Option(sign+coordinate+' 側',sign+coordinate));
  edge.value=axis.some(coordinate=>before.endsWith(coordinate))?before:axis.length?'+'+axis[1]:'';
 };
 const center=()=>{const mesh=meshes.get($('cad-target').value),axis={XY:'z',XZ:'y',YZ:'x'}[$('cad-enclosureSplit').value];if(mesh&&axis){const c=new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3());$('cad-splitOffset').value=Number(c[axis].toFixed(5));}scheduleMachiningPreview();};
 $('cad-enclosureSplit').addEventListener('change',()=>{update();center();});
 $('cad-enclosureSplit').addEventListener('enclose-options-update',update);
 $('cad-boxMode').addEventListener('change',()=>{update();scheduleMachiningPreview();});
 $('cad-chestStyle').addEventListener('change',()=>{if($('cad-chestStyle').checked){if($('cad-enclosureSplit').value==='分割しない'){$('cad-enclosureSplit').value='XY';center();}$('cad-hinge').checked=true;$('cad-snapLatch').checked=true;}update();scheduleMachiningPreview();});
 $('cad-hinge').addEventListener('change',()=>{if($('cad-hinge').checked&&$('cad-enclosureSplit').value==='分割しない'){$('cad-enclosureSplit').value='XY';center();}update();scheduleMachiningPreview();});
 for(const id of ['cad-autoExpandMotion','cad-snapLatch'])$(id).addEventListener('change',()=>{update();scheduleMachiningPreview();});
 $('enclose-center').onclick=center;
 $('enclose-stronger-latch').onclick=()=>{$('cad-latchGap').value='0.3';$('cad-latchEngagement').value='1.3';$('cad-latchEngagement').dispatchEvent(new Event('input',{bubbles:true}));};
 for(const [id,angle] of [['enclose-close-lid',0],['enclose-print-pose',90]])$(id).onclick=()=>{$('cad-hingeAngle').value=angle;$('cad-hingeAngle').dispatchEvent(new Event('input',{bubbles:true}));};
 $('enclose-pick').onclick=()=>{enclosurePicking=!enclosurePicking;if(enclosurePicking){cancelMachiningPreview();$('cad-error').textContent='';}enclosureStatus();if(!enclosurePicking)scheduleMachiningPreview();};
 $('enclose-clear').onclick=()=>{enclosureSelectionRevision++;enclosureFaces=[];clearFaceSelection();selectedFace=null;selectedSurface=null;chosenRegion=null;enclosureStatus();scheduleMachiningPreview();};
 $('cad-target').addEventListener('change',()=>{enclosureSelectionRevision++;enclosureFaces=[];clearFaceSelection();selectedFace=null;selectedSurface=null;chosenRegion=null;enclosureStatus();center();});
 enclosureAnglePreview?.clear();enclosureAnglePreview=createEnclosureAnglePreview({fields:$('cad-fields'),host,notify,
  onAxis:(frame,light)=>enclosureHingeView?.setPreview(frame,light),
  onSuspend:()=>{clearTimeout(machiningTimer);++machiningRevision;machiningPreviewClient.cancelCoilInspection();machiningPreviewClient.cancelPreviews();machiningBusy=false;machiningAgain=false;machiningResultCache.clear();host.dataset.machiningPreviewPhase='draft';machiningPhase.textContent='開閉角度の簡易表示。離すと精密計算します';},
  onFinish:()=>{scheduleMachiningPreview(true);operationDraft.clear();}
 });
 update();enclosureStatus();
}
async function restoreEncloseSelection(){
 const revision=enclosureSelectionRevision,original=features,mesh=meshes.get($('cad-target').value);if(!mesh||!enclosureFaces.length)return;
 await mesh.userData.drawingCoordinatesReady;
 if(revision!==enclosureSelectionRevision||features!==original||!$('tools-dialog').open||$('cad-command').value!=='enclose')return;
 const hits=enclosureSelectionHits(mesh,enclosureFaces);if(hits.length)chooseFaceRange(hits,false);
}
async function pickEncloseFace(e){
 if($('cad-apply').disabled)return;
 if(!enclosurePicking){enclosurePicking=true;enclosureStatus();}
 const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);raycaster.setFromCamera(pointer,camera);
 const hit=pickBodies(raycaster,meshes)[0];
 if(!hit||hit.object.userData.bodyId!==$('cad-target').value){$('cad-error').textContent='対象ボディの開口にする面をクリックしてください';scheduleMachiningPreview();return;}
 const revision=enclosureSelectionRevision,target=$('cad-target').value,canChoose=()=>enclosureSelectionRevision===revision&&$('tools-dialog').open&&$('cad-command').value==='enclose'&&$('cad-target').value===target;
 if(await chooseFace(hit,true,canChoose)===false||!canChoose())return;
 enclosureFaces=selectedFaces.flatMap(({bodyId,point,normal,cadSelections})=>(cadSelections||[{point,normal}]).map(face=>({bodyId,...face})));$('cad-error').textContent='';enclosureStatus();scheduleMachiningPreview();
}

let coilPreviewAnalysis=null;
const machiningResultCache=new MachiningPreviewCache();
const machiningPreviewClient=new KernelClient(),operationDraft=createOperationDraftPreview({scene,meshes,host});const machiningPhase=document.createElement('p');machiningPhase.id='machining-preview-phase';machiningPhase.setAttribute('role','status');$('cad-help').after(machiningPhase);
let machiningPreview=null,machiningSaved=[],machiningTimer=null,machiningRevision=0,machiningBusy=false,machiningAgain=false;
let coilSplitData=null,coilSplitDrag=null,coilSplitPlane=null,coilSplitPlaneKey='',coilSplitPosition=null;
function endCoilSplitDrag(e,recompute=true){
 if(!coilSplitDrag||(e&&e.pointerId!==coilSplitDrag.id))return;const drag=coilSplitDrag;coilSplitDrag=null;controls.enabled=drag.enabled;const handle=$('coil-split-handle');if(handle.hasPointerCapture(drag.id))handle.releasePointerCapture(drag.id);if(recompute&&$('tools-dialog').open&&$('cad-command').value==='coilJoint')scheduleMachiningPreview(true);
}
function clearCoilSplitOverlay(){endCoilSplitDrag(null,false);coilSplitData=null;coilSplitPosition=null;coilSplitPlaneKey='';if(coilSplitPlane){disposeObject(coilSplitPlane);coilSplitPlane=null;}for(const id of ['coil-split-handle','coil-split-distance'])$(id).hidden=true;delete host.dataset.coilSplit;}
function setCoilSplitPreview(q){coilSplitData={q,pose:$('cad-jointPose').value};if(!coilSplitDrag)coilSplitPosition=null;updateCoilSplitOverlay();}
function updateCoilSplitOverlay(){
 const active=$('tools-dialog').open&&$('cad-command').value==='coilJoint'&&coilSplitData&&!$('cad-apply').disabled,handle=$('coil-split-handle'),panel=$('coil-split-distance');handle.hidden=panel.hidden=!active;if(!active){if(coilSplitData)clearCoilSplitOverlay();return;}
 const {q,pose}=coilSplitData,position=coilSplitPosition??q.split,state=coilSplitPlacement(q,pose,position),key=JSON.stringify([state.radius,state.quaternion.toArray()]);
 if(key!==coilSplitPlaneKey){if(coilSplitPlane)disposeObject(coilSplitPlane);coilSplitPlane=new THREE.Group();const geometry=new THREE.PlaneGeometry(state.radius*2,state.radius*2),face=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:0x20bce0,transparent:true,opacity:.10,side:THREE.DoubleSide,depthTest:false,depthWrite:false}));face.renderOrder=12;coilSplitPlane.add(face);const r=state.radius,outline=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-r,-r,0),new THREE.Vector3(r,-r,0),new THREE.Vector3(r,r,0),new THREE.Vector3(-r,r,0)]),new THREE.LineBasicMaterial({color:0x0586b2,depthTest:false,transparent:true,opacity:.9}));outline.renderOrder=13;coilSplitPlane.add(outline);coilSplitPlane.quaternion.copy(state.quaternion);scene.add(coilSplitPlane);coilSplitPlaneKey=key;}
 coilSplitPlane.position.copy(state.center);const point=screenPoint(state.handle),tip=screenPoint(state.handle.clone().add(state.axis)),x=Math.max(24,Math.min(host.clientWidth-24,point.x)),y=Math.max(24,Math.min(host.clientHeight-24,point.y)),dx=tip.x-point.x,dy=tip.y-point.y;handle.style.left=x+'px';handle.style.top=y+'px';handle.style.transform='translate(-50%,-50%) rotate('+(Math.hypot(dx,dy)<.1?0:Math.atan2(dy,dx)*180/Math.PI+90)+'deg)';
 const width=panel.offsetWidth,height=panel.offsetHeight;panel.style.left=Math.max(8,Math.min(host.clientWidth-width-8,x-width-28<8?x+28:x-width-28))+'px';panel.style.top=Math.max(8,Math.min(host.clientHeight-height-8,y+28))+'px';const input=$('coil-split-viewport-position');if(document.activeElement!==input)input.value=$('cad-jointSplit').value;
 $('coil-split-effective').textContent=(Number($('cad-jointSplit').value)===0?'自動：':'分割面：')+fmt(position)+' mm';host.dataset.coilSplit=JSON.stringify({position,automatic:Number($('cad-jointSplit').value)===0,center:state.center.toArray(),axis:state.axis.toArray(),min:state.min,max:state.max,dragging:!!coilSplitDrag});
}
$('coil-split-viewport-position').addEventListener('input',e=>{const input=$('cad-jointSplit');if(!input||$('cad-command').value!=='coilJoint'||!e.target.validity.valid||e.target.value==='')return;input.value=e.target.value;input.dispatchEvent(new Event('input',{bubbles:true}));});
$('coil-split-viewport-position').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();e.target.blur();}});
$('coil-split-auto').addEventListener('click',()=>{const input=$('cad-jointSplit');if(!input)return;input.value='0';input.dispatchEvent(new Event('input',{bubbles:true}));});
$('coil-split-handle').addEventListener('pointerdown',e=>{
 if(e.button!==0||!coilSplitData)return;e.preventDefault();e.stopPropagation();document.activeElement?.blur();clearTimeout(machiningTimer);++machiningRevision;machiningAgain=false;const {q,pose}=coilSplitData,state=coilSplitPlacement(q,pose,coilSplitPosition??q.split),a=screenPoint(state.handle),b=screenPoint(state.handle.clone().add(state.axis));let dx=b.x-a.x,dy=b.y-a.y;if(Math.hypot(dx,dy)<.1){dx=0;dy=-host.clientHeight/viewHeight();}coilSplitDrag={id:e.pointerId,x:e.clientX,y:e.clientY,position:coilSplitPosition??q.split,min:state.min,max:state.max,dx,dy,enabled:controls.enabled};controls.enabled=false;e.target.setPointerCapture(e.pointerId);
});
$('coil-split-handle').addEventListener('pointermove',e=>{
 const drag=coilSplitDrag;if(!drag||e.pointerId!==drag.id)return;e.preventDefault();e.stopPropagation();const delta=((e.clientX-drag.x)*drag.dx+(e.clientY-drag.y)*drag.dy)/(drag.dx*drag.dx+drag.dy*drag.dy),value=Math.max(drag.min,Math.min(drag.max,drag.position+delta)),input=$('cad-jointSplit');input.value=Math.max(drag.min,Math.min(drag.max,Number(value.toFixed(3))));input.dispatchEvent(new Event('input',{bubbles:true}));updateCoilSplitOverlay();
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])$('coil-split-handle').addEventListener(name,endCoilSplitDrag);
let coilStopFaceData=null,coilStopFaceDrag=null,coilStopFaceMarker=null,coilStopFaceMarkerKey='';
function endCoilStopFaceDrag(e,recompute=true){
 if(!coilStopFaceDrag||(e&&e.pointerId!==coilStopFaceDrag.id))return;
 const drag=coilStopFaceDrag;coilStopFaceDrag=null;controls.enabled=drag.enabled;
 const handle=$('coil-stop-face-handle');if(handle.hasPointerCapture(drag.id))handle.releasePointerCapture(drag.id);
 if(recompute&&$('tools-dialog').open&&$('cad-command').value==='coilJoint')scheduleMachiningPreview(true);
}
function clearCoilStopFaceOverlay(){
 endCoilStopFaceDrag(null,false);coilStopFaceData=null;coilStopFaceMarkerKey='';
 if(coilStopFaceMarker){disposeObject(coilStopFaceMarker);coilStopFaceMarker=null;}
 for(const id of ['coil-stop-face-handle','coil-stop-face-distance'])$(id).hidden=true;
 delete host.dataset.coilStopFace;
}
function setCoilStopFacePreview(q){
 coilStopFaceData=q.stopFacePreview?{q,pose:$('cad-jointPose').value}:null;
 updateCoilStopFaceOverlay();
}
function updateCoilStopFaceOverlay(){
 const handle=$('coil-stop-face-handle'),panel=$('coil-stop-face-distance'),input=$('cad-stopFaceSetback');
 const active=$('tools-dialog').open&&$('cad-command').value==='coilJoint'&&$('cad-jointLatch')?.checked&&$('cad-latchStyle')?.value==='ridge'&&coilStopFaceData?.q.stopFacePreview&&!$('cad-apply').disabled;
 handle.hidden=panel.hidden=!active;
 if(!active){if(coilStopFaceMarker){disposeObject(coilStopFaceMarker);coilStopFaceMarker=null;coilStopFaceMarkerKey='';}delete host.dataset.coilStopFace;return;}
 const {q,pose}=coilStopFaceData,value=Math.max(0,Math.min(1,Number(input.value)||0)),state=coilStopFacePlacement(q,pose,value);
 if(!state)return;
 const key=JSON.stringify([pose,value,q.split,q.origin,q.axis,q.stopFacePreview]);
 if(key!==coilStopFaceMarkerKey){
  if(coilStopFaceMarker)disposeObject(coilStopFaceMarker);
  coilStopFaceMarker=new THREE.Group();
  const shape=new THREE.BufferGeometry().setFromPoints(state.corners);shape.setIndex([0,1,2,0,2,3]);
  const face=new THREE.Mesh(shape,new THREE.MeshBasicMaterial({color:0x0087bc,transparent:true,opacity:.48,side:THREE.DoubleSide,depthTest:false,depthWrite:false}));face.renderOrder=25;face.frustumCulled=false;
  const edge=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(state.corners),new THREE.LineBasicMaterial({color:0x006d9b,depthTest:false,transparent:true,opacity:.95}));edge.renderOrder=26;edge.frustumCulled=false;
  coilStopFaceMarker.add(face,edge);scene.add(coilStopFaceMarker);coilStopFaceMarkerKey=key;
 }
 const point=screenPoint(state.anchor),tip=screenPoint(state.anchor.clone().add(state.direction)),x=Math.max(24,Math.min(host.clientWidth-24,point.x)),y=Math.max(24,Math.min(host.clientHeight-24,point.y)),dx=tip.x-point.x,dy=tip.y-point.y;
 handle.style.left=x+'px';handle.style.top=y+'px';handle.style.transform='translate(-50%,-50%) rotate('+(Math.hypot(dx,dy)<.1?0:Math.atan2(dy,dx)*180/Math.PI)+'deg)';
 const width=panel.offsetWidth,height=panel.offsetHeight;panel.style.left=Math.max(8,Math.min(host.clientWidth-width-8,x+width+38>host.clientWidth?x-width-28:x+28))+'px';panel.style.top=Math.max(8,Math.min(host.clientHeight-height-8,y-height-26>=8?y-height-26:y+26))+'px';
 const viewportInput=$('coil-stop-face-viewport-setback');if(document.activeElement!==viewportInput)viewportInput.value=input.value;
 host.dataset.coilStopFace=JSON.stringify({setback:value,center:state.anchor.toArray(),direction:state.direction.toArray(),dragging:!!coilStopFaceDrag});
}
$('coil-stop-face-viewport-setback').addEventListener('input',e=>{
 const input=$('cad-stopFaceSetback');if(!input||$('cad-command').value!=='coilJoint'||!e.target.validity.valid||e.target.value==='')return;
 input.value=e.target.value;input.dispatchEvent(new Event('input',{bubbles:true}));updateCoilStopFaceOverlay();
});
$('coil-stop-face-viewport-setback').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();e.target.blur();}});
$('coil-stop-face-handle').addEventListener('pointerdown',e=>{
 if(e.button!==0||!coilStopFaceData)return;e.preventDefault();e.stopPropagation();document.activeElement?.blur();
 clearTimeout(machiningTimer);++machiningRevision;machiningAgain=false;
 const input=$('cad-stopFaceSetback'),{q,pose}=coilStopFaceData,state=coilStopFacePlacement(q,pose,Number(input.value)),a=screenPoint(state.anchor),b=screenPoint(state.anchor.clone().add(state.direction));
 let dx=b.x-a.x,dy=b.y-a.y;if(Math.hypot(dx,dy)<.1){dx=host.clientHeight/viewHeight();dy=0;}
 coilStopFaceDrag={id:e.pointerId,x:e.clientX,y:e.clientY,setback:Number(input.value),dx,dy,enabled:controls.enabled};controls.enabled=false;e.target.setPointerCapture(e.pointerId);
});
$('coil-stop-face-handle').addEventListener('pointermove',e=>{
 const drag=coilStopFaceDrag;if(!drag||e.pointerId!==drag.id)return;e.preventDefault();e.stopPropagation();
 const delta=((e.clientX-drag.x)*drag.dx+(e.clientY-drag.y)*drag.dy)/(drag.dx*drag.dx+drag.dy),value=Math.max(0,Math.min(1,drag.setback+delta)),input=$('cad-stopFaceSetback');
 input.value=Number((Math.round(value/.05)*.05).toFixed(2));input.dispatchEvent(new Event('input',{bubbles:true}));updateCoilStopFaceOverlay();
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])$('coil-stop-face-handle').addEventListener(name,endCoilStopFaceDrag);
let coilFilletAnchor=null,coilFilletDrag=null;
function endCoilFilletDrag(e){
 if(!coilFilletDrag||(e&&e.pointerId!==coilFilletDrag.id))return;
 const drag=coilFilletDrag;coilFilletDrag=null;controls.enabled=drag.enabled;
 const handle=$('coil-fillet-handle');if(handle.hasPointerCapture(drag.id))handle.releasePointerCapture(drag.id);
}
function clearCoilFilletOverlay(){endCoilFilletDrag();coilFilletAnchor=null;for(const id of ['coil-fillet-handle','coil-fillet-distance'])$(id).hidden=true;delete host.dataset.coilFillet;}
function setCoilFilletAnchor(){
 if(coilFilletDrag)return;
 const lid=!$('cad-filletBodyBottom')?.checked&&$('cad-filletLidTop')?.checked;
 const mesh=machiningPreview?.children.find(m=>m.userData.coilJointLid===lid);if(!mesh)return;
 mesh.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(mesh);
 coilFilletAnchor=new THREE.Vector3(box.max.x,box.min.y,lid&&!$('cad-flipLidToGrid')?.checked?box.max.z:box.min.z);updateCoilFilletOverlay();
}
function updateCoilFilletOverlay(){
 const cap=$('cad-filletBodyBottom')?.checked||$('cad-filletLidTop')?.checked,vertical=$('cad-filletVertical')?.checked&&(!coilPreviewAnalysis||!!coilPreviewAnalysis.profile);
 const active=$('tools-dialog').open&&$('cad-command').value==='coilJoint'&&$('cad-autoFillet')?.checked&&(cap||vertical)&&coilFilletAnchor&&!$('cad-apply').disabled;
 const handle=$('coil-fillet-handle'),panel=$('coil-fillet-distance');handle.hidden=panel.hidden=!active;
 if(!active){endCoilFilletDrag();delete host.dataset.coilFillet;return;}
 const point=screenPoint(coilFilletAnchor),x=Math.max(24,Math.min(host.clientWidth-24,point.x)),y=Math.max(24,Math.min(host.clientHeight-24,point.y));
 handle.style.left=x+'px';handle.style.top=y+'px';const width=panel.offsetWidth,height=panel.offsetHeight;
 panel.style.left=Math.max(8,Math.min(host.clientWidth-width-8,x+width+40>host.clientWidth?x-width-26:x+26))+'px';panel.style.top=Math.max(8,Math.min(host.clientHeight-height-8,y+25))+'px';
 const target=$('coil-fillet-target');
 target.querySelector('[value=cap]').disabled=!cap;target.querySelector('[value=vertical]').disabled=!vertical;
 if(target.selectedOptions[0]?.disabled)target.value=cap?'cap':'vertical';
 const key=target.value==='vertical'?'filletVerticalRadius':'filletCapRadius',input=$('coil-fillet-viewport-radius'),name=target.value==='vertical'?'縦角':'端面';
 if(document.activeElement!==input)input.value=$('cad-'+key).value;
 input.setAttribute('aria-label','画面上の'+name+'の希望半径');
 handle.title=name+'の半径を左右にドラッグして調整';handle.setAttribute('aria-label',name+'の半径をドラッグ');
 $('coil-fillet-effective').textContent=$(target.value==='vertical'?'coil-fillet-vertical-effective':'coil-fillet-cap-effective')?.textContent||'プレビューで実際の半径を表示';host.dataset.coilFillet='true';
}
$('coil-fillet-target').addEventListener('change',updateCoilFilletOverlay);
$('coil-fillet-viewport-radius').addEventListener('input',e=>{const radius=$($('coil-fillet-target').value==='vertical'?'cad-filletVerticalRadius':'cad-filletCapRadius');if(!radius||!e.target.validity.valid||e.target.value==='')return;radius.value=e.target.value;radius.dispatchEvent(new Event('input',{bubbles:true}));});
$('coil-fillet-viewport-radius').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();e.target.blur();}});
$('coil-fillet-handle').addEventListener('pointerdown',e=>{
 if(e.button!==0||!coilFilletAnchor)return;e.preventDefault();e.stopPropagation();document.activeElement?.blur();
 const right=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion),a=screenPoint(coilFilletAnchor),b=screenPoint(coilFilletAnchor.clone().add(right));let dx=b.x-a.x,dy=b.y-a.y;if(Math.hypot(dx,dy)<.1){dx=host.clientHeight/viewHeight();dy=0;}
 coilFilletDrag={id:e.pointerId,x:e.clientX,y:e.clientY,radius:Number($('cad-'+($('coil-fillet-target').value==='vertical'?'filletVerticalRadius':'filletCapRadius')).value),key:$('coil-fillet-target').value==='vertical'?'filletVerticalRadius':'filletCapRadius',dx,dy,enabled:controls.enabled};controls.enabled=false;e.target.setPointerCapture(e.pointerId);
});
$('coil-fillet-handle').addEventListener('pointermove',e=>{
 const drag=coilFilletDrag;if(!drag||e.pointerId!==drag.id)return;e.preventDefault();e.stopPropagation();const delta=((e.clientX-drag.x)*drag.dx+(e.clientY-drag.y)*drag.dy)/(drag.dx*drag.dx+drag.dy*drag.dy),value=Math.max(.05,Math.min(10,drag.radius+delta)),input=$('cad-'+drag.key);input.value=Number((Math.round(value/.05)*.05).toFixed(2));input.dispatchEvent(new Event('input',{bubbles:true}));
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])$('coil-fillet-handle').addEventListener(name,endCoilFilletDrag);
function coilPrintOutputs(){
 if(!machiningPreview||!coilSectionSource)return [];
 return machiningPreview.children.filter(m=>m.isMesh&&m.geometry?.attributes.position).map((mesh,i)=>{
  mesh.updateMatrixWorld(true);const vertices=[],p=mesh.geometry.attributes.position,point=new THREE.Vector3();for(let j=0;j<p.count;j++){point.fromBufferAttribute(p,j).applyMatrix4(mesh.matrixWorld);vertices.push(...point.toArray());}
  return {id:coilSectionSource.result.outputs[i]?.id||'coil-preview-'+i,vertices,triangles:Array.from(mesh.geometry.index.array)};
 });
}
async function exportCoilTestPiece(source,onProgress){
 let piece;const revision=machiningRevision,ensureCurrent=()=>{if(revision!==machiningRevision||source!==coilSectionSource||!$('tools-dialog').open)throw Error('設定が変更されたため出力を中止しました。更新後にもう一度出力してください。');};
 const message=await saveStl(async()=>{
  ensureCurrent();piece=await machiningPreviewClient.run(source.input,{type:'preview',operation:{...source.spec,type:'coilTestPiece'}},{onProgress,foreground:true});
  ensureCurrent();
  return checkedGeneratedStl(piece.outputs,{isCurrent:()=>revision===machiningRevision&&source===coilSectionSource&&$('tools-dialog').open,onProgress});
 },download,{suggestedName:'coil-test.stl',isCurrent:()=>revision===machiningRevision&&source===coilSectionSource&&$('tools-dialog').open});
 if(!message)return null;
 const q=piece.analysis.testPiece;host.dataset.coilTestPiece=JSON.stringify(q);
 return '試し刷りSTLを保存しました。本体 '+fmt(q.bodyHeight)+' mm / 蓋 '+fmt(q.lidHeight)+' mm。'+(q.savedPercent>1?'体積を約 '+Math.round(q.savedPercent)+'%削減。':'収納部分はすでに短い寸法です。');
}
function clearMachiningPreview(keepFilletOverlay=false,keepSolidMirror=false){enclosureAnglePreview?.clear();enclosureHingeView?.clearPreview();
 operationDraft.clear();machiningPhase.textContent='';
 joinPreviewView?.clear();
 if(!keepSolidMirror)solidMirrorPreview.clear();
 faceMirrorPreviewFace=null;
 filletRadiusHighlight?.clear();
 coilPrintTools?.clear();delete host.dataset.coilTestPiece;
 if(!keepFilletOverlay){clearCoilFilletOverlay();clearCoilSplitOverlay();clearCoilStopFaceOverlay();}
 coilSectionSource=null;++coilSectionRequest;if(coilSection.active)coilSection.pending();
 coilPreviewAnalysis=null;delete host.dataset.coilOpening;for(const id of ['cad-opening-range','cad-jointOpenTurns'])if($(id))$(id).disabled=true;
 if(machiningPreview){disposeObject(machiningPreview);machiningPreview=null;}
 for(const [object,visible] of machiningSaved)object.visible=visible;machiningSaved=[];delete host.dataset.machiningPreview;delete host.dataset.removedPreviewCount;delete host.dataset.addedPreviewCount;delete host.dataset.sketchMirrorPreview;delete host.dataset.sketchOffsetPreview;delete host.dataset.patternHybridPreview;
}
function cancelMachiningPreview(stopKernel=false){filletRadiusTool?.cancel();sketchOffsetDrag?.clear();mirrorAxisDrag?.clear();machiningResultCache.clear();coilSection.close();if(stopKernel){kernelClient.cancelPreviews();machiningPreviewClient.cancelPreviews();machiningPreviewClient.cancelCoilInspection();}machiningBusy=false;++machiningRevision;clearTimeout(machiningTimer);machiningAgain=false;clearMachiningPreview();}
function pullCommandOptions(){
 const options=threadPullOptions();
 if(selectedFaces.length)options.faces=selectedFaces.flatMap(({bodyId,point,normal,cadSelections})=>(cadSelections||[{point,normal}]).map(face=>({bodyId,...face})));
 return options;
}
function machiningSpec(){
 const type=$('cad-command').value,spec={type,id:'machining-preview'};
 for(const [key,value] of Object.entries(schemas[type]))spec[key]=value==='body'||value==='sketch'||Array.isArray(value)?$('cad-'+key).value:Number($('cad-'+key).value);
 if(type==='join')return spec;
 if(type==='pull'){
  Object.assign(spec,pullCommandOptions());
  if(!spec.allThreadFaces&&!spec.faces?.length)throw Error('プルする面を選択するとプレビューします');
  if(!Number.isFinite(spec.distance)||Math.abs(spec.distance)<.001||Math.abs(spec.distance)>1000)throw Error('プル距離は絶対値0.001〜1000 mmで指定してください');
  return spec;
 }
 if(type==='circular'){if(editingCircularId)spec.id=features.find(f=>f.id===editingCircularId).spec.id||editingCircularId;return Object.assign(spec,patternSpec());}
 if(type==='coilJoint'){Object.assign(spec,coilJointExtraSpec());if(editingCoilJointId){spec.id=features.find(f=>f.id===editingCoilJointId).spec.id||editingCoilJointId;spec.previewPlacement=true;}return spec;}
 if(type==='enclose'){Object.assign(spec,encloseExtraSpec());spec.faces=clone(enclosureFaces);if(editingEncloseId)spec.id=features.find(f=>f.id===editingEncloseId).spec.id||editingEncloseId;return spec;}
 if(type==='pipe'){const path=pipeSketchSources().find(f=>f.id===spec.path);if(!path)throw Error('経路を選択してください');spec.pathFeature=clone(path);if(editingPipeId)spec.id=features.find(f=>f.id===editingPipeId).spec.id||editingPipeId;}else if(type==='trimSurface'){if(!trimWall)throw Error('基準面をクリックするとプレビューします');spec.faces=[clone(trimWall)];}
 else if(type==='shell'){
  readShellOpening(spec);
  if(editingShellId){const original=features.find(f=>f.id===editingShellId);spec.id=original.spec.id||original.id;return spec;}
  if(!spec.faces.length)throw Error('開口にする面を画面で選択するとプレビューします');
  if(spec.faces.some(f=>f.bodyId!==spec.target))throw Error('対象ボディと同じボディの開口面を選択してください');
 }else if(['fillet','chamfer'].includes(type))Object.assign(spec,currentEdgeTreatmentSpec(spec));else if(selectedEdge){spec.target=selectedEdge.bodyId;spec.edges=edgeFilletReferences(selectedEdges);}else if(selectedFace)spec.face=clone(selectedFace);
 if(type==='fillet'&&!spec.edges?.length&&!spec.face&&!spec.edgePoint)spec.partialMode='offer';
 return spec;
}
function scheduleMachiningPreview(event){
 if(switchCoilPose(event))return;
 if(['cad-target','cad-selection-all'].includes(event?.target?.id))filletRadiusTool?.resetSelection();
 if(event?.target)filletRadiusTool?.cancel();
 if($('cad-command').value==='mirror'){previewSketchMirror();return;}
 if($('cad-command').value==='sketchOffset'){previewSketchOffset();return;}
 coilPrintTools?.clear();
 const splitInput=event?.target?.id==='cad-jointSplit';if(splitInput)coilSplitPosition=Number(event.target.value)>0?Number(event.target.value):null;
 const keep=event===true||splitInput||event?.target?.id?.match(/^cad-(autoFillet|filletVerticalRadius|filletCapRadius|filletBodyBottom|filletLidTop|filletVertical|stopFaceSetback)$/);
 clearTimeout(machiningTimer);++machiningRevision;machiningPreviewClient.cancelCoilInspection();machiningPreviewClient.cancelPreviews();machiningBusy=false;machiningAgain=false;if(!keep)clearMachiningPreview();if($('enclose-motion-result'))$('enclose-motion-result').textContent='';if($('coil-joint-result'))$('coil-joint-result').textContent='';if($('coil-calculation-text'))$('coil-calculation-text').textContent='';if($('cad-command').value==='coilJoint'){updateCoilLatchEffective();updateCoilFilletEffectiveUI(null,'計算中…');}
 if(!$('tools-dialog').open||!['coilJoint','enclose','shell','fillet','chamfer','trimSurface','pipe','circular','pull','join'].includes($('cad-command').value)||$('cad-apply').disabled)return;
 if($('cad-command').value==='circular'&&!['新規かつ切り取り','切り取りのみ'].includes($('cad-operation')?.value))return;
 if($('cad-command').value==='enclose'&&enclosurePicking)return;
 try{operationDraft.show(machiningSpec());machiningPhase.textContent='簡易表示：加工対象の範囲。操作を止めると精密形状を計算します。';}catch{operationDraft.clear();}
 if(recoveredMachining?.paused){machiningPhase.textContent='入力条件を復元しました。変更するとプレビューします。';return;}
 if(coilSplitDrag||coilStopFaceDrag||enclosureAnglePreview?.dragging)return;
 // The controls are rebuilt for each opening. Coalesce initial setup events
 // in the same tick, but debounce subsequent typing and drags as before.
 const coil=$('cad-command').value==='coilJoint'&&$('cad-closeAngleZero');
 const initial=coil&&!coil.dataset.previewStarted;
 machiningTimer=setTimeout(()=>{
  if(initial)coil.dataset.previewStarted='true';
  computeMachiningPreview();
 },initial||event?.target?.id==='cad-jointLatch'?0:designCompute.delay($('cad-command').value));
}
async function computeMachiningPreview({manual=false}={}){
 if(coilSplitDrag||coilStopFaceDrag||enclosureAnglePreview?.dragging)return;
 if(!$('tools-dialog').open||$('cad-apply').disabled)return;
 const revision=machiningRevision,original=features;machiningBusy=true;
 try{
  const spec=machiningSpec();$('cad-error').textContent=spec.type==='coilJoint'?'コイル接合の形状を計算中…':'加工後のプレビューを計算中…';const editingId=editingCircularId||editingShellId||editingPipeId||editingEncloseId||editingCoilJointId,input=editingId?features.slice(0,features.findIndex(f=>f.id===editingId)):features;host.dataset.machiningPreviewPhase='calculating';machiningPhase.textContent='簡易表示を維持して精密形状を計算中…';delete host.dataset.previewReuse;
  const result=await designCompute.preview(original,spec,()=>machiningPreviewClient.run(input,{type:'preview',operation:spec},{document:original,retry:manual,foreground:manual,onProgress:progress=>{if(spec.type==='coilJoint'&&revision===machiningRevision&&features===original&&!$('cad-apply').disabled){
   if(progress.coilDraft){
    operationDraft.showCoil(progress.coilDraft,spec,machiningPreview);
    machiningPhase.textContent='簡易表示（外形と巻き方）／ 精密形状を計算中…';
   }else coilJointProgress(progress);
  }}}),()=>revision===machiningRevision&&original===features&&$('tools-dialog').open,{manual,editing:!!editingId,onReuse:()=>{host.dataset.previewReuse='true';}});
  if(revision!==machiningRevision||features!==original||!$('tools-dialog').open||$('cad-apply').disabled)return;
  displayMachiningPreview(result,spec,original,editingId);
  if(spec.type==='coilJoint'&&result.analysis.motion.status==='pending'){
   const current=()=>revision===machiningRevision&&features===original&&$('tools-dialog').open&&$('cad-command').value==='coilJoint'&&!$('cad-apply').disabled;
   const status=$('coil-joint-result');
   const job=machiningPreviewClient.startCoilInspection(input,spec,progress=>{
    if(current()&&progress.stage)status.textContent=progress.stage+(progress.total?' '+progress.current+' / '+progress.total:'')+'…';
    else if($('cad-apply').disabled&&features===original)coilJointProgress(progress);
   });
   job.then(({analysis})=>{
    if(!current()||analysis.motion.status!=='clear')return;
    result.analysis.motion=analysis.motion;
    coilJointStatus(result.analysis);
   }).catch(error=>{
    if(current()&&error.code!=='cancelled')status.textContent='検査を完了できませんでした。'+error.message;
   });
  }
 }catch(e){if(revision===machiningRevision){if($('cad-command').value==='coilJoint')clearMachiningPreview(true);host.dataset.machiningPreviewPhase=e.code==='preview-manual'?'draft':['timeout','preview-timeout-cached'].includes(e.code)?'paused':'error';machiningPhase.textContent=e.code==='preview-manual'?e.message:e.code==='preview-timeout-cached'?'同じ設定の自動再計算を停止しています。':'精密プレビューを中断しました。';$('cad-error').textContent=e.code==='preview-manual'?'':appErrorMessage(e);designDesk?.rescue($('cad-command').value,e);if($('cad-command').value==='circular'&&$('pattern-preview-status'))$('pattern-preview-status').textContent='プレビューを作成できません。下のメッセージを確認してください。';if($('cad-command').value==='coilJoint'){updateCoilLatchEffective(false);updateCoilFilletEffectiveUI(null,'プレビューを計算できません');}}}
 finally{if(revision===machiningRevision)machiningBusy=false;}
}
// Frame a newly generated part once. Preserve later zoom/pan, and never
// follow the pointer while the user is adjusting a dimension or a view.
let machiningFramed=false;
$('tools-dialog').addEventListener('close',()=>{machiningFramed=false;});
$('cad-command').addEventListener('change',()=>{machiningFramed=false;});
renderer.domElement.addEventListener('wheel',()=>{if($('tools-dialog').open)machiningFramed=true;},{passive:true});
renderer.domElement.addEventListener('pointerdown',e=>{if($('tools-dialog').open&&e.button!==0)machiningFramed=true;},{passive:true});
function frameMachiningOutput(group,spec){
 if(machiningFramed||!['coilJoint','enclose','pipe','circular'].includes(spec.type)||coilSplitDrag||enclosureAnglePreview?.dragging)return;
 const box=new THREE.Box3().setFromObject(group);
 if(box.isEmpty()||host.clientWidth<80||host.clientHeight<80)return;
 machiningFramed=true;
 camera.updateMatrixWorld();
 const projected=box.clone().applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix);
 if(projected.min.x>=-.94&&projected.max.x<=.94&&projected.min.y>=-.86&&projected.max.y<=.92)return;
 const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);
 if(center){controls.target.copy(center);controls.update();requestViewportRender();}
}
function displayMachiningPreview(result,spec,original,editingId=null){
  clearMachiningPreview(spec.type==='coilJoint');machiningResultCache.store(original,spec,result,editingId);machiningPreview=new THREE.Group();for(const o of result.outputs){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.vertices,3));g.setIndex(o.triangles);g.computeVertexNormals();const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:patternOutputColor(o,result)??((spec.type==='enclose'&&o.id.endsWith('-part2'))||(spec.type==='coilJoint'&&o.id.endsWith('-lid'))?0xe4a34d:0x64aec5),roughness:.8,side:THREE.DoubleSide,transparent:['enclose','coilJoint'].includes(spec.type),opacity:['enclose','coilJoint'].includes(spec.type)?.42:1,depthWrite:!['enclose','coilJoint'].includes(spec.type)}));mesh.userData.encloseLid=spec.type==='enclose'&&o.id.endsWith('-part2');mesh.userData.coilJointLid=spec.type==='coilJoint'&&o.id.endsWith('-lid');machiningPreview.add(mesh);const m=meshes.get(o.id);if(m){machiningSaved.push([m.material,m.material.visible]);m.material.visible=false;for(const c of m.children){machiningSaved.push([c,c.visible]);c.visible=false;}}}
  // Only solid outputs contribute to the finished size, never the added / removed overlays.
  machiningPreview.userData.finished={command:spec.type,count:result.outputs.length};
  frameMachiningOutput(machiningPreview,spec);
  if(result.analysis?.patternHybrid||spec.type==='join')for(const id of result.remove||[]){const m=meshes.get(id);if(m){machiningSaved.push([m,m.visible]);m.visible=false;}}
  for(const o of result.added||[]){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.vertices,3));g.setIndex(o.triangles);const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xf5a623,side:THREE.DoubleSide,depthTest:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));mesh.renderOrder=25;machiningPreview.add(mesh);const edges=new THREE.LineSegments(new THREE.EdgesGeometry(g,25),new THREE.LineBasicMaterial({color:0x9b5c05,depthTest:true}));edges.renderOrder=26;machiningPreview.add(edges);}host.dataset.addedPreviewCount=String(result.added?.length||0);
  for(const o of result.removed||[]){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.vertices,3));g.setIndex(o.triangles);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xf04438,transparent:true,opacity:cutPreviewOpacity,depthWrite:false,depthTest:false,side:THREE.DoubleSide}));m.renderOrder=30;machiningPreview.add(m);}host.dataset.removedPreviewCount=String(result.removed?.length||0);
  for(const group of [spec.type==='enclose'?null:regionGroup,sketchGroup,bodySelectionHighlight].filter(Boolean)){machiningSaved.push([group,group.visible]);group.visible=false;}
  scene.add(machiningPreview);host.dataset.machiningPreviewPhase='precise';machiningPhase.textContent='精密プレビュー';host.dataset.machiningPreview=spec.type;joinPreviewView?.show(result,spec);
  if(result.analysis?.patternHybrid){const info=result.analysis.patternHybrid;host.dataset.patternHybridPreview=JSON.stringify(info);if($('pattern-preview-status'))$('pattern-preview-status').textContent=info.cutOnly?'赤：切り取り ／ 通常色：既存 '+info.cutBodies.length+' ボディ。新規ボディは作りません。':'水色：新規 '+info.newBodies.length+' ボディ ／ 赤：切り取り ／ 通常色：既存ボディ '+info.cutBodies.length+' 個。';}
  if(spec.type==='coilJoint'){const input=editingId?original.slice(0,original.findIndex(f=>f.id===editingId)):original;coilSectionSource={result,spec,input,original};coilJointStatus(result.analysis);setCoilFilletAnchor();setCoilSplitPreview(result.analysis);setCoilStopFacePreview(result.analysis);if(coilSection.active)updateCoilSection();coilPrintTools?.setSource(coilSectionSource);}
  if(spec.type==='enclose'){enclosureAnglePreview?.setSource(machiningPreview,result.analysis?.hingeFrame,spec.hingeAngle??0);}
  if(spec.type==='enclose'&&$('enclose-motion-result')){
   const notes=[],analysis=result.analysis||{},latch=analysis.latchMotion;
   if(spec.autoExpandMotion)notes.push('0〜'+analysis.checkedAngle+'°を確認：BOXを各方向に '+analysis.boxExtra.toFixed(1)+' mm拡大。元ソリッドとの測定最小すき間 '+analysis.minSampleGap.toFixed(2)+' mm。');
   if(latch){
    const range=latch.contactRange?.map(angle=>angle.toFixed(1)).join('〜');
    if(latch.status==='clear')notes.push('爪の開閉検査：0〜'+latch.checkedAngle+'°のサンプルでは爪先のたわみは不要です。掛かりが弱い場合は掛かり量を増やしてください。');
    else if(latch.status==='flex-required')notes.push('爪の開閉検査：'+(range?range+'°で接触。':'')+'形状上の目安では爪先を最大約 '+latch.maxRequiredDeflection.toFixed(2)+' mm 外へたわませる必要があります。材料による実際の可否は印刷後に確認してください。');
    else notes.push('爪の開閉検査：'+(latch.unexpectedContactAngle!=null?latch.unexpectedContactAngle.toFixed(1)+'°で爪以外の干渉があります。':'爪先に大きなたわみが必要です。')+'ヒンジ辺や爪の設定を調整してください。');
   }
   $('enclose-motion-result').textContent=notes.join(' ');
  }
  const openingExtension=result.analysis?.shellOpeningExtension;
  if(spec.type==='shell'&&openingExtension>0){
   const length=openingExtension<.01?'0.01 mm未満':fmt(openingExtension)+' mm';
   $('cad-error').textContent='開口を外側へ'+length+'延ばし、壁厚を'+fmt(spec.thickness)+' mmに保ちます。「'+$('cad-apply').textContent+'」で確定します';
   return;
  }
  $('cad-error').textContent=(result.analysis?.fillets?.some(f=>f.arcRecovery)?'元のスケッチの円弧を復元しました。':'')+(result.analysis?.partialFillet?(result.analysis.partialFillet.limitReason==='trial-time'?'時間の掛かる輪郭を保留しました。':'')+'一部のみ適用可能です（'+result.analysis.partialFillet.accepted+'辺）。実行後の確認でOKを押すまでは変更しません。':spec.type==='coilJoint'?'半透明：水色の本体／橙色の蓋。':spec.type==='enclose'?'半透明：新規作成する囲み'+(spec.enclosureSplit!=='分割しない'?'（水色／橙色の２ボディ）':'')+'。':result.added?.length?'水色：元の部分 / オレンジ：増える部分。':result.removed?.length?(result.analysis?.patternHybrid?'通常色：既存 / 水色：新規 / 赤：削られる部分。':'水色：加工後 / 赤：削られる部分。'):'加工後のプレビューです。')+(result.previewWarnings?.length?(result.previewWarnings.some(w=>w.code==='added-preview-unavailable')?' 追加部分の色分けだけ省略しています。':' 削られる部分の赤い表示だけ省略しています。'):'')+'「'+$('cad-apply').textContent+'」で確定します';
}
joinPreviewView=createJoinPreviewView({scene,host,fields:$('cad-fields'),dialog:$('tools-dialog'),getBodyName:bodyDisplayName});
const extrusionWorkflow=createCadWorkflow('extrusion-workflow',$('editor'));
const machiningWorkflow=createCadWorkflow('machining-workflow',$('cad-fields'));
const holeWorkflow=createCadWorkflow('hole-workflow',$('hole-position'));
function syncCadWorkflows(){
 let extrusion=null,machining=null,hole=null;
 if(pendingExtrude)extrusion={step:0,detail:mode==='thin'?'薄く押し出す領域または線をクリック':'押し出す領域または平面をクリック'};
 else if(stage==='extrusion'){
  const target=gapFillControls.region?'2領域の間を埋めて押し出し':selectedRegions.length>1?selectedRegions.length+' 領域':regionPayload?.cadFace?.bodyId?
   bodyDisplayName(regionPayload.cadFace.bodyId):$('name').value.trim()||'選択した輪郭';
  // Nothing is being calculated until a new extrusion has a distance.
  const awaiting=!extrusionBusy&&!selected&&depthValue()===0;
  const step=awaiting?1:extrusionBusy||extrusionAssessment==='valid'?3:
   extrusionAssessment==='pending'||extrusionAssessment==='draft'?2:1;
  extrusion={step,detail:target+' · '+(extrusionBusy?'押し出しを確定中…':step===3?'プレビューを確認して確定':step===2?
   $('extrusion-target-status').textContent||'加工後の形状を確認':'距離・方向・結合方法を設定')};
 }
 if($('tools-dialog').open){
  const type=$('cad-command').value,phase=host.dataset.machiningPreviewPhase;
  const target=$('cad-target')?.value,other=$('cad-other')?.value;
  const targets=type==='join'&&joinAll?joinSelectedIds():[target,...(type==='join'?[other]:[])].filter(Boolean);
  const name=[...new Set(targets)].map(id=>meshes.has(id)?bodyDisplayName(id):$('cad-target')?.selectedOptions[0]?.textContent||'').filter(Boolean).join(' ＋ ');
  if(type==='join'&&new Set(targets).size<2)machining={step:0,detail:'対象とツールに別々のボディを選択'};
  else if(type==='shell'&&!editingShellId&&!selectedFaces.length&&!selectedFace)machining={step:0,detail:'開口にする面をクリック'};
  else if(type==='loft'&&loftSections.length<2)machining={step:0,detail:'つなぐ断面を順にクリック'};
  else{
   const step=phase==='precise'?3:['draft','calculating','paused'].includes(phase)?2:1;
   const detail=step===3?'加工後の形状を確認して実行':step===2?machiningPhase.textContent||'加工後の形状を確認':
    phase==='error'?'メッセージを確認して設定を調整':'加工の設定を確認';
   machining={step,detail:[name,detail].filter(Boolean).join(' · ')};
  }
 }
 if(holeActive){
  if(!holePlacement)hole={step:0,detail:'平面にマウスを合わせ、穴の中心をクリック'};
  else{
   const step=holeJob?3:$('hole-apply').disabled?1:host.dataset.previewKind==='hole'?3:2;
   hole={step,detail:bodyDisplayName(holePlacement.bodyId)+' · '+(holeJob?'穴あけを確定中…':step===3?'色付きの穴の範囲を確認して「穴を開ける」':step===2?'穴の範囲を確認':'直径・深さを設定')};
  }
 }
 extrusionWorkflow(extrusion);machiningWorkflow(machining);holeWorkflow(hole);
 if(workflowHighlight&&!holeActive&&!$('tools-dialog').open&&stage!=='extrusion')highlightWorkflowCandidate(null);
}

let workflowHighlight=null,workflowKey=null,workflowHoverTime=0;
function commandBodyHit(event){
 const rect=renderer.domElement.getBoundingClientRect();
 pointer.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2);
 raycaster.setFromCamera(pointer,camera);
 return pickBodies(raycaster,meshes)[0];
}
function highlightWorkflowCandidate(candidate){
 const key=candidate?.key??candidate?.face;
 if(key===workflowKey)return;
 if(workflowHighlight)disposeObject(workflowHighlight);
 workflowHighlight=null;workflowKey=key;
 delete host.dataset.workflowHover;
 if(!candidate)return;
 const {kind,hit,face,bodyId}=candidate,color=0xee9715;
 if(kind==='edge'){
  const points=(hit.curve||hit.arc||hit.circle)?.points||[hit.a.toArray(),hit.b.toArray()];
  workflowHighlight=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(point=>new THREE.Vector3(...point))),
   new THREE.LineBasicMaterial({color,depthTest:false}));
 }else if(kind==='body'){
  workflowHighlight=new THREE.LineSegments(new THREE.EdgesGeometry(hit.object.geometry,20),new THREE.LineBasicMaterial({color,depthTest:false}));
 }else{
  const group=hit&&cadFaceGroup(hit.object.geometry,hit.faceIndex);
  const geometry=face?regionFaceGeometry(face):group?cadFaceGeometry(hit.object.geometry,group):regionFaceGeometry(cachedHoleFace(hit));
  workflowHighlight=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
 }
 workflowHighlight.renderOrder=31;workflowHighlight.userData.displayBodyId=bodyId;
 scene.add(workflowHighlight);host.dataset.workflowHover=kind;
}
renderer.domElement.addEventListener('pointermove',event=>{
 if(event.buttons||bodyDisplay?.exploded){highlightWorkflowCandidate(null);return;}
 if(holeActive)return;
 const command=$('tools-dialog').open?$('cad-command').value:'';
 const extrusion=stage==='extrusion'&&!pendingExtrude&&!extrusionBusy;
 if((!extrusion&&!['join','shell','fillet','chamfer','offset','split','pull','trimSurface','thread'].includes(command))||
  command&&$('cad-apply').disabled||selectionPicker?.visible){highlightWorkflowCandidate(null);return;}
 if(performance.now()-workflowHoverTime<35)return;
 workflowHoverTime=performance.now();
 try{
  const faceHit=commandBodyHit(event);
  if(extrusion){
   if(!faceHit||pickProfileRegion(event)||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey){highlightWorkflowCandidate(null);return;}
   const face=planarExtrusionDestination(faceHit),bodyId=faceHit.object.userData.bodyId;
   if(Math.abs(basisFor(face).n.dot(getBasis().n))<1-1e-6){highlightWorkflowCandidate(null);return;}
   highlightWorkflowCandidate({kind:'face',face,bodyId});return;
  }
  const edge=primaryEdgeAt(event,faceHit);
  if(command==='join'&&(edge||faceHit)){
   const object=edge?.mesh??faceHit.object,bodyId=object.userData.bodyId;
   highlightWorkflowCandidate({kind:'body',hit:{object},bodyId,key:'body:'+bodyId});
  }else if(edge){
   highlightWorkflowCandidate({kind:'edge',hit:edge,bodyId:edge.mesh.userData.bodyId,key:edgeCandidateKey(edge)});
  }else if(faceHit){
   const bodyId=faceHit.object.userData.bodyId,group=cadFaceGroup(faceHit.object.geometry,faceHit.faceIndex);
   highlightWorkflowCandidate({kind:'face',hit:faceHit,bodyId,key:'face:'+bodyId+':'+(group?.faceId??faceHit.faceIndex)});
  }else highlightWorkflowCandidate(null);
 }catch{highlightWorkflowCandidate(null);}
 });
for(const event of ['pointerleave','pointerdown'])renderer.domElement.addEventListener(event,()=>highlightWorkflowCandidate(null));
$('tools-dialog').addEventListener('close',()=>highlightWorkflowCandidate(null));
filletRadiusHighlight=createFilletRadiusHighlight({scene,host,meshes,camera});
filletRadiusTool=createFilletRadiusTool({getFeatures:()=>features,getSpec:machiningSpec,cancelPreview:cancelMachiningPreview,showResult:displayMachiningPreview,showLimit:limit=>filletRadiusHighlight.show(limit),bodyName:bodyDisplayName,formatError:appErrorMessage});
document.addEventListener('forma-precision-preview-refresh',()=>{if(stage==='extrusion')updatePreview();});
$('tools-dialog').addEventListener('forma-preview-retry',()=>{$('cad-fields').dispatchEvent(new Event('input',{bubbles:true}));});
$('cad-fields').addEventListener('input',scheduleMachiningPreview);
$('tools-dialog').addEventListener('close',clearSplitPreview);
const guardEnclosureAngle=event=>{if($('cad-command').value==='enclose'&&enclosureAnglePreview&&!enclosureAnglePreview.check()){event.preventDefault();event.stopImmediatePropagation();}};
$('cad-apply').addEventListener('click',guardEnclosureAngle,true);$('tools-dialog').addEventListener('submit',guardEnclosureAngle,true);
$('cad-command').addEventListener('change',scheduleMachiningPreview);
$('cad-command').addEventListener('change',()=>workspaceImprovements?.failure.clear());
$('tools-dialog').addEventListener('close',()=>{cancelMachiningPreview(true);filletRadiusTool?.resetSelection();recoveredMachining=null;editingShellId=null;editingThread=null;clearCircularEdit();$('cad-command').disabled=false;});
new MutationObserver(()=>{$('tools-dialog').open?scheduleMachiningPreview():cancelMachiningPreview(true);}).observe($('tools-dialog'),{attributes:true,attributeFilter:['open']});

stlImport=createStlImportDialog({
 anchor:$('step-import'),scene,getFeatures:()=>features,notify,
 canOpen:()=>{
  if(stage==='model'&&!sketch&&!pendingExtrude&&!extrusionBusy&&!moveTool?.active&&!document.querySelector('dialog[open]')&&!$('step-import').disabled)return true;
  notify('編集中の操作を終了してからSTLを読み込んでください');
  return false;
 },
 fitPreview:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)resetViewControls(center,controls.enabled);},
 apply:(name,outputs)=>{
  const imported=outputs.map((o,i)=>({kind:'cadop',id:o.id,name:name+(outputs.length>1?'（'+(i+1)+'）':''),outputs:[o],remove:[]}));
  setProject([...features,...imported]);finishSketch(false);selected=null;chosenRegion=null;stage='model';dropPreview();syncFields();fit();
  $('status').textContent=outputs.length+'個のSTLボディを追加しました';notify($('status').textContent);
 }
});
$('step-import').onclick=()=>$('step-file').click();
$('step-file').onchange=async()=>{
 const file=$('step-file').files[0];if(!file)return;const button=$('step-import'),original=features,request=toolCancelRevision;
 button.disabled=true;button.textContent='STEP読込中…';
 try{
  if(file.size>30000000)throw Error('STEPファイルは30 MB以下にしてください');
  if(!/\.(step|stp)$/i.test(file.name))throw Error('.step または .stp ファイルを選択してください');
  $('status').textContent='STEPを読み込み中… ファイル内の単位をmmへ変換します';
  const data=await file.arrayBuffer();if(request!==toolCancelRevision)return;
  const result=await kernelClient.run([],{type:'stepImport',id:crypto.randomUUID(),data,maxBodies:150-features.length});
  if(request!==toolCancelRevision)return;
  if(features!==original)throw Error('読み込み中にモデルが変更されました。STEPをもう一度読み込んでください');
  const name=file.name.replace(/\.(step|stp)$/i,'').slice(0,80),imported=result.outputs.map((o,i)=>({kind:'cadop',id:o.id,name:name+(result.outputs.length>1?'（'+(i+1)+'）':''),outputs:[o],remove:[]}));
  setProject([...features,...imported]);finishSketch(false);selected=null;chosenRegion=null;stage='model';dropPreview();syncFields();fit();
  $('status').textContent=result.outputs.length+' 個のSTEPボディを追加しました。元の配置を保持しています';notify($('status').textContent);
 }catch(e){if(request===toolCancelRevision){$('status').textContent=appErrorMessage(e);notify(appErrorMessage(e));}}
 finally{button.disabled=false;button.textContent='STEP読込';$('step-file').value='';}
};

async function prepareExtrusionCommit(original,batch,{editingId=null,input=original,isCurrent=()=>true}={}){
 const revision=toolCancelRevision,key=extrusionResultCache.key(batch,editingId);
 const valid=()=>features===original&&toolCancelRevision===revision&&stage==='extrusion'&&!pendingExtrude&&selected===editingId&&isCurrent()&&extrusionResultCache.key(!selected&&selectedRegions.length>1?regionExtrusions(current(),selectedRegions,$('viewport-combine').value==='join'):[current()],editingId)===key;
 const cached=extrusionResultCache.get(original,batch,editingId);
 let detected=cached;
 if(!detected&&canInspectExtrusionJoins(batch)){
  detected=extrusionResultCache.getContacts(original,batch,editingId)||await kernelClient.run(input,{type:'extrusionJoinInspect',features:batch});
  if(valid())extrusionResultCache.storeContacts(original,batch,detected,editingId);
 }
 if(!detected)detected=await kernelClient.run(input,{type:'extrusionBatch',features:batch});
 if(!valid())throw Error('設定が変更されました。プレビューを確認してもう一度実行してください');
 const plan=extrusionJoinPlan(batch,detected.features,[...currentBodyMeshRecords(input).keys()]);
 let chosen=batch;
 if(plan){
  const names=new Map(batch.map(feature=>[feature.id,feature.name]));
  const choose=answer=>answer.all?batch:answer.selectedBodies?selectExtrusionJoins(batch,plan,answer.selectedBodies):restrictExtrusionJoins(batch,plan,answer.destinations);
  extrusionExactView.clear();const inspectionGroup=preview;
  if(inspectionGroup&&!inspectionGroup.children.length){for(const f of batch){const tool=await kernelClient.run(input,{type:'extrusionToolPreview',feature:f},{foreground:true});if(!valid())throw Error('設定が変更されました。もう一度実行してください');for(const output of tool.outputs){const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(output.vertices,3));geometry.setIndex(output.triangles);geometry.computeVertexNormals();inspectionGroup.add(new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:0x47bdd3,transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide})));}}}
  const answer=await confirmExtrusionJoin(plan,{bodyName:id=>names.get(id)||bodyDisplayName(id),isCurrent:valid,host,beforeConfirm:async answer=>{
   chosen=choose(answer);
   if(answer.all||extrusionResultCache.get(original,chosen,editingId)||!canInspectExtrusionJoins(chosen))return;
   const validate=async next=>{if(!valid())throw Error('設定が変更されました。もう一度実行してください');const checked=extrusionResultCache.getContacts(original,next,editingId)||await kernelClient.run(input,{type:'extrusionJoinInspect',features:next,connectionCandidates:plan.bodyIds});if(!valid())throw Error('設定が変更されました。もう一度実行してください');extrusionResultCache.storeContacts(original,next,checked,editingId);};
   try{await validate(chosen);}catch(error){if(answer.selectedBodies)error.joinConnectionBodyIds=await completeExtrusionJoinSelection(answer.selectedBodies,plan.bodyIds,error,ids=>validate(selectExtrusionJoins(batch,plan,ids)));throw error;}
  },inspect:(panel,entries,{toggleBody})=>{
   const view=inspectExtrusionJoin({host,camera,meshes,panel,entries,preview,onToggle:toggleBody,overlays:[regionGroup,bodySelectionHighlight],fitView:objects=>{const box=new THREE.Box3();for(const object of objects)if(object.visible)box.union(new THREE.Box3().setFromObject(object));const target=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(target){resetViewControls(target,controls.enabled);updateCameraDepth();}}});
   extrusionJoinInspection=view;return {...view,close(){view.close();if(extrusionJoinInspection===view)extrusionJoinInspection=null;}};
  }});
  if(!valid())return null;
  if(!answer){const checked=extrusionResultCache.getExact(original,batch,editingId);if(checked&&preview===inspectionGroup)extrusionExactView.show(checked,preview);host.dataset.extrusionJoinChoice='cancel';$('status').textContent='結合をキャンセルしました。プレビューを確認して再実行できます';$('viewport-depth-error').textContent='';return null;}
  chosen=choose(answer);host.dataset.extrusionJoinChoice=answer.all?'all':answer.selectedBodies?'selected':'endpoints';
 }
 const prepared=extrusionResultCache.get(original,chosen,editingId);
 const ready=prepared||(!detected.contactOnly&&chosen===batch?detected:null);
 host.dataset.extrusionPreparedReused=String(!!ready);
 $('status').textContent='選択したボディを結合しています…';
 const result=ready||await kernelClient.run(input,{type:'extrusionBatch',features:chosen});
 if(!valid())throw Error('設定が変更されました。もう一度実行してください');
 if(prepared)for(const feature of result.features)rememberDuration({id:feature.id,type:'extrusion',ms:0,mode:'reuse'});
 return result;
}

let extrusionBusy=false;
async function applyCADExtrusion(){
 if(extrusionBusy)return;const original=features,f=current();
 const batch=selectedRegions.length>1?regionExtrusions(f,selectedRegions,$('viewport-combine').value==='join'):[f];for(const item of batch)validateFeature(item);if(features.length+batch.length>150)throw Error('工程数は150までです');
 extrusionBusy=true;$('apply').disabled=true;const submit=$('extrude-distance').querySelector('[type=submit]');if(submit)submit.disabled=true;
 $('status').textContent='CAD形状で加工を計算中…';$('viewport-depth-error').textContent='計算中…';
 try{const result=await prepareExtrusionCommit(original,batch);if(!result)return;if(features!==original)throw Error('計算中にモデルが変更されました。もう一度実行してください');const after=[...features,...result.features];await checkDesignChange(after,namedDimensions,()=>stage==='extrusion');setProject(after,{extruded:result.features});finishSketch(false);selected=f.id;draftTouched=false;selectedRegions=[];dropPreview();syncFields();renderTree();$('viewport-depth-error').textContent='';finishExtrusionCommand(f);$('status').textContent='押し出し加工を確定しました';}
 catch(error){$('status').textContent='押し出し加工に失敗しました';$('viewport-depth-error').textContent=appErrorMessage(error)||'形状を確認してください';throw error;}
 finally{extrusionBusy=false;$('apply').disabled=stage==='model';if(submit)submit.disabled=false;syncExtrusionConfirm();}
}

// Delete the connected CAD solid containing the selected face or edge.
let fragmentDeleteBusy=false;
window.addEventListener('keydown',async e=>{
 if(e.key!=='Delete'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||stage!=='model'||sketch||moveTool?.active||document.querySelector('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable="true"]'))return;
 const selection=fragmentSelection;
 if(!selection?.bodyId||!selection.point||!meshes.get(selection.bodyId)?.visible)return;
 e.preventDefault();if(fragmentDeleteBusy)return;fragmentDeleteBusy=true;
 const original=features,spec={type:'deleteFragment',target:selection.bodyId,surfacePoint:Array.isArray(selection.point)?[...selection.point]:selection.point.toArray()},id=crypto.randomUUID();
 try{notify('選択した破片を削除中…');const result=await kernelClient.run(original,spec);if(features!==original)return;setProject([...original,{kind:'cadop',id,name:'破片を削除',spec,...result}]);selected=null;chosenRegion=null;dropPreview();syncFields();renderRegions();notify('選択した破片を削除しました。戻すで復元できます');}
 catch(error){notify(error.message||'破片を削除できませんでした');}finally{fragmentDeleteBusy=false;}
});

function suggestContactLimit(){
 const f=current(),basis=basisFor(f.region||f),normal=basis.n,sign=Math.sign(f.depth)||1;
 const g=makeGeometry({...f,thinFloor:undefined,depth:sign*.1});
 let profile;
 try{profile=new THREE.Box3().setFromBufferAttribute(g.attributes.position);}finally{g.dispose();}
 const corners=box=>{const result=[];for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])result.push(new THREE.Vector3(x,y,z));return result;};
 const span=(points,axis)=>[Math.min(...points.map(p=>p.dot(axis))),Math.max(...points.map(p=>p.dot(axis)))];
 const base=f.region?f.region.offset:new THREE.Vector3(f.x,f.y,f.z).dot(normal);
 const source=f.region?.cadFace?.bodyId||f.region?.bodyId;
 const pp=corners(profile),pu=span(pp,basis.u),pv=span(pp,basis.v);
 let far=-Infinity;
 for(const [id,mesh] of meshes){if(f.operation==='cut'&&(id===source||id===f.target))continue;const q=corners(new THREE.Box3().setFromObject(mesh)),u=span(q,basis.u),v=span(q,basis.v);
  if(u[1]<pu[0]+1e-5||u[0]>pu[1]-1e-5||v[1]<pv[0]+1e-5||v[0]>pv[1]-1e-5)continue;
  const distance=Math.max(...q.map(point=>sign*(point.dot(normal)-base)));
  if(distance>.1)far=Math.max(far,distance);
 }
 if(!Number.isFinite(far))throw Error('押し出し方向に接触する面がありません。向きや開始面を確認してください。');
 displayDepth(sign*Math.min(10000,Math.max(Math.abs(f.depth),far+.1)));
}
function syncBarrierSelection(){
 const active=stage==='extrusion'&&$('barrier').checked&&!['cut','newHoles'].includes($('operation').value);
 if(!active){barrierSelectionUI.sync({active:false});return;}
 const barrierSource=regionPayload?.cadFace?.bodyId||regionPayload?.bodyId||regionPayload?.gridSourceBodyId;
 const barrierTargets=availableTargets(),joinTargets=$('operation').value!=='join'?[]:$('target').value===SELECTED_BODIES_TARGET?extrusionTargetBodies:[$('target').value===ALL_BODIES_TARGET?barrierSource||barrierTargets[0]?.id:$('target').value];
 barrierSelectionUI.sync({active,enabled:!extrusionBusy,bodies:barrierTargets.map(body=>({...body,name:meshes.has(body.id)?bodyDisplayName(body.id):body.name})),excluded:[barrierSource,...joinTargets]});
}

function syncCutOptions(){
 const canUnextruded=mode==='solid'&&$('profile').value==='region'&&['new','join'].includes($('operation').value)&&availableTargets().length>0;
 if(!canUnextruded)$('unextruded-only').checked=false;
 thinSourceFillLabel.hidden=stage!=='extrusion'||mode!=='thin'||$('side').value!=='outside';$('thin-source-fill').disabled=extrusionBusy||$('operation').value==='cut'||$('extrusion-direction').value==='symmetric'||$('barrier').checked;

 if(['cut','newHoles'].includes($('operation').value))$('barrier').checked=false;
 extrusionFaceHint.textContent=extrusionEndPlane?'指定面の位置まで押し出します。距離の入力・矢印操作で通常の距離指定に戻せます。':'到達先の平行なソリッド面をクリックすると、その面の位置まで距離を合わせます。';
 const symmetric=stage==='extrusion'&&$('extrusion-direction').value==='symmetric';
 const cut=$('operation').value==='cut';$('cut-all-bodies').checked=cut&&$('target').value===ALL_BODIES_TARGET&&!$('until-solid').checked;
 const showSkipHoleWalls=stage==='extrusion'&&mode==='thin'&&$('profile').value==='region'&&
  (Boolean(regionPayload?.holes?.length)||selectedRegions.some(region=>region.holes?.length));
 const showWholeSketch=canUseWholeExtrusionSketch();
 for(const prefix of ['', 'viewport-']){
  const whole=$(prefix+'extrude-whole-sketch');whole.hidden=!showWholeSketch;whole.disabled=extrusionBusy;
  $(prefix+'barrier').checked=$('barrier').checked;
  // Reassigning an unchanged number input erases an in-progress decimal dot
  // and moves the caret. Only update the other field when its value differs.
  if($(prefix+'barrier-gap').value!==$('barrier-gap').value)$(prefix+'barrier-gap').value=$('barrier-gap').value;
  $(prefix+'barrier-gap-label').hidden=!$('barrier').checked;
  $(prefix+'barrier-hint').hidden=!$('barrier').checked;
  $(prefix+'barrier').disabled=extrusionBusy||$('operation').value==='newHoles';
  $(prefix+'cut-options').hidden=false;
  $(prefix+'through-all').closest('label').hidden=!cut;
  $(prefix+'cut-all-bodies').closest('label').hidden=!cut;
  $(prefix+'through-all').checked=$('through-all').checked;
  $(prefix+'cut-all-bodies').checked=$('cut-all-bodies').checked;$(prefix+'cut-all-bodies').disabled=$('until-solid').checked;
  $(prefix+'grid-extent').checked=$('grid-extent').checked;$(prefix+'until-solid').checked=$('until-solid').checked;
  $(prefix+'contact-reset').hidden=stage!=='extrusion'||!$('until-solid').checked;
  $(prefix+'contact-only').checked=$('contact-only').checked;$(prefix+'contact-only').closest('label').hidden=!$('until-solid').checked;
  $(prefix+'grid-extent-plane').textContent=$('grid-extent').checked?extrusionGridPlane:gridPlane;
  const partition=regionPayload?.overlapSource;
  $(prefix+'unextruded-only').checked=partition?canUnextruded&&regionPayload.partitionSide==='outside':$('unextruded-only').checked;
  $(prefix+'unextruded-only').disabled=extrusionBusy||!!partition||!canUnextruded;
  $(prefix+'overlap-only').checked=partition?mode==='solid':$('overlap-only').checked;$(prefix+'overlap-only').disabled=!!partition||mode!=='solid'||$('operation').value==='newHoles'||$('unextruded-only').checked||!availableTargets().length;
  const overlapLabel=$(prefix+'overlap-only').closest('label');overlapLabel.lastChild.textContent=partition?' '+partitionLabel(regionPayload)+'だけ':' ソリッドと重なる部分だけ';overlapLabel.title=partition?'選択した区切りを使います。Alt＋クリックで元の領域全体を選択できます':'スケッチ平面上で対象ソリッドと重なる範囲だけを押し出します';
  $(prefix+'cap-holes').checked=$('cap-holes').checked;
  $(prefix+'cap-holes').disabled=mode!=='solid'||$('profile').value!=='region'||$('operation').value==='newHoles';
  $(prefix+'skip-hole-walls').checked=$('skip-hole-walls').checked;
  $(prefix+'skip-hole-walls').closest('label').hidden=!showSkipHoleWalls;
  $(prefix+'through-direction-label').hidden=symmetric||!cut||!$('through-all').checked;
  $(prefix+'through-direction').value=depthValue()<0?'-1':'1';
 }
 $('viewport-extrusion-direction').value=$('extrusion-direction').value;
 for(const prefix of ['', 'viewport-']){for(const field of ['grid-extent','until-solid'])$(prefix+field).disabled=symmetric;const span=$(prefix+'symmetric-span');span.hidden=!symmetric;span.textContent=cut&&$('through-all').checked?'スケッチ面の両方向に貫通します。':'＋'+fmt(Math.abs(depthValue()))+' mm ／ −'+fmt(Math.abs(depthValue()))+' mm（全体 '+fmt(Math.abs(depthValue())*2)+' mm）';}
 $('extrude-distance').querySelector('label[for=viewport-depth]').textContent=symmetric?'片側の距離':'距離';$('depth').closest('label').firstChild.data=symmetric?'片側の距離 ':'距離 ';$('depth').closest('label').querySelector('span').textContent=symmetric?'±両方向に同じ距離':'負の値で反対方向';
}
for(const prefix of ['', 'viewport-']){
 $(prefix+'barrier').addEventListener('change',()=>{
  $('barrier').checked=$(prefix+'barrier').checked;extrusionManualOperation=true;contactAutoDepth=false;contactDistanceLimit=null;
  if($('barrier').checked){
   $('until-solid').checked=false;$('contact-only').checked=false;
   if($('operation').value==='cut')$('operation').value=['new','join'].includes(extrusionDefaultOperation)?extrusionDefaultOperation:'new';
  }
  ++autoCutRevision;syncFields();
 });
 $(prefix+'barrier-gap').addEventListener('input',()=>{
  if($('barrier-gap').value!==$(prefix+'barrier-gap').value)$('barrier-gap').value=$(prefix+'barrier-gap').value;syncFields();
 });
}
for(const prefix of ['', 'viewport-'])$(prefix+'contact-reset').addEventListener('click',()=>{
 if(stage!=='extrusion'||!$('until-solid').checked)return;
 try{
  if(contactDistanceLimit&&Math.sign(depthValue())===Math.sign(contactDistanceLimit))displayDepth(contactDistanceLimit);
  else suggestContactLimit();
  contactAutoDepth=true;syncFields();
 }catch(error){$('error').textContent=appErrorMessage(error);$('viewport-depth-error').textContent=appErrorMessage(error);}
});
for(const prefix of ['', 'viewport-'])$(prefix+'extrusion-direction').addEventListener('change',()=>{
 extrusionEndPlane=null;
 $('extrusion-direction').value=$(prefix+'extrusion-direction').value;if(!profileOffsetActive)extrusionManualOperation=true;
 if($('extrusion-direction').value==='symmetric'){displayDepth(Math.abs(depthValue()));$('grid-extent').checked=false;$('until-solid').checked=false;$('contact-only').checked=false;contactAutoDepth=false;contactDistanceLimit=null;}
 if(profileOffsetActive)scheduleAutoCut();syncFields();
});
for(const prefix of ['', 'viewport-'])for(const field of ['through-all','cut-all-bodies','cap-holes','skip-hole-walls','through-direction','grid-extent','until-solid','contact-only','overlap-only','unextruded-only'])$(prefix+field).addEventListener('change',()=>{
 if(field==='unextruded-only'||field==='overlap-only'){
  $(field).checked=$(prefix+field).checked;
  if($(field).checked)$(field==='unextruded-only'?'overlap-only':'unextruded-only').checked=false;
  extrusionManualOperation=true;
 }
 if(['through-all','through-direction','grid-extent','until-solid'].includes(field))extrusionEndPlane=null;
 if(field==='through-direction')displayDepth(Number($(prefix+field).value)*Math.max(.1,Math.abs(depthValue())));
 else if(field==='grid-extent'){
  const checked=$(prefix+field).checked;
  if(checked){
   extrusionGridPlane=gridPlane;
   try{displayDepth(depthToGridPlane(current(),extrusionGridPlane));$('through-all').checked=false;$('until-solid').checked=false;$('error').textContent='';}
   catch(error){$(prefix+field).checked=false;$('grid-extent').checked=false;$('error').textContent=appErrorMessage(error);notify(appErrorMessage(error));}
  }
  $('grid-extent').checked=$(prefix+field).checked;
  if($('grid-extent').checked)scheduleAutoCut();
 }
 else if(field==='until-solid'){
  $('until-solid').checked=$(prefix+field).checked;contactDistanceLimit=null;contactAutoDepth=false;
  if($('until-solid').checked)$('barrier').checked=false;
  if($('until-solid').checked){$('grid-extent').checked=false;$('through-all').checked=false;$('cut-all-bodies').checked=false;if(!extrusionManualOperation&&pendingOperation!=='cut'){$('operation').value=extrusionDefaultOperation;const source=regionPayload?.cadFace?.bodyId||regionPayload?.bodyId;if(source&&extrusionDefaultOperation==='join')updateTargets();}
   try{suggestContactLimit();contactAutoDepth=true;$('error').textContent='';}catch(error){$('error').textContent=appErrorMessage(error);notify(appErrorMessage(error));}
  }
 }
 else{if(field==='cut-all-bodies'){extrusionManualOperation=true;$('target').value=$(prefix+field).checked?ALL_BODIES_TARGET:availableTargets()[0]?.id||ALL_BODIES_TARGET;}$(field).checked=$(prefix+field).checked;if(field==='through-all'&&$('through-all').checked){$('grid-extent').checked=false;$('until-solid').checked=false;if(depthValue()===0)displayDepth(.1);}if(field==='cut-all-bodies'&&$('cut-all-bodies').checked)$('until-solid').checked=false;}
 syncFields();if(field==='until-solid'&&!$('until-solid').checked||field==='cap-holes'&&profileOffsetActive)scheduleAutoCut();
});
async function openSectionSplitEdit(id){
 const index=features.findIndex(f=>f.id===id&&isSectionSplit(f));if(index<0)return;
 try{cancelAllTools();const prefix=features.slice(0,index),bodies=await rebuildForUI(prefix);editingSectionSplitId=id;sectionEditOriginal=features;
  renderBodies(bodies,{colorFeatures:prefix});const f=features[index],target=meshes.get(f.spec.target);if(!target)throw Error('分離前の対象ボディがありません。');target.visible=true;sectionControl.edit(f.spec);renderTree();notify('断面で分離の再編集を開始しました。');
 }catch(error){if(error.code==='cancelled')return;sectionControl.cancel();editingSectionSplitId=null;sectionEditOriginal=null;renderBodies(rebuild(features));renderTree();notify(appErrorMessage(error));}
}
printQuality=createPrintQualityView({scene,host,meshes,canOpen:()=>stage==='model'&&!pendingExtrude&&!extrusionBusy&&!document.querySelector('dialog[open]')&&!moveTool?.active&&$('section-panel')?.hidden!==false,notify,getBodyName:bodyDisplayName});
printDimensionsView=createPrintDimensionsView({scene,camera,host,meshes,kernel:kernelClient,getFeatures:()=>features,getSelection:selectionBodyIds,getBodyName:bodyDisplayName,canOpen:()=>stage==='model'&&!pendingExtrude&&!extrusionBusy&&!document.querySelector('dialog[open]')&&!moveTool?.active&&$('section-panel')?.hidden!==false,getExploded:()=>bodyDisplay?.exploded||false,onOpen:()=>{bodyDisplay?.stopExploded();printQuality?.close();},notify});
bodyDisplay=createBodyDisplay({meshes,scene,host,hiddenBodies,onFourColors:()=>openOutput('fourColors'),onAutoColor:autoColorModel,onSelectionColor:()=>openBodyColors(selectionBodyIds()),getFeatures:()=>features,getSelected:()=>selectedBodies.size?[...selectedBodies]:selectedFaces.length?[...new Set(selectedFaces.map(f=>f.bodyId))]:[selectedBody||selectedSurface?.bodyId||selectedEdge?.bodyId].filter(Boolean),canChange:()=>stage==='model'&&!pendingExtrude&&!extrusionBusy&&!editingSectionSplitId&&!moveTool?.active&&$('section-panel')?.hidden!==false&&!document.querySelector('dialog[open]'),onChange:()=>{sectionControl?.refresh();renderTree(true);}});
for(const type of ['pointerdown','wheel','keydown'])host.parentElement.addEventListener(type,cancelSketchEditView,{capture:true});
sketchSectionSwitch=createSketchSectionSwitch({anchor:$('editor-title'),onChange:enabled=>setSketchSectionPreference(enabled)});
sketchSectionSwitch.sync({visible:stage==='sketch',enabled:sketchSectionSetting===true});
const dualButton=document.createElement('button');
dualButton.type='button';dualButton.id='dual-section-toggle';dualButton.textContent='◫ 2画面';
dualButton.title='断面を見ながら編集';dualButton.setAttribute('aria-pressed','false');
async function openDual(){
 if(dualView||dualButton.disabled)return;
 dualButton.disabled=true;
 try{
  const {showDual}=await import('./dual-section.js');
  dualView=showDual({host,toggle:dualButton,requestRender:requestViewportRender,onClose:()=>{dualView=null;requestViewportRender();}});
  requestViewportRender();
 }catch(e){notify('2画面表示を開けませんでした。'+e.message);}
 finally{dualButton.disabled=false;}
}
dualButton.onclick=()=>dualView?dualView.close():openDual();
document.querySelector('.navigation').append(dualButton);
sectionControl=sectionView({renderer,scene,meshes,raycaster,host,camera,getControls:()=>controls,getOverlays:()=>[...(!sectionControl?.sketching?[sketchGrid,regionGroup,sketchSnapFeedback.group]:[]),bodySelectionHighlight,extrusionBoundaryFeedback.group],getSelectionOverlays:()=>[...(!sectionControl?.sketching?[regionGroup]:[]),bodySelectionHighlight],getSelectedBody:()=>selectedBody||selectedFace?.bodyId||selectedEdge?.bodyId,getSketchPlane:activeSketchSectionPlane,getSelectedFace:()=>selectedFaces.length?selectionFacePlane(selectedFaces.at(-1)):selectedFace?.bodyId?selectedFace:null,getBodyName:bodyDisplayName,canSplit:()=>stage==='model'&&!pendingExtrude&&!extrusionBusy&&!$('tools-dialog').open&&!moveTool?.active&&(!editingSectionSplitId||features===sectionEditOriginal),canSketch:()=>stage==='model'&&!pendingExtrude&&!extrusionBusy&&!sketch&&!holeActive&&!editingSectionSplitId&&!document.querySelector('dialog[open]')&&!moveTool?.active,onSketch:face=>{
 selectionPicker?.close();pointDistance.reset();patternCenter=null;clearBodySelection();clearFaceSelection();selectedSurface=null;chooseConstructionPlane({...face,id:crypto.randomUUID()});startFeature('line','thin');$('draw').click();if(!sketch)return false;
 $('status').textContent='断面の位置・向きを基準に作図中です。';notify('断面の位置・向きを引き継いでスケッチを開始しました');return true;
},onFaceView:view=>{
 camera.up.copy(view.up);camera.position.copy(view.position);camera.lookAt(view.target);resetViewControls(view.target,controls.enabled);camera.updateMatrixWorld(true);$('view-label').textContent='選択面からの断面';
},onClose:({applied})=>{
 if(!editingSectionSplitId)return;editingSectionSplitId=null;sectionEditOriginal=null;
 if(!applied){selected=null;selectedFace=null;selectedSurface=null;chosenRegion=null;stage='model';renderBodies(rebuild(features));syncFields();}renderTree();
},onSplit:async input=>{
 const original=features,revision=toolCancelRevision,index=editingSectionSplitId?features.findIndex(f=>f.id===editingSectionSplitId):-1;
 if(editingSectionSplitId&&(index<0||original!==sectionEditOriginal))throw Error('モデルが変更されたため、履歴から編集を開き直してください。');
 const spec={...input,...(index>=0&&features[index].spec.colorize===false?{colorize:false}:{}),id:index>=0?(features[index].spec.id||features[index].id):crypto.randomUUID()},next=copyHistoryForEdit(original);
 let result;if(index>=0){next[index]={...next[index],spec};result=await kernelClient.run(next,{type:'replay',before:original,start:index});}
 else{result=await kernelClient.run(original,spec);if(result.outputs.length!==(spec.keep==='both'?2:1))throw Error('この断面位置ではボディを分離できません。');next.push({kind:'cadop',id:spec.id,name:'断面で分離',spec,...result});}
 if(features!==original||revision!==toolCancelRevision||stage!=='model'||pendingExtrude||extrusionBusy||$('tools-dialog').open||moveTool?.active)throw Error('別の編集や操作が開始されたため分離を中止しました。');
 setProject(index>=0?result.features:next);selected=null;stage='model';dropPreview();syncFields();renderTree();
 notify(spec.plane+'断面 '+fmt(spec.offset)+' mmで'+(index>=0?'分離を更新しました。':'ボディを分離しました。'));
}});
$('section-toggle').addEventListener('click',()=>bodyDisplay?.stopExploded(),{capture:true});
$('move-tool').addEventListener('click',()=>{bodyDisplay?.stopExploded();if(editingSectionSplitId)sectionControl.cancel();},{capture:true});

// Cancel transient tools in one place so capture listeners cannot leave another selection active.
function cancelAllTools(){cancelEditorOpen();publicSculpt?.cancelOpen?.();supportTool.cancel();selectionAssist?.reset();sketchProjection.close();ribRemovalController?.close();layoutHistoryRepair?.close();reinforcementRibController?.close();tSlotFrameController?.close();offsetExtrusionDialog?.close();formTool?.close();perpendicularSketchTool?.close(false);solidBoundaryFill?.close();sketchConnectionsView?.closeRepair();partWorkshop?.close();honeycombController?.close();dimensionMeasure?.close();outputDialog?.current?.cancel();printSupportController?.close();assemblyController?.close();stlInspection?.close();stlImport?.close();selectionLibrary?.cancel();textSketchController?.close();sketchMoveTool?.cancel();cancelExtrusionJoinConfirmation();faceExtrudeShortcut?.cancel();historyOrganizer?.close();workspaceImprovements?.beforeModelChange();qrCodeController?.close();simpleBossController?.close();printDimensionsView?.close();selectionPicker?.close();pointDistance.reset();bodyDisplay?.reset();
 ++toolCancelRevision;middleConfirm.cancel();projectLoadPreview.cancel();projectLibrary.cancel();kernelClient.reset();cancelDisplayVerification(projectDisplayVerifier);
 boxSelection?.cancel();cancelPanelDrags();cancelDialogDrags();moveTool?.cancel(true);imageReferences?.cancel();sectionControl?.cancel();drawingController?.cancel();
 if(extrusionDrag)endExtrusionDrag({pointerId:extrusionDrag.id});if(taperDrag)endTaperDrag({pointerId:taperDrag.id});
 if(shiftOrbit){const id=shiftOrbit.id;shiftOrbit=null;if(renderer.domElement.hasPointerCapture(id))renderer.domElement.releasePointerCapture(id);}
 if(sketchPan){const id=sketchPan.id;sketchPan=null;if(renderer.domElement.hasPointerCapture(id))renderer.domElement.releasePointerCapture(id);}
 down=null;sketchRightDown=null;finishSketch(false);cancelHole();stopHingeSketchAlignment();
 for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
 offsetPlanePreview?.clear();cancelMachiningPreview(true);clearSplitPreview();++revolveRevision;clearTimeout(revolveTimer);clearRevolvePreview();clearRevolveEdit();clearLoftHighlights();clearTrimArrow();
 loftSections=[];revolveRegion=null;revolveEdge=null;revolvePoint=null;revolvePicking='profile';trimWall=null;enclosureFaces=[];enclosurePicking=false;enclosureHint.hidden=true;host.dataset.enclosurePicking='false';joinAll=false;
 activeSketchGroup=null;editingSketchGroup=null;enteredSketchNumber=null;pendingDrawingView=null;splinePoints=[];activeFrame=null;patternCenter=null;referencePointer=null;centerRevision=null;
 selectingFaces=false;deletingSketch=false;edgeSelectionMode=false;stage='model';selected=null;pendingExtrude=false;draftTouched=false;regionPayload=null;selectedRegions=[];contactAutoDepth=false;contactDistanceLimit=null;
 rectDimensionLocks=[false,false];circleDiameterLocked=false;clearEdgeSelection();selectedFace=null;selectedSurface=null;selectedBody=null;chosenRegion=null;fragmentSelection=null;hoverEdge=null;
 selectionMode='auto';$('selection-mode').value='auto';host.dataset.selectionMode='auto';host.dataset.hoverEdge='false';
 $('delete-line-tool').setAttribute('aria-pressed','false');document.getElementById('sketch-group-menu')?.remove();
 dropPreview();controls.enabled=true;host.style.cursor='';syncFields();renderTree();renderRegions();updateSelectionUI();
 for(const id of ['extrude-distance','extrude-guide','extrude-handle','extrude-operation-wheel','extrude-tip-operation-wheel','taper-control','measurement','center-pattern','snap-icon','snap-readout','edge-overlay','body-names','center-markers'])if($(id))$(id).hidden=true;
 $('status').textContent='ツールと選択を解除しました';
}

function finishExtrusionCommand(f){
 finishSketch(false);stage='model';selected=null;selectedFace=null;selectedSurface=null;selectedBody=null;chosenRegion=null;regionPayload=null;selectedRegions=[];pendingExtrude=false;draftTouched=false;fragmentSelection=null;clearEdgeSelection();dropPreview();syncFields();renderTree();renderRegions();for(const id of ['extrude-distance','extrude-guide','extrude-handle','extrude-operation-wheel','extrude-tip-operation-wheel','taper-control','measurement'])$(id).hidden=true;
 if(f.profileOffset!==undefined){const dialog=offsetExtrusionDialog?.current;if(dialog)dialog.remember(f.profileOffset);else saveOffsetExtrusionDistance(f.profileOffset);}
 rememberUnextrudedSettings(f);
 clearTimeout(toastTimer);$('toast').style.display='none';
 clearTimeout(sketchNoticeTimer);sketchNotice.hidden=true;
}

function stopHingeSketchAlignment(){
 aligningSketchId=null;aligningSketchVersion=null;hingeAlignButtons=[];hingeAlignCamera='';
 $('hinge-align-markers').replaceChildren();$('hinge-align-markers').hidden=true;
 const f=features.find(item=>item.id===selected);
 $('align-hinge-sketch').textContent=f?.profile==='circle'?'ヒンジ端面の円周に合わせる':'ヒンジ端面の中心に合わせる';$('align-hinge-sketch').setAttribute('aria-pressed','false');
}
function updateHingeAlignMarkers(){
 const selectedSketch=features.find(f=>f.id===selected&&f.kind==='sketch'&&['circle','point'].includes(f.profile));
 const available=!!selectedSketch&&features.some(f=>f.kind==='cadop'&&f.spec?.type==='enclose'&&f.spec.hinge&&[f.spec.id,f.spec.id+'-part2'].some(id=>meshes.get(id)?.visible));
 $('align-hinge-sketch').hidden=!available;
 if(!aligningSketchId){$('align-hinge-sketch').textContent=selectedSketch?.profile==='circle'?'ヒンジ端面の円周に合わせる':'ヒンジ端面の中心に合わせる';return;}
 if(!available||selectedSketch.id!==aligningSketchId||features!==aligningSketchVersion){stopHingeSketchAlignment();return;}
 const visible=[...meshes.values()].filter(mesh=>mesh.visible),cameraState=host.dataset.cameraState+':'+visible.map(mesh=>mesh.userData.bodyId).join(',');
 if(cameraState===hingeAlignCamera)return;hingeAlignCamera=cameraState;
 for(const {button,point,bodyId} of hingeAlignButtons){
  const world=new THREE.Vector3(...point),screen=screenPoint(world),mesh=meshes.get(bodyId);
  let hidden=!mesh?.visible||screen.z<-1||screen.z>1||screen.x<0||screen.x>host.clientWidth||screen.y<0||screen.y>host.clientHeight;
  if(!hidden){const ray=visibilityRay(world);ray.far=ray.ray.origin.distanceTo(world)-.02;hidden=ray.far>0&&pickBodies(ray,visible).length>0;}
  button.hidden=hidden;button.style.left=screen.x+'px';button.style.top=screen.y+'px';
 }
}
$('align-hinge-sketch').onclick=()=>{
 if(aligningSketchId){stopHingeSketchAlignment();return;}
 const f=features.find(x=>x.id===selected&&x.kind==='sketch'&&['circle','point'].includes(x.profile));
 if(!f)return;finishSketch(false);
 const refs=hingeReferences(),rims=refs.flatMap(ref=>ref.rimPoints.filter(rim=>meshes.get(rim.bodyId)?.visible).map(rim=>({...rim,outerDiameter:ref.outerDiameter,plane:['YZ','XZ','XY'][ref.axisIndex]})));
 if(!rims.length){notify('表示中のヒンジ端面がありません');return;}
 aligningSketchId=f.id;aligningSketchVersion=features;hingeAlignCamera='';
 const layer=$('hinge-align-markers');layer.replaceChildren();layer.hidden=false;hingeAlignButtons=[];
 for(const rim of rims){
  if(hingeAlignButtons.some(item=>new THREE.Vector3(...item.point).distanceTo(new THREE.Vector3(...rim.point))<1e-5))continue;
  const button=document.createElement('button');button.type='button';button.className='hinge-align-point';button.textContent='⊙';button.title=f.profile==='circle'?'このヒンジ端面の外周に円を合わせる':'このヒンジ端面の中心に合わせる';button.setAttribute('aria-label',button.title);button.dataset.point=JSON.stringify(rim.point);
  button.onclick=async()=>{
   if(selected!==aligningSketchId)return;stopHingeSketchAlignment();
   for(const [i,key] of ['x','y','z'].entries())$(key).value=precise(rim.point[i]);
   if(f.profile==='circle'){
    $('diameter').value=precise(rim.outerDiameter);
    $('plane').value=rim.plane;activeFrame=null;$('plane').dispatchEvent(new Event('change',{bubbles:true}));
   }
   draftTouched=true;syncFields();
   try{await applyHistoryEdit();notify(f.profile==='circle'?'スケッチ円の中心と円周をヒンジ端面の外周に合わせました':'スケッチ点をヒンジ端面の中心に合わせました');}
   catch(error){$('error').textContent=appErrorMessage(error);notify(appErrorMessage(error));}
  };
  layer.append(button);hingeAlignButtons.push({button,point:rim.point,bodyId:rim.bodyId});
 }
 $('align-hinge-sketch').textContent='選択を中止';$('align-hinge-sketch').setAttribute('aria-pressed','true');
 notify(f.profile==='circle'?'表示された⊙をクリックして、円の中心と円周を端面の外周に合わせます':'表示された⊙をクリックして、点を端面の中心に合わせます');updateHingeAlignMarkers();
};
imageReferences=referenceImages({onSvg:()=>{stage='model';selected=null;syncFields();fit();},scene,camera,canvas:renderer.domElement,host,getFeatures:()=>features,setFeatures:next=>{setProject(next);updateTargets();},getBodyVisible:id=>meshes.get(id)?.visible===true,getBodyMesh:id=>meshes.get(id),applyPhotoFit:(original,spec,result,photo)=>{if(features!==original)throw Error('モデルが変更されました。写真へのサイズ合わせをやり直してください');const info=result.analysis.resize.photoFit;setProject([...features.map(f=>f.id===photo.id?fittedPhotoSurface(f,info):f),{kind:'cadop',id:spec.id,name:'写真サイズに合わせる',spec,...result}]);stage='model';selected=null;syncFields();},getPlane:()=>{if(selectedFace?.bodyId&&selectedFace.outer)return faceReferencePlane(selectedFace);const f=selectedFace||{plane:$('plane').value,frame:activeFrame,offset:planeCoordinates(current()).offset},b=basisFor(f);return {plane:f.plane,frame:{u:b.u.toArray(),v:b.v.toArray(),n:b.n.toArray()},offset:f.offset||0};},prepare:()=>{moveTool?.cancel();finishSketch(false);stage='model';dropPreview();syncFields();},viewPlane:f=>{const b=basisFor(f),origin=b.u.clone().multiplyScalar(f.center[0]).addScaledVector(b.v,f.center[1]).addScaledVector(b.n,f.offset);camera.up.copy(b.v);camera.position.copy(origin).addScaledVector(b.n,180);resetViewControls(origin,!sketch);camera.zoom=200/(Math.max(f.width/(host.clientWidth/host.clientHeight),f.height)*1.3);camera.lookAt(origin);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);},startSketch:f=>{chooseConstructionPlane({...f,kind:'plane',...(f.surface?{bodyId:f.surface.bodyId,outer:clone(f.surface.outer),holes:clone(f.surface.holes)}:{})});$('new-line').click();},notify});imageReferences.refresh();

let measurementFaceBodyId,measurementFaceBodyFeatures;
function updateMeasurementFaceBody(){
 const id=selectedFace?.bodyId;
 const visible=!measurementPanel.hidden&&stage==='model'&&!sketch&&!pendingExtrude&&
  selectedFaces.length<=1&&!selectedBodies.size&&!selectedEdges.length&&
  !!selectedFace?.outer&&meshes.get(id)?.visible===true;
 if(measurementFaceBody.hidden===visible)measurementFaceBody.hidden=!visible;
 if(!visible)return;
 if(id===measurementFaceBodyId&&features===measurementFaceBodyFeatures)return;
 measurementFaceBodyId=id;
 measurementFaceBodyFeatures=features;
 measurementFaceBody.textContent='所属ボディ　'+bodyDisplayName(id);
}
function updateSelectionUI(){window.dispatchEvent(new Event('forma-context-change'));syncCadWorkflows();updateOpeningHighlight();updateMeasurementFaceBody();
 // The grid redraw runs later in the frame. A body → face switch must
 // expose the sketch action before the menu reads the available buttons.
 if(selectedFace?.outer&&selectedFace.bodyId&&stage==='model'&&!sketch&&!holeActive&&sketchOnFaceGrid.hidden)
  sketchOnFaceGrid.hidden=false;
 selectionCommands?.update();const radiusShortcut=$('selected-edge-radius-search');if(radiusShortcut)radiusShortcut.hidden=selectedEdges.length<2||stage!=='model'||sketch||!!document.querySelector('dialog[open]');perpendicularSketchTool?.update();solidBoundaryFill?.update();interiorEdgeTool?.update(selectionBodyIds(),stage==='model'&&!sketch&&!pendingExtrude&&!extrusionBusy&&!moveTool?.active&&!document.querySelector('dialog[open]'));sketchMoveButton.hidden=!activeSketchMoveReference();updateFaceContact();const mirrorSketchSource=activeSketchMirrorEdge();sketchMirrorButton.hidden=!mirrorSketchSource;if(!mirrorSketchSource||sketchMirrorChoices.dataset.reference!==JSON.stringify(sketchMirrorEdge))closeSketchMirrorChoices();if(mirrorSketchSource)sketchMirrorButton.title=mirrorSketchSource.name+' のクリックした辺'+(sketchMirrorEdge.index+1)+'を基準に、端点がつながる線・曲線をまとめてミラーします';const selectedBodyIds=selectionBodyIds(),bodyActionsAvailable=stage==='model'&&!sketch&&!pendingExtrude&&!extrusionBusy&&!moveTool?.active&&!document.querySelector('dialog[open]');bodySelectionActions?.update(bodyActionsAvailable&&selectedBodies.size>0,{selectedCount:selectedBodyIds.length,mirrorVisible:bodyActionsAvailable&&(selectedBodies.size>0||selectedBodyIds.length>1)});threadActions?.update();$('wrap-selected-cylinder').hidden=!(selectedSurface&&!selectedFace&&selectedSurface.internal!==true&&stage==='model'&&!document.querySelector('dialog[open]'));$('pattern-selected-cylinder').hidden=$('wrap-selected-cylinder').hidden;if($('image-relief-selected-cylinder'))$('image-relief-selected-cylinder').hidden=$('wrap-selected-cylinder').hidden;bodyDisplay?.update();$('fit-selection').disabled=!hasFitSelection();
 const wholeBodyIds=selectionBodyIds();wholeBodyButton.hidden=!!selectedBodies.size||!wholeBodyIds.length||stage!=='model'||sketch||pendingExtrude||extrusionBusy||!!moveTool?.active||!!document.querySelector('dialog[open]');wholeBodyButton.textContent=wholeBodyIds.length>1?'選択元のソリッド全体を選択':'このソリッド全体を選択';
 edgeReverseTurnButton.hidden=edgeTurnButton.hidden=!edgeTurnBusy&&!(selectedEdges.length===1&&selectedEdge&&!selectedEdge.circle&&!selectedEdge.arc&&!selectedEdge.curve&&meshes.has(selectedEdge.bodyId)&&stage==='model'&&!sketch&&!pendingExtrude&&!moveTool?.active&&!document.querySelector('dialog[open]'));edgeReverseTurnButton.disabled=edgeTurnButton.disabled=edgeTurnBusy||extrusionBusy;edgeTurnActions.hidden=edgeTurnButton.hidden;edgeBodyRevolveButton.hidden=edgeTurnButton.hidden||edgeTurnBusy;edgeBodyRevolveButton.disabled=edgeTurnBusy||extrusionBusy||machiningBusy||!!pendingKernelCancel;
 faceMirrorButton.hidden=!faceMirrorBusy&&!(selectedFace?.bodyId&&meshes.has(selectedFace.bodyId)&&selectedFaces.length<=1&&stage==='model'&&!sketch&&!pendingExtrude&&!extrusionBusy&&!moveTool?.active&&!document.querySelector('dialog[open]'));facePhotoButton.hidden=faceMirrorButton.hidden;facePhotoActions.update();faceColorButton.hidden=!(bodyActionsAvailable&&selectedFaces.length);faceMirrorButton.disabled=faceMirrorBusy;faceMirrorJoinButton.hidden=faceMirrorButton.hidden;faceMirrorJoinButton.disabled=faceMirrorBusy;if(faceMirrorPreviewFace&&(faceMirrorPreviewFace!==selectedFace||!faceMirrorEditing&&faceMirrorButton.hidden))clearFaceMirrorPreview();
 oppositePlaneButton.hidden=!oppositePlaneBusy&&!(selectedFace?.bodyId&&meshes.has(selectedFace.bodyId)&&selectedFaces.length<=1&&!sketch&&!pendingExtrude&&!moveTool?.active&&!document.querySelector('dialog[open]'));
 const parts=[],moving=moveTool?.active?moveTool.selectedBodyIds:[];if(moving.length)parts.push('ボディ '+moving.length+' 個（移動中）');else if(selectedBodies.size)parts.push('ボディ '+selectedBodies.size+' 個');if(selectedFaces.length)parts.push('面 '+selectedFaces.length+' 枚');if(selectedEdges.length)parts.push('辺 '+selectedEdges.length+' 本');
 let lines=0,points=0;for(const [id,indices] of selectedSketchSegments){const f=features.find(f=>f.id===id);if(!f)continue;if(f.profile==='point')points++;else lines+=['circle','ellipse','spline'].includes(f.profile)||f.arc?Number(indices.size>0):indices.size;}
 if(lines)parts.push('スケッチ線 '+lines+' 本');if(points)parts.push('スケッチ点 '+points+' 個');if(selectedRegions.length)parts.push('領域 '+selectedRegions.length+' 個');else if(chosenRegion)parts.push('領域 1 個');
 const text=parts.join(' / ')||'選択なし',label=$('selection-summary');if(label.textContent!==text)label.textContent=text;
 const active=sketch?(channelMode?'new-channel':polygonMode?'new-polygon':({'point':'new-point','rect':centerRectangle?'new-center-rect':'new-rect','circle':'new-circle','line':'new-line','spline':'new-spline'}[$('profile').value])):!deletingSketch&&stage==='sketch'?'select-sketch-edge':null;
 for(const id of ['new-point','new-rect','new-center-rect','new-circle','new-line','new-spline','new-polygon','new-channel','select-sketch-edge']){const b=$(id),pressed=String(id===active);if(b.getAttribute('aria-pressed')!==pressed){b.setAttribute('aria-pressed',pressed);b.classList.toggle('active',id===active);}}
 solidWorkflow.update();solidContinuation.update();solidActions.update();
}
renderer.domElement.addEventListener('dblclick',e=>{
 if(solidWorkflow.active||e.button!==0||e.shiftKey||e.ctrlKey||e.metaKey||sketch||deletingSketch||holeActive||moveTool?.active||pendingExtrude||stage==='extrusion'||document.querySelector('dialog[open]'))return;
 const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);raycaster.setFromCamera(pointer,camera);const hit=pickBodies(raycaster,meshes)[0];if(!hit)return;e.preventDefault();chooseBody(hit.object.userData.bodyId,false,false);
});
renderer.domElement.addEventListener('dblclick',e=>{
 if(e.button!==0||e.shiftKey||e.ctrlKey||e.metaKey||sketch||deletingSketch||holeActive||moveTool?.active||extrusionBusy||document.querySelector('dialog[open]'))return;
 const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);raycaster.setFromCamera(pointer,camera);const hit=pickBodies(raycaster,meshes)[0],group=textGroupAtRay(features,raycaster.ray,hit);if(!group)return;e.preventDefault();e.stopImmediatePropagation();backgroundUI(()=>openTextEdit(group.id));
},true);

// Keep the editor out of the initial DOM. A project containing drawing
// state needs the same editor as an explicit open, even before the first save.
function loadDrawingState(value){
 // readDrawingState already validated this record on file load. Keep it
 // even if the user re-saves the project without visiting the drawing editor.
 cancelEditorOpen();drawingTool.cancel();
 if(drawingTool.current)drawingTool.current.loadState(value);
 else unopenedDrawing=value==null?null:structuredClone(value);
}
$('drawing-tool').onclick=()=>getDrawing().openForPDF();
function getDrawing(){return drawingController;}
function initDrawing(installDrawing){
 return installDrawing({getProjectName:projectExportStem,getMesh:id=>meshes.get(id),getBodyName:id=>codedName(id,bodyDisplayName(id)),onChange:()=>{modified=true;renderTree();},getFeatures:()=>features,getVisible:()=>bodyDisplay.visibleIds(),getSelected:()=>[...new Set([...selectedBodies,...selectedFaces.map(f=>f.bodyId),...selectedEdges.map(e=>e.bodyId)])],getFrontFace:()=>stage==='model'&&selectedFaces.length<=1&&selectedFace?.frame?.n&&meshes.get(selectedFace.bodyId)?.visible?selectedFace:null,download,
 async changeModel({original,next,index,isCurrent,progress,verify}){
  const valid=()=>isCurrent()&&original===features;
  const check=()=>{if(!valid())throw Error('設計が変わりました。三面図を開き直してください。');};
  check();
  const result=await kernelClient.run(next,{type:'replay',before:original,start:index},{onProgress:p=>{if(p.stage)progress(p.stage);}});
  check();await verify(result.features);check();
  await checkDesignChange(result.features,namedDimensions,valid);check();
  setProject(result.features);selected=null;stage='model';dropPreview();syncFields();updateTargets();
 },
 exportPrintSet:openDrawingPrintSet,canExportPrintSet:()=>savedSupportExportIds(features,meshes.keys()).length>0,
 exportPDF:entry=>outputDialog.open({initial:'pdf',choices:[{id:'pdf',label:'PDF（図面）',entries:[entry]}]})});
}

// OS screen capture can interrupt pointer-up events without ending a CAD command.
function cancelCaptureInteraction(){
 sketchConstraintsController?.cancelDrag();sketchMoveTool?.cancel();middleConfirm.cancel();boxSelection?.cancel();cancelPanelDrags();cancelDialogDrags();
 const cancelEvent=id=>({pointerId:id,type:'pointercancel',preventDefault(){},stopImmediatePropagation(){}});
 if(shiftOrbit)endShiftOrbit(cancelEvent(shiftOrbit.id));
 if(sketchPan)endSketchPan(cancelEvent(sketchPan.id));
 if(extrusionDrag)endExtrusionDrag(cancelEvent(extrusionDrag.id));
 if(taperDrag)endTaperDrag(cancelEvent(taperDrag.id));
 if(splitDrag)endSplitDrag(cancelEvent(splitDrag.id));
 endCoilSplitDrag(null,false);endCoilStopFaceDrag(null,false);endCoilFilletDrag();
 if(arcDrag)clearArcDrag();
 down=null;sketchRightDown=null;escapePressed=false;hoverEdge=null;referencePointer=null;
 resetViewControls(controls.target.clone(),controls.enabled);host.style.cursor=sketch?'crosshair':'';
}
const redrawButton=document.createElement('button');redrawButton.id='redraw-view';redrawButton.type='button';redrawButton.textContent='↻ 再描画';redrawButton.title='画面の表示が崩れたときに再描画します';$('edges-toggle').after(redrawButton);
installRenderRecovery({renderer,scene,host,button:redrawButton,cancelInput:cancelCaptureInteraction,refreshGrids:()=>{modelGridKey='';sketchGridKey='';updateSketchGrid();}});

formTool=appEditor('フォーム',()=>import('./form-tool.js'),({createFormTool})=>createFormTool({
 host,scene,camera,meshes,screenPoint,kernel:kernelClient,wallKernel:new KernelClient(),clearanceKernel:new KernelClient(),getFeatures:()=>features,getRegions:()=>regionList,notify,
 setView,setReference:id=>imageReferences.setViewReference(id),bodyName:bodyDisplayName,
 fit:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)resetViewControls(center,controls.enabled);},
 apply:async(spec,result,editing,original,isCurrent)=>{
  if(features!==original||!isCurrent())throw Error('モデルが変更されました');
  if(editing){
   const index=features.findIndex(feature=>feature.id===editing.id);
   if(index<0)throw Error('工程が見つかりません');
   const next=features.slice();next[index]={...next[index],name:editing.spec.type==='loft'?'フォーム（ロフトから）':editing.name,spec,...result};
   const updated=index+1<next.length?await kernelClient.run(next,{type:'replay',before:original,start:index+1}):{features:next};
   if(!isCurrent())throw Error('計算をキャンセルしました');
   await commitToolChange(updated.features,isCurrent);
  }else{
   if(features.length>=150)throw Error('工程数は150までです');
   await commitToolChange([...features,{kind:'cadop',id:spec.id,name:'フォーム',spec,...result}],isCurrent);
  }
  selected=null;stage='model';dropPreview();syncFields();renderTree();
 }
}));
function openFormTool(feature=null){
 if(stage!=='model'||pendingExtrude||moveTool?.active||extrusionBusy||machiningBusy||
  [...document.querySelectorAll('dialog[open]')].some(dialog=>dialog.id!=='form-dialog')){
  notify('編集中の操作を終了してから開いてください');return;
 }
 bodyDisplay?.stopExploded();selectionPicker?.close();$('measurement').hidden=true;
 clearEdgeSelection();clearFaceSelection();formTool.open(feature);
}
const formButton=document.createElement('button');
formButton.id='form-tool';formButton.type='button';formButton.textContent='◇ フォーム';
formButton.title='断面の制御点から曲面を作成してソリッドに変換';
formButton.dataset.overflowPriority='2';formButton.onclick=()=>openFormTool();
$('move-tool').after(formButton);
$('cad-command').add(new Option('フォーム','form'));
const organicTool=appEditor('有機造形',()=>import('./organic-dialog.js'),({createOrganicTool})=>createOrganicTool({
 kernel:new KernelClient(),getFeatures:()=>features,meshes,openBoss:openBossJoint,notify,getPrintProfile,
 bodies:before=>[...currentBodyMeshRecords(before)].map(([id,record],i)=>({
  id,name:indexedBodyName(before,id,i+1,null,qrCodeBodyName),imported:!!record.output&&!record.output.brep
 })),
 apply:async(spec,result,editing,original,isCurrent)=>{
  if(features!==original||!isCurrent())throw Error('モデルが変更されました。もう一度お試しください。');
  const name={shape:'有機造形',merge:'なめらか結合',fit:'はめ合い試験片',sizes:'サイズ展開'}[spec.mode];
  if(editing){
   const index=features.findIndex(f=>f.id===editing.id);
   if(index<0)throw Error('編集する工程が見つかりません。');
   const next=copyHistoryForEdit(features);
   next[index]={...next[index],spec,...result};
   const updated=index+1<next.length?await kernelClient.run(next,{type:'replay',before:original,start:index+1}):{features:next};
   if(!isCurrent()||features!==original)throw Error('再計算を中止しました。');
   await commitToolChange(updated.features,isCurrent);
  }else{
   if(features.length>=150)throw Error('工程数は150までです');
   await commitToolChange([...features,{kind:'cadop',id:spec.id,name,spec,...result}],isCurrent);
  }
  selected=null;stage='model';dropPreview();clearBodySelection();syncFields();renderTree();fit();
  notify(name+(editing?'を更新しました。':'を作成しました。'));
 }
}));
function openOrganicTool(feature=null){
 if(stage!=='model'||pendingExtrude||moveTool?.active||extrusionBusy||machiningBusy||document.querySelector('dialog[open]')){
  notify('編集中の操作を終了してから開いてください');return;
 }
 const ids=selectionBodyIds();
 bodyDisplay?.stopExploded();selectionPicker?.close();$('measurement').hidden=true;
 clearEdgeSelection();clearFaceSelection();organicTool.open(feature,ids);
}
const organicButton=document.createElement('button');
organicButton.id='organic-tool';organicButton.type='button';organicButton.textContent='有機造形';
organicButton.title='線に沿って立体を作り、枝を描き足したり太さをまとめて変えたりできます。左右対称・なめらか結合・スカルプトへの引き継ぎ・はめ合い・サイズ展開・接触位置・干渉検査にも対応します。';
organicButton.dataset.overflowPriority='2';organicButton.onclick=()=>openOrganicTool();
formButton.after(organicButton);
$('cad-command').add(new Option('有機造形','organic'));
document.addEventListener('click',event=>{
 if(formTool.active&&event.target.closest('.toolbar button,.command-toolbar button')&&!event.target.closest('#form-tool'))formTool.close();
},{capture:true});

function showDovetailAssembly(info){
 const saved=captureSelectionView(camera,controls.target,$('view-label').textContent);
 const axis=new THREE.Vector3(...info.insertionAxis);
 // Looking straight into the slot makes the separated halves overlap on
 // screen. Show their actual displacement, then return to the picked view.
 // With a stop, show the open side of the receiver and its end face.
 const stopped=!!info.endPoint;
 if(stopped||Math.abs(camera.getWorldDirection(new THREE.Vector3()).dot(axis))>.9){
  const target=controls.target.clone(),distance=camera.position.distanceTo(target);
  const direction=new THREE.Vector3(...(info.entry?.along||info.across)).negate()
   .addScaledVector(axis,stopped?-.46:-.62)
   .addScaledVector(new THREE.Vector3(...info.normal),stopped?-1.15:-.3).normalize();
  camera.up.copy(axis).negate();
  camera.position.copy(target).addScaledVector(direction,distance);
  resetViewControls(target,controls.enabled);
  $('view-label').textContent='蟻継ぎの分解表示';
 }
 return ()=>restoreSelectionCandidateView(saved);
}
partWorkshop=appEditor('部品の加工と組立',()=>import('./part-workshop-dialog.js'),({createPartWorkshop})=>createPartWorkshop({showDovetailAssembly,scene,meshes,host,camera,getFeatures:()=>features,bodyName:bodyDisplayName,notify,fitPreview:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)controls.target.copy(center);controls.update();},apply:async(spec,result,editing,original,isCurrent)=>{
 if(features!==original||!isCurrent())throw Error('モデルが変更されました');
 const names={storageTray:'専用収納トレー',dovetail:'蟻継ぎ',offsetHinge:hingeCommandName,motionSetup:'動作確認の設定',ratchet:'ラチェット／クリック機構'};
 if(spec.type==='ratchet')result={...result,bodyNames:ratchetBodyNames(spec,editing)};
 if(editing){const index=features.findIndex(f=>f.id===editing.id);if(index<0)throw Error('工程が見つかりません');const next=copyHistoryForEdit(features);next[index]={...next[index],spec,...result};const updated=index+1<next.length?await kernelClient.run(next,{type:'replay',before:original,start:index+1}):{features:next};if(features!==original||!isCurrent())throw Error('計算をキャンセルしました');await commitToolChange(updated.features,isCurrent);}
 else{if(features.length>=150)throw Error('工程数は150までです');await commitToolChange([...features,{kind:'cadop',id:spec.id,name:names[spec.type],spec,...result}],isCurrent);}
 selected=null;stage='model';dropPreview();clearEdgeSelection();clearFaceSelection();syncFields();renderTree();
}}));
function openPartWorkshop(type,edge=null){
 if(stage!=='model'||pendingExtrude||document.querySelector('dialog[open]')||moveTool?.active){notify('編集中の操作を終了してから開いてください');return;}
 const targets=type==='offsetHinge'?selectionBodyIds():[...selectedBodies];for(const id of [selectedFace?.bodyId,selectedSurface?.bodyId,selectedBody])if(id&&!targets.includes(id))targets.push(id);
 const picked={face:selectedFace?{bodyId:selectedFace.bodyId,normal:basisFor(selectedFace).n.toArray(),point:worldPoint(selectedFace,selectedFace.outer?.[0]||[0,0]).toArray()}:null,edge:selectedEdge&&!selectedEdge.circle&&!selectedEdge.arc&&!selectedEdge.curve?{point:[...selectedEdge.a],direction:new THREE.Vector3(...selectedEdge.b).sub(new THREE.Vector3(...selectedEdge.a)).normalize().toArray()}:null};
 if(type==='dovetail'&&(edge||selectedEdges.length)){
  const entryEdge=edge||pickedDovetailEdge(selectedEdges);
  if(!entryEdge){notify('蟻継ぎの入口にする直線の辺を1本選んでください');return;}
  const available=selectableSolidIds(meshes);
  if(!available.includes(entryEdge.bodyId)||available.length<2){notify('蟻継ぎには選択できるソリッドが2個必要です');return;}
  const partners=dovetailPartners(entryEdge,meshes,available);
  if(!partners.length){notify('選んだ辺の中央に接する相手がありません。2部品の境目にある直線の辺を選んでください');return;}
  picked.entryEdge=entryEdge;picked.available=available;picked.face=null;
  targets.splice(0,targets.length,entryEdge.bodyId,partners[0]);
 }
 bodyDisplay?.stopExploded();selectionPicker?.close();$('measurement').hidden=true;partWorkshop.open(type,targets,null,picked);
}
for(const [type,label]of [['motionSetup','動作確認'],['storageTray','収納トレー'],['dovetail','蟻継ぎ'],['offsetHinge',hingeCommandName],['ratchet','ラチェット／クリック機構']]){const button=document.createElement('button');button.type='button';button.id=type+'-tool';button.textContent=label;button.dataset.overflowPriority='3';button.onclick=()=>openPartWorkshop(type);$('move-tool').after(button);$('cad-command').add(new Option(label,type));}

const honeycombController=appEditor('ハニカム格子',()=>import('./honeycomb-dialog.js'),({createHoneycombDialog})=>createHoneycombDialog({scene,meshes,host,getFeatures:()=>features,bodyName:bodyDisplayName,notify,apply:async(spec,result,editing,original,isCurrent)=>{
 if(features!==original||!isCurrent())throw Error('モデルが変更されました');
 if(editing){const index=features.findIndex(f=>f.id===editing.id);if(index<0)throw Error('工程が見つかりません');const next=copyHistoryForEdit(features);next[index]={...next[index],spec,...result};const updated=index+1<next.length?await kernelClient.run(next,{type:'replay',before:original,start:index+1}):{features:next};if(features!==original||!isCurrent())throw Error('計算をキャンセルしました');await commitToolChange(updated.features,isCurrent);}
 else await commitToolChange([...features,{kind:'cadop',id:spec.id,name:'ハニカム格子',spec,...result}],isCurrent);
 selected=null;stage='model';dropPreview();clearEdgeSelection();clearFaceSelection();syncFields();renderTree();
}}));
const honeycombButton=document.createElement('button');honeycombButton.id='honeycomb-tool';honeycombButton.type='button';honeycombButton.dataset.overflowPriority='3';honeycombButton.textContent='⬡ ハニカム格子';honeycombButton.title='円柱・直方体の側面を六角穴の格子にする';$('surface-pattern-tool').before(honeycombButton);
$('cad-command').add(new Option('ハニカム格子','honeycomb'));
function openHoneycomb(){if(stage!=='model'||pendingExtrude||document.querySelector('dialog[open]')||moveTool?.active){notify('編集中の操作を終了してからハニカム格子を作成してください');return;}const target=selectedFace?.bodyId||selectedSurface?.bodyId||selectedBody||[...selectedBodies][0];const picked=selectedFace?{bodyId:selectedFace.bodyId,normal:basisFor(selectedFace).n.toArray()}:null;bodyDisplay?.stopExploded();selectionPicker?.close();$('measurement').hidden=true;honeycombController.open(target,null,picked);}
honeycombButton.onclick=openHoneycomb;

const svgWrapController=appEditor('画像の凹凸・SVG巻き付け',()=>import('./svg-wrap-dialog.js'),({svgWrapDialog})=>svgWrapDialog({scene,meshes,host,kernel:kernelClient,getFeatures:()=>features,notify,apply:async(spec,result,editing,original,isCurrent)=>{
 if(editing){const index=features.findIndex(f=>f.id===editing.id);if(index<0||features!==original||!isCurrent())throw Error('モデルが変更されました');const next=copyHistoryForEdit(features);next[index]={...next[index],spec,...result,name:spec.raster?'画像の凹凸':spec.generator?'模様生成：'+$('svg-wrap-kind').selectedOptions[0].textContent:'SVG巻き付け'};const rebuilt=index+1<next.length?await kernelClient.run(next,{type:'replay',before:original,start:index+1}):{features:next};if(features!==original||!isCurrent())throw Error('計算をキャンセルしました');await commitToolChange(rebuilt.features,isCurrent);}else{if(features!==original||!isCurrent())throw Error('モデルが変更されました');await commitToolChange([...features,{kind:'cadop',id:spec.id,name:spec.raster?'画像の凹凸':spec.generator?'模様生成：'+$('svg-wrap-kind').selectedOptions[0].textContent:'SVG巻き付け',spec,...result}],isCurrent);}
 selected=null;stage='model';dropPreview();syncFields();renderTree();
}}));
function openSvgWrap(mode='svg'){if(stage!=='model'){notify('作図や押し出しを終了して、円柱の側面を選択してください');return;}const surface=selectedSurface?clone(selectedSurface):null;if(!surface){notify('先に円柱の側面をクリックしてください');return;}for(const child of [...regionGroup.children])disposeObject(child);selectedFace=null;selectedSurface=null;selectedBody=null;chosenRegion=null;clearEdgeSelection();$('measurement').hidden=true;svgWrapController.open(surface,null,mode);}
$('svg-wrap-tool').onclick=$('wrap-selected-cylinder').onclick=()=>openSvgWrap('svg');
$('image-relief-tool')?.addEventListener('click',()=>openSvgWrap('image'));
$('image-relief-selected-cylinder')?.addEventListener('click',()=>openSvgWrap('image'));
$('surface-pattern-tool').onclick=$('pattern-selected-cylinder').onclick=()=>openSvgWrap('generated');

const snapLidController=appEditor('被せ蓋',()=>import('./snap-lid-dialog.js'),({snapLidDialog})=>snapLidDialog({scene,meshes,camera,canvas:renderer.domElement,host,kernel:kernelClient,getFeatures:()=>features,getSelection:selectionBodyIds,bodyName:bodyDisplayName,download,checkedGeneratedStl,fitPreview:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)controls.target.copy(center);controls.update();},notify,apply:async(spec,result,editing,original,isCurrent)=>{
 if(features!==original||!isCurrent())throw Error('モデルが変更されました');
 if(editing){const index=features.findIndex(f=>f.id===editing.id);if(index<0)throw Error('工程が見つかりません');const next=copyHistoryForEdit(features);next[index]={...next[index],spec,...result};const updated=index+1<next.length?await kernelClient.run(next,{type:'replay',before:original,start:index+1}):{features:next};if(features!==original||!isCurrent())throw Error('計算をキャンセルしました');await commitToolChange(updated.features,isCurrent);}
 else await commitToolChange([...features,{kind:'cadop',id:spec.id,name:'被せ蓋',spec,...result}],isCurrent);selected=null;stage='model';dropPreview();syncFields();renderTree();
}}));
const snapLidButton=document.createElement('button');snapLidButton.id='snap-lid-tool';snapLidButton.type='button';snapLidButton.title='上下に分割した2つのボディを、内側の山と溝で固定する本体・蓋に変換';snapLidButton.innerHTML='<svg class="cad-tool-icon" width="28" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 6 13-5 13 5-13 5Z" fill="currentColor" fill-opacity=".16"/><path d="M3 6v2l13 5 13-5V6M16 11v2"/><path d="m3 17 13-5 13 5-13 5Z"/><path d="M3 17v9l13 5 13-5v-9M16 22v9"/></svg>被せ蓋';$('shell-tool').after(snapLidButton);
snapLidButton.onclick=()=>{if(stage!=='model'||$('tools-dialog').open){notify('編集中の操作を終了してから被せ蓋を作成してください');return;}bodyDisplay?.stopExploded();finishSketch(false);$('measurement').hidden=true;
 // The edge reset also clears body selection. Let the editor read the pair first.
 snapLidController.open(null,selectionBodyIds());clearEdgeSelection();clearFaceSelection();};

const slideLidController=appEditor('スライド蓋',()=>import('./slide-lid-dialog.js'),({slideLidDialog})=>slideLidDialog({getControls:()=>controls,viewGrip:()=>setView('top'),getLidTransparent:()=>bodyDisplay?.lidTransparent??false,setLidTransparent:value=>bodyDisplay?.setLidTransparent(value),scene,meshes,camera,canvas:renderer.domElement,host,kernel:kernelClient,getFeatures:()=>features,getSelection:()=>[...selectedBodies,...selectedFaces.map(f=>f.bodyId),...selectedEdges.map(f=>f.bodyId),selectedBody].filter(Boolean),bodyName:bodyDisplayName,fitPreview:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)controls.target.copy(center);controls.update();},notify,download,apply:async(spec,result,editing,original,isCurrent)=>{
 if(features!==original||!isCurrent())throw Error('モデルが変更されました');
 if(editing){const index=features.findIndex(f=>f.id===editing.id);if(index<0)throw Error('工程が見つかりません');const next=copyHistoryForEdit(features);next[index]={...next[index],spec,...result};const updated=index+1<next.length?await kernelClient.run(next,{type:'replay',before:original,start:index+1}):{features:next};if(features!==original||!isCurrent())throw Error('計算をキャンセルしました');await commitToolChange(updated.features,isCurrent);}
 else await commitToolChange([...features,{kind:'cadop',id:spec.id,name:'スライド蓋',spec,...result}],isCurrent);selected=null;stage='model';dropPreview();syncFields();renderTree();
}}));
const slideLidButton=document.createElement('button');slideLidButton.id='slide-lid-tool';slideLidButton.type='button';slideLidButton.title='直方体を自動で中空にして、横から差し込むスライド蓋を作成';slideLidButton.innerHTML='<svg class="cad-tool-icon" width="28" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 15 11-4 11 4-11 4Z M3 15v11l11 5 11-5V15M14 19v12"/><path d="m8 8 11-4 11 4-11 4Z" fill="currentColor" fill-opacity=".2"/><path d="M8 8v2l11 4 11-4V8M2 3h10M5 0 2 3l3 3"/></svg>スライド蓋';snapLidButton.after(slideLidButton);
slideLidButton.onclick=()=>{if(stage!=='model'||document.querySelector('dialog[open]')||pendingExtrude||extrusionBusy||moveTool?.active){notify('編集中の操作を終了してからスライド蓋を作成してください');return;}bodyDisplay?.stopExploded();sectionControl?.cancel();printQuality?.close();finishSketch(false);$('measurement').hidden=true;slideLidController.open(null,[...selectedBodies,...selectedFaces.map(f=>f.bodyId),...selectedEdges.map(f=>f.bodyId),selectedBody].filter(Boolean));clearEdgeSelection();clearFaceSelection();};

async function exportBossFitTest(input,isCurrent,onProgress){
 const compare=input.testMode==='engagement';
 const b4=input.pinStyle==='b4',single=input.testMode==='keyOnly';
 let result;const ensure=()=>{if(!isCurrent())throw Error('操作をキャンセルしました');};
 const message=await saveStl(async()=>{
  ensure();result=await kernelClient.run([],{type:'bossFitTest',id:crypto.randomUUID(),...input},{onProgress});ensure();return checkedGeneratedStl(result.outputs,{isCurrent,onProgress});
 },download,{suggestedName:b4?(single?'B4-key.stl':'B4-test-'+input.keyFit+'.stl'):(compare?'boss-engagement-D':'boss-fit-D')+input.diameter+'-L'+input.length+'.stl',isCurrent});
 if(!message)return null;ensure();host.dataset.bossFitTest=JSON.stringify(result.analysis);
 const text=b4?(single?'B4角ピンを1本、寝かせた向きで保存しました。':'受けA・受けB・角ピンを左から順に並べて保存しました。'):compare
  ?'3組・6部品の比較用STLを保存しました。1は軽め、2は標準、3は強めです。'
  :'4組・8部品のテストSTLを保存しました。浮き文字は片側すき間（mm）です。';
 return {text,analysis:result.analysis};
}
qrCodeController=onFirstOpen(()=>qrCodeDialog({scene,meshes,host,kernel:kernelClient,getFeatures:()=>features,notify,apply:async(spec,result,editing,original,isCurrent)=>{
 if(features!==original||!isCurrent())throw Error('モデルが変更されました');
 if(editing){const index=features.findIndex(f=>f.id===editing.id);if(index<0)throw Error('工程が見つかりません');const next=copyHistoryForEdit(features);next[index]={...next[index],spec,...result};const updated=index+1<next.length?await kernelClient.run(next,{type:'replay',before:original,start:index+1}):{features:next};if(features!==original||!isCurrent())throw Error('計算をキャンセルしました');await commitToolChange(updated.features,isCurrent);}
 else await commitToolChange([...features,{kind:'cadop',id:spec.id,name:'QRコード',spec,...result}],isCurrent);
 selected=null;stage='model';dropPreview();syncFields();renderTree();commitBodySelection(new Set([spec.id]));
}}));
simpleBossController=appEditor('簡易ボス',()=>import('./simple-boss-dialog.js'),({simpleBossDialog})=>simpleBossDialog({scene,meshes,host,kernel:kernelClient,getFeatures:()=>features,bodyName:bodyDisplayName,notify,apply:async(spec,result,editing,original,isCurrent)=>{
 if(features!==original||!isCurrent())throw Error('モデルが変更されました');
 if(editing){const index=features.findIndex(f=>f.id===editing.id);if(index<0)throw Error('工程が見つかりません');const next=copyHistoryForEdit(features);next[index]={...next[index],name:spec.role==='male'?'簡易ボス（オス）':'簡易ボス（メス穴）',spec,...result};const updated=index+1<next.length?await kernelClient.run(next,{type:'replay',before:original,start:index+1}):{features:next};if(features!==original||!isCurrent())throw Error('計算をキャンセルしました');await commitToolChange(updated.features,isCurrent);}
 else await commitToolChange([...features,{kind:'cadop',id:spec.id,name:spec.role==='male'?'簡易ボス（オス）':'簡易ボス（メス穴）',spec,...result}],isCurrent);
 selected=null;stage='model';dropPreview();syncFields();renderTree();
}}));
const bossJointController=appEditor('ボス接合',()=>import('./boss-joint-dialog.js'),({bossJointDialog})=>bossJointDialog({exportTest:exportBossFitTest,scene,meshes,host,camera,getControls:()=>controls,kernel:kernelClient,getFeatures:()=>features,getSelection:()=>[...selectedBodies,...selectedFaces.map(f=>f.bodyId),selectedBody].filter(Boolean),bodyName:bodyDisplayName,fitPreview:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)controls.target.copy(center);controls.update();},notify,apply:async(spec,result,editing,original,isCurrent)=>{
 if(features!==original||!isCurrent())throw Error('モデルが変更されました');
 if(editing){const index=features.findIndex(f=>f.id===editing.id);if(index<0)throw Error('工程が見つかりません');const next=copyHistoryForEdit(features);next[index]={...next[index],spec,...result};const updated=index+1<next.length?await kernelClient.run(next,{type:'replay',before:original,start:index+1}):{features:next};if(features!==original||!isCurrent())throw Error('計算をキャンセルしました');await commitToolChange(updated.features,isCurrent);}
 else await commitToolChange([...features,{kind:'cadop',id:spec.id,name:'ボス接合',spec,...result}],isCurrent);selected=null;stage='model';dropPreview();syncFields();renderTree();
}}));
const bossJointButton=document.createElement('button');bossJointButton.id='boss-joint-tool';bossJointButton.type='button';bossJointButton.title='ボスと棒、または両側の角穴と別体角ピン B4 を作成。分割済みの2パーツにも追加できます';bossJointButton.dataset.overflowPriority='1';bossJointButton.innerHTML='<svg class="cad-tool-icon" width="28" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 26h13v5H3Z M6 26V14h7v12 M8 14v8h3v-8" fill="currentColor" fill-opacity=".2"/><path d="M19 1h10v4H19Z M22 5v13h4V5 M19 22l-4 0m3-3-3 3 3 3" fill="currentColor" fill-opacity=".12"/></svg>ボス接合';$('split-tool').after(bossJointButton);
function openBossJoint(){if(stage!=='model'||document.querySelector('dialog[open]')||pendingExtrude||extrusionBusy||moveTool?.active){notify('編集中の操作を終了してからボス接合を作成してください');return;}bodyDisplay?.stopExploded();sectionControl?.cancel();printQuality?.close();finishSketch(false);$('measurement').hidden=true;bossJointController.open(null,[...selectedBodies,...selectedFaces.map(f=>f.bodyId),selectedBody].filter(Boolean));clearEdgeSelection();clearFaceSelection();}
bossJointButton.onclick=openBossJoint;

threadMateController=onFirstOpen(()=>threadMateDialog({scene,meshes,host,pickPoint:event=>holeSnapCandidate(event),kernel:kernelClient,getFeatures:()=>features,bodyName:bodyDisplayName,fitPreview:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)controls.target.copy(center);controls.update();},notify,apply:async(spec,result,editing,original,isCurrent)=>{
 if(features!==original||!isCurrent())throw Error('モデルが変更されました。開き直してください');
 if(editing){const next=copyHistoryForEdit(original),index=next.findIndex(f=>f.id===editing.id);if(index<0)throw Error('工程が見つかりません');next[index]={...next[index],spec,...result};
  if(index<next.length-1){const replay=await kernelClient.run(next,{type:'replay',before:original,start:index});if(features!==original||!isCurrent())return;await commitToolChange(replay.features,isCurrent);}else await commitToolChange(next,isCurrent);
 }else await commitToolChange([...original,{kind:'cadop',id:spec.id,name:'相手ねじ',spec,...result}],isCurrent);
 selected=null;stage='model';syncFields();renderTree();
}}));
nutPocketController=appEditor('ナット穴',()=>import('./nut-pocket-dialog.js'),({createNutPocketDialog})=>createNutPocketDialog({
 scene,meshes,canvas:renderer.domElement,camera,kernel:new KernelClient(),getFeatures:()=>features,bodyName:bodyDisplayName,notify,
 openBolt:bolt=>openFreeScrew(null,bolt),
 gridStep:()=>gridStep,
 pickFace(event,target){
  const hit=commandBodyHit(event);
  return hit?.object.userData.bodyId===target?{hit,face:planarHoleFace(hit)}:null;
 },
 showPoint(point,basis,kind){
  if(!point){
   $('snap-icon').hidden=$('snap-readout').hidden=true;
   delete host.dataset.snapKind;return;
  }
  host.dataset.snapKind=kind;showSnap(point,basis);$('snap-icon').hidden=false;
 },
 fitTarget(id){
  const mesh=meshes.get(id);
  if(!mesh)return;
  const center=fitSelectionBox(camera,new THREE.Box3().setFromObject(mesh),host.clientWidth,host.clientHeight);
  if(center)resetViewControls(center,controls.enabled);
 },
 async apply(spec,result,editing,original,isCurrent,kernel){
  if(!isCurrent())throw Error('モデルが変更されました。加工する穴を選び直してください');
  if(!editing&&original.length>=150)throw Error('工程数は150までです');
  const feature={...editing,kind:'cadop',id:spec.id,name:'六角ナットの埋め込み穴',spec,...result},next=original.slice();
  if(spec.nut)feature.bodyNames={[spec.nut.id]:'六角ナット M'+spec.nut.diameter,...feature.bodyNames};
  if(editing){
   const index=next.indexOf(editing);
   if(index<0)throw Error('工程が見つかりません');
   next[index]=feature;
   if(index+1<next.length){
    const replay=await kernel.run(next,{type:'replay',before:original,start:index+1,refreshStart:true});
    if(!isCurrent())throw Error('モデルが変更されました。加工する穴を選び直してください');
    setProject(replay.features);
   }else setProject(next);
  }else setProject([...next,feature]);
  selected=null;stage='model';syncFields();renderTree();
 },
}));
threadActions=installThreadActions({getFeatures:()=>features,getSurface:selectedThreadSurface,getBodyId:()=>selectedBodies.size>1?null:selectedSurface?.bodyId||selectedBody||[...selectedBodies][0],canUse:()=>stage==='model'&&!pendingExtrude&&!extrusionBusy&&!sketch&&!moveTool?.active&&!document.querySelector('dialog[open]'),openThread:()=>openDirectCommand('thread'),openMate:bodyId=>{bodyDisplay?.stopExploded();finishSketch(false);cancelHole();dropPreview();closeSolidFaceMenu();threadMateController.open(bodyId);},openPocket:source=>openNutPocket(source)});
const ballJointController=appEditor('ボール接合',()=>import('./ball-joint-dialog.js'),({ballJointDialog})=>ballJointDialog({scene,meshes,host,kernel:kernelClient,getFeatures:()=>features,getSelection:()=>[...selectedBodies,...selectedFaces.map(f=>f.bodyId),selectedBody].filter(Boolean),bodyName:bodyDisplayName,fitPreview:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)controls.target.copy(center);controls.update();},notify,apply:async(spec,result,editing,original,isCurrent)=>{
 if(features!==original||!isCurrent())throw Error('モデルが変更されました');if(editing){const index=features.findIndex(f=>f.id===editing.id);if(index<0)throw Error('工程が見つかりません');const next=copyHistoryForEdit(features);next[index]={...next[index],spec,...result};const updated=index+1<next.length?await kernelClient.run(next,{type:'replay',before:original,start:index+1}):{features:next};if(features!==original||!isCurrent())throw Error('計算をキャンセルしました');setProject(updated.features);}else setProject([...features,{kind:'cadop',id:spec.id,name:'締め付け式ボールジョイント',spec,...result}]);selected=null;stage='model';dropPreview();syncFields();renderTree();
}}));
const ballJointButton=document.createElement('button');ballJointButton.id='ball-joint-tool';ballJointButton.type='button';ballJointButton.title='円柱を球・切り込み付き受け・締め付けナットの3パーツに変換';ballJointButton.dataset.overflowPriority='1';ballJointButton.innerHTML='<svg class="cad-tool-icon" width="28" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 13h8v6H2M22 13h8v6h-8"/><circle cx="14" cy="16" r="6" fill="currentColor" fill-opacity=".2"/><path d="M15 7h8v18h-8M12 4h14v4H12m0 16h14v4H12M23 12h3m-3 4h3m-3 4h3"/></svg>ボール接合';bossJointButton.after(ballJointButton);$('cad-command').add(new Option('締め付け式ボールジョイント','ballJoint'));
function openBallJoint(){if(stage!=='model'||document.querySelector('dialog[open]')||pendingExtrude||extrusionBusy||moveTool?.active){notify('編集中の操作を終了してからボールジョイントを作成してください');return;}bodyDisplay?.stopExploded();sectionControl?.cancel();printQuality?.close();finishSketch(false);$('measurement').hidden=true;ballJointController.open(null,[...selectedBodies,...selectedFaces.map(f=>f.bodyId),selectedBody].filter(Boolean));clearEdgeSelection();clearFaceSelection();}
ballJointButton.onclick=openBallJoint;

async function exportCylinderHolderTest(history,input,isCurrent,onProgress){
 let result;const ensure=()=>{if(!isCurrent())throw Error('操作をキャンセルしました');};
 const message=await saveStl(async()=>{
  ensure();result=await kernelClient.run(history,{...input,type:'cylinderHolderTest',id:crypto.randomUUID()},{onProgress});ensure();return checkedGeneratedStl(result.outputs,{isCurrent,onProgress});
 },download,{suggestedName:'holder-fit-ring.stl',isCurrent});
 if(!message)return null;ensure();const a=result.analysis;host.dataset.cylinderHolderTest=JSON.stringify(a);
 return '試着リングをSTL出力しました。外径 Ø'+a.outerDiameter.toFixed(2)+' ／ 内径 Ø'+a.innerDiameter.toFixed(2)+' ／ 上端開口 Ø'+a.mouthDiameter.toFixed(2)+' ／ 高さ '+a.height.toFixed(2)+' mm。'+(a.plateFits?'':'外径が180 mmを超えています。');
}
const cylinderHingeController=appEditor('円柱ヒンジ蓋',()=>import('./cylinder-hinge-dialog.js'),({cylinderHingeDialog})=>cylinderHingeDialog({exportTest:exportCylinderHolderTest,scene,meshes,host,kernel:kernelClient,getFeatures:()=>features,getSelection:()=>[...selectedBodies,...selectedFaces.map(f=>f.bodyId),selectedBody].filter(Boolean),bodyName:bodyDisplayName,fitPreview:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)controls.target.copy(center);controls.update();},notify,apply:async(spec,result,editing,original,isCurrent)=>{
 if(features!==original||!isCurrent())throw Error('モデルが変更されました');if(editing){const index=features.findIndex(f=>f.id===editing.id);if(index<0)throw Error('工程が見つかりません');const next=copyHistoryForEdit(features);next[index]={...next[index],spec,...result};const updated=index+1<next.length?await kernelClient.run(next,{type:'replay',before:original,start:index+1}):{features:next};if(features!==original||!isCurrent())throw Error('計算をキャンセルしました');setProject(updated.features);}else setProject([...features,{kind:'cadop',id:spec.id,name:'円柱のヒンジ蓋',spec,...result}]);selected=null;stage='model';dropPreview();syncFields();renderTree();
}}));
const cylinderHingeButton=document.createElement('button');cylinderHingeButton.id='cylinder-hinge-tool';cylinderHingeButton.type='button';cylinderHingeButton.title='円柱・円筒の上端に一体印刷で動く丸いヒンジ蓋を作成';cylinderHingeButton.dataset.overflowPriority='1';cylinderHingeButton.innerHTML='<svg class="cad-tool-icon" width="28" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="15" cy="15" rx="11" ry="4"/><path d="M4 15v11c0 5 22 5 22 0V15M26 12v8"/><ellipse cx="16" cy="6" rx="11" ry="4" transform="rotate(-18 16 6)" fill="currentColor" fill-opacity=".2"/><path d="M25 6v7M22 10h7"/></svg>円柱ヒンジ蓋';ballJointButton.after(cylinderHingeButton);$('cad-command').add(new Option('円柱のヒンジ蓋','cylinderHinge'));
function openCylinderHinge(){if(stage!=='model'||document.querySelector('dialog[open]')||pendingExtrude||extrusionBusy||moveTool?.active){notify('編集中の操作を終了してから円柱のヒンジ蓋を作成してください');return;}bodyDisplay?.stopExploded();sectionControl?.cancel();printQuality?.close();finishSketch(false);$('measurement').hidden=true;cylinderHingeController.open(null,[...selectedBodies,...selectedFaces.map(f=>f.bodyId),selectedBody].filter(Boolean));clearEdgeSelection();clearFaceSelection();}
cylinderHingeButton.onclick=openCylinderHinge;


const standaloneFrameOpenings=new WeakMap();
function openTSlotParts(settings={}){
 const before=features,isCurrent=()=>features===before;
 const standalone=!meshes.size;
 const entry=manualFrameOutputEntry({...settings,download,notify,isCurrent,name:'部品単体',
  opening:settings.opening??(standalone?standaloneFrameOpenings.get(before):undefined),
  rememberOpening:standalone?size=>standaloneFrameOpenings.set(before,size):undefined});
 outputDialog.open({title:'T溝フレームの部品と設定',isCurrent,choices:[
  {id:'frame3mf',label:'3MF（T溝フレーム・180 mmプレート）',entries:[entry]}]});
}
tSlotFrameController=onFirstOpen(()=>createTSlotFrameDialog({meshes,getFeatures:()=>features,bodyName:bodyDisplayName,openParts:openTSlotParts,
 kernel:kernelClient,notify,commit(next){setProject(next);selected=null;stage='model';dropPreview();syncFields();renderTree();fit();}}));
function openTSlotFrame(){
 if(!meshes.size&&!extrusionBusy&&!machiningBusy&&!document.querySelector('dialog[open]')){openTSlotParts();return;}
 if(stage!=='model'||pendingExtrude||extrusionBusy||machiningBusy||moveTool?.active||document.querySelector('dialog[open]')){
  notify('編集中の操作を終了してからフレームを配置してください');return;
 }
 bodyDisplay?.stopExploded();selectionPicker?.close();
 tSlotFrameController.open(selectedFace?.bodyId||selectedSurface?.bodyId||selectedBody||selectionBodyIds()[0]);
}
const tSlotButton=document.createElement('button');
tSlotButton.id='t-slot-frame-tool';tSlotButton.type='button';tSlotButton.textContent='T溝フレーム';
tSlotButton.title='直方体へのフレーム配置、部品単体の印刷と分割設定';tSlotButton.dataset.overflowPriority='1';
tSlotButton.onclick=openTSlotFrame;$('move-tool').after(tSlotButton);
$('cad-command').add(new Option('T溝フレーム','tSlotFrame'));

import {zipLayoutPlates} from './plate-archive.js';
function layoutColor3mfParts(plate,records,isCurrent){
 const parts=[],transforms=new Map(),point=new THREE.Vector3();
 function transformed(part,matrix){
  const vertices=[];
  for(let i=0;i<part.vertices.length;i+=3){
   point.fromArray(part.vertices,i).applyMatrix4(matrix);
   vertices.push(point.x,point.y,point.z);
  }
  return {...part,vertices};
 }
 for(const placement of plate.placements){
  const {id}=placement,mesh=meshes.get(id),record=records.get(id),name=bodyDisplayName(id);
  if(!mesh)throw Error('印刷するボディが見つかりません '+name);
  const matrix=printPlacementMatrix(placement,{plateCoordinates:true}),volumes=volumeParts(record,id);
  if(volumes?.length)for(const [i,part] of volumes.entries()){
   const partId=id+'-material-'+i;transforms.set(partId,matrix);
   parts.push(transformed({...part,disableAutoSupport:record.disableAutoSupport,brimWidth:record.brimWidth,ribPlate:record.ribPlate,id:partId,name:name+' · '+colorChoiceLabel(part.color),group:{id,name}},matrix));
  }else{
   transforms.set(id,matrix);
   parts.push(transformed({...colorMeshSnapshot(mesh,name),id,disableAutoSupport:record?.disableAutoSupport,brimWidth:record?.brimWidth,ribPlate:record?.ribPlate,brep:record?.output?.brep},matrix));
  }
 }
 const remesh=async part=>transformed(await remesh3mfPart(part),transforms.get(part.id));
 return prepareColor3mfParts(parts,{isCurrent,remesh,repair:colorRepairHandler(features,isCurrent)});
}
const plate3mfFilename=(name,index)=>name.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_')+'-plate-'+(index+1)+'.3mf';
function reviewLayout3mf(entries,initialIndex,original,isCurrent){
 const name=projectExportStem(),records=currentBodyMeshRecords(original);
 outputDialog.open({initial:'color3mf',initialTarget:initialIndex,isCurrent,choices:[
  {id:'color3mf',label:'3MF（印刷プレート）',entries:entries.map(({plate,index})=>colorOutputEntry(
   plate.placements.map(part=>part.id),'プレート '+(index+1)+'（'+plate.placements.length+'部品）',
   active=>layoutColor3mfParts(plate,records,active),async parts=>{
    if(!isCurrent())return;
    try{
     const {data}=await packColor3mfAsync(parts,{printProfile:getPrintProfile(),isCurrent,background:true,asBlob:true});
     if(!isCurrent())return;
     download(data,plate3mfFilename(name,index),'model/3mf');
     notify('プレート '+(index+1)+' を3MF出力しました。'+color3mfRepairMessage(parts));
    }catch(error){notify('3MFを保存できませんでした。'+error.message);}
   },{plateSize:PRINT_PLATE_SIZE}))},
 ]});
}
async function exportLayoutPlates(entries,original,isCurrent,onProgress,batch=false){
 const name=projectExportStem();
 const records=currentBodyMeshRecords(original),files=[],printProfile=getPrintProfile();
 for(const [i,{plate,index}] of entries.entries()){
  if(!isCurrent())return;
  onProgress(i+1,entries.length);
  let data;
  try{
   const parts=await layoutColor3mfParts(plate,records,isCurrent);
   if(!isCurrent())return;
   ({data}=await packColor3mfAsync(parts,{printProfile,isCurrent,background:true,asBlob:true}));
  }
  catch(error){throw Error('プレート '+(index+1)+' の3MFを作成できませんでした。'+error.message);}
  if(!isCurrent())return;
  const file=plate3mfFilename(name,index);
  if(!batch){download(data,file,'model/3mf');notify('プレート '+(index+1)+' を3MF出力しました');return;}
  files.push({name:file,data});
 }
 const archive=await zipLayoutPlates(files,isCurrent);
 if(isCurrent()){download(archive,name+'-plates.zip','application/zip');notify(entries.length+' 枚のプレートを3MFで出力しました');}
}
historyReferenceRepair=installHistoryReferenceRepair({
 scene,host,canvas:renderer.domElement,camera,meshes,getFeatures:()=>features,notify,
 onStart(){cancelAllTools();finishSketch(false);selected=null;stage='model';dropPreview();syncFields();},
 async onApply(next,original,dimensions,valid){if(features!==original)throw Error('モデルが変更されました');await checkDesignChange(next,dimensions??namedDimensions,valid);setProject(next,{dimensions:dimensions??namedDimensions});selected=null;stage='model';syncFields();}
});
layoutHistoryRepair=installLayoutHistoryRepair({scene,host,meshes,getFeatures:()=>features,notify,fit:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)controls.target.copy(center);controls.update();},onStart(){cancelAllTools();finishSketch(false);selected=null;stage='model';dropPreview();syncFields();},onApply(next,original,dimensions){if(features!==original)throw Error('モデルが変更されました');setProject(next,{dimensions:dimensions??namedDimensions});selected=null;stage='model';syncFields();}});
const printLayoutController=appEditor('印刷配置',()=>import('./print-layout-dialog.js'),({printLayoutDialog})=>printLayoutDialog({scene,host,canvas:renderer.domElement,camera,meshes,kernel:kernelClient,getFeatures:()=>features,bodyName:bodyDisplayName,fitPreview:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)controls.target.copy(center);controls.update();},notify,exportPlates:exportLayoutPlates,reviewPlates:reviewLayout3mf,openRibAutoLayout,
 openSupport(bodyId){
  $('print-layout-dialog').addEventListener('close',async()=>{
   const before=features;
   await getPrintSupport().open(bodyId);
   const dialog=$('print-support-dialog');
   if(before!==features||!dialog?.open)return;
   dialog.addEventListener('close',()=>{
    const added=features!==before&&features.at(-1)?.spec?.type==='printSupport';
    if(added)workspaceImprovements.preflight.open({bodyId});
   },{once:true});
  },{once:true});
 },apply:async(spec,result,editing,original,isCurrent)=>{
 if(features!==original||!isCurrent())throw Error('モデルが変更されました');
 if(spec.type==='printLayoutPlan'){
  const entry={kind:'cadop',id:spec.id,name:'印刷配置プラン',spec,...result};
  setProject(editing?original.map(feature=>feature.id===editing.id?entry:feature):[...original,entry]);return;
 }
 if(editing){const index=features.findIndex(f=>f.id===editing.id);if(index<0)throw Error('工程が見つかりません');const next=copyHistoryForEdit(features);next[index]={...next[index],spec,...result};const updated=index+1<next.length?await kernelClient.run(next,{type:'replay',before:original,start:index+1}):{features:next};if(features!==original||!isCurrent())throw Error('計算をキャンセルしました');setProject(updated.features);}else setProject([...features,{kind:'cadop',id:spec.id,name:spec.copy?'印刷用に複製':'印刷プレートに配置',spec,...result}]);selected=null;stage='model';dropPreview();syncFields();renderTree();
}}));
const printLayoutButton=document.createElement('button');printLayoutButton.id='print-layout-tool';printLayoutButton.type='button';printLayoutButton.title='表示中のソリッドを180 × 180 mmの印刷プレート内に自動配置';printLayoutButton.dataset.overflowPriority='1';printLayoutButton.innerHTML='<svg class="cad-tool-icon" width="28" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h26v24H3Z"/><path d="M7 8h8v7H7Zm12 0h6v12h-6ZM7 19h8v5H7Z" fill="currentColor" fill-opacity=".2"/><path d="M1 31h30M1 29v2m30-2v2"/></svg>印刷配置';$('move-tool').after(printLayoutButton);
printLayoutButton.onclick=()=>{if(stage!=='model'||document.querySelector('dialog[open]')||pendingExtrude||extrusionBusy||moveTool?.active){notify('編集中の操作を終了してから印刷配置してください');return;}moveTool?.cancel();sectionControl?.cancel();printQuality?.close();bodyDisplay?.stopExploded();finishSketch(false);clearEdgeSelection();clearFaceSelection();$('measurement').hidden=true;const latest=features.findLast(feature=>['printLayoutPlan','printLayout'].includes(feature.spec?.type));printLayoutController.open(latest?.spec.type==='printLayoutPlan'?latest:null);};
function supportSelectedFace(){if(stage!=='model'||sketch||pendingExtrude||extrusionBusy||moveTool?.active)return null;const face=selectedFace,point=face?.cadFace?.point,normal=face?.cadFace?.normal||face?.frame?.n;return face?.bodyId&&point&&normal?{bodyId:face.bodyId,point:[...point],normal:[...normal]}:null;}
function syncPrintSupport(){
 if(printSupportController){printSupportController.sync();return;}
 const face=supportSelectedFace(),show=face?.normal[2]<-1e-5&&!document.querySelector('dialog[open]');
 if(!show){if(supportShortcut)supportShortcut.hidden=true;return;}
 if(!supportShortcut){
  supportShortcut=faceShortcut();
  supportShortcut.onclick=()=>{const current=supportSelectedFace();if(current)getPrintSupport().open(current.bodyId,null,current);};
 }
 supportShortcut.hidden=false;
}
const pendingSupport={
 open:(...args)=>supportTool.run('open',...args),
 openForExport:(...args)=>supportTool.run('openForExport',...args),
 restoreFailure:(...args)=>supportTool.run('restoreFailure',...args)
};
function getPrintSupport(){return printSupportController||pendingSupport;}
function initPrintSupport(createPrintSupportDialog){
 return printSupportController??=createPrintSupportDialog({supportExportName,getControls:()=>controls,scene,host,canvas:renderer.domElement,camera,meshes,kernel:new KernelClient(),getFeatures:()=>features,bodyName:bodyDisplayName,getFace:supportSelectedFace,notify,download,recordFailure:(context,error)=>failureRecovery?.capture(context,error),
 getSavedExportIds:visibleOnly=>savedSupportExportIds(features,visibleOnly?bodyDisplay.visibleIds():meshes.keys()),
 getBodyVisibility:id=>bodyDisplay.isVisible(id),
 confirmOutput:({isCurrent,...entry})=>outputDialog.open({initial:'support3mf',isCurrent,choices:[
  {id:'support3mf',label:printSupport3mfLabel,entries:[supportOutputEntry(entry)]},
 ]}),
 onStart:()=>{cancelAllTools();finishSketch(false);clearEdgeSelection();clearFaceSelection();clearBodySelection();selected=null;selectedFace=null;selectedSurface=null;chosenRegion=null;pendingExtrude=false;stage='model';dropPreview();syncFields();$('measurement').hidden=true;},
 fitPreview:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)controls.target.copy(center);controls.update();},
 applyBatch(entries,original,isCurrent){if(features!==original||!isCurrent())throw Error('モデルが変更されました');setProject([...original,...entries.map(({input,result})=>supportHistoryFeature(input,result))]);selected=null;stage='model';syncFields();},
 apply:async(spec,result,editing,original,isCurrent)=>{if(features!==original||!isCurrent())throw Error('モデルが変更されました');let next;if(editing){const index=original.findIndex(f=>f.id===editing.id);if(index<0)throw Error('サポートの工程がありません');next=copyHistoryForEdit(original);next[index]={...next[index],spec,...result};if(index+1<next.length)next=(await kernelClient.run(next,{type:'replay',before:original,start:index+1})).features;}else next=[...original,{kind:'cadop',id:spec.id,name:'連結リブサポート',spec,...result}];if(features!==original||!isCurrent())throw Error('更新をキャンセルしました');await checkDesignChange(next,namedDimensions,isCurrent);setProject(next);selected=null;stage='model';syncFields();}
});
}
function clearRibEditingSelection(){clearBodySelection();clearFaceSelection();clearEdgeSelection();selected=selectedBody=selectedFace=selectedSurface=null;dropPreview();syncFields();}
const ribViewportControls={get target(){return controls.target;},get enabled(){return controls.enabled;},set enabled(value){controls.enabled=value;},update(){controls.update();},reset(target){resetViewControls(target,controls.enabled);}};
function newRibEditView(){return ribEditView({camera,controls:ribViewportControls,meshes,getFeatures:()=>features,captureSelection:()=>({ids:[...selectedBodies],mode:selectionMode}),restoreSelection:value=>{if(!value)return;clearBodySelection();setSelectionMode(value.mode);const ids=value.ids.filter(id=>meshes.get(id)?.visible&&!bodySelectionLocked(id));if(ids.length)commitBodySelection(new Set(ids));else{selected=selectedBody=selectedFace=selectedSurface=null;syncFields();}renderTree();},changed:updateCameraDepth});}
ribRemovalController=appEditor('リブの取り外し',()=>import('./rib-removal-dialog.js'),({createRibRemovalDialog})=>createRibRemovalDialog({viewState:newRibEditView(),onStart:()=>{clearBodySelection();clearFaceSelection();clearEdgeSelection();selected=selectedBody=selectedFace=selectedSurface=null;dropPreview();syncFields();},scene,meshes,kernel:new KernelClient(),getFeatures:()=>features,bodyName:bodyDisplayName,notify,fitPreview:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)controls.target.copy(center);controls.update();},apply(next,before){if(features!==before)throw Error('モデルが変更されました。');setProject(next);clearBodySelection();clearFaceSelection();selected=null;stage='model';dropPreview();syncFields();renderTree();}}));
let ribAutoLayoutController;
function getRibAutoLayout(){
 return ribAutoLayoutController??=appEditor('補強リブの自動配置',()=>import('./rib-auto-layout-dialog.js'),({createRibAutoLayoutDialog})=>createRibAutoLayoutDialog({viewState:newRibEditView(),onStart:clearRibEditingSelection,scene,meshes,canvas:renderer.domElement,camera,controls:ribViewportControls,kernel:new KernelClient(),getFeatures:()=>features,getPrintProfile,bodyName:bodyDisplayName,notify,fitPreview:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)controls.target.copy(center);controls.update();},
 async exportPacket(result,input,animation,reviews,isCurrent,client){const parts=await prepareRibLayoutExport(result,{getName:bodyDisplayName,getColor:id=>meshes.has(id)?colorMeshSnapshot(meshes.get(id),id).color:'#a3a197',run:client.run.bind(client),isCurrent});const {packLayoutProduction}=await import('./rib-layout-print-pack.js');const file=await packLayoutProduction(parts,{analysis:result.analysis,input,animation,reviews,names:Object.fromEntries(input.targets.map(id=>[id,bodyDisplayName(id)])),printProfile:{...getPrintProfile(),material:input.rib.material,nozzleDiameter:input.rib.nozzleDiameter,layerHeight:input.rib.layerHeight},isCurrent,name:projectExportStem()});if(isCurrent())download(file.data,file.name,file.type);},
 saveReprint(data){const document={format:'forma-cad',version:1,units:'mm',features:[...data.sources,{kind:'cadop',id:data.input.id,name:'再印刷用の補強リブ配置',spec:data.input,...data.result}],printProfile:{...getPrintProfile(),bed:data.input.bed,material:data.input.rib.material,nozzleDiameter:data.input.rib.nozzleDiameter,layerHeight:data.input.rib.layerHeight}};download(JSON.stringify(document),projectExportStem()+'-再印刷.forma.json','application/json');},
 async exportResult(result,input,plateIndex,isCurrent,client,prepareOnly=false){const parts=await prepareRibLayoutExport(result,{getName:bodyDisplayName,getColor:id=>meshes.has(id)?colorMeshSnapshot(meshes.get(id),id).color:'#a3a197',run:client.run.bind(client),isCurrent,plateIndex});const file=await packRibPlateFiles(parts,{name:projectExportStem(),printProfile:{...getPrintProfile(),material:input.rib.material,nozzleDiameter:input.rib.nozzleDiameter,layerHeight:input.rib.layerHeight},isCurrent});if(prepareOnly)return file;if(isCurrent())download(file.data,file.name,file.type);},
 deliverExport:file=>download(file.data,file.name,file.type),
 async apply(spec,result,editing,original,current){if(!current())throw Error('モデルが変更されました。');let next;if(editing){const index=original.indexOf(editing);if(index<0)throw Error('配置の工程がありません。');next=original.slice();next[index]={...editing,spec,...result};const sameGeometry=JSON.stringify(layoutGeometrySpec(editing.spec))===JSON.stringify(layoutGeometrySpec(spec))&&editing.outputs?.length===result.outputs?.length&&result.outputs.every((o,i)=>o.id===editing.outputs[i].id&&o.brep===editing.outputs[i].brep);if(index+1<next.length&&!sameGeometry)next=(await kernelClient.run(next,{type:'replay',before:original,start:index+1})).features;}else next=[...original,{kind:'cadop',id:spec.id,name:'補強リブ向け自動配置',spec,...result}];if(!current())throw Error('計算をキャンセルしました。');setProject(next);selected=null;stage='model';dropPreview();syncFields();renderTree();}
}));
}
function openRibAutoLayout(options={}){if(options.mode==='inPlace'){if(selectionBodyIds().length<1||selectionBodyIds().length>20){notify('その場で補強するソリッドを1～20個選択してください。');return;}openIndividualRib(options);return;}if(stage!=='model'||pendingExtrude||extrusionBusy||machiningBusy||moveTool?.active||document.querySelector('dialog[open]')){notify('編集中の操作を終了してから自動配置してください。');return;}bodyDisplay?.stopExploded();sectionControl?.cancel();printQuality?.close();getRibAutoLayout().open(null,selectionBodyIds(),options);}
const ribAutoLayoutButton=document.createElement('button');ribAutoLayoutButton.id='rib-auto-layout-tool';ribAutoLayoutButton.type='button';ribAutoLayoutButton.textContent='リブ向け自動配置';ribAutoLayoutButton.title='細長い部品を中央寄りにまとめ、共有壁を含めて印刷範囲内に配置';ribAutoLayoutButton.onclick=openRibAutoLayout;printLayoutButton.after(ribAutoLayoutButton);
function getReinforcementRib(){
 return reinforcementRibController??=appEditor('補強リブサポート',()=>import('./reinforcement-rib-dialog.js'),({createReinforcementRibDialog})=>createReinforcementRibDialog({
 viewState:newRibEditView(),onStart:clearRibEditingSelection,scene,meshes,kernel:new KernelClient(),getFeatures:()=>features,bodyName:bodyDisplayName,notify,canvas:renderer.domElement,camera,controls:ribViewportControls,getPrintProfile,openAutoLayout:openRibAutoLayout,
 fitPreview:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)controls.target.copy(center);controls.update();},
 deliverExport:file=>download(file.data,file.name,file.type),
 async prepareExport(result,spec,current,client){if(result.analysis.checks?.errors)throw Error('要修正の項目を直してから3MFを保存してください。');const parts=await prepareRibLayoutExport(result,{getName:bodyDisplayName,getColor:id=>meshes.has(id)?colorMeshSnapshot(meshes.get(id),id).color:'#a3a197',run:client.run.bind(client),isCurrent:current});const {packColor3mf}=await import('./color-3mf.js');const file=packColor3mf(parts,{printProfile:{...getPrintProfile(),bed:spec.bed,material:spec.material,nozzleDiameter:spec.nozzleDiameter,layerHeight:spec.layerHeight}});return {data:file.data,name:projectExportStem()+'-補強リブ.3mf',type:'model/3mf'};},
 async apply(spec,result,editing,original,current){
  if(!current())throw Error('モデルが変更されました。');
  let next;
  if(editing){
   const index=original.indexOf(editing);
   if(index<0)throw Error('編集する工程がありません。');
   next=original.slice();next[index]={...editing,spec,...result};
   const metadataOnly=ribGeometryKey(editing.spec)===ribGeometryKey(spec)&&editing.outputs?.length===result.outputs?.length&&result.outputs.every((o,i)=>o.id===editing.outputs[i].id&&o.brep===editing.outputs[i].brep);
   if(index+1<next.length&&!metadataOnly)next=(await kernelClient.run(next,{type:'replay',before:original,start:index+1})).features;
  }else next=[...original,{kind:'cadop',id:spec.id,name:'補強リブサポート',spec,...result}];
  if(!current())throw Error('計算をキャンセルしました。');
  setProject(next);selected=null;stage='model';dropPreview();syncFields();renderTree();
 }
}));
}
let ribContactCache=null;
const ribContactMenu=ribContactContext({scene,canvas:renderer.domElement,camera,notify,context:()=>{
 const active=ribAutoLayoutController?.current?.contactContext?.()||reinforcementRibController?.current?.contactContext?.();if(active)return active;if(stage!=='model'||extrusionBusy||machiningBusy||document.querySelector('dialog[open]'))return null;
 const objects=[...meshes.values()].filter(m=>m.visible);if(ribContactCache?.original===features&&objects.length===ribContactCache.objects.length&&objects.every((m,i)=>m===ribContactCache.objects[i]))return ribContactCache.state;
 const owners=new Map(objects.map(m=>{const f=selectedRibFeature(features,[m.userData.bodyId]);return [f?.id,f];}).filter(([id,f])=>id&&f.analysis)),original=features,contacts=[...owners.values()].flatMap(f=>ribHeightRows(f.analysis,f.spec,{layout:f.spec.type==='reinforcementRibLayout'}).flatMap(r=>r.contacts).filter(c=>meshes.get(c.target)?.visible).map(c=>({...c,ribFeatureId:f.id})));
 if(!contacts.length)return null;
 const change=(c,action)=>{const feature=owners.get(c.ribFeatureId);if(action.contacts?.some(r=>r.ribFeatureId!==c.ribFeatureId))throw Error('同じ補強設定の横つなぎを選んでください。');return ribContextAction({input:feature.spec,analysis:feature.analysis,history:original.slice(0,original.indexOf(feature)),selected:c,action});};
 const state={objects,contacts,pickAdd:(x,y)=>{for(const feature of owners.values()){const candidate=ribAddCandidate({history:original.slice(0,original.indexOf(feature)),input:feature.spec,analysis:feature.analysis,objects,camera,rect:renderer.domElement.getBoundingClientRect(),x,y,targets:contacts.filter(c=>c.ribFeatureId===feature.id).map(c=>c.target)});if(candidate){if(candidate.contact)candidate.contact.ribFeatureId=feature.id;return candidate;}}return null;},current:()=>features===original&&stage==='model'&&!machiningBusy&&!extrusionBusy&&!document.querySelector('dialog[open]')&&objects.every(m=>m.visible&&meshes.get(m.userData.bodyId)===m),origins:c=>{const f=owners.get(c.ribFeatureId);return ribColumnOrigins(f.spec,c,f.spec.type==='reinforcementRibLayout');},plan:change,change:async(c,action)=>{
  const feature=owners.get(c.ribFeatureId),index=original.indexOf(feature),spec=change(c,action).input;machiningBusy=true;
  try{const result=await kernelClient.run(original.slice(0,index),spec);if(result.analysis?.checks?.errors)throw Error('接続の検査で問題が見つかったため、元のモデルを保持しました。');let next=original.slice();next[index]={...feature,spec,...result};if(index+1<next.length)next=(await kernelClient.run(next,{type:'replay',before:original,start:index+1})).features;if(features!==original)throw Error('モデルが変わったため適用を中止しました。');setProject(next);syncFields();renderTree();notify(action.type==='restore'?'選んだ列を元に戻しました。':'横つなぎを変更しました。戻るで復元できます。');}finally{machiningBusy=false;}
 }};ribContactCache={original,objects,state};return state;
}});
const ribSupportEntry=createRibSupportEntry({individual:openIndividualRib,shared:()=>openRibAutoLayout({mode:'shared'}),layout:()=>openRibAutoLayout()});
function openReinforcementRib(){if(stage!=='model'||pendingExtrude||extrusionBusy||machiningBusy||moveTool?.active||document.querySelector('dialog[open]')){notify('編集中の操作を終了してから補強リブサポートを開いてください。');return;}ribSupportEntry.open();}
function openIndividualRib(options={}){
 if(stage!=='model'||pendingExtrude||extrusionBusy||machiningBusy||moveTool?.active||document.querySelector('dialog[open]')){
  notify('編集中の操作を終了してから補強リブサポートを開いてください。');return;
 }
 const id=selectedFace?.bodyId||selectedSurface?.bodyId||selectionBodyIds()[0]||selectedBody;
 bodyDisplay?.stopExploded();sectionControl?.cancel();printQuality?.close();
 getReinforcementRib().open(id,null,selectionBodyIds(),options);
}
const reinforcementRibButton=document.createElement('button');
reinforcementRibButton.id='reinforcement-rib-tool';reinforcementRibButton.type='button';
reinforcementRibButton.textContent='補強リブサポート';reinforcementRibButton.title='部品ごとの補強・共有壁・自動配置を選択';
reinforcementRibButton.dataset.overflowPriority='1';reinforcementRibButton.onclick=openReinforcementRib;
printLayoutButton.after(reinforcementRibButton);
$('cad-command').add(new Option('補強リブサポート','reinforcementRibSupport'));
const printSupportButton=document.createElement('button');printSupportButton.id='print-support-tool';printSupportButton.type='button';printSupportButton.textContent='連結リブサポート';printSupportButton.title='薄壁と横つなぎで支える連結リブサポートを別ボディで作成（従来の柱型も選択可）';printLayoutButton.after(printSupportButton);printSupportButton.onclick=()=>{if(stage!=='model'||pendingExtrude||extrusionBusy||moveTool?.active||document.querySelector('dialog[open]')){notify('編集中の操作を終了してください');return;}const face=supportSelectedFace(),ids=selectionBodyIds(),target=face?.bodyId||ids[0]||[...meshes.keys()][0];getPrintSupport().open(target,null,face?.normal[2]<=-.5?face:null,null,ids.length>1?ids:[]);};
document.addEventListener('click',event=>{if(printSupportController?.active&&event.target.closest('.toolbar,.command-toolbar')&&!event.target.closest('#print-support-tool'))printSupportController.close();},{capture:true});


function selectionPickerObstacles(){const rect=host.parentElement.getBoundingClientRect(),canvasRect=host.getBoundingClientRect(),obstacles=[...meshes.values()].map(mesh=>projectedBounds(mesh,camera,host.clientWidth,host.clientHeight)).filter(Boolean).map(r=>({kind:'model',left:r.left+canvasRect.left-rect.left,right:r.right+canvasRect.left-rect.left,top:r.top+canvasRect.top-rect.top,bottom:r.bottom+canvasRect.top-rect.top}));for(const element of host.parentElement.querySelectorAll('#snap-controls,.view-cube,#reference-plane-control,.navigation,#measurement,.viewport-title')){if(element.hidden)continue;const r=element.getBoundingClientRect();if(r.width&&r.height)obstacles.push({kind:'ui',left:r.left-rect.left,right:r.right-rect.left,top:r.top-rect.top,bottom:r.bottom-rect.top});}return obstacles;}
function previewSelectionCandidate(candidate){if(selectionCandidateHighlight){disposeObject(selectionCandidateHighlight);selectionCandidateHighlight=null;}if(!candidate)return;const hit=candidate.hit,mesh=['edge','vertex','midpoint','faceCenter'].includes(candidate.kind)?hit.mesh:hit.object;let geometry,material;if(['vertex','midpoint','faceCenter'].includes(candidate.kind)){geometry=new THREE.BufferGeometry().setFromPoints([hit.point]);material=roundPointMaterial({color:0xd7830b,size:14,sizeAttenuation:false,depthTest:false});selectionCandidateHighlight=new THREE.Points(geometry,material);}else if(candidate.kind==='edge'){geometry=new THREE.BufferGeometry().setFromPoints(((hit.curve||hit.arc||hit.circle)?.points||[hit.a.toArray(),hit.b.toArray()]).map(p=>new THREE.Vector3(...p)));material=new THREE.LineBasicMaterial({color:0xd7830b,depthTest:false});selectionCandidateHighlight=new THREE.Line(geometry,material);}else{if(candidate.kind==='body')geometry=mesh.geometry.clone();else{const group=cadFaceGroup(mesh.geometry,hit.faceIndex);if(group)geometry=cadFaceGeometry(mesh.geometry,group);else{const curved=cylindricalSelection(features,candidate.bodyId,mesh.geometry,hit.faceIndex,hit.point);try{geometry=curved?.geometry||regionFaceGeometry(planarFace(mesh.geometry,hit.faceIndex));}catch{geometry=new THREE.BufferGeometry().setFromPoints([hit.point]);}}}material=new THREE.MeshBasicMaterial({color:0xe49a2c,side:THREE.DoubleSide,transparent:true,opacity:.55,depthTest:false,depthWrite:false});selectionCandidateHighlight=new THREE.Mesh(geometry,material);}selectionCandidateHighlight.renderOrder=30;selectionCandidateHighlight.userData.displayBodyId=candidate.bodyId;scene.add(selectionCandidateHighlight);}
function focusSelectionCandidate(candidate){try{const focus=()=>fitSelectionCandidate(camera,candidate,{features,width:host.clientWidth,height:host.clientHeight,meshes:meshes.values()}),enabled=controls.enabled,target=bodyDisplay?bodyDisplay.withDisplay(focus):focus();if(target){resetViewControls(target,enabled);updateCameraDepth();$('view-label').textContent='対象側から全景';return true;}notify('対象の位置を表示できません');}catch(error){notify(appErrorMessage(error));}return false;}
function restoreSelectionCandidateView(view){const target=restoreSelectionView(camera,view);if(!target)return false;resetViewControls(target,controls.enabled);updateCameraDepth();$('view-label').textContent=view.label;return true;}
selectionPicker=createSelectionPicker({host,canvas:renderer.domElement,bodyName:bodyDisplayName,onFocus:focusSelectionCandidate,captureView:()=>captureSelectionView(camera,controls.target,$('view-label').textContent),restoreView:restoreSelectionCandidateView,canUse:()=>stage==='model'&&!sketch&&!pendingExtrude&&!holeActive&&!moveTool?.active&&!document.querySelector('dialog[open]')&&(!selectionPicker?.visible||selectionPicker.revision===features),getObstacles:selectionPickerObstacles,choose:c=>{if(!['vertex','midpoint','faceCenter'].includes(c.kind))patternCenter=null;if(['vertex','midpoint','faceCenter'].includes(c.kind))selectPatternCenter(c.hit.reference);else if(c.kind==='body')chooseBody(c.bodyId,false,false);else if(c.kind==='edge')chooseEdgeHit(c.hit,false,false);else chooseFace(c.hit);},preview:previewSelectionCandidate,isSelected:c=>['vertex','midpoint','faceCenter'].includes(c.kind)?patternCenter?.kind===c.hit.reference.kind&&selectedBody===c.bodyId&&patternCenter.point.every((v,i)=>Math.abs(v-c.hit.point.getComponent(i))<1e-5):c.kind==='body'?selectedBodies.has(c.bodyId):c.kind==='edge'?!!selectedEdge&&edgeCandidateKey({...selectedEdge,mesh:meshes.get(selectedEdge.bodyId),a:new THREE.Vector3(...selectedEdge.a),b:new THREE.Vector3(...selectedEdge.b)})===c.key:selectedFaces.some(f=>isFaceSelected([f],c.hit))});


function splineEditorState(){
 if(stage!=='sketch'||$('profile').value!=='spline'||document.querySelector('dialog[open]:not(#spline-simplify-dialog)')||deletingSketch||moveTool?.active)return null;
 const source=features.find(f=>f.id===selected);
 if(!sketch&&(!source||source.groupHidden))return null;
 return {key:selected||'drawing-spline',feature:current(),displayFeature:sketch?splineDisplayFeature:null,points:splinePoints,closed:splineClosed,closing:splineCloseHover,drawing:sketch,touched:draftTouched,busy:splineEditBusy};
}
function previewSplineEdit(){
 if(sketch){updateSplinePreview();return;}
 draftTouched=true;updatePreview();
 for(const line of sketchGroup.children)if(line.userData.featureId===selected)line.visible=false;
}
async function commitSplineEdit(before){
 if(sketch)return;
 const id=selected,revision=toolCancelRevision,isCurrent=()=>selected===id&&stage==='sketch'&&revision===toolCancelRevision;
 splineEditBusy=true;
 try{await applyHistoryEdit({isCurrent});const f=features.find(f=>f.id===selected);if(f)showMeasurement(f);return true;}
 catch(error){if(isCurrent()){splinePoints=clone(before.points);splineClosed=before.closed;splineTangents=clone(before.tangents||{});splineTangentLengths=clone(before.tangentLengths||{});draftTouched=before.touched;dropPreview();renderTree();$('error').textContent=appErrorMessage(error);$('status').textContent='変更できなかったため、元の曲線を保持しました';notify(appErrorMessage(error));}return false;}
 finally{splineEditBusy=false;}
}
function closeConnectedSpline(hit){
 if(!connectedSketch?.count||!connectedSketch.root||!splinePoints.length)return false;
 const a=screenPoint(connectedSketch.root),b=screenPoint(hit);
 if(Math.hypot(a.x-b.x,a.y-b.y)>11)return false;
 const root=[connectedSketch.root.dot(sketchBasis.u),connectedSketch.root.dot(sketchBasis.v)],last=splinePoints.at(-1);
 if(Math.hypot(last[0]-root[0],last[1]-root[1])<.1)return false;
 splinePoints.push(root);splineClosed=false;
 try{applyFeature();notify('曲線と直線の輪郭を閉じました。領域を選んで押し出せます');}catch(error){splinePoints.pop();notify(appErrorMessage(error));}
 return true;
}
function undoSplinePoint(){
 if(!sketch||$('profile').value!=='spline'||splineEditBusy||splineEditor?.dragging)return;
 splinePoints.pop();splineClosed=false;lastDrawPoint=null;updateSplinePreview();
 $('status').textContent=splinePoints.length+' 点を配置 · Backspaceで1点戻す / Enterで確定';
}
async function closeSpline(){
 if(splineEditBusy||splinePoints.length<3)return;
 const before={points:clone(splinePoints),closed:splineClosed,tangents:clone(splineTangents),tangentLengths:clone(splineTangentLengths),touched:draftTouched};
 try{
  if(!splineClosed&&!findRegions([{...current(),kind:'sketch',closed:true}]).length)throw Error('閉じた領域を作れるように、点を平面上に広げて配置してください');
  splineClosed=!splineClosed;lastDrawPoint=null;
  if(sketch){applyFeature();notify('閉じたスプラインを確定しました。領域を選んで押し出せます');}
  else{previewSplineEdit();await commitSplineEdit(before);}
 }catch(error){splineClosed=before.closed;notify(appErrorMessage(error));}
}
splineEditor=installSplineEditor({host,banner:$('sketch-banner'),sidebar:document.querySelector('.sketch-geometry-fields'),getState:splineEditorState,getControls:()=>controls,
 onAddEndpointPoint:(f,p)=>addEndpointPoint(f,worldPoint({...f,offset:planeCoordinates(f).offset},p)),
 project:(point,state)=>{const f=state.feature;return screenPoint(worldPoint({...f,offset:planeCoordinates(f).offset},point));},
 onSimplify:async result=>{const state=splineEditorState();if(!state||state.busy)return false;const before={points:clone(splinePoints),closed:splineClosed,tangents:clone(splineTangents),tangentLengths:clone(splineTangentLengths),touched:draftTouched};validateFeature(result.feature);splinePoints=clone(result.feature.points);splineTangents=clone(result.feature.tangents||{});splineTangentLengths=clone(result.feature.tangentLengths||{});lastDrawPoint=null;previewSplineEdit();const applied=state.drawing||await commitSplineEdit(before);splineEditor?.update();if(applied)notify('フィット点を '+result.before+'点から '+result.after+'点に整理しました');return applied;},onToggleDrawing:switchConnectedSketch,onUndo:undoSplinePoint,onClose:closeSpline,onCommit:commitSplineEdit,onInsert:insertion=>editSplinePoint({insertion}),onDelete:index=>editSplinePoint({index}),onTangent:editSplineTangent,onTangentMove:(end,event,snap)=>{const p=splineEventPoint(event);if(!p)return;const f=current(),origin=end==='start'?splinePoints[0]:splinePoints.at(-1),sign=end==='start'?1:-1,dx=(p[0]-origin[0])*sign,dy=(p[1]-origin[1])*sign,length=Math.hypot(dx,dy);if(length<.01)return;const result=snapSplineTangent({angle:Math.atan2(dy,dx)*180/Math.PI,feature:f,features,endpoint:origin,handle:p,project:point=>screenPoint(worldPoint({...f,offset:planeCoordinates(f).offset},point)),disabled:!snap||event.altKey});if(end==='start'&&connectedSketch)delete connectedSketch.autoStartAngle;splineTangents[end]=result.angle;splineTangentLengths[end]=Math.min(10000,length);lastDrawPoint=null;previewSplineEdit();return result;},
 onRestore:before=>{splinePoints=clone(before.points);splineClosed=before.closed;splineTangents=clone(before.tangents||{});splineTangentLengths=clone(before.tangentLengths||{});draftTouched=before.touched;if(sketch)updateSplinePreview();else{dropPreview();renderTree();if(draftTouched)previewSplineEdit();}},
 onMove:(index,event)=>{
  const point=splineEventPoint(event);if(!point)return;const f=current(),offset=planeCoordinates(f).offset,hit=worldPoint({...f,offset},point);
  if($('snap-enabled').checked){const snapped=point.map(x=>Math.round(x/gridStep)*gridStep),a=screenPoint(worldPoint({...f,offset},snapped)),b=screenPoint(hit);if(Math.hypot(a.x-b.x,a.y-b.y)<=6)point.splice(0,2,...snapped);}
  if(point.some(x=>!Number.isFinite(x)||Math.abs(x)>25000))return;
  splinePoints[index]=point;lastDrawPoint=null;previewSplineEdit();
 }
});

async function editSplinePoint({insertion,index}){
 const state=splineEditorState();if(!state||state.busy||splineEditor?.dragging)return;
 const before={points:clone(splinePoints),closed:splineClosed,tangents:clone(splineTangents),tangentLengths:clone(splineTangentLengths),touched:draftTouched};
 if(insertion){
  if(splinePoints.length>=200||!Number.isInteger(insertion.index)||insertion.index<1||insertion.index>splinePoints.length)return;
  if(insertion.point.some(x=>!Number.isFinite(x)||Math.abs(x)>25000)||splinePoints.some(p=>Math.hypot(p[0]-insertion.point[0],p[1]-insertion.point[1])<1e-7))return;
  splinePoints.splice(insertion.index,0,[...insertion.point]);
 }else{
  if(!Number.isInteger(index)||index<0||index>=splinePoints.length||!state.drawing&&splinePoints.length<=(splineClosed?3:2))return;
  splinePoints.splice(index,1);
 }
 lastDrawPoint=null;previewSplineEdit();splineEditor.update();
 const applied=state.drawing||await commitSplineEdit(before);
 if(applied){splineEditor.update();notify(insertion?'曲線の途中にフィット点を追加しました':'選んだフィット点を削除しました');}
}

function splineEventPoint(event){
 const f=current(),basis=basisFor(f),offset=planeCoordinates(f).offset,r=renderer.domElement.getBoundingClientRect(),ray=new THREE.Raycaster(),hit=new THREE.Vector3();
 ray.setFromCamera(new THREE.Vector2((event.clientX-r.left)/r.width*2-1,1-(event.clientY-r.top)/r.height*2),camera);
 if(!ray.ray.intersectPlane(new THREE.Plane(basis.n,-offset),hit))return null;
 const p=[hit.dot(basis.u),hit.dot(basis.v)];return p.every(x=>Number.isFinite(x)&&Math.abs(x)<=25000)?p:null;
}
async function editSplineTangent(end,angle,length){
 const state=splineEditorState();if(!state||state.busy||state.closed||state.points.length<2||splineEditor?.dragging||!['start','end'].includes(end)||angle!==null&&(!Number.isFinite(angle)||Math.abs(angle)>360)||length!==undefined&&length!==null&&(!Number.isFinite(length)||length<.01||length>10000))return;
 const before={points:clone(splinePoints),closed:splineClosed,tangents:clone(splineTangents),tangentLengths:clone(splineTangentLengths),touched:draftTouched};
 if(end==='start'&&connectedSketch)delete connectedSketch.autoStartAngle;if(angle===null){delete splineTangents[end];delete splineTangentLengths[end];}else{ splineTangents[end]=angle;if(length===null)delete splineTangentLengths[end];else if(length!==undefined)splineTangentLengths[end]=length;}
 lastDrawPoint=null;previewSplineEdit();if(!sketch)await commitSplineEdit(before);splineEditor.update();
}

selectionLibrary=installSelectionLibrary({scene,camera,canvas:renderer.domElement,host,kernel:kernelClient,getFeatures:()=>features,getNamedDimensions:()=>namedDimensions,
 createThumbnail:(data,{targets=[],features:thumbnailFeatures}={})=>captureSelectionThumbnail({renderer,data,features:thumbnailFeatures,meshes:targets.map(t=>meshes.get(t.id)).filter(Boolean)}),
 canUse:()=>!sketch&&!pendingExtrude&&!extrusionBusy&&!moveTool?.active&&!sketchMoveTool?.active&&stage!=='extrusion'&&!bodyDisplay?.exploded&&!document.querySelector('dialog[open]'),
 hasSelection:()=>selectedSketchSegments.size>0||selectionBodyIds().length>0||features.some(f=>f.id===selected&&f.kind==='sketch'),
 getSelection:()=>({sketches:selectedTemplateSketches(features,selectedSketchSegments,selected),targets:selectionBodyIds().map(id=>({id,name:bodyDisplayName(id)}))}),
 getOccupied:()=>{const bounds=[...meshes.values()].map(mesh=>new THREE.Box3().setFromObject(mesh));for(const f of features.filter(f=>f.kind==='sketch'&&!f.groupHidden)){const vertices=sketchTemplateVertices(f),box=new THREE.Box3();for(let i=0;i<vertices.length;i+=3)box.expandByPoint(new THREE.Vector3(vertices[i],vertices[i+1],vertices[i+2]));bounds.push(box);}return bounds.filter(b=>!b.isEmpty()).map(b=>({min:b.min.toArray(),max:b.max.toArray()}));},
 getGrid:()=>{const b=basisFor({plane:gridPlane});return {normal:b.n.toArray(),u:b.u.toArray(),v:b.v.toArray(),offset:0,enabled:$('snap-enabled').checked,step:gridStep};},getControls:()=>controls,
 onPrepare:()=>{selectionPicker?.close();finishSketch(false);dropPreview();stage='model';syncFields();},
 onApply:(added,original,dimensions)=>{if(features!==original)throw Error('モデルが変更されました。部品を読み込み直してください');const groups=new Map();let number=Math.max(0,...features.map(f=>f.groupNumber||0));const next=added.map(f=>{if(f.kind!=='sketch')return f;if(!groups.has(f.groupId))groups.set(f.groupId,++number);return {...f,groupNumber:groups.get(f.groupId)};});validateProject({format:'forma-cad',version:1,features:[...features,...next]});setProject([...features,...next],{dimensions});clearSketchSelection();clearBodySelection();selected=null;stage='model';draftTouched=false;syncFields();},
 fitPreview:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)controls.target.copy(center);controls.update();},download,notify
});

function machiningTrialContext(type,input,failed){
 const dialog=$('tools-dialog');
 if(!dialog.open||!dialog.contains(input)||$('cad-command').value!==type||$('cad-apply').disabled)return null;
 const original=features,editingId=editingShellId;
 const key={shell:'thickness',fillet:'radius',chamfer:'distance'}[type];
 let spec;try{spec=machiningSpec();}catch{return null;}
 if(!key||spec[key]!==failed[key])return null;
 const signature=JSON.stringify(spec);
 const index=editingId?original.findIndex(feature=>feature.id===editingId):-1;
 if(editingId&&index<0)return null;
 const isCurrent=()=>{
  if(features!==original||editingShellId!==editingId||!dialog.open||$('cad-command').value!==type||$('cad-apply').disabled)return false;
  try{return JSON.stringify(machiningSpec())===signature;}catch{return false;}
 };
 return {
  features:editingId?original.slice(0,index):original,spec,isCurrent,
  choose({value,result}){
   if(!isCurrent())return;
   input.value=String(value);
   dimensionBindings.delete(key);
   if(recoveredMachining)recoveredMachining.paused=false;
   cancelMachiningPreview(true);
   displayMachiningPreview(result,machiningSpec(),original,editingId);
   $('cad-error').textContent='';
   notify(value+' mm の検証済みプレビューを表示しました');
  }
 };
}

function restoreMachiningCommand(record){
 const spec=recoverableMachiningSpec(record);
 if(!spec)return;
 const body=id=>typeof id==='string'&&meshes.has(id);
 const vector=value=>Array.isArray(value)&&value.length===3&&value.every(Number.isFinite);
 if(spec.type==='revolve'){
  if(!vector(spec.origin)||!vector(spec.axisVector)||Math.hypot(...spec.axisVector)<1e-8)return;
  if(spec.sourceBody?!body(spec.sourceBody):!Array.isArray(spec.region?.outer))return;
  if(spec.operation!=='new'&&!body(spec.target))return;
 }else{
  if(!body(spec.target)||spec.targets?.some(id=>!body(id))||spec.edges?.some(edge=>!body(edge.bodyId)))return;
  if(spec.type==='shell'&&(!Array.isArray(spec.faces)||!spec.faces.length||spec.faces.some(face=>face.bodyId&&face.bodyId!==spec.target)))return;
 }
 editingShellId=null;
 chosenRegion=spec.type==='revolve'&&spec.region?clone(spec.region):null;
 $('cad-command').value=spec.type;
 renderCommand();
 recoveredMachining={spec:clone(spec),paused:true};
 if(spec.type==='revolve'){
  if(spec.sourceBody){
   $('revolve-kind').value='body';
   $('revolve-body').value=spec.sourceBody;
   $('revolve-kind').onchange();
   $('revolve-keep-source').checked=spec.keepSourceBody!==false;
  }
  revolveEdge={a:[...spec.origin],b:spec.origin.map((value,i)=>value+spec.axisVector[i])};
  $('revolve-axis').value='SELECTED';
  $('revolve-axis-status').textContent='記録した回転軸を復元済み';
  $('revolve-angle').value=String(spec.angle);
  $('revolve-direction').value=spec.direction||'片側';
  $('revolve-operation').value=spec.operation;
  if(body(spec.target))$('revolve-target').value=spec.target;
  revolvePicking='axis';
 }else{
  for(const key of Object.keys(schemas[spec.type]))if(spec[key]!==undefined)$('cad-'+key).value=spec[key];
   if(spec.type==='shell'){
    $('cad-shell-opening-recess').checked=spec.includeOpeningRecess===true;
    $('cad-shell-extrusion-only').checked=spec.extrusionOnly===true;
    syncShellExtrusionScope();
   }
 }
 const selection=spec.type==='shell'?spec.faces.length+'面の開口面':spec.type==='revolve'?'回転軸と対象':spec.edges?.length?spec.edges.length+'本の辺':spec.face?'選択した面':'加工対象';
 $('cad-help').textContent=selection+'と入力条件を復元しました。値を変更するか「実行」を押してください。';
 $('cad-error').textContent=record.error.message;
 openToolsDialog();
 workspaceImprovements?.failure.show(record.error,spec,features);
}

failureRecovery=installFailureRecovery({getFeatures:()=>features,getNamedDimensions:()=>namedDimensions,getDrawing:()=>drawingController?.getState(),getEditing:()=>{let feature=null;try{if(stage==='extrusion'&&!pendingExtrude)feature=current();}catch{}return {stage,selected,feature,bodyNames:Object.fromEntries([...meshes.keys()].map(id=>[id,bodyDisplayName(id)])),regions:selectedRegions.map(r=>clone(r)),faces:selectedFaces.map(f=>({bodyId:f.bodyId,point:f.point,normal:f.normal})),surface:selectedSurface?clone(selectedSurface):null};},notify,onRestore:async record=>{
 const restored=validateProject(record.document),dimensions=readNamedDimensions(record.document.namedDimensions);await prepareLegacyForUI(restored);projectDrafts?.leave();cancelAllTools();setProject(restored,{dimensions});loadDrawingState(readDrawingState(record.document.drawing));dimensionMeasure?.loadState(readMeasurementState(record.document.measurements));hiddenBodies.clear();for(const mesh of meshes.values())mesh.visible=true;selected=null;selectedFace=null;selectedSurface=null;chosenRegion=null;regionPayload=null;stage='model';draftTouched=false;
 attachProjectFile({name:'recovered-before-failure.forma.json',loaded:true});modified=true;
 const edit=record.editing,f=edit?.feature;
 if(edit?.support){syncFields();getPrintSupport().restoreFailure(record);}
 else if(recoverableMachiningSpec(record)){syncFields();restoreMachiningCommand(record);}
 else if(f?.kind==='extrusion'){stage='extrusion';selected=edit.selected&&features.some(x=>x.id===edit.selected)?edit.selected:null;selectedRegions=clone(edit.regions||[]);fillForm(f);draftTouched=true;dropPreview();setExtrusionAssessment('invalid','失敗した入力条件を復元しました。寸法を変更して確認してください');$('viewport-depth-error').textContent=record.error.message;}else syncFields();
 renderTree();fit();
}});
faceSelectionFeedback=createFaceSelectionFeedback({scene,host,getMeshes:()=>meshes,getFeatures:()=>features,getSelection:()=>selectedFaces,canUse:()=>stage==='model'&&!sketch&&!pendingExtrude&&!bodyDisplay?.exploded&&!document.querySelector('dialog[open]'),measurement:$('measurement')});
workspaceImprovements=installWorkspaceImprovements({
 getTrialContext:machiningTrialContext,
 getRetryContext(type){
  const model=features;
  if(type==='hole'&&holeActive&&holePlacement){
   return {current:()=>features===model&&holeActive&&!!holePlacement&&!holeJob,
    focus:()=>$('hole-diameter').focus(),preview:()=>runHole({previewOnly:true})};
  }
  if(type==='extrusion'&&stage==='extrusion'&&!pendingExtrude){
   const input=$('viewport-depth');
   return {current:()=>features===model&&stage==='extrusion'&&!pendingExtrude&&!extrusionBusy,
    focus:()=>{(input.disabled?$('viewport-combine'):input).focus();},preview:()=>{updatePreview(true);updateExtrusionOverlay();}};
  }
  if(!['shell','join','fillet','chamfer','pull','trimSurface','pipe','circular','enclose','coilJoint'].includes(type)||!$('tools-dialog').open||$('cad-command').value!==type)return null;
  const field={shell:'thickness',join:'other',fillet:'radius',chamfer:'distance',pull:'distance',pipe:'diameter'}[type];
  return {current:()=>features===model&&$('tools-dialog').open&&$('cad-command').value===type&&!$('cad-apply').disabled,
   focus:()=>($(field?'cad-'+field:'cad-target')??$('cad-fields').querySelector('input,select'))?.focus(),
   preview:()=>{if(recoveredMachining)recoveredMachining.paused=false;clearTimeout(machiningTimer);computeMachiningPreview({manual:true});}};
 },
 scene,host,meshes,canvas:renderer.domElement,getFeatures:()=>features,getBodyName:bodyDisplayName,
 applyHealthOperation:(original,spec,result,name)=>{if(features!==original)throw Error('モデルが変更されました。修正候補を作り直してください');setProject([...features,{kind:'cadop',id:spec.id,name,spec,...result}]);stage='model';selected=null;selectedFace=null;clearBodySelection();syncFields();},
 applyModelOperation:(original,spec,result)=>{if(features!==original)throw Error('モデルが変更されました。プレビューを作り直してください');setProject([...features,{kind:'cadop',id:spec.id,name:'サイズ変更 '+fmt(spec.factor*100)+'%'+(spec.keepWall?'・壁厚 '+fmt(spec.wall)+' mm':''),spec,...result}]);stage='model';selected=null;syncFields();$('fit').click();},
 fitModelToolBox:box=>{const center=fitSelectionBox(camera,box,host.clientWidth,host.clientHeight);if(center)resetViewControls(center,controls.enabled);},
 getSelectionState:()=>editingThread&&$('tools-dialog').open&&$('cad-command').value==='thread'
  ?{bodies:meshes.size,bodyIds:[editingThread.spec.target],faces:1,cylinder:true,threadSurface:true,
    names:{[editingThread.spec.target]:bodyDisplayName(editingThread.spec.target)}}
  :({sketchMoveSelection:!!activeSketchMoveReference(),bodies:meshes.size,selectableBodies:selectableSolidIds(meshes,2).length,sketches:visibleSketchFeatures().length,sketchSelection:selectedSketchSegments.size||Number(features.some(f=>f.id===selected&&f.kind==='sketch')),bodyIds:selectionBodyIds(),edges:selectedEdges.length,faces:selectedFaces.length||(selectedFace?1:0),cylinder:!!selectedSurface&&!selectedFace,threadSurface:!!selectedThreadSurface(),names:Object.fromEntries(selectionBodyIds().map(id=>[id,bodyDisplayName(id)]))}),
 notify,
 canOpen:()=>stage==='model'&&!pendingExtrude&&!extrusionBusy&&!sketch&&!document.querySelector('dialog[open]')&&!moveTool?.active&&$('section-panel')?.hidden!==false,
 canUse:()=>stage==='model'&&!pendingExtrude&&!sketch&&!moveTool?.active&&!bodyDisplay?.exploded&&!document.querySelector('dialog[open]')&&$('print-quality-panel')?.hidden!==false&&$('print-preflight-panel')?.hidden!==false&&$('print-dimensions-panel')?.hidden!==false,
 onOpen:()=>{bodyDisplay?.stopExploded();printQuality?.close();printDimensionsView?.close();},
 onChoose:id=>{const mesh=meshes.get(id);if(!mesh)return;if(!holeActive&&stage==='model'&&!document.querySelector('dialog[open]'))chooseBody(id,false,false);const center=fitSelectionBox(camera,new THREE.Box3().setFromObject(mesh),host.clientWidth,host.clientHeight);if(center)resetViewControls(center,controls.enabled);},
 onSelect:id=>{for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();selectFeature(id);},
 openDimensions:()=>printDimensionsView?.open(),openThin:()=>$('print-quality-toggle').click()
});

threadDisplayTool=createThreadDisplayTool({getFeatures:()=>features,kernel:kernelClient,canUse:()=>stage==='model'&&!sketch&&!pendingExtrude&&!extrusionBusy&&!moveTool?.active&&!document.querySelector('dialog[open]'),notify,apply:(next,original)=>{if(features!==original)return;const chosen=[...selectedBodies],showStats=$('body-complexity-panel')?.hidden===false;setProject(next);if(chosen.length)commitBodySelection(new Set(chosen.filter(id=>meshes.has(id))));if(showStats)workspaceImprovements.complexity.open();}});

// Eligibility is resolved once per selection, never in the render loop's geometry path.
let extrudeShortcutCache=null,sketchExtrudeShortcutCache=null;
function regionShortcutPoint(region){
 const geometry=regionFaceGeometry(region),positions=geometry.getAttribute('position'),indices=geometry.index,a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();let area=-1,point=null;
 try{for(let i=0;i<(indices?.count||positions.count);i+=3){a.fromBufferAttribute(positions,indices?indices.getX(i):i);b.fromBufferAttribute(positions,indices?indices.getX(i+1):i+1);c.fromBufferAttribute(positions,indices?indices.getX(i+2):i+2);const value=b.clone().sub(a).cross(c.clone().sub(a)).lengthSq();if(value>area){area=value;point=a.clone().add(b).add(c).multiplyScalar(1/3).toArray();}}return point;}finally{geometry.dispose();}
}
function selectedExtrudeShortcuts(){
 if(stage==='sketch'&&!pendingExtrude&&!extrusionBusy&&!moveTool?.active&&!deletingSketch&&!document.querySelector('dialog[open]')){
  const session=sketchSession(),key=session?.groupId??session?.groupNumber??session?.id??null;
  const partitions=sketchOverlapCache?.features===features?sketchOverlapCache.regions:null;
  if(!sketchExtrudeShortcutCache||sketchExtrudeShortcutCache.features!==features||sketchExtrudeShortcutCache.regions!==regionList||sketchExtrudeShortcutCache.partitions!==partitions||sketchExtrudeShortcutCache.key!==key){
   const partitionedRegionIds=new Set(partitions?.map(region=>region.overlapSource.id));
   const selections=sketchExtrudeRegions(features,regionList,session).map(region=>{
    const point=regionShortcutPoint(region);
    return point?{point,count:1,bodyIds:[],sketchRegion:region,sketchHasPartitions:partitionedRegionIds.has(region.id),label:'閉じたスケッチ領域を押し出す'}:null;
   }).filter(Boolean);
   sketchExtrudeShortcutCache={features,regions:regionList,partitions,key,selections};
  }
  return sketchExtrudeShortcutCache.selections;
 }
 const selection=selectedExtrudeShortcut();return selection?[selection]:[];
}
function selectedExtrudeShortcut(){
 if(faceMirrorEditing||perpendicularSketchTool?.active)return null;
 if(stage!=='model'||sketch||pendingExtrude||extrusionBusy||moveTool?.active||selectedBodies.size||selectedEdges.length||patternCenter||bodyDisplay?.exploded||document.querySelector('dialog[open]'))return null;
 const cached=extrudeShortcutCache;
 if(!cached||cached.faces!==selectedFaces||cached.region!==chosenRegion||cached.features!==features||cached.anchor!==regionExtrudeAnchor){
  let selection=null;
  if(selectedFaces.length){
   const planes=selectedFaces.map(selectionFacePlane);
   if(planes.every(plane=>plane?.outer?.length>=3))selection={point:selectedFaces.at(-1).point,count:selectedFaces.length,bodyIds:selectedFaces.map(face=>face.bodyId)};
    if(selection&&planes.length===1)selection.rim=rimBand(planes[0],selection.point);
  }else if(chosenRegion?.outer?.length>=3){
   let point=regionExtrudeAnchor?.id===chosenRegion.id?regionExtrudeAnchor.point:null;
   if(!point){
    point=regionShortcutPoint(chosenRegion);
   }
   if(point)selection={point,count:selectedRegions.length||1,bodyIds:chosenRegion.bodyId?[chosenRegion.bodyId]:[],
    ...(!chosenRegion.bodyId&&!chosenRegion.cadFace?{sketchRegions:selectedRegions.length?selectedRegions:[chosenRegion]}:{})};
  }
  extrudeShortcutCache={faces:selectedFaces,region:chosenRegion,features,anchor:regionExtrudeAnchor,selection};
 }
 const selection=extrudeShortcutCache.selection;
 return selection&&selection.bodyIds.every(id=>meshes.get(id)?.visible)?selection:null;
}
let rimHoverMesh=null;
function highlightRim(band){
 if(rimHoverMesh){disposeObject(rimHoverMesh);rimHoverMesh=null;requestViewportRender();}
 if(!band)return;
 rimHoverMesh=new THREE.Mesh(regionFaceGeometry(band),new THREE.MeshBasicMaterial({color:0xff8100,side:THREE.DoubleSide,transparent:true,opacity:.95,depthTest:false,depthWrite:false}));
 rimHoverMesh.renderOrder=1200;rimHoverMesh.raycast=()=>{};scene.add(rimHoverMesh);requestViewportRender();
}
function extrudeRim(shortcut){
 const band=shortcut.rim;
 if(!band||band.bodyId!==selectedFace?.bodyId)return;
 selectionPicker?.close({force:true});closeSolidFaceMenu();clearFaceSelection();
 selectedSurface=null;selectedRegions=[band];selectedFace=chosenRegion=band;
 host.dataset.selectedRegionCount='1';pendingOperation='join';
 beginExtrusion('solid',{preserveView:true});
 $('status').textContent='一辺押出　長さ '+fmt(band.rimLength)+' × 板厚 '+fmt(band.rimWidth)+' mm　押し出す距離を指定してください。';
}
function openFaceExtrusionShortcut(shortcut=selectedExtrudeShortcut()){
 if(!shortcut)return false;
 if(shortcut.sketchRegion)chooseRegion(shortcut.sketchRegion,false,new THREE.Vector3(...shortcut.point));
 selectionPicker?.close({force:true});closeSolidFaceMenu();pendingOperation='new';beginExtrusion('solid',{preserveView:true});
 return stage==='extrusion'&&!pendingExtrude;
}
async function openSketchSourceExtrusion(shortcut,{unextrudedOnly=false}={}){
 const regions=[...new Map((shortcut.sketchRegion?[shortcut.sketchRegion]:shortcut.sketchRegions||[])
  .map(region=>region.overlapSource||region).map(region=>[region.id,region])).values()];
 if(!regions.length)return false;
 const original=features;
 selectionPicker?.close({force:true});closeSolidFaceMenu();
 for(const [index,region] of regions.entries())await chooseRegion(region,index>0,new THREE.Vector3(...shortcut.point));
 if(features!==original||chosenRegion?.id!==regions.at(-1).id)return false;
 pendingOperation='new';await beginExtrusion('solid',{preserveView:true});
 if(features!==original||stage!=='extrusion'||pendingExtrude||chosenRegion?.id!==regions.at(-1).id)return false;
 if(unextrudedOnly){
  $('overlap-only').checked=false;$('unextruded-only').checked=availableTargets().length>0;applyPreviousUnextrudedSettings();
  extrusionManualOperation=true;syncFields();
  $('status').textContent=availableTargets().length?'未押し出しの部分だけを選択しました。距離と操作を指定してください':'既存ソリッドがないため、スケッチ領域全体を押し出します。距離を指定してください';
 }
 return true;
}
function selectedBoundaryFillSource(){const ids=selectedSketchSegments.size?[...selectedSketchSegments.keys()]:[selected],items=features.filter(f=>ids.includes(f.id)&&f.kind==='sketch'&&!f.groupHidden&&!f.construction&&!f.textOutline&&!f.closed&&['line','polyline','spline'].includes(f.profile));if(!items.length||items.some(f=>f.groupId!==items[0].groupId))return null;return items[0];}
const boundaryInfoKernel=new KernelClient();let boundaryInfoRevision=null,boundaryInfoData=new Map(),boundaryInfoPending=null;
async function prepareBoundaryInfo(original){if(boundaryInfoRevision!==original){boundaryInfoRevision=original;boundaryInfoData=new Map();boundaryInfoPending=null;}if(!boundaryInfoPending){boundaryInfoPending=boundaryInfoKernel.run(original,{type:'solidBoundaryInfo'}).then(result=>{if(boundaryInfoRevision===original)boundaryInfoData=new Map(result.bodies.map(b=>[b.id,b]));}).catch(error=>{if(boundaryInfoRevision===original)boundaryInfoPending=null;throw error;});}await boundaryInfoPending;}
function currentBoundaryData(f){const b=basisFor(f),offset=planeCoordinates(f).offset;return [...meshes.values()].filter(m=>m.visible).map(mesh=>{const bodyId=mesh.userData.bodyId,box=new THREE.Box3().setFromBufferAttribute(cadPosition(mesh.geometry)),info=boundaryInfoRevision===features&&boundaryInfoData.get(bodyId)||{id:bodyId,bounds:[box.min.toArray(),box.max.toArray()],topology:''};return {bodyId,info,segments:sketchBoundarySnap.segments([mesh],b,offset),curves:solidBoundaryCircleHints(features,bodyId,mesh.children[0]?.geometry,b,offset,info.circles||[])};});}
solidBoundaryFill=createSolidBoundaryFill({host,scene,camera,canvas:renderer.domElement,prepareBoundaries:prepareBoundaryInfo,getSelectedLinked:()=>features.filter(f=>f.solidBoundaryLink&&(selectedSketchSegments.size?selectedSketchSegments.has(f.id):f.id===selected)),onToggleFollow:async(ids,enabled)=>{const original=features,next=setSolidBoundaryFollowing(original,ids,enabled),start=next.findIndex((f,i)=>f!==original[i]);const result=await boundaryInfoKernel.run(next,{type:'replay',before:original,start});if(features!==original)throw Error('モデルが変わりました。切り替えをやり直してください');await checkDesignChange(result.features);setProject(result.features);clearSketchSelection();selected=null;stage='model';draftTouched=false;syncFields();notify('ソリッド境界への追従を'+(enabled?'ON':'OFF')+'にしました');},getFeatures:()=>features,getGroupId:()=>activeSketchGroup,isEnabled:()=>$('solid-boundary-fill-toggle').checked,isDrawing:()=>sketch&&stage==='sketch'&&!selected&&$('profile').value==='line',getSelectedSource:selectedBoundaryFillSource,canSelect:()=>['model','sketch'].includes(stage)&&!sketch&&!pendingExtrude&&!extrusionBusy&&!moveTool?.active&&!sketchMoveTool?.active&&!sketchVertexRotation?.active&&!sketchConstraintsController?.active&&!sketchConnectionsView?.repairing&&!holeActive&&!document.querySelector('dialog[open]'),
 onStart:()=>{finishSketch(false);dropPreview();selectionPicker?.close();workspaceImprovements?.beforeModelChange();clearSketchSelection();selected=null;stage='model';draftTouched=false;syncFields();$('measurement').hidden=true;sketchConstraintsController?.selectionChanged();},
 onApply:(original,added)=>{if(features!==original)throw Error('モデルが変わりました。囲みを開き直してください');setProject([...features,...added]);clearSketchSelection();selected=null;stage='model';draftTouched=false;syncFields();notify('選んだ囲みのソリッド境界をスケッチ線として追加しました');},
 notify,getBoundaries:currentBoundaryData});
const sketchGapKernel=new KernelClient();
sketchConnectionsView=createSketchConnectionsView({scene,host,camera,canvas:renderer.domElement,getFeatures:()=>features,getObjects:()=>sketchGroup.children,getOccluders:()=>[...meshes.values()],isVisible:()=>sketchGroup.visible&&!solidBoundaryFill?.active&&!dimensionMeasure?.active&&['model','sketch'].includes(stage)&&!pendingExtrude&&!extrusionBusy&&!holeActive&&!moveTool?.active&&!sketchMoveTool?.active&&!sketchVertexRotation?.active&&!sketchConstraintsController?.active&&!document.querySelector('dialog[open]')&&!(stage==='sketch'&&selected&&draftTouched),
 onRepairStart:()=>{dimensionMeasure?.close();workspaceImprovements?.beforeModelChange();selectionPicker?.close();closeSketchMirrorChoices();finishSketch(false);dropPreview();clearSketchSelection();selected=null;stage='model';draftTouched=false;syncFields();$('measurement').hidden=true;sketchConstraintsController?.selectionChanged();},
 onRepairCancelWork:()=>sketchGapKernel.reset(),
 onRepairApply:async(original,next,isCurrent)=>{const start=earliestSketchChange(original,next);if(start<next.length&&next.slice(start+1).some(f=>['cadop','extrusion'].includes(f.kind))){const result=await sketchGapKernel.run(next,{type:'replay',before:original,start});if(!isCurrent())throw Error('モデルが変更されました。隙間を調べ直してください');next=result.features;}if(!isCurrent())throw Error('隙間の修正を中止しました');await checkDesignChange(next,namedDimensions,isCurrent);setProject(next);selected=null;stage='model';draftTouched=false;clearSketchSelection();syncFields();notify('端点の隙間を修正しました。元に戻すで取り消せます');}
});
offsetExtrusionDialog=onFirstOpen(()=>createOffsetExtrusionDialog({getFeatures:()=>features,notify,scene,camera,canvas:renderer.domElement,host,
 getGrid:()=>({enabled:$('snap-enabled').checked,grids:[{object:sketchGrid,step:Number(host.dataset.sketchGridDisplayStep)||gridStep},{object:grid,step:Number(host.dataset.gridDisplayStep)||gridStep}].filter(entry=>entry.object)}),
 getRegions:shortcut=>shortcut.sketchRegion?[shortcut.sketchRegion]:shortcut.sketchRegions?.length?shortcut.sketchRegions:selectedFaces.length?selectedFaces.map(selectionFacePlane).filter(Boolean):[chosenRegion||selectedFace].filter(Boolean),
 getObjects:()=>{const objects=[...meshes.values()];for(const group of [sketchGroup,regionGroup])group.traverseVisible(object=>{if(object.geometry&&!object.userData.planeId&&!object.userData.constructionPlane)objects.push(object);});return objects;},
 onApply:async(shortcut,distance,{hasHoles=false}={})=>{
 const original=features;
 if(shortcut.sketchRegion)await chooseRegion(shortcut.sketchRegion,false,new THREE.Vector3(...shortcut.point));
 selectionPicker?.close({force:true});closeSolidFaceMenu();pendingOperation='new';await beginExtrusion('solid',{preserveView:true});
 if(features!==original||stage!=='extrusion'||pendingExtrude)return false;
 profileOffsetActive=true;profileOffsetDistance=distance;$('name').value='OS押出';$('cap-holes').checked=true;if(hasHoles)$('operation').value='new';extrusionDefaultOperation=$('operation').value;extrusionManualOperation=false;
 scheduleAutoCut();syncFields();$('status').textContent='OS距離 '+fmt(distance)+' mm の輪郭で押し出します。重なるソリッドがあれば自動で切り取ります';return true;
}}));
 faceExtrudeShortcut=createFaceExtrudeShortcut({host,canvas:renderer.domElement,camera,getSelections:selectedExtrudeShortcuts,onExtrude:openFaceExtrusionShortcut,onRim:extrudeRim,onRimHover:highlightRim,onOffset:shortcut=>offsetExtrusionDialog.open(shortcut),
  onWholeSketch:shortcut=>backgroundUI(()=>openSketchSourceExtrusion(shortcut)),
  onUnextruded:shortcut=>backgroundUI(()=>openSketchSourceExtrusion(shortcut,{unextrudedOnly:true})),
  getSketchObjects:()=>sketchGroup.visible?sketchGroup.children:[],
 onDragStart:(event,owner,start,selection)=>openFaceExtrusionShortcut(selection)&&startExtrusionDrag(event,{owner,start,depth:0,dragged:true}),
 onDragMove:moveExtrusionDrag,onDragEnd:endExtrusionDrag
});

// Text becomes ordinary closed sketch contours, so every existing extrusion mode applies.
function stopTextEditingScene(){if(!textEditingScene)return;const session=textEditingScene;textEditingScene=null;modelGroup.visible=session.modelVisible;regionGroup.visible=session.regionsVisible;for(const [object,visible] of session.sketches)object.visible=visible;if(session.group)disposeObject(session.group);}
function startTextEditingScene(edit){if(!edit)return;const group=textGroup(features,edit.id);if(!group)return;const ids=new Set(group.sketches.map(f=>f.id));textEditingScene={modelVisible:modelGroup.visible,regionsVisible:regionGroup.visible,sketches:sketchGroup.children.filter(object=>ids.has(object.userData.featureId)).map(object=>[object,object.visible]),meshes:null,group:null};for(const [object]of textEditingScene.sketches)object.visible=false;regionGroup.visible=false;
 if(group.extrusions.length){try{const first=features.findIndex(f=>f.id===group.extrusions[0].id),generated=rebuild(features.slice(0,first)),preview=new THREE.Group(),temporary=new Map();for(const [id,brush]of generated){const mesh=new THREE.Mesh(brush.geometry,new THREE.MeshStandardMaterial({color:meshes.get(id)?.material.color||0xa3a197,metalness:0,roughness:.8}));mesh.userData.bodyId=id;mesh.visible=!hiddenBodies.has(id);preview.add(mesh);temporary.set(id,mesh);}textEditingScene.group=preview;textEditingScene.meshes=temporary;modelGroup.visible=false;scene.add(preview);}catch(error){stopTextEditingScene();throw error;}}
}
async function openTextEdit(key){if(extrusionBusy||document.querySelector('dialog[open]')||moveTool?.active)return;const group=textGroup(features,key);if(!group)return;const edit=textEditSettings(group),original=features;if(group.extrusions.length){const first=features.findIndex(f=>f.id===group.extrusions[0].id);await prepareLegacyForUI(features.slice(0,first));if(features!==original)return;}sketchMoveTool?.cancel();selectionPicker?.close();closeSolidFaceMenu();finishSketch(false);dropPreview();clearEdgeSelection();clearFaceSelection();selected=null;chosenRegion=null;selectedRegions=[];stage='model';pendingExtrude=false;syncFields();textSketchController.open(edit.placement,{edit});}
textSketchController=appEditor('文字',()=>import('./text-sketch-dialog.js'),({createTextSketchDialog})=>createTextSketchDialog({scene,camera,canvas:renderer.domElement,host,getFeatures:()=>features,getMeshes:()=>[...(textEditingScene?.meshes||meshes).values()],getBodyName:bodyDisplayName,getControls:()=>controls,getSnap:()=>({enabled:$('snap-enabled').checked,step:Number(host.dataset.sketchGridDisplayStep)||gridStep}),onOpen:startTextEditingScene,onClose:stopTextEditingScene,notify,
 onApply:async(batch,{original,extrude,editing,isCurrent,onProgress})=>{
  if(editing){if(features!==original||!isCurrent())throw Error('モデルが変更されました');const plan=planTextEdit(original,editing.id,batch);for(const sketch of plan.sketches)validateFeature(sketch);const result=plan.hasExtrusions?await kernelClient.run(plan.features,{type:'replay',before:plan.before,start:plan.start},{onProgress}):{features:plan.features};if(features!==original||!isCurrent())throw Error('更新をキャンセルしました');await checkDesignChange(result.features,namedDimensions,isCurrent);setProject(result.features,{keepTextEditor:true});finishSketch(false);dropPreview();selected=null;stage='model';pendingExtrude=false;draftTouched=false;activeSketchGroup=plan.sketches[0].groupId;editingSketchGroup=null;await awaitRegionDisplay();if(!isCurrent())return;selectedRegions=plan.hasExtrusions?[]:await textSketchRegions(plan.sketches);chosenRegion=selectedRegions.at(-1)||null;host.dataset.selectedRegionCount=String(selectedRegions.length);syncFields();renderTree();if(extrude&&!plan.hasExtrusions){pendingOperation='new';await beginExtrusion('solid');}else notify('文字'+(plan.hasExtrusions?'と後続の加工':'')+'を更新しました');textSketchController.close();return;}
  if(features!==original||!isCurrent())throw Error('モデルが変更されました');const groupNumber=Math.max(0,...features.map(f=>f.groupNumber||0))+1;batch=batch.map(f=>({...f,groupNumber,groupHidden:false}));for(const f of batch)validateFeature(f);
  const regions=await textSketchRegions(batch);if(features!==original||!isCurrent())throw Error('モデルが変更されました');setProject([...features,...batch],{keepTextEditor:true});await awaitRegionDisplay();if(!isCurrent())return;finishSketch(false);dropPreview();selected=null;stage='model';pendingExtrude=false;draftTouched=false;activeSketchGroup=batch[0].groupId;editingSketchGroup=null;
  clearEdgeSelection();selectedRegions=regions;chosenRegion=regions.at(-1);selectedFace=null;host.dataset.selectedRegionCount=String(regions.length);syncFields();renderTree();
  if(extrude){pendingOperation='new';await beginExtrusion('solid');}else{notify('文字をスケッチに配置しました。押し出しアイコンで文字全体を押し出せます');}textSketchController.close();
 }
}));
const textSketchButton=document.createElement('button');textSketchButton.id='new-text';textSketchButton.type='button';textSketchButton.title='日本語・英数字を配置して押し出し／彫り込み';textSketchButton.innerHTML='<span aria-hidden="true" style="font-weight:700;font-size:25px">A</span>文字';$('new-spline').after(textSketchButton);
textSketchButton.onclick=()=>{
 if(extrusionBusy||document.querySelector('dialog[open]'))return;
 const face=selectedFace?.outer?selectedFace:stage==='sketch'?(pendingDrawingFace||sketchWorkingFace):null,session=stage==='sketch'?sketchSession():null,ref=face||session||(stage==='sketch'?current():{plane:gridPlane,x:0,y:0,z:0}),b=basisFor(ref),offset=face?face.offset:planeCoordinates(ref).offset;
 const point=face?.point?new THREE.Vector3(...face.point):null,placement={plane:ref.plane||'CUSTOM',frame:{u:b.u.toArray(),v:b.v.toArray(),n:b.n.toArray()},offset,u:point?point.dot(b.u):0,v:point?point.dot(b.v):0,label:face?'選択した面':ref.plane==='CUSTOM'?'任意平面':ref.plane};if(face?.bodyId){placement.bodyId=face.bodyId;placement.face=faceInFrame(face,placement.frame);}
 sketchMoveTool?.cancel();selectionPicker?.close();closeSolidFaceMenu();finishSketch(false);dropPreview();textSketchController.open(placement);
};

// Number shortcuts share the existing sketch group editing and drawing workflow.
sketchNumberTabs=createSketchNumberTabs({anchor:document.querySelector('.viewport-title'),onSelect:switchSketchNumber});syncSketchNumberTabs();

const sketchBanner=$('sketch-banner'),sketchViewport=host.parentElement;
const sketchBannerHelp=installSketchDrawingHelp(sketchBanner,$('sketch-draw-instruction'));
const sketchSettingsPanel=installSketchDrawingSettings(sketchBanner,[
 ...snapSettings.controls,
 [solidBoundaryFillLabel,'ソリッド境界で自動的に囲む'],
 [lineAngleSnapLabel,'角度吸着'],
 [sketchBanner.querySelector('.continuous-label'),'連続線'],
 [autoTangentLabel,'接線の引き継ぎ'],
 [channelDirection,'コの字の開く向き'],
]);
sketchSettingsPanel.append(snapSettings.open);
sketchBannerPlacement=createSketchBannerPlacement({
 banner:sketchBanner,host,camera,
 header:[sketchViewport.querySelector('.viewport-title'),$('sketch-number-tabs'),$('snap-controls')],
 right:[sketchViewport.querySelector('.view-cube'),$('reference-plane-control')],
 bottom:[measurementNavigation,sketchViewport.querySelector('.view-help')],
 dimensions:[
  {panel:$('sketch-dimensions'),elements:[...$('sketch-dimensions').querySelectorAll('.sketch-dim-field')]},
  ...['circle-dimensions','polygon-dimensions'].map(id=>({panel:$(id),elements:[$(id)]})),
 ],
});
function updateSketchBannerPlacement(){
 if(sketch){
  inferenceView.paint();
  const profile=$('profile').value;
  const tool=channelMode?'channel':polygonMode?'polygon':profile==='rect'&&centerRectangle?'centerRect':profile;
  sketchBannerHelp.update({tool,started:profile==='spline'?splinePoints.length>0:!!firstPoint,connected:!!connectedSketch,arc:!!arcDrag?.moved});
 }
 sketchBannerPlacement?.update(sketch?sketchBannerDrawing:null,!!(sketchPan||shiftOrbit));
}
function sketchBannerDrawing(){
 const objects=preview?.geometry?[preview]:[...(preview?.children||[])];
 if(splinePreview)objects.push(splinePreview);
 return {points:[firstPoint,sketchBannerPoint].filter(Boolean),objects};
}


const dimensionReplayClient=new KernelClient();
const namedDimensionTools={
 anchor:document.querySelector('.navigation'),
 getValues:()=>namedDimensions,getRules:dimensionRules,getFeatures:()=>features,
 canOpen:()=>stage==='model'&&!extrusionBusy&&!document.querySelector('dialog[open]'),
 notify,
 async onApply(values,isCurrent,rules=dimensionRules()){
  values=resolveDimensionRules(values,rules);const before=features,previous=namedDimensions;
  if(JSON.stringify(values)===JSON.stringify(previous)&&JSON.stringify(rules)===JSON.stringify(dimensionRules()))return;
  const {next,start}=planNamedDimensionChange(before,previous,values);
  for(const feature of next.slice(start))validateFeature(feature);
  const result=start<next.length?await dimensionReplayClient.run(next,{type:'replay',before,start,repairDimensions:values}):{features:next};
  if(features!==before||namedDimensions!==previous||!isCurrent())throw Error('寸法の変更を中止しました');
  await prepareLegacyForUI(result.features);
  if(!isCurrent())throw Error('寸法の変更を中止しました');
  await checkDesignChange(result.features,values,isCurrent);setProject(result.features,{dimensions:values,rules});
  stage='model';selected=null;syncFields();
  notify(start<next.length?'名前付き寸法と関連工程を更新しました':'名前付き寸法を保存しました');
 }
};
installNamedDimensionsView(namedDimensionTools);
$('named-dimensions-dialog').addEventListener('close',()=>dimensionReplayClient.reset());
projectDrafts=installProjectDrafts({
 anchor:$('project-save-state'),inOtherTab:id=>projectTabs?.ownsDraft(id),
 notify,
 getSnapshot:()=>modified&&!practiceDocument?{
  name:projectFileName,compressed:projectFileCompressed,
  document:{format:'forma-cad',version:1,units:'mm',...revisionFields(),...savedTimes(features),features,namedDimensions,...projectSessionFields(publicSculpt?.draft,{chat:!publicSculpt}),
   drawing:drawingController?.getState()||null,measurements:dimensionMeasure?.getState()||null}
 }:null,
 async restore(entry,text,isCurrent){
  const original=features;
  const data=await readProjectDocument(text);
  if(features!==original||!isCurrent())throw Error('復元を中止しました');
  projectDrafts.leave(entry.id);
  cancelAllTools();
  sectionControl?.reset();
  setProject(data.next,{inheritConstraints:false,dimensions:data.dimensions,progressive:data.progressive||'dense'});
  loadDrawingState(data.drawingData);
  dimensionMeasure?.loadState(data.measurementData);
  hiddenBodies.clear();for(const mesh of meshes.values())mesh.visible=true;
  attachProjectFile({name:entry.name,compressed:!!entry.compressed,designRevision:data.designRevision??null});
   publicSculpt?.restore(data.sculptDraft);restoreProjectSession(data.projectSessionData);
  modified=true;syncFields();renderTree();fit();
 }
});

favoriteCommandsController=installFavoriteCommands({bar:document.querySelector('.command-toolbar'),notify});

// The chat build installs its existing workspace-aware sculpt entry instead.
if(typeof FORMA_CHAT_BUILD==='undefined'||!FORMA_CHAT_BUILD)publicSculpt=installPublicSculpt({
 anchor:document.querySelector('.command-toolbar'),notify,
 capture(){return {reference:features,dimensions:namedDimensions,revision:projectDocumentRevision,ready:stage==='model'&&!extrusionBusy&&!pendingExtrude&&!projectSaving&&!projectFileTarget.busy&&!document.querySelector('dialog[open]'),document:{features:clone(features),namedDimensions:clone(namedDimensions)},context:{bodies:availableTargets().filter(b=>meshes.has(b.id)).map(b=>({id:b.id,name:b.name})),selected:selectionBodyIds()}};},
 isCurrent(snapshot){return features===snapshot.reference&&namedDimensions===snapshot.dimensions&&snapshot.revision===projectDocumentRevision&&stage==='model'&&!extrusionBusy&&!pendingExtrude&&!document.querySelector('dialog[open]:not(#forma-sculpt):not(#forma-manual)');},
 run:(features,spec)=>kernelClient.run(features,spec,{foreground:true}),cancel:()=>kernelClient.reset(),
 modified(){modified=true;renderProjectSaveStatus();},
 async commit(next,snapshot,isActive){const current=()=>this.isCurrent(snapshot)&&isActive();if(!current())throw Error('モデルが変更されたため確定を中止しました。');await prepareLegacyForUI(next);if(!current())throw Error('モデルが変更されたため確定を中止しました。');await checkDesignChange(next,readNamedDimensions(snapshot.dimensions),current);setProject(next,{dimensions:readNamedDimensions(snapshot.dimensions)});stage='model';selected=null;clearEdgeSelection();updateTargets();syncFields();renderTree();fit();notify('スカルプトを確定しました。「戻す」で取り消せます。');}
});

installWorkspaceHub({anchor:document.querySelector('.command-toolbar'),source:()=>features,notify,
 async document(){return {format:'forma-cad',version:1,units:'mm',features,namedDimensions,drawing:drawingController?.getState()||null,measurements:dimensionMeasure?.getState()||null,...projectSessionFields(publicSculpt?.draft,{chat:!publicSculpt}),...(!publicSculpt&&typeof getRecoveryChatProject==='function'?getRecoveryChatProject():{})};},
 selection(){const ids=selectionBodyIds();return {mode:selectionMode,count:ids.length,text:(selectionMode==='face'?'面':selectionMode==='edge'?'辺':selectionMode==='body'?'部品':'選択')+'：'+(ids.length?ids.map(bodyDisplayName).join('、'):'なし')};},
 highlight(){const ids=selectionBodyIds();if(!ids.length)return;const mesh=meshes.get(ids[0]);if(mesh)previewSelectionCandidate({kind:'body',bodyId:ids[0],hit:{object:mesh}});},
 command(type){$('cad-command').value=type;$('advanced-tools').click();},modified(){modified=true;renderProjectSaveStatus();}
});
let workflowDocumentEpoch=0;
function recordVisibilityHistory(){if(!featureEnabled('visibilityHistory'))return;past.push(historySnapshot());if(past.length>40)past.shift();future=[];}
function workflowVisibilitySnapshot(){return {hiddenBodies:[...hiddenBodies],hiddenSketches:features.filter(f=>f.kind==='sketch'&&f.groupHidden).map(f=>f.id)};}
function restoreWorkflowVisibility(state){
 const before=workflowVisibilitySnapshot();if(JSON.stringify(before)===JSON.stringify({hiddenBodies:state.hiddenBodies||[],hiddenSketches:state.hiddenSketches||[]}))return;
 const snapshot=featureEnabled('visibilityHistory')?historySnapshot():null;
 const hiddenSketches=new Set(state.hiddenSketches||[]),next=features.map(f=>f.kind==='sketch'?{...f,groupHidden:hiddenSketches.has(f.id)}:f);
 if(next.some((f,i)=>f.kind==='sketch'&&!!f.groupHidden!==!!features[i].groupHidden))setProject(next,{record:false});
 if(snapshot){past.push(snapshot);if(past.length>40)past.shift();future=[];}
 bodyDisplay?.restoreIsolation(true);hiddenBodies.clear();for(const id of state.hiddenBodies||[])if(meshes.has(id))hiddenBodies.add(id);
 for(const [id,mesh]of meshes)mesh.visible=!hiddenBodies.has(id);
 setWorkflowHiddenBodies([...hiddenBodies]);bodyDisplay?.rebuild();sectionControl?.refresh();modified=true;renderTree();
}
installConstraintDiagnostics({scene,notify,features:()=>features,async apply(before,next,current){
 const index=next.findIndex((f,i)=>JSON.stringify(f)!==JSON.stringify(before[i]));if(index<0)return;
 const result=await kernelClient.run(next,{type:'replay',before,start:index});if(features!==before||!current())throw Error('モデルが変更されたため解除案を中止しました。');
 await prepareLegacyForUI(result.features);if(features!==before||!current())throw Error('モデルが変更されたため解除案を中止しました。');await checkDesignChange(result.features);setProject(result.features);stage='model';selected=null;syncFields();
}});
let usabilityTools=null;
const usabilityBounds=ids=>[...meshes].filter(([id])=>!ids||ids.includes(id)).map(([id,mesh])=>{const b=new THREE.Box3().setFromObject(mesh);return {id,visible:mesh.visible,min:b.min.toArray(),max:b.max.toArray(),size:b.getSize(new THREE.Vector3()).toArray()};});
usabilityTools=installUsabilityTools({notify,download,canvas:renderer.domElement,camera,
 ready:()=>stage==='model'&&!extrusionBusy&&!machiningBusy&&!pendingExtrude&&!projectSaving&&!projectFileTarget.busy,
 features:()=>features,dimensions:()=>namedDimensions,applyDimensions:(v,current)=>namedDimensionTools.onApply(v,current),cancelDimensions:()=>dimensionReplayClient.reset(),
 selected:()=>selectionBodyIds(),select:id=>commitBodySelection(new Set([id])),noteBounds:usabilityBounds,resolveAttachment:n=>resolveNoteAttachment(meshes.get(n.bodyId),n.attachment,features),
 items:()=>usabilityBounds().map(item=>({...item,name:bodyDisplayName(item.id),color:'#'+meshes.get(item.id).material.color.getHexString(),volume:volume(meshes.get(item.id).geometry)})),
 pick(event,id,kind){const rect=renderer.domElement.getBoundingClientRect(),ray=new THREE.Raycaster(),mesh=meshes.get(id);ray.setFromCamera(new THREE.Vector2((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1),camera);const hit=mesh&&ray.intersectObject(mesh,false)[0];return hit?{point:hit.point.toArray(),attachment:attachNote(mesh,hit,features,kind)}:null;}
});
window.addEventListener('forma-usability-settings',e=>{if(!e.detail.restoring){modified=true;renderProjectSaveStatus();}});
installEngineeringTools({notify,download,canvas:renderer.domElement,camera,mesh:id=>meshes.get(id),features:()=>features,dimensions:()=>namedDimensions,selected:()=>selectionBodyIds(),items:()=>usabilityBounds().map(b=>({...b,name:bodyDisplayName(b.id)})),ready:()=>stage==='model'&&!extrusionBusy&&!machiningBusy&&!pendingExtrude&&!projectSaving&&!projectFileTarget.busy&&!document.querySelector('dialog[open]'),openMotion:()=>openPartWorkshop('motionSetup'),async commit(source,next,current){await prepareLegacyForUI(next);if(features!==source||!current())throw Error('モデルが変わったため反映を中止しました。');await checkDesignChange(next,namedDimensions,current);setProject(next);stage='model';selected=null;syncFields();}});
window.addEventListener('forma-engineering-settings',e=>{if(!e.detail.restoring){modified=true;renderProjectSaveStatus();}});
const linkedCopies=installLinkedCopies({notify,features:()=>features,
 ready:()=>stage==='model'&&!pendingExtrude&&!extrusionBusy&&!machiningBusy&&!pendingKernelCancel&&!projectSaving&&!projectFileTarget.busy&&!moveTool?.active,
 selected:()=>selectionBodyIds(),
 bodies:()=>[...meshes].map(([id,mesh])=>{const box=new THREE.Box3().setFromObject(mesh);return {id,name:bodyDisplayName(id),center:box.getCenter(new THREE.Vector3()).toArray(),size:box.getSize(new THREE.Vector3()).toArray()};}),
 run:(source,spec)=>kernelClient.run(source,spec),
 commit:next=>setProject(next),select:id=>commitBodySelection(new Set([id])),fit:()=>fit()
});
installWorkflowTools({notify,features:()=>features,documentKey:()=>workflowDocumentEpoch,
 run:(source,spec)=>kernelClient.run(source,spec),
 async comparePrevious(){if(!past.length){notify('比較する前の形がありません。一度編集してから開いてください。');return;}const original=features,previous=past.at(-1);try{await compareModels({before:previous,after:original,beforeDimensions:dimensionHistory.get(previous)||{},afterDimensions:namedDimensions,message:'直前の取り消し履歴と現在の形を比較します。',readOnly:true,acceptLabel:'閉じる',isCurrent:()=>features===original&&past.at(-1)===previous});}catch(e){notify(e.message);}},
 ready:()=>stage==='model'&&!pendingExtrude&&!extrusionBusy&&!editingSectionSplitId&&!moveTool?.active&&!projectSaving,
 visibilitySnapshot:workflowVisibilitySnapshot,restoreVisibility:restoreWorkflowVisibility,
 canUndo:()=>past.length>0,canRedo:()=>future.length>0,undo:()=>travel(false),redo:()=>travel(true),
 setParts(value){if(JSON.stringify(value)===JSON.stringify(getPartSettings()))return;recordVisibilityHistory();setPartSettings(value);clearEdgeSelection();clearFaceSelection();clearBodySelection();clearSketchSelection();selected=null;selectedBody=null;selectedFace=null;selectedSurface=null;chosenRegion=null;selectionPicker?.close();modified=true;renderTree();},
 selectKeys(keys){const chosen=new Set(keys);commitBodySelection(new Set([...meshes.keys()].filter(id=>chosen.has('body:'+id)&&meshes.get(id).visible&&!bodySelectionLocked(id))));for(const f of visibleSketchFeatures())if(f.kind==='sketch'&&chosen.has('sketch:'+(f.groupId||f.id))&&!sketchSelectionLocked(f))selectedSketchSegments.set(f.id,new Set(sketchSegments(f).map(e=>e.index)));if(selectedSketchSegments.size)showSketchSelection();},
 visibilityEntries(){const groups=new Map();for(const f of features)if(f.kind==='sketch'){const key='sketch:'+(f.groupId||f.id);if(!groups.has(key))groups.set(key,{key,kind:'sketch',name:'スケッチ '+(f.groupNumber||'')+' '+(f.name||''),hidden:!!f.groupHidden});}return [...groups.values(),...[...meshes].map(([id])=>({key:'body:'+id,kind:'body',name:'ソリッド：'+bodyDisplayName(id),hidden:hiddenBodies.has(id)}))];},
 selectedVisibilityKeys(){return [...selectionBodyIds().map(id=>'body:'+id),...[...selectedSketchSegments.keys(),selected].map(id=>features.find(f=>f.id===id&&f.kind==='sketch')).filter(Boolean).map(f=>'sketch:'+(f.groupId||f.id))];},
 setVisibility(keys,hidden){const next=workflowVisibilitySnapshot(),bodies=new Set(next.hiddenBodies),sketches=new Set(next.hiddenSketches),selectedKeys=new Set(keys);for(const id of meshes.keys())if(selectedKeys.has('body:'+id))hidden?bodies.add(id):bodies.delete(id);for(const f of features)if(f.kind==='sketch'&&selectedKeys.has('sketch:'+(f.groupId||f.id)))hidden?sketches.add(f.id):sketches.delete(f.id);restoreWorkflowVisibility({hiddenBodies:[...bodies],hiddenSketches:[...sketches]});},
 captureView(){return {...workflowVisibilitySnapshot(),hiddenBodies:[...meshes].filter(([,m])=>!m.visible).map(([id])=>id),camera:{position:camera.position.toArray(),target:controls.target.toArray(),up:camera.up.toArray(),quaternion:camera.quaternion.toArray(),zoom:camera.zoom},section:sectionControl.captureView()};},
 restoreView(view){restoreWorkflowVisibility(view);sectionControl.restoreView(view.section);cancelSketchEditView();camera.position.fromArray(view.camera.position);camera.up.fromArray(view.camera.up);camera.quaternion.fromArray(view.camera.quaternion);camera.zoom=view.camera.zoom;controls.target.fromArray(view.camera.target);camera.updateProjectionMatrix();controls.update();notify('保存した視点・断面・表示状態を呼び出しました。');}
});
for(const method of ['intersectObject','intersectObjects']){const original=raycaster[method].bind(raycaster);raycaster[method]=(...args)=>original(...args).filter(hit=>!selectionHitLocked(hit,features));}
window.addEventListener('forma-workflow-restored',()=>{workflowDocumentEpoch++;hiddenBodies.clear();for(const id of workflowState().hiddenBodies)if(meshes.has(id))hiddenBodies.add(id);for(const [id,m]of meshes)m.visible=!hiddenBodies.has(id);bodyDisplay?.rebuild();sectionControl?.refresh();renderTree();});
window.addEventListener('forma-workflow-settings',()=>{modified=true;renderProjectSaveStatus();});
window.addEventListener('forma-export-repair-change',()=>{modified=true;renderProjectSaveStatus();});
const flagProjectEdit=()=>{modified=true;renderProjectSaveStatus();};
window.addEventListener('forma-project-settings',event=>{
 if(!event.detail.restoring){flagProjectEdit();return;}
 // The timeline can predate the settings of a newly opened file.
 for(const f of features){
  const entry=timelineRowCache.get(f.id);
  if(entry)annotateTime(entry.row,f);
 }
});
window.addEventListener('forma-selection-groups-changed',flagProjectEdit);
window.addEventListener('forma-limits-updated',flagProjectEdit);
window.addEventListener('forma-production-updated',flagProjectEdit);

installAdvancedWorkspace({source:()=>features,notify,
 snapshot:()=>projectSaveSnapshot({documentOnly:true}),
 isSnapshotCurrent(s){return s.source===features&&s.dimensions===namedDimensions&&s.documentRevision===projectDocumentRevision&&s.sessionRevision===projectSessionRevision()&&(!publicSculpt||publicSculpt.isSnapshotCurrent(s.sculptSnapshot))&&(publicSculpt||typeof chatSnapshotCurrent!=='function'||chatSnapshotCurrent(s.chatSnapshot));},
 saved:s=>markProjectSaved(s),
 async openDocument(document,name,current,bytes){const request=toolCancelRevision,read=++projectReadRevision,data=await readProjectForPreview(document);if(!current()||request!==toolCancelRevision||read!==projectReadRevision)throw Error('読込を中止しました');projectLoadPreview.show({file:{name,size:bytes},handle:null,libraryId:null,...data,modified,request,read});},
 addFeature(feature,source){if(features!==source||stage!=='model'||pendingExtrude||projectSaving)throw Error('編集中の操作を終了し、形状を確認し直してください。');const next=[...features,feature];validateProject({format:'forma-cad',version:1,features:next});setProject(next);renderTree();fit();}
});

installTaskWorkspaces({state:()=>({stage,count:selectionBodyIds().length}),command(type){$('cad-command').value=type;$('advanced-tools').click();}});

queueMicrotask(installTopMenuLayout);
function tabsReady(){
 return stage==='model'&&!sketch&&!pendingExtrude&&!extrusionBusy&&!machiningBusy&&!pendingKernelCancel&&!projectFileTarget.busy&&!projectSaving&&
  !moveTool?.active&&!sketchMoveTool?.active&&!holeActive&&!document.querySelector('dialog[open]');
}
function tabInfo(){
 return {title:$('project-file-name').textContent,modified,features,revision:projectDocumentRevision};
}
function tabCapture(forRecovery=false){
 setWorkflowHiddenBodies([...hiddenBodies],{silent:true});
 const session=projectSessionFields(publicSculpt?.draft,{chat:!publicSculpt});
 return {...tabInfo(),name:projectFileName,libraryId:projectLibraryId,fileTarget:projectFileTarget,sourceAccess,compressed:projectFileCompressed,
  savedAt:projectSavedAt,loaded:projectLoaded,error:projectSaveError,downloaded:projectDownloaded,practice:practiceDocument,
  dimensions:namedDimensions,drawing:drawingController?.getState()||null,measurements:dimensionMeasure?.getState()||null,
  settings:{...session,...savedTimes(features)},sessionStamp:projectSessionRevision(),sculptDraft:publicSculpt?.draft,...revisionFields(),draft:projectDrafts?.checkpoint(),
  past:forRecovery?[]:past.slice(),future:forRecovery?[]:future.slice(),selected:selectionBodyIds(),view:{eye:camera.position.clone(),up:camera.up.clone(),zoom:camera.zoom,target:controls.target.clone()}};
}
function displayTab(state){
 ++projectReadRevision;idleArchive?.cancel();
 projectDrafts?.leave();savedView.clear();cancelAllTools();sectionControl?.reset();bodyDisplay?.restoreIsolation(true);
 activeSketchGroup=editingSketchGroup=enteredSketchNumber=null;selected=null;chosenRegion=null;regionPayload=null;
 stage='model';pendingExtrude=false;draftTouched=false;dimensionBindings.clear();hiddenBodies.clear();modified=false;
 past=[];future=[];clearBodySelection();clearFaceSelection();clearEdgeSelection();dropPreview();finishSketch(false);
 setProject(state?.features||[],{record:false,opening:true,inheritConstraints:false,dimensions:state?.dimensions||readNamedDimensions(),progressive:'dense'});
 projectFileTarget=makeProjectFileTarget();
 attachProjectFile({name:state?.name,libraryId:state?.libraryId,loaded:state?.loaded,compressed:state?.compressed,designRevision:state?.designRevision});
 if(state){projectFileTarget=state.fileTarget;sourceAccess=state.sourceAccess;}
 loadDrawingState(state?.drawing);dimensionMeasure?.loadState(state?.measurements??null);
 publicSculpt?.restore(state?.sculptDraft??null);restoreProjectSession(state?.settings);
 practiceDocument=!!state?.practice;projectSavedAt=state?.savedAt??null;projectSaveError=state?.error??null;projectDownloaded=!!state?.downloaded;
 past=state?.past.slice()||[];future=state?.future.slice()||[];modified=!!state?.modified;
 projectDrafts?.resume(state?.draft);
 fillForm({...defaults,name:'スケッチ'});syncFields();updateTargets();renderTree();
 $('delete').hidden=true;$('apply').textContent='作成';$('editor-title').textContent='新しい工程';
 if(state?.view){
  const {eye,up,zoom,target}=state.view;
  camera.position.copy(eye);camera.up.copy(up);camera.zoom=zoom;camera.updateProjectionMatrix();
  resetViewControls(target);updateCameraDepth();requestViewportRender();
  if(state.selected.length)commitBodySelection(new Set(state.selected.filter(id=>meshes.has(id))));
 }else fit();
 renderProjectSaveStatus();
}
queueMicrotask(()=>projectTabs=installProjectTabs({
 notify,ready:tabsReady,read:tabInfo,current:s=>s.revision===projectDocumentRevision&&s.features===features,prepare:prepareLegacyForUI,
 stable:()=>!extrusionBusy&&!machiningBusy&&!projectSaving&&!projectFileTarget.busy,
 watch:schedule=>window.addEventListener('forma-project-settings',schedule),
 async unpack(row,doc){
  const data=await readProjectDocument(doc),record=cameraRecord(row.view);
  const vector=v=>new THREE.Vector3().fromArray(v);
  const name=typeof row.name==='string'?row.name:'design.forma.json';
  return {name,title:name,modified:!!row.modified,loaded:true,compressed:!!row.compressed,
   features:data.next,dimensions:data.dimensions,settings:data.projectSessionData,sculptDraft:data.sculptDraft,
   drawing:data.drawingData,measurements:data.measurementData,designRevision:data.designRevision,
   fileTarget:makeProjectFileTarget(),sourceAccess:new Map(),past:[],future:[],
   selected:Array.isArray(row.selected)?row.selected:[],
   view:record?{eye:vector(record.eye),up:vector(record.up),target:vector(record.target),zoom:record.zoom}:null};
 },
 capture:tabCapture,show:displayTab,parts:source=>designDesk.open('workshop',{tool:'reference',source})
}));
let designDesk;
observeTimes();
queueMicrotask(()=>designDesk=installDesignDesk({
 notify,name:projectExportStem,profile:getPrintProfile,download,trial:machiningTrialContext,tabs:()=>projectTabs.others(),sourceAccess:()=>sourceAccess,
 async readSource(file){
  assertProjectBytes(file.size,'参照する設計');
  const {next,designRevision}=await readProjectDocument(file);
  return {features:next,project:designRevision?.project};
 },
 async validateRevision(file){return (await readProjectDocument(file)).designRevision;},
 async readRevision(file){return (await readProjectDocument(file)).next;},
 openPrintLayout(){printLayoutButton.click();},
 meshParts:()=>[...meshes].map(([id,m])=>({...colorMeshSnapshot(m,bodyDisplayName(id),undefined,{readOnly:true}),id})),
 sampleStl(part,current,worker){
  return createPreciseStl([{id:part.id,brep:part.brep}],worker.run.bind(worker),{...repairExportOptions(),isCurrent:current});
 },
 async compare(file,label,current){
  const original=features,dimensions=namedDimensions,data=await readProjectDocument(file);
  const isCurrent=()=>current()&&features===original&&namedDimensions===dimensions;
  if(!isCurrent())throw Error('比較を中止しました。');
  await compareModels({before:data.next,after:original,beforeDimensions:data.dimensions,afterDimensions:dimensions,message:'左が '+label+'、右が編集中の設計です。',readOnly:true,acceptLabel:'閉じる',isCurrent});
 },
 state:()=>({stage,sketch,count:selectionBodyIds().length,face:!!(selectedFaces.length||selectedFace?.bodyId||selectedSurface?.bodyId),edge:!!(selectedEdges.length||selectedEdge)}),
 features:()=>features,ids:selectionBodyIds,meshes:()=>meshes,bodyName:bodyDisplayName,
 dimensions:()=>JSON.stringify(namedDimensions),
 async practiceStart(kind){
  if(features.length||modified)throw Error('別のモデルを開いているため練習の開始を中止しました。');
  const sketch=kind==='extrusion',before=features;
  const next=[{...defaults,id:'practice-stock',name:sketch?'練習用の長方形':'練習用プレート',
   kind:sketch?'sketch':'extrusion',width:80,height:60,depth:12,profile:'rect',
   ...(sketch?{groupId:'practice-sketch',groupNumber:1,groupHidden:false}:{})}];
  await prepareLegacyForUI(next);
  if(features!==before||modified||projectFileTarget.busy)throw Error('練習を中止しました。');
  practiceDocument=true;
  setProject(next,{record:false,inheritConstraints:false});
  setProjectFileName('練習用プレート.forma.json');
  past.length=0;future.length=0;selected=null;stage='model';modified=false;
  syncFields();renderTree();setView(kind==='fillet'?'iso':'top');fit();
 },
 practiceState:()=>({features,redo:!!future.length,hole:holeActive,placed:!!holePlacement,diameter:Number($('hole-diameter')?.value),
  fillet:$('tools-dialog').open&&$('cad-command').value==='fillet',radius:Number($('cad-radius')?.value),
  region:!!chosenRegion||!!selectedRegions.length,extrusion:stage==='extrusion'&&!pendingExtrude,depth:Number($('viewport-depth')?.value),
  point:screenPoint(new THREE.Vector3(holeActive?0:12,holeActive?0:8,holeActive?12:0))}),
 canQueue(type){
  if(editingThread||editingShellId||editingCoilJointId||editingEncloseId||editingPipeId||editingCircularId||editingRevolve||editingSectionSplitId||$('cad-command').disabled)return false;
  if(['rectangular','circular','mirror'].includes(type)&&features.some(f=>f.kind==='sketch'&&f.id===$('cad-target')?.value))return false;
  return type!=='pull'||selectedFaces.length>0||$('cad-allThreadFaces')?.checked;
 },
 workView:openDual,
 addWorkFrame(datum,draw,before){
  if(features!==before||stage!=='model'||pendingExtrude||extrusionBusy||moveTool?.active||projectSaving||$('tools-dialog').open)throw Error('編集中の操作を終了してから原点を作成してください。');
  const plane={...datum,id:crypto.randomUUID()},next=[...features,plane];
  validateProject({format:'forma-cad',version:1,features:next});
  bodyDisplay?.stopExploded();clearFaceSelection();setProject(next);chooseConstructionPlane(plane);
  if(draw){startFeature('line','thin');$('draw').click();}
  notify(plane.name+'を保存しました。'+(draw?'頂点を0 mmとして作図できます。':'履歴から選択できます。'));
 },
 async acceptJob(f,valid,proposed){
  const before=features,current=()=>valid()&&features===before&&stage==='model'&&!pendingExtrude&&!extrusionBusy&&!moveTool?.active&&!projectSaving&&!$('tools-dialog').open;
  if(!current())throw Error('編集中の操作を終了してから結果を確認してください。');
  const next=proposed||[...(f.spec?.type==='shell'?hideShellProfiles(before,f.spec.target):before),f];
  validateProject({format:'forma-cad',version:1,features:next});
  const accepted=await compareModels({before,after:next,beforeDimensions:namedDimensions,afterDimensions:namedDimensions,message:'「'+f.name+'」を現在の設計に適用します。右側の形を確認してください。',acceptLabel:'この結果を適用',isCurrent:current});
  if(!accepted)return false;
  if(!current())throw Error('確認中に設計が変わりました。比較し直してください。');
  await checkDesignChange(next,namedDimensions,current);setProject(next);selectedFace=null;chosenRegion=null;selected=null;stage='model';syncFields();fit();return true;
 },
 documentId:()=>projectDocumentRevision,snapshot:()=>projectSaveSnapshot({documentOnly:true}),
 current:s=>s.source===features&&s.dimensions===namedDimensions&&s.documentRevision===projectDocumentRevision&&s.sessionRevision===projectSessionRevision()&&(!publicSculpt||publicSculpt.isSnapshotCurrent(s.sculptSnapshot))&&(publicSculpt||typeof chatSnapshotCurrent!=='function'||chatSnapshotCurrent(s.chatSnapshot)),
 async openDocument(document,name,current,bytes){
  const request=toolCancelRevision,read=++projectReadRevision,data=await readProjectForPreview(document);
  if(!current()||request!==toolCancelRevision||read!==projectReadRevision)throw Error('読込を中止しました。');
  projectLoadPreview.show({file:{name,size:bytes},handle:null,libraryId:null,...data,modified,request,read});
 },
 selectBodies(ids){setSelectionMode('body');commitBodySelection(new Set(ids));if(hasFitSelection())fitSelection();},
 colorParts:(source,ids,current)=>color3mfBodyParts(source,ids,current),exportIds:exportBodyIds,
 settingsStamp:()=>projectSessionRevision()+'|'+JSON.stringify([namedDimensions,drawingController?.getState(),dimensionMeasure?.getState()]),
 async checkedStl(source,ids,isCurrent,worker){
  const run=worker.run.bind(worker);
  const bodies=await refreshLinkedExportBodies(source,stlMeshSnapshot(source,meshes,new Set(ids)),run);
  return createPreciseStl(bodies,run,{...repairExportOptions(),isCurrent});
 },
}));
queueMicrotask(setupSelectionAssist);
function setupSelectionAssist(){
 const select=$('selection-mode');
 if(![...select.options].some(o=>o.value==='point'))select.add(new Option('点','point'));
 const closeCandidates=()=>{
  selectionPicker?.close({force:true});selectionSwitch.remember(null);
 };
 function finish(){
  edgeSelectionMode=selectionMode==='edge';
  updateSelectionUI();workspaceImprovements?.syncSelection();solidActions.update();requestViewportRender();
 }
 function ready(){
  return stage==='model'&&!sketch&&!pendingExtrude&&!holeActive&&!extrusionBusy&&!machiningBusy&&!deletingSketch&&
   !moveTool?.active&&!sketchMoveTool?.active&&!sketchVertexRotation?.active&&!solidWorkflow.active&&
   !pointDistance.active&&!dimensionMeasure?.active&&!bodyDisplay?.exploded&&!imageReferences?.picking&&
   !assemblyController?.active&&!nutPocketController?.active&&!printSupportController?.active&&!partWorkshop?.active&&
   !selectionLibrary?.active&&!threadMateController?.active&&!perpendicularSketchTool?.active&&!interiorEdgeTool?.busy&&
   !host.dataset.projecting&&!host.dataset.solidMode&&!document.querySelector('dialog[open]');
 }
 function markEdge(edge){
  hoverEdge=edge;const next=String(!!edge),cursor=edge?'pointer':'';
  if(host.dataset.hoverEdge!==next)host.dataset.hoverEdge=next;
  if(host.style.cursor!==cursor)host.style.cursor=cursor;
 }
 async function choose(c,add){
  if(!c||solidActionUnavailable(c.bodyId))return;
  if(c.kind==='point')selectPatternCenter(c.hit.reference);
  else if(c.kind==='face')await chooseFace(c.hit,add);
  else if(c.kind==='edge')chooseEdgeHit(c.hit,add);
  else if(c.kind==='body'){
   chooseBody(c.bodyId,add);
   if(selectedBodies.has(c.bodyId))solidClickPoints.set(selectedBodies,{point:c.hit.point.toArray(),normal:c.hit.face?.normal?.toArray()});
  }
  finish();
 }
 async function restore(kind,hits){
  closeCandidates();clearEdgeSelection();clearFaceSelection();
  patternCenter=selected=selectedFace=selectedBody=selectedSurface=chosenRegion=fragmentSelection=null;
  $('measurement').hidden=true;$('center-pattern').hidden=true;
  if(kind==='point')selectPatternCenter(hits[0]);
  if(kind==='body')commitBodySelection(new Set(hits));
  if(kind==='face')await chooseFaceRange(hits,false);
  if(kind==='edge')hits.forEach((h,i)=>chooseEdgeHit(h,true,false,i<hits.length-1));
  finish();
 }
 let routePreview=null;
 selectionAssist=installSelectionAssist({
  host,canvas:renderer.domElement,renderer,scene,camera,meshes,render:requestViewportRender,renderHighlight:requestHoverRender,project:screenPoint,
  getFeatures:()=>features,getMode:()=>selectionMode,preferPlane:()=>faceSelectionFeedback?.preferPlane,
  getState:()=>({point:patternCenter,faces:selectedFaces,edges:selectedEdges,bodies:selectedBodies}),
  ready,notify,bodyName:bodyDisplayName,choose,markEdge,restore,closeCandidates,allowed:id=>!solidActionUnavailable(id),
 scopeMenu:active=>{
  if(active&&!measurementPanel.hasAttribute('data-collapsed')){
   measurementToggle.click();foldedForSelection=true;
  }else if(!active&&foldedForSelection){
   if(measurementPanel.hasAttribute('data-collapsed'))measurementToggle.click();
   foldedForSelection=false;
  }
 },
  overSketch:event=>selectionMode==='auto'&&regionList.length>0&&!!pickProfileRegion(event),
  cancelBox:()=>{boxSelection?.cancel();down=null;clearTimeout(pendingEdgeHover);},
  pathPreview:route=>{
   if(route===routePreview)return;
   routePreview=route;
   if(route)solidPreview.loop({...route,label:'選択する区間',group:true},Math.min(.55,viewHeight()/Math.max(1,host.clientHeight)*4));
   else solidPreview.clear();
  },
  commitPath:(ctx,hits)=>{
   if(ctx.history===features&&!solidActionUnavailable(ctx.ids[0]))selectRelated(ctx,'group',false,hits);
  }
 });
 requestViewportRender();
}
queueMicrotask(()=>installCommandGuides({
 scene,
 getPreview:id=>id==='tools-dialog'?machiningPreview||revolvePreview:
  ['hole-panel','extrude-distance','editor'].includes(id)?preview:null,
 getRim:()=>selectedEdge?.circle,
 getBody:id=>id?meshes.get(id):null,
}));
queueMicrotask(()=>installManualMenus({
 selection(){
  const ids=selectionBodyIds();
  return {
   stage,bodies:meshes.size,selected:ids.length,faces:selectedFaces.length||(selectedFace?1:0),
   edges:selectedEdges.length,regions:selectedRegions.length||(chosenRegion?1:0),
   sketches:features.some(f=>f.kind==='sketch'),drawing:!!sketch,started:!!firstPoint,
   cylinder:selectedSurface?selectedSurface.internal?'hole':'shaft':null,
  };
 },
 editorKey(){
  if(stage==='model')return 'start';
  if(stage==='sketch'){
   if(deletingSketch)return 'deleteLine';
   const current=document.querySelector('.toolbar[aria-label="スケッチコマンド"] [aria-pressed="true"]');
   if(current?.id==='select-sketch-edge'&&enteredSketchNumber!=null&&
      !features.some(f=>f.kind==='sketch'&&f.groupNumber===enteredSketchNumber))return 'sketch';
   return manualKey(current?.id)||'sketch';
  }
  return mode==='thin'?'thin':'extrude';
 },
 isSketchMirror:()=>mirrorSketchSources().length>0,
}));
