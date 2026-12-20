import test from 'node:test';
import assert from 'node:assert/strict';
import {rimBand} from '../src/rim-band.js';
import {worldPoint} from '../src/frames.js';

const frame={u:[1,0,0],v:[0,1,0],n:[0,0,1]};
const rim={frame,plane:'CUSTOM',bodyId:'box',offset:20,
 outer:[[-30,-20],[30,-20],[30,20],[-30,20]],holes:[[[-28,-18],[-28,18],[28,18],[28,-18]]]};
test('all four 2 mm walls extend from outer corner to outer corner without a sketch',()=>{
 for(const [x,y,len] of [[-29,1,40],[29,4,40],[5,-19,60],[0,19,60]]){
  const band=rimBand(rim,[x,y,20]);
  assert.equal(band.rimLength,len);assert.equal(band.rimWidth,2);
  assert.equal(band.cadFace,undefined);assert.equal(band.bodyId,'box');
  assert.equal(band.area,len*2);assert.deepEqual(band.sourceIds,[]);
  assert.ok(band.outer.every(p=>Math.abs(p[len===60?1:0]-(len===60?y:x))===1));
 }
});
test('tilted workplane, split rim edges and non-integer thicknesses',()=>{
 const z=Math.SQRT1_2;
 const face={...rim,frame:{u:[z,0,-z],v:[0,1,0],n:[z,0,z]},
 outer:[[-30,-20],[30,-20],[30,20],[1,20],[-30,20]],holes:[[[-28,-18],[-28,18.35],[28,18.35],[28,-18]]]};
 const band=rimBand(face,worldPoint(face,[2,19]).toArray());
 assert.ok(Math.abs(band.area-99)<1e-7);
 assert.deepEqual(band.frame,face.frame);
});
test('a solid flat plate, an opening under the pick or a notch interrupting the band cannot become a full strip',()=>{
 assert.equal(rimBand({...rim,holes:[]},[0,19,20]),null);
 assert.equal(rimBand(rim,[0,0,20]),null);
 const hole=[[-3,18.5],[3,18.5],[3,19.5],[-3,19.5]];
 assert.equal(rimBand({...rim,holes:[...rim.holes,hole]},[13,19,20]),null);
});
