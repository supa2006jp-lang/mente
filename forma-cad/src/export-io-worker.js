import {exportGeometryReceiver} from './export-geometry-cache.js';
import {readExportPacket,inspectionPacket} from './export-transfer.js';
import {assemblePlateZip} from './plate-archive.js';
import {binaryTriangles,binaryWithChecks} from './stl-binary.js';
import {packWorker3mf} from './color-3mf.js';
import {create3mfReuse} from './color-3mf-reuse.js';
import {checkColorParts} from './export-mesh-check.js';
import {exportLookup} from './export-repair-cache.js';

const reuseColor=create3mfReuse(),geometry=exportGeometryReceiver();
async function run({action,parts,options,reuse,checks,native}){
 switch(action){
  case 'index':return checkColorParts(parts,reuse,checks);
  case 'keys':{
   const keys=[];
   for(const body of parts)keys.push(await exportLookup(body,options));
   return keys;
  }
  case 'stl':return native?.length?binaryWithChecks(parts,native):binaryTriangles(parts);
  case '3mf':return packWorker3mf(parts,options,reuseColor);
  case 'plate-zip':return assemblePlateZip(parts);
  default:throw Error('出力形式が不正です');
 }
}
self.onmessage=async({data:{id,payload}})=>{
 try{
  const memo=!!payload.wire?.geometry;
  const input=readExportPacket(payload,geometry);
  if(!input){self.postMessage({id,result:{needExportGeometry:true}});return;}
  const result=await run(input);
  const reply=result=>memo?{exportResult:result,storedGeometry:geometry.acknowledge()}:result;
  if(payload.action==='index'){
   const out=inspectionPacket(result);
   self.postMessage({id,result:reply(out.result)},out.transfer);
   return;
  }
  const data=result?.data??result;
  self.postMessage({id,result:reply(result)},ArrayBuffer.isView(data)?[data.buffer]:[]);
 }catch(e){self.postMessage({id,error:e.message||String(e),code:e.code});}
};
