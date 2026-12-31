import {test} from 'node:test';
import assert from 'node:assert/strict';
import {manualBindings,manualGroups,manualKey,manuals,searchManuals} from '../src/manual-catalog.js';
import {panelGuides,solidGuides,workshopGuides} from '../src/command-guide-profiles.js';

test('every command guide, shared command and format has a matching manual',()=>{
 for(const key of [...Object.keys(solidGuides),...Object.keys(workshopGuides)]){
  assert.equal(manualKey('native-'+key),key);
 }
 for(const id of Object.keys(panelGuides))assert.ok(manuals[manualKey(id)],id);
 for(const [id,key] of manualBindings)assert.ok(manuals[key],id+' points at '+key);
 for(const key of ['stl','color3mf','bambu3mf','frame3mf','fourColors','repairModel','support3mf','pdf','printSet']){
  assert.ok(manuals[manualKey(key)],key);
 }
 assert.equal(manualKey('missing-entry'),null);
 assert.equal(manualKey('toString'),null);
});

test('each Japanese article has an action, a worked example, troubleshooting and live links',()=>{
 const entries=manualGroups.flatMap(([,pages])=>Object.entries(pages));
 const keys=Object.keys(manuals);
 assert.deepEqual(entries.map(([key])=>key),keys,'duplicate manual ID');
 assert.equal(new Set(entries.map(([,p])=>p.title)).size,keys.length,'ambiguous titles');
 assert.equal(new Set(entries.map(([,p])=>p.example)).size,keys.length,'examples should be specific');
 for(const [key,p] of entries){
  assert.ok(p.steps.length>=3&&p.steps.length<=6,key);
  for(const item of [p.title,p.summary,p.first,...p.steps,p.example,p.fix]){
   assert.match(item,/[ぁ-んァ-ヶ一-龯]/u,key);
   assert.equal(item,item.trim(),key);
  }
  assert.ok(p.links.length>0,key);
  assert.equal(new Set(p.links).size,p.links.length,key);
  for(const link of p.links){
   assert.notEqual(link,key);
   assert.ok(manuals[link],key+' links to '+link);
  }
 }
 assert.deepEqual(searchManuals(' '),keys);
});

test('find tools using names, Japanese intent, numbers and spelling variations',()=>{
 for(const [phrase,key] of [
  ['角を丸く','fillet'],['かどをまるくしたい','fillet'],['色を変えたい','color'],
  ['穴をあけたいです。','hole'],['穴を開けるには？','hole'],['円柱の作り方','circle'],
  ['保存','save'],['図面','drawing'],['印刷したい','export'],['モデルが消えた','view'],
  ['はじめて','start'],['フィレットの使い方','fillet'],['長さを測りたい','measure'],
 ])assert.equal(searchManuals(phrase)[0],key,phrase);
 for(const [key,p] of Object.entries(manuals))assert.equal(searchManuals(p.title)[0],key,p.title);
 assert.equal(searchManuals('ふぃれっと')[0],'fillet');
 assert.equal(searchManuals('  ４色   まとめる  ')[0],'fourColors');
 assert.ok(searchManuals('ふた').includes('snapLid'));
 assert.ok(searchManuals('分割平面').includes('enclose'));
 assert.ok(searchManuals('自動プル').includes('thread'));
 assert.deepEqual(searchManuals('zz-NO-SUCH-PAGE-zz'),[]);
});

test('organic help names the print panel, keeps thread notices separate and is reachable by all new operations',()=>{
 assert.equal(manuals.organic.noticeTitle,'印刷時の向きと色替え');
 assert.match(manuals.organic.notice,/色替えを調べる/);
 for(const key of ['thread','freeScrew','threadMate'])assert.equal(manuals[key].noticeTitle,'メネジ側の注意');
 for(const word of ['奥行きを制限','変形量を色で確認','輪郭の制御点','２点間の長さ','折り目・しわ','可動域・曲げ方向','膝の向き','面に吸着','持ち物の重さ','色替えを調べる'])
  assert.equal(searchManuals(word)[0],'organic',word);
});

test('organic beginners can find each entrance, the first stroke and the advanced instructions',()=>{
 const article=manuals.organic;
 assert.equal(article.choices.length,6);
 assert.match(article.first,/粘土のように作る/);
 assert.match(article.techniques.join(' '),/姿勢・毛並み/);
 for(const text of ['線で付け足す','裏まで貫通','輪郭を膨らませる','部分戻し','右クリック','薄い部分を赤く表示','STL・3MF'])
  assert.ok(JSON.stringify(article).includes(text),text);
 for(const [title,note] of article.choices){
  assert.equal(searchManuals(title)[0],'organic',title);
  assert.ok(note.length>10);
 }
 for(const label of ['粘土造形','球から作る','始点の太さ','採用して調整へ','自由造形','線で付け足す','部分戻し','3MFから造形'])assert.equal(searchManuals(label)[0],'organic',label);
});
