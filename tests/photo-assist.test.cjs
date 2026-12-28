'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const vm=require('node:vm');
class MaintenanceApp {}
for(const part of ['geometry','drafting','drawing-assist','linked-geometry','lens-marks','connectors',
    'margins','sheet-guides','fine-edit','output-check','direct-color','quick-controls','edit-studio']){
    const file=path.resolve(__dirname,'..','app-photo-'+part+'.js');
    vm.runInNewContext(fs.readFileSync(file,'utf8'),{MaintenanceApp,structuredClone},{filename:file});
}
const app=new MaintenanceApp();
const plain=v=>JSON.parse(JSON.stringify(v));
const near=(a,b,t=1e-6)=>assert.ok(Math.abs(a-b)<t,a+' expected '+b);
const photo={x:50,y:80,width:600,height:400};
const scale={a:[0,0],b:[.5,0],unit:'cm',length:5};
const bar={corner:'br',divisions:5,unit:'mm',length:10};
const margin={right:.25,color:'#e1ffe1',legend:'right'};

test('photo assist: fine editor scales on the long dimension, clamps for tiny or empty bounds',()=>{
    near(app.photoFineEditZoom(12,26,200),4);
    near(app.photoFineEditZoom(26,12,200),4);
    near(app.photoFineEditZoom(1,1,300),12);
    near(app.photoFineEditZoom(300,10,90),1.15);
    near(app.photoFineEditZoom(0,0,100),1);
    near(app.photoFineEditZoom(25,26,NaN),1);
});

test('photo assist: tracking references only a listed source, never itself or foreign data',()=>{
    const lens={mode:'circle',editId:'lens0',lensZoom:'2',lensSources:'["origin","other"]',lensFollow:'["origin",0.06,0.5]'};
    assert.equal(app.photoStudioFields(lens).lensFollow,lens.lensFollow);
    for(const value of ['[','null','["other",0]', '["origin",0.5,null]', '["origin",0.6,"a"]',
        '["origin",-2,0.5]','["unknown",0,0]','["lens0",0,0]',' '.repeat(190)+lens.lensFollow]){
        const d={...lens,lensSources:'["lens0","origin","other"]',lensFollow:value};
        assert.equal(app.photoStudioFields(d).lensFollow,undefined);
    }
    assert.equal(app.photoReadLensFollow({...lens,lensZoom:0}),undefined);
});

test('photo assist: moving a tracked subject preserves the crop offset, pausing updates the baseline only',()=>{
    const lens={dataset:{mode:'rect',lensZoom:'3',lensSources:'["origin"]'},style:{}};
    const mark={dataset:{editId:'origin',mode:'rect'}};
    const local=Object.assign(new MaintenanceApp(),{photoPartFixed:()=>false,isShiftPhotoCompareMarkLocked:()=>false});
    let xy=[.3,.5];
    const space={point:()=>xy,b:{width:100,height:100,top:40,left:10},r:{left:10,top:40,width:100,height:100},
        pixel:(x,y)=>({x:x*100,y:y*100})};
    local.photoTrackLens(lens,mark,space,true);
    near(parseFloat(lens.style.left),30);
    lens.style.left='35%';
    xy=[.4,.55];local.photoTrackLens(lens,mark,space);
    near(parseFloat(lens.style.left),45);near(parseFloat(lens.style.top),55);
    xy=[.6,.75];local.photoTrackLens(lens,mark,space,false,true);
    near(parseFloat(lens.style.left),45);near(parseFloat(lens.style.top),55);
    xy=[.56,.7];local.photoTrackLens(lens,mark,space);
    near(parseFloat(lens.style.left),41);near(parseFloat(lens.style.top),50);
});

test('photo assist: fixed corners, side centres, line ends and centres survive rotated resizing',()=>{
    for(const angle of [0,14.73,45,90,135,225,270,345.93]){
        const t=angle*Math.PI/180,c=Math.cos(t),s=Math.sin(t);
        for(const [u,v] of [[0,0],[-.5,0],[.5,0],[0,-.5],[0,.5],[-.5,-.5],[.5,.5],[.5,-.5],[-.5,.5]]){
            const box={center:[101,82],width:42,height:34,angle};
            const point=app.photoFixedResize(box,51,19,[u,v]);
            near(point.anchor[0],101+42*u*c-34*v*s);near(point.anchor[1],82+42*u*s+34*v*c);
            near(point.anchor[0],point.center[0]+51*u*c-19*v*s);
            near(point.anchor[1],point.center[1]+51*u*s+19*v*c);
            if(!v){
                const line=app.photoFixedResize({...box,height:0,line:true},20,0,[u,v]);
                near(line.anchor[0],line.center[0]+20*u*c);near(line.anchor[1],line.center[1]+20*u*s);
            }
        }
    }
    assert.equal(app.photoFixedResize({},-2,3,[0,0]),undefined);
});

test('photo assist: a one-time hold belongs to the recorded parent and photo position',()=>{
    const item={mode:'rect',editId:'child',editLink:'{"kind":"mirror","from":"parent","axis":0,"at":0.5}',heldLink:'["parent",0.6,0.4]'};
    assert.equal(app.photoStudioFields(item).heldLink,item.heldLink);
    assert.equal(app.photoStudioFields({...item,editLink:''}).heldLink,undefined);
    for(const heldLink of ['[','["other",0.6,0.4]','["parent",0.1,11]','["parent",1,"7"]','["parent",5,0,1]'])
        assert.equal(app.photoStudioFields({...item,heldLink}).heldLink,undefined);
});

test('photo assist: route clearance option is limited to an automatic connector with valid points',()=>{
    const base={a:['first','right'],b:['second','left'],route:'auto',tight:true,via:[[.33,.22],[.72,.48]]};
    const check=extra=>app.photoReadConnector({mode:'polyline',editId:'cable',connector:JSON.stringify({...base,...extra})});
    assert.deepEqual(plain(check({})),base);
    assert.equal(check({route:'straight'}).tight,undefined);
    assert.equal(check({route:'elbow'}).tight,undefined);
    assert.equal(check({tight:'true'}).tight,undefined);
    assert.equal(check({via:[[.4,-.01]]}),undefined);
    assert.equal(check({via:Array(13).fill([0,0])}),undefined);
    assert.equal(check({a:['cable','auto']}),undefined);
});

test('photo assist: direct stroke controls distinguish text edges, borders, ink and protected masks',()=>{
    const field=(mode,key='color',d={})=>app.photoWidthTarget({mode,...d},key)?.[0];
    assert.equal(field('text','outerOutlineColor',{outline:'1'}),'outerOutlineWidth');
    assert.equal(field('text','innerOutlineColor',{innerOutline:'1'}),'innerOutlineWidth');
    assert.equal(field('text'),'outerOutlineWidth');
    assert.equal(field('boxedText'),'boxedBorderWidth');
    assert.equal(field('callout'),'calloutBorderWidth');
    for(const mode of ['rect','triangle','circle','polyline','freehand','arrow','dimension'])assert.equal(field(mode),'stroke');
    assert.equal(field('rect','fillColor'),undefined);
    assert.equal(field('arrow','color',{layerHidden:'1'}),undefined);
    assert.equal(field('mosaic'),undefined);
});

test('photo assist: a caption is checked against its own strip, lens sources stay inside the photo',()=>{
    const marginSlot=JSON.stringify({side:'right',u:.5,v:.5,depth:.25});
    const area=app.photoCheckArea(photo,margin,{mode:'text',marginSlot});
    assert.deepEqual(plain(area),{x:650,y:80,width:150,height:400});
    const caption={left:660,right:790,top:100,bottom:160};
    assert.equal(app.photoOutside(caption,area),undefined);
    assert.equal(app.photoOutside({...caption,right:806},area).sides,'右');
    assert.equal(app.photoOutside({...caption,left:643},area).sides,'左');
    assert.equal(app.photoCheckArea(photo,margin,{mode:'rect',lensZoom:'2',marginSlot}),photo);
    assert.equal(app.photoMarginSpec({...margin,legend:'top'}).legend,undefined);
    assert.equal(app.photoMarginSpec({...margin,legend:'constructor'}).legend,undefined);
});

test('photo assist: automatic scale bar preserves physical proportion and stays inside every corner',()=>{
    for(const corner of ['br','bl','tr','tl']){
        const auto={corner,divisions:10};
        for(const [w,h] of [[500,500],[640,320],[240,720],[6000,4000],[200,38]]){
            const r={...photo,width:w,height:h},a=app.photoScaleBarGeometry(r,scale,auto);
            assert.ok(a.width>=.1*w&&a.width<=.26*w);
            near(a.width,w*a.length/10);
            assert.ok(a.x>=r.x&&a.x+a.width<=r.x+w&&a.y>=r.y&&a.y<=r.y+h);
            assert.equal(a.x>r.x+w/2,corner.endsWith('r'));
            assert.equal(a.y>r.y+h/2,corner.startsWith('b'));
            near(app.photoScaleBarGeometry(r,scale,bar).width,w/10);
            near(app.photoScaleBarGeometry(r,scale,{...bar,length:.01,unit:'m'}).width,w/10);
        }
    }
    assert.equal(app.photoScaleBarGeometry(photo,scale,{...bar,length:1000}),undefined);
    assert.deepEqual(plain(app.photoAdaptScaleBar(photo,{...scale,length:.25},bar)),{corner:'br',divisions:5});
    assert.equal(app.photoAdaptScaleBar(photo,scale,bar),bar);
});

test('photo assist: saved guides reject invalid bars and do not lose independent manager settings',()=>{
    for(const extra of [{corner:'mid'},{divisions:7},{unit:'toString'},{length:'100'},{length:0},{length:Infinity}]){
        assert.equal(app.normalizePhotoGuide({scale,scaleBar:{...bar,...extra}}).scaleBar,undefined);
    }
    assert.equal(app.normalizePhotoGuide({scaleBar:bar}),null);
    assert.equal(app.normalizePhotoGuide({margin,scaleBar:bar}).scaleBar,undefined);
    for(const [a,b] of [[{margin},{scale,scaleBar:bar}],[{scale,scaleBar:bar},{margin}]]){
        const sheet=app.photoSheetOutputGuide(a,b);
        assert.equal(sheet.margin.right,.25);assert.equal(sheet.margin.legend,'right');
        assert.deepEqual(plain(sheet.scaleBar),bar);assert.deepEqual(plain(sheet.scale),scale);
    }
});

test('photo assist: individual toolbars migrate favorites and ignore foreign or repeated identifiers',()=>{
    const read=data=>plain(app.photoToolbarProfiles(data,'["arrow","palette","arrow"]'));
    for(const raw of ['','{','{}','null','{"id":"missing"}']){
        const s=read(raw);
        assert.equal(s.index,0);assert.deepEqual(s.lists[0],['arrow','palette']);
        assert.ok(s.lists[1].includes('scaleBar'));assert.ok(s.lists[2].includes('connector'));
        assert.ok(s.lists[3].includes('replaceImage'));assert.ok(s.lists[3].includes('noteArrow'));
    }
    const c=read(JSON.stringify({id:'pipe',items:{draw:[],pipe:['__proto__','bad','constructor','move','move',null,'arrow'],check:['replaceImage']}}));
    assert.equal(c.index,2);assert.deepEqual(c.lists[2],['move','arrow']);assert.deepEqual(c.lists[0],[]);
    assert.deepEqual(c.lists[3],['replaceImage']);
});

test('photo assist: a temporary change of viewport must not consume an unlinked move',()=>{
    const m={dataset:{wrapWidth:'1328',wrapHeight:'376.578125'}};
    assert.equal(app.photoAwaitingProjection(m,{width:1328,height:300.125}),true);
    assert.equal(app.photoAwaitingProjection(m,{width:1328,height:376.578}),false);
    assert.equal(app.photoAwaitingProjection({dataset:{}},{width:390,height:240}),false);
});
