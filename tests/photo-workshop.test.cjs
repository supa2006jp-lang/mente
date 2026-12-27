'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const vm=require('node:vm');
class MaintenanceApp {}
for (const part of ['vertices','geometry','annotations','precision','quick-controls','drawing-assist','shape-tools','inspection','comparison-tools','comparison-output',
    'shape-edit','path-assist','tool-finder','inspection-pairs','transform-marks','detail-sheet','path-edit','sync-draw','pivot','route-tools','review-notes','construction','line-style','live-links',
    'edit-studio','layer-tools','drawing-drafts','linked-geometry','circle-measure','lens-marks','edit-workshop','edit-protection','path-pattern','gap-guides','connectors','text-replace','output-check']) {
    const file=path.resolve(__dirname,'..','app-photo-'+part+'.js');
    vm.runInNewContext(fs.readFileSync(file,'utf8'),{MaintenanceApp,structuredClone},{filename:file});
}
const app=new MaintenanceApp();
const plain=v=>JSON.parse(JSON.stringify(v));
const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<t,a+' expected '+b);

test('shape conversion preserves style and identity, drops rectangle-specific handles and rejects derived shapes',()=>{
  const rect={mode:'rect',color:'#ee0055',stroke:.8,x:12,y:56,size:84,angle:27,stretch:1.2,
    fillColor:'#fffaaa',cornerRound:12,groupId:'items-1',editId:'part-1',fixedParts:'pa'};
  const output=app.photoConvertRecord(rect,'triangle',true);
  const {cornerRound,...values}=rect;
  assert.deepEqual(plain(output),{...values,mode:'triangle',fillWithBorder:true});
  assert.equal(rect.mode,'rect');
  assert.equal(app.photoConvertRecord({...rect,measureKind:'diameter'},'circle',false),null);
  assert.equal(app.photoConvertRecord({...rect,shapeVertices:'[[0,1]]'},'circle',false),null);
  assert.equal(app.photoConvertRecord(rect,'mosaic',false),null);
});

test('partial locks and selective links are normalized independently and never lock mosaic protection',()=>{
  const d={mode:'circle',copyGroup:'items-23',fixedParts:'asspa',copyParts:'wwwtccp'};
  assert.deepEqual(plain(app.photoStudioFields(d)),{fixedParts:'psa',copyParts:'pcwt'});
  assert.equal(app.photoFixedParts({...d,mode:'mosaic'}),'');
  assert.equal(app.photoFixedParts({...d,editLink:'x'}),'');
  assert.equal(app.photoCopyParts({}),'psa');assert.equal(app.photoCopyParts({copyParts:'c'}),'c');
  assert.deepEqual(plain(app.photoConstrainSettings({dataset:d},{size:84,angle:60,color:'#2563eb',text:'現在',stroke:2})),
    {color:'#2563eb',text:'現在',stroke:2});
  assert.equal(app.photoEditDenied([{mark:{dataset:d}}],'a',true),true);
  assert.equal(app.photoEditDenied([{mark:{dataset:{...d,fixedParts:'s'}}}],'a',true),false);
});

test('pen pull deforms along arc distance, keeps both endpoints and does not pick up a nearby returning segment',()=>{
  const p=[[0,0],[100,0],[100,3],[0,3]],q=app.photoPullPath(p,.5,[0,20],24,true);
  assert.deepEqual(plain(q[0]),[0,0]);assert.deepEqual(plain(q.at(-1)),[0,3]);
  assert.ok(q.some(([x,y])=>x===50&&y===20));assert.ok(q.some(([x,y])=>x===100&&y===3));
  assert.ok(q.every(([x,y])=>x>=26&&x<=74||y===0||y===3));
  assert.deepEqual(plain(app.photoPullPath(p,0,[0,20],10,true)),p);
  assert.deepEqual(plain(app.photoPullPath(p,0,[0,20],10,false)[0]),[0,20]);
  const dense=Array.from({length:500},(_,i)=>[i,0]);
  const result=app.photoPullPath(dense,250.25,[4,11],20);
  assert.ok(result.length<=500);assert.ok(result.some(([x,y])=>x===254.25&&y===11));
  assert.equal(app.photoPullPath([[0,0],[0,0]],0,[2,3],10).length,0);
});

test('stations on unevenly sampled bends and closed paths have equal arc distance and no seam duplicate',()=>{
  const p=[[0,0],[.1,0],[40,0],[40,80]];
  const list=app.photoPathStations(p,{count:7});
  assert.deepEqual(plain(list.map(({x,y})=>[x,y])),[[0,0],[20,0],[40,0],[40,20],[40,40],[40,60],[40,80]]);
  assert.equal(list[2].angle,45);
  const reverse=app.photoPathStations(p,{spacing:25,margin:10,reverse:true,offset:5});
  assert.equal(reverse.length,5);near(reverse[0].x,45);near(reverse[0].y,70);near(reverse[0].angle,270);
  const closed=[[0,0],[100,0],[100,100],[0,100],[0,0]];
  assert.deepEqual(plain(app.photoPathStations(closed,{spacing:100}).map(({x,y})=>[x,y])),closed.slice(0,4));
  assert.equal(app.photoPathStations(p,{count:101}).length,0);
  assert.equal(app.photoPathStations(p,{spacing:.5}).length,0);
  assert.equal(app.photoPathStations(p,{margin:61}).length,0);
  assert.equal(app.photoPathStations([[0,0],[Infinity,0]]).length,0);
});

test('gap guides consider the nearest opposing edges only when the other axis overlaps',()=>{
  const b=(x,y,w=10,h=10)=>({left:x,top:y,right:x+w,bottom:y+h});
  const [x,y]=app.photoGapPlan(b(40,30),[b(10,30),b(15,32),b(32,12),b(67,34),b(41,2),b(38,58)]);
  assert.equal(x.delta,1);assert.equal(y.delta,5); // x=32..42 overlaps the moving mark by 2px.
  const [,balanced]=app.photoGapPlan(b(40,30),[b(30,12),b(41,2),b(38,58)]);
  assert.equal(balanced.delta,0);
  assert.deepEqual(plain(x.lines.map(q=>q.z-q.a)),[15,17]);
  assert.ok(y.lines.every(q=>q.vertical));
  assert.ok(app.photoGapPlan(b(0,0),[b(30,30)]).every(q=>!q.lines.length&&q.delta===null));
});

test('orthogonal routing detours around several obstacles and never reports success across a sealed path',()=>{
  const frame={x:0,y:0,width:440,height:260};
  const start=[18,120],end=[400,160];
  const obs=[{x:80,y:0,w:45,h:160},{x:160,y:100,w:50,h:160},{x:305,y:30,w:68,h:186}];
  const path=app.photoOrthoRoute(start,end,frame,obs);
  assert.ok(path?.length>=6);
  assert.deepEqual(plain(path[0]),start);assert.deepEqual(plain(path.at(-1)),end);
  for(const [i,p] of path.entries())if(i){
    const q=path[i-1];assert.ok(q[0]===p[0]||q[1]===p[1]);
    for(const box of obs)assert.equal(app.photoLeaderBlocked(p,q,box),false);
  }
  assert.equal(app.photoOrthoRoute(start,end,frame,[{x:200,y:-1,w:50,h:265}]),null);
  assert.equal(app.photoOrthoRoute(start,[Infinity,5],frame),null);
});

test('connector references survive a complete copy but are removed on a partial copy or a malformed link',()=>{
  const link={a:['port1','auto'],b:['port2','left'],route:'auto'};
  const mark={mode:'polyline',editId:'line1',connector:JSON.stringify(link)};
  assert.deepEqual(plain(app.photoReadConnector(mark)),link);
  const ids=new Map([['port1','next1'],['port2','next2']]);
  const copy=JSON.parse(app.photoRemapConnector(mark,ids));
  assert.deepEqual(copy.a,['next1','auto']);assert.deepEqual(copy.b,['next2','left']);
  ids.delete('port2');assert.equal(app.photoRemapConnector(mark,ids),'');
  for(const broken of [{route:'bad'},{b:['port1','auto']},{a:['line1','center']},{a:['<>','left']},{a:['port1','toString']}]){
    assert.equal(app.photoReadConnector({...mark,connector:JSON.stringify({...link,...broken})}),undefined);
  }
  assert.equal(app.photoReadConnector({...mark,mode:'circle'}),undefined);
});

test('the offset of a dimension line is perpendicular to the span at all angles and scales with the photo',()=>{
  for(const angle of [0,18,89,90,105,270,317,360]){
    const d={mode:'dimension',angle,dimRise:'-0.125'};
    const [x,y]=app.photoDimensionShift(d,640),a=angle*Math.PI/180;
    near(Math.hypot(x,y),80);near(x*Math.cos(a)+y*Math.sin(a),0);
    near(-x*Math.sin(a)+y*Math.cos(a),-80);
  }
  assert.equal(app.photoConnectionFields({mode:'dimension',dimRise:Infinity}).dimRise,undefined);
  assert.equal(app.photoConnectionFields({mode:'circle',dimRise:.3}).dimRise,undefined);
});

test('replace treats punctuation, dollar substitutions and non-BMP characters as text, retaining unrelated colours',()=>{
  const replace=Object.create(app);
  replace.normalizeShiftPhotoCompareTextColorRuns=v=>v;
  const r=replace.photoReplacement('旧.😀旧.','旧.','$&*',[{start:2,end:4,color:'#00ff00'}]);
  assert.equal(r.after,'$&*😀$&*');assert.equal(r.n,2);
  assert.deepEqual(plain(r.runs),[{start:3,end:5,color:'#00ff00'}]);
  assert.equal(replace.photoReplacement('AZ az','az','',[],20,true).after,' ');
  assert.equal(replace.photoReplacement('A[B]','[','+').after,'A+B]');
  assert.equal(replace.photoReplacement('aa','a','123',[],5).overflow,true);
  assert.equal(replace.photoReplacement('x','','bad'),undefined);
});

test('preflight reports weak contrast and edge overflow, allowing for a visible contrasting border',()=>{
  const white=Array(5).fill([255,255,255]);
  near(app.photoReadability('#ffffff',white).ratio,1);
  assert.equal(app.photoReadability('#ffffff',white).recommended,'#111111');
  near(app.photoReadability('#ffffff',white,'#000000').ratio,21);
  assert.equal(app.photoReadability('bogus',white),undefined);
  const r={x:30,y:20,width:400,height:200};
  const problem=app.photoOutside({left:10,top:180,right:80,bottom:250},r);
  assert.equal(problem.fits,true);assert.equal(problem.dx,21);assert.equal(problem.dy,-31);
  assert.equal(app.photoOutside({left:30,top:20,right:430,bottom:220},r),undefined);
  assert.equal(app.photoOutside({left:0,top:0,right:500,bottom:300},r).fits,false);
});

test('photo measurements keep original projected precision until each coordinate is edited',()=>{
    const b={width:911,height:679},x=42.714012345,y=37.800046789;
    for(const mode of ['rect','circle','triangle','arrow']){
        const m={dataset:{mode,size:'50',stretch:'1.2',angle:'21'},style:{left:'42.714%',top:'37.8%'}};
        app.rememberPhotoMarkProjection(m,x,y);
        const anchor=()=>app.photoLinkAnchor(m,'center',b);
        near(anchor()[0],b.width*x/100);near(anchor()[1],b.height*y/100);
        assert.equal(app.photoMarkPercent(m,'left'),x);
        const copy={dataset:{...m.dataset},style:{...m.style}};
        assert.equal(app.photoMarkPercent(copy,'left'),42.714);
        m.style.left='50.25%';
        near(anchor()[0],b.width*.5025);near(anchor()[1],b.height*y/100);
        m.style.top='20%';
        near(anchor()[1],b.height*.2);
    }
});

test('linked measurements round consistently after a layout change in image pixels and calibrated units',()=>{
    const r={width:1200,height:800},wrap={querySelector:()=>({naturalWidth:1200})};
    const scale={a:[0,0],b:[1,0],length:1200,unit:'mm'};
    for(const [change,value] of [[-0.00004,'575.4'],[-1e-12,'575.5'],[0,'575.5'],[1e-12,'575.5'],[.00004,'575.5']]){
        const length=575.45+change;
        assert.equal(app.photoLinkedLength(wrap,r,length),'約 '+value+' px');
        assert.equal(app.photoLinkedLength(wrap,r,length,scale),'約 '+value+' mm');
        assert.equal(app.photoLinkedLength(wrap,{width:600,height:400},length/2),'約 '+value+' px');
    }
});

test('a measured short arrow scales its actual shaft under 24 px without changing the manual size limit',()=>{
    const d={mode:'arrow',size:44,stretch:1};
    assert.equal(app.photoMarkSizeFloor(d),24);
    const width=app.photoMeasureSize(d,12,true);
    assert.equal(width,12);assert.ok(app.photoMarkSizeFloor(d,width)<=width);
    d.size=width;
    assert.equal(app.photoStudioFields(d).measureFit,.5);
    const stored={...app.photoStudioFields(d),size:width,mode:d.mode,stretch:d.stretch};
    assert.equal(app.photoMeasureSize(stored,18,true),18);
    stored.size=18;
    assert.equal(app.photoMeasureFit(stored),.75);
    assert.equal(app.photoMarkSizeFloor(stored,7),24);
    assert.equal(app.photoMeasureSize(stored,44,true),44);
    assert.equal(stored.measureFit,undefined);
    for(const bad of [0,'',.01,.3,1,Infinity,'NaN']){
        assert.equal(app.photoMarkSizeFloor({...d,measureFit:bad}),24);
    }
    const loose={mode:'arrow',size:24,stretch:1};
    app.photoMeasureSize(loose,12,false);
    assert.equal(loose.measureFit,undefined);assert.equal(app.photoMarkSizeFloor(loose),24);
});

test('exact stored positions survive floating point noise, without resurrecting a previously edited axis',()=>{
    const m={dataset:{mode:'circle'},style:{left:'57%',top:'37.8%'}};
    app.rememberPhotoMarkProjection(m,56.99999999999999,37.800046789);
    assert.equal(app.photoMarkPercent(m,'left'),57);
    assert.equal(app.photoMarkPercent(m,'top'),37.800046789);
    m.style.top='32%';
    assert.equal(app.photoMarkPercent(m,'top'),32);
    m.style.top='37.8%';
    assert.equal(app.photoMarkPercent(m,'top'),37.8);
    assert.equal(app.photoMarkPercent(m,'left'),57);
});
