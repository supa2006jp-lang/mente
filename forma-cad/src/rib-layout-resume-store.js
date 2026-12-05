const SCHEMA='rib-layout-optimization-v4',LIMIT=64*1024*1024;
const sorted=v=>Array.isArray(v)?v.map(sorted):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().filter(k=>v[k]!==undefined&&!(v.brep&&['vertices','triangles','normals','planarFaces'].includes(k))).map(k=>[k,sorted(v[k])])):v;
export async function layoutResumeKey(features){
 const text=JSON.stringify(sorted(features));
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(SCHEMA+'\n'+text));return [...new Uint8Array(bytes)].map(n=>n.toString(16).padStart(2,'0')).join('');
}
function database(){return new Promise((resolve,reject)=>{if(!globalThis.indexedDB){reject(Error('このブラウザーは計算の保存に対応していません。'));return;}const r=indexedDB.open('forma-rib-layout-resume',1);r.onupgradeneeded=()=>r.result.createObjectStore('jobs',{keyPath:'key'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('別の画面で保存データが使用中です。'));});}
export function validResumeJob(job,key){return !!job&&job.schema===SCHEMA&&job.key===key&&job.input?.type==='reinforcementRibLayout'&&Array.isArray(job.entries)&&job.entries.length>0&&job.entries.length<=48&&job.entries.every(e=>e&&typeof e.key==='string'&&typeof e.brep==='string'&&e.payload&&typeof e.payload==='object')&&Number.isFinite(job.bytes)&&job.bytes>=0&&job.bytes<=LIMIT;}
export async function readLayoutResume(key){const db=await database();try{return await new Promise((resolve,reject)=>{const r=db.transaction('jobs').objectStore('jobs').get(key);r.onsuccess=()=>resolve(validResumeJob(r.result,key)?r.result:null);r.onerror=()=>reject(r.error);});}finally{db.close();}}
export async function deleteLayoutResume(key){const db=await database();try{await new Promise((resolve,reject)=>{const t=db.transaction('jobs','readwrite');t.objectStore('jobs').delete(key);t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error);});}finally{db.close();}}
export async function writeLayoutResume(key,input,entries){
 const selected=[];let bytes=JSON.stringify(input).length*2;
 for(const e of [...entries].reverse()){if(typeof e.key!=='string'||typeof e.brep!=='string'||!e.payload)continue;const size=(e.key.length+e.brep.length+JSON.stringify(e.payload).length)*2;if(bytes+size>LIMIT||selected.length>=48)continue;selected.unshift(e);bytes+=size;}
 if(!selected.length)return null;const job={schema:SCHEMA,key,input:structuredClone(input),entries:selected,bytes,updatedAt:new Date().toISOString()},db=await database();
 try{await new Promise((resolve,reject)=>{const t=db.transaction('jobs','readwrite'),store=t.objectStore('jobs'),r=store.getAll();r.onsuccess=()=>{const old=r.result.filter(j=>j.key!==key).sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)));let total=bytes,count=1;for(const j of old){if(count>=3||total+(j.bytes||LIMIT)>LIMIT)store.delete(j.key);else{count++;total+=j.bytes;}}store.put(job);};t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error('端末内の保存容量が不足しています。'));});return job;}finally{db.close();}
}
export class LayoutResumeWriter{
 constructor(write=writeLayoutResume){this.write=write;this.pending=null;this.active=null;this.last=null;this.error=null;}
 schedule(key,input,entries){this.pending={key,input:structuredClone(input),entries};if(!this.active)this.active=this.drain();return this.active;}
 async drain(){try{while(this.pending){const next=this.pending;this.pending=null;this.last=await Promise.resolve().then(()=>this.write(next.key,next.input,next.entries));this.error=null;}}catch(e){this.error=e;this.pending=null;}finally{this.active=null;}}
 async flush(){while(this.active)await this.active;if(this.error)throw this.error;return this.last;}
}
