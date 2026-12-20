import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import * as R from 'replicad';
import {makeSnapLid} from '../src/snap-lid.js';
import {checkRidgeFit} from '../src/snap-lid-ridge.js';
import {ridgeTriangles} from '../src/snap-lid-ridge-view.js';
import {cadMesh} from '../src/cad-mesh.js';
R.setOC(await init({wasmBinary:await readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const base={bodyWall:4.2,lidWall:2.4,floor:2.4,insertion:4,clearance:.25,ridge:.4,pose:'assembled'};
const angles={closeAngle:30,openAngle:55};
const box=(z,h)=>R.makeBox([-30,-20,z],[30,20,z+h]);
const round=(z,h)=>R.makeCylinder(20,h,[0,0,z]);
const hex=(z,h)=>R.draw([-32,-20]).lineTo([0,-40]).lineTo([32,-20]).lineTo([32,20]).lineTo([0,40]).lineTo([-32,20]).close().sketchOnPlane('XY',z).extrude(h);
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-5,x+' != '+y);
import {sampleSettings} from '../src/snap-lid-replacement.js';
import {makeOffsetHinge} from '../src/offset-hinge.js';
import {hingeSizes} from '../src/offset-hinge-section.js';
import {fitSwing} from '../src/offset-hinge-cover-fit.js';
const p={...base,...angles,ridgeRadius:.15};
assert.throws(()=>checkRidgeFit({...p,ridgeRadius:1}),/山先/);
assert.throws(()=>checkRidgeFit({...p,ridgeRadius:.15,clearance:.39}),/掛かり/);
assert.throws(()=>checkRidgeFit({...p,ridgeRadius:NaN}));
const fit=checkRidgeFit(p);
assert.ok(fit.tip.offset>0&&fit.tip.loss>0);
close(fit.height+fit.tip.loss,p.ridge);close(fit.retention,fit.height-p.clearance);
function highlighted(body,info,request){
 const mesh=cadMesh(body),indices=ridgeTriangles(mesh,info,request);
 assert.ok(indices.length>0&&indices.length<mesh.triangles.length);
 return Array.from(new Set(indices),i=>mesh.vertices.slice(3*i,3*i+3));
}
const rows=sampleSettings(p,.04);
assert.deepEqual(rows.map(s=>s.clearance),[.29,.25,.21]);
for(const row of rows){
 close(row.lidWall+row.clearance,p.lidWall+p.clearance);
 close(checkRidgeFit(row).grooveTop,fit.grooveTop);
}
for(const shape of [box,round,hex]){
 const a=shape(0,20),b=shape(20,10);
 for(const mode of ['all','opposite','corners','face']){
  const request={...p,ridgeLayout:mode};
  const r=makeSnapLid(a,b,request);
  close(r.analysis.overlap,0);
  const points=highlighted(r.body,r.analysis,request),z=points.map(v=>v[2]);
  close(Math.min(...z),22-fit.bottom);close(Math.max(...z),22+fit.top);
  if(shape===box&&mode==='all'){
   // Include both sides of the ring, even those hidden behind the lid.
   for(const [axis,edge] of [[0,30],[1,20]]){
    const values=points.map(v=>v[axis]),crest=edge-p.lidWall-p.clearance+fit.height;
    close(Math.min(...values),-crest);close(Math.max(...values),crest);
   }
  }
  if(shape===box&&mode==='face')assert.ok(points.every(([x])=>x>27));
  const {normal,center}=r.analysis.entry.layout.stations[0];
  const location=center.map((x,i)=>x-normal[i]*(p.lidWall+p.clearance-fit.height-.02));
  const vertex=R.makeVertex([...location,20+p.insertion/2+fit.tip.offset]);
  // Measure on the real solid, including the asymmetric axial shift.
  close(R.measureDistanceBetween(vertex,r.body),.02);
  vertex.delete();r.body.delete();r.lid.delete();
 }
 a.delete();b.delete();
 console.log(shape.name,'actual rounded tip at predicted depth on all four layouts');
}
const a=R.makeBox([-18,-13,0],[18,13,16]),b=R.makeBox([-18,-13,16],[18,13,24]);
const spec={target:'a',other:'b',...hingeSizes.standard,bodyMode:'container',cover:true,printPose:false,coverRidgeLayout:'face',coverRidgeDirection:-90,checkSwing:true,coverRidgeRadius:.15,coverCloseAngle:30,coverOpenAngle:55};
function mechanism(overrides){
 const h=makeOffsetHinge(new Map([['a',a],['b',b]]),{...spec,...overrides});
 const points=highlighted(h.items[0].shape,h.info,{...spec,...overrides});
 assert.ok(points.every(([,y])=>y< -10),'highlight only the chosen face, excluding hinge and collar');
 const volume=h.items.reduce((v,o)=>v+R.measureVolume(o.shape),0);
 h.items.forEach(item=>item.shape.delete());
 return {...h.info,volume};
}
const raw=mechanism({coverAutoFit:false}),fixed=mechanism({});
assert.equal(fixed.coverAutoFit,true);
assert.ok(raw.swing.rigid.length);
assert.deepEqual(fixed.swing.rigid,[]);assert.ok(fixed.swing.flex.length);
assert.deepEqual(fixed.swing.relief.before,raw.swing.rigid);
assert.ok(fixed.swing.relief.bevel.body<=.35&&fixed.swing.relief.bevel.lid<=.6);
close(raw.volume-fixed.volume,fixed.swing.relief.removed);
close(raw.cover.retention,fixed.cover.retention);
const free=mechanism({coverEntryChamfer:.30,coverAutoFit:true});
assert.deepEqual(free.swing.rigid,[]);assert.equal(free.swing.relief,undefined);
a.delete();b.delete();
const original={shapes:['x','y'],cover:{ridgeFit:{grooveDepth:.4}},bevel:()=>({shapes:[],removed:1}),relieve:()=>null};
const impossible=fitSwing(original,[{}, {max:{y:1}}],{bead:{keepTo:0}},()=>({rigid:[1]}));
assert.equal(impossible,undefined);assert.deepEqual(original.shapes,['x','y']);
console.log('Hinge scan, retained snap, no-op and failed trial rollback OK');
