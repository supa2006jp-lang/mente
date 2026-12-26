'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const vm=require('node:vm');
class MaintenanceApp {}
for (const part of ['vertices','geometry','annotations','precision','quick-controls','drawing-assist','shape-tools','inspection','comparison-tools','comparison-output',
    'shape-edit','path-assist','tool-finder','inspection-pairs','transform-marks','detail-sheet']) {
    const file=path.resolve(__dirname,'..','app-photo-'+part+'.js');
    vm.runInNewContext(fs.readFileSync(file,'utf8'),{MaintenanceApp},{filename:file});
}
const app=new MaintenanceApp();
const plain=v=>JSON.parse(JSON.stringify(v));
const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<t,a+' expected '+b);
const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const area=rings=>Math.abs(rings.reduce((sum,points)=>sum+points.reduce((s,[x,y],i)=>{
    const [u,v]=points[(i+1)%points.length];return s+x*v-y*u;
},0)/2,0));
const object=([x,y])=>({x,y});
test('registration delta maps previous image coordinates once, including letterboxes and reset',()=>{
    const before=[.98,.03,.04,.05],after=[1,.13,-.08,-.08,1.08,.12,.07,.13,1];
    for(const aspect of [.5,1.5,2.4]){
        const r={x:50,y:70,width:470,height:470*aspect};
        const screen=([u,v])=>[r.x+u*r.width,r.y+v*r.width];
        const project=m=>app.photoMarkProjection(m,r,aspect);
        for(const p of [[.2,.15],[.52,.36],[.75,aspect*.86]]){
            const src=screen(p),pos=project(before)(src),dest=project(after)(src);
            const next=project(app.photoRelativeTransform(after,before))(pos);
            const reset=project(app.photoRelativeTransform(null,after))(next);
            near(next[0],dest[0]);near(next[1],dest[1]);
            near(src[0],reset[0]);near(src[1],reset[1]);
        }
    }
    assert.equal(app.photoRelativeTransform(after,[0,0,0,0]),null);
});
test('sync zoom fixes the pointer, clamps panning and restores the whole picture',()=>{
    const p={x:.5,y:.5,zoom:1};
    const one=app.photoSyncViewport(p,4,[.2,.6]);near(one.x,.275);near(one.y,.575);
    const two=app.photoSyncViewport(one,4,[.3,.5],[.4,.7]);near(two.x,.25);near(two.y,.525);
    assert.deepEqual(plain(app.photoSyncViewport(two,.1)),p);
    const last=app.photoSyncViewport(p,13,[2,-1]);near(last.zoom,12);near(last.x,1-1/24);near(last.y,1/24);
});
test('matching respects triangle contour, local axes and unselected dimensions',()=>{
    const reference={mode:'rect',size:100,angle:72,stretch:1.5,stretchY:1};
    const other={mode:'triangle',size:50,angle:13,stretch:2,stretchY:1.6};
    const start=app.photoShapeDimensions(other);
    const pose=app.photoMatchedSize(reference,other,{width:true,angle:true});
    const result=app.photoShapeDimensions({...other,...pose});
    near(result.width,150);near(result.height,start.height);near(result.angle,72);
    const impossible=app.photoMatchedSize({...reference,size:700,stretch:5},other,{width:true});
    assert.equal(impossible,null);
});
test('boolean union, punch and intersection work with holes on either side',()=>{
    const a=[box(0,0,80,60)],b=[box(30,0,80,60)];
    near(area(app.combinePhotoPaths([a,b],'union')),6600);
    near(area(app.combinePhotoPaths([a,b],'intersection')),3000);
    near(area(app.combinePhotoPaths([a,b],'subtract')),1800);
    const smaller=[box(20,15,25,20)],cut=app.combinePhotoPaths([a,smaller],'subtract');
    near(area(cut),4300);
    near(area(app.combinePhotoPaths([a,cut],'subtract')),500);
    near(area(app.combinePhotoPaths([cut,a],'union')),4800);
    assert.deepEqual(plain(app.combinePhotoPaths([a,[box(90,0,20,20)]],'intersection')),[]);
});
test('replace a reverse-drawn interval while preserving unrelated endpoints and stroke budget',()=>{
    const old=[[0,0],[10,0],[20,0],[30,0]],s=[[24,1],[15,13],[6,-1]];
    const points=app.replacePhotoPenSection(old,s,3);
    assert.deepEqual(plain(points),[[0,0],[6,0],[15,13],[24,0],[30,0]]);
    assert.equal(app.replacePhotoPenSection(old,s,.5),null);
    assert.equal(app.replacePhotoPenSection(old,[[3,0],[NaN,0]],1),null);
    const long=Array.from({length:850},(_,i)=>[5+20*i/849,5*Math.sin(Math.PI*i/849)]);
    const r=app.replacePhotoPenSection(old,long,2);
    assert.equal(r.length,500);assert.deepEqual(plain([r[0],r.at(-1)]),[old[0],old[3]]);
});
test('edge pen follows colour boundaries and declines unrelated distant lines',()=>{
    const [w,h]=[120,70],rgba=new Uint8ClampedArray(w*h*4);
    const path=[[10,32],[105,32]],rect={x:0,y:0,width:w,height:h};
    const snap=n=>app.snapPhotoContour(path,app.photoEdgeMap(rgba,w,h),rect,n);
    assert.deepEqual(plain(snap(7)),path);
    for(let i=0;i<w*h;i++)rgba[i*4+(Math.floor(i/w)<38?0:2)]=255;
    assert.deepEqual(plain(snap(3)),path);
    assert.ok(snap(8).every(([x,y])=>x>=10&&x<=105&&y>=37&&y<=38));
    assert.equal(app.photoEdgeMap(rgba,200,200),null);
});
test('editable image mask rejects an open segment, degenerate shape and invalid input',()=>{
    const calls=[],ctx={beginPath(){},rect(...a){calls.push(a);},moveTo(){},lineTo(){},closePath(){}};
    for(const p of [[[0,0],[1,0]],[[0,0],[.5,.5],[1,1]],[[0,0],[3,.5],[1,0]]])
        assert.equal(app.photoClipPath(ctx,p,400,200,false),false);
    assert.ok(app.photoClipPath(ctx,box(.2,.1,.6,.8),400,200,true));
    assert.deepEqual(calls,[[0,0,400,200]]);
});
test('search accepts Japanese readings, half width kana, full width digits and multiple terms',()=>{
    const tools={palette:'パレット',direct:'縁・強制変換',metrics:'寸法比較',contour:'輪郭・角丸',sync:'同期拡大',finder:'機能検索'};
    for(const [text,key]of [['ﾊﾟﾚｯﾄ','palette'],['フチ','direct'],['角丸','contour'],['測定値　変化率','metrics'],['２枚','sync']])
        assert.equal(app.filterPhotoTools(tools,text)[0].key,key);
    assert.equal(app.filterPhotoTools(tools,'不存在').length,0);
    assert.equal(app.filterPhotoTools(tools,'').length,5);
});
test('review crop always includes the entire candidate, even at a photo corner',()=>{
    for(const [w,h]of [[100,350],[220,100],[400,300]]){
        for(const r of [{x:0,y:.95,right:.04,bottom:1},{x:.97,y:.13,right:1,bottom:.92},{x:.1,y:0,right:.88,bottom:.3}]){
            const view=app.photoReviewArea(r,w,h);
            assert.ok(view.x>=0&&view.y>=0&&view.x+view.w<=w+.001&&view.y+view.h<=h+.001);
            assert.ok(view.x<=r.x*w&&view.y<=r.y*h&&view.x+view.w>=r.right*w-.001&&view.y+view.h>=r.bottom*h-.001);
        }
    }
});
test('metric delta converts area as squared units and avoids a zero denominator',()=>{
    const m=(value,unit)=>({value,unit});
    const d=app.photoMetricDelta(m(50,'mm'),m(6,'cm'),'diameter');
    near(d.after,60);near(d.rate,20);near(d.delta,10);
    const size=app.photoMetricDelta(m(20,'cm'),m(.001,'m'),'area');
    near(size.after,10);near(size.delta,-10);near(size.rate,-50);assert.equal(size.unit,'cm²');
    assert.equal(app.photoMetricDelta(m(0,'cm'),m(3,'mm')).rate,null);
    assert.equal(app.photoMetricDelta(null,m(3,'mm')),null);
    assert.equal(app.photoMetricDelta(m(9,'ft'),m(3,'mm')),null);
});
test('detail sheet pairs linked and named windows before falling back to proximity and one-sided crops',()=>{
    const a=[{x:.1,y:.2},{x:.4,y:.5,group:'A'},{x:.3,y:.6,caption:'ボルト'},{x:.2,y:.85}];
    const b=[{x:.11,y:.21,group:'A'},{x:.5,y:.5,caption:'ボルト'},{x:.09,y:.21},{x:.89,y:.94}];
    const rows=app.photoDetailRows(a,b);
    assert.deepEqual(plain(rows.map(r=>r.ids)),[[0,2],[1,0],[2,1],[3,-1],[-1,3]]);
    assert.equal(rows[2].caption,'ボルト');
});
