import {PROJECT_MAX_BYTES,assertProjectBytes} from './project-limits.js';
const manifestName='project.forma.parts.json',format='forma-cad-parts',encoder=new TextEncoder();
const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
const guard=current=>{if(current&&!current())throw new DOMException('処理を中止しました。現在のモデルは変更していません。','AbortError');};
async function write(handle,bytes,current){guard(current);const stream=await handle.createWritable();try{await stream.write(bytes);guard(current);await stream.close();}catch(e){try{await stream.abort();}catch{}throw e;}}
export async function saveProjectParts(directory,document,{current,onProgress}={}){
 if(document.format!=='forma-cad'||document.version!==1||!Array.isArray(document.features))throw Error('作業データの形式が不正です');
 const chunks=await directory.getDirectoryHandle('chunks',{create:true}),features=[],fields=[],entries=[...document.features.map((v,i)=>({kind:'feature',key:i,value:v})),...Object.entries(document).filter(([k,v])=>k!=='features'&&v!==undefined).map(([key,value])=>({kind:'field',key,value}))];let bytes=0,written=0,reused=0;
 for(const [i,entry]of entries.entries()){
  guard(current);const plain=encoder.encode(JSON.stringify(entry.value));bytes+=plain.length;assertProjectBytes(bytes,'分割保存の展開後容量');const hash=await digest(plain),name=hash+'.json.gz';let exists=false;
  try{const existing=await(await chunks.getFileHandle(name)).getFile();exists=existing.size>0;}catch(e){if(e.name!=='NotFoundError')throw e;}
  if(!exists){const packed=await new Response(new Blob([plain]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();await write(await chunks.getFileHandle(name,{create:true}),packed,current);written++;}else reused++;
  (entry.kind==='feature'?features:fields).push({key:entry.key,hash,bytes:plain.length});onProgress?.({completed:i+1,total:entries.length,written,reused});await new Promise(r=>setTimeout(r,0));
 }
 const manifest={format,version:1,features,fields,bytes};guard(current);await write(await directory.getFileHandle(manifestName,{create:true}),JSON.stringify(manifest),current);return {written,reused,bytes};
}
async function bounded(stream,limit){const reader=stream.getReader(),chunks=[];let size=0;try{while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>limit){await reader.cancel();throw Error('分割データの展開後容量が不正です');}chunks.push(value);}}finally{reader.releaseLock();}const bytes=new Uint8Array(size);let offset=0;for(const v of chunks){bytes.set(v,offset);offset+=v.length;}return bytes;}
export async function loadProjectParts(directory,{current,onProgress,onFeature}={}){
 const file=await(await directory.getFileHandle(manifestName)).getFile();if(file.size>1024*1024)throw Error('分割保存の目録が大きすぎます');const m=JSON.parse(await file.text());
 if(m.format!==format||m.version!==1||!Array.isArray(m.features)||m.features.length>150||!Array.isArray(m.fields)||m.fields.length>80)throw Error('対応する分割保存ファイルではありません');
 const rows=[...m.features,...m.fields];let sum=0;const keys=new Set();for(const [i,row]of rows.entries()){if(!/^[a-f0-9]{64}$/.test(row.hash)||!Number.isSafeInteger(row.bytes)||row.bytes<1)throw Error('分割データの指定が不正です');sum+=row.bytes;if(i<m.features.length){if(row.key!==i)throw Error('工程の順番が不正です');}else{if(typeof row.key!=='string'||['features','__proto__','constructor','prototype'].includes(row.key)||keys.has(row.key))throw Error('保存項目が不正です');keys.add(row.key);}}assertProjectBytes(sum,'分割データの容量');if(sum!==m.bytes)throw Error('保存容量が一致しません');
 const chunks=await directory.getDirectoryHandle('chunks'),result={features:[]};
 for(const [i,row]of rows.entries()){
  guard(current);const file=await(await chunks.getFileHandle(row.hash+'.json.gz')).getFile();if(file.size>PROJECT_MAX_BYTES)throw Error('分割ファイルが大きすぎます');const bytes=await bounded(file.stream().pipeThrough(new DecompressionStream('gzip')),row.bytes);guard(current);if(bytes.length!==row.bytes||await digest(bytes)!==row.hash)throw Error('分割データが壊れています：'+row.key);
  const value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));if(i<m.features.length){result.features.push(value);await onFeature?.(value,i,m.features.length);}else result[row.key]=value;onProgress?.({completed:i+1,total:rows.length,bytes:m.bytes});await new Promise(r=>setTimeout(r,0));
 }
 if(result.format!=='forma-cad'||result.version!==1)throw Error('作業データの形式が不正です');guard(current);return result;
}
// Read-only folder selection for browsers without File System Access (Firefox).
export function directoryFromFiles(files){const map=new Map();for(const file of files){const parts=(file.webkitRelativePath||file.name).split('/');if(parts.length>1)parts.shift();map.set(parts.join('/'),file);}const at=prefix=>({async getDirectoryHandle(name){return at(prefix+name+'/');},async getFileHandle(name){const file=map.get(prefix+name);if(!file)throw new DOMException('ファイルがありません：'+name,'NotFoundError');return {getFile:async()=>file};}});return at('');}
