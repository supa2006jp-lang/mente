'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const vm=require('node:vm');
class MaintenanceApp {}
for (const part of ['vertices','geometry','annotations','precision','quick-controls','drawing-assist','shape-tools','inspection','comparison-tools','comparison-output',
    'shape-edit','path-assist','tool-finder','inspection-pairs','transform-marks','detail-sheet','path-edit','sync-draw','pivot','route-tools','review-notes']) {
    const file=path.resolve(__dirname,'..','app-photo-'+part+'.js');
    vm.runInNewContext(fs.readFileSync(file,'utf8'),{MaintenanceApp,structuredClone},{filename:file});
}
const app=new MaintenanceApp();
const plain=v=>JSON.parse(JSON.stringify(v));
const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<t,a+' expected '+b);
const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
test('ink clipping handles concavities, islands, inversion and endpoints on an edge',()=>{
    const rings=[box(0,0,100,100),box(30,20,40,60)],line=[[-10,40],[110,40]];
    const inside=plain(app.photoClipPen(line,rings));
    assert.equal(inside.length,2);near(inside[0][0][0],0);near(inside[0][1][0],30);near(inside[1][0][0],70);near(inside[1][1][0],100);
    const outside=app.photoClipPen(line,rings,true);
    assert.equal(outside.length,3);
    near([...inside,...outside].reduce((s,p)=>s+app.photoPathLength(p),0),120);
    const u=[[0,0],[80,0],[80,80],[60,80],[60,20],[20,20],[20,80],[0,80]];
    assert.equal(app.photoClipPen([[0,45],[80,45]],[u]).length,2);
    assert.equal(app.photoClipPen([[0,0],[-5,-5]],[u]).length,0);
});
test('clip frame moves with the line, survives a 90 degree turn and rejects bad metadata',()=>{
    const f=app.photoPenFrame([[0,0],[20,0],[10,0]],[box(0,0,20,8)],false);
    assert.equal(f.i,1);assert.ok(app.readPhotoPenFrame(JSON.stringify(f)));
    const model=Object.create(app);model.parseShiftPhotoCompareFreehandPoints=x=>x;
    const rotated=model.photoPenClipRings({penFrame:f,points:[{x:40,y:10},{x:40,y:50}]},{x:4,y:2,width:100,height:100});
    assert.deepEqual(plain(rotated[0]),[[44,12],[44,52],[28,52],[28,12]]);
    assert.equal(app.readPhotoPenFrame({...f,i:500}),null);
    assert.equal(app.readPhotoPenFrame({...f,rings:[[[0,0],[1,1],[1,Infinity]]]}),null);
});
test('editable clipping sanitizes coordinates, restores the exact brush order and bounds the work',()=>{
    const d={points:box(.2,.1,.5,.7),inverse:false,strokes:[{w:.04,pts:[[0,0],[1,1]]},{w:.01,erase:true,pts:[[.5,.5]]}]};
    const out=app.photoClipState(JSON.stringify(d));assert.ok(out);assert.deepEqual(plain(out.strokes.map(s=>s.erase)),[false,true]);
    for(const bad of [{points:[]},{points:box(.95,0,.3,.6)},{strokes:[{w:4,pts:[[.5,.5]]}]},{strokes:Array(101).fill(d.strokes[1])}]){
        assert.equal(app.photoClipState({...d,...bad}),null);
    }
});
test('split and rejoin recover the path length at vertices and between vertices',()=>{
    const points=[[0,0],[3,4],[6,0],[10,0]];
    for(const t of [.1,.5,1,1.4,2.1,2.98]){
        const [first,second]=app.photoSplitStroke(points,t);
        const joined=app.photoJoinStrokes(first,second);
        near(app.photoPathLength(joined),14);
        assert.deepEqual(plain(joined),plain(app.photoJoinStrokes(first.slice().reverse(),second.slice().reverse(),true,true)));
    }
    assert.equal(app.photoSplitStroke(points,0),null);assert.equal(app.photoSplitStroke(points,3),null);
    assert.equal(app.photoJoinStrokes(points,Array(499).fill([1,1])),null);
    near(app.photoPathLength(points,true),24);near(app.photoPathLength(box(2,2,8,3),true),22);
});
test('wire bridges start and end on the first conductor and open a gap in the second at the actual arch',()=>{
    const a=[[-80,0],[0,0],[70,0]],b=[[0,-50],[0,0],[0,50]];
    const sites=app.photoWireCrossings(a,b);assert.equal(sites.length,1);
    const first=app.photoWireBridge(a,b,sites[0],16,false,3),second=app.photoWireBridge(a,b,sites[0],16,true,3);
    for(const result of [first,second]){
        assert.equal(result.arc.length,25);near(result.arc[0][0],-16);near(result.arc[24][0],16);
        for(const [x,y] of result.arc)near(Math.hypot(x,y),16);
        near(result.lower[0].at(-1)[1],result.arc[12][1]-3);near(result.lower[1][0][1],result.arc[12][1]+3);
    }
    near(first.arc[12][1],-second.arc[12][1]);assert.equal(app.photoWireBridge(a,b,sites[0],80),null);
});
test('leader route respects protected obstacles, uses a direct path where possible and fails closed',()=>{
    const frame={x:0,y:0,width:400,height:240},start=[20,110],end=[380,110];
    assert.deepEqual(plain(app.photoLeaderRoute(start,end,frame,[])),[]);
    const wall={x:160,y:45,w:55,h:145,protected:true},pad={x:155,y:40,w:65,h:155};
    const via=app.photoLeaderRoute(start,end,frame,[wall],5);
    assert.equal(via.length,2);
    const line=[start,...via,end];
    line.slice(1).forEach((pt,i)=>assert.equal(app.photoLeaderBlocked(line[i],pt,pad),false));
    assert.equal(app.photoLeaderRoute(start,end,frame,[{...wall,y:0,h:240}]),null);
    assert.equal(app.photoLeaderRoute(start,[170,60],frame,[wall]),null);
    assert.equal(app.photoLeaderRoute(start,[170,60],frame,[{...wall,protected:false}]).length,0);
});
test('zoomed document coordinates, local text offsets and pivot rotation are reversible',()=>{
    assert.deepEqual(plain(app.photoSyncDocumentPoint({x:.4,y:.6,zoom:4},[.9,.1])),[.5,.5]);
    const text=app.photoSyncDraftMark({mode:'text',text:'A',color:'#456789',width:4,pts:[[.5,.25]]},
        {width:300,height:250},{width:200,height:100,x:50,y:75});
    near(text.x,50);near(text.y,40);assert.equal(text.text,'A');
    for(const point of [[0,0],[2,2],[1,21]]){
        const p=app.photoPivotPose(point,[23,14],-74);
        const z=app.photoPivotPose(p,[23,14],74);near(z[0],point[0]);near(z[1],point[1]);
    }
});

test('saved checks only restore for the same images, settings and exact detected rectangles',()=>{
    const w=src=>({querySelector:q=>q.includes('img')?{getAttribute:()=>src}:null});
    const pair=[w('a'),w('b')],regions=[{x:.1,y:.2,right:.3,bottom:.4}],s={sensitivity:68,brightness:true};
    const areas=[{box:[0,0,.8,.7],exclude:false}];
    const a=Object.create(app);let guide={};
    a.photoGuideState=()=>guide;a.savePhotoGuide=(w,data)=>guide=a.normalizePhotoGuide({...guide,...data});
    const {book}=a.photoCheckBook(pair,regions,s,1,areas);
    book.items[0].state=2;book.items[0].comment='"><img> &quot;';a.putPhotoCheckBook(pair,book);
    assert.equal(a.photoCheckBook(pair,regions,s,1,areas).book.items[0].state,2);
    assert.equal(a.photoCheckBook(pair,regions,s,1,[]).saved,false);
    assert.equal(a.photoCheckBook(pair,regions,s,0,areas).saved,false);
    assert.equal(a.photoCheckBook(pair,regions,{...s,sensitivity:67},1,areas).saved,false);
    assert.equal(a.photoCheckBook([...pair].reverse(),regions,s,1,areas).saved,false);
    assert.equal(a.photoCheckBook(pair,[{...regions[0],right:.302}],s,1,areas).saved,false);
    const html=a.photoGuideHTML(guide);assert.doesNotMatch(html,/<img>/);assert.match(html,/&amp;quot;/);
    assert.deepEqual(plain(a.photoSavedChecks([{...book,items:[{box:[.5,.5,.2,.1]}]}])),[]);
});
test('batch windows correct letterboxing and stay inside the photo for edge changes',()=>{
    const list=[{box:[.1,.28,.3,.38]},{box:[.82,.65,.98,.74]}];
    const [a,b]=app.photoCheckLayout(list,{x:0,y:.25,w:1,h:.5});
    near(a.r.x,.2);near(a.r.y,.16);near(b.r.y,.89);
    for(const item of [a,b]){
        assert.ok(item.x-item.w/2>=0&&item.x+item.w/2<=1);
        assert.ok(item.y-item.h/2>=0&&item.y+item.h/2<=1);
        assert.ok(item.zoom>=1.5&&item.zoom<=5);
    }
});
test('paired measurements are dimensionally compatible, within the source crop, and converted once',()=>{
    const scenes=[{photo:{x:10,y:20,width:100,height:80}},{photo:{x:10,y:20,width:100,height:80}}];
    const frames=[{x:.5,y:.5,w:.4,h:.4,angle:0},null];
    const one={unit:'cm',value:5,kind:'area',g:{pts:[[48,60],[72,60]]}},two={...one,unit:'mm',value:100};
    const a=app.photoSheetMetric([[one],[two]],frames,scenes);
    const delta=app.photoSheetValues(a);near(delta.rate,-80);near(delta.delta,-4);assert.equal(delta.unit,'cm²');
    assert.equal(app.photoSheetMetric([[one],[{...two,kind:'length'}]],frames,scenes),null);
    assert.equal(app.photoSheetMetric([[one],[{...two,g:{pts:[[1,3]]}}]],frames,scenes),null);
    assert.equal(app.photoSheetValues({...a,before:'0'}).rate,null);
    for(const before of ['','-2','Infinity','NaN'])assert.equal(app.photoSheetValues({...a,before}),null);
});
