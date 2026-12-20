import {pack3mf,modelXmlWriter,xmlAttribute as xml} from './pack-3mf.js';
import {indexedPrintSupportMesh} from './print-support-3mf-mesh.js';
export function printSupport3mf(pkg){
 if(!pkg?.bodies?.length||!pkg.blockers?.length||!pkg.complete)throw Error('薄壁型の配置が完了してから3MFを出力してください');
 if(!Number.isFinite(pkg.layerHeight)||pkg.layerHeight<.06||pkg.layerHeight>.4)throw Error('積層ピッチが不正です');
 const parts=[...pkg.bodies.map(o=>({...o,type:'normal_part'})),...pkg.blockers.map((o,i)=>({...o,id:'自動サポート除外 '+(i+1),type:'support_blocker'}))],group=parts.length+1;
 const objects=modelXmlWriter();
 for(const [i,part] of parts.entries()){
  let o;try{o=indexedPrintSupportMesh(part);}catch(e){throw Error((part.id||'部品')+'：'+e.message);}
  objects.write('<object id="'+(i+1)+'" type="model"><mesh><vertices>');
  for(let j=0;j<o.vertices.length;j+=3)objects.write('<vertex x="'+o.vertices[j]+'" y="'+o.vertices[j+1]+'" z="'+o.vertices[j+2]+'"/>');
  objects.write('</vertices><triangles>');
  for(let j=0;j<o.triangles.length;j+=3)objects.write('<triangle v1="'+o.triangles[j]+'" v2="'+o.triangles[j+1]+'" v3="'+o.triangles[j+2]+'"/>');
  objects.write('</triangles></mesh></object>');
 }
 const model=objects.finish('<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Application">FormaCAD</metadata><metadata name="BambuStudio:3mfVersion">1</metadata><resources>','<object id="'+group+'" type="model"><components>'+parts.map((o,i)=>'<component objectid="'+(i+1)+'"/>').join('')+'</components></object></resources><build><item objectid="'+group+'"/></build></model>');
 const config='<?xml version="1.0" encoding="UTF-8"?><config><object id="'+group+'"><metadata key="name" value="FormaCAD 連結リブサポート"/><metadata key="extruder" value="1"/><metadata key="layer_height" value="'+xml(pkg.layerHeight)+'"/>'+parts.map((o,i)=>'<part id="'+(i+1)+'" subtype="'+o.type+'"><metadata key="name" value="'+xml(o.id)+'"/><metadata key="matrix" value="1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1"/></part>').join('')+'</object><plate><metadata key="plater_id" value="1"/><model_instance><metadata key="object_id" value="'+group+'"/><metadata key="instance_id" value="0"/><metadata key="identify_id" value="1"/></model_instance></plate></config>';
 return pack3mf(model,{'Metadata/model_settings.config':config});
}
export async function savePrintSupport3mf(packageOrCreate,download,isCurrent=()=>true,suggestedName='design-support.3mf'){
 const ensure=()=>{if(!isCurrent())throw Error('モデルや設定が変更されたため3MF出力を中止しました');};
 const createData=async()=>{
  ensure();
  const pkg=typeof packageOrCreate==='function'?await packageOrCreate():packageOrCreate;
  ensure();
  return printSupport3mf(pkg);
 };
 try{
  ensure();
  if(typeof window.showSaveFilePicker==='function'){
   // Open the picker while the click's user activation is still available.
   const handle=await window.showSaveFilePicker({suggestedName,types:[{description:'Bambu Studio用3MF',accept:{'model/3mf':['.3mf']}}]});
   const data=await createData();
   ensure();
   const writable=await handle.createWritable();
   try{ensure();await writable.write(data);ensure();await writable.close();}
   catch(error){await writable.abort().catch(()=>{});throw error;}
  }else{
   const entered=window.prompt('Bambu Studioで「プロジェクト」として開く3MFの名前',suggestedName);
   if(entered===null)return false;
   let name=entered.trim().replace(/[<>:"/\\|?*\u0000-\u001f]/g,'_');
   if(!name)throw Error('ファイル名を入力してください');
   if(!/\.3mf$/i.test(name))name+='.3mf';
   const data=await createData();
   ensure();download(data,name,'model/3mf');
  }
  return true;
 }catch(error){if(error.name==='AbortError')return false;throw error;}
}
