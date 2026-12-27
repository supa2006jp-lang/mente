import {Zip,ZipPassThrough} from 'three/addons/libs/fflate.module.js';
import {exportWork} from './export-jobs.js';

// 3MF members are already compressed. Keep them as immutable Blobs between
// jobs and stream each one into the outer ZIP without a second full buffer.
export async function assemblePlateZip(parts,isCurrent=()=>true){
 const chunks=[];
 let complete=false;
 const archive=new Zip((error,chunk,last)=>{
  if(error)throw error;
  chunks.push(chunk);complete=last;
 });
 const check=()=>{if(!isCurrent())throw Error('モデルが変更されたため一括出力を中止しました。');};
 check();
 try{
  for(const {name,data} of parts){
   check();
   const file=new ZipPassThrough(name);
   archive.add(file);
   for(let i=0;i<data.size;i+=512*1024){
    const bytes=await data.slice(i,i+512*1024).arrayBuffer();
    check();file.push(new Uint8Array(bytes),false);
   }
   file.push(new Uint8Array(0),true);
  }
  archive.end();
  if(!complete)throw Error('プレートのZIPを作成できませんでした。');
  return new Blob(chunks,{type:'application/zip'});
 }catch(e){archive.terminate();throw e;}
}
export function zipLayoutPlates(parts,isCurrent){
 return exportWork('プレートのZIP作成','plate-zip',{parts},()=>assemblePlateZip(parts,isCurrent),isCurrent,true);
}
