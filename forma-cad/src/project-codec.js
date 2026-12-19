import {PROJECT_MAX_BYTES,utf8ByteLength,assertProjectBytes,projectByteLimit} from './project-limits.js';
const compressedFormat='forma-cad-compressed';

function base64(bytes){
 const chunks=[];
 for(let i=0;i<bytes.length;i+=32768)chunks.push(String.fromCharCode(...bytes.subarray(i,i+32768)));
 return btoa(chunks.join(''));
}
async function readBytes(stream,maxBytes=PROJECT_MAX_BYTES){
 const reader=stream.getReader(),chunks=[];let size=0;
 try{
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>maxBytes){await reader.cancel();assertProjectBytes(size,'展開後の作業データ',maxBytes);}chunks.push(value);}
 }finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let at=0;for(const chunk of chunks){bytes.set(chunk,at);at+=chunk.byteLength;}return bytes;
}

// Ordinary saves remain version-1 JSON. Lightweight saves retain the complete
// document, including native BREP, all history and the thumbnail, losslessly.
export async function encodeProjectDocument(document,{compress=false,documentOnly=false,download=false,maxBytes=PROJECT_MAX_BYTES}={}){
 if(documentOnly)return {document};
 const limit=projectByteLimit(maxBytes),plain=JSON.stringify(document);
 // Use one UTF-8 encoding for size validation, download and the gallery hash.
 // Keep the original text for compatibility with existing gallery databases.
 if(download&&!compress){
  // A UTF-16 code unit needs at most three UTF-8 bytes. Check near-limit
  // projects in chunks before allocating a potentially oversized Blob.
  if(plain.length*3>limit)assertProjectBytes(utf8ByteLength(plain,limit),'作業データ（展開後）',limit);
  if(plain.length>=2_000_000)await new Promise(resolve=>setTimeout(resolve,0));
  const blob=new Blob([plain],{type:'application/json'});
  assertProjectBytes(blob.size,'作業データ（展開後）',limit);
  return {text:plain,blob,compressed:false,bytes:blob.size,originalBytes:blob.size};
 }
 const size=utf8ByteLength(plain,limit);
 assertProjectBytes(size,'作業データ（展開後）',limit);
 let text=plain,compressed=false;
 if(compress&&typeof CompressionStream==='function'){
  const gzip=await readBytes(new Blob([plain]).stream().pipeThrough(new CompressionStream('gzip')),limit+Math.ceil(limit/1000)+65536);
  const packed=JSON.stringify({format:compressedFormat,version:1,encoding:'gzip-base64',data:base64(gzip)});
  if(packed.length<size){text=packed;compressed=true;}
 }
 return {text,compressed,bytes:compressed?text.length:size,originalBytes:size};
}

export async function decodeProjectDocument(text,{maxBytes=PROJECT_MAX_BYTES}={}){
 const limit=projectByteLimit(maxBytes);
 if(typeof text!=='string')throw Error('ファイルの内容が不正です。');
 assertProjectBytes(utf8ByteLength(text,limit),'ファイル',limit);
 const document=JSON.parse(text);
 if(document?.format!==compressedFormat)return {document,compressed:false};
 if(document.version!==1||document.encoding!=='gzip-base64')throw Error('対応していない軽量保存の形式です。');
 if(typeof document.data!=='string'||!document.data.length||document.data.length%4!==0||!/^[A-Za-z0-9+/]*={0,2}$/.test(document.data))throw Error('軽量保存データが壊れています。');
 if(typeof DecompressionStream!=='function')throw Error('軽量保存データを開くには、最新のChrome / Edgeなどをご利用ください。');
 let bytes;
 try{const binary=atob(document.data),gzip=Uint8Array.from(binary,c=>c.charCodeAt(0));bytes=await readBytes(new Blob([gzip]).stream().pipeThrough(new DecompressionStream('gzip')),limit);}
 catch(error){if(error.code==='PROJECT_SIZE_LIMIT')throw error;throw Error('軽量保存データを展開できません。ファイルが壊れていないか確認してください。');}
 let unpacked;
 try{unpacked=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}
 catch{throw Error('軽量保存データの内容を読み込めません。');}
 if(unpacked?.format!=='forma-cad'||unpacked.version!==1)throw Error('対応するFORMA CADファイルではありません。');
 return {document:unpacked,compressed:true};
}
