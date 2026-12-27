import {Zip,ZipDeflate,ZipPassThrough,zipSync,strToU8} from 'three/addons/libs/fflate.module.js';

const contentTypes='<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/><Default Extension="config" ContentType="application/xml"/></Types>';
const relationships='<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>';

const modelPath='3D/3dmodel.model';
const empty=new Uint8Array(0);

// Coalesce small tags to avoid a TextEncoder call per triangle. Consumers
// finish each chunk before requesting the next, so reuse one UTF-8 buffer.
export function* xmlChunks(tags){
 const encoder=new TextEncoder(),buffer=new Uint8Array(256*1024);
 let used=0,pending='';
 for(const tag of tags){
  if(tag instanceof Uint8Array){
   if(used){yield buffer.subarray(0,used);used=0;}
   if(pending){yield encoder.encode(pending);pending='';}
   yield tag;
   continue;
  }
  pending+=tag;
  if(pending.length<32768)continue;
  while(pending.length){
   const {read,written}=encoder.encodeInto(pending,buffer.subarray(used));
   used+=written;
   pending=pending.slice(read);
   if(pending.length||used===buffer.length){
    yield buffer.subarray(0,used);
    used=0;
   }
  }
 }
 if(used)yield buffer.subarray(0,used);
 if(pending)yield encoder.encode(pending);
}

function startArchive(entry){
 const chunks=[];
 let size=0;
 const zip=new Zip((err,data)=>{
  if(err)throw err;
  chunks.push(data);size+=data.length;
 });
 function add(name,source){
  const file=new ZipDeflate(name,{level:6});
  zip.add(file);
  file.push(source instanceof Uint8Array?source:strToU8(source),true);
 }
 add('[Content_Types].xml',contentTypes);
 add('_rels/.rels',relationships);
 zip.add(entry);
 return (metadata,asBlob=false)=>{
  for(const [name,source] of Object.entries(metadata))add(name,source);
  zip.end();
  // The browser can consume ZIP chunks directly without a second full copy.
  if(asBlob)return new Blob(chunks,{type:'model/3mf'});
  const archive=new Uint8Array(size);
  let offset=0;
  for(const chunk of chunks){archive.set(chunk,offset);offset+=chunk.length;}
  return archive;
 };
}

export function pack3mf(model,metadata={}){
 if(typeof model!=='function'){
  const files={'[Content_Types].xml':contentTypes,'_rels/.rels':relationships,[modelPath]:model,...metadata};
  return zipSync(Object.fromEntries(Object.entries(files).map(([path,text])=>[path,text instanceof Uint8Array?text:strToU8(text)])),{level:6});
 }
 const entry=new ZipDeflate(modelPath,{level:6}),finish=startArchive(entry);
 for(const chunk of xmlChunks(model()))entry.push(chunk,false);
 entry.push(empty,true);
 return finish(metadata);
}

// ZipPassThrough computes CRC and uncompressed size. Supply the compressed
// stream through its custom process hook, draining it while feeding input.
export async function pack3mfAsync(model,metadata={},isCurrent=()=>true,asBlob=false){
 const check=()=>{if(!isCurrent())throw Error('モデルが変更されたため3MF出力を中止しました。');};
 check();
 let stream;
 try{stream=new CompressionStream('deflate-raw');}
 catch{ /* Use the same XML chunks with the local compressor. */ }
 const entry=stream?new ZipPassThrough(modelPath):new ZipDeflate(modelPath,{level:6});
 const writer=stream?.writable.getWriter();
 let ready;
 if(writer){
  entry.compression=8;
  // Some CompressionStream implementations resolve write() while the
  // compressor still reads the input. The next body reuses the XML buffer.
  // Give the stream an immutable chunk so a later colour cannot overwrite it.
  entry.process=(chunk,final)=>{ready=final?writer.close():writer.write(chunk.slice());};
 }
 const finish=startArchive(entry);
 async function feed(){
  let lastTurn=performance.now();
  try{
   for(const chunk of xmlChunks(model())){
    // CompressionStream can resolve writes as microtasks without giving
    // input or paint events a turn. Yield periodically on the UI thread.
    if(typeof window!=='undefined'&&performance.now()-lastTurn>=32){
     await new Promise(resolve=>setTimeout(resolve,0));
     lastTurn=performance.now();
    }
    check();
    entry.push(chunk,false);
    if(writer)await ready;
   }
   entry.push(empty,true);
   if(writer)await ready;
  }catch(error){
   if(writer)await writer.abort(error).catch(()=>{});
   throw error;
  }
 }
 const drain=stream?.readable.pipeTo(new WritableStream({
  write(chunk){entry.ondata(null,chunk,false);},
  close(){entry.ondata(null,empty,true);}
 }));
 await Promise.all([feed(),drain]);
 check();
 return finish(metadata,asBlob);
}

export const xmlAttribute=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[char]));
