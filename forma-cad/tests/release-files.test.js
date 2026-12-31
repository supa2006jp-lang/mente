import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {pruneReleases} from '../scripts/release-files.mjs';

const chunk=n=>'lazy-chunk-'+String(n).padStart(8,'A')+'.js';
async function workspace(t){
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'forma-release-'));
 t.after(()=>fs.rm(root,{recursive:true,force:true}));
 const outdir=path.join(root,'dist'),record=path.join(root,'record.json');
 await fs.mkdir(path.join(outdir,'stable'),{recursive:true});
 for(const name of ['app.js','lazy-notes.js','stable/'+chunk(99)])await fs.writeFile(path.join(outdir,name),'');
 const release=async(n,hour,files=[chunk(n)])=>{
  for(const f of files)await fs.writeFile(path.join(outdir,f),'');
  return pruneReleases({outdir,record,version:'v'+n,files:['app.js',...files],now:new Date(Date.UTC(2027,0,1,hour))});
 };
 const list=async()=>(await fs.readdir(outdir)).sort();
 return {outdir,record,release,list};
}

test('keeps three releases and removes only unlisted lazy chunks',async t=>{
 const w=await workspace(t);
 for(let n=1;n<=4;n++)await w.release(n,n*48);
 assert.deepEqual(await w.list(),['app.js',chunk(2),chunk(3),chunk(4),'lazy-notes.js','stable'].sort());
 assert.deepEqual(await fs.readdir(path.join(w.outdir,'stable')),[chunk(99)]);
});
test('keeps every release of the last 24 hours, and a chunk shared with a kept release',async t=>{
 const w=await workspace(t);
 for(let n=1;n<=5;n++)await w.release(n,n);
 assert.equal((await w.list()).filter(f=>f.startsWith('lazy-chunk')).length,5);
 const {removed}=await w.release(6,60,[chunk(1),chunk(6)]);
 assert.deepEqual(removed,[chunk(2),chunk(3)]);
});
test('rebuilding one release does not push older ones out',async t=>{
 const w=await workspace(t);
 for(const n of [1,2,3,3,3])await w.release(n,n*48);
 assert.ok((await w.list()).includes(chunk(1)));
});
test('removes nothing without a record, and stops on a broken record or missing output',async t=>{
 const w=await workspace(t);
 await fs.writeFile(path.join(w.outdir,chunk(50)),'');
 assert.deepEqual((await w.release(1,0)).removed,[]);
 await fs.writeFile(w.record,'{"releases":[{}]}');
 await assert.rejects(w.release(2,48),/Invalid release record/);
 await assert.rejects(pruneReleases({...w,version:'x',files:[chunk(77)]}),/Missing build output/);
 assert.ok((await w.list()).includes(chunk(50)));
});
