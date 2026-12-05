import {Zip,ZipPassThrough} from 'three/addons/libs/fflate.module.js';
const pause=()=>new Promise(r=>setTimeout(r,0));
export async function packCandidatePlate(parts,options,{signal,isCurrent=()=>true}={}){
 if(signal?.aborted||!isCurrent())throw Error('保存を中止しました。');
 if(typeof Worker==='undefined'){await pause();const {packColor3mf}=await import('./color-3mf.js');return packColor3mf(parts,options).data;}
 return new Promise((resolve,reject)=>{const url=new URL('./rib-candidate-pack-worker.js',import.meta.url);url.search=new URL(import.meta.url).search;const worker=new Worker(url,{type:'module'});let done=false;const finish=(error,data)=>{if(done)return;done=true;signal?.removeEventListener('abort',abort);worker.terminate();if(error)reject(error);else if(!isCurrent())reject(Error('条件が変わったため保存を中止しました。'));else resolve(data);},abort=()=>finish(Error('保存を中止しました。'));signal?.addEventListener('abort',abort,{once:true});worker.onmessage=({data})=>finish(data.error?Error(data.error):null,data.data);worker.onerror=e=>finish(Error(e.message||'3MFの作成に失敗しました。'));const clean=parts.map(({brep,source,...part})=>part);try{worker.postMessage({parts:clean,options});}catch(e){finish(e);}if(signal?.aborted)abort();});
}
export function streamingArchive({sink,signal,isCurrent=()=>true,collect='bytes',progress=()=>{}}={}){
 const chunks=[],pending=[];let error=null,finished=false,bytes=0,closed=false;
 const check=()=>{if(error)throw error;if(signal?.aborted||!isCurrent())throw Error('保存を中止しました。');};
 const zip=new Zip((e,data,final)=>{if(e)error=e;else {pending.push(data);finished=final;}});
 async function flush(){check();while(pending.length){const chunk=pending.shift();if(sink)await sink.write(chunk);else chunks.push(chunk);bytes+=chunk.length;check();}progress(bytes);}
 return {get bytes(){return bytes;},async add(name,data){check();const entry=new ZipPassThrough(name);zip.add(entry);for(let at=0;at<data.length||at===0;at+=262144){check();entry.push(data.subarray(at,Math.min(at+262144,data.length)),at+262144>=data.length);await flush();await pause();}},async finish(){check();zip.end();await flush();if(!finished)throw Error('ZIPの終了処理に失敗しました。');if(sink){await sink.close();closed=true;return {bytes};}closed=true;if(collect==='blob')return {blob:new Blob(chunks,{type:'application/zip'}),bytes};const data=new Uint8Array(bytes);let at=0;for(const c of chunks){data.set(c,at);at+=c.length;}chunks.length=0;return {data,bytes};},async abort(){zip.terminate();pending.length=0;chunks.length=0;if(!closed)await sink?.abort?.();closed=true;}};
}
