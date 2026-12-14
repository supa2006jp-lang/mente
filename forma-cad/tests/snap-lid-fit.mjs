import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import * as R from 'replicad';
import {makeSnapLid} from '../src/snap-lid.js';
import {checkRidgeFit} from '../src/snap-lid-ridge.js';
R.setOC(await init({wasmBinary:await readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const base={bodyWall:4.2,lidWall:2.4,floor:2.4,insertion:4,clearance:.25,ridge:.4,pose:'assembled'};
const angles={closeAngle:30,openAngle:55};
const box=(z,h)=>R.makeBox([-30,-20,z],[30,20,z+h]);
const round=(z,h)=>R.makeCylinder(20,h,[0,0,z]);
const hex=(z,h)=>R.draw([-32,-20]).lineTo([0,-40]).lineTo([32,-20]).lineTo([32,20]).lineTo([0,40]).lineTo([-32,20]).close().sketchOnPlane('XY',z).extrude(h);
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-5,x+' != '+y);
const limits=checkRidgeFit({...base,...angles});
close(limits.top,.4*Math.sqrt(3));close(limits.bottom,.4/Math.tan(55*Math.PI/180));
assert.throws(()=>checkRidgeFit({...base,...angles,openAngle:85}));
assert.throws(()=>checkRidgeFit({...base,...angles,grooveWidth:.3,grooveDepth:.4}),/斜面/);
function point(s,x,y,z){
 const p=R.makeBox([x-.002,y-.002,z-.002],[x+.002,y+.002,z+.002]),q=p.intersect(s);try{return R.measureVolume(q)>1e-8;}finally{q.delete();p.delete();}
}
if(!process.argv[2])for(const shape of [box,round,hex]){
 const a=shape(0,20),b=shape(20,10);
 for(const mode of ['all','face','opposite','corners']){
  const request={...base,...angles,ridgeLayout:mode,entryChamfer:.3,playPadHeight:.12};
  const r=makeSnapLid(a,b,request);
  const sites=r.analysis.entry.layout.stations;
  assert.equal(sites.length,mode==='corners'?(shape===hex?6:4):mode==='opposite'?2:1);
  for(const {center,normal} of sites){
   const at=z=>point(r.body,center[0]-2.50*normal[0],center[1]-2.50*normal[1],z);
   assert.ok(at(22)&&at(22.3)&&!at(21.7),'asymmetric bead at '+JSON.stringify(center));
  }
  if(shape===box){
   assert.equal(point(r.body,-27.50,0,22),mode==='all'||mode==='opposite');
   assert.equal(point(r.body,0,17.50,22),mode==='all');
   assert.equal(point(r.body,27.50,14,22),true);
  }
  close(r.analysis.overlap,0);
  r.body.delete();r.lid.delete();console.log(shape.name,mode,sites.length);
 }
 a.delete();b.delete();
}
import {sampleSettings,replacementSpec,fixedGroove} from '../src/snap-lid-replacement.js';
import {makeSnapSamples} from '../src/snap-lid-samples.js';
for(const shape of [box,round,hex]){
 if(process.argv[2]&&process.argv[2]!==shape.name)continue;
 const a=shape(0,20),b=shape(20,10);
 const p={...base,...angles,entryChamfer:.3,playPadHeight:.12,ridgeLayout:shape===hex?'corners':'opposite'};
 const changed=replacementSpec(p,{...p,...fixedGroove(p),clearance:.2,bodyWall:10,ridge:.9});
 close(changed.lidWall,2.45);close(changed.bodyWall,4.2);close(changed.ridge,.4);
 const original=makeSnapLid(a,b,p),updated=makeSnapLid(a,b,changed);
 close(R.measureVolume(original.body),R.measureVolume(updated.body));
 assert.ok(R.measureVolume(original.lid)<R.measureVolume(updated.lid));
 for(const v of [original,updated]){v.body.delete();v.lid.delete();}
 assert.throws(()=>sampleSettings(p,.15),/テスト片/);
 const samples=makeSnapSamples(a,b,p,.05);
 assert.deepEqual(samples.rows.map(r=>r.clearance),[.3,.25,.2]);
 assert.equal(samples.parts.length,6);
 for(const item of samples.parts){
  const bb=item.boundingBox;
  close(bb.bounds[0][2],0);bb.delete();item.delete();
 }
 console.log(shape.name,'6 solid coupons, 3 clearances, body preserved');
 a.delete();b.delete();
}
