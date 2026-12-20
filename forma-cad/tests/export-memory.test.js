import {test} from 'node:test';
import assert from 'node:assert/strict';
import {strFromU8,unzipSync} from 'three/addons/libs/fflate.module.js';
import {inspectStlMesh} from '../src/stl-mesh-health.js';
import {inspectIndexed3mfMesh} from '../src/print-support-3mf-mesh.js';
import {packColor3mf} from '../src/color-3mf.js';
import {ExportRepairCache} from '../src/export-repair-cache.js';
import {cleanBinaryStl} from '../src/clean-stl.js';

const vertices=[0,0,0,1,0,0,0,1,0,0,0,1];
const triangles=[0,2,1,0,1,3,0,3,2,1,2,3];

test('numeric mesh tables preserve weld precision, winding and component bounds',()=>{
 const mesh={vertices:[...vertices,-0,0,0,1+1e-10,0,0],triangles:[4,2,5,...triangles.slice(3)]};
 const report=inspectStlMesh(mesh,{includeComponents:true});
 assert.equal(report.ok,true);
 assert.deepEqual(report.components,[{volume:1/6,triangles:4,bounds:[[0,0,0],[1,1,1]]}]);
 const exact=inspectIndexed3mfMesh(mesh);
 assert.ok(exact.error);
 assert.equal(exact.mesh.vertices.length,15);
 assert.deepEqual(exact.mesh.triangles.slice(0,3),[0,2,4]);
 const overlap={vertices,triangles:[...triangles,...triangles]};
 assert.equal(inspectIndexed3mfMesh(overlap).error.code,'coincident-support-edges');
 assert.equal(inspectStlMesh(overlap).counts.duplicate,4);
});

test('degenerates do not move issue highlights or the colors of valid triangles',()=>{
 const mesh={vertices,triangles:[0,0,0,...triangles,2,2,2],colors:['x','a','b','c','d','y']};
 const result=inspectStlMesh(mesh,{includeComponents:true});
 assert.equal(result.removedDegenerate,2);
 assert.deepEqual(result.cleanTriangles,triangles);
 assert.equal(result.components[0].triangles,4);
 assert.deepEqual(inspectIndexed3mfMesh(mesh).mesh.colors,['a','b','c','d']);
 const bad=inspectStlMesh({vertices,triangles:[0,2,1,1,2,0,0,2,3]},{includeIssueSegments:true,maxSegments:1});
 assert.equal(bad.counts.duplicate,1);
 assert.equal(bad.counts.nonmanifold,1);
 assert.deepEqual(bad.issueSegments.nonmanifold,[0,0,0,0,1,0]);
 assert.equal(bad.segmentsTruncated,true);
});

test('chunked XML keeps UTF-8, colors and complete tags across multiple chunks',()=>{
 const name='部品🪛 & "1"',n=5000;
 const part={name,vertices,triangles:Array.from({length:n},()=>[0,2,1]).flat(),color:'#123456',
  colors:Array.from({length:n},(_,i)=>i%2?'#abcdef':'#123456')};
 const {data,colorCount}=packColor3mf([part,{...part,triangles,colors:null}]);
 const xml=strFromU8(unzipSync(data)['3D/3dmodel.model']);
 assert.equal(colorCount,2);
 assert.equal(xml.match(/name="部品🪛 &amp; &quot;1&quot;"/g).length,2);
 const actual=xml.slice(xml.indexOf('<triangles>')+11,xml.indexOf('</triangles>'));
 assert.equal(actual,part.colors.map((_,i)=>'<triangle v1="0" v2="2" v3="1" pid="1" p1="'+i%2+'" p2="'+i%2+'" p3="'+i%2+'"/>').join(''));
 assert.equal(xml.endsWith('</build></model>'),true);
});

test('STL copies only the surviving byte ranges, including views at odd offsets',()=>{
 const data=new DataView(new ArrayBuffer(400),3,84+6*50);
 data.setUint32(80,6,true);data.setUint8(0,120);
 for(const i of [1,4]){
  const off=84+i*50;
  data.setFloat32(off+24,1,true);data.setFloat32(off+40,1,true);
  data.setUint16(off+48,i,true);
 }
 const clean=cleanBinaryStl(data);
 assert.equal(clean.getUint8(0),120);
 assert.equal(clean.getUint32(80,true),2);
 assert.equal(clean.getUint16(132,true),1);
 assert.equal(clean.getUint16(182,true),4);
 assert.equal(cleanBinaryStl(clean),clean);
});

test('repair reuse stays within budget without serializing geometry',()=>{
 const cache=new ExportRepairCache(1500),coords=Array(100).fill(1);
 Object.defineProperty(coords,'toJSON',{value:()=>{throw Error('unexpected serialization');}});
 cache.set('a',{coords});
 cache.set('b',{coords});
 assert.equal(cache.get('a'),null);
 cache.get('b').coords[0]=2;
 assert.equal(cache.get('b').coords[0],1);
 cache.set('c',{bytes:new Uint8Array(2000)});
 assert.equal(cache.get('c'),null);
 cache.clear();
 assert.equal(cache.bytes,0);
 assert.equal(cache.entries.size,0);
});
