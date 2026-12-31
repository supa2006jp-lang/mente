import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry} from 'three';
import {unzipSync,strFromU8} from 'three/addons/libs/fflate.module.js';
import {printFaces,orientFigure,switchEstimate,layerBands,paintedSheet,reviewPrint} from '../src/organic-figure-cost.js';
import {figureOutput} from '../src/organic-figure-output.js';
import {skinVolume} from '../src/organic-clay.js';
const red='#ee3322',blue='#005599',white='#ffffff';
const part=(x,y,z,color,key='main')=>{
 const g=new BoxGeometry(x,y,z).translate(1,2,z/2),triangles=[...g.index.array];
 return {key,name:key,vertices:[...g.attributes.position.array],triangles,colors:new Array(triangles.length/3).fill(color)};
};

test('filament estimates account for forced layer starts, gaps and separate multi-colour intervals',()=>{
 assert.equal(switchEstimate([1,1,1]),0);
 assert.equal(switchEstimate([1,2,0,4]),2);
 assert.equal(switchEstimate([1,3,1]),2);
 assert.equal(switchEstimate([1,3,2]),1);
 assert.equal(switchEstimate([3,3,3,3]),4);
 assert.equal(switchEstimate([1,15,8]),3);
 const s=layerBands([1,3,3,1,3,15,15,15,7,1]);
 assert.deepEqual(s.hot[0],{start:6,end:8,n:4});assert.equal(s.multi,7);assert.equal(s.peak,4);
});
test('painted faces follow the A1 mini first layer, respect boundaries and exclude blank layers',()=>{
 const a=part(5,5,.3,red),b=part(4,4,.48,blue,'second');
 b.vertices=b.vertices.map((x,i)=>i%3===2?x+.3:x);
 // Use exact decimal Z at the interface, as exported by the CAD kernel.
 a.vertices=a.vertices.map((x,i)=>i%3===2&&x>.1?.3:x);
 b.vertices=b.vertices.map((x,i)=>i%3===2?(x>.5?.78:.3):x);
 const r=paintedSheet([a,b],[red,blue],{first:.3,pitch:.24});
 assert.deepEqual([...r.masks],[1,2,2]);assert.equal(r.changes,1);assert.equal(r.multi,0);
 assert.ok(r.bedArea>=24.99);
 assert.throws(()=>paintedSheet([a],[blue],{first:.3,pitch:.24}),/パレット/);
});
test('six print directions preserve dimensions, orientation, triangle colours and input order',()=>{
 const body=part(15,8,29,red);body.colors.fill(blue,2,6);body.colors.fill(white,8);
 const saved=structuredClone(body);
 for(const side of Object.keys(printFaces)){
  const [m]=orientFigure([body],side);
  assert.equal(skinVolume(m),skinVolume(body));
  assert.deepEqual(m.triangles,body.triangles);assert.deepEqual(m.colors,body.colors);
 }
 assert.throws(()=>orientFigure([body],'__proto__'),/向き/);
 const row=reviewPrint([body],{filamentOrder:[blue,white,red]});
 assert.deepEqual(row.palette,[blue,white,red]);assert.equal(row.choices.length,6);
 assert.deepEqual(row.heights,{first:.3,pitch:.24});
 const upright=row.choices.find(x=>x.side==='base'),best=row.choices[0];
 assert.ok(upright.changes>best.changes);
 assert.equal(best.plates[0].height,8);
 for(const c of upright.merges){
  const next={...body,colors:body.colors.map(x=>x===c.from?c.to:x)};
  const result=reviewPrint([next]).choices.find(x=>x.side==='base');
  assert.equal(c.changes,result.changes);
 }
 const out=figureOutput([body],{side:'back',filamentOrder:row.palette});
 assert.equal(out.manifest[0].side,'back');
 const files=unzipSync(out.data),profile=JSON.parse(strFromU8(files['Metadata/project_settings.config']));
 assert.deepEqual(profile.filament_colour,[blue,white,red].map(c=>c.toUpperCase()));
 const zs=[...strFromU8(files['3D/3dmodel.model']).matchAll(/<vertex .*?z="([^"]+)"/g)].map(m=>+m[1]);
 assert.equal(Math.max(...zs)-Math.min(...zs),8);
 assert.deepEqual(body,saved);
});
test('plate changes use the same tower reservation as export and are counted separately',()=>{
 const one=part(145,55,55,red),two=part(145,55,55,blue,'neck'),three=part(145,55,55,white,'third');
 const report=reviewPrint([one,two,three]),r=report.choices.find(c=>c.side==='base');
 assert.ok(r.plates.length>=2);
 assert.equal(r.changes,r.plates.reduce((a,row)=>a+row.changes,0));
 const tall=reviewPrint([part(175,90,65,red)]);
 assert.ok(tall.choices.some(c=>c.side==='left'));
 assert.equal(tall.skipped.some(s=>s.side==='base'),true);
 assert.throws(()=>reviewPrint([part(250,250,250,red)]),/収まり/);
});
