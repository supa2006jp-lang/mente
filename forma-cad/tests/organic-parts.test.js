import test from 'node:test';
import assert from 'node:assert/strict';
import {organicPreset,organicProfile} from '../src/organic-profile.js';
import {initialize} from '../src/organic-studio.js';
import {organicSurface} from '../src/organic-field.js';
import {inspectSculptSurface} from '../src/sculpt-safety.js';
import {hitPart,baseAt,choosePart,chosen,groupParts,positionParts,nearestHit} from '../src/organic-parts.js';
import {library,savePiece,forgetPiece,placePiece} from '../src/organic-parts-library.js';
import {motifs} from '../src/organic-motif.js';
import {followed} from '../src/organic-follow.js';
const sphere=()=>({...organicPreset('body'),blobs:[[0,0,0,40,40,40]],detail:'normal'});
const hit={point:[0,-20,0],normal:[0,-1,0]};
for(const key of Object.keys(motifs))test('anchored relief '+key+' is a closed solid and moves with the parent',()=>{
 const s=sphere(),t={...initialize(),piece:key,pieceSize:12,pieceInk:1};
 placePiece(s,t,hit);const mesh=organicSurface(s);
 assert.ok(inspectSculptSurface(mesh).ok);
 assert.ok(Math.min(...mesh.vertices.filter((v,i)=>i%3===1))<-20.45);
 assert.equal(s.motifs[0].bundle,s.regions[0].bundle);
 s.blobs[0][1]=10;const a=followed(organicProfile(s),s.motifs[0]);assert.equal(a.center[1],-10);
 assert.throws(()=>placePiece(s,{...t,pieceSize:NaN},hit));
});
test('pick and move the mirrored ink with its shape, then edit independently',()=>{
 const s=sphere(),t={...initialize(),brushMirror:true,pieceInk:1},point=[6,-19,0];
 placePiece(s,t,{...hit,point});
 const result=hitPart(s,{point:[-6,-20,0]});assert.deepEqual(result,{key:'regions.0',flip:true});
 choosePart(s,t,result.key,false,true);assert.equal(chosen(s,t).length,2);
 positionParts(s,t,{offset:[-2,0,2],factor:1.1,roll:20});
 assert.deepEqual(s.regions[0].center,[8,-19,2]);
 assert.deepEqual(s.regions[0].center,s.motifs[0].center);
 groupParts(s,t,true);assert.equal(s.motifs[0].bundle,undefined);
 t.partKeys=['regions.0'];positionParts(s,t,{offset:[0,0,1]});
 assert.equal(s.motifs[0].center[2],2);assert.equal(s.regions[0].center[2],3);
});
test('register a group of gestures and parts without persisting image, body or palette data',()=>{
 const storage={getItem(){return this.raw;},setItem(k,v){this.raw=v;}};
 const s=sphere(),t={...initialize(),pieceInk:2};
 placePiece(s,t,hit);
 s.surface=[{brush:'ridge',radius:1,strength:.5,path:[[0,-20,1,0,-1,0]]}];
 t.partKeys.push('surface.0');t.partTitle='ねこ';
 groupParts(s,t);savePiece(storage,s,t);
 assert.equal(library(storage)[0].items.length,3);assert.throws(()=>savePiece(storage,s,t),/別の名前/);
 const b=sphere();placePiece(b,t,{normal:[1,0,0],point:[20,0,0]},library(storage)[0]);
 assert.equal(b.surface[0].path[0][0],20);assert.equal(b.regions[0].ink,2);assert.equal(b.motifs[0].normal[0],1);
 forgetPiece(storage,0);assert.equal(library(storage).length,0);
});
test('rebind a lost paint sample to a checked triangle and restore its visible state',()=>{
 const s=sphere(),mesh=organicSurface(s),t=initialize(),r=nearestHit(mesh,[0,-28,0]);
 assert.ok(r.distance>7&&r.distance<10&&r.normal[1]<-.95);
 s.surface=[{brush:'inflate',name:'ほお',hidden:true,orphan:true,follow:false,radius:3,strength:.5,path:[[0,-30,0,0,-1,0]]}];
 choosePart(s,t,'surface.0');positionParts(s,t,{hit:r,reconnect:true});
 assert.ok(s.surface[0].pins);assert.ok(!s.surface[0].hidden&&!s.surface[0].orphan);
 assert.ok(s.surface[0].path[0][1]>-21);assert.equal(organicSurface(s).finish.unchanged,0);
});

test('plain head and path hit lead back to the original editable handle, group deselection is symmetric',()=>{
 const a=organicPreset('cub'),t=initialize();
 assert.deepEqual(baseAt(a,{point:[0,-1.8,70]}),{kind:'blobs',i:1});
 assert.deepEqual(baseAt(organicPreset('grip'),{point:[0,16,10]}),{kind:'points',i:3});
 assert.equal(baseAt(a,{point:[200,400,500]}),null);
 choosePart(a,t,'motifs.0');assert.equal(t.partKeys.length,2);
 choosePart(a,t,'regions.0',true);assert.deepEqual(t.partKeys,[]);
});
