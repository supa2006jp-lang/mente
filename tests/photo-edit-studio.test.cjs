'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const vm=require('node:vm');
class MaintenanceApp {}
for (const part of ['vertices','geometry','annotations','precision','quick-controls','drawing-assist','shape-tools','inspection','comparison-tools','comparison-output',
    'shape-edit','path-assist','tool-finder','inspection-pairs','transform-marks','detail-sheet','path-edit','sync-draw','pivot','route-tools','review-notes','construction','line-style','live-links',
    'edit-studio','layer-tools','drawing-drafts','linked-geometry','circle-measure','lens-marks']) {
    const file=path.resolve(__dirname,'..','app-photo-'+part+'.js');
    vm.runInNewContext(fs.readFileSync(file,'utf8'),{MaintenanceApp,structuredClone},{filename:file});
}
const app=new MaintenanceApp();
const plain=v=>JSON.parse(JSON.stringify(v));
const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<t,a+' expected '+b);

test('stable IDs, layer titles and lens sources are validated without hiding a protective mosaic',()=>{
    assert.deepEqual(plain(app.photoStudioFields({mode:'mosaic',layerHidden:'1',editId:'<bad id>'})),{});
    const data={editId:'layer1',mode:'circle',layerHidden:'1',layerName:'  外側\n  ',lensZoom:2,lensSources:'["box-1","box-1","<bad>","text-3"]'};
    assert.deepEqual(plain(app.photoStudioFields(data)),{editId:'layer1',layerHidden:'1',layerName:'外側',lensSources:'["box-1","text-3"]'});
    assert.equal(app.photoStudioFields({layerName:'部'.repeat(80)}).layerName.length,48);
    assert.equal(app.photoReadLensSources('["x"').length,0);
    assert.equal(app.photoReadLensSources(Array.from({length:400},(_,i)=>'item-'+i)).length,256);
    const els=[{dataset:{editId:'layer1'}},{dataset:{editId:'layer1'}},{dataset:{}}];
    const wrap={closest:()=>true,querySelectorAll:()=>els};
    app.ensurePhotoEditIds(wrap);
    const keys=els.map(el=>el.dataset.editId);assert.equal(new Set(keys).size,3);
    app.ensurePhotoEditIds(wrap);assert.deepEqual(els.map(el=>el.dataset.editId),keys);
});

test('matching uses the selected paint component, line width and shape, ignoring absent paint',()=>{
    const a={mode:'rect',color:'#CC4422',stroke:'1.5',outline:'1',outerOutlineColor:'#22ccdd',fillWithBorder:'1',fillColor:'#ffee11'};
    const b={...a,mode:'circle',stroke:'1.8',color:'#cc4422'};
    const matches=(other,options)=>app.photoSimilarMatch(a,other,options);
    assert.ok(matches(b,{color:true}));assert.ok(!matches(b,{type:true}));
    assert.ok(!matches(b,{color:true,width:true}));assert.ok(matches({...b,stroke:1.5},{color:true,width:true}));
    assert.ok(!matches({...a,fillWithBorder:'0'},{type:true}));
    assert.ok(!matches({...a,color:'#112233'},{color:true,role:1}));
    assert.ok(!matches({...a,fillWithBorder:'0'},{color:true,role:1}));
    assert.ok(matches({...a,fillColor:'#111111'},{color:true,role:1}));
    const text={mode:'text',textColor:'#111827',color:'#dc2626'};
    assert.ok(!app.photoSimilarMatch(text,{...text,color:'#0044ee'},{color:true,role:2}));
    assert.ok(app.photoSimilarMatch(text,{...text,mode:'callout',color:'#005581',textColor:'#DC2626'},{color:true,role:2}));
    assert.ok(!matches({...a,outline:'0'},{color:true,role:3}));
    assert.ok(!matches(a,{color:true,role:4}));assert.ok(!matches(a,{}));
});

test('object history restores only requested parts and keeps current group, visibility and links',()=>{
    const now={mode:'text',editId:'label-1',color:'#123456',stroke:2,x:68,angle:95,text:'現在',locked:true,groupId:'group',editLink:'stay'};
    const old={...now,color:'#abcde1',stroke:1,x:23,angle:0,text:'以前',groupId:'former',locked:false,editLink:''};
    const part=k=>plain(app.photoObjectRevision(now,old,k));
    assert.deepEqual(part('look'),{...now,color:old.color,stroke:1});
    assert.deepEqual(part('pose'),{...now,x:23,angle:0});
    assert.deepEqual(part('content'),{...now,text:'以前'});
    assert.deepEqual(part('all'),{...old,groupId:'group',locked:true,editLink:'stay'});
    assert.equal(app.photoObjectRevision(now,{...old,editId:'label-2'}),null);
    assert.equal(app.photoObjectRevision(now,{...old,mode:'arrow'}),null);
});

test('dependency parser rejects self links, forged anchor names and invalid distances',()=>{
    const parse=(mode,v)=>app.photoReadDependency({mode,editId:'target',editLink:JSON.stringify(v)});
    const a={kind:'mirror',from:'first',axis:0,at:.45};
    assert.deepEqual(plain(parse('rect',a)),a);
    for(const patch of [{axis:2},{from:'target'},{at:-.02},{from:3},{at:'0.5'}])assert.equal(parse('rect',{...a,...patch}),null);
    assert.equal(parse('rect',{kind:'parallel',from:'first',offset:.1}),null);
    assert.equal(parse('freehand',{kind:'parallel',from:'first',offset:0}),null);
    const d={kind:'dimension',a:['first','center'],b:['second','left']};
    assert.deepEqual(plain(parse('dimension',d)),d);
    for(const b of [d.a,['other','constructor'],['target','end'],['second','toString'],[]])assert.equal(parse('dimension',{...d,b}),null);
    assert.equal(app.photoReadDependency({mode:'dimension',editLink:'{"a":'}),null);
});

test('only measured edges and their originals scale with a photo, even when copies precede originals',()=>{
    const stamp=(id,mode='rect',link)=>({dataset:{mode,editId:id,editLink:link&&JSON.stringify(link)}});
    const left=stamp('left0'),right=stamp('right0'),other=stamp('extra0');
    const flipped=stamp('mirror1','rect',{kind:'mirror',axis:1,at:.4,from:'left0'});
    const again=stamp('mirror2','rect',{kind:'mirror',axis:0,at:.3,from:'mirror1'});
    const line=stamp('measure1','dimension',{kind:'dimension',a:['mirror2','right'],b:['right0','center']});
    const list=[line,again,flipped,other,left,right];
    const wrap={querySelector:()=>line,querySelectorAll:()=>list};
    assert.deepEqual([...app.photoMeasuredSymbols(wrap)],[again,flipped,left]);
    assert.equal(left.dataset.fitPhoto,undefined);
    list.pop();
    assert.equal(app.photoMeasuredSymbols(wrap).size,0);
    list.push(right);
    delete line.dataset.editLink;
    assert.equal(app.photoMeasuredSymbols(wrap).size,0);
});

test('a very small measured mark retains its photo size across a save at a narrow viewport',()=>{
    const d={mode:'circle',size:48,circleReading:'radius',measureKind:'diameter'};
    near(app.photoMeasureSize(d,6,false),6);
    d.size=24;
    near(app.photoMeasureFit(d),.25);
    const stored={...app.photoStudioFields(d),size:24,mode:d.mode,stretch:.25,stretchY:.25};
    near(stored.measureFit,.25);
    near(app.photoMeasureSize(stored,24,false),6);
    near(app.photoMeasureSize(stored,192,false),48);
    assert.equal(stored.measureFit,undefined);
    for(const measureFit of [-1,0,'NaN',.01,1,2,Infinity]){
        assert.equal(app.photoMeasureFit({...d,measureFit}),0);
    }
    assert.equal(app.photoMeasureFit({...d,mode:'text'}),0);
    const unrelated={mode:'rect',size:24};
    near(app.photoMeasureSize(unrelated,4,false),4);
    assert.equal(unrelated.measureFit,undefined);
});

test('saved sets have independent identifiers, mirrored axes and spacings after scaling',()=>{
    const id=new Map([['alpha','other-a'],['bravo','other-b']]);
    const remap=(mode,link)=>app.photoRemapDependency({mode,editLink:JSON.stringify(link)},id,{x:.5,y:.3,start:{x:.1,y:.4}});
    const dim={kind:'dimension',a:['alpha','center'],b:['bravo','end']};
    assert.deepEqual(JSON.parse(remap('dimension',dim)),{kind:'dimension',a:['other-a','center'],b:['other-b','end']});
    near(JSON.parse(remap('polyline',{kind:'parallel',from:'alpha',offset:-.04})).offset,-.02);
    near(JSON.parse(remap('rect',{kind:'mirror',from:'bravo',axis:1,at:.5})).at,.55);
    id.delete('alpha');assert.equal(remap('dimension',dim),'');
});

test('centers and endpoints turn with the source and follow non-uniform resizes',()=>{
    const box={width:900,height:400},m={style:{left:'50%',top:'40%'},dataset:{mode:'rect',size:80,stretch:1.5,stretchY:.75,angle:90}};
    const anchor=k=>plain(app.photoLinkAnchor(m,k,box));
    assert.deepEqual(anchor('center'),[450,160]);assert.deepEqual(anchor('left'),[450,100]);assert.deepEqual(anchor('top'),[480,160]);
    m.dataset.mode='circle';assert.equal(anchor('sw'),null);
    m.dataset.mode='arrow';assert.equal(anchor('left'),null);near(anchor('start')[1],160-.5*80*1.5*.86);
});

test('batch crossings keep both original paths and adapt arch radii to nearby crossings',()=>{
    const a=[[0,50],[100,50]],frame={width:100,height:100};
    const entry={at:.5,all:true,radius:14,flip:false};
    const line=x=>[[x,0],[x,100]];
    const b=[[25,0],[25,90],[75,90],[75,10]],c=line(39);
    const entries=[b,c].map(path=>({other:path,path,entry,gap:3}));
    const plans=app.photoWireBatch(a,entries,frame);
    assert.equal(plans.length,3);
    assert.ok(plans[0].plan.bridge.b<plans[1].plan.bridge.a);
    assert.equal(a.length,2);assert.equal(b.length,4);assert.equal(c.length,2);
    assert.equal(app.photoWireBatch(a,[{...entries[0],entry:{...entry,all:false}}],frame).length,1);
    const marks=app.photoWireBatch(a,entries.map(l=>({...l,entry:{...entry,dot:true}})),frame);
    assert.deepEqual(plain(marks.map(m=>m.plan.dot.p)),[[.25,.5],[.39,.5],[.75,.5]]);
    assert.equal(app.photoWireLinks([{...entry,to:'a'}])[0].all,true);
});

test('three picks yield the same center and radius regardless of order, scale or offset',()=>{
    const p=[[1e6,1e6+25],[1e6+20,1e6-15],[1e6-25,1e6]];
    for(const pts of [p,[p[1],p[0],p[2]],[p[2],p[1],p[0]]]){
        const {r,center}=app.photoCircleThrough(pts);
        near(r,25);near(center[0],1e6);near(center[1],1e6);
    }
    for(const points of [[],[[0,0],[0,0],[8,3]],[[0,0],[1,1],[2,2.000000001]],[[NaN,0],p[1],p[2]],null])
        assert.equal(app.photoCircleThrough(points),null);
    const wrap={querySelector:()=>({naturalWidth:1200})},photo={width:600,height:400};
    const scale={a:[.2,.1],b:[.6,.1],length:12,unit:'cm'};
    assert.equal(app.photoCircleReading(wrap,photo,120,scale,'both'),'直径 約 6 cm　半径 約 3 cm');
    assert.equal(app.photoCircleReading(wrap,photo,120,null,'radius'),'半径 約 120 px');
});

test('draft recovery verifies department, document, attachments, order, age and blank canvas type',()=>{
    const photos=[0,1].map(i=>({source:'samephoto',key:'p'+i,blank:false,index:i,from:i}));
    const wraps=photos.map(d=>({sourceIndex:d.from,attachmentKey:d.key,isBlankBase:d.blank,photoIndex:d.index,marks:[]}));
    const scope='department-A/notebook',snapshot={version:1,wraps,globalMarks:[]};
    const row={scope,time:Date.now(),photos,snapshot};
    const match=(r,p=photos)=>app.matchPhotoDrawingDraft(r,scope,p);
    assert.ok(match(row));assert.ok(!match({...row,scope:'department-B/notebook'}));
    assert.ok(!match({...row,time:Date.now()-8*86400e3}));assert.ok(!match(row,photos.slice().reverse()));
    assert.ok(!match(row,[{...photos[0],key:'elsewhere'},photos[1]]));
    assert.ok(!match(row,[{...photos[0],source:'newphoto'},photos[1]]));
    assert.ok(!match({...row,snapshot:{...snapshot,wraps:wraps.slice().reverse()}}));
    const blank=[{...photos[0],blank:true,source:'blank'}];
    const entry=src=>({...row,photos:blank,snapshot:{...snapshot,wraps:[{...wraps[0],isBlankBase:true,src}]}});
    assert.ok(match(entry('data:image/png;base64,abc'),blank));assert.ok(!match(entry('other'),blank));
});
