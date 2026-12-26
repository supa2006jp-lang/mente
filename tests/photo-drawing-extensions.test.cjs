'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
class MaintenanceApp {}
for(const name of ['annotations','vertices','drawing-assist','shape-tools','lens-tools','lens-ink','layout','comparison-output']){
    const file=path.resolve(__dirname,'..','app-photo-'+name+'.js');
    vm.runInNewContext(fs.readFileSync(file,'utf8'),{MaintenanceApp},{filename:file});
}
const app=new MaintenanceApp();
const near=(a,b,d=.0001)=>assert.ok(Math.abs(a-b)<d,a+' ≠ '+b);
const plain=v=>JSON.parse(JSON.stringify(v));

test('photo settings validate scale and excluded rectangles independently',()=>{
    const scale={a:[.1,.3],b:[.6,.8],unit:'cm',length:2.5};
    const zones=[[0,0,1,1],[.2,.2,.5,.7]];
    const data=app.normalizePhotoGuide({scale,zones:[...zones,[.1,.1,.1,.3],[1,1,2,2],[0,0,0,0],null]});
    assert.deepEqual(plain(data),{mode:'photoGuide',scale,zones});
    for(const bad of [{length:NaN},{unit:'<script>'},{b:scale.a},{a:[.1,-.7]},{length:0}])
        assert.equal(app.normalizePhotoGuide({scale:{...scale,...bad}}),null);
    assert.equal(app.normalizePhotoGuide({zones:Array(30).fill(zones[0])}).zones.length,24);
});
test('scale is based on true image distance in both axes at different display sizes',()=>{
    const s={a:[0,0],b:[.3,.8],unit:'cm',length:250};
    near(app.photoEstimateLength(s,1000,500,250),125);
    near(app.photoEstimateLength(s,500,250,125),125);
    assert.equal(app.photoEstimateLength({...s,b:s.a},1000,500,250),null);
});
test('new polygon stores concave vertices, rejects crossed edges, backtracking and invalid sizes',()=>{
    const v=[[-.5,-.5],[0,-.5],[.5,-.5],[.5,.5],[0,.2],[-.5,.5]];
    const load=shapeVertices=>app.photoVertices({mode:'rect',shapeVertices,polygon:'1'});
    assert.deepEqual(plain(load(JSON.stringify(v))),v);
    for(const raw of [[],v.slice(1,3),[v[0],v[4],v[2],v[5],v[3]],[v[0],v[2],v[1],v[5]],Array(121).fill(v[0])])
        assert.equal(load(raw),null);
    const mark=app.photoStudioPolygon([[2,5],[74,5],[85,40],[32,29],[8,60]],{bounds:{width:120,height:90}});
    assert.equal(app.photoAnnotationFields(mark).polygon,'1');
    assert.equal(JSON.parse(mark.shapeVertices).length,5);
});
test('closed contours reduce input points and keep the four intended corners',()=>{
    const pts=[];
    for(let i=0;i<4;i++)for(let j=0;j<400;j++){
        const a=[[0,0],[100,0],[100,100],[0,100],[0,0]];
        pts.push(a[i].map((v,k)=>v+j*(a[i+1][k]-v)/400));
    }
    assert.deepEqual(plain(app.simplifyPhotoContour(pts,1)),[[0,0],[100,0],[100,100],[0,100]]);
});
test('arc direction changes the ink hit area and sanitizes a malicious sweep',()=>{
    const arc=arcSweep=>({mode:'circle',arcSweep});
    near(app.photoArcDistance(arc(90),0,50,100,100),0);
    assert.ok(app.photoArcDistance(arc(-90),0,50,100,100)>25);
    assert.ok(app.photoArcDistance(arc(290),0,0,100,100)>38);
    assert.equal(app.photoAnnotationFields(arc(-999)).arcSweep,-355);
    assert.equal(app.photoAnnotationFields(arc(Infinity)).arcSweep,undefined);
});
test('spacing includes the starting object and preserves the centre of a circular pattern',()=>{
    assert.deepEqual(plain(app.photoRepeatOffsets('y',4,8,null,null,true)),[[0,-8],[0,-16],[0,-24]]);
    const pts=app.photoRepeatOffsets('radial',8,0,[35,25],[25,25]);
    for(const [x,y]of pts)near(Math.hypot(x+10,y),10);
    near(pts[3][0],-20);near(pts[3][1],0);
    assert.equal(app.photoRepeatOffsets('x',51,1).length,0);
});
test('geometric snapping chooses intersections over nearby edges, and handles midpoint and centre',()=>{
    const paths=[{points:[[10,20],[100,20]]},{points:[[75,5],[75,38]]}];
    const hit=app.photoSnapCandidate([77,21],paths,8);
    assert.equal(hit.label,'交点');near(hit[0],75);near(hit[1],20);
    assert.equal(app.photoSnapCandidate([11,18],paths,8).label,'頂点');
    assert.equal(app.photoSnapCandidate([55,18],paths,8).label,'辺の中央');
    assert.equal(app.photoSnapCandidate([30,18],paths,8).label,'辺');
    assert.equal(app.photoSnapCandidate([40,30],[{points:[],center:[40,30]}],8).label,'中心');
    assert.equal(app.photoSnapCandidate([50,29],paths,8),null);
});
test('protected photo zones are hard constraints even when another gap is too small',()=>{
    const fixed={protected:true,boxes:[{x:40,y:0,w:100,h:100}]};
    const memo={movable:true,annotation:true,boxes:[{x:90,y:30,w:30,h:20}]};
    const plan=app.photoLayoutPlan([memo,fixed],{x:0,y:0,width:170,height:100},4);
    assert.equal(plan.after,0);assert.equal(plan.before,1);
    assert.ok(plan.moved[0].boxes[0].x<=6);
    assert.equal(memo.boxes[0].x,90);
});
test('eraser cuts follow a lens object on move and resize while future ink stays clean',()=>{
    const stroke={tool:'triangle',xy:[.1,.2,.5,.6],width:.02,color:'#123abc',fill:true,cuts:[{xy:[.25,.35,.3,.4],width:.05}]};
    const list=app.photoLensStrokes([stroke,{...stroke,cuts:null}]);
    assert.equal(list.length,2);assert.equal(list[1].cuts,undefined);
    const t=app.photoInkTransform(list[0],-1,[.35,.1]);
    near(t.cuts[0].xy[0],.6);near(t.cuts[0].xy[1],.45);
    const r=app.photoInkTransform(list[0],2,[.2,.2]);
    near(r.cuts[0].xy[0],.325);near(r.cuts[0].width,.075);
    assert.equal(list[0].cuts[0].xy[0],.25);
});
test('lens notes keep text out of attribute markup and drop malformed cuts',()=>{
    const item={tool:'text',text:'メモ\n線'.repeat(60),color:'#a012cd',width:2,xy:[-.5,.2,1.5,.8],
        cuts:[{width:0,xy:[NaN,1,2,3]},{xy:[1,2]}]};
    const [record]=app.photoLensStrokes([item]);
    assert.ok(record.text.length<=60&&!record.text.includes('\n'));
    assert.equal(record.cuts,undefined);assert.equal(record.width,.15);
    assert.deepEqual(plain(record.xy),[0,.2,1,.8]);
});
test('automatic detection skips alpha margins, isolated specks and faint differences',()=>{
    const w=240,h=160,map={diff:new Uint8Array(w*h),valid:new Uint8Array(w*h).fill(1),shared:w*h};
    const box=(x,y,v,valid=1)=>{for(let i=x;i<x+22;i++)for(let j=y;j<y+12;j++){
        map.diff[j*w+i]=v;map.valid[j*w+i]=valid;
    }};
    box(15,20,150);box(180,78,150);box(100,75,12);box(95,135,240,0);map.diff[6*w+91]=250;
    const regions=app.photoChangeRegions(map,w,h,30);
    assert.equal(regions.length,2);assert.equal(regions[0].area,22*12);
    assert.ok(regions[0].x<15/w&&regions[0].right>36/w);
    assert.equal(app.photoChangeRegions(map,w,h,10).length,3);
    assert.equal(app.photoChangeRegions(map,w,h,180).length,0);
});
