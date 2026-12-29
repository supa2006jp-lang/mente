import {test} from 'node:test';
import assert from 'node:assert/strict';
import {exportGeometrySender,exportGeometryReceiver} from '../src/export-geometry-cache.js';
import {exportPacket,readExportPacket} from '../src/export-transfer.js';
import {binaryTriangles} from '../src/stl-binary.js';
import {exportLookup} from '../src/export-repair-cache.js';
import {packWorker3mf} from '../src/color-3mf.js';
import {create3mfReuse} from '../src/color-3mf-reuse.js';
import * as THREE from 'three';

function part(id){
 const g=new THREE.SphereGeometry(id+3,40,26);
 const body={name:'印刷体 '+id,id:'part'+id,color:'#205080',
  vertices:Array.from(g.attributes.position.array),triangles:Array.from(g.index.array),
  colors:Array.from({length:g.index.count/3},(_,i)=>i%2?'#205080':'#FF1122')};
 g.dispose();
 return body;
}
function send(parts,action,sender,receiver,accept=true){
 const memo=sender?.begin(),wire=exportPacket({action,parts},memo);
 const transferred=wire.transfer?.reduce((n,b)=>n+b.byteLength,0)??0;
 const packet=structuredClone(wire.payload,{transfer:wire.transfer});
 const result=readExportPacket(packet,receiver);
 if(memo&&accept&&result)memo.acknowledge(receiver.acknowledge());
 return {transferred,saved:memo?.savedBytes,parts:result?.parts};
}

test('worker receipt skips unchanged buffers across format, edit, recolour and order changes',async t=>{
 // Keep the byte comparison strict even if compression crosses the ZIP
 // timestamp's two-second tick between the cached and uncached archives.
 t.mock.timers.enable({apis:['Date'],now:Date.UTC(2025,0,1)});
 const sender=exportGeometrySender(),receiver=exportGeometryReceiver();
 const source=[part(0),part(1)],original=structuredClone(source);
 const a=send(source,'keys',sender,receiver);
 assert.equal(a.saved,0);assert.deepEqual(a.parts,source);
 a.parts[0].vertices[5]=NaN;
 const b=send(structuredClone(source),'stl',sender,receiver);
 assert.equal(b.transferred,source.reduce((n,p)=>n+p.colors.length,0));
 assert.equal(b.saved+b.transferred,a.transferred);
 assert.deepEqual(binaryTriangles(b.parts),binaryTriangles(source));
 assert.deepEqual(source,original);
 source.reverse();source[0].name='別の名前';source[0].colors[321]='#146885';
 source[0].vertices[222]+=.025;
 const changed=send(source,'3mf',sender,receiver);
 assert.equal(changed.saved,b.saved-source[0].vertices.length*8);
 const pack=pieces=>packWorker3mf(pieces,{bambuA1Mini:true},create3mfReuse());
 const expected=await pack(source),actual=await pack(changed.parts);
 assert.deepEqual(actual.data,expected.data);
 assert.equal(actual.colorCount,3);
 source[0].triangles[0]=source[0].triangles[0]+1;
 source[1].vertices[source[1].vertices.length-1]=.292;
 const second=send(source,'keys',sender,receiver);
 assert.ok(second.saved>0&&second.saved<b.saved);
 for(const [i,p] of second.parts.entries())assert.deepEqual(await exportLookup(p),await exportLookup(source[i]));
 assert.deepEqual(second.parts,source);
 source[0].triangles[1199]=.25;
 assert.deepEqual(send(source,'index',sender,receiver).parts,send(source,'index').parts);
 sender.clear();
});

test('missing, unacknowledged or evicted geometry is never interpreted as a finished packet',()=>{
 const sender=exportGeometrySender(),receiver=exportGeometryReceiver();
 const parts=[part(2)];
 const noReply=send(parts,'stl',sender,receiver,false);
 assert.equal(send(parts,'stl',sender,receiver).transferred,noReply.transferred);
 const expired=exportGeometryReceiver();
 assert.equal(send(parts,'stl',sender,expired).parts,undefined);
 sender.clear();
 assert.deepEqual(send(parts,'stl',sender,expired).parts,send(parts,'stl').parts);
 const tiny=exportGeometryReceiver({limit:1});
 sender.clear();
 send(parts,'index',sender,tiny);assert.equal(tiny.acknowledge().length,1);
 const reused=send(parts,'index',sender,tiny);
 assert.ok(reused.saved>0&&reused.transferred>0);
 assert.deepEqual(reused.parts,send(parts,'index').parts);
 sender.clear();
 const noSpace=exportGeometrySender({capacity:1});
 assert.equal(send(parts,'3mf',noSpace,tiny).saved,0);
 noSpace.clear();
});

test('exact native source, signed zero, typed arrays and mutation after dispatch',()=>{
 const sender=exportGeometrySender(),receiver=exportGeometryReceiver();
 const body=part(1);
 body.vertices=Float64Array.from(body.vertices);
 body.triangles=Uint16Array.from(body.triangles);
 body.brep='shape'.repeat(5000);body.vertices[8]=-0;
 const parts=[body];
 const memo=sender.begin(),packet=exportPacket({action:'keys',parts},memo);
 const old=structuredClone(parts);
 const wire=structuredClone(packet.payload,{transfer:packet.transfer});
 body.vertices[8]=0;body.brep=body.brep.slice(0,788)+'!'+body.brep.slice(789);
 assert.deepEqual(readExportPacket(wire,receiver).parts,old);
 memo.acknowledge(receiver.acknowledge());
 const next=send(parts,'keys',sender,receiver);
 assert.deepEqual(next.parts,parts);
 assert.equal(next.saved,body.triangles.byteLength);
 const same=send(parts,'keys',sender,receiver);
 assert.equal(same.saved,body.vertices.byteLength+body.triangles.byteLength+body.brep.length*2);
 same.parts[0].vertices[8]=100;
 assert.deepEqual(send(parts,'keys',sender,receiver).parts,parts);
 sender.clear();
});
