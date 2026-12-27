import assert from 'node:assert/strict';
import test from 'node:test';
import {fillRectangleGap,gapSources} from '../src/extrusion-gap.js';
import {regionExtrusions} from '../src/region-extrusions.js';
import {findRegions,validateRegion} from '../src/regions.js';
import {defaults,rebuild,validateFeature,volume} from '../src/geometry.js';
import {featureReads} from '../src/history-impact.js';
import {refreshRegion} from '../src/history-replay.js';
import {hideExtrudedSketches,sketchExtrusionProgress} from '../src/extruded-sketch-visibility.js';

const rect=(id,x,y,w,h)=>({id,plane:'XY',offset:0,sourceIds:[id],area:w*h,holes:[],
 outer:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]});
const close=(a,b,eps=1e-7)=>assert.ok(Math.abs(a-b)<eps,a+' vs. '+b);
const feature=region=>({...defaults,id:'cap',name:'押し出し',kind:'extrusion',depth:5,
 plane:region.plane,frame:region.frame,profile:'region',region});
const sketches=[-3,3].map((x,i)=>({...defaults,x,width:4,height:60,kind:'sketch',id:'rail'+i,
 name:'長方形'+i,groupId:'g',groupNumber:1}));
function checkProfile(profile,area,width,span,n){
 assert.ok(profile);validateRegion(profile);
 close(profile.area,area);close(profile.gapFill.width,width);close(profile.gapFill.span,span);
 assert.equal(profile.outer.length,n);
 const poly=profile.outer;
 close(poly.reduce((sum,[x,y],i)=>{
  const [u,v]=poly[(i+1)%poly.length];return sum+x*v-y*u;
 },0)/2,area);
}

test('The gap option produces one ordinary extrusion, leaving the selected faces and the normal batch intact',()=>{
 const a=rect('left',-5,-30,4,60),b=rect('right',1,-30,4,60);
 a.cadFace={bodyId:'wall-a'};b.bodyId='wall-b';
 a.outer.splice(1,0,[-3,-30]);b.outer.reverse();
 const pair=[a,b],before=structuredClone(pair);
 const joined=fillRectangleGap(pair,structuredClone(a));
 checkProfile(joined,600,2,60,4);
 assert.equal(joined.gridSourceBodyId,'wall-a');
 assert.equal(joined.cadFace,undefined);assert.equal(joined.bodyId,undefined);
 assert.deepEqual(featureReads(feature(joined)),new Set(['left','right','wall-a','wall-b']));
 assert.deepEqual(pair,before);
 assert.deepEqual(gapSources(joined),[before[1],before[0]]);
 assert.notEqual(gapSources(joined)[1],a);
 const f=feature(joined);validateFeature(f);
 for(const combine of [true,false]){
  assert.deepEqual(regionExtrusions(f,pair,combine),[f]);
  assert.equal(regionExtrusions(feature(b),pair,combine).length,2);
 }
 const model=rebuild([f]);
 try{assert.equal(model.size,1);close(volume(model.get('cap').geometry),3000);}
 finally{for(const body of model.values())body.geometry.dispose();}
});

test('Only the common span of unequal or staggered sides is bridged, in either selection order',()=>{
 const a=rect('a',0,0,2,10);
 for(const [y,h,n] of [[0,10,4],[0,8,6],[3,7,6],[-1,4,8],[3,10,8],[-2,16,8],[2,5,8]]){
  const b=rect('b',4,y,3,h),span=Math.min(10,y+h)-Math.max(0,y);
  for(const pair of [[a,b],[b,a]]){
   checkProfile(fillRectangleGap(pair),20+3*h+2*span,2,span,n);
   checkProfile(fillRectangleGap(pair.map(r=>({...r,outer:r.outer.map(([x,y])=>[-y,x])}))),20+3*h+2*span,2,span,n);
  }
 }
});

test('Sketch rotation, viewing direction and in-plane CAD frame changes do not change the dimensions',()=>{
 for(const angle of [0,17,45,79.23,90,170]){
  const a=angle*Math.PI/180;
  const regions=findRegions(sketches.map(s=>({...s,angle,x:s.x*Math.cos(a),y:s.x*Math.sin(a)})));
  checkProfile(fillRectangleGap(regions),600,2,60,4);
 }
 const a=rect('a',-5,-30,4,60),b=rect('b',1,-30,4,60);
 for(const plane of ['XY','YZ','XZ'])checkProfile(fillRectangleGap([a,b].map(r=>({...r,plane,offset:15}))),600,2,60,4);
 const tilted=(r,u,v)=>({...r,plane:'CUSTOM',offset:15,frame:{u,v,n:[0,.6,.8]}});
 const left=tilted(a,[1,0,0],[0,.8,-.6]);
 const right=tilted({...b,outer:b.outer.map(([x,y])=>[y,-x])},[0,.8,-.6],[-1,0,0]);
 for(const pair of [[left,right],[right,left]]){
  const result=fillRectangleGap(pair);checkProfile(result,600,2,60,4);
  assert.deepEqual(result.frame,pair[1].frame);
  assert.equal(result.offset,15);
 }
});

test('Ineligible selections never silently add material',()=>{
 const a=rect('a',0,0,2,10),b=rect('b',4,0,2,10);
 for(const other of [
  rect('b',1,2,2,5),rect('b',2,0,3,10),rect('b',4,10,3,10),rect('b',4,11,3,1),
  {...b,offset:1},{...b,plane:'YZ'},{...b,holes:[rect('hole',4.5,1,1,3).outer]},
  {...b,outer:[[4,0],[6,0],[6,10],[4,9]]},{...b,outer:[[4,0],[6,0],[6,8],[5,8],[5,10],[4,10]]},
  {...b,outer:[[4,0],[6,0],[6,10],[4,10],[4,5],[5,5],[5,4],[4,4]]},
  {...b,outer:[[4,0],[5,1],[4,2],[3,1]]},{...b,outer:[[4,0],[4,0],[4,0]]},
  {...b,overlapSource:a},{...b,ellipses:[{}]},fillRectangleGap([a,b])
 ])assert.equal(fillRectangleGap([a,other]),null);
 for(const pair of [[],[a],[a,a],[a,b,b]])assert.equal(fillRectangleGap(pair),null);
});

test('Both sketches participate in visibility, validation and later sketch edits',()=>{
 const region=fillRectangleGap(findRegions(sketches)),f=feature(region);
 const progress=sketchExtrusionProgress(sketches,[f]).get('g');
 assert.equal(progress.done,2);assert.equal(progress.remaining.length,0);
 assert.ok(hideExtrudedSketches(sketches,[f]).every(s=>s.groupHidden));
 assert.deepEqual(featureReads(f),new Set(['rail0','rail1']));
 assert.equal(refreshRegion(region,sketches,sketches),region);
 const moved=[{...sketches[0],x:-6},sketches[1]];
 checkProfile(refreshRegion(region,sketches,moved),780,5,60,4);
 const diagonallySeparated=[{...sketches[0],y:70},sketches[1]];
 assert.throws(()=>refreshRegion(region,sketches,diagonallySeparated),/隙間を埋められません/);
 for(const sources of [[],[region,region],[region.gapFill.sources[0],null]]){
  assert.throws(()=>validateFeature(feature({...region,gapFill:{sources}})),/長方形/);
 }
});
