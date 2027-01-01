import {test} from 'node:test';
import assert from 'node:assert/strict';
import {geometryIssue} from '../src/command-aid-settings.js';
import {measureFinish,dimensionText,relatedReading} from '../src/command-finish.js';
import {advisedField,commandState,commandStages} from '../src/command-state.js';
import {ridgeDimensions} from '../src/snap-lid-ridge.js';
import {panelGuides,solidGuides,workshopGuides} from '../src/command-guide-profiles.js';

const rows=(command,v,options)=>Object.fromEntries(measureFinish(command,v,options).map(row=>[row.label,row]));
const value=(row,expected)=>assert(Math.abs(row.value-expected)<1e-7,dimensionText(row)+' expected '+expected);
const lid={bodyWall:4.2,lidWall:2.4,clearance:.25,ridge:.4};
const snap=(v,fit=ridgeDimensions(v))=>rows('snap-lid-dialog',v,{fit});

test('Actual bead fit accounts for rounded tips, fixed retention, asymmetric ramps and locked grooves',()=>{
 const a=snap(lid);
 value(a['実際の掛かり量'],.15);value(a['差し込み部の肉厚'],1.55);value(a['溝の外側の肉厚'],2);
 assert.equal(dimensionText(a['本体壁厚']),'4.20 mm');
 const b={...lid,closeAngle:30,openAngle:55,ridgeRadius:.15,grooveDepth:.64,grooveWidth:1.52,grooveTop:.9};
 const rounded=snap(b);
 assert(rounded['実際の掛かり量'].value<.15);
 value(rounded['溝の外側の肉厚'],1.76);
 value(snap({...b,targetRetention:.26})['実際の掛かり量'],.26);
 const cover=rows('offsetHinge',{bodyMode:'container',cover:true,coverBodyWall:4.2,coverLidWall:2.4,coverClearance:.25},
  {fit:ridgeDimensions(b),analysis:{cover:{neckWall:1.55}}});
 value(cover['実際の掛かり量'],rounded['実際の掛かり量'].value);
 value(cover['溝の外側の肉厚'],1.76);
});
test('Problems are marked at the actual limits and disappear after correction',()=>{
 assert(snap({...lid,bodyWall:3.84})['差し込み部の肉厚'].problem);
 assert(!snap({...lid,bodyWall:3.85})['差し込み部の肉厚'].problem);
 assert(snap({...lid,ridge:.25})['実際の掛かり量'].problem);
 assert(snap({...lid,ridgeRadius:.9})['実際の掛かり量'].problem);
 assert(snap({...lid,grooveDepth:.1})['山先のすき間'].problem);
 const a=rows('slide-lid-dialog',{wall:2,railDepth:1,clearance:.1,'split-gap':true,sideClearance:.5});
 value(a['蓋の掛かり量'],.5);assert(a['蓋の掛かり量'].problem);assert(a['溝の外側の肉厚'].problem);
 const b=rows('slide-lid-dialog',{wall:2.2,railDepth:1,clearance:.4});
 assert(!b['蓋の掛かり量'].problem);assert(!b['溝の外側の肉厚'].problem);
});
test('Live values yield to solid measurements and derived geometry uses correct units',()=>{
 const a=rows('snap-lid-dialog',lid,{analysis:{ridgeFit:{retention:.19},neckWall:1.46},fit:ridgeDimensions(lid)});
 value(a['実際の掛かり量'],.19);value(a['差し込み部の肉厚'],1.46);
 const h=rows('offsetHinge',{}, {analysis:{outerDiameter:9.31,axialClearance:.25,capacity:26500,projection:7.14}});
 value(h['軸受け外径'],9.31);value(h['左右の遊び合計'],.5);assert.equal(dimensionText(h['収納容積（約）']),'26.50 cm³');
 const r=rows('ratchet',{teeth:16,wheelDiameter:40,shaftDiameter:5,springThickness:1.4,toothDepth:1.8,pawlSide:'inside',clearance:.3,thickness:5});
 assert.equal(dimensionText(r['1クリックの角度']),'22.50°');value(r['外枠の直径'],40);value(r['軸穴径'],5.6);
 value(rows('dovetail',{width:10,depth:4,angle:45})['凸部の先端幅'],18);
 value(rows('cylinder-hinge-dialog',{pinDiameter:3.6,hingeWall:2.4,radialGap:.4})['軸受け外径'],9.2);
 value(rows('boss-joint-dialog',{diameter:6,clearance:.2})['受け穴径'],6.4);
});
test('Patterns, transforms, holes and primitive solids recompute from current fields',()=>{
 const v=rows('rectangular',{distribution:'spacing',count:4,count2:3,spacing:-20,spacing2:30});
 value(v['X方向の中心間全幅'],60);assert.equal(dimensionText(v['配置数（原型含む）']),'12個');
 value(rows('move-panel',{x:3,y:4,z:12})['平行移動距離'],13);
 value(rows('sphere',{z:8,radius:12})['最下点 Z'],-4);
 value(rows('coil',{radius:15,wire:3,turns:3,pitch:8})['外径'],33);
 assert(!rows('pipe',{diameter:5,wall:1,hollow:'中実'})['内径']);
 assert(rows('pipe',{diameter:5,wall:3,hollow:'中空'})['内径'].problem);
 const h=rows('hole-panel',{diameter:6,depth:-10,counterbore:true,'counterbore-diameter':10,'counterbore-depth':4});
 value(h['座ぐりの段幅'],2);value(h['座ぐり下の深さ'],6);
 assert(!rows('hole-panel',{depth:4,through:true})['穴の深さ']);
});
test('A locked groove sets the actual wall limit and failed previews cannot provide stale dimensions',()=>{
 const v={...lid,lidWall:1.65,lockGroove:true};
 const fit=ridgeDimensions({...v,grooveDepth:.55,grooveWidth:1.5});
 const suggestion=geometryIssue('snap-lid-dialog',v,fit);
 assert.equal(suggestion.key,'lidWall');assert.equal(suggestion.value,1.75);
 const snapRows=measureFinish('snap-lid-dialog',v,{fit});
 value(relatedReading('ridge',snapRows),.15);
 assert(!measureFinish('offsetHinge',{}).some(r=>r.label==='軸受け外径'));
 const dims=rows('join',{}, {extent:{x:72,y:46,z:9}});
 value(dims['外形 Z（約）'],9);
 const plate=rows('print-layout-dialog',{}, {analysis:{used:{width:80,height:90},placements:[{},{}],plateCount:2}});
 assert.equal(dimensionText(plate['プレート数']),'2枚');value(plate['配置幅'],80);
});
test('Every menu tolerates an empty input or absent preview without invalid output',()=>{
 for(const command of Object.keys({...panelGuides,...workshopGuides,...solidGuides})){
  const result=measureFinish(command,{radius:NaN,clearance:NaN,teeth:0,count:0,bodyWall:NaN});
  for(const row of result)assert(Number.isFinite(row.value),command+' '+row.label);
  assert(commandStages(command)[3],command);
 }
 assert.equal(commandStages('sphere',{direct:true}).filter(Boolean).length,2);
 assert.equal(commandStages('export-dialog')[3],'保存');
});
test('Geometry advice links only to an unambiguous named field',()=>{
 const radius={name:'山先のＲ',key:'radius'},wall={name:'本体の壁厚',key:'bodyWall'};
 assert.equal(advisedField('山先のRを小さくしてください。',[radius,wall]),'radius');
 assert.equal(advisedField('本体の壁厚を増やしてください。',[radius,wall,{name:'壁厚',key:'wall'}]),'bodyWall');
 assert.equal(advisedField('山先のRを小さくしてください。',[radius,{...radius,key:'other'}]),undefined);
 assert.equal(advisedField('対象の部品を見直してください。',[radius,wall]),undefined);
});
test('Real selection, blocking fields, calculation and creation stay in sync',()=>{
 const sample={command:'snap-lid-dialog',disabled:true};
 const issue={info:{key:'bodyWall'},why:'肉厚不足'};
 assert.equal(commandState({...sample,missing:{message:'選択'},issue}).step,0);
 assert.equal(commandState({...sample,issue,error:'計算中…'}).target,'bodyWall');
 assert.equal(commandState({...sample,error:'計算中…'}).kind,'busy');
 assert.equal(commandState({...sample,error:'形状が不正です'}).kind,'error');
 assert.equal(commandState({...sample,error:'プレビューの面をクリックしてください'}).step,0);
 assert.equal(commandState({...sample,disabled:false,error:'プレビューを確認して作成してください'}).step,3);
 assert.equal(commandState({...sample,disabled:false,error:'プレビューを確認して作成してください'}).message,'');
 assert.equal(commandState({command:'shell',workflow:{step:0,detail:'開口面'}}).step,0);
 assert.equal(commandState({command:'join',phase:'error',error:'処理失敗'}).kind,'error');
 assert.equal(commandState({...sample,precision:true}).target,'precision');
 assert.equal(commandState({...sample,manual:{message:'精密プレビュー'}}).target,'manual');
 assert.equal(commandState({...sample,manual:{message:'精密プレビュー'},error:'干渉しています'}).kind,'error');
 assert.equal(commandState({...sample,submitting:'確定中…'}).step,3);
});
test('A new extrusion without a distance asks for one instead of reporting a calculation',()=>{
 const awaiting={key:'depth',message:'距離を入力するか、矢印をドラッグしてください。'};
 const input={command:'editor',disabled:true,workflow:{step:1,detail:''}};
 assert.deepEqual(commandState({...input,awaiting}),{step:1,kind:'select',message:awaiting.message,target:'depth'});
 assert.equal(commandState({...input,workflow:{step:2,detail:''}}).kind,'busy');
});
