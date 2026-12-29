import {test,before} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {detectMachining} from '../src/organic-recognize.js';
import {runOperation} from '../src/kernel.js';
import {defaults} from '../src/geometry.js';
before(async()=>R.setOC(await init({wasmBinary:fs.readFileSync(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));
test('read a translated sphere, an oblique bore and a plane from the actual source',()=>{
 const sp=R.makeSphere(4).translate(10,4,1),blank=R.makeBox([-15,-18,-10],[15,18,10]);
 const tool=R.makeCylinder(3,60,[-18,4,-18],[1,0,1]),hole=blank.cut(tool);
 try{
  const g=detectMachining(sp,{point:[10,4,5],normal:[0,0,1]},.6);
  assert.equal(g.kind,'ball');assert.deepEqual(g.center,[10,4,1]);assert.equal(g.radius,4.6);
  const b=detectMachining(hole,{point:[0,7,0],normal:[0,-1,0]},1.5);
  assert.equal(b.kind,'bore');assert(Math.abs(b.normal[0]-Math.SQRT1_2)<.0001);
  assert(Math.abs(b.radius-4.5)<.0001);assert(Math.abs(b.center[1]-4)<.0001);
  const face=detectMachining(hole,{point:[-8,5,10],normal:[0,0,1]},.45);
  assert.equal(face.kind,'flat');assert.equal(face.radius,.45);
  assert.throws(()=>detectMachining(hole,{point:[18,0,30],normal:[0,0,1]}),/認識/);
 }finally{for(const s of [hole,tool,blank,sp])s.delete();}
});
test('pick one tapped hole without selecting a second bore of the same size',()=>{
 const stock={...defaults,kind:'extrusion',name:'本体',id:'plate',width:44,height:38,depth:12};
 const hole={...defaults,kind:'extrusion',name:'下穴',id:'hole',target:'plate',hole:true,profile:'circle',operation:'cut',diameter:6,z:12,depth:-5};
 const thread={type:'thread',id:'tap',target:'plate',profile:'metric60',threadVersion:2,surfacePoint:[3,0,9],pitch:1,fullLength:true};
 const f=[stock,hole,{...hole,id:'other',x:12}];
 f.push({kind:'cadop',name:'M6',id:thread.id,spec:thread,...runOperation(f,thread)});
 const pick=x=>runOperation(f,{type:'organicPreview',mode:'shape',targets:['plate'],guardHit:{point:[x,0,9],normal:[-1,0,0]},guardMargin:.85}).info.guard;
 const tap=pick(2.6),other=pick(15);
 assert.equal(tap.label,'ねじ面');assert(tap.radius>3.85&&tap.radius<5);
 assert.equal(other.label,'円筒穴');assert.equal(other.center[0],12);assert.equal(other.radius,3.85);
});
