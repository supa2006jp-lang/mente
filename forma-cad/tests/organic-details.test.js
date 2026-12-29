import assert from 'node:assert/strict';
import test from 'node:test';
import {organicPreset,organicProfile} from '../src/organic-profile.js';
import {symmetry,insertAt,currentRow,bindRoots} from '../src/organic-edit.js';
import {deform,initialize,redraw,branch,removeBranch,toggleLocks} from '../src/organic-studio.js';
import {fineFeature,trackStats,redistribute,widthPlan,applyWidths,snapHandle,resizeSelection} from '../src/organic-track.js';
import {mirrorRow} from '../src/organic-shapes.js';

test('detail check locates the narrow section, ignoring hidden roots and the trimmed base',()=>{
 const s=organicPreset('coral');
 assert.equal(organicProfile(s).tracks.length,5);
 assert.equal(fineFeature(s,2),null);
 assert.deepEqual(fineFeature(s,3),{target:'枝5の先端',width:5.4});
 s.branches[0].points[0][3]=.5;
 s.section={ratio:.5};
 assert.deepEqual(fineFeature(s,2),{target:'枝5の先端',width:2.7});
 s.floorZ=59;assert.deepEqual(fineFeature(s,2),{target:'中心線の先端',width:3});
 assert.equal(fineFeature(s,0),null);
});

const h=(i,kind='points')=>({kind,i});
const trace=[[0,0,0,12],[4,3,0,12],[8,6,5,12]];
const step=(s,sel)=>redraw(s,trace,{...initialize(),ink:'drawBranch',diameter:7},sel);

test('a drawn branch stays on its parent after moving, adding and removing earlier control points',()=>{
 const s=organicPreset('tail');
 branch(s,initialize(),s.points[1],[0,0,1],h(1));
 const sel=step(s,h(3)),tip=step(s,sel);
 assert.equal(tip.kind,'branch2');
 assert.deepEqual(s.branches[1].points[0],[...s.points[3].slice(0,3),7]);
 assert.equal(currentRow(s,sel)[3],4.34);
 assert.deepEqual(s.branches[2].anchor,sel);
 assert.throws(()=>removeBranch(s,'branch1'));
 assert.equal(s.branches.length,3);
 removeBranch(s,'branch0');
 assert.equal(s.branches[1].anchor.kind,'branch0');
 insertAt(s,1,[24,2,9,6],'branch0');
 assert.equal(s.branches[1].anchor.i,3);
 const parent=h(3,'branch0'),old=structuredClone(s);
 const target=currentRow(s,parent).slice();target[1]+=3;
 deform(s,old,parent,target,initialize());
 assert.deepEqual(s.branches[1].points[0].slice(0,3),target.slice(0,3));
 assert.deepEqual(s.branches[1].points[2],old.branches[1].points[2]);
 // Even the worker rebuilding an old file resolves the anchor from its parent.
 s.branches[1].points[0][1]=-721;
 assert.deepEqual(organicProfile(s).tracks[1].path[0].slice(0,3),target.slice(0,3));
 bindRoots(s);s.branches[0].anchor={kind:'branch1',i:2};
 assert.throws(()=>organicProfile(s),/枝の根元/);
});

test('moving a whole branch hierarchy applies the same displacement once and respects locks',()=>{
 const s=organicPreset('tail'),sel=step(s,h(3)),tip=step(s,sel);
 toggleLocks(s,[h(1,'branch1')]);
 const before=structuredClone(s),tool={...initialize(),group:[sel],carry:true};
 const target=s.points[3].slice();target[0]+=4;
 deform(s,before,h(3),target,tool);
 assert.equal(currentRow(s,sel)[0],currentRow(before,sel)[0]+4);
 assert.equal(currentRow(s,tip)[0],currentRow(before,tip)[0]+4);
 assert.deepEqual(s.branches[1].points[1],before.branches[1].points[1]);
 deform(s,before,h(3),before.points[3],tool);assert.deepEqual(s,before);
});

test('curve redistribution preserves endpoints, locks, child positions and mirrored pairs',()=>{
 const s=organicPreset('u');symmetry(s,h(0),true);
 const root=s.points[1],left=s.points[0],mid=s.points[3];
 toggleLocks(s,[h(3)]);step(s,h(1));
 assert.throws(()=>redistribute(s,h(3),6),/奇数/);
 const sel=redistribute(s,h(3),13);
 assert.equal(sel.i,6);assert.equal(s.points[0],left);assert.equal(s.points[6],mid);
 assert.equal(currentRow(s,s.branches[0].anchor),root);
 assert.equal(s.locks[0],'points.6');
 s.points.forEach((p,i)=>assert.deepEqual(mirrorRow(s,p),s.points[12-i]));
 const plan=widthPlan(s,'points',9,20,10);applyWidths(s,'points',plan);
 assert.equal(s.points[0][3],9);assert.equal(s.points.at(-1)[3],9);assert.equal(s.points[6][3],10);
 organicProfile(s);
});

test('equations convert to editable points and thickness follows arc length, not point index',()=>{
 const s=organicPreset('formula'),stats=trackStats(s);
 redistribute(s,null,15);
 assert.equal(s.equations,undefined);
 assert.equal(s.points.length,15);
 assert(Math.abs(trackStats(s).length-stats.length)<.9);
 const sticks={...organicPreset('tail'),points:[[0,0,0,4],[2,0,0,4],[10,0,0,4]],roundness:0};
 assert.deepEqual(widthPlan(sticks,'points',20,10),[20,18,10]);
 const sizes=widthPlan(sticks,'points',10,10,50);
 assert.deepEqual(sizes,[10,13.2,10]);applyWidths(sticks,'points',sizes);
 assert.throws(()=>widthPlan(sticks,'points',.2,0));
 assert.throws(()=>redistribute(sticks,h(0),44));
 redistribute(sticks,h(1),6);
 assert.deepEqual(sticks.points.map(p=>p[0]),[0,2,4,6,8,10]);
});

test('multiple diameters keep ratios and snap preserves off-plane coordinates',()=>{
 const s=organicPreset('u');symmetry(s,h(0),true);toggleLocks(s,[h(1)]);
 resizeSelection(s,structuredClone(s),h(0),24,[h(6),h(2),h(1)]);
 assert.deepEqual(s.points.map(p=>p[3]),[24,14,19.5,10,19.5,14,24]);
 const a=[1.25,-2.7,3.5,14,7,3];
 assert.deepEqual(snapHandle(a,[1.25,-1.8,3.14,14,7,3],1),[1.25,-2,3,14,7,3]);
 assert.deepEqual(snapHandle(a,[1.25,-2.7,3.5,27.67,0,0],1,true),[1.25,-2.7,3.5,28,14,6]);
});
