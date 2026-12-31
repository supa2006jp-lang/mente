import profiles from './bambu-project-profiles.json' with {type:'json'};
import {readPrintProfile} from './project-session.js';
import preset from './bambu-a1-mini-preset.json' with {type:'json'};

export {bambuOuterLineWidth,bambuLayerHeights,bambuModelPlacement,bambuPreviewParts} from './bambu-preview.js';

// Factory A1 mini 0.4 mm, 0.16 mm Optimal and Generic PLA, as saved by Studio
// 02.04.00.70. Its per-filament options have one entry per logical colour;
// machine arrays (nozzles, axes, build area) keep their original lengths.
export function bambuA1MiniProject(swatches,printProfile,figureSupports){
 const count=swatches.length;
 if(count>32)throw Error('Bambu Studioの面の色分けは32色までです。色数を減らすか「3MF（色付き）」で保存してください。');
 const profile=printProfile?readPrintProfile(printProfile):null,variant=profile?profiles.variants[profile.material+'-'+profile.nozzleDiameter]:null;
 if(profile&&(!variant||!/^(Bambu Lab )?A1 mini$/i.test(profile.printer)||profile.bed.some(n=>n!==180)))throw Error('Bambu専用3MFはA1 mini・PLA/PETG・0.4/0.6 mmに対応します。他の条件は「3MF（色付き）」で出力してください。');
 const project={...preset.project,...variant?.project};
 // The generic profile parks the tower at Y=220. Keep colour changes on the 180 mm bed.
 if(count>1){project.wipe_tower_x=['10'];project.wipe_tower_y=['8'];}
 if(variant)project.print_compatible_printers=[variant.project.printer_settings_id];
 for(const [key,value] of Object.entries({...preset.filament,...variant?.filament}))project[key]=Array(count).fill(value);
 // Studio uses a zero bed temperature for filament/plate combinations it cannot slice.
 if(profile?.material==='PETG'&&project.curr_bed_type==='Cool Plate'&&Number(project.cool_plate_temp[0])===0){
  project.curr_bed_type='Textured PEI Plate';
  // The kit uses 65 °C on textured PEI, below Studio's 70 °C Generic PETG softening warning.
  for(const key of ['textured_plate_temp','textured_plate_temp_initial_layer']){
   project[key]=project[key].map(temperature=>String(Math.min(Number(temperature),65)));
  }
 }
 for(const key of ['inherits_group','different_settings_to_system']){
  const [process,filament,machine]=preset.project[key];
  project[key]=[process,...Array(count).fill(filament),machine];
 }
 project.filament_colour=swatches;
 project.default_filament_colour=swatches;
 project.filament_self_index=swatches.map((_,i)=>String(i+1));
 const [unload,load]=preset.project.flush_volumes_vector;
 project.flush_volumes_vector=swatches.flatMap(()=>[unload,load]);
 const purge=preset.project.flush_volumes_matrix[1];
 project.flush_volumes_matrix=swatches.flatMap((_,i)=>swatches.map((__,j)=>i===j?'0':purge));
 if(profile){
  const min=Number(project.min_layer_height?.[0]||.02),max=Number(project.max_layer_height?.[0]||profile.nozzleDiameter);
  if(profile.layerHeight<min||profile.layerHeight>max)throw Error('このノズルの積層ピッチは '+min+'〜'+max+' mmです。印刷条件を変更してください。');
  // Keep the actual system printer, process and filament IDs. Record the
  // project's overrides separately so Studio can update the stock presets
  // without replacing the user's chosen layer height, walls or PETG bed.
  const overrides={layer_height:String(profile.layerHeight),wall_loops:String(Math.max(2,Math.ceil(profile.minWall/profile.nozzleDiameter)))};
  // Explicit project overrides retain the installed stock process ID.
  if(typeof figureSupports==='boolean'){
   overrides.enable_support=figureSupports?'1':'0';
   if(figureSupports)Object.assign(overrides,{support_type:'normal(auto)',support_style:'snug',brim_type:'outer_only',brim_width:'3'});
  }
  const process=Object.keys(overrides).filter(k=>project[k]!==overrides[k]);
  Object.assign(project,overrides);
  const filament=['textured_plate_temp','textured_plate_temp_initial_layer']
   .filter(k=>project[k]?.[0]!==undefined&&project[k][0]!==variant.filament[k]).join(';');
  // The base preset is Generic PLA. The PETG overlay names the filament
  // but has no filament_ids field of its own.
  const materialId={'Generic PETG @BBL A1M':'GFG99','Generic PLA @BBL A1M':'GFL99'}[variant.filament.filament_settings_id];
  if(materialId)project.filament_ids=Array(count).fill(materialId);
  project.inherits_group=Array(count+2).fill('');
  project.different_settings_to_system=[process.join(';'),...Array(count).fill(filament),''];
 }
 return project;
}
