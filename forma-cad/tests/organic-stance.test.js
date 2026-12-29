import {test} from 'node:test';
import assert from 'node:assert/strict';
import {organicPreset,organicProfile} from '../src/organic-profile.js';
import {standUp,footChoices,contactStatus} from '../src/organic-stance.js';
import {massProperties} from '../src/organic-analysis.js';
import {organicSurface} from '../src/organic-field.js';
import {inspectSculptSurface} from '../src/sculpt-safety.js';
import {colorRegions} from '../src/organic-regions.js';
import {attachLayers} from '../src/organic-follow.js';

const cub=()=>organicPreset('cub');
const legs=s=>s.branches.map(({points:p})=>p.slice(1).map(([a,b,c],i)=>Math.hypot(a-p[i][0],b-p[i][1],c-p[i][2])));
const close=(x,y)=>assert(Math.abs(x-y)<1e-5,x+' vs '+y);
for(const detail of ['draft','normal','fine'])test('grounding maintains limb lengths, two planar soles and a positive stability margin in '+detail,()=>{
 const a={...cub(),detail};attachLayers(a,organicProfile(a));
 const old=structuredClone(a),before=massProperties(organicSurface(a));
 const s=standUp(a,{footSpan:110},before.center),mesh=organicSurface(s),m=massProperties(mesh);
 assert.deepEqual(old,a);assert.equal(s.floorZ,0);assert(m.margin>0);
 assert.ok(inspectSculptSurface(mesh).ok);close(m.z,0);
 for(const sign of [-1,1]){
  const p=m.hull.filter(v=>Math.sign(v[0])===sign);assert(p.length>=2);
 }
 assert.match(contactStatus(s,{},mesh),/両足の下/);
 legs(s).flat().forEach((v,i)=>close(v,legs(old).flat()[i]));
 assert.deepEqual(s.branches[2],old.branches[2]);assert.deepEqual(s.blobs,old.blobs);
 assert.equal(colorRegions(s).length,5);
});
test('a mirrored leg moves both feet with one independent chain and respects the symmetry plane',()=>{
 const s=cub();s.branches.splice(1,1);s.branches[0].mirror=true;
 const t={footTrim:1,footPole:'-Y'},a=footChoices(s,t);assert(a.feet[0].twin);assert.equal(a.feet.length,1);
 const result=standUp(s,t,[2,-1]);
 close(result.branches[0].points.at(-1)[1],-1);assert(massProperties(organicSurface(result)).margin>0);
 assert.throws(()=>standUp({...s,plane:{normal:[0,1,1]}},t),/垂直/);
});
test('reject a locked knee, a cut through other limbs and an unreachable floor without a partial adjustment',()=>{
 const s=cub(),copy=structuredClone(s),t={footA:'branch0.2',footB:'branch1.2'};
 assert.throws(()=>standUp({...s,locks:['branch0.1']},t),/膝の固定/);
 assert.throws(()=>standUp(s,{...t,footFloor:-100}),/届きません/);
 assert.throws(()=>standUp(s,{...t,footTrim:8}),/ならす量/);
 assert.throws(()=>standUp({...s,blobs:[...s.blobs,[8,8,2,9,9,10]]},t),/足以外/);
 assert.deepEqual(s,copy);
});
test('two independent foot ellipsoids retain diameter and align to nonzero world height',()=>{
 const s={...organicPreset('torso'),blobs:[[0,0,25,36,36,30],[-8,1,13,16,15,12],[8,1,14,16,15,15]]};
 const r=standUp(s,{footFloor:6,footTrim:1,footCenter:false},[24,48]);
 assert.deepEqual(r.blobs[1],[-8,1,11,16,15,12]);assert.deepEqual(r.blobs[2],[8,1,12.5,16,15,15]);
 assert.equal(r.floorZ,6);
});
