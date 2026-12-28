import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {projectJsonStream} from '../src/project-json-stream.js';
import {encodeProjectDocument,decodeProjectDocument,compactProjectData} from '../src/project-codec.js';
import {processDocument} from '../src/document-worker.js';
import {fingerprint} from '../src/display-store.js';

function parse(text,n){
 const stream=projectJsonStream(1);
 for(let i=0;i<text.length;i+=n)stream.push(text.slice(i,i+n));
 return stream.finish();
}
test('streamed JSON agrees with JSON.parse at string, escape, object and numeric boundaries',()=>{
 const values=['{}','null','-0','{"x":2,"__proto__":{"name":"p"},"x":-0}','{"esc":"\\u3053\\u3068"}',
  JSON.stringify({name:'ねじ🌀\\\\"',other:'\n\r',tiny:1.1e-26,nested:[null,false,'',{},true,[],42.6]},null,2),
  '['+'-0, 1.1e-31, 5.1234567890123,'.repeat(125)+'true,[],null,{}]'];
 for(const text of values)for(const size of [1,2,3,4,7,127,129,331,9000]){
  const value=parse(text,size);
  assert.deepEqual(value,JSON.parse(text));
  if(value&&Object.hasOwn(value,'__proto__'))assert.equal(Object.getPrototypeOf(value),Object.prototype);
 }
});
test('bad JSON cannot pass via a partial token, empty slot, trailing comma or the native numeric fast path',()=>{
 for(const invalid of ['',' ','000','{"foo" :','"', '"\\','[1,,2]','[0,]','[,]','{}1','{"a":{},}','{"a"[]}','{"a"::7}',
  '["abc"{}]','[null true]','{"foo" : ["a"]]', '[1e+]', '[2,1 2,4]', '"x\nx"','[false,1.0e-1,,true]',
  '['+'4,'.repeat(600)+']','['+'-0.1,'.repeat(200)+',2]']){
  assert.throws(()=>JSON.parse(invalid));
  for(const size of [1,3,17,1024])assert.throws(()=>parse(invalid,size),SyntaxError);
 }
});
test('complete arrays, partial arrays and quoted brackets agree across mixed block boundaries',()=>{
 const coords=Array.from({length:400},(_,i)=>i%3===1?-i*.001:i+7);
 const mark='組立図 ' + 'x'.repeat(136) + '] ⚙️ \n " \\\\';
 const doc=[{id:mark,vertices:coords,triangles:coords.slice(33)},[1,mark,{name:'escaped " ]',b:[false,null]}],coords];
 const encoded=JSON.stringify(doc);
 for(const block of [129,189,1024,2048,encoded.length-10,encoded.length]){
  const p=projectJsonStream(block);
  for(let n=0;n<encoded.length;n+=131)p.push(encoded.slice(n,n+131));
  assert.deepEqual(p.finish(),doc);
 }
 for(const n of [1,2,3,5,9,120,250]){
  const str=JSON.stringify(['x'.repeat(131)+'\\'.repeat(n)+'"','\\'.repeat(n)+']','\\\\\u0000']);
  for(let k=126;k<Math.min(str.length,141+2*n);k++){
   const reader=projectJsonStream(1);
   reader.push(str.slice(0,k));reader.push(str.slice(k));
   assert.deepEqual(reader.finish(),JSON.parse(str));
  }
 }
 const broken='{"value":"'+mark.replaceAll('\\','').replaceAll('"','').trim().replaceAll('\n','')+'","coords":['+'42,'.repeat(90)+']}';
 assert.throws(()=>JSON.parse(broken));assert.throws(()=>parse(broken,170));
});

test('large canonical gzip envelope uses bounded base64 and JSON blocks with an exact file identity',async()=>{
 const values=Array.from({length:190000},(_,i)=>Math.sin(i)*1e-14);
 const model={format:'forma-cad',version:1,features:[{id:'obj',outputs:[{id:'body',brep:'ねじ\\\n💎'.repeat(100),vertices:values}]}],
  preview:{name:'波形🛞'},measurements:{unit:'mm'}};
 const saved=await encodeProjectDocument(model,{compress:true});
 assert.ok(saved.compressed&&saved.bytes>512*1024);
 const bytes=new TextEncoder().encode(saved.text);
 assert.ok(compactProjectData(bytes));
 const old=JSON.parse;
 let largest=0;
 try{
  JSON.parse=function(text,...args){largest=Math.max(largest,text.length);return old(text,...args);};
  const result=await processDocument({action:'decode',text:new Blob(['\ufeff',bytes]),options:{draftSource:true}},'v2');
  assert.equal(result.displayKey,'verified:v2:'+await fingerprint(bytes));
  assert.equal(result.draftSource.sourceBytes,saved.originalBytes);
  assert.equal(await result.draftSource.file.text(),saved.text);
  assert.deepEqual(result.document,model);
  assert.ok(largest<=2*1024*1024+65536&&largest<saved.originalBytes/2);
 }finally{JSON.parse=old;}
 const alternate=JSON.stringify({...JSON.parse(saved.text),additional:'metadata'},null,2);
 assert.equal(compactProjectData(new TextEncoder().encode(alternate)),undefined);
 assert.deepEqual((await decodeProjectDocument(alternate)).document,model);
 await assert.rejects(decodeProjectDocument(saved.text,{maxBytes:saved.originalBytes-1}),{code:'PROJECT_SIZE_LIMIT'});
 const corrupt=saved.text.slice(0,-10)+'?'+saved.text.slice(-9);
 await assert.rejects(decodeProjectDocument(corrupt),/壊れ/);
 const invalid=gzipSync('{"format":"forma-cad","version":1,"features":['+'2,'.repeat(300000)+']}').toString('base64');
 await assert.rejects(decodeProjectDocument(JSON.stringify({...JSON.parse(saved.text),data:invalid})),/内容を読み込めません/);
});
