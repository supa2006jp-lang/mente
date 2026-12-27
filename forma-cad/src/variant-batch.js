import {Box3,Vector3} from 'three';
import {cadPosition} from './cad-coordinates.js';
import {resolveDimensionRules} from './dimension-rules.js';
import {planNamedDimensionChange} from './named-dimensions.js';
import {rebuild} from './geometry.js';
import {stlMeshSnapshot,createPreciseStl} from './stl-export-mesh.js';
import {refreshLinkedExportBodies} from './linked-copies.js';
import {variantColorParts} from './variant-colors.js';
import {readPrintProfile} from './project-session.js';
import {zipSync,strToU8} from 'three/addons/libs/fflate.module.js';
const filename=s=>String(s).replace(/[<>:"/\\|?*\u0000-\u001f]/g,'_').replace(/[. ]+$/,'').slice(0,70)||'サイズ';
export function variantArchive(rows,files,format,printProfile){const packed={...files,'結果.json':strToU8(JSON.stringify({units:'mm',format,printProfile:readPrintProfile(printProfile),rows},null,2))};return {rows,files,bytes:zipSync(packed,{level:1})};}
export async function prepareVariant({features,dimensions,rules,set,run}){const values=resolveDimensionRules({...dimensions,...set.values},rules),plan=planNamedDimensionChange(features,dimensions,values),legacy=plan.next.findIndex(f=>f.kind==='extrusion'&&f.operation!=='new'&&!f.cadResult),start=Math.min(plan.start,legacy<0?plan.next.length:legacy);const next=start<plan.next.length?(await run(plan.next,{type:'replay',before:features,start,repairDimensions:values})).features:features;return {values,features:next};}
export function variantBounds(bodies,printProfile){const box=new Box3(),point=new Vector3();for(const body of bodies.values()){body.updateMatrixWorld(true);const p=cadPosition(body.geometry);for(let i=0;i<p.count;i++)box.expandByPoint(point.fromBufferAttribute(p,i).applyMatrix4(body.matrixWorld));}if(box.isEmpty())throw Error('出力するソリッドがありません。');const size=box.getSize(new Vector3()).toArray(),bed=readPrintProfile(printProfile).bed;return {size,bed,fits:size.every((n,i)=>n<=bed[i]+1e-6)};}
export async function previewVariant(config,{thumbnail}={}){const prepared=await prepareVariant(config),bodies=rebuild(prepared.features);try{return {...prepared,...variantBounds(bodies,config.printProfile),thumbnail:thumbnail?.(bodies,prepared.features)||null};}finally{bodies.forEach(b=>b.geometry.dispose());}}
export async function generateVariants({features,dimensions,rules,sets,format,run,printProfile,isCurrent=()=>true,onProgress=()=>{},checkpoint,onCheckpoint=()=>{},retryFailed=false,prepared=new Map()}){
 if(!sets.length||sets.length>40||!['stl','3mf'].includes(format))throw Error('寸法セットと出力形式を選択してください。');
 const files={...(checkpoint?.files||{})},rows=sets.map((s,i)=>checkpoint?.rows?.[i]||{name:s.name,status:'pending'});let total=Object.values(files).reduce((n,b)=>n+b.byteLength,0);
 const current=()=>{if(!isCurrent())throw Object.assign(Error('一括生成を中止しました。'),{code:'cancelled'});};
 for(const [i,set]of sets.entries()){
  current();if(retryFailed?rows[i].status!=='error':rows[i].status!=='pending')continue;
  onProgress({index:i+1,count:sets.length,name:set.name,rows:[...rows]});let meshes;
  try{
   const candidate=prepared.get(set.id)||await prepareVariant({features,dimensions,rules,set,run}),values=candidate.values,next=candidate.features;current();meshes=rebuild(next);let bytes;
   if(format==='stl'){let bodies=stlMeshSnapshot(next,meshes,new Set(meshes.keys()));bodies=await refreshLinkedExportBodies(next,bodies,run);current();const data=await createPreciseStl(bodies,run,{isCurrent});bytes=new Uint8Array(data.buffer,data.byteOffset,data.byteLength);}
   else{const parts=await variantColorParts(next,meshes,run,isCurrent);const {packColor3mf}=await import('./color-3mf.js');current();bytes=packColor3mf(parts,{assemblyName:set.name,printProfile:readPrintProfile(printProfile)}).data;}
   current();if(total+bytes.byteLength>256*1024*1024)throw Error('一括出力の合計が256 MBを超えます。セット数を減らしてください。');total+=bytes.byteLength;
   const name=String(i+1).padStart(2,'0')+'_'+filename(set.name)+'.'+format;files[name]=bytes;rows[i]={name:set.name,status:'ok',file:name,bytes:bytes.byteLength,values};
  }catch(e){current();rows[i]={name:set.name,status:'error',error:e.message};}finally{meshes?.forEach(b=>b.geometry.dispose());}
  await onCheckpoint({rows:[...rows],files:{...files}});current();onProgress({index:i+1,count:sets.length,rows:[...rows]});
 }
 current();return variantArchive(rows,files,format,printProfile);
}
