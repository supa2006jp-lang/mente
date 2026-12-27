import {readPrintProfile} from './project-session.js';
import {trianglePaintColors} from './body-face-paint.js';
import {cadPosition} from './cad-coordinates.js';
import {bodyColorHex,bodyColorValue} from './body-appearance.js';
import {colorChoiceRgb,isClearColor} from './color-choice.js';
import {indexedPrintSupportMesh,inspectIndexed3mfMesh} from './print-support-3mf-mesh.js';
import {inspectStlMesh} from './stl-mesh-health.js';
import {repairMeshOverlaps} from './stl-overlap-repair.js';
import {pack3mf,pack3mfAsync,xmlAttribute} from './pack-3mf.js';
import {bambuA1MiniProject} from './bambu-a1-mini-project.js';
import {canOffload,exportWork} from './export-jobs.js';
import {featureEnabled} from './feature-switches.js';
import {checkColorParts} from './export-mesh-check.js';

export function colorMeshSnapshot(mesh,name,splitColor,{readOnly=false}={}){
 const geometry=mesh.geometry,position=cadPosition(geometry),index=geometry.index;
 const base=bodyColorHex(bodyColorValue(mesh.userData.bodyAppearance,splitColor));
 // The export dialog immediately indexes these positions into its own mesh.
 // Other consumers keep an independent snapshot, as do decoded attributes.
 const direct=readOnly&&!position.normalized&&!position.isInterleavedBufferAttribute&&position.itemSize===3&&
  (position.array instanceof Float64Array||position.array instanceof Float32Array);
 const vertices=direct?position.array:[];
 if(!direct)for(let i=0;i<position.count;i++)vertices.push(position.getX(i),position.getY(i),position.getZ(i));
 const shareIndex=readOnly&&index&&(index.array instanceof Uint32Array||index.array instanceof Uint16Array||index.array instanceof Uint8Array);
 const triangles=index?(shareIndex?index.array:Array.from(index.array)):Array.from({length:position.count},(_,i)=>i);
 const colors=trianglePaintColors(geometry,base);
 const uniform=colors?.every(color=>color===colors[0]);
 return {name,vertices,triangles,color:uniform?colors[0]:base,colors:uniform?null:colors,
  ...(geometry.userData.brushBaseColors?.length?{brushBaseColors:geometry.userData.brushBaseColors}:{})};
}

function preparedPart({id,name,color,group,disableAutoSupport,brimWidth,ribPlate},mesh){
 return {id,name,color,group,ribPlate,...mesh,...(brimWidth!==undefined?{brimWidth}:{}),...(disableAutoSupport===true?{disableAutoSupport:true}:{})};
}

function repairColorParts(entries,selection){
 if(!selection.some(entry=>entry.error&&entry.mesh&&entry.prepared===undefined))return;
 const outputs=[],rows=[];
 for(const entry of selection){
  if(!entry.mesh)continue;
  const {key,mesh,error}=entry;
  const audit=error?(entry.audit??inspectStlMesh(mesh)):{ok:true,complete:true,issues:[]};
  if(error&&(audit.ok||audit.removedDegenerate))continue;
  outputs.push({id:key,...mesh});
  rows.push({id:key,attempts:0,...audit});
 }
 const repaired=repairMeshOverlaps(outputs,rows,{color3mf:true});
 for(const result of repaired.outputs){
  if(!result.sourceFaces?.some(({id})=>entries[id].error&&entries[id].prepared===undefined))continue;
  let indexed;
  try{indexed=indexedPrintSupportMesh(result);}catch{continue;}
  const colors=[],ranges=[],names=[];
  for(const {id,indices} of result.sourceFaces){
   const {part,mesh}=entries[id];
   ranges.push({id:part.group?.id??part.id,color:part.color,start:colors.length,count:indices.length});
   names.push(part.name);
   for(const i of indices)colors.push(mesh.colors?.[i]??part.color);
  }
  const first=entries[result.id],part=preparedPart(first.part,indexed);
  if(colors.every(color=>color===colors[0]))part.color=colors[0];
  else part.colors=colors;
  part.name=names.join(' / ');
  part.sourceRanges=ranges;
  part.removedFaces=result.sourceFaces.reduce((n,{id,indices})=>n+entries[id].mesh.triangles.length/3-indices.length,0);
  for(const {id} of result.sourceFaces)entries[id].prepared=null;
  first.prepared=part;
 }
}

export async function prepareColor3mfParts(parts,{remesh,repair,isCurrent=()=>true,onReuse}={}){
 if(!parts.length)throw Error('表示中のソリッドがありません');
 const checkCurrent=()=>{if(!isCurrent())throw Error('モデルが変更されたため3MF出力を中止しました。');};
 const entries=[];
 let checks;
 if(canOffload(parts)){
  checkCurrent();
  const inputs=parts.map(({vertices,triangles,colors})=>({vertices,triangles,colors}));
  const reuse=featureEnabled('exportReuse');
  const result=await exportWork('3MFの面の検査','index',{parts:inputs,reuse},()=>checkColorParts(inputs,reuse),isCurrent);
  checks=result.results;
  onReuse?.(result.reused);
 }
 let lastYield=performance.now();
 for(const [key,part] of parts.entries()){
  if(performance.now()-lastYield>50){
   await new Promise(resolve=>setTimeout(resolve,0));
   lastYield=performance.now();
  }
  checkCurrent();
  if(checks){
   const check=checks[key];
   if(check.error)check.error=Object.assign(Error(check.error.message),{code:check.error.code});
   entries.push({key,part,...check});
  }else try{entries.push({key,part,...inspectIndexed3mfMesh(part)});}catch(error){entries.push({key,part,error});}
 }
 if(entries.some(entry=>entry.error)){
  // Explicit filament volumes must stay independently closed, even where two
  // materials meet. Prefer repairing each body on its own, including painted
  // shells. Combine touching surface-coloured bodies only if they need it.
  for(const entry of entries)if(entry.error)repairColorParts(entries,[entry]);
  const surfaces=entries.filter(entry=>!entry.part.group&&!entry.part.ribPlate&&entry.part.brimWidth===undefined&&entry.part.disableAutoSupport!==true);
  if(surfaces.length>1)repairColorParts(entries,surfaces);
 }
 const prepared=[];
 for(const entry of entries){
  checkCurrent();
  const {part}=entry;
  if(entry.prepared===null)continue;
  if(entry.prepared){prepared.push(entry.prepared);continue;}
  let {mesh,error}=entry;
  if(error){
   if(!part.colors&&part.brep&&remesh){
    try{mesh=indexedPrintSupportMesh(await remesh(part));error=null;}catch(failure){error=failure;}
    checkCurrent();
   }
   if(error&&repair&&mesh){try{const repaired=await repair({...part,...mesh});mesh={...indexedPrintSupportMesh(repaired),exportRepair:repaired.exportRepair};error=null;}catch(failure){error=failure;}checkCurrent();}
   if(error){
    if(error.code==='cancelled')throw error;
    throw Object.assign(Error(part.name+' の3MF出力に失敗しました。'+error.message),{code:'color3mf-geometry'});
   }
  }
  prepared.push({...preparedPart(part,mesh),...(part.brushBaseColors?.length&&mesh.triangles.length===part.triangles.length&&!mesh.exportRepair?{brushBaseColors:part.brushBaseColors}:{})});
 }
 return prepared;
}

export function color3mfRepairMessage(parts){
 const count=parts.reduce((sum,part)=>sum+(part.removedFaces??0),0);
 const auto=parts.filter(p=>p.exportRepair?.inspection?.repairedBodies).length;return (count?'重複面・内部面を'+count+'枚取り除き、閉じた形状であることを確認しました。':'')+(auto?auto+' 部品を色を保って自動修復・再検査しました。元のモデルは変更していません。':'');
}

export function color3mfPreviewParts(parts,{rawColors=false}={}){
 let paintIndex=0;
 return parts.flatMap((part,sourcePart)=>{
  const ranges=part.sourceRanges??[{id:part.group?.id??part.id,color:part.color,start:0,count:part.triangles.length/3}];
  return ranges.filter(range=>range.count>0).map(({id,color,start,count})=>{
   const whole=count===part.triangles.length/3;
   const triangles=whole?part.triangles:part.triangles.slice(start*3,(start+count)*3);
   const paints=whole?part.colors:part.colors?.slice(start,start+count);
   const mixed=paints?.some(value=>value!==paints[0]);
   const base=mixed?color:(paints?.[0]??part.color);
   let brushUnderlay;
   if(rawColors&&part.brushBaseColors?.length){
    brushUnderlay=Array(count);for(const r of part.brushBaseColors){const a=Math.max(0,r.start-start),b=Math.min(count,r.start+r.count-start);if(b>a)brushUnderlay.fill(r.color,a,b);}
   }
   return {id,vertices:part.vertices,triangles,color:rawColors?base:colorChoiceRgb(base),
    ...(brushUnderlay?{brushUnderlay}:{}),
    ...(rawColors?{paintIndex:paintIndex++,sourcePart,faceStart:start,...(part.ribPlate?{ribPlate:part.ribPlate}:{})}:{}),
    ...(mixed?{faceColors:rawColors?paints:paints.map(colorChoiceRgb)}:{})};
  });
 });
}

// Bambu stores an unsplit painted triangle as a stream of reversed hex nibbles.
// State 0 inherits the volume's filament. Filament slots are one-based.
export function bambuPaintCode(filament){
 if(filament<3)return String(filament*4);
 const extra=filament-3;
 return (extra%15).toString(16).toUpperCase()+'F'.repeat(Math.floor(extra/15))+'C';
}

// Vertex references are non-negative integer indices. Write just these as
// ASCII digits. Vertex coordinates still use the original JS number strings.
function writeIndex(buffer,offset,n){
 if(!Number.isSafeInteger(n)||n<0)throw Error('3MFの三角形の参照先が不正です');
 let start=offset;
 do{
  buffer[offset++]=48+n%10;
  n=Math.floor(n/10);
 }while(n);
 for(let end=offset-1;start<end;start++,end--){
  const byte=buffer[start];buffer[start]=buffer[end];buffer[end]=byte;
 }
 return offset;
}

// Bambu repeats the material and paint attributes on every face. Encode
// them once per slot and reuse a bounded block across parts and ZIP writes.
function* bambuTriangles(buffer,triangles,{defaultIndex,faces}){
 const encoder=new TextEncoder(),suffixes=[];
 const first=encoder.encode('<triangle v1="'),second=encoder.encode('" v2="'),third=encoder.encode('" v3="');
 let used=0;
 for(let i=0;i<triangles.length;i+=3){
  const paint=faces?faces[i/3]:defaultIndex;
  if(!suffixes[paint]){
   const assignment=faces?' paint_color="'+bambuPaintCode(paint+1)+'"':'';
   suffixes[paint]=encoder.encode('" pid="1" p1="'+paint+'" p2="'+paint+'" p3="'+paint+'"'+assignment+'/>');
  }
  const suffix=suffixes[paint];
  // A safe integer has at most 16 decimal digits.
  if(used+first.length+second.length+third.length+3*16+suffix.length>buffer.length){
   yield buffer.subarray(0,used);used=0;
  }
  buffer.set(first,used);used=writeIndex(buffer,used+first.length,triangles[i]);
  buffer.set(second,used);used=writeIndex(buffer,used+second.length,triangles[i+1]);
  buffer.set(third,used);used=writeIndex(buffer,used+third.length,triangles[i+2]);
  buffer.set(suffix,used);used+=suffix.length;
 }
 if(used)yield buffer.subarray(0,used);
}

function colorModel(parts,{assemblyName,bambuA1Mini=false,placement,printProfile,candidateMetadata,filamentOrder}={}){
 const materials=[],palette=new Map(),build=[],groups=new Map(),usedColors=new Set();
 const ordered=bambuA1Mini&&filamentOrder?.length>0,paletteColors=ordered?filamentOrder.map(c=>c.toLowerCase()):[];
 paletteColors.forEach((c,i)=>{if(!palette.has(c))palette.set(c,i);});
 function colorIndex(color,slot){
  const key=ordered?color.toLowerCase():color;
  if(ordered){
   usedColors.add(key);
   if(Number.isInteger(slot)&&paletteColors[slot]===key)return slot;
   if(!palette.has(key))throw Error('出力する面の色がフィラメントの並びに見つかりません。');
  }
  if(!palette.has(key)){
   if(bambuA1Mini&&paletteColors.length===32)throw Error('Bambu Studioの面の色分けは32色までです。色数を減らすか「3MF（色付き）」で保存してください。');
   palette.set(key,paletteColors.length);paletteColors.push(key);
  }
  return palette.get(key);
 }
 const assembly=assemblyName&&parts.length>1?{id:Symbol(),name:assemblyName}:null;
 for(const [index,part] of parts.entries()){
  const defaultIndex=colorIndex(part.colors?.[0]??part.color,part.filamentSlot);
  // The palette precedes the mesh in 3MF. Discover colors in original
  // face order before streaming the XML, keeping only the paint indices.
  const painted=!!part.colors||(ordered&&!!part.faceFilamentSlots);
  // Studio supports at most 32 slots. General 3MF has a larger palette.
  const FaceIndex=bambuA1Mini?Uint8Array:Uint32Array;
  const faces=painted?new FaceIndex(part.triangles.length/3):null;
  if(faces)for(let i=0;i<faces.length;i++)faces[i]=colorIndex(part.colors?.[i]??part.color,part.faceFilamentSlots?.[i]??part.filamentSlot);
  materials.push({defaultIndex,faces});
  if(part.brimWidth!==undefined&&(!Number.isFinite(part.brimWidth)||part.brimWidth<0||part.brimWidth>20))throw Error('3MFのブリム幅を確認してください。');
  const entry={id:index+2,name:part.name,filament:defaultIndex+1,brimWidth:part.brimWidth,disableAutoSupport:part.disableAutoSupport===true};
  // A slicer support override belongs to a build object, not a material volume.
  // Keep each braced body independent even in an otherwise grouped assembly.
  const parent=part.disableAutoSupport===true||part.brimWidth!==undefined?(part.group||{id:Symbol(),name:part.name}):assembly||part.group;
  if(parent){
   let group=groups.get(parent.id);
   if(!group){group={id:parts.length+2+groups.size,name:parent.name,filament:entry.filament,disableAutoSupport:part.disableAutoSupport===true,brimWidth:part.brimWidth,parts:[]};groups.set(parent.id,group);build.push(group);}
   if(group.brimWidth!==part.brimWidth||group.disableAutoSupport!==(part.disableAutoSupport===true))throw Error('同じ印刷ボディ内でブリム・サポート設定が異なります。');group.parts.push(entry);
  }else build.push(entry);
 }
 // Keep the chosen hue and give each filament a distinct swatch if RGB values coincide.
 const reserved=new Set(paletteColors.map(colorChoiceRgb));
 const used=new Set(paletteColors.filter(color=>!isClearColor(color)));
 const swatches=paletteColors.map(color=>{
  let rgb=colorChoiceRgb(color);
  if(!ordered&&isClearColor(color)&&used.has(rgb)){
   let marker=parseInt(rgb.slice(1),16);
   do{marker=(marker-1+0x1000000)%0x1000000;rgb='#'+marker.toString(16).padStart(6,'0');}
   while(reserved.has(rgb));
   reserved.add(rgb);
  }
  used.add(rgb);
  return rgb.toUpperCase();
 });
 const colors=swatches.map(rgb=>'<m:color color="'+rgb+'FF"/>').join('');
 const transform=placement?' transform="'+[placement.scale,0,0,0,placement.scale,0,0,0,placement.scale,...placement.offset].join(' ')+'"':'';
 const items=build.map(({id})=>'<item objectid="'+id+'"'+transform+'/>').join('');
 // Studio opens project settings only for its native Application signature.
 const header=bambuA1Mini?'<metadata name="Application">BambuStudio-02.04.00.70</metadata><metadata name="Designer">FORMA CAD</metadata><metadata name="BambuStudio:3mfVersion">1</metadata>':
  '<metadata name="Application">FormaCAD</metadata>'+(groups.size?'<metadata name="BambuStudio:3mfVersion">1</metadata>':'');
 function* model(){
  const triangleBuffer=bambuA1Mini?new Uint8Array(128*1024):null;
  yield '<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xml:lang="ja" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:m="http://schemas.microsoft.com/3dmanufacturing/material/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021" xmlns:forma="urn:forma-cad:metadata" requiredextensions="m">'+header+(candidateMetadata?'<metadata name="forma:Candidate" preserve="1">'+xmlAttribute(JSON.stringify(candidateMetadata))+'</metadata>':'')+'<resources><m:colorgroup id="1">'+colors+'</m:colorgroup>';
  for(const [index,part] of parts.entries()){
   const {defaultIndex,faces}=materials[index];
   yield '<object id="'+(index+2)+'" type="model" name="'+xmlAttribute(part.name)+'" pid="1" pindex="'+defaultIndex+'"><mesh><vertices>';
   for(let i=0;i<part.vertices.length;i+=3){
    const x=part.vertices[i],y=part.vertices[i+1],z=part.vertices[i+2];
    yield '<vertex x="'+x+'" y="'+y+'" z="'+z+'"/>';
   }
   yield '</vertices><triangles>';
   if(bambuA1Mini)yield* bambuTriangles(triangleBuffer,part.triangles,materials[index]);
   else for(let i=0;i<part.triangles.length;i+=3){
    const a=part.triangles[i],b=part.triangles[i+1],c=part.triangles[i+2];
    const paint=faces?faces[i/3]:defaultIndex;
    yield '<triangle v1="'+a+'" v2="'+b+'" v3="'+c+'" pid="1" p1="'+paint+'" p2="'+paint+'" p3="'+paint+'"/>';
   }
   yield '</triangles></mesh></object>';
  }
  for(const group of groups.values())yield '<object id="'+group.id+'" type="model" name="'+xmlAttribute(group.name)+'"><components>'+group.parts.map(part=>'<component objectid="'+part.id+'"/>').join('')+'</components></object>';
  yield '</resources><build>'+items+'</build></model>';
 }
 const meta=(key,value)=>'<metadata key="'+key+'" value="'+xmlAttribute(String(value))+'"/>';
 const objectsConfig=build.map(item=>'<object id="'+item.id+'">'+meta('name',item.name)+meta('extruder',item.filament??1)+(item.disableAutoSupport?meta('enable_support','0'):'')+(item.brimWidth!==undefined||item.disableAutoSupport?meta('brim_type',(item.brimWidth??2.5)>0?'outer_only':'no_brim')+meta('brim_width',item.brimWidth??2.5):'')+(item.parts||[]).map(part=>'<part id="'+part.id+'" subtype="normal_part">'+meta('name',part.name)+meta('extruder',part.filament)+meta('matrix','1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1')+'</part>').join('')+'</object>').join('');
 const plate='<plate>'+meta('plater_id',1)+build.map((item,index)=>'<model_instance>'+meta('object_id',item.id)+meta('instance_id',0)+meta('identify_id',index+1)+'</model_instance>').join('')+'</plate>';
 const config={};if(printProfile)config['Metadata/forma_print_profile.json']=JSON.stringify(readPrintProfile(printProfile));
 if(bambuA1Mini||groups.size)config['Metadata/model_settings.config']='<?xml version="1.0" encoding="UTF-8"?><config>'+objectsConfig+plate+'</config>';
 if(bambuA1Mini)config['Metadata/project_settings.config']=JSON.stringify(bambuA1MiniProject(swatches,printProfile));
 return {model,config,colorCount:ordered?usedColors.size:palette.size};
}

export function packColor3mf(parts,options){
 const {model,config,colorCount}=colorModel(parts,options);
 return {data:pack3mf(model,config),colorCount};
}

export async function packColor3mfAsync(parts,options={}){
 const {isCurrent,background,...settings}=options;
 const local=async()=>{
  const {model,config,colorCount}=colorModel(parts,options);
  return {data:await pack3mfAsync(model,config,isCurrent,options.asBlob),colorCount};
 };
 if(!canOffload(parts,background))return local();
 const data=parts.map(({exportRepair,brep,sourceRanges,brushBaseColors,...part})=>part);
 return exportWork('色付き3MFの変換と圧縮','3mf',{parts:data,options:settings},local,isCurrent,background);
}

export async function createColor3mf(parts,options){
 return packColor3mf(await prepareColor3mfParts(parts,options));
}
