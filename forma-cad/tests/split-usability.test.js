import test from 'node:test';
import assert from 'node:assert/strict';
import {BufferGeometry,Float32BufferAttribute,Mesh,Vector3} from 'three';
import {projectedLimits,splitSpan,splitLengths,fromSplitEnd,dragPosition,nudgePosition} from '../src/split-position.js';
import {positionSplitPanel} from '../src/split-position-controls.js';
import {commandCategory,searchCommands,recentCommandIds} from '../src/command-search.js';

test('an inclined plane measures the actual projected ends of a translated and rotated part',()=>{
 const geometry=new BufferGeometry();
 geometry.setAttribute('position',new Float32BufferAttribute([0,0,0,4,0,0,0,2,0,1,1,3],3));
 const part=new Mesh(geometry);
 part.rotation.z=Math.PI/2;part.position.set(7,3,4);part.updateMatrixWorld();
 assert.deepEqual(projectedLimits(part,new Vector3(0,0,1)),{min:4,max:7});
 const limits=projectedLimits(part,new Vector3(-1,1,0).normalize());
 assert(Math.abs(limits.max)<1e-8,'a bounding-box corner would project beyond the tip');
 assert(Math.abs(limits.min+4/Math.sqrt(2))<1e-8);
 geometry.dispose();part.material.dispose();
});

test('dimensions from either end round-trip across a reference plane far from the origin',()=>{
 const span=splitSpan({min:-22.25,max:12.25},20);
 assert.deepEqual(span,{low:-42.25,high:-7.75,center:-25});
 for(const value of [-42,-27.375,-25,-8]){
  const dimensions=splitLengths(span,value);
  assert(dimensions.inside);
  for(const side of ['lower','upper'])assert.equal(fromSplitEnd(span,side,dimensions[side]),value);
 }
 for(const at of [span.low,span.high,0])assert.equal(splitLengths(span,at).inside,false);
 assert.equal(fromSplitEnd(span,'lower',-1),null);
 assert.equal(fromSplitEnd(span,'upper',NaN),null);
 assert.equal(splitLengths(span,NaN),null);
 assert.equal(splitSpan(null),null);
});

test('a hinged box includes the outer walls and subtracts half of the seam on each side',()=>{
 const span=splitSpan({min:0,max:60},0,3,.3);
 assert.equal(span.center,30);
 assert.equal(fromSplitEnd(span,'upper',12.5),50.35);
 assert.deepEqual(splitLengths(span,50.35),{lower:53.2,upper:12.5,inside:true});
 assert.deepEqual(splitLengths(span,span.center),{lower:32.85,upper:32.85,inside:true});
 assert.equal(fromSplitEnd(splitSpan({min:0,max:60},0,3),'upper',22.5),40.5);
});

test('keyboard nudges seek the next grid line and drag modifiers do not change the grid',()=>{
 assert.equal(nudgePosition(12.075,1,10),20);
 assert.equal(nudgePosition(12.075,-1,10),10);
 assert.equal(nudgePosition(-12.075,1,10),-10);
 assert.equal(nudgePosition(-12.075,-1,10),-20);
 assert.equal(nudgePosition(-10,1,10),0);
 assert.equal(nudgePosition(20,-1,10,true),19);
 assert.equal(nudgePosition(12.075,1,0),13.075);
 assert.equal(nudgePosition(-1,-1,0,true),-1.1);
 assert.equal(nudgePosition(10000,1,10),10000);
 assert.equal(dragPosition(-15,10),-20);
 assert.equal(dragPosition(12.075,10,{shiftKey:true}),12);
 assert.equal(dragPosition(12.075,10,{shiftKey:true,altKey:true}),12.075);
 assert.equal(dragPosition(12.075,10),10);
 assert.equal(dragPosition(12.075,0),12.075);
});

test('the panel yields space to the command dialog, split plane and the drag handle',()=>{
 const host={width:1000,height:650},width=220,height=178;
 const avoid=[{left:760,right:1000,top:0,bottom:650,weight:4}];
 const plane={left:250,right:690,top:190,bottom:490,weight:.25};
 const p=positionSplitPanel({x:475,y:340,host,width,height,plane,avoid});
 assert.equal(p.cost,0);assert(p.left>=6&&p.left+width<=plane.left);
 const q=positionSplitPanel({x:210,y:636,host,width,height,plane,avoid});
 assert(q.top>=6&&q.top+height<host.height&&q.left+width<760);
});

test('Japanese everyday names rank the right operation before a similar file command',()=>{
 const rows=['分割保存・読込','囲み形成','分離','被せ蓋','円柱ヒンジ蓋','スライド蓋','フィレット','ねじ','三面図','ヒンジ接合']
  .map(name=>({name,category:commandCategory(name)}));
 const find=(query,category)=>searchCommands(rows,query,category).map(row=>row.name);
 assert.equal(find('分割')[0],'分離');
 assert.equal(find('分割 保存')[0],'分割保存・読込');
 for(const word of ['ＢＯＸ','ボックス','箱','はこ','ﾎﾞｯｸｽ'])assert.equal(find(word)[0],'囲み形成');
 assert.deepEqual(find('フタ'),['被せ蓋','円柱ヒンジ蓋','スライド蓋']);
 assert.deepEqual(find('ふた','組立'),['円柱ヒンジ蓋']);
 assert.deepEqual(find('カブセブタ'),['被せ蓋']);
 assert.deepEqual(find('角を丸く'),['フィレット']);
 assert.deepEqual(find('自動ぷる'),['ねじ']);
 assert.deepEqual(find('３面図'),['三面図']);
 assert.deepEqual(find('オフセットヒンジ'),['ヒンジ接合']);
 assert.deepEqual(find('該当なし'),[]);
 assert.deepEqual(find(''),rows.map(row=>row.name));
 assert.equal(commandCategory('スケッチのミラー'),'作図');
 assert.equal(commandCategory('立体のミラー'),'立体編集');
 assert.equal(commandCategory('全体表示'),'表示・確認');
});

test('recents are unique, bounded and limited to stable IDs',()=>{
 const previous=['a','b','c','d','e','f'];
 assert.deepEqual(recentCommandIds(previous,'c'),['c','a','b','d','e']);
 assert.deepEqual(recentCommandIds(null,'direct-enclose'),['direct-enclose']);
 assert.deepEqual(recentCommandIds([null,{},'','model.json','a b','部品名','valid-id']),['valid-id']);
 assert.deepEqual(recentCommandIds('damaged'),[]);
});
