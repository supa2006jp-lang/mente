import {test} from 'node:test';
import assert from 'node:assert/strict';
import {interactionTimes,summarizeTimes} from '../src/interaction-timings.js';
import {bambuOuterLineWidth,bambuLayerHeights} from '../src/bambu-preview.js';
import profiles from '../src/bambu-project-profiles.json' with {type:'json'};
import preset from '../src/bambu-a1-mini-preset.json' with {type:'json'};

test('lightweight print preview values match the actual bundled factory settings',()=>{
 for(const [key,{project}] of Object.entries({...profiles.variants,default:preset})){
  const [material,nozzle]=key.split('-');
  const profile=key==='default'?undefined:{material,nozzleDiameter:Number(nozzle)};
  assert.equal(bambuOuterLineWidth(profile),Number(project.outer_wall_line_width));
  assert.deepEqual(bambuLayerHeights(profile),{first:Number(project.initial_layer_print_height),pitch:Number(project.layer_height)});
  assert.equal(bambuLayerHeights({...profile,layerHeight:.12}).pitch,.12);
 }
});
test('ignore one-off delays, detect a persistent median regression, cap and clear the sample history',()=>{
 const t=interactionTimes();
 for(let i=0;i<10;i++)t.add('body',100,20);
 t.add('body',100,900);
 assert.equal(t.rows()[0].slower,false);
 for(let i=0;i<9;i++)t.add('body',100,60);
 assert.equal(t.rows()[0].slower,true);
 assert.equal(t.rows()[0].reference,20);
 assert.equal(t.rows()[0].comparisonMedian,60);
 assert.equal(t.rows()[0].median,20);
 for(let i=0;i<90;i++)t.add('body',100,i+1);
 assert.equal(t.rows()[0].count,60);
 assert.equal(t.rows()[0].p95,87);
 assert.equal(summarizeTimes(Array(10).fill(100),95).slower,false);
 assert.equal(summarizeTimes(Array(10).fill(14),5).slower,false);
 const epoch=t.epoch;t.clear();assert.notEqual(t.epoch,epoch);assert.deepEqual(t.rows(),[]);
});
test('explicit baseline storage only contains fixed categories, and comparisons stay within a body-count range',()=>{
 let value;
 const storage={getItem(){return value;},setItem(k,v){value=v;},removeItem(){value=null;}};
 const old=interactionTimes({storage,version:'abc'});
 old.add('filename',10,24);old.add('body',10,NaN);assert.equal(old.save(),false);
 for(let i=0;i<15;i++)old.add('face',100,21.1);
 assert.equal(value,undefined);assert.equal(old.save(),true);
 assert.deepEqual(JSON.parse(value),{version:'abc',values:{'face-2':21}});
 const next=interactionTimes({storage,version:'def'});
 for(let i=0;i<10;i++){next.add('face',105,49);next.add('face',10,82);}
 assert.equal(next.rows()[0].slower,true);assert.equal(next.rows()[1].reference,null);
 assert.equal(next.savedVersion,'abc');next.forget();assert.equal(value,null);
 assert.equal(next.rows().every(r=>!r.slower),true);
});
