import {assemblePlateZip} from './plate-archive.js';
import {binaryTriangles} from './stl-binary.js';
import {packColor3mfAsync} from './color-3mf.js';
import {checkColorParts} from './export-mesh-check.js';
import {exportGeometryKey} from './export-repair-cache.js';

async function run({action,parts,options,reuse}){
 switch(action){
  case 'index':return checkColorParts(parts,reuse);
  case 'keys':{
   const keys=[];
   for(const body of parts)keys.push(await exportGeometryKey(body,options));
   return keys;
  }
  case 'stl':return binaryTriangles(parts);
  case '3mf':return packColor3mfAsync(parts,options);
  case 'plate-zip':return assemblePlateZip(parts);
  default:throw Error('出力形式が不正です');
 }
}
self.onmessage=async({data:{id,payload}})=>{
 try{
  const result=await run(payload);
  const data=result?.data??result;
  self.postMessage({id,result},ArrayBuffer.isView(data)?[data.buffer]:[]);
 }catch(e){self.postMessage({id,error:e.message||String(e),code:e.code});}
};
