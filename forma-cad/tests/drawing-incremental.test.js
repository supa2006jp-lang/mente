import assert from 'node:assert/strict';
import {before,test} from 'node:test';
import {readFile} from 'node:fs/promises';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {orthographicProjection} from '../src/orthographic.js';
import {runOperation,kernelBodies} from '../src/kernel.js';
import {defaults} from '../src/geometry.js';
import {projectionGroups} from '../src/drawing-projection-groups.js';

before(async()=>R.setOC(await init({wasmBinary:await readFile(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));

const part=(id,x,y)=>({...defaults,id,name:id,kind:'extrusion',width:12,height:15,depth:10,x,y});
const initial=[part('a',0,0),part('b',3,25),part('c',50,60)];
const ids=initial.map(f=>f.id),views=['front','right','top','iso'];
function project(features,extras={}){
 const history={};
 const result=runOperation(features,{type:'orthographic',targets:ids,views,...extras},p=>{
  if(p.projectionReuse)history[p.projectionReuse.name]=p.projectionReuse;
 });
 return {result,history};
}
function check(features,changed,frontFrame){
 const bodies=kernelBodies(features);
 try{
  const fresh=orthographicProjection(bodies,ids,[],views,frontFrame);
  for(const name of views){
   const expected=fresh.views[name],actual=changed.views[name];
   for(const key of ['hidden','visible'])assert.deepEqual(actual[key].slice().sort(),expected[key].slice().sort(),name+' '+key);
   assert.ok(actual.viewBox.every((v,i)=>Math.abs(v-expected.viewBox[i])<.00001),name+' bounds');
  }
 }finally{for(const body of bodies.values())body.delete();}
}
test('only dependent part groups regenerate, including occluders, after a plate moves',()=>{
 const first=project(initial);
 check(initial,first.result);
 const other=[{...initial[0],depth:7},...initial.slice(1)];
 const next=project(other);
 assert.equal(next.history.front.rebuilt,2);
 assert.equal(next.history.front.reused,1);
 assert.equal(next.history.top.rebuilt,1);
 assert.equal(next.history.top.reused,2);
 assert.equal(next.history.right.reused,2);
 check(other,next.result);
 const forced=project(other,{refreshProjection:true});
 assert.ok(Object.values(forced.history).every(s=>s.rebuilt===3));
 assert.deepEqual(forced.result,next.result);
 const relocated=[{...other[0],x:51,y:52},...other.slice(1)];
 const changed=project(relocated);
 assert.equal(changed.history.top.rebuilt,2);
 check(relocated,changed.result);
 const frame={u:[0,1,0],v:[0,0,1],n:[1,0,0]};
 const rotated=project(relocated,{frontFrame:frame});
 assert.ok(rotated.history.top.rebuilt===3);
 check(relocated,rotated.result,frame);
});
test('touch and transitive overlap form one drawing group independently per viewing direction',()=>{
 const parts=[0,9,18,50].map((x,id)=>({id,bounds:[[x,id*30,0],[x+9,id*30+5,10]]}));
 const group=name=>projectionGroups(parts,name).map(rows=>rows.map(row=>row.id));
 assert.deepEqual(group('front'),[[0,1,2],[3]]);
 assert.deepEqual(group('top'),[[0],[1],[2],[3]]);
});
