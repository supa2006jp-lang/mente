import test from 'node:test';
import assert from 'node:assert/strict';
import {manuals,searchManuals} from '../src/manual-catalog.js';
import {lessons} from '../src/manual-lessons.js';
import {stepTargets} from '../src/manual-places.js';
import {terms} from '../src/manual-terms.js';
import {comparisons} from '../src/manual-comparisons.js';
import {trials} from '../src/manual-trials.js';
import {selectionAdvice,selectionSummary} from '../src/manual-context.js';

test('each numbered step has a destination, and each tutorial step has a real command',()=>{
 assert.deepEqual(Object.keys(stepTargets).sort(),Object.keys(manuals).sort());
 for(const [key,p] of Object.entries(manuals)){
  assert.equal(stepTargets[key].length,p.steps.length,key);
  for(const token of stepTargets[key])assert.ok(token.split('|').every(Boolean),key);
 }
 assert.ok(Object.keys(lessons).length>=10);
 for(const [key,p] of Object.entries(lessons)){
  assert.equal(p.topics.length,p.steps.length,key);
  for(const topic of p.topics)assert.ok(manuals[topic]&&!lessons[topic],key+' '+topic);
 }
 for(const word of ['オフセット','テーパー','プロファイル','自動プル','メネジ'])assert.ok(terms.includes(word));
});

test('existing holes use negative pull, nuts and mating threads use positive relief',()=>{
 for(const word of ['めねじ','雌ねじ','自動プル','ボルトがはまらない'])assert.equal(searchManuals(word)[0],'thread',word);
 assert.match(manuals.thread.notice,/作成時に自動プル.*マイナス.*同じ呼び径.*はまらない/);
 for(const key of ['freeScrew','threadMate']){
  assert.match(manuals[key].notice,/逃がし量/);
  assert.match(manuals[key].notice,/プラス|正の値/);
 }
 assert.match(manuals.thread.steps[stepTargets.thread.indexOf('thread-auto-pull')],/作成時に自動プル/);
 assert.match(manuals.thread.steps[stepTargets.thread.indexOf('thread-pull-distance')],/マイナス/);
 assert.match(selectionAdvice('thread',{cylinder:'hole'},{auto:false}),/自動プル/);
 assert.match(selectionAdvice('thread',{},{internal:true,auto:true,distance:0.1}),/マイナス/);
 assert.match(selectionAdvice('thread',{cylinder:'hole'},{auto:true,distance:-0.1}),/試し刷り/);
 assert.match(selectionAdvice('thread',{cylinder:'shaft'}),/オネジ/);
 assert.match(selectionAdvice('freeScrew',{},{nut:true,nutAuto:true,clearance:0}),/プラス/);
 assert.match(selectionAdvice('threadMate',{},{clearance:0}),/プラス/);
 assert.equal(trials.thread.max,0);
 assert.equal(trials.freeScrew.min,0);
 assert.equal(trials.thread.draw(-.1)[0],trials.freeScrew.draw(.1)[0]);
});

test('the next instruction distinguishes bodies, faces, edges, profiles and sketch stages',()=>{
 assert.match(selectionSummary({bodies:2,selected:1,edges:3}),/部品1個.*辺3本/);
 assert.match(selectionAdvice('fillet',{bodies:1,edges:1}),/半径/);
 assert.match(selectionAdvice('fillet',{bodies:1,faces:1}),/周囲/);
 assert.match(selectionAdvice('shell',{bodies:1,faces:1}),/開口/);
 assert.match(selectionAdvice('offsetHinge',{bodies:1}),/分離/);
 assert.match(selectionAdvice('offsetHinge',{bodies:2,selected:2}),/本体とふた/);
 assert.match(selectionAdvice('extrude',{regions:1}),/距離/);
 assert.match(selectionAdvice('rectangle',{drawing:true,started:false}),/最初/);
 assert.match(selectionAdvice('rectangle',{drawing:true,started:true}),/寸法/);
});

test('comparison panels and every slider tick produce distinct, bounded examples',()=>{
 for(const [key,c] of Object.entries(comparisons)){
  assert.ok(manuals[key],key);
  assert.notEqual(c.yes,c.no,key);
  assert.notEqual(c.draw(true),c.draw(false),key);
  assert.doesNotMatch(c.draw(true)+c.draw(false),/NaN|undefined|Infinity|<script/i,key);
 }
 for(const [key,d] of Object.entries(trials)){
  assert.ok(manuals[key],key);
  assert.ok(d.min<=d.start&&d.start<=d.max&&d.step>0,key);
  let previous;
  for(let i=0;i<=Math.round((d.max-d.min)/d.step);i++){
   const [svg,caption]=d.draw(+(d.min+i*d.step).toFixed(4));
   assert.notEqual(svg,previous,key);
   assert.doesNotMatch(svg+caption,/NaN|undefined|Infinity|<script/i,key);
   assert.match(caption,/[ぁ-んァ-ヶ一-龯]/u,key);
   previous=svg;
  }
 }
 assert.match(trials.shell.draw(2)[1],/36 mm/);
 assert.match(trials.hole.draw(4)[1],/6 mm/);
 assert.match(trials.hole.draw(10)[1],/貫通/);
 assert.match(trials.ratchet.draw(12)[1],/30°/);
});
