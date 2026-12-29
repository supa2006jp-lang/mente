import test from 'node:test';
import assert from 'node:assert/strict';
import {organicPreset,organicProfile} from '../src/organic-profile.js';
import {draftMesh} from '../src/organic-lattice.js';
import {organicSurface} from '../src/organic-field.js';
import {outlineField,outlineExample} from '../src/organic-outlines.js';
import {massProperties} from '../src/organic-analysis.js';
import {guardWeight,paintSurface,readGestures,readGuards} from '../src/organic-brush.js';
import {inspectSculptSurface} from '../src/sculpt-safety.js';
import {bridge} from '../src/organic-rig.js';

const sphere={...organicPreset('body'),blobs:[[0,0,0,30,30,30]],blend:2,detail:'draft'};
const volume=m=>massProperties(m).volume;
const stroke=(brush,options={})=>({brush,path:[[0,0,15,0,0,1]],radius:7,strength:.8,...options});
const near=(a,b,eps=.001)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b);
const ranges=mesh=>[0,1,2].map(k=>{
 const vs=mesh.vertices.filter((_,i)=>i%3===k);
 return [Math.min(...vs),Math.max(...vs)];
});
const closed=m=>{
 const t=inspectSculptSurface(m);
 assert(t.ok,t.reason);assert.equal(t.checked.shells.length,1);assert(m.triangles.length<=30000);
};

test('two independent outlines scale to a common Z interval with different front width and side depth',()=>{
 const o={width:40,depth:26,height:50,z:-5,front:[[0,0],[4,0],[3,10],[1,10]],side:[[0,0],[4,0],[5,3],[0,3]]};
 const {bounds,field}=outlineField(o);
 assert.deepEqual(bounds,[[-20,-13,-5],[20,13,45]]);
 // The sloping side intentionally shifts the centre at mid-height to -1.3.
 near(field(15,-1.3,20),0);near(field(0,10.4,20),0);near(field(0,-13,20),0);
 assert(field(17,0,30)>0);assert(field(17,0,0)<0);
 const spec={...sphere,blobs:[],outlines:o};
 const mesh=organicSurface(spec);closed(mesh);closed(draftMesh(organicProfile(spec)));
 const r=ranges(mesh);
 near(r[2][1],45,mesh.pitch);near(r[0][0],-20,mesh.pitch);
 const wider=organicSurface({...spec,outlines:{...o,depth:39}});assert(volume(wider)>volume(mesh)*1.37);
 const demo=organicSurface({...spec,outlines:outlineExample()});closed(demo);
 assert.throws(()=>outlineField({...o,side:[[2,0],[2,1],[2,2]]}),/右面/);
 assert.throws(()=>outlineField({...o,height:0}),/高さ/);
});

test('surface gestures drag, inflate, indent and smooth only the visible connected patch, and replay deterministically',()=>{
 const m=organicSurface(sphere),v=volume(m);
 const grab=stroke('grab',{delta:[2,0,4]});
 const a=organicSurface({...sphere,surface:[grab]}),b=organicSurface({...sphere,surface:[stroke('inflate')]});
 const c=organicSurface({...sphere,surface:[stroke('deflate')]});
 closed(a);closed(b);closed(c);
 assert(volume(a)>volume(b)&&volume(b)>v&&v>volume(c));assert(ranges(a)[2][1]>ranges(m)[2][1]+1);
 for(let i=0;i<m.vertices.length;i+=3)if(m.vertices[i+2]<0)assert.deepEqual(a.vertices.slice(i,i+3),m.vertices.slice(i,i+3));
 const smooth=stroke('smooth',{radius:12});
 const d=organicSurface({...sphere,surface:[grab,smooth]});closed(d);
 assert.notDeepEqual(d.vertices,a.vertices);
 assert.deepEqual(d.vertices,organicSurface(JSON.parse(JSON.stringify({...sphere,surface:[grab,smooth]}))).vertices);
 assert.throws(()=>readGestures([stroke('grab',{delta:[Infinity,0,0]})]),/長さ/);
 assert.throws(()=>readGestures([stroke('oops')]),/表面/);
});

test('a surface ridge and groove follow a curved polyline; repeated pointer samples do not amplify the line',()=>{
 const m=organicSurface(sphere);
 const path=Array.from({length:13},(_,i)=>{const a=(i-6)*.09,x=Math.sin(a),z=Math.cos(a);return [15*x,0,15*z,x,0,z];});
 const ridge=stroke('ridge',{path,radius:5,detail:true}),groove={...ridge,brush:'groove'};
 const raised=organicSurface({...sphere,surface:[ridge]});
 const carved=organicSurface({...sphere,surface:[groove]});
 closed(raised);closed(carved);
 assert(volume(raised)>volume(m));assert(volume(carved)<volume(m));
 const gesture={...ridge,path:path.flatMap(p=>[p,p,p])};
 assert.deepEqual(paintSurface(m,ridge).vertices,paintSurface(m,gesture).vertices);
});

test('localized refinement preserves distant vertices and a manifold border, including the face budget',()=>{
 const base=organicSurface(sphere);
 const m=organicSurface({...sphere,surface:[stroke('refine',{edge:.7})]});closed(m);
 assert(m.finish.refined>12&&m.finish.refined<3401);assert(m.vertices.length>base.vertices.length);
 assert.deepEqual(m.vertices.slice(0,base.vertices.length),base.vertices);
 const untouched=mesh=>mesh.triangles.filter(id=>mesh.vertices[3*id+2]<0);
 assert.deepEqual(untouched(base),untouched(m));
 const limited=organicSurface({...sphere,surface:[stroke('refine',{edge:.1,radius:16})]});
 closed(limited);assert.equal(limited.finish.limited,true);
});

test('ellipsoid difference, ball, bore and plane masks protect samples at and beyond the visible face',()=>{
 const cut={center:[0,0,15],diameters:[13,10,12],blend:1.5};
 const base=organicSurface(sphere),m=organicSurface({...sphere,cuts:[cut]});closed(m);
 assert(volume(m)<volume(base)-130);
 const guard={kind:'ball',center:[0,0,15],radius:9,normal:[0,0,1]};
 const protectedShape=organicSurface({...sphere,guards:[guard],surface:[stroke('inflate')]});
 assert.deepEqual(protectedShape.vertices,base.vertices);assert.equal(protectedShape.finish.unchanged,1);
 const masked=organicSurface({...sphere,cuts:[cut],guards:[{...guard,radius:14}]});
 near(volume(masked),volume(base),.01);
 assert.equal(guardWeight([guard],0,0,-15),0);
 assert.equal(guardWeight([{...guard,kind:'bore'}],0,0,-15),1);
 assert.equal(guardWeight([{...guard,kind:'flat'}],250,-350,11),1);
 assert.throws(()=>readGuards([{...guard,normal:[0,0,0]}]),/法線/);
 assert.throws(()=>organicSurface({...sphere,cuts:[{...cut,diameters:[1,2,0]}]}),/くぼみ/);
});

test('a handle between two picked surfaces forms one closed shell with a real through opening',()=>{
 const s={...organicPreset('grip'),detail:'normal'};
 bridge(s,{point:[-24,3,19],normal:[0,0,1]},{point:[24,3,19],normal:[0,0,1]},{diameter:8,length:28});
 const mesh=organicSurface(s);closed(mesh);
 // A single handle has Euler characteristic zero, unlike a plugged arch.
 assert.equal(mesh.vertices.length/3-mesh.triangles.length/6,0);
});
