import assert from 'node:assert/strict';
import {before,test} from 'node:test';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {defaults,makeGeometry,validateFeature,volume} from '../src/geometry.js';
import {createPreciseStl} from '../src/stl-export-mesh.js';
import {featureSolid,kernelBodies,runOperation} from '../src/kernel.js';
import {countersinkSizes,countersinkPreset,countersinkDepth,countersinkSize} from '../src/countersink.js';
import {orthographicProjection} from '../src/orthographic.js';
import {drawingTableHoles,drawingHoleTableSVG,drawingHoleTableSize,drawingHolesInFilter} from '../src/drawing-hole-table.js';
import {measureFinish} from '../src/command-finish.js';
import {extrusionCircularWalls} from '../src/extrusion-circular-walls.js';
import {linkedDimensionFields} from '../src/named-dimensions.js';
import {makeMachiningRecipe} from '../src/machining-recipes.js';
import {recipeParameters,adjustRecipe} from '../src/recipe-parameters.js';

before(async()=>R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));
const near=(actual,expected,tolerance=1e-6)=>assert.ok(Math.abs(actual-expected)<tolerance,actual+' != '+expected);
const plate={...defaults,id:'b',kind:'extrusion',width:60,height:40,depth:12,name:'板'};
const hole={...defaults,id:'h',kind:'extrusion',hole:true,profile:'circle',operation:'cut',target:'b',z:12,depth:-7,name:'皿ねじ穴',...countersinkPreset('M3')};
function expectedVolume(f,d=Math.abs(f.depth)){
 const r=f.diameter/2,R=f.countersinkDiameter/2,h=countersinkDepth(f);
 return Math.PI*(r*r*(d-h)+h*(R*R+R*r+r*r)/3);
}

test('all metric presets and user dimensions produce a closed preview of the complete cut',()=>{
 assert.equal(Object.keys(countersinkSizes).length,10);
 for(const [size,expected] of Object.entries({'M1.6':.9,M2:1,'M2.5':1.3,M3:1.45,'M3.5':2.15,M4:2.45,M5:2.45,M6:3,M8:4.15,M10:4.5})){
  const f={...hole,...countersinkPreset(size)};
  assert.equal(countersinkSize(f),size);near(countersinkDepth(f),expected);
  const g=makeGeometry(f);
  try{near(volume(g)/expectedVolume(f),1,.0005);}finally{g.dispose();}
  const [wall]=extrusionCircularWalls(f);near(wall.max,-expected);near(wall.min,-7);
 }
 assert.equal(countersinkSize({...hole,countersinkAngle:82}),'');
 assert.equal(countersinkSize({...hole,diameter:3.6}),'');
 assert.throws(()=>countersinkPreset('M0'));
 const rows=measureFinish('hole-panel',{diameter:3.4,depth:7,countersink:true,'countersink-diameter':6.3,'countersink-angle':90});
 near(rows.find(r=>r.label==='皿の深さ').value,1.45);
 near(rows.find(r=>r.label==='直線部分の深さ').value,5.55);
});

test('reject an invalid or ambiguous seat before preview or cutting',()=>{
 for(const invalid of [{countersinkDiameter:3.4},{countersinkDiameter:Infinity},{countersinkDiameter:2},
  {countersinkAngle:NaN},{countersinkAngle:180},{countersinkAngle:0},{depth:-1.45},
  {counterbore:true},{symmetric:true},{taperAngle:1},{profile:'rect'},{hole:false},{operation:'new'}]){
  assert.throws(()=>validateFeature({...hole,...invalid}));
  assert.throws(()=>featureSolid({...hole,...invalid}));
 }
});

test('exact cone with a straight bore, entered from either side and from a side face',()=>{
 for(const settings of [{},{depth:7,z:0,countersinkAngle:82},{plane:'YZ',x:30,z:6,depth:-9},
  {plane:'XZ',y:-20,z:6,depth:8,...countersinkPreset('M4')},{depth:-12.01,throughAll:true}]){
  const f={...hole,...settings},body=kernelBodies([plate,f]).get('b');
  try{
   near(60*40*12-R.measureVolume(body),expectedVolume(f,Math.min(12,Math.abs(f.depth))),1e-5);
   const faces=body.faces;
   try{
    assert.equal(faces.filter(face=>face.geomType==='CONE').length,1);
    assert.equal(faces.filter(face=>face.geomType==='CYLINDRE').length,1);
   }finally{faces.forEach(face=>face.delete());}
  }finally{body.delete();}
 }
});

test('one drawing row per countersink, entry dimensions only on the visible side',()=>{
 const a={...hole,x:-10,depth:-12.01,throughAll:true},b={...hole,x:10,id:'h2',countersinkAngle:82};
 const bodies=kernelBodies([plate,a,b]);
 try{
  const {views}=orthographicProjection(bodies,['b'],[],['top','bottom']);
  const holes=drawingTableHoles(views.top);
  assert.equal(holes.length,2);
  assert.equal(drawingHolesInFilter(holes,'countersink').length,2);
  assert.equal(drawingHolesInFilter(holes,'counterbore').length,0);
  assert.equal(holes[0].machining.through,true);
  near(holes[0].machining.countersink.depth,1.45);
  near(holes[0].machining.countersink.radius,3.15);
  near(holes[1].machining.depth,7);
  near(holes[1].machining.countersink.angle,82);
  const table={view:'top',origin:[0,0],holes};
  const svg=drawingHoleTableSVG(table,{x:0,y:0,...drawingHoleTableSize(table,views)});
  for(const caption of ['皿径','皿角度','皿深さ','6.3','90°','82°','1.45'])assert.ok(svg.includes(caption),caption);
  const back=drawingTableHoles(views.bottom);
  assert.equal(back.length,1);assert.ok(back[0].machining.through);
  assert.equal(back[0].machining.countersink,undefined);
 }finally{bodies.forEach(body=>body.delete());}
});

test('named dimensions and machining recipes keep the seat editable',()=>{
 assert.ok(linkedDimensionFields(hole).some(field=>field.key==='countersinkDiameter'));
 const recipe=makeMachiningRecipe([plate,hole],['h'],{name:'皿穴',origin:[0,0,12]});
 const keys=recipeParameters(recipe).map(p=>p.key);
 assert.ok(keys.includes('0:countersinkDiameter')&&keys.includes('0:countersinkAngle'));
 const changed=adjustRecipe(recipe,{'0:countersinkDiameter':7,'0:countersinkAngle':100});
 assert.equal(changed.steps[0].feature.countersinkAngle,100);
 assert.throws(()=>adjustRecipe(recipe,{'0:countersinkDiameter':3}));
});

test('binary STL has a closed surface and both circular edges at the calculated heights',async()=>{
 const solid=kernelBodies([plate,{...hole,depth:-12.01,throughAll:true}]).get('b');
 try{
  const data=await createPreciseStl([{id:'b',brep:solid.serialize()}],async (history,spec)=>runOperation(history,spec));
  const count=data.getUint32(80,true),edges=new Map();
  assert.equal(data.byteLength,84+50*count);
  let rim=false,neck=false;
  for(let i=0;i<count;i++){
   const points=Array.from({length:3},(_,j)=>[0,1,2].map(k=>data.getFloat32(84+50*i+12+12*j+4*k,true)));
   for(const [j,p] of points.entries()){
    const [x,y,z]=p,r=Math.hypot(x,y);
    if(Math.abs(z-12)<1e-4&&Math.abs(r-3.15)<1e-4)rim=true;
    if(Math.abs(z-10.55)<1e-4&&Math.abs(r-1.7)<1e-4)neck=true;
    const pair=[p.join(','),points[(j+1)%3].join(',')].sort().join('|');
    edges.set(pair,(edges.get(pair)??0)+1);
   }
  }
  assert.ok(rim&&neck);
  assert.ok([...edges.values()].every(n=>n===2));
 }finally{solid.delete();}
});
