'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const vm=require('node:vm');
class MaintenanceApp {}
for (const part of ['vertices','geometry','annotations','precision','quick-controls','drawing-assist','shape-tools','inspection','comparison-tools','comparison-output']) {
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

test('favorites accept only supported unique actions from the local preference',()=>{
    assert.deepEqual(plain(app.photoFavoriteIds('["rect","ellipse","rect","leaders","__proto__",null,"palette"]')),['rect','leaders','palette']);
    for(const invalid of ['{','"snap"','null',{},null])assert.deepEqual(plain(app.photoFavoriteIds(invalid)),[]);
});
test('independent grid axes include the original only once and are bounded',()=>{
    assert.deepEqual(plain(app.photoGridOffsets(2,3,-41.5,22)),[[-41.5,0],[0,22],[-41.5,22],[0,44],[-41.5,44]]);
    assert.equal(app.photoGridOffsets(1,3,1,-20).length,2);
    for(const args of [[0,3,50,50],[2.5,1,1,1],[1,49,1,1],[1,5,0,12],[1,2,NaN,1]])assert.equal(app.photoGridOffsets(...args).length,0);
});
test('free fill edits preserve winding, islands, coincident boundaries and empty centres',()=>{
    const base=box(0,0,100,100);
    const hole=app.photoEditContours([base],box(25,20,50,60),true);
    near(area(hole),7000);
    assert.ok(app.photoOutlineHit(hole,15,20,1,1).inside);
    assert.equal(app.photoOutlineHit(hole,50,50,1,1).inside,false);
    const refill=app.photoEditContours(hole,box(45,25,10,30));
    near(area(refill),7300);assert.ok(app.photoOutlineHit(refill,50,40,1,1).inside);
    const split=app.photoEditContours(hole,box(-5,45,120,10),true);
    assert.equal(split.length,2);near(area(split),6500);
    const repaired=app.photoEditContours(split,box(0,45,100,10));
    near(area(repaired),7500);
    near(area(app.photoEditContours([base],box(100,20,40,20))),10800);
    near(area(app.photoEditContours([base],base.reverse())),10000);
    assert.deepEqual(plain(app.photoEditContours([base],box(-3,-3,110,110),true)),[]);
    assert.equal(app.photoEditContours([base],[[0,0],[5,5]]),null);
    assert.equal(app.photoEditContours([base],[[NaN,0],[3,3],[2,2]]),null);
});
test('deterministic rectangle intersections agree with all four relative orientations',()=>{
    const base=box(-10,-20,45,60);
    for(const x of [-50,-20,-10,5,25,35,46])for(const y of [-60,-20,-10,15,30,40]){
        const r=box(x,y,30,35);
        const overlap=Math.max(0,Math.min(x+30,35)-Math.max(x,-10))*Math.max(0,Math.min(y+35,40)-Math.max(y,-20));
        for(const cut of [true,false])for(const a of [base,base.slice().reverse()])for(const b of [r,r.slice().reverse()]){
            const result=app.photoEditContours([a],b,cut);
            near(area(result),2700-overlap+(cut?0:1050));
        }
    }
});
test('free fill saved geometry is local to a rotated box and rejects malformed or excessive holes',()=>{
    const pose=app.photoContourPose([box(-20,-10,80,60),box(0,0,5,8).reverse()],{x:150,y:100,angle:Math.PI/2},60);
    near(pose.x,130);near(pose.y,120);near(pose.size*pose.stretch,80);
    const data={...pose,mode:'rect',cornerRound:164};
    const out=app.photoAnnotationFields(data);
    assert.equal(out.cornerRound,100);assert.equal(app.photoExtraContours(out).length,1);
    assert.equal(app.photoOutlineRings(data,true).length,2);
    for(const extraContours of ['{"html":true}',[box(0,0,3,4)],Array(32).fill(box(0,0,.3,.2)),'[[]]'])
        assert.equal(app.photoAnnotationFields({...data,extraContours}).extraContours,undefined);
    const curve=app.photoOutlineRings({mode:'rect',cornerRound:100});
    assert.equal(app.photoOutlineHit(curve,.49,.49,1,1).inside,false);
    assert.equal(app.photoOutlineHit(curve,.05,.45,1,1).inside,true);
    assert.equal(app.photoAnnotationFields({mode:'circle',cornerRound:50}).cornerRound,undefined);
});
test('rounded outlines keep the same inset in preview, picking and export after stretching',()=>{
    for(const [w,h] of [[300,100],[85,340],[112,88]])for(const percent of [1,41,100]){
        const data={mode:'rect',size:100,stretch:String(w/100),stretchY:String(h/100),cornerRound:String(percent)};
        const forward=points=>points.map(([x,y])=>[x*w,y*h]);
        const [outline]=app.photoOutlineRings(data);
        const screen=forward(outline);
        const preview=app.photoRoundCorners(forward(app.photoOutlineRings(data,true)[0]),percent);
        assert.equal(screen.length,preview.length);
        screen.forEach(([x,y],i)=>{near(x,preview[i][0]);near(y,preview[i][1]);});
        near(screen[0][1]+h/2,Math.min(w,h)*percent/200);
        near(screen[14][0]+w/2,Math.min(w,h)*percent/200);
    }
    const rings=app.photoOutlineRings({mode:'rect',cornerRound:100,stretch:3});
    assert.equal(app.photoOutlineHit(rings,-118,-42,300,100).inside,true);
    assert.equal(app.photoOutlineHit(rings,-149,-49,300,100).inside,false);
});
test('leader origins intersect a rotated caption while the tip remains unchanged',()=>{
    const tip=[220,100],label={x:100,y:100,width:80,height:30,angle:0};
    near(app.photoLeaderTail(label,tip)[0],143);
    near(app.photoLeaderTail({...label,angle:Math.PI/2},tip)[0],118);
    assert.deepEqual(tip,[220,100]);
    assert.equal(app.photoAnnotationFields({mode:'arrow',leaderFor:'target1'}).leaderFor,'target1');
    assert.equal(app.photoAnnotationFields({mode:'arrow',leaderFor:'target1',arrowTarget:'other'}).leaderFor,undefined);
    assert.equal(app.photoAnnotationFields({mode:'text',leaderId:'<a>'}).leaderId,undefined);
});
test('area uses squared units and doubles in each dimension on recalibration',()=>{
    const scale={a:[0,0],b:[.4,.6],length:100,unit:'cm'};
    near(app.photoMeasureValue('diameter',[[5,5],[5,255]],scale,1000,500),50);
    near(app.photoMeasureValue('area',box(10,10,100,150).reverse(),scale,1000,500),600);
    near(app.photoMeasureValue('area',box(10,10,100,150),{...scale,length:200},1000,500),2400);
    assert.equal(app.photoMeasureLabel('area',600,'cm'),'面積 約 600 cm²');
    near(app.photoMeasureValue('angle',[[0,0],[1,0],[2,-1]]),135);
    near(app.photoMeasureValue('angle',[[0,0],[1,0],[.5,0]]),0);
    assert.equal(app.photoMeasureValue('angle',[[0,0],[0,0],[1,2]]),null);
    assert.equal(app.photoMeasureValue('diameter',[[0,0],[0,0]],scale,1000,500),null);
    assert.equal(app.photoMeasureValue('area',box(1,2,3,4),null,1,1),null);
});
test('four-corner projection maps every selected corner exactly and composes with previous alignment',()=>{
    const src=[[.1,.2],[.9,.13],[.75,.85],[.21,.77]].map(object);
    const ref=box(.1,.2,.8,.5).map(object);
    const first=[.93,.16,.03,.12];
    for(const aspect of [.56,1,1.5]){
        const m=app.solvePhotoPerspective(ref,src,aspect);
        assert.equal(m.matrix.length,9);
        const html=app.photoRegistrationHTML(m);
        assert.ok(html.includes('data-matrix='));
        assert.deepEqual(plain(app.withPhotoRegistration([],m)[0]),plain(m));
        src.forEach(({x,y},i)=>{
            const got=app.photoProjectPoint(m.matrix,x,y*aspect);near(got[0],ref[i].x);near(got[1],ref[i].y*aspect);
        });
        const previous=app.solvePhotoPerspective(ref,src,aspect,{matrix:first});
        const combined=app.photoProjectPoint(previous.matrix,.45,.38);
        const expected=app.photoProjectPoint(m.matrix,...app.photoProjectPoint(first,.45,.38));
        near(combined[0],expected[0]);near(combined[1],expected[1]);
        const adjusted=app.solvePhotoRegistration(ref.slice(0,2),ref.slice(0,2),aspect,m);
        assert.equal(adjusted.matrix.length,9);
        const pair=app.photoPerspectivePair([...src,...ref],aspect,1.4,[null,null]);
        for(const [i,p] of src.entries()){
            const [x,v]=app.photoProjectPoint(pair.base.matrix,p.x,p.y*aspect);
            const [d]=app.photoReferencePoints([{x,y:v/aspect}],aspect,1.4);
            const got=app.photoProjectPoint(pair.target.matrix,ref[i].x,ref[i].y*1.4);
            near(got[0],d.x);near(got[1],d.y*1.4);
        }
    }
    assert.equal(app.solvePhotoPerspective(ref,[src[0],src[2],src[1],src[3]],.65),null);
    assert.equal(app.solvePhotoPerspective(ref,[src[1],src[1],src[2],src[3]],.65),null);
    assert.equal(app.solvePhotoPerspective(ref,src.slice(0,3),.65),null);
    for(const matrix of [[1,1,1,1,1,1,1,1,1],[1,0,0,1,0,1,0,NaN,1],[1,0,0,0,1,0,0,0,0],[1,0,1e6,0,1,0,0,0,1]]){
        assert.equal(app.photoProjectiveRecord(matrix),null);assert.equal(app.photoRegistrationHTML({matrix}),'');
    }
});
test('union and exclusion masks affect statistics, brightness and noise filtering with no edge bleed',()=>{
    const w=100,h=60,first=new Uint8Array(w*h*4).fill(255),second=first.slice();
    const inside={box:[0,0,.6,1],exclude:false},skip={box:[.1,.2,.8,.8],exclude:true};
    const mask=app.photoDetectionMask(w,h,[skip,inside]);
    assert.equal(mask.reduce((a,b)=>a+b,0),1800);
    for(let i=0;i<mask.length;i++)if(!mask[i])second.fill(0,i*4,i*4+3);
    const map=app.photoDifferenceMap(first,second,w,h,true,mask);
    assert.equal(map.shared,1800);assert.equal(map.shift,0);
    assert.equal(Math.max(...map.diff),0);
    assert.deepEqual(plain(app.photoChangeRegions(map,w,h,2)),[]);
    const all=app.photoDetectionMask(w,h,[skip]);
    assert.equal(all.reduce((a,b)=>a+b,0),3480);
    const both=app.photoDetectionMask(w,h,[inside,{exclude:false,box:[.3,0,1,1]},skip]);
    assert.deepEqual([...all],[...both]);
    assert.equal(app.photoDetectionMask(w,h,[]),null);
    assert.equal(app.photoDetectionMask(0,h,[inside]),null);
});
