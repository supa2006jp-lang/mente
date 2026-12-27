import {PROJECT_MAX_BYTES,utf8ByteLength,assertProjectBytes,projectByteLimit} from './project-limits.js';
import {projectJsonPieces} from './save-fragments.js';
const compressedFormat='forma-cad-compressed';

function decodeBase64(text){
 if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(text);
 const binary=atob(text),bytes=new Uint8Array(binary.length);
 for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
 return bytes;
}
function base64(bytes){
 if(typeof bytes.toBase64==='function')return bytes.toBase64();
 const chunks=[];
 for(let i=0;i<bytes.length;i+=32768)chunks.push(String.fromCharCode(...bytes.subarray(i,i+32768)));
 return btoa(chunks.join(''));
}
export async function readBytes(stream,maxBytes=PROJECT_MAX_BYTES){
 const reader=stream.getReader(),chunks=[];let size=0;
 try{
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>maxBytes){await reader.cancel();assertProjectBytes(size,'展開後の作業データ',maxBytes);}chunks.push(value);}
 }finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let at=0;for(const chunk of chunks){bytes.set(chunk,at);at+=chunk.byteLength;}return bytes;
}

// Decode incrementally. Keep the byte budget on the uncompressed stream,
// including incomplete UTF-8 sequences that straddle chunk boundaries.
async function readCompressedText(gzip,limit){
 const decoder=new TextDecoder('utf-8',{fatal:true});
 const reader=new Blob([gzip]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
 let size=0,text='';
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   size+=value.byteLength;
   assertProjectBytes(size,'展開後の作業データ',limit);
   text+=decoder.decode(value,{stream:true});
  }
  return {text:text+decoder.decode(),size};
 }catch(error){
  try{await reader.cancel();}catch{}
  throw error;
 }finally{reader.releaseLock();}
}

// A local File or an IndexedDB Blob is cheap to pass to the worker. Enforce
// both the original size limit here and the decoded JSON limit below.
export async function projectText(input,options){
 if(typeof Blob==='undefined'||!(input instanceof Blob))return input;
 assertProjectBytes(input.size,'ファイル',projectByteLimit(options?.maxBytes));
 return input.text();
}

const yieldToUI=()=>globalThis.scheduler?.yield?.()??new Promise(resolve=>setTimeout(resolve,0));

// Blob encodes strings synchronously. Give input and painting a turn between
// large pieces and never split a UTF-16 surrogate pair at the boundary.
async function downloadBlob(text,limit){
 const parts=[];
 let bytes=0;
 for(let start=0;start<text.length;){
  if(text.length>=2_000_000)await yieldToUI();
  let end=Math.min(start+4*1024*1024,text.length);
  const last=text.charCodeAt(end-1);
  if(end<text.length&&last>=0xd800&&last<=0xdbff)end++;
  const part=new Blob([text.slice(start,end)]);
  bytes+=part.size;
  assertProjectBytes(bytes,'作業データ（展開後）',limit);
  parts.push(part);start=end;
 }
 return new Blob(parts,{type:'application/json'});
}

const blobThreshold=4*1024*1024;

// Hold at most one input batch and one unfinished base64 group between
// calls. TextEncoder encodes lone surrogates as U+FFFD, so carry the last
// high surrogate to the next chunk even across fragment boundaries.
function* utf8Chunks(pieces){
 const encoder=new TextEncoder(),batch=256*1024;
 let text='';
 for(const piece of pieces){
  for(let start=0;start<piece.length;){
   const end=Math.min(start+batch-text.length,piece.length);
   text+=piece.slice(start,end);start=end;
   if(text.length<batch)continue;
   const last=text.charCodeAt(batch-1),keep=last>=0xd800&&last<=0xdbff;
   yield encoder.encode(keep?text.slice(0,-1):text);
   text=keep?text.slice(-1):'';
  }
 }
 if(text)yield encoder.encode(text);
}

async function gzipPieces(pieces,{maxBytes,allowBlobOnly}){
 if(typeof CompressionStream!=='function'||typeof ReadableStream!=='function')return;
 const limit=projectByteLimit(maxBytes),input=utf8Chunks(pieces);
 let size=0,gzipSize=0,tail=new Uint8Array(0);
 const source=new ReadableStream({
  pull(controller){
   const {value,done}=input.next();
   if(done)return controller.close();
   size+=value.byteLength;
   assertProjectBytes(size,'作業データ（展開後）',limit);
   controller.enqueue(value);
  },
  cancel(){input.return();}
 });
 const reader=source.pipeThrough(new CompressionStream('gzip')).getReader();
 const parts=['{"format":"'+compressedFormat+'","version":1,"encoding":"gzip-base64","data":"'];
 try{
  while(true){
   const {value,done}=await reader.read();
   if(done)break;
   gzipSize+=value.byteLength;
   assertProjectBytes(gzipSize,'圧縮データ',limit+Math.ceil(limit/1000)+65536);
   let chunk=value;
   if(tail.length){
    chunk=new Uint8Array(tail.length+value.length);
    chunk.set(tail);chunk.set(value,tail.length);
   }
   const end=chunk.length-chunk.length%3;
   if(end)parts.push(base64(chunk.subarray(0,end)));
   tail=chunk.slice(end);
  }
 }catch(error){
  try{await reader.cancel();}catch{}
  throw error;
 }finally{reader.releaseLock();}
 if(tail.length)parts.push(base64(tail));
 parts.push('"}');
 const bytes=parts[0].length+4*Math.ceil(gzipSize/3)+2;
 if(bytes>=size)return;
 const data=allowBlobOnly&&size>=blobThreshold?{blob:new Blob(parts,{type:'application/json'})}:{text:parts.join('')};
 return {...data,compressed:true,bytes,originalBytes:size};
}

// The worker owns this immutable job. It can regenerate the fragments for
// the rare case where the ordinary file is smaller than the gzip envelope.
export async function encodeWorkerProject(document,options,chunks,pieces){
 const packed=await gzipPieces(pieces??projectJsonPieces(document,chunks),options);
 return packed??encodeProjectParts([...(pieces??projectJsonPieces(document,chunks))],{...options,compress:false});
}

// Ordinary saves remain version-1 JSON. Lightweight saves retain the complete
// document, including native BREP, all history and the thumbnail, losslessly.
export async function encodeProjectDocument(document,{compress=false,documentOnly=false,download=false,allowBlobOnly=false,pendingPreview,maxBytes=PROJECT_MAX_BYTES}={}){
 const streamPreview=download&&!documentOnly&&!compress&&pendingPreview&&!Object.hasOwn(document,'preview');
 if(pendingPreview&&!streamPreview){
  const preview=await pendingPreview;
  if(preview)document={...document,preview};
 }
 if(documentOnly)return {document};
 if(streamPreview)await yieldToUI();
 if(compress)return encodeProjectParts([...projectJsonPieces(document)],{compress,download,allowBlobOnly,maxBytes});
 return encodeProjectText(JSON.stringify(document),{compress,download,pendingPreview,streamPreview,maxBytes});
}

// worker-only fast path for ordinary file writes. Count actual UTF-8
// bytes as we go, including non-ASCII metadata. Each piece is a complete
// JSON token or punctuation, never half a surrogate pair.
export async function encodeProjectParts(pieces,options={}){
 const limit=projectByteLimit(options.maxBytes);
 const chars=pieces.reduce((sum,piece)=>sum+piece.length,0);
 assertProjectBytes(chars,'作業データ（展開後）',limit);
 if(options.compress){
  const packed=await gzipPieces(pieces,options);
  if(packed)return packed;
  options={...options,compress:false};
 }
 const chunkSize=blobThreshold;
 if(!options.allowBlobOnly||chars<chunkSize)return encodeProjectText(pieces.join(''),options);
 const blobs=[];
 let group=[],length=0,bytes=0;
 function flush(){
  if(!group.length)return;
  const blob=new Blob(group);
  bytes+=blob.size;
  assertProjectBytes(bytes,'作業データ（展開後）',limit);
  blobs.push(blob);group=[];length=0;
 }
 for(const piece of pieces){
  group.push(piece);length+=piece.length;
  if(length>=chunkSize){flush();await yieldToUI();}
 }
 flush();
 const blob=new Blob(blobs,{type:'application/json'});
 return {blob,compressed:false,bytes,originalBytes:bytes};
}

export async function encodeProjectText(plain,{compress=false,download=false,pendingPreview,streamPreview=false,maxBytes=PROJECT_MAX_BYTES}={}){
 const limit=projectByteLimit(maxBytes);
 if(download&&!compress){
  // The preview is the last property. Prepare one UTF-8 Blob for the model
  // while reading the GPU result, then append just the missing JSON suffix.
  assertProjectBytes(plain.length,'作業データ（展開後）',limit);
  const prefix=streamPreview?plain.slice(0,-1):plain;
  let blob=await downloadBlob(prefix,limit),text=plain;
  if(streamPreview){
   const preview=await pendingPreview;
   const suffix=preview?(plain==='{}'?'':',')+'"preview":'+JSON.stringify(preview)+'}':'}';
   blob=new Blob([blob,suffix],{type:blob.type});
   if(preview)text=prefix+suffix;
  }
  assertProjectBytes(blob.size,'作業データ（展開後）',limit);
  return {text,blob,compressed:false,bytes:blob.size,originalBytes:blob.size};
 }
 if(compress){
  const packed=await gzipPieces([plain],{maxBytes});
  if(packed)return packed;
 }
 const size=utf8ByteLength(plain,limit);
 assertProjectBytes(size,'作業データ（展開後）',limit);
 return {text:plain,compressed:false,bytes:size,originalBytes:size};
}

export async function decodeProjectDocument(text,{maxBytes=PROJECT_MAX_BYTES,draftSource=false}={}){
 const limit=projectByteLimit(maxBytes);
 if(typeof text!=='string')throw Error('ファイルの内容が不正です。');
 const bytes=utf8ByteLength(text,limit);
 assertProjectBytes(bytes,'ファイル',limit);
 const document=JSON.parse(text);
 if(document?.format!==compressedFormat)return {document,compressed:false,...(draftSource?{sourceBytes:bytes}:{})};
 if(document.version!==1||document.encoding!=='gzip-base64')throw Error('対応していない軽量保存の形式です。');
 if(typeof document.data!=='string'||!document.data.length||document.data.length%4!==0||!/^[A-Za-z0-9+/]*={0,2}$/.test(document.data))throw Error('軽量保存データが壊れています。');
 if(typeof DecompressionStream!=='function')throw Error('軽量保存データを開くには、最新のChrome / Edgeなどをご利用ください。');
 let expanded;
 try{expanded=await readCompressedText(decodeBase64(document.data),limit);}
 catch(error){if(error.code==='PROJECT_SIZE_LIMIT')throw error;throw Error('軽量保存データを展開できません。ファイルが壊れていないか確認してください。');}
 let unpacked;
 try{unpacked=JSON.parse(expanded.text);}
 catch{throw Error('軽量保存データの内容を読み込めません。');}
 if(unpacked?.format!=='forma-cad'||unpacked.version!==1)throw Error('対応するFORMA CADファイルではありません。');
 return {document:unpacked,compressed:true,...(draftSource?{sourceBytes:expanded.size}:{})};
}
