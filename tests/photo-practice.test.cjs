'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const vm=require('node:vm');
class MaintenanceApp {}
for(const part of ['geometry','inspection','drawing-assist','route-tools','linked-geometry','path-pattern','connectors',
  'guidance','motion','drafting','renumber','lens-edit','margins']){
  const file=path.resolve(__dirname,'..','app-photo-'+part+'.js');
  vm.runInNewContext(fs.readFileSync(file,'utf8'),{MaintenanceApp,structuredClone},{filename:file});
}
const app=new MaintenanceApp();
const plain=v=>JSON.parse(JSON.stringify(v));
const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<t,a+' expected '+b);
const photo={x:50,y:80,width:600,height:400},bounds={width:700,height:560};
const center=[350,280],scene={photo,bounds};
app.getShiftPhotoCompareNumberText=n=>'①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳'[n-1]||String(n);

test('photo practice: suggestions are scoped to selection, links, path copies and locks',()=>{
  const pair=[{mode:'rect'},{mode:'circle'}];
  assert.deepEqual(plain(app.photoSuggestedTools(pair)),['connector','attachDim','gaps']);
  assert.deepEqual(plain(app.photoSuggestedTools(pair,{samePhoto:false,multiplePhotos:true})),['align','sync','style']);
  assert.ok(app.photoSuggestedTools([pair[0],{mode:'text'}]).includes('connector'));
  assert.ok(!app.photoSuggestedTools([pair[0],{mode:'rect',lensZoom:'2'}]).includes('attachDim'));
  assert.deepEqual(plain(app.photoSuggestedTools([{mode:'arrow'},{mode:'arrow'}])),['attachDim','style','layers']);
  assert.ok(app.photoSuggestedTools([{mode:'polyline'},{mode:'freehand'}]).includes('cross'));
  assert.equal(app.photoSuggestedTools(pair,{locked:true})[0],'layers');
  assert.equal(app.photoSuggestedTools([{mode:'arrow'}],{pattern:true})[0],'pathCopies');
  assert.equal(app.photoSuggestedTools([{mode:'polyline'}],{segment:false}).includes('lineType'),false);
  assert.equal(app.photoSuggestedTools([{mode:'number'}],{linked:true})[1],'relations');
  assert.equal(app.photoSuggestedTools([{mode:'rect',lensZoom:'2'}])[0],'lensEdit');
  assert.deepEqual(plain(app.photoSuggestedTools([])),[]);
});

test('photo practice: linked components cross photos only for explicit linked groups',()=>{
  const mark=(editId,attrs={})=>({dataset:{mode:'rect',editId,...attrs}});
  const a=mark('first',{copyGroup:'same1'}),b=mark('second'),twin=mark('first'),linked=mark('peer1',{copyGroup:'same1'});
  const line=mark('wire1',{mode:'polyline',connector:JSON.stringify({a:['first','auto'],b:['second','auto'],route:'elbow'})});
  const result=app.photoRelatedMarks([[a,b,line],[twin,linked]],[a]);
  assert.equal(result.length,3);assert.ok(!result.some(o=>o.mark===twin));
  assert.equal(result.find(o=>o.mark===b).indirect,true);
  assert.equal(app.photoRelatedMarks([[a,b,line],[twin,linked]],[a,line,linked]).length,1);
});

test('photo practice: complete containment, through segments, exact edge contact and holes',()=>{
  const range={left:10,top:10,right:20,bottom:20};
  const hit=(paths,inside=false,closed=false,solid=false,pad=0)=>app.photoRangeHit({paths,closed,solid,pad},range,inside);
  assert.ok(hit([[[11,11],[19,19]]],true));
  assert.ok(!hit([[[11,11],[19,19]]],true,false,false,2));
  assert.ok(!hit([[[0,15],[30,15]]],true));
  assert.ok(hit([[[0,15],[30,15]]]));
  assert.ok(hit([[[0,20],[30,20]]]));
  assert.ok(!hit([[[0,8],[30,8]]]));
  const outer=[[0,0],[50,0],[50,50],[0,50]],hole=[[6,6],[23,6],[23,23],[6,23]];
  assert.ok(hit([outer],false,true,true));
  assert.ok(!hit([outer],false,true));
  assert.ok(!hit([outer,hole],false,true,true));
});

test('photo practice: pinned connector accepts only 12 normalized finite pairs and remaps endpoints',()=>{
  const link={a:['from1','auto'],b:['dest1','left'],route:'straight',via:[[.113,.1],[.8,.9]]};
  const record=v=>({mode:'polyline',editId:'conn1',connector:JSON.stringify({...link,via:v})});
  assert.deepEqual(plain(app.photoReadConnector(record(link.via))),link);
  const saved=JSON.parse(app.photoRemapConnector(record(link.via),new Map([['from1','other'],['dest1','next1']])));
  assert.deepEqual(saved.via,link.via);assert.equal(saved.a[0],'other');
  for(const v of [null,{},[[0]],[[1,'0']],[[0,-.001]],[[.4,1.2]],Array(13).fill([.2,.8])]){
    assert.equal(app.photoReadConnector(record(v)),undefined);
  }
  assert.equal(app.photoReadConnector(record(Array(12).fill([.3,.2]))).via.length,12);
});

test('photo practice: orthogonal and straight routes retain even collinear fixed points',()=>{
  const mark=(x,y)=>({dataset:{mode:'text'},getBoundingClientRect:()=>({left:x-5,top:y-5,width:10,height:10})});
  const a=mark(110,180),b=mark(590,340),box={...bounds,left:0,top:0};
  const app2=Object.assign(new MaintenanceApp(),{getShiftPhotoCompareMarkVisualRect:m=>m.getBoundingClientRect()});
  for(const route of ['straight','auto','elbow']){
    const config={a:['port1','center'],b:['port2','center'],route,via:[[.3,.25],[.6,.25]]};
    const plan=app2.photoPlanConnector(null,config,a,b,[a,b],box,photo);
    assert.equal(plan.blocked,false);assert.deepEqual(plain(plan.path.slice(0,3)),[[110,180],[230,180],[410,180]]);
    assert.deepEqual(plain(plan.path.at(-1)),[590,340]);
    if(route!=='straight')for(const [i,p]of plan.path.entries())if(i)assert.ok(p.some((c,j)=>c===plan.path[i-1][j]));
  }
});

test('photo practice: array settings are bounded, serialized and discarded without their line',()=>{
  const cfg={id:'array123',from:'path1',index:17,width:620,spacing:32,margin:4,offset:-22,
    turn:35,first:1,reverse:true,follow:true};
  const item=v=>({editId:'item1',mode:'rect',patternItem:JSON.stringify({...cfg,...v})});
  assert.deepEqual(plain(app.photoPatternInfo(item())),cfg);
  for(const patch of [{from:'item1'},{id:'<bad>'},{index:100},{index:-1},{spacing:-1},{margin:-2},{width:0},{turn:800}]){
    assert.equal(app.photoPatternInfo(item(patch)),undefined);
  }
  const remap=new Map([['path1','copy1']]),groups=new Map();
  const client=Object.assign(new MaintenanceApp(),{newPhotoEditId:()=> 'fresh1'});
  assert.equal(app.photoRemapPattern(item(),new Map(),groups),'');
  const a=JSON.parse(client.photoRemapPattern(item(),remap,groups));
  const b=JSON.parse(client.photoRemapPattern(item({index:18}),remap,groups));
  assert.equal(a.id,b.id);assert.equal(a.from,'copy1');assert.notEqual(a.id,cfg.id);
});

test('photo practice: inserting a number keeps notes and pairs and stops at a gap',()=>{
  const rows=['①','②','③','⑤'].map((label,i)=>({label,note:'Part '+i,pair:{id:i},mark:{key:i}}));
  const plan=app.photoNumberPlan(rows,{insert:true,at:2,note:'new'});
  assert.deepEqual(plain(plan.map(o=>o.next)),['①','②','③','④','⑤']);
  assert.equal(plan[2].note,'new');assert.equal(plan[3].pair,rows[2].pair);
  assert.equal(plan[3].note,'Part 2');assert.equal(plan[4].change,false);
  assert.equal(rows[2].label,'③');
  assert.deepEqual(plain(app.photoNumberPlan(rows,{start:98,style:'digit'}).map(o=>o.next)),['98','99','100','101']);
});

test('photo practice: numeric formats and unnumbered labels stay separate',()=>{
  const plan=(labels,opts)=>plain(app.photoNumberPlan(labels.map(label=>({label})),opts).map(o=>o.next));
  assert.deepEqual(plan(['01','x','03','06'],{start:7}),['07','08','09']);
  assert.deepEqual(plan(['１２','２３'],{start:9}),['９','１０']);
  assert.deepEqual(plan(['①','②'],{insert:true,at:0}),['①','②','③']);
  assert.deepEqual(plan(['⑳'],{insert:true,at:1}),['⑳','21']);
  assert.deepEqual(plan([],{insert:true}),['①']);
  assert.equal(app.photoNumberPlan([{label:'99999'}],{insert:true,at:1}),undefined);
  assert.equal(app.photoNumberPlan([{label:'1'}],{start:1.5}),undefined);
});

test('photo practice: conversion keeps both endpoints, stroke metadata and identity in all quadrants',()=>{
  const old={mode:'polyline',editId:'stable-object',size:44,color:'#13568b',dashed:true,stroke:1.2};
  for(const angle of [0,15,45,90,161,180,225,300,356])for(const length of [2,16,49,300]){
    const t=angle*Math.PI/180;
    const path=[center,[350+Math.cos(t)*length,280+Math.sin(t)*Math.min(length,240)]];
    for(const kind of ['arrow','dimension','line','double']){
      const d=app.photoStraightData(old,kind,path,bounds,'12 mm',true);
      assert.equal(d.color,old.color);assert.equal(d.editId,old.editId);assert.equal(d.dashed,true);
      if(kind==='arrow'||kind==='dimension'){
        const m={dataset:d,style:{left:d.x+'%',top:d.y+'%'}};
        assert.ok(d.size>=app.photoMarkSizeFloor(d)-1e-9);
        const ends=app.photoStraightEnds(m,bounds);
        for(const i of [0,1])for(const j of [0,1])near(path[i][j],ends[i][j]);
        if(kind==='dimension')assert.equal(d.autoMeasure,'1');
      }else{
        assert.equal(d.polylineEndArrow,kind==='double');
        for(const i of [0,1]){near(d.points[i].x*bounds.width/100,path[i][0]);near(d.points[i].y*bounds.height/100,path[i][1]);}
      }
    }
  }
  assert.equal(app.photoStraightData(old,'arrow',[center,center],bounds),null);
  assert.equal(app.photoStraightData(old,'arrow',[center,[-1,-1]],bounds),null);
});

test('photo practice: exact sizes use millimetres, centimetres or metres on a letterboxed photo',()=>{
  const scale={a:[0,0],b:[.5,0],length:10,unit:'cm'};
  const spec={width:20,height:10,unit:'mm',angle:0,fill:true,color:'#3377dd',stroke:1};
  for(const [unit,f]of [['mm',1],['cm',.1],['m',.001]]){
    for(const k of ['rect','triangle','circle','line']){
      const plan=app.photoCalibratedData(k,{...spec,width:20*f,height:10*f,unit},center,scene,scale);
      assert.equal(plan.inside,true,k);
      const d=plan.record;
      if(k!=='line'){
        assert.equal(d.fillWithBorder,true);
        near(d.size*d.stretch*(k==='triangle'?.76:1),60);
        near(d.size*d.stretchY*(k==='triangle'?.66:1),k==='circle'?60:30);
      }else near((d.points[1].x-d.points[0].x)*bounds.width/100,60);
    }
  }
  const tiny=app.photoCalibratedData('circle',{...spec,width:1},center,scene,scale).record;
  near(tiny.size*tiny.stretch,3);assert.ok(app.photoMeasureFit(tiny));
  assert.equal(app.photoCalibratedData('rect',spec,center,scene,null),undefined);
  assert.equal(app.photoCalibratedData('rect',{...spec,width:0},center,scene,scale),undefined);
  assert.equal(app.photoCalibratedData('rect',{...spec,width:200,angle:75},center,scene,scale).inside,false);
});

test('photo practice: magnified movement round-trips through rotated windows',()=>{
  for(const n of [0,37,90,180,248,359])for(const zoom of [1.5,2,5]){
    const c={source:{x:311,y:188},lens:{w:250,h:200,zoom,angle:n*Math.PI/180}};
    const m=app.photoLensMapping(c,500,400),mid=m.project([311,188]),moved=m.project([322.3,173]);
    near(mid[0],250);near(mid[1],200);
    const [dx,dy]=m.delta([moved[0]-mid[0],moved[1]-mid[1]]);
    near(dx,11.3);near(dy,-15);
  }
});

test('photo practice: four-sided margins preserve image aspect, calibration, masks, and output limits',()=>{
  const spec=app.photoMarginSpec({left:.1,right:.2,top:.25,bottom:.5,color:'#9ffF00'});
  const fit=app.photoMarginFit(1200,900,1200,800,spec);
  const sheet=app.photoMarginFrame(fit,spec);
  near(fit.width/fit.height,1.5);near(sheet.height,900);
  near(sheet.left+sheet.width/2,600);near(sheet.top+sheet.height/2,450);
  const out=app.photoMarginOutput(1200,800,3200,spec);
  assert.equal(out.width,1560);assert.equal(out.height,1400);
  near(out.photo.x,120);near(out.photo.y,200);
  const large=app.photoMarginOutput(36000,42000,Infinity,spec);
  assert.ok(large.width<=16384&&large.height<=16384&&large.width*large.height<=40010000);
  assert.equal(app.photoMarginSpec({right:-1,left:5,top:'1',bottom:NaN}),null);
  assert.equal(app.photoMarginSpec({left:.4,color:'invalid'}).color,'#ffffff');
  const restored=app.normalizePhotoGuide({margin:spec,scale:{a:[0,0],b:[1,0],unit:'mm',length:100}});
  assert.deepEqual(plain(restored.margin),plain(spec));assert.equal(restored.scale.length,100);
});

test('photo practice: rotated lens fits in every gutter and malformed placement is ignored',()=>{
  const lens={w:280,h:190,angle:.74,sizeScale:1,round:4,caption:'A'};
  for(const side of ['top','left','bottom','right'])for(const u of [0,.5,1])for(const v of [0,.5,1]){
    const d={mode:'rect',lensZoom:2,marginSlot:JSON.stringify({side,u,v,depth:.22})};
    const box=app.photoPlaceMarginLens(lens,photo,d);
    assert.ok(box.field&&box.w>0&&box.h>0);
    assert.ok(box.x-box.edgeX>=box.field.x-1e-6);
    assert.ok(box.x+box.edgeX<=box.field.x+box.field.width+1e-6);
    assert.ok(box.y-box.edgeY>=box.field.y-1e-6);
    assert.ok(box.y+box.edgeY<=box.field.y+box.field.height+1e-6);
  }
  for(const marginSlot of ['{','[]','{"side":"right","depth":10,"u":0,"v":1}','{"side":"base","depth":1,"u":0,"v":1}']){
    assert.equal(app.photoMarginSlot({mode:'text',marginSlot}),undefined);
  }
});
