import fs from 'node:fs/promises';
import path from 'node:path';

// Lazy chunks have content-hashed names, so every build adds files beside the
// previous ones. Pages that are still open import the chunks of their own
// release: keep recent releases and remove only files listed by none of them.
const KEEP_RELEASES=3;
const KEEP_HOURS=24;
const lazyChunk=/^lazy-[\w-]+-[A-Z0-9]{8}\.js$/;

async function readRecord(file){
 let text;
 try{text=await fs.readFile(file,'utf8');}
 catch(error){if(error.code==='ENOENT')return null;throw error;}
 const {releases}=JSON.parse(text);
 if(!Array.isArray(releases)||!releases.every(r=>r.version&&Number.isFinite(Date.parse(r.built))&&Array.isArray(r.files)))
  throw Error('Invalid release record: '+file);
 return releases;
}

export async function pruneReleases({outdir='dist',record='scripts/release-files.json',version,files,now=new Date()}){
 const current=[...new Set(files.filter(name=>lazyChunk.test(name)))].sort();
 if(!current.length)throw Error('No lazy chunks in the current build');
 const present=(await fs.readdir(outdir,{withFileTypes:true})).filter(e=>e.isFile()&&lazyChunk.test(e.name)).map(e=>e.name);
 const missing=current.filter(name=>!present.includes(name));
 if(missing.length)throw Error('Missing build output: '+missing.join(', '));
 const previous=await readRecord(record);
 const releases=[{version,built:now.toISOString(),files:current},...(previous??[]).filter(r=>r.version!==version)]
  .filter((r,i)=>i<KEEP_RELEASES||now-Date.parse(r.built)<KEEP_HOURS*3600e3);
 await fs.writeFile(record,JSON.stringify({releases},null,1)+'\n');
 // Without a record, older chunks cannot be attributed to a release.
 if(!previous)return {removed:[],releases:releases.length};
 const keep=new Set(releases.flatMap(r=>r.files));
 const removed=present.filter(name=>!keep.has(name)).sort();
 await Promise.all(removed.map(name=>fs.unlink(path.join(outdir,name))));
 return {removed,releases:releases.length};
}
