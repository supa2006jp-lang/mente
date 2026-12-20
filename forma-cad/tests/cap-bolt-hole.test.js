import assert from 'node:assert/strict';
import {before,test} from 'node:test';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {defaults,makeGeometry,validateFeature,volume} from '../src/geometry.js';
import {createPreciseStl} from '../src/stl-export-mesh.js';
import {featureSolid,kernelBodies,runOperation} from '../src/kernel.js';
import {capBoltSizes,capBoltPreset,capBoltSize} from '../src/cap-bolt.js';
import {orthographicProjection} from '../src/orthographic.js';
import {drawingTableHoles,drawingHolesInFilter} from '../src/drawing-hole-table.js';
import {measureFinish} from '../src/command-finish.js';
import {extrusionCircularWalls} from '../src/extrusion-circular-walls.js';
import {linkedDimensionFields} from '../src/named-dimensions.js';
import {makeMachiningRecipe} from '../src/machining-recipes.js';
import {recipeParameters,adjustRecipe} from '../src/recipe-parameters.js';

before(async()=>R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));
const near=(actual,expected,tolerance=1e-6)=>assert.ok(Math.abs(actual-expected)<tolerance,actual+' != '+expected);
const plate={...defaults,id:'b',kind:'extrusion',width:60,height:40,depth:12,name:'板'};
const hole={...defaults,id:'h',kind:'extrusion',hole:true,profile:'circle',operation:'cut',target:'b',z:12,depth:-7,name:'キャップボルト穴',...capBoltPreset('M3')};
function expectedVolume(f,d=Math.abs(f.depth)){
 const r=f.diameter/2,R=f.counterboreDiameter/2,h=f.counterboreDepth;
 return Math.PI*(r*r*(d-h)+h*R*R);
}

test('metric cap bolts set all three dimensions and preview both cylindrical walls',()=>{
 assert.equal(Object.keys(capBoltSizes).length,18);
 assert.deepEqual(capBoltSizes.M3,[3.4,6.5,3.3]);
 assert.deepEqual(capBoltSizes.M6,[6.6,11,6.5]);
 assert.deepEqual(capBoltSizes.M30,[33,48,32]);
 for(const size of Object.keys(capBoltSizes)){
  const f={...hole,...capBoltPreset(size),depth:-40};
  assert.equal(capBoltSize(f),size);
  assert.equal(capBoltSize({...f,counterboreDepth:f.counterboreDepth+.1}),'');
  assert.equal(capBoltSize({...f,capBolt:false}),'');
  const g=makeGeometry(f);
  try{near(volume(g)/expectedVolume(f),1,.0005);}finally{g.dispose();}
  const [shaft,seat]=extrusionCircularWalls(f);
  near(shaft.radius,f.diameter/2);near(shaft.min,-40);near(shaft.max,-f.counterboreDepth);
  near(seat.radius,f.counterboreDiameter/2);near(seat.min,shaft.max);near(seat.max,0);
 }
 assert.throws(()=>capBoltPreset('M0'));
 const rows=measureFinish('hole-panel',{diameter:3.4,depth:7,'cap-bolt':true,'cap-bolt-diameter':6.5,'cap-bolt-depth':3.3});
 near(rows.find(r=>r.label==='座ぐりの段幅').value,1.55);
 near(rows.find(r=>r.label==='座ぐり下の深さ').value,3.7);
});

test('reject ambiguous or impossible socket head seats',()=>{
 for(const invalid of [{counterboreDiameter:3.4},{counterboreDiameter:NaN},{counterboreDepth:.01},
  {counterboreDepth:7},{counterboreDepth:8},{symmetric:true},{taperAngle:1},{profile:'rect'},
  {countersink:true},{hole:false},{operation:'new'},{counterbore:false}]){
  assert.throws(()=>validateFeature({...hole,...invalid}));
  assert.throws(()=>featureSolid({...hole,...invalid}));
 }
});

test('native cutter only extends the small shaft through the plate, even after changing plate thickness',()=>{
 for(const settings of [{},{depth:7,z:0},{plane:'YZ',x:30,z:6,depth:-9},
  {plane:'XZ',y:-20,z:6,depth:8,...capBoltPreset('M4')},
  {depth:-12.01,throughAll:true},{depth:-7,throughAll:true},{depth:-7,throughAll:true,capBolt:false}]){
  const f={...hole,...settings},body=kernelBodies([plate,f]).get('b');
  try{
   near(60*40*12-R.measureVolume(body),expectedVolume(f,f.throughAll?12:Math.abs(f.depth)),1e-5);
   const faces=body.faces;
   try{
    assert.equal(faces.filter(face=>face.geomType==='CONE').length,0);
    assert.equal(faces.filter(face=>face.geomType==='CYLINDRE').length,2);
   }finally{faces.forEach(face=>face.delete());}
  }finally{body.delete();}
 }
});

test('draw the counterbore once and only on its entry side',()=>{
 const a={...hole,x:-10,depth:-12.01,throughAll:true},b={...hole,x:10,id:'h2',...capBoltPreset('M4')};
 const bodies=kernelBodies([plate,a,b]);
 try{
  const {views}=orthographicProjection(bodies,['b'],[],['top','bottom']);
  const holes=drawingTableHoles(views.top);
  assert.equal(holes.length,2);
  assert.equal(drawingHolesInFilter(holes,'counterbore').length,2);
  assert.equal(drawingHolesInFilter(holes,'countersink').length,0);
  assert.equal(holes[0].machining.through,true);
  near(holes[0].machining.counterbore.depth,3.3);
  near(holes[0].machining.counterbore.radius,3.25);
  near(holes[1].machining.depth,7);
  near(holes[1].machining.counterbore.depth,4.4);
  const back=drawingTableHoles(views.bottom);
  assert.equal(back.length,1);assert.ok(back[0].machining.through);
  assert.equal(back[0].machining.counterbore,undefined);
 }finally{bodies.forEach(body=>body.delete());}
});

test('linked and recipe dimensions retain the flat head seat and permit custom edits',()=>{
 const keys=linkedDimensionFields(hole).map(field=>field.key);
 assert.ok(keys.includes('counterboreDepth')&&keys.includes('counterboreDiameter'));
 const recipe=makeMachiningRecipe([plate,hole],['h'],{name:'キャップボルト',origin:[0,0,12]});
 const params=recipeParameters(recipe).map(p=>p.key);
 assert.ok(params.includes('0:counterboreDiameter')&&params.includes('0:counterboreDepth'));
 const changed=adjustRecipe(recipe,{'0:counterboreDiameter':7,'0:counterboreDepth':3.6});
 const f=changed.steps[0].feature;
 assert.ok(f.capBolt&&f.counterbore);
 assert.equal(f.counterboreDepth,3.6);
 assert.equal(capBoltSize(f),'');
 assert.throws(()=>adjustRecipe(recipe,{'0:counterboreDiameter':3}));
});

test('binary STL has a closed surface and both flat shoulder edges at the calculated heights',async()=>{
 const solid=kernelBodies([plate,{...hole,depth:-12.01,throughAll:true}]).get('b');
 try{
  const data=await createPreciseStl([{id:'b',brep:solid.serialize()}],async (history,spec)=>runOperation(history,spec));
  const count=data.getUint32(80,true),edges=new Map();
  assert.equal(data.byteLength,84+50*count);
  let rim=false,seat=false,neck=false,exit=false;
  for(let i=0;i<count;i++){
   const points=Array.from({length:3},(_,j)=>[0,1,2].map(k=>data.getFloat32(84+50*i+12+12*j+4*k,true)));
   for(const [j,p] of points.entries()){
    const [x,y,z]=p,r=Math.hypot(x,y);
    if(Math.abs(z-12)<1e-4&&Math.abs(r-3.25)<1e-4)rim=true;
    if(Math.abs(z-8.7)<1e-4&&Math.abs(r-3.25)<1e-4)seat=true;
    if(Math.abs(z-8.7)<1e-4&&Math.abs(r-1.7)<1e-4)neck=true;
    if(Math.abs(z)<1e-4&&Math.abs(r-1.7)<1e-4)exit=true;
    const pair=[p.join(','),points[(j+1)%3].join(',')].sort().join('|');
    edges.set(pair,(edges.get(pair)??0)+1);
   }
  }
  assert.ok(rim&&seat&&neck&&exit);
  assert.ok([...edges.values()].every(n=>n===2));
 }finally{solid.delete();}
});
