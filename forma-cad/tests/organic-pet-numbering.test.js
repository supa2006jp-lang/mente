import assert from 'node:assert/strict';
import test,{before} from 'node:test';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {organicPreset} from '../src/organic-profile.js';
import {makeOrganic} from '../src/organic-tooling.js';
import {markKit,markLabel,designMark} from '../src/organic-kit-mark.js';
import {prism} from '../src/organic-kit-cad.js';
import {printRows} from '../src/organic-kit-bundle.js';
import {plateKeys} from '../src/organic-kit-plate-sheet.js';
import {validCadShape} from '../src/cad-shape-check.js';
import {faceKnobs,dragFace,snapshotFace} from '../src/organic-face.js';
import {organicSurface} from '../src/organic-field.js';
import {kitPlan} from '../src/organic-kit-plan.js';
import {cadMesh} from '../src/cad-mesh.js';

before(async()=>{
 const file='../node_modules/replicad-opencascadejs/dist/replicad_single.wasm';
 R.setOC(await init({wasmBinary:await readFile(new URL(file,import.meta.url))}));
});
const solid=s=>{assert.ok(validCadShape(s));return R.measureVolume(s);};
const face={pin:true,origin:[0,0,0],normal:[0,0,1],right:[1,0,0],up:[0,1,0],
 loop:[[-16,-13],[16,-13],[16,13],[-16,13]],fit:{pin:4,gap:.22,depth:3}};
test('a real pocket on each contacting flat leaves the outside, thin stock, sockets and joint-only parts alone',()=>{
 for(const [width,height] of [[16,6],[16,.9],[3,6]]){
  const parts=[{section:'kit-main',shape:R.makeBox([-18,-15,-6],[18,15,0])},
   {section:'kit-earR',shape:R.makeBox([-width,-width,0],[width,width,height])},
   {section:'kit-hipL',shape:R.makeBox([100,0,0],[110,10,10])}];
  try{
   const before=parts.map(p=>solid(p.shape));
   markKit(parts,[{...face,id:'earR'},{joint:{},id:'hipL'}],prism,solid);
   assert.equal(parts[1].mark.text,'02R');assert.equal(parts[2].mark.text,'03L');
   assert.equal(parts[2].mark.cut,false);assert.equal(solid(parts[2].shape),before[2]);
   const m=parts[1].mark;
   if(width===16&&height===6){
    for(const i of [0,1]){
     const mark=parts[i].mark;
     assert.ok(mark.cut);assert.equal(mark.depth,.36);
     assert.ok(Math.hypot(mark.x,mark.y)-designMark(mark.text).h*.5>face.fit.pin*.5+face.fit.gap+1);
     assert.ok(mark.removed>2);
     assert.ok(Math.abs(before[i]-solid(parts[i].shape)-mark.removed)<.001);
    }
    const mesh=cadMesh(parts[1].shape),z=mesh.vertices.filter((v,i)=>i%3===2);
    assert.ok(z.some(x=>Math.abs(x-.36)<1e-5));
    assert.ok(!z.some(x=>x<-.01||x>height+.01));
   }else{assert.ok(!m.cut);assert.equal(before[1],solid(parts[1].shape));}
  }finally{for(const p of parts)p.shape.delete();}
 }
});
test('every digit and side has nonzero material and dense short IDs still match across a reordered assembly',()=>{
 assert.equal(markLabel(9,'frontAnkleL'),'09L');assert.equal(markLabel(12,'earR'),'12R');
 for(const c of '0123456789LR')for(const poly of designMark('01'+c).loops.at(-1)){
  const a=poly.reduce((s,[x,y],i)=>s+x*poly.at(i-1)[1]-y*poly.at(i-1)[0],0);
  assert.ok(Math.abs(a)>.5);
 }
 const parts=['body','left','right'].map((id,i)=>({id,i,name:id,plate:2,main:i===0,normal:[0,1,0],
  mark:{text:['01','02L','03R'][i],cut:i>0},materialColor:{color:'#bb7722'}}));
 const scene={parts,order:[parts[2],parts[1]],alerts:[]};
 const rows=printRows(scene).split('\r\n');
 assert.match(rows[2],/right.*03R/);assert.match(rows[3],/left.*02L/);
 const outputs=parts.map(({id,i})=>({id,vertices:[150+25*i,-35,0,164+25*i,-19,7]}));
 const plate={placements:[{members:parts.map(p=>p.id)}]};
 const map=plateKeys(scene,outputs,plate,1,200);
 assert.equal(map.items[0].l,-50);
 assert.ok(map.items.every(p=>p.cx>=0&&p.cy>=0&&p.cx<910&&p.cy<910));
 assert.throws(()=>plateKeys(scene,outputs,{placements:[{members:['invalid']}]},0,200));
});
test('two different expressions share a real engraved carrier, with the same socket and number in a batch',()=>{
 const s={...organicPreset('cat'),detail:'draft',id:'marked',type:'organic'},mesh=organicSurface(s);
 snapshotFace(s,'元の顔');
 const left=k=>faceKnobs(s).knobs.find(p=>p.sign===-1&&p.k===k);
 dragFace(s,mesh,left('lid'),[0,-6],true);dragFace(s,mesh,left('corner'),[0,1],true);
 snapshotFace(s,'ウインク');
 s.kit={parts:['face'],inlays:[],pin:3,gap:.2,depth:3,version:2,mood:'own2',layout:'color',engrave:true};
 const batch={...s,kit:{...s.kit,faceSet:true,faceOrder:['own2','own1']}};
 const frame=t=>kitPlan(t).find(f=>f.id==='face');
 assert.deepEqual(frame(batch).fit,frame(s).fit);
 const volumes=[];
 const info=makeOrganic(new Map(),batch,(_,shape)=>volumes.push(solid(shape)));
 assert.equal(volumes.length,2);assert.ok(Math.abs(volumes[1]-volumes[0])>.1);
 assert.deepEqual(info.partNames.map(p=>p.mark.text),['02','02']);
 assert.ok(info.partNames.every(r=>r.mark.cut));
 assert.ok(info.partNames[0].name.endsWith('ウインク'));
});
