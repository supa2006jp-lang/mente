import test from 'node:test';
import assert from 'node:assert/strict';
import {organicPreset,organicProfile} from '../src/organic-profile.js';
import {organicSurface} from '../src/organic-field.js';
import {attachLayers} from '../src/organic-follow.js';
import {colorRegions,paintId} from '../src/organic-regions.js';
import {partRows,choosePart} from '../src/organic-parts.js';
import {unpair} from '../src/organic-unpair.js';
import {changeFace,makeFace,faceState} from '../src/organic-face.js';
import {savePose,restorePose} from '../src/organic-pose-bank.js';
import {commitPaint} from '../src/organic-actions.js';
import {trackInks} from '../src/organic-ink-motion.js';
import {flowSettings,addFlowGuide,flowStroke} from '../src/organic-flow.js';
import {projectSilhouette,subjectMask,silhouetteDelta} from '../src/organic-silhouette.js';
import {photoCalibration} from '../src/organic-photo-compare.js';
const cube=()=>{
 const s=organicPreset('cub');attachLayers(s,organicProfile(s));return s;
};
test('facial controls and three expressions produce valid detail, paired eyelids and an actual mouth inlay',()=>{
 const s=cube(),m=organicSurface(s);
 for(const k of ['smile','sleep','angry','neutral']){
  changeFace(s,m,k);assert.equal(colorRegions(s).length,6);
  assert.ok(organicSurface(s).triangles.length>0);
  assert.equal(faceState(s).mouth.p.faceMouth,true);
 }
 for(const [k,n] of Object.entries({gap:19,size:5.3,height:1,reach:1.4,puff:1.1,opening:.6,corner:.8}))changeFace(s,m,k,n);
 assert.equal(s.motifs[0].center[0],9.5);assert.equal(s.motifs[0].center[2],55);
 assert.equal(s.motifs[1].reach,1.4);assert.equal(s.motifs[2].puff,1.1);
 assert.deepEqual(s.regions[0].center,s.motifs[0].center);
 assert.ok(organicSurface(s).vertices.length>1000);
 assert.throws(()=>changeFace(s,m,'size',NaN));
});
test('face on an unpainted shape uses the surface under both eyes',()=>{
 const s=organicPreset('torso');makeFace(s,organicSurface(s));
 assert.equal(s.motifs.length,2);assert.equal(colorRegions(s)[0].tools.length,2);
 assert.ok(organicSurface(s).triangles.length>3);
});
test('detaching a mirrored eye retains both geometries and independent colour bundles',()=>{
 const s=cube(),t={};choosePart(s,t,'regions.0',false,true);
 const original=colorRegions(s)[0].tools[1].ring();
 unpair(s,t);assert.equal(t.partKeys.length,2);assert.equal(s.motifs[0].mirror,false);
 const mirror=s.motifs.at(-1);assert.equal(mirror.center[0],-8.7);
 assert.notEqual(mirror.bundle,s.motifs[0].bundle);assert.equal(s.regions.at(-1).bundle,mirror.bundle);
 const ring=colorRegions(s).at(-1).tools[0].ring();
 assert.ok(original.every(p=>ring.some(q=>Math.hypot(...q.map((x,i)=>x-p[i]))<1e-5)));
 changeFace(s,organicSurface(s),'wink',0,'motifs.2');assert.equal(mirror.opening,0);
 assert.equal(s.regions[0].kind,'oval');assert.equal(s.regions.at(-1).kind,'lasso');
 assert.ok(organicSurface(s).triangles.length>3);
});
test('named poses restore only the skeleton, persist in JSON, and detect reconfigured joints',()=>{
 const s=cube(),initial=structuredClone(s.branches[2].points);
 savePose(s,'直立');s.branches[2].points[2][2]+=7;savePose(s,'片腕を上げる');
 const copy=JSON.parse(JSON.stringify(s));copy.branches[2].points[2][3]=12;copy.inks[1]='#223344';
 restorePose(copy,0);assert.equal(copy.branches[2].points[2][2],initial[2][2]);
 assert.equal(copy.branches[2].points[2][3],12);assert.equal(copy.inks[1],'#223344');
 restorePose(copy,1);assert.equal(copy.branches[2].points[2][2],initial[2][2]+7);
 assert.throws(()=>savePose(copy,'直立'));copy.branches.pop();assert.throws(()=>restorePose(copy,1),/構成/);
});
test('a coloured sculpt stroke carries the touched eye, keeps the opposite ink and undoes by removing the stroke',()=>{
 const s=cube(),m=organicSurface(s);
 const p={brush:'grab',delta:[1,-.8,1],radius:9,strength:.8,path:[[9,-18,54,0,-1,0]]};
 trackInks(s,{},p);commitPaint(s,p);
 const after=organicSurface(s),cell=colorRegions(s,false,after.inkMotion)[0];
 assert.ok(cell.tools[0].origin[0]>8.8);assert.equal(cell.tools[1].origin[0],-8.7);
 assert.equal(paintId([cell],...cell.tools[0].origin),1);
 const loaded=organicSurface(JSON.parse(JSON.stringify(s)));assert.deepEqual(after.inkMotion,loaded.inkMotion);
 s.surface=[];assert.deepEqual(organicSurface(s).vertices,m.vertices);
});
test('front and right comparison find missing/extra pixels and estimate a subject against a light background',()=>{
 const p=new Uint8ClampedArray(25*4).fill(255);p.fill(0,48,51);
 assert.equal(subjectMask(p,5,5).reduce((a,b)=>a+b,0),1);
 const {missing,excess}=silhouetteDelta(new Uint8Array([1,0,1,1]),new Uint8Array([0,1,1,0]));
 assert.equal(missing,1);assert.equal(excess,2);
 const m=organicSurface(cube());
 const f=k=>projectSilhouette(m,photoCalibration(m,k));
 assert.notDeepEqual(f('side'),f('front'));assert(f('side').includes(1));
});
test('area textures follow multiple guides with feathered boundaries on the front only',()=>{
 const s=cube(),base=organicSurface(s),t=flowSettings();
 t.flowArea={point:[0,-15,29],normal:[0,-1,0],right:[1,0,0],loop:[[-9,-7],[9,-7],[9,7],[-9,7]]};
 for(const sign of [1,-1])addFlowGuide(t,[[sign*4,-15,35],[sign*3,-15,30],[sign*5,-15,24]]);
 for(const kind of ['fur','feather','scales']){
  t.flowKind=kind;s.surface=[];commitPaint(s,flowStroke(t));
  const next=organicSurface(s);
  assert.ok(next.finish.unchanged===0);assert.ok(next.finish.refined>0);
  assert.ok(base.vertices.some((v,i)=>Math.abs(next.vertices[i]-v)>.0001));
  for(let j=0;j<base.vertices.length;j+=3)if(base.vertices[j+1]>0||Math.abs(base.vertices[j])>10)
   assert.deepEqual(next.vertices.slice(j,j+3),base.vertices.slice(j,j+3));
 }
});
