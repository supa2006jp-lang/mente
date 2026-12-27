import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDraftEncoder,draftChanges,mergeDraft} from '../src/draft-changes.js';
import {decodeProjectDocument,encodeProjectDocument} from '../src/project-codec.js';

const fixture=()=>({format:'forma-cad',version:1,units:'mm',
 features:Array.from({length:90},(_,i)=>({id:'b'+i,name:'部品 '+i,depth:i+1,
  outputs:[{vertices:Array.from({length:110},(_,j)=>Math.cos(j+i)*2)}]})),
 drawing:{comment:'改訂前'},sculptDraft:{steps:[2]},measurements:[3],namedDimensions:{幅:12}});

test('one cumulative draft survives changes, reordering, undo, deletions and full compaction',async()=>{
 const encode=createDraftEncoder(),source=fixture();
 const initial=await encode(structuredClone(source),{token:'base'});
 const latest=structuredClone(source);
 latest.features.reverse();latest.features.splice(10,2);latest.features.push({id:'new',depth:123});
 latest.features[0].outputs[0].vertices[7]=1.25;
 delete latest.sculptDraft;
 latest.drawing.comment='移動後';latest.namedDimensions.幅=14;latest.measurements=[];
 for(let count=0;count<8;count++){
  latest.features[2].name='仕上げ'+count;
  if(count===3)latest.features[0]=structuredClone(source.features.at(-1));
  const update=await encode(structuredClone(latest),{token:'c'+count,base:'base',count});
  assert.equal(update.delta,true);
  // The cosine fixture has highly repetitive values, which gzip can already
  // deduplicate. Check both the data sent to gzip and the stored bytes.
  assert.ok(update.originalBytes<initial.originalBytes*.05);
  assert.ok(update.bytes<initial.bytes);
  const diff=(await decodeProjectDocument(update.text)).document;
  assert.ok(diff.draftChanges.retained.some(([,i,keys])=>i===87&&keys.includes('outputs')));
  const result=await mergeDraft({text:initial.text,changes:update.text,
   entry:{featureCount:latest.features.length,patch:'c'+count,base:'base'}});
  assert.deepEqual(JSON.parse(result),latest);
 }
 const compacted=await encode(latest,{base:'base',count:8,token:'last'});
 assert.ok(!compacted.delta);
 assert.deepEqual((await decodeProjectDocument(compacted.text)).document,latest);
 assert.equal(await mergeDraft({text:initial.text,entry:{}}),initial.text);
});
test('a new worker, another project and a missing base never use a previous draft',async()=>{
 const encode=createDraftEncoder(),doc=fixture();
 const full=await encode(doc,{token:'a',base:'other'});
 assert.ok(!full.delta);
 assert.ok(!(await encode(doc,{token:'b',base:'other'})).delta);
 const bad=draftChanges(doc,doc,'b');
 bad.draftChanges.order[0]=1;
 const changes=(await encodeProjectDocument(bad)).text;
 const entry={base:'b',patch:'latest',featureCount:doc.features.length};
 await assert.rejects(mergeDraft({text:full.text,changes,entry}),/壊れ/);
 await assert.rejects(mergeDraft({text:full.text,entry}),/壊れ/);
 await assert.rejects(mergeDraft({text:full.text,changes,entry:{...entry,base:'a'}}),/壊れ/);
});
