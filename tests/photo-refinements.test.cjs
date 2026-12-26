'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const vm=require('node:vm');
class MaintenanceApp {}
for (const part of ['vertices','geometry','annotations','precision','quick-controls','drawing-assist','shape-tools','inspection','comparison-tools','comparison-output',
    'shape-edit','path-assist','tool-finder','inspection-pairs','transform-marks','detail-sheet','path-edit','sync-draw','pivot','route-tools','review-notes','construction','line-style','live-links']) {
    const file=path.resolve(__dirname,'..','app-photo-'+part+'.js');
    vm.runInNewContext(fs.readFileSync(file,'utf8'),{MaintenanceApp,structuredClone},{filename:file});
}
const app=new MaintenanceApp();
const plain=v=>JSON.parse(JSON.stringify(v));
const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<t,a+' expected '+b);
const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];

test('offset keeps orthogonal spacing and closes a loop without spikes or a doubled seam',()=>{
    assert.deepEqual(plain(app.photoParallelPath([[0,0],[10,0],[10,0],[10,20]],2)),[[0,2],[8,2],[8,20]]);
    assert.deepEqual(plain(app.photoParallelPath([[0,0],[10,0]],-3)),[[0,-3],[10,-3]]);
    const path=app.photoParallelPath([...box(0,0,100,100),[0,0]],5);
    assert.deepEqual(plain(path),[...box(5,5,90,90),[5,5]]);
    assert.ok(app.photoParallelPath([[0,0],[10,0],[0,1]],3).every(([x])=>x<14));
    assert.equal(app.photoParallelPath([[0,0],[0,0]],3).length,0);
});
test('sectors and rings round trip their angles, keep their hole, and discard stale settings after vertex edits',()=>{
    for(const param of [[0,90,0],[270,45,55],[12,12,55],[1,360,80],[360,0,0],[0,1,95]]){
        const rings=app.photoSectorRings(...param);
        const d={mode:'rect',polygon:'1',sector:JSON.stringify(param),shapeVertices:JSON.stringify(rings[0]),extraContours:JSON.stringify(rings.slice(1))};
        assert.equal(app.photoOutlineRings(d)?.length,rings.length,param.join(','));
        assert.equal(app.photoAnnotationFields(d).sector,d.sector);
        const mirrored=app.photoMirrorMark({...d,x:70,y:42},0,50);
        assert.equal(mirrored.x,30);assert.ok(app.photoSectorSettings(mirrored));
        d.shapeVertices=JSON.stringify(box(-.4,-.4,.8,.8));assert.equal(app.photoSectorSettings(d),null);
    }
    const rings=app.photoSectorRings(0,360,60);
    assert.equal(rings.length,2);
    assert.equal(app.photoPolygonHit(rings[1],0,0,120,120).inside,true);
    assert.equal(app.photoSectorRings(0,NaN,2).length,0);
});
test('a mirror copy reflects vertices, bends and handedness, leaves source intact and rejects off-photo points',()=>{
    const a={x:12,y:20,angle:30,mode:'arrow',curve:.28};
    assert.deepEqual(plain(app.photoMirrorMark(a,0,50)),{x:88,y:20,angle:150,mode:'arrow',curve:-.28});
    assert.equal(app.photoMirrorMark(a,1,40).angle,330);
    const d={mode:'polyline',x:10,y:30,points:[{x:10,y:30},{x:90,y:60}]};
    assert.equal(app.photoMirrorMark(d,1,25),null);
    assert.equal(app.photoMirrorMark(d,1,50).points[1].y,40);assert.equal(d.points[1].y,60);
});
test('chain totals sum true segment lengths, support real units, and reject malformed saved data',()=>{
    const r=app.photoChainValues([[3,5],[0,1],[0,13]],.5,'mm');
    assert.deepEqual(plain(r.pairs),[[1.5,2],[0,6]]);
    near(app.photoChainTotal(r),8.5);assert.match(app.photoChainText(r),/8\.5 mm/);
    const data={mode:'polyline',measureKind:'chain',chainDims:JSON.stringify(r),chainAxes:'1'};
    assert.equal(app.photoAnnotationFields(data).chainDims,data.chainDims);
    for(const x of ['{}','{','[]',null,{...r,unit:'wrong'},{...r,pairs:[[1,-2]]}])assert.equal(app.photoChainRecord(x),null);
});

test('a newer line style only replaces the requested interval, including reverse selections and removal',()=>{
    const red={k:1.7,color:'#dd0000'},blue={k:.7,color:'#0000ff'};
    const a=app.photoReplaceLineSection([],.9,.1,red);
    const b=app.photoReplaceLineSection(a,.3,.6,blue);
    assert.deepEqual(plain(b),[{a:.1,b:.3,...red},{a:.3,b:.6,...blue},{a:.6,b:.9,...red}]);
    assert.deepEqual(plain(app.photoReplaceLineSection(b,.6,.3,red)),plain(a));
    const c=app.photoReplaceLineSection(b,.4,.55,null);
    assert.equal(c.length,4);assert.equal(a[0].b,.9);
    const plan=app.photoStyledSegments([[0,0],[30,0],[30,70]],b);
    assert.equal(plan.length,5);near(plan[2].pts[0][0],30);near(plan[2].pts.at(-1)[1],30);
    assert.equal(app.photoLineSections([{...a[0],color:'url(javascript:invalid)'}]).length,0);
    assert.equal(app.photoLineSections([...a,...a]).length,0);
});
test('automatic outer ink and cutout snapping respect brightness, flat areas and distance',()=>{
    assert.equal(app.photoContrastEdge([[12,40,30,255]],'#ffffff'),'#ffffff');
    assert.equal(app.photoContrastEdge([[230,244,255,255]],'#000000'),'#000000');
    const map={w:100,h:100,x:new Int16Array(10000),y:new Int16Array(10000)};
    assert.deepEqual(plain(app.photoClipVertex([.4,.4],map,8)),[.4,.4]);
    map.x[4044]=800;
    near(app.photoClipVertex([.4,.4],map,8)[0],.445);near(app.photoClipVertex([.4,.4],map,2)[0],.4);
});

test('frame coordinates survive anisotropic scaling, rotation and saved round trips',()=>{
    const a={x:50,y:60,w:100,h:50,angle:0},b={x:20,y:10,w:300,h:80,angle:Math.PI/2};
    const path=[[30,60],[60,80]],binding=app.photoRelativeStroke(path,a,3);
    assert.deepEqual(plain(app.photoBoundStroke(binding,a)),path);
    const [p,q]=app.photoBoundStroke(app.photoPenBinding(JSON.stringify(binding)),b);
    near(p[0],20);near(p[1],-50);near(q[0],-12);near(q[1],40);
    assert.equal(app.photoPenBinding({xy:[[0,NaN],[0,0]],k:3}),null);
});
test('live wire jump, gap and junction use original points and disappear at non-intersections',()=>{
    const a=[[0,50],[100,50]],b=[[50,0],[50,100]],frame={x:0,y:0,width:100,height:100};
    const config={radius:10,at:.5},plan=app.photoWirePlan(a,b,config,frame,4);
    near(plan.bridge.a,.4);near(plan.bridge.b,.6);
    const effects=app.photoWirePaint([plan.bridge],frame);
    const runs=app.photoStyledSegments(a,[],effects);
    assert.equal(runs.length,3);assert.ok(runs[1].pts.some(p=>Math.abs(p[1]-50)>9));assert.equal(a.length,2);
    assert.equal(app.photoStyledSegments(b,[],[plan.gap]).length,2);
    const junction=app.photoWirePlan(a,[[70,0],[70,90]],{...config,dot:true},frame,4);
    assert.deepEqual(plain(junction.dot.p),[.7,.5]);
    assert.equal(app.photoWirePlan(a,[[10,0],[10,30]],config,frame,4),null);
    assert.equal(app.photoWireLinks([{to:'bad#id',radius:10,at:.5}]).length,0);
    assert.equal(app.photoWireDecorations([{type:'gap',a:1,b:0}]).length,0);
});
test('a routed leader keeps manual waypoints, respects obstacles and refuses blocked pins',()=>{
    const frame={x:0,y:0,width:500,height:300},block={x:215,y:75,w:80,h:125,protected:true};
    const start=[50,120],tip=[440,130],lock=[140,135];
    const plan=app.photoRouteThrough(start,tip,[lock],frame,[block],5,10,4);
    assert.ok(plan.via.length>=2);assert.deepEqual(plan.via[plan.pins[0]],lock);
    const p=[start,...plan.via,tip];
    for(let i=1;i<p.length;i++)assert.equal(app.photoLeaderBlocked(p[i-1],p[i],block),false);
    assert.equal(app.photoRouteThrough(start,tip,[[220,80]],frame,[block],5,10,4),null);
    assert.deepEqual(plain(app.photoRoutePins('[0,1,1,99,null,"0"]')),[0,1]);
});

test('line section endpoints are clipped at a cut and follow the same ink when the direction reverses',()=>{
    const style={color:'#07a153',k:1.7},list=[{a:.25,b:.65,...style}];
    assert.deepEqual(plain(app.photoMapLineSections(list,t=>t/.5)),[{a:.5,b:1,...style}]);
    assert.deepEqual(plain(app.photoMapLineSections(list,t=>1-(1-t)/.5)),[{a:0,b:.3,...style}]);
    assert.deepEqual(plain(app.photoMapLineSections(list,t=>(1-t)*.6)),[{a:.21,b:.45,...style}]);
    assert.deepEqual(plain(app.photoMapLineSections(list,t=>t/.2)),[]);
});
