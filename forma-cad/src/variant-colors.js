import {bodyAppearances,faceColorsByBody,remapBodyFaceColors} from './body-appearance.js';
import {prepareBodyPaint} from './body-face-paint.js';
import {customBodyName} from './body-names.js';
import {currentBodyMeshRecords} from './mesh-quality.js';
import {volumeParts} from './volume-colors.js';
import {colorMeshSnapshot,prepareColor3mfParts} from './color-3mf-parts.js';
import {refreshLinkedExportBodies} from './linked-copies.js';
import {prepareCheckedExport} from './export-repair-workflow.js';
import {inspectStlMesh,stlInspectionSummary} from './stl-mesh-health.js';
export async function variantColorParts(features,meshes,run,isCurrent){
 const styles=bodyAppearances(features),paint=faceColorsByBody(remapBodyFaceColors(features,meshes)),records=currentBodyMeshRecords(features),parts=[];
 const refreshed=await refreshLinkedExportBodies(features,[...meshes.keys()].map(id=>({id,brep:records.get(id)?.output?.brep})),run),breps=new Map(refreshed.map(b=>[b.id,b.brep]));
 for(const [id,mesh]of meshes){const record=records.get(id),name=customBodyName(features,id)||features.find(f=>f.id===id)?.name||record?.feature?.name||id,volumes=volumeParts(record,id);
  if(volumes?.length){parts.push(...volumes.map((p,i)=>({...p,disableAutoSupport:record.disableAutoSupport,brimWidth:record.brimWidth,ribPlate:record.ribPlate,id:id+'-material-'+i,name:name+' · '+p.color,group:{id,name}})));continue;}
  const old=mesh.geometry;mesh.geometry=prepareBodyPaint(old,paint.get(id));if(old!==mesh.geometry)old.dispose();mesh.userData.bodyAppearance=styles.get(id);
  parts.push({...colorMeshSnapshot(mesh,name),id,disableAutoSupport:record?.disableAutoSupport,brimWidth:record?.brimWidth,ribPlate:record?.ribPlate,brep:breps.get(id)});
 }
 return prepareColor3mfParts(parts,{isCurrent,remesh:async part=>{const checked=await prepareCheckedExport([{id:part.id,brep:part.brep}],run,{isCurrent,format:'3mf'});return checked.outputs[0];},repair:async part=>{const audit=inspectStlMesh(part),initial={outputs:[part],inspection:stlInspectionSummary([{id:part.id,...audit,ok:false,issues:audit.ok?[{code:'invalid-mesh'}]:audit.issues}])};const checked=await prepareCheckedExport([part],run,{isCurrent,format:'3mf',initial});return {...checked.outputs[0],exportRepair:checked};}});
}
