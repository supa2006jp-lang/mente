import test from 'node:test';
import assert from 'node:assert/strict';
import {cutWindowMask,windowCutForView,combineCutWindow,reversedCutWindow,validCutWindow} from '../src/drawing-window.js';
import {drawingProjections,drawingSectionPlane} from '../src/drawing-view-preferences.js';
import {atVector,clipVector,inWindow,pathVectors,croppedPath,tau} from '../src/drawing-vectors.js';
import {datumSuggestions,redundantDimensions,dimensionClass,setGroupTolerance,inspectionRows} from '../src/drawing-workshop-dimensions.js';
import {dimensionLabel} from '../src/drawing-dimensions.js';
import {inspectionCSV,inspectionPages,revisionsCSV,revisionPages,revisionCloudSVG,validRevision} from '../src/drawing-reports.js';
import {encodeDrawingDXF} from '../src/drawing-dxf.js';
import {modelLocator} from '../src/drawing-model-link.js';

const bounds=[[-17,-16,0],[17,18,31]];
const near=(n,m)=>assert.ok(Math.abs(n-m)<1e-6,n+' vs '+m);
const vectors=d=>{const list=[];pathVectors(d,v=>list.push(v));return list;};
const linear=(a,b,view='front')=>({kind:'horizontal',a:[a,0],b:[b,0],at:[(a+b)/2,12],view});
const front={viewBox:[0,0,31,18],visible:['M 0 0 L 0 18 L 31 18 L 31 0 Z','M 10 0 L 10 5 M 10 14 L 10 18 M 19 0 L 19 18']};

test('half sections can reproduce all six views and reverse without moving the cut in the part',()=>{
 for(const [name,basis] of Object.entries(drawingProjections)){
  const w={kind:'left',at:2};
  const cut=windowCutForView(name,bounds,w);
  const p=drawingSectionPlane(cut);
  near(p.coordinate,(bounds[0][p.axis]+bounds[1][p.axis])/2);
  for(const key of ['horizontal','vertical','normal'])basis[key].forEach((n,i)=>near(n,p[key==='normal'?'direction':key][i]));
  const back={...cut,reverse:!cut.reverse,window:reversedCutWindow(cut)};
  assert.deepEqual(reversedCutWindow(back),w);
  const local={kind:'local',center:[4,7],radius:5};
  assert.deepEqual(reversedCutWindow({...back,window:reversedCutWindow({...cut,window:local})}),local);
 }
 const old={view:'top',orientation:'horizontal',coordinate:3.5};
 assert.equal(windowCutForView('front',bounds,{kind:'right'},[old]).coordinate,3.5);
 assert.equal(validCutWindow({kind:'local',center:[1,2],radius:0}),false);
 assert.equal(validCutWindow({kind:'right',at:Infinity}),false);
 assert.throws(()=>cutWindowMask({kind:'upper',at:-5},front.viewBox));
});

test('halves and circular sections split lines and arcs analytically, including hidden and thread strokes',()=>{
 const mask={center:[0,0],radius:3};
 assert.equal(croppedPath('M-5 0 H5',mask),'M -3 0 L 3 0');
 assert.equal(vectors(croppedPath('M-5 0 H5',mask,false)).length,2);
 const arc={center:[0,0],radius:5,start:.24,delta:tau};
 for(const delta of [tau,-tau])for(const m of [{center:[4,0],radius:3},...['right','left','upper','lower'].map(kind=>cutWindowMask({kind,at:1},[-5,-5,10,10]))]){
  const v={...arc,delta};
  const parts=[true,false].flatMap(inside=>{
   const split=clipVector(v,m,inside);
   assert.ok(split.length);
   for(const seg of split){
    assert.equal(seg.radius,5);assert.equal(inWindow(m,atVector(seg,.5)),inside);
   }
   return split;
  });
  near(parts.reduce((n,p)=>n+p.delta,0),delta);
 }
 const outline={visible:['M-8 2H8'],hidden:['M-8 1H8'],viewBox:[-8,0,16,5]};
 const cut={...outline,visible:['M-8 3H8'],hidden:[],threadInk:[{thin:'M-3 4H3'}],triangles:[1]};
 const joined=combineCutWindow(cut,outline,{kind:'right'});
 assert.deepEqual(joined.visible,['M 0 3 L 8 3','M -8 2 L 0 2']);
 assert.deepEqual(joined.hidden,['M -8 1 L 0 1']);
 assert.equal(joined.threadInk[0].thin,'M 0 4 L 3 4');
 assert.deepEqual(joined.triangles,[1]);
});

test('datum suggestions consolidate collinear faces, exclude existing measurements and respect omitted spans',()=>{
 const base={a:[0,0],b:[0,18]},frame={scale:2};
 const rows=datumSuggestions('front',front,frame,base,[linear(10,0)]);
 assert.deepEqual(rows.map(r=>r.dimension.b[0]),[19,31]);
 const rounded={...front,visible:[...front.visible,'M 0.5 0 L 0.5 18 M 18.5 0 L 18.5 18']};
 const suggested=datumSuggestions('front',rounded,frame,base,[linear(0,10),linear(10,19),linear(0,31)]);
 assert.deepEqual(suggested.map(r=>[r.dimension.b[0],r.secondary]),[[.5,true],[18.5,true],[19,false]]);
 const cut={...frame,break:{direction:0,start:17,end:21}};
 assert.deepEqual(datumSuggestions('front',front,cut,base).map(r=>r.dimension.b[0]),[10,31]);
 assert.throws(()=>datumSuggestions('front',front,frame,{a:[0,0],b:[1,1]}));
});

test('redundancy is based on connected stations, not equal numbers from unrelated parts or axes',()=>{
 const rows=[linear(0,31),linear(10,0),linear(10,19),linear(19,31)];
 assert.deepEqual(redundantDimensions(rows),[{index:0,parts:[1,2,3]}]);
 assert.deepEqual(redundantDimensions([...rows.slice(0,3),linear(20,32)]),[]);
 for(const flag of ['hidden','review','unplaced','referenceOnly']){
  assert.deepEqual(redundantDimensions([{...rows[0],[flag]:true},...rows.slice(1)]),[]);
 }
 const copies=[linear(2,4),linear(-2,-4,'back'),linear(2,4,'right')];
 assert.deepEqual(redundantDimensions(copies,{bodyCount:1}),[{index:1,parts:[0],duplicate:true}]);
 assert.deepEqual(redundantDimensions(copies,{bodyCount:2}),[]);
 assert.equal(dimensionLabel({...rows[0],referenceOnly:true}),'(31)');
});

test('group tolerances keep explicit edits and exclude reference, omitted and hidden dimensions',()=>{
 const hole={view:'top',kind:'diameter',center:[0,0],radius:5,at:[21,5]};
 const data={views:{top:{viewBox:[-17,-17,34,34],holeMachining:[{center:[0,0],radius:5}]}}};
 const pipe={...hole,kind:'thread',pipeSize:'1/2',radius:10.4775,tolerance:.1};
 const dims=[hole,{...hole,tolerance:.05},{...hole,referenceOnly:true},{...hole,hidden:true},
  {...hole,radius:17},pipe,{...linear(1,5),review:true},{...linear(1,7),displayValue:5.99,tolerance:.05}];
 assert.equal(dimensionClass(dims[4],data),'outer');
 const config={group:'hole',upper:.2,lower:-.1};
 const result=setGroupTolerance(dims,config,data);
 assert.equal(result.count,1);assert.equal(result.kept,1);
 assert.equal(dims[0].deviations,undefined);
 const rows=inspectionRows(result.dimensions,data);
 assert.deepEqual(rows.map(r=>r.index),[0,1,4,5,7]);
 assert.deepEqual(rows.map(r=>r.no),[1,2,3,4,5]);
 assert.deepEqual(rows.map(r=>[r.min,r.max]),[['9.9','10.2'],['9.95','10.05'],['',''],['',''],['5.94','6.04']]);
 assert.equal(rows[3].nominal,'G 1/2');
 assert.equal(dimensionLabel({...hole,inspectionNo:1}),'① Ø10');
 assert.equal(setGroupTolerance(dims,{...config,overwrite:true},data).count,2);
 assert.equal(setGroupTolerance(result.dimensions,{...config,clear:true},data).count,2);
 assert.throws(()=>setGroupTolerance(dims,{...config,lower:.3},data));
 assert.equal(inspectionRows(dims,data,{layout:{front:{}}}).length,1);
});

test('inspection and revision reports paginate, keep Unicode, and escape notes for SVG and CSV',()=>{
 const rev={date:'2026-12-26',code:'B',text:'=5, "<変更>"',view:'front',a:[2,4],b:[16,12]};
 const o={name:'治具 & ケース',revision:'B',revisions:[rev]};
 const layout={front:{x:40,y:20,bx:0,by:0,scale:.5}};
 assert.ok(validRevision(rev));
 assert.ok(!validRevision({...rev,b:rev.a}));
 const cloud=revisionCloudSVG([rev],layout);
 assert.match(cloud,/data-revision-cloud/);assert.match(cloud,/&lt;変更&gt;/);
 assert.equal(revisionCloudSVG([{...rev,review:true}],layout),'');
 assert.match(revisionsCSV(o),/"'=5, ""<変更>"""/);
 assert.equal(revisionPages(o).length,1);
 const rows=inspectionRows(Array.from({length:32},(_,i)=>linear(i,i+5)));
 assert.match(inspectionCSV(rows,o),/実測値/);
 assert.ok(inspectionCSV(rows,o).startsWith('\ufeff'));
 const pages=inspectionPages(rows,o);
 assert.equal(pages.length,3);
 for(const p of pages){assert.equal(p.width,297);assert.equal(p.height,210);assert.match(p.svg,/治具 &amp; ケース/);}
});

test('model locator uses the real section plane, view basis, and selected detail or isometric coordinates',()=>{
 const data={bounds,views:{front}};
 const d=linear(2,7);
 const raised={...d,a:[2,-10],b:[7,-10],view:'detail-1'};
 const projected=modelLocator(raised,{data,details:[{id:'detail-1',view:'front'}]},()=>-3);
 assert.deepEqual(projected.markers,[[2,3,10],[7,3,10]]);
 const cut={...windowCutForView('front',bounds,{}),id:'section-a'};
 const section=modelLocator({...raised,view:cut.id},{data,sections:[cut]});
 assert.deepEqual(section.markers,[[2,1,10],[7,1,10]]);
 const iso={view:'iso',modelA:[1,2,3],modelB:[4,5,6]};
 assert.deepEqual(modelLocator(iso,{data}).markers,[iso.modelA,iso.modelB]);
});

test('DXF exports metric 2007 data with independent layers, circles and Unicode text',()=>{
 const output=encodeDrawingDXF([
  {layer:'OUTLINE',a:[1,2],b:[1,7]},
  {layer:'THREAD',center:[2,4],radius:5},
  {layer:'NOTE',at:[0,0],height:2.5,text:'G 1/2 めねじ'}
 ]).replaceAll('\r','');
 assert.ok(output.includes('$INSUNITS\n70\n4\n'));
 assert.ok(output.includes('AC1021\n'));assert.ok(output.endsWith('0\nEOF\n'));
 assert.ok(output.includes('0\nCIRCLE\n'));assert.ok(output.includes('8\nOUTLINE\n'));
 assert.ok(output.includes('G 1/2 めねじ'));
 assert.throws(()=>encodeDrawingDXF([{layer:'OUTLINE',a:[1,NaN],b:[0,5]}]));
});
