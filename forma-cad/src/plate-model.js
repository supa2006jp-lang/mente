import {unzipSync,strFromU8} from 'three/addons/libs/fflate.module.js';
import {Matrix4,Vector3} from 'three';

// Studio's exported file can contain many object files. Read only the model
// and the requested plate. No relationship, path or URL is fetched externally.
const root='3D/3dmodel.model',config='Metadata/model_settings.config',limit=192*1024*1024;
const fail=()=>{throw Error('3MFの形状・単位・配置情報を確認できません。Bambu Studioのプロジェクトを選んでください。');};
function extract(bytes,plate){
 if(!(bytes instanceof Uint8Array)||bytes.length>128*1024*1024)throw Error('3MFは128 MB以内に分けてください。');
 let total=0;
 const plates=[];
 const entries=unzipSync(bytes,{filter({name,originalSize}){
  const path=/^Metadata\/plate_(\d+)\.gcode$/i.exec(name);
  if(path)plates.push(Number(path[1]));
  if(name!==config&&name!=='Metadata/plate_'+plate+'.json'&&!/^3D\/[^:]*\.model$/i.test(name)&&!(path&&+path[1]===plate))return false;
  if(!Number.isSafeInteger(originalSize)||originalSize<0||(total+=originalSize)>limit)throw Error('プレートのデータが大きすぎます。分けて保存してください。');
  return true;
 }});
 return {entries,plates:plates.sort((a,b)=>a-b)};
}
function xml(data){
 if(!data)fail();
 const text=strFromU8(data);if(/<!DOCTYPE|<!ENTITY/i.test(text))fail();
 return text.replace(/<!--[\s\S]*?-->/g,'');
}
function prop(tag,key,fallback){
 const value=new RegExp('(?:^|\\s)(?:[\\w-]+:)?'+key+'\\s*=\\s*["\\x27]([^"\\x27]*)["\\x27]').exec(tag)?.[1];
 return value??fallback;
}
function transform(tag){
 const values=prop(tag,'transform');
 if(!values)return new Matrix4();
 const a=values.trim().split(/\s+/).map(Number);
 if(a.length!==12||a.some(v=>!Number.isFinite(v)||Math.abs(v)>1e6))fail();
 return new Matrix4().fromArray([a[0],a[1],a[2],0,a[3],a[4],a[5],0,a[6],a[7],a[8],0,a[9],a[10],a[11],1]);
}
const meta=(s,k)=>prop([...s.matchAll(/<metadata\b[^>]*>/g)].find(x=>prop(x[0],'key')===k)?.[0]||'','value');
function placementKeys(text,plate){
 if(!text)return null;
 const plates=[...text.matchAll(/<plate\b[^>]*>([\s\S]*?)<\/plate>/gi)];
 const chosen=plates.find(m=>Number(meta(m[1],'plater_id'))===plate);
 if(!chosen){if(plates.length>1)fail();return null;}
 const pairs=new Set();
 for(const inst of chosen[1].matchAll(/<model_instance\b[^>]*>([\s\S]*?)<\/model_instance>/gi)){
  const id=meta(inst[1],'object_id');
  if(id)pairs.add(id+'/'+(Number(meta(inst[1],'instance_id'))||0));
 }
 return pairs.size?pairs:null;
}
export function plateModel(bytes,plate,companion){
 const {entries,plates}=extract(bytes,plate);
 if(!plates.length)throw Error('印刷経路がありません。Bambu Studioでスライスした後の3MFを選んでください。');
 if(!plates.includes(plate))return {plates,missingPlate:true};
 // Some Studio exports include a stub model with an empty <build/>.
 // A companion is needed even though that ZIP entry exists.
 const loadedRoot=entries[root]?xml(entries[root]):'';
 const external=!/<item\b/i.test(loadedRoot)||!/<object\b/i.test(loadedRoot);
 if(external&&!companion)return {plates,needsOriginal:true};
 const files=external?extract(companion,-1).entries:entries,docs=new Map(),parts=[];
 const settings=files[config]?xml(files[config]):'',selected=placementKeys(settings,plate);
 if(!selected&&plates.length>1)throw Error('プレートと形状を照合できません。1枚ずつ書き出してください。');
 const ignore=new Set();
 // IDs from separate 3D/Objects/*.model files may repeat.
 for(const group of settings.matchAll(/<object\b([^>]*)>([\s\S]*?)<\/object>/gi)){
  const owner=prop(group[1],'id');
  for(const p of group[2].matchAll(/<part\b[^>]*>/gi)){
   if(prop(p[0],'subtype','normal_part')!=='normal_part')ignore.add(owner+'/'+prop(p[0],'id'));
  }
 }
 function model(file){
  if(docs.has(file))return docs.get(file);
  const text=file===root&&!external?loadedRoot:xml(files[file]);
  if(prop(text.match(/<model\b[^>]*>/i)?.[0]||'','unit','millimeter')!=='millimeter')fail();
  const objects=new Map();
  for(const match of text.matchAll(/<object\b([^>]*)>([\s\S]*?)<\/object>/g)){
   const id=prop(match[1],'id');if(!id||objects.has(id))fail();
   objects.set(id,match[2]);
  }
  const result={objects,build:text.match(/<build\b[^>]*>([\s\S]*?)<\/build>/)?.[1]};
  docs.set(file,result);return result;
 }
 let budget=2000000,calls=0;
 function readObject(file,id,matrix,depth,owner=id){
  if(depth>8||++calls>5000)fail();
  const raw=model(file).objects.get(id);if(!raw)fail();
  if(!raw.includes('<mesh')){
   for(const c of raw.matchAll(/<component\b[^>]*>/g)){
    const cid=prop(c[0],'objectid');if(ignore.has(owner+'/'+cid))continue;
    const path=prop(c[0],'path',file).replace(/^\//,'');
    readObject(path,cid,matrix.clone().multiply(transform(c[0])),depth+1,owner);
   }
   return;
  }
  const vertices=[],triangles=[],point=new Vector3();
  // Regular Studio XML uses xyz and v1/v2/v3, in either attribute order.
  function fields(s,order){
   const vals={};
   for(const a of s.matchAll(/\s(x|y|z|v1|v2|v3)=["']([+\-.\deE]+)["']/g))vals[a[1]]=Number(a[2]);
   return order.map(k=>vals[k]);
  }
  for(const match of raw.matchAll(/<vertex\b[^>]*>/g)){
   if(vertices.length>4e6)fail();
   point.fromArray(fields(match[0],['x','y','z'])).applyMatrix4(matrix);
   if(!(point.lengthSq()<1e10))fail();vertices.push(point.x,point.y,point.z);
  }
  for(const match of raw.matchAll(/<triangle\b[^>]*>/g)){
   if(--budget<0)throw Error('三角形が200万枚を超えます。部品やプレートを分けてください。');
   const t=fields(match[0],['v1','v2','v3']);if(!t.every(n=>Number.isSafeInteger(n)&&n>=0&&n<vertices.length/3))fail();
   triangles.push(...t);
  }
  if(!triangles.length)fail();
  parts.push({id:'plate-'+parts.length,vertices:Float32Array.from(vertices),triangles:Uint32Array.from(triangles)});
 }
 const instances=new Map();
 for(const m of (model(root).build||'').matchAll(/<item\b[^>]*>/g)){
  const id=prop(m[0],'objectid'),n=instances.get(id)||0;instances.set(id,n+1);
  if(prop(m[0],'printable')==='0'||(selected&&!selected.has(id+'/'+n)))continue;
  readObject(root,id,transform(m[0]),0);
 }
 if(!parts.length)fail();
 let plateBounds;
 try{
  const box=JSON.parse(strFromU8(entries['Metadata/plate_'+plate+'.json'])).bbox_all;
  if(Array.isArray(box)&&box.length===4&&box.every(Number.isFinite))plateBounds=box;
 }catch{}
 return {plates,parts,external,plateBounds,gcode:strFromU8(entries['Metadata/plate_'+plate+'.gcode'])};
}
