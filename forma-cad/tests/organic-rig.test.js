import test from 'node:test';
import assert from 'node:assert/strict';
import {organicPreset,organicProfile} from '../src/organic-profile.js';
import {spanField,mirrorRow} from '../src/organic-shapes.js';
import {pose,setSection,attachEnd,duplicateBranch,setLinked,bridge} from '../src/organic-rig.js';
import {redistribute} from '../src/organic-track.js';
import {insertAt,changeRow,erase,bindRoots,fixed,extend} from '../src/organic-edit.js';
import {template,removeBranch} from '../src/organic-studio.js';
import {featureReads} from '../src/history-impact.js';
const at=(i,kind='points')=>({kind,i});
const p=(x,z=0)=>[x,0,z,10];
const near=(x,y,eps=1e-7)=>assert(Math.abs(x-y)<eps,x+' vs '+y);
const distances=rows=>rows.slice(1).map((r,i)=>Math.hypot(...r.slice(0,3).map((v,j)=>v-rows[i][j])));
const sameLength=(a,b)=>distances(a).forEach((n,i)=>near(n,distances(b)[i]));
const blank=()=>({...organicPreset('tail'),points:[p(0),p(15),p(30)]});

test('per-station circle, ellipse, fourth-power corners and oriented drop define the actual sweep',()=>{
 const s=blank();
 setSection(s,at(0),{shape:'circle'});setSection(s,at(1),{shape:'ellipse',ratio:.5});
 setSection(s,at(2),{shape:'round'});
 const field=(s,atEnd=false)=>{
  const {path,profile}=organicProfile(s),i=atEnd?path.length-1:Math.floor(path.length/2);
  return spanField(path[i-1],path[i],profile,i);
 };
 near(field(s)(15,0,2.5),0);near(field(s)(15,5,0),0);
 assert(field(s,true)(30,4,4)<0);
 setSection(s,at(2),{shape:'circle'});
 assert(field(s,true)(30,4,4)>0);
 setSection(s,at(2),{shape:'drop'});
 assert(field(s,true)(30,3,3)>0);assert(field(s,true)(30,3,-3)<0);
 setSection(s,at(2),{shape:'drop',roll:180});
 assert(field(s,true)(30,3,3)<0);
 assert.doesNotThrow(()=>featureReads({kind:'cadop',spec:s}));
 setSection(s,at(1),{shape:'ellipse',ratio:.01});assert.throws(()=>organicProfile(s),/個別断面/);
});

test('a point section and both branch links survive insertions, redistribution, deletion and template roundtrip',()=>{
 const s=blank();s.branches=[{points:[p(-5),p(0,5)]},{points:[p(0),p(15,20),p(30)]}];
 setSection(s,at(1),{shape:'round'});setSection(s,at(1,'branch1'),{shape:'drop'});
 attachEnd(s,'branch1','anchor',at(0));attachEnd(s,'branch1','endAnchor',at(2));
 assert(fixed(s,at(2,'branch1')));assert.throws(()=>extend(s,false,'branch1'),/内側/);
 insertAt(s,1,p(8));assert.equal(s.pointSections['points.2'].shape,'round');
 assert.equal(s.branches[1].endAnchor.i,3);
 redistribute(s,at(1),9);
 assert.equal(s.pointSections['points.4'].shape,'round');assert.equal(s.branches[1].endAnchor.i,8);
 removeBranch(s,'branch0');assert.equal(s.pointSections['branch0.1'].shape,'drop');
 assert.throws(()=>erase(structuredClone(s),at(8)),/枝/);
 changeRow(s,at(8),p(39,3));assert.deepEqual(s.branches[0].points.at(-1),p(39,3));
 const restored=template(JSON.parse(JSON.stringify(s)));
 assert.deepEqual(organicProfile(restored).tracks,organicProfile(s).tracks);
 attachEnd(s,'branch0','endAnchor',null);assert(!fixed(s,at(2,'branch0')));
 assert.throws(()=>attachEnd(s,'branch0','anchor',at(1,'branch0')),/先に/);
 s.branches[0].endAnchor=at(0,'branch0');assert.throws(()=>organicProfile(s),/先端/);
});

test('pose maintains rigid distances through child branches and attached ellipsoids, and rejects a stretched bridge',()=>{
 const s=blank();
 s.blobs=[[31,0,1,7,6,5]];
 s.branches=[{points:[p(30),p(31,5),p(40,8)],anchor:at(2)},
  {points:[p(31,5),p(32,11)],anchor:at(1,'branch0')}];
 const start=structuredClone(s);
 pose(s,at(1),{axis:'Y',degrees:90});
 near(s.points[2][0],15);near(s.points[2][2],-15);near(s.blobs[0][2],-16);
 sameLength(s.points,start.points);
 for(const [i,b] of s.branches.entries())sameLength(b.points,start.branches[i].points);
 for(let i=0;i<20;i++){pose(s,at(1),{axis:'Y',degrees:-4.5});}
 near(s.points[2][0],30);near(s.branches[1].points[1][2],11);
 assert.deepEqual(s.points[1],start.points[1]);
 s.locks=['branch1.1'];const locked=structuredClone(s);
 assert.throws(()=>pose(s,at(1),{axis:'Z',degrees:30}),/固定点/);assert.deepEqual(s,locked);
 s.locks=[];s.branches[0].endAnchor=at(0);bindRoots(s);
 assert.throws(()=>pose(s,at(1),{axis:'Z',degrees:30}),/両端/);
});

test('linked mirror is per branch and detaching keeps editable control rows at reflected locations',()=>{
 const s=blank();s.branches=[{points:[p(0),p(6,12),p(9,20)],anchor:at(0)},{points:[p(30),p(27,9)]}];
 setSection(s,at(1,'branch0'),{shape:'drop',ratio:.7,roll:22});
 setLinked(s,'branch0',true);setLinked(s,'branch1',false);
 const linked=organicProfile(s);
 assert.equal(linked.tracks.length,3);
 assert.deepEqual(linked.tracks[1].path[0].slice(0,3),[0,0,0]);
 changeRow(s,at(2,'branch0'),p(12,25));assert.equal(organicProfile(s).tracks[1].path.at(-1)[0],-12);
 const before=organicProfile(s).tracks[1].profile.frames;
 const selected=duplicateBranch(s,at(2,'branch0'),true);
 const after=organicProfile(s).tracks[2].profile.frames;
 before.forEach((row,i)=>row.forEach((v,j)=>near(v,after[i][j],1e-5)));
 assert.equal(selected.kind,'branch2');assert.equal(s.branches[0].mirror,false);
 assert.equal(organicProfile(s).tracks.length,3);
 assert.deepEqual(s.branches[2].points,s.branches[0].points.map(x=>mirrorRow(s,x)));
 changeRow(s,selected,p(-16,24));assert.equal(s.branches[0].points[2][0],12);
 const other=duplicateBranch(s,selected,false,90,'Z');
 assert.equal(other.kind,'branch3');sameLength(s.branches[3].points,s.branches[2].points);
});

test('bridge pads penetrate the chosen surface and reject overlapping picks',()=>{
 const s=blank(),a={point:[4,0,5],normal:[0,0,1]},b={point:[26,0,5],normal:[0,0,1]};
 assert.throws(()=>bridge(s,a,a,{diameter:4,length:15}),/2か所/);
 const h=bridge(s,a,b,{diameter:4,length:15});
 const rows=s.branches[0].points;
 assert(rows[0][2]<5&&rows.at(-1)[2]<5);
 assert.equal(rows[h.i][2],20);assert.equal(h.kind,'branch0');
 const old=rows[0].slice(),ref=s.branches[0].anchor;
 assert(ref.offset);changeRow(s,ref,p(0,3));near(rows[0][2],old[2]+3);
 insertAt(s,1,p(7));
 assert.deepEqual(s.branches[0].anchor.offset,ref.offset);
 assert.equal(organicProfile(s).tracks[0].path[0][2],rows[0][2]);
});
