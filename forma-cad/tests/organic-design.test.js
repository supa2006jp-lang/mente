import test from 'node:test';
import assert from 'node:assert/strict';
import {organicProfile,organicPreset} from '../src/organic-profile.js';
import {organicSurface} from '../src/organic-field.js';
import {attachLayers,checkLayer} from '../src/organic-follow.js';
import {replaceEars,stylize,composeFigure} from '../src/organic-mix.js';
import {setOption,rootSites,contourKeys} from '../src/organic-wardrobe.js';
import {colorRegions,finishedRegions} from '../src/organic-regions.js';
import {proportion,resizeOrganic} from '../src/organic-proportions.js';
import {quickPose} from '../src/organic-quick-pose.js';
import {traceOutline,lineFrame} from '../src/organic-contour-line.js';
import {supportMetric,comparePoses,choosePose} from '../src/organic-print-poses.js';
import {measureBox,setFitting,productPlan,cutBox} from '../src/organic-products.js';
import {proofSpec,proofFile} from '../src/organic-proof.js';
import {inspectSculptSurface} from '../src/sculpt-safety.js';
import {tabs,designFields} from '../src/organic-design-fields.js';
import {trackInks} from '../src/organic-ink-motion.js';

function figure(name){
 const s=organicPreset(name);attachLayers(s,organicProfile(s));return s;
}
const opts=(s,changes)=>{for(const [k,v] of Object.entries(changes))setOption(s,k,v);};
const close=(n,m,eps=1e-5)=>assert.ok(Math.abs(n-m)<=eps,n+' differs from '+m);
function solid(s){
 const m=organicSurface(s),report=inspectSculptSurface(m);
 assert.ok(report.ok);assert.equal(report.checked.shells.length,1);
 return m;
}
test('catalogue swaps paired geometry and follows the new ear patches, including original recovery',()=>{
 const s=figure('cat'),base=structuredClone(s),heights=[];
 for(const key of ['round','lop','cat','long','original']){
  replaceEars(s,key);
  const info=organicProfile(s),a=s.blobs[3],b=s.blobs[4];
  close(a[0],-b[0]);close(a[2],b[2]);heights.push(a[2]+a[5]/2);
  assert.equal(info.taperEars,key==='cat'||key==='original');
  assert.ok(colorRegions(s).some(p=>p.name.includes('耳')));
  solid(s);
 }
 assert.ok(heights[3]>heights[0]&&heights[0]>heights[1]);
 assert.deepEqual(s.blobs,base.blobs);
 assert.throws(()=>replaceEars(figure('penguin'),'long'),/耳/);
 assert.throws(()=>setOption(s,'wings','bad'),/数値/);
});
test('tail and wing styles persist, do not renumber the rig, and remain closed with two horns',()=>{
 const s=figure('cub'),count=s.branches.length;
 opts(s,{wings:'flight',horns:'two'});
 const endings=[];
 for(const tail of ['bob','sway','plume','curl']){
  setOption(s,'tail',tail);
  const t=organicProfile(s).tracks.find(t=>t.key==='tail-style');
  assert.ok(t);endings.push(t.path.at(-1).join(','));
  assert.equal(s.branches.length,count);solid(s);
 }
 assert.equal(new Set(endings).size,4);
 assert.deepEqual(organicSurface(JSON.parse(JSON.stringify(s))).vertices,organicSurface(s).vertices);
});
test('all four face sliders change measured geometry while preserving the editable skeleton',()=>{
 const s=figure('cat'),base=structuredClone(s.blobs),reference=organicSurface(s);
 for(const key of contourKeys){
  setOption(s,key,74);assert.notDeepEqual(solid(s).vertices,reference.vertices);
  setOption(s,key,-74);assert.notDeepEqual(solid(s).vertices,reference.vertices);
  setOption(s,key,0);assert.deepEqual(s.blobs,base);
 }
 assert.deepEqual(organicSurface(s).vertices,reference.vertices);
 assert.throws(()=>setOption(s,'snout',101),/数値/);
});
test('A face + B body + C ears respects the destination colours and leaves all donors untouched',()=>{
 const s=figure('cub'),a=figure('cat'),b=figure('rabbit'),c=figure('dog');
 const palette=structuredClone(s.inks);s.sizeLock={axis:2,mm:80};
 setOption(a,'cheek',55);setOption(a,'snout',-34);
 proportion(b,'belly',121);quickPose(b,'wave');setOption(b,'wings','leaf');
 const donors={face:a,body:b,ears:c},old=structuredClone(donors);
 composeFigure(s,donors);
 assert.deepEqual(donors,old);assert.deepEqual(s.inks,palette);
 assert.equal(s.outfit.cheek,55);assert.equal(s.outfit.snout,-34);
 assert.equal(s.outfit.wings,'leaf');assert.equal(s.outfit.ear,'lop');
 assert.equal(s.proportions.belly,121);assert.equal(s.quickPose.name,'wave');
 assert.equal(s.sizeLock.mm,80);assert.ok(colorRegions(s).length>=3);solid(s);
 assert.throws(()=>composeFigure(figure('cat'),{face:figure('kakapo')}),/鳥/);
 assert.throws(()=>composeFigure(figure('dog'),{}),/案/);
});
test('a hand follows a tilted prop through side changes and accent colours stay in the four-colour palette',()=>{
 const s=figure('rabbit');
 opts(s,{prop:'flower',bow:'neck',hat:'cap',accent:'bright',propScale:108,gripAngle:20});
 const n=s.regions.length;
 for(const hand of ['left','right']){
  setOption(s,'hand',hand);
  const info=organicProfile(s),p=info.heldAt;
  assert.ok(p&&(hand==='left'?p[0]<0:p[0]>0));assert.deepEqual(p,info.tracks.find(t=>t.path.at(-1)[0]===p[0]).path.at(-1));
  const cells=finishedRegions(s),flower=cells.find(r=>r.name==='花びら');
  assert.ok(flower);assert.equal(flower.color,s.inks[3]);assert.ok(flower.tools[0].origin[0]*p[0]>0);
  assert.equal(s.regions.length,n);assert.equal(cells.length,colorRegions(s).length+3);solid(s);
 }
 for(const prop of ['heart','board']){setOption(s,'prop',prop);solid(s);}
 setOption(s,'prop','none');assert.equal(organicProfile(s).heldAt,undefined);
 setOption(s,'accent','base');assert.equal(finishedRegions(s).length,colorRegions(s).length);
});
test('proportion slider is reversible after repeated extremes on both animals and dolls',()=>{
 for(const name of ['cat','doll']){
  const s=figure(name);proportion(s,'head',112);
  const start=structuredClone(s.blobs);
  for(const amount of [-100,100,50,-100,100,0]){
   stylize(s,amount);if(amount===50)solid(s);
  }
  assert.ok(!s.stylization);
  for(let i=0;i<s.blobs.length;i++)s.blobs[i].forEach((v,j)=>close(v,start[i][j],.002));
 }
});
test('root reinforcement limits growth and follows ears, arms, horns and tail rather than tips',()=>{
 const s=figure('cat');opts(s,{tail:'sway',horns:'two',minimum:15});
 const mesh=organicSurface(s),a=rootSites(s,organicProfile(s));
 assert.ok(a.some(p=>p.name==='左の角'&&p.thin));assert.ok(a.some(p=>p.name==='しっぽ'&&p.thin));
 assert.ok(a.some(p=>p.name.includes('耳')));assert.ok(a.some(p=>p.name.includes('腕')));
 for(const q of a)assert.ok(q.diameter>=q.w&&q.diameter<=q.w*1.8);
 setOption(s,'strengthen',true);assert.notDeepEqual(solid(s).vertices,mesh.vertices);
 setOption(s,'strengthen',false);assert.deepEqual(organicSurface(s).vertices,mesh.vertices);
});
test('front and right outline strokes follow the mesh in 3D, survive scaling, and reject invalid paths',()=>{
 for(const view of ['front','side']){
  const s=figure('cat'),m=organicSurface(s),f=lineFrame(m,view),index=f.i;
  const candidates=[];
  for(let i=0;i<m.vertices.length;i+=3){
   const p=f.point(m.vertices[i+index],m.vertices[i+2]);if(p[1]>164&&p[1]<355)candidates.push(p);
  }
  const [x,y]=candidates.sort((a,b)=>b[0]-a[0])[0];
  const line=Array.from({length:26},(_,i)=>[x+18*Math.sin(i/25*Math.PI)-2,y-27+54*i/25]);
  const stroke=traceOutline(m,view,line,14,88,true);
  trackInks(s,{},stroke);s.surface=[stroke];attachLayers(s,organicProfile(s));checkLayer(stroke);
  assert.equal(stroke.mirror,view==='front');assert.ok(stroke.dragInks.length);
  const edited=solid(s);
  assert.ok(edited.vertices.some((v,i)=>Math.abs(v-m.vertices[i])>.1));
  resizeOrganic(s,1.1);solid(s);
  assert.throws(()=>traceOutline(m,view,[[2,4],[4,6]],12),/長く/);
  s.surface[0].offsets[0]=Infinity;assert.throws(()=>organicSurface(s),/輪郭/);
 }
});
test('pose proposals rank actual surfaces without changing the draft and abort outdated analysis',async()=>{
 const s=figure('cat'),mesh=organicSurface(s),snapshot=structuredClone(s);
 const rows=await comparePoses(s,mesh,45);
 assert.deepEqual(s,snapshot);
 assert.ok(rows.some(r=>r.id==='sit'&&!r.error));assert.ok(rows.some(r=>r.id==='sweep'&&!r.error));
 const best=rows.find(r=>r.best);
 assert.ok(best&&best.margin>=0);assert.equal(best.area,Math.min(...rows.filter(r=>r.margin!=null&&r.margin>=0).map(r=>r.area)));
 const candidate=rows.find(r=>r.id==='lower');
 choosePose(s,candidate.id);
 close(supportMetric(organicSurface(s)).area,candidate.area);
 assert.deepEqual(await comparePoses(s,mesh,45,()=>false),[]);
 assert.throws(()=>supportMetric(mesh,0),/角度/);
});
test('a standalone proof has an independent ID and bounded cuts, with mounting details only on the feet',()=>{
 const s=figure('cat');s.id='source';const m=organicSurface(s),z=measureBox(m).min[2];
 setFitting(s,'loop',{diameter:4,wall:2});setFitting(s,'magnet',{diameter:6.2,depth:2.2});
 const plan=productPlan(s,m);assert.ok(plan.loop.z>measureBox(m).max[2]);assert.equal(plan.magnet.r,3.1);
 assert.throws(()=>proofSpec(s,'feet'),/台座/);
 s.pedestal={mode:'removable',shape:'round'};const before=structuredClone(s);
 for(const k of ['face','feet','left','right']){
  const specimen=proofSpec(s,k),box=cutBox(specimen,m);
  assert.equal(specimen.fittings,undefined);assert.notEqual(specimen.id,s.id);
  if(k==='feet'){assert.ok(specimen.pedestal.separate);assert.ok(box.hi[2]>z);}
  else{assert.ok(!specimen.pedestal);assert.ok(box.lo[2]>z);}
  if(k==='left')assert.ok(box.hi[0]<0);
  if(k==='right')assert.ok(box.lo[0]>0);
  assert.throws(()=>proofFile(specimen,{outputs:[]}),/立体/);
 }
 assert.deepEqual(s,before);
 assert.throws(()=>proofSpec(figure('penguin'),'left'),/場所/);
 assert.throws(()=>setFitting(s,'loop',{diameter:1,wall:2}),/肉厚/);
});
test('command choices reflect the available geometry and escape saved text',()=>{
 assert.ok(tabs(figure('rabbit')).includes('proof'));
 assert.ok(!tabs(figure('doll')).includes('parts'));
 const s=figure('cat');s.pedestal={label:{name:'"><svg>'}};
 const html=designFields('goods',{s},{});
 assert.ok(!html.includes('<svg>'));assert.ok(html.includes('&lt;svg&gt;'));
 s.targets=['existing'];assert.ok(!tabs(s).includes('proof'));
});

test('two diagonal islands in a grid cell do not touch at a single non-manifold vertex',async()=>{
 const {resolveSaddles,contour}=await import('../src/organic-lattice.js');
 for(let n=0;n<4;n++){
  const grid={values:new Float32Array(6*6*6).fill(1),size:[6,6,6],origin:[0,0,0],h:1};
  for(const v of [n,n^7])grid.values[2+2*6+2*36+(v&1)+(v>>1&1)*6+(v>>2)*36]=-1;
  assert.equal(inspectSculptSurface(contour(grid)).ok,false);
  const actual=inspectSculptSurface(contour(resolveSaddles(grid,true)));
  assert.ok(actual.ok);assert.equal(actual.checked.shells.length,2);
 }
});
test('a delayed pose candidate never replaces a more recent comparison',async()=>{
 const s=figure('rabbit');let active=true,first=0;
 const rows=await comparePoses(s,organicSurface(s),45,()=>active,()=>first++,async spec=>{
  active=false;return {outputs:[organicSurface(spec)]};
 });
 assert.deepEqual(rows,[]);assert.equal(first,1);
});
test('a compact foot sample keeps the pin locations and can optionally keep the whole inscription',async()=>{
 const {pedestalPlan}=await import('../src/organic-pedestal.js');
 const s=figure('rabbit');s.pedestal={shape:'round',mode:'removable',margin:12};
 const m=organicSurface(s),plan=pedestalPlan(s,m);
 const now=proofSpec(s,'feet'),full=proofSpec(s,'feet',true);
 const cut=cutBox(now,m,plan);
 assert.equal(full.fullProofBase,true);assert.ok(!now.fullProofBase);assert.ok(cut.hi[1]-cut.lo[1]<plan.ry*2);
 for(const pin of plan.pins)for(const i of [0,1])assert.ok(pin[i]-cut.lo[i]>=plan.pinR+2&&cut.hi[i]-pin[i]>=plan.pinR+2);
});
