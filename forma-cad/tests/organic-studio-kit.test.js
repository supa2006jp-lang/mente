import test from 'node:test';
import assert from 'node:assert/strict';
import {organicPreset,organicProfile} from '../src/organic-profile.js';
import {organicSurface} from '../src/organic-field.js';
import {finishedRegions} from '../src/organic-regions.js';
import {applyLandmarks} from '../src/organic-landmarks.js';
import {faceState} from '../src/organic-face.js';
import {makeVariants} from '../src/organic-variants.js';
import {productPlan,cutBox} from '../src/organic-products.js';
import {fitPreview} from '../src/organic-size-lock.js';
import {finishedHeight,setTotalHeight} from '../src/organic-balance.js';
import {previewSize} from '../src/organic-beginner.js';
import {previewOrganic} from '../src/organic-tooling.js';
import {proofSpec} from '../src/organic-proof.js';
import {cropArea} from '../src/organic-crop.js';

const make=(n='cat')=>({...organicPreset(n),id:'trial',detail:'draft'});
const preview=s=>previewOrganic({},s);
test('six live alternatives preserve accessories and original. Cancellation stops costly rendering',async()=>{
 const s=make();s.outfit={prop:'heart',cheek:-10};const frozen=structuredClone(s);
 const rows=[];await makeVariants(s,preview,()=>true,r=>rows.push(r));
 assert.equal(rows.length,6);
 for(const r of rows){
  assert.ok(r.mesh?.vertices?.length,r.name+': '+r.error);
  assert.equal(r.spec.outfit.prop,'heart');
 }
 assert.equal(new Set(rows.map(r=>r.spec.blobs[1][3])).size,6);
 assert.deepEqual(s,frozen);
 let count=0;
 await makeVariants(s,preview,()=>count===0,()=>count++);
 assert.equal(count,1);
});
test('eye line aligns a tilted photo, adjusting the nose, ears and mirrored eyes using only landmarks',()=>{
 for(const name of ['cat','rabbit','dog','kakapo']){
  const s=make(name),mesh=organicSurface(s),before=structuredClone(s.blobs);
  const points=[[10,55],[110,55],[38,49],[82,48],[58,66],[16,10],[91,9]].slice(0,name==='kakapo'?5:7);
  const {gap}=applyLandmarks(s,mesh,points);
  assert.ok(Math.abs(faceState(s).eyes[0].center[0]*2-gap)<.01,name);
  assert.notDeepEqual(s.blobs[2],before[2]);
  if(points.length===7)assert.notDeepEqual(s.blobs[3],before[3]);
  assert.ok(organicSurface(s).vertices.length);
  assert.ok(!JSON.stringify(s).includes('data:image'));
  assert.throws(()=>applyLandmarks(s,mesh,points.slice(2)));
 }
});
test('both pupils look to screen right; glints are separate inlays, toggles restore the original',()=>{
 const s=make(),original=finishedRegions(s);
 const eyes=original.find(r=>r.name==='黒目');assert.equal(eyes.tools.length,2);
 s.gaze={x:1,y:.5,glint:true,white:true};
 const r=finishedRegions(s),actual=r.find(x=>x.name==='黒目');
 for(const [i,t] of actual.tools.entries()){
  assert.ok(t.origin[0]>eyes.tools[i].origin[0]);assert.ok(t.origin[2]>eyes.tools[i].origin[2]);
 }
 assert.equal(r.length,original.length+2);assert.equal(r.find(x=>x.name==='瞳の光').tools.length,2);
 s.gaze={x:-1,y:0,white:false,glint:false};assert.equal(finishedRegions(s).length,original.length);
 s.gaze.x=12;assert.throws(()=>finishedRegions(s),/視線/);
});
test('hanging compares roll and pitch from a supported ring and keeps the inner hole clear',()=>{
 const s=make('rabbit');s.fittings={loop:{wall:2,diameter:4}};const mesh=organicSurface(s);
 const first=productPlan(s,mesh);assert(first.hang.active.tilt>2);
 s.fittings.loop.balanced=true;const next=productPlan(s,mesh);
 assert(next.hang.active.tilt<first.hang.active.tilt);
 assert.equal(next.loop.r,2);assert.ok(next.loop.z-next.loop.r>next.loop.stem.bottom+next.loop.stem.height);
});
test('crop box and lasso are in world coordinates and reject self crossing drawings',()=>{
 const s=make(),mesh=organicSurface(s);
 const clip=cropArea(mesh,'side',[[140,122],[340,110],[380,210],[255,223],[201,253]],'free',53);
 const copy=proofSpec(s,'custom',false,clip),area=cutBox(copy,mesh);
 assert.deepEqual(area.loop,clip.loop);assert.equal(area.view,'side');
 assert.throws(()=>cropArea(mesh,'front',[[50,50],[210,210],[50,210],[210,50]],'free'),/交差/);
 assert.throws(()=>proofSpec(s,'custom'),/範囲/);
 assert.equal(s.proofClip,undefined);
});
test('total height iterates on the assembly, holding functional dimensions through later edits',async()=>{
 const s=make();s.pedestal={shape:'round',mode:'fused',thickness:3.5};s.outfit={hat:'silk'};
 s.fittings={loop:{wall:2,diameter:4},magnet:{diameter:6.2,depth:2.2}};
 const p=preview(s);setTotalHeight(s,106,previewSize(p.outputs),p.info);
 const fit=await fitPreview(s,p,preview);
 assert.ok(fit.error<.05,String(fit.error));
 assert.equal(fit.s.pedestal.thickness,3.5);assert.deepEqual(fit.s.fittings,s.fittings);
 fit.s.outfit.hat='cap';
 const next=await fitPreview(fit.s,preview(fit.s),preview);
 assert.ok(Math.abs(finishedHeight(previewSize(next.data.outputs),next.data.info)-106)<.05);
 assert.throws(()=>setTotalHeight(s,2,previewSize(p.outputs),p.info));
 assert.ok(organicProfile(next.s));
});

import {kitPlan,validateKit,keyed} from '../src/organic-kit-plan.js';
import {offsetKey} from '../src/organic-kit-cad.js';
import {captureGrasp,envelope} from '../src/organic-grasp.js';
test('kit settings validate unavailable parts, fit limits, and D-flat offsets',()=>{
 const s=make();
 s.kit={parts:['ears'],inlays:[1,2,3],pin:3,depth:3,gap:.2,layout:'plate'};
 assert.equal(kitPlan(s).length,6);
 const oval=keyed(Array.from({length:36},(_,j)=>[Math.cos(Math.PI*j/18)*3,Math.sin(Math.PI*j/18)*1.75]));
 const next=offsetKey(oval,.2);
 assert.ok(Math.abs(Math.min(...oval.map(p=>p[1]))-Math.min(...next.map(p=>p[1]))-.2)<1e-7);
 for(const bad of [{gap:-.11},{gap:100},{parts:['tail','tail']},{parts:['prop']},{inlays:[999999]},{inlays:[1,1]},{depth:Infinity}]){
  assert.throws(()=>validateKit({...s,kit:{...s.kit,...bad}}));
 }
 assert.equal(proofSpec(s,'face').kit,undefined);
});
test('measured holder encloses a round shaft, tracks its original Z and validates missing or oversize references',()=>{
 const points=[];
 for(let j=0;j<100;j++){
  const a=j*Math.PI/50;
  for(const z of [-19,60])points.push(32+6*Math.cos(a),10+6*Math.sin(a),z);
 }
 const s=make(),grasp=s.grasp=captureGrasp(points,'shaft','見本',.5,45),m=organicProfile(s).grasp;
 assert.deepEqual(grasp.origin,[32,10,-19]);
 assert.ok(envelope(grasp,.5).every(p=>Math.hypot(...p)>=6.49));
 for(let j=0;j<3;j++)assert.ok(Math.abs(m.center[j]+m.delta[j]-grasp.origin[j])<.0001);
 assert.throws(()=>captureGrasp([NaN,0,0],'a','a'));
 assert.throws(()=>organicProfile({...s,grasp:{...grasp,limits:Array(40).fill(110)}}),/腕/);
 assert.equal(proofSpec(s,'face').grasp.gap,.5);
});
