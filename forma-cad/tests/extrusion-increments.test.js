import test from 'node:test';
import assert from 'node:assert/strict';
import {extrusionBoundaryDistance} from '../src/extrusion-boundary-snap.js';
import {readoutPosition} from '../src/extrusion-readout.js';

test('drag snaps the signed distance, even between coarse grid marks and at high zoom',()=>{
 for(const pixelsPerMm of [.15,5,200])for(const step of [1,5,10,20,50]){
  const snap=(value,opts)=>extrusionBoundaryDistance(value,[],{step,pixelsPerMm,snapEnabled:true,...opts});
  for(const [raw,mm,tenths] of [[3.17,3,3.2],[-3.17,-3,-3.2],[.01,1,.1],[-.02,-1,-.1],[6.5,7,6.5],[-6.5,-7,-6.5]]){
   assert.equal(snap(raw).value,mm);
   assert.equal(snap(raw,{fine:true}).value,tenths);
  }
  assert.equal(snap(-3.17454,{snapEnabled:false}).value,-3.17454);
 }
});
test('a closer physical stopping face keeps its exact distance',()=>{
 const face={value:3.171252101233};
 const snap=x=>extrusionBoundaryDistance(x,[face],{snapEnabled:true,step:10,pixelsPerMm:6});
 assert.equal(snap(3.17).value,face.value);
 assert.equal(snap(3.02).value,3);
});
test('the live distance stays beside the arrow and clear of the wheel and side panel',()=>{
 const width=600,height=340,w=110,h=28;
 for(const x of [32,250,568])for(const y of [36,170,304]){
  const obstacles=[{left:x-52,right:x+52,top:y-144,bottom:y-40},{left:415,right:600,top:0,bottom:height}];
  const {left,top}=readoutPosition({x,y,width,height,w,h,obstacles});
  assert.ok(left>=0&&left+w<=width&&top>=0&&top+h<=height);
  assert.ok(left>=x+28||left+w<=x-28||top>=y+32||top+h<=y-32);
  if(x===250)for(const b of obstacles)assert.ok(left>=b.right||left+w<=b.left||top>=b.bottom||top+h<=b.top);
 }
});
