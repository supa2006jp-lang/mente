import test,{before} from 'node:test';
import assert from 'node:assert/strict';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {readFile} from 'node:fs/promises';
import {organicPreset} from '../src/organic-profile.js';
import {makeOrganic,previewOrganic} from '../src/organic-tooling.js';
import {validCadShape} from '../src/cad-shape-check.js';
import {cadSubshapes} from '../src/cad-topology.js';
import {supportOverlapVolume} from '../src/print-support-boolean.js';
import {parseTextFont,textSketchLayout} from '../src/text-sketch.js';
import {labelProfile,glyphs,productPlan} from '../src/organic-products.js';
import {proofSpec} from '../src/organic-proof.js';
import {organicSurface} from '../src/organic-field.js';
import {setOption} from '../src/organic-wardrobe.js';
import {stylize} from '../src/organic-mix.js';

let font;
before(async()=>{
 const wasmBinary=await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url));
 R.setOC(await init({wasmBinary}));
 const f=await readFile(new URL('../assets/fonts/NotoSansCJKjp-Regular.otf',import.meta.url));
 font=parseTextFont(f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength));
});
const label=text=>labelProfile(text,5,.6,textSketchLayout(font,{text,height:5,spacing:.45}));
const make=name=>({...organicPreset(name),id:'figure',detail:'draft'});
function withSolids(s,check){
 const pieces=[];
 try{
  const {info:preview}=previewOrganic({},s);
  const info=makeOrganic({},s,(id,shape,_,color)=>pieces.push({id,shape:shape.clone(),color}));
  for(const k of ['pedestal','fittings','proof'])assert.deepEqual(info[k],preview[k]);
  assert.ok(pieces.length&&pieces.every(p=>validCadShape(p.shape)&&R.measureVolume(p.shape)>0));
  check(info,pieces);
 }finally{for(const p of pieces)p.shape.delete();}
}
function bounds(item){
 const box=item.shape.boundingBox;
 try{return box.bounds;}finally{box.delete();}
}
test('actual ring is fused to the figure, open through the middle, and the rear hole has a closed floor',()=>{
 const s=make('cat');s.monochrome=true;
 s.fittings={loop:{diameter:4,wall:2},magnet:{diameter:6.2,depth:2.2}};
 withSolids(s,({fittings:{magnet:m,loop:l}},[model])=>{
  const solids=cadSubshapes(model.shape,'solid');
  try{assert.equal(solids.length,1);}finally{for(const item of solids)item.delete();}
  const blind=R.makeCylinder(m.r-.02,m.reach,[m.x,m.y+.01,m.z],[0,1,0]);
  const bottom=R.makeCylinder(m.r-.5,.5,[m.x,m.y-.52,m.z],[0,1,0]);
  const key=R.makeCylinder(l.r-.02,l.thick+1,[l.x,l.y-l.thick/2-.5,l.z],[0,1,0]);
  try{
   assert.ok(supportOverlapVolume(model.shape,blind)<.001);
   assert.ok(supportOverlapVolume(model.shape,bottom)>9);
   assert.ok(supportOverlapVolume(model.shape,key)<.001);
   assert.ok(Math.abs(bounds(model)[1][2]-l.z-l.outer)<.002);
  }finally{key.delete();bottom.delete();blind.delete();}
 });
 const impossible={...s,fittings:{magnet:{diameter:31,depth:1}}};
 assert.throws(()=>productPlan(impossible,organicSurface(s)),/直径/);
});
test('engraved Japanese and nested latin glyphs subtract their exact positive area from the printed pedestal',()=>{
 const s=make('rabbit');s.monochrome=true;
 const name=label('みけO');
 s.pedestal={shape:'oval',mode:'removable',separate:true,label:name};
 const ink=glyphs(name);assert.ok(ink.shapes.some(q=>q.holes.length));
 const area=p=>Math.abs(p.reduce((n,[x,y],j)=>{const [u,v]=p[(j+1)%p.length];return n+x*v-u*y;},0))*.5;
 const removed=ink.shapes.reduce((n,q)=>n+area(q.loop)-q.holes.reduce((a,p)=>a+area(p),0),0)*name.depth;
 withSolids(s,({pedestal:p},[body,stand])=>{
  assert.equal(stand.id,'figure-stand');assert.ok(p.writing&&p.offset[0]>0);
  assert.ok(bounds(body)[1][0]<bounds(stand)[0][0]);
  const v=Math.PI*(p.rx*p.ry*p.thickness+p.pins.length*p.pinR*p.pinR*p.pinH);
  assert.ok(Math.abs(v-R.measureVolume(stand.shape)-removed)<.05);
 });
 assert.throws(()=>glyphs({...name,name:'1234567890123'}),/12文字/);
});
test('face proof keeps both eyes and nose but eliminates belly and ears, and the new plane is on the bed',()=>{
 const s=make('cat');
 withSolids(proofSpec(s,'face'),(info,parts)=>{
  assert.equal(info.proof.kind,'face');
  const ids=parts.map(q=>q.id.split('-region-')[1]).filter(Boolean);
  assert.ok(ids.includes('1')&&ids.includes('2')&&!ids.includes('3')&&!ids.includes('4'));
  assert.ok(Math.abs(Math.min(...parts.map(q=>bounds(q)[0][2])))<.0001);
  const eyes=cadSubshapes(parts.find(q=>q.id.endsWith('-region-1')).shape,'solid');
  try{assert.equal(eyes.length,2);}finally{for(const e of eyes)e.delete();}
 });
});
test('STL proof removes the colour partitions without changing the surface or the original project',()=>{
 const s=make('cat'),before=structuredClone(s);
 const sample=proofSpec(s,'face');
 let volume=0;
 withSolids(sample,(_,parts)=>{
  assert.ok(parts.length>1);
  volume=parts.reduce((sum,p)=>sum+R.measureVolume(p.shape),0);
 });
 withSolids({...sample,proofSingle:true},(_,parts)=>{
  assert.equal(parts.length,1);
  assert.ok(Math.abs(R.measureVolume(parts[0].shape)-volume)<.001);
 });
 assert.deepEqual(s,before);
 assert.equal(sample.proofSingle,undefined);
 assert.equal(sample.monochrome,undefined);
});
test('both ear samples keep the inner ear colour and removable foot proof keeps its socket coupon on the same bed',()=>{
 const s=make('rabbit');s.pedestal={mode:'removable',shape:'round'};
 for(const key of ['left','right','feet']){
  const sample=proofSpec(s,key);
  withSolids(sample,(info,parts)=>{
   assert.equal(info.proof.kind,key);
   assert.ok(Math.abs(bounds(parts[0])[0][2])<.0001);
   if(key==='feet'){
    assert.ok(parts.at(-1).id.endsWith('-stand'));
    const [low,high]=bounds(parts.at(-1));
    const a=info.pedestal;
    assert.ok(high[1]-low[1]<a.ry*2);
    for(const [x,y] of a.pins){
     const pin=R.makeCylinder(a.pinR-.01,a.pinH-.1,[x+a.offset[0],y+a.offset[1],a.floor+a.offset[2]+.02]);
     try{assert.ok(supportOverlapVolume(parts.at(-1).shape,pin)>R.measureVolume(pin)*.99);}finally{pin.delete();}
    }
    assert.ok(Math.abs(bounds(parts.at(-1))[0][2])<.0001);
    assert.ok(bounds(parts.at(-1))[0][0]>bounds(parts[0])[1][0]);
   }else{
    assert.ok(parts.some(q=>q.id.endsWith('-region-4')));
    assert.ok(key==='left'?bounds(parts[0])[1][0]<0:bounds(parts[0])[0][0]>0);
   }
  });
 }
});
test('hand-held flower, bow and cap accents form three real non-overlapping inlays in the existing palette',()=>{
 const s=make('cat');stylize(s,50);
 for(const [k,v] of Object.entries({prop:'flower',hand:'left',hat:'cap',bow:'neck',accent:'bright',gripAngle:14}))setOption(s,k,v);
 withSolids(s,(info,parts)=>{
  const accents=parts.filter(q=>q.id.includes('region-970'));
  assert.equal(accents.length,3);assert.ok(accents.every(q=>q.color===s.inks[3]));
  for(const q of accents)assert.ok(supportOverlapVolume(parts[0].shape,q.shape)<.001);
  const sum=parts.reduce((v,q)=>v+R.measureVolume(q.shape),0);
  assert.ok(Math.abs(sum-info.originalVolume)<.05);
 });
});
