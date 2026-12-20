import profiles from './bambu-project-profiles.json' with {type:'json'};
import {readPrintProfile} from './project-session.js';
import preset from './bambu-a1-mini-preset.json' with {type:'json'};

export function bambuOuterLineWidth(profile){
 const variant=profile&&profiles.variants[profile.material+'-'+profile.nozzleDiameter];
 return Number(variant?.project.outer_wall_line_width??preset.project.outer_wall_line_width);
}

export function bambuLayerHeights(profile){
 const variant=profile&&profiles.variants[profile.material+'-'+profile.nozzleDiameter]?.project;
 return {first:Number(variant?.initial_layer_print_height??preset.project.initial_layer_print_height),
  pitch:Number(profile?.layerHeight??variant?.layer_height??preset.project.layer_height)};
}

export function bambuModelPlacement(parts,fit){
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(const {vertices} of parts)for(let i=0;i<vertices.length;i+=3){
  for(let k=0;k<3;k++){min[k]=Math.min(min[k],vertices[i+k]);max[k]=Math.max(max[k],vertices[i+k]);}
 }
 const span=max.map((v,k)=>v-min[k]);
 // Leave room at the edges of the 180 mm bed. Only the build instance scales.
 const scale=fit?Math.min(1,166/span[0],166/span[1],178/span[2]):1;
 const offset=[90-(min[0]+max[0])*scale/2,90-(min[1]+max[1])*scale/2,-min[2]*scale];
 return {scale,offset,size:span.map(n=>n*scale)};
}

// Apply the build transform once, directly into the preview's GPU format.
// Keep the original coordinates for export, paint tools and print checks.
export function bambuPreviewParts(parts,{scale,offset}){
 const transformed=new Map();
 return parts.map(part=>{
  const source=part.vertices;
  let vertices=transformed.get(source);
  if(!vertices){
   vertices=new Float32Array(source.length);
   for(let i=0;i<source.length;i+=3){
    vertices[i]=source[i]*scale+offset[0];
    vertices[i+1]=source[i+1]*scale+offset[1];
    vertices[i+2]=source[i+2]*scale+offset[2];
   }
   transformed.set(source,vertices);
  }
  return {...part,vertices};
 });
}

// Factory A1 mini 0.4 mm, 0.16 mm Optimal and Generic PLA, as saved by Studio
// 02.04.00.70. Its per-filament options have one entry per logical colour;
// machine arrays (nozzles, axes, build area) keep their original lengths.
export function bambuA1MiniProject(swatches,printProfile){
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
 if(profile){const min=Number(project.min_layer_height?.[0]||.02),max=Number(project.max_layer_height?.[0]||profile.nozzleDiameter);if(profile.layerHeight<min||profile.layerHeight>max)throw Error('このノズルの積層ピッチは '+min+'〜'+max+' mmです。印刷条件を変更してください。');project.layer_height=String(profile.layerHeight);project.wall_loops=String(Math.max(2,Math.ceil(profile.minWall/profile.nozzleDiameter)));project.print_settings_id='FORMA CAD '+profile.material+' '+profile.nozzleDiameter+' / '+profile.layerHeight;project.inherits_group=[variant.project.print_settings_id,...Array(count).fill(variant.filament.filament_settings_id),variant.project.printer_settings_id];}
 return project;
}
