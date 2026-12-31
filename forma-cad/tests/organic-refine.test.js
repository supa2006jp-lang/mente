import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,SphereGeometry,BufferGeometry,Float32BufferAttribute} from 'three';
import {strFromU8,unzipSync} from 'three/addons/libs/fflate.module.js';
import {makeForm,formField,mirroredForm,checkForm,lineWidths} from '../src/organic-clay-forms.js';
import {centerOf,transformForm,steadyLine,snapClay,withMidpoint} from '../src/organic-clay-adjust.js';
import {paintedSlot} from '../src/organic-mesh-3mf.js';
import {organicFileParts,prepareOrganicPart} from '../src/organic-mesh-codec.js';
import {prepareDetailEngine,detailedFeature,fullDetail,warpDetail} from '../src/organic-high-detail.js';
import {originalAvailable,packOriginal,unpackOriginal} from '../src/organic-original.js';
import {organicSurface} from '../src/organic-field.js';
import {resizeOrganic} from '../src/organic-proportions.js';
import {seedShape} from '../src/organic-start-shapes.js';
import {inspectSculptSurface} from '../src/sculpt-safety.js';
import {massProperties} from '../src/organic-analysis.js';
import {wallAt} from '../src/organic-reinforce.js';
import {prepareBodyPaint,trianglePaintColors} from '../src/body-face-paint.js';
import {packColor3mf,bambuPaintCode} from '../src/color-3mf.js';

const top={point:[0,0,40],normal:[0,0,1],right:[1,0,0]};
const make=(form,p={},opts={})=>makeForm({...top,...p},{form,radius:7,depth:20,blend:1,...opts});
const near=(a,b,eps=.0001)=>assert.ok(Math.abs(a-b)<eps,a+' versus '+b);
const ball=seedShape('sphere');
const shape=(meshSource,surface=[])=>({...seedShape('empty'),id:'sample',meshSource,surface});
const fromGeometry=async(g,colors)=>prepareOrganicPart(organicFileParts({items:[{
 name:'test',vertices:g.attributes.position.array,triangles:g.index.array,colors
}]})[0],colors?'3MF':'STL');
const painted=feature=>{
 const o=feature.outputs[0],g=new BufferGeometry().setAttribute('position',new Float32BufferAttribute(o.vertices,3)).setIndex(o.triangles);
 const render=prepareBodyPaint(g,feature.bodyFaceColors?.[o.id]);
 try{return trianglePaintColors(render,o.materialColor.color);}
 finally{render.dispose();if(render!==g)g.dispose();}
};

test('five new positive and negative stamps keep their local frames, dimensions and paint',()=>{
 const base=massProperties(organicSurface(ball)).volume;
 for(const k of ['hemisphere','ellipsoid','capsule','cone','roundBox']){
  const add=make(k,{},{shift:k==='hemisphere'?-2:0,ink:'#788daa'});
  const plus=organicSurface({...ball,surface:[add]});
  assert.ok(inspectSculptSurface(plus).ok,k);
  assert.ok(massProperties(plus).volume>base,k);
  const peak={hemisphere:45,ellipsoid:50,capsule:50,cone:50,roundBox:47}[k];
  near(Math.max(...plus.vertices.filter((_,i)=>i%3===2)),peak,.15);
  assert.equal(plus.colors.length,plus.triangles.length/3);
  assert.ok(plus.colors.includes(add.ink)&&new Set(plus.colors).size===2,k);
  const cut=make(k,{},{shift:k==='hemisphere'?-3:0,subtract:true,ink:'#aa3232'});
  assert.ok(!cut.ink);
  const minus=organicSurface({...ball,surface:[cut]});
  assert.ok(inspectSculptSurface(minus).ok,k);
  assert.ok(massProperties(minus).volume<base,k);
 }
 const e=formField(make('ellipsoid',{},{radiusY:3}));
 assert.ok(e.distance(5,0,40)<0&&e.distance(0,5,40)>0);
 const half=formField(make('hemisphere'));
 assert.ok(half.distance(0,0,39)>0&&half.distance(0,0,41)<0);
 const cone=formField(make('cone'));
 assert.ok(cone.distance(4,0,34)<0&&cone.distance(4,0,46)>0);
 assert.throws(()=>checkForm({...make('ellipsoid'),radiusY:0}));
 assert.throws(()=>checkForm({...make('roundBox'),corner:9}));
 assert.throws(()=>checkForm({...make('cone'),ink:'bad'}));
});

test('move, sink, rotation and resizing are independent; mirror always derives from the edited source',()=>{
 const source=make('ellipsoid',{point:[11,2,36]},{radiusY:4,mirror:true});
 const next=transformForm(source,{scale:1.5,axis:[0,0,1],angle:Math.PI/2,delta:[1,-2,-3]});
 assert.deepEqual(centerOf(next),[12,0,33]);
 near(next.right[0],0);near(next.right[1],1);
 assert.equal(next.radiusY,6);assert.equal(next.depth,30);
 const twin=mirroredForm({plane:{normal:[1,0,0],offset:2}},next);
 assert.deepEqual(centerOf(twin),[-8,0,33]);
 near(formField(twin).distance(-8,10.5,33),0);
 assert.deepEqual(centerOf(source),[11,2,36]);
 assert.throws(()=>transformForm(source,{scale:0}));
 const plane=make('pillow',{loop:[[-4,-4],[4,-4],[4,4],[-4,4]]});
 assert.deepEqual(transformForm(plane,{scale:2}).loop[0],[-8,-8]);
});

test('snap uses the actual symmetry plane, part heights and centres, and can ignore the selected part',()=>{
 const stamp=make('sphere',{point:[9,2,35]},{mirror:true}),s={...ball,plane:{normal:[1,0,0],offset:1},surface:[stamp]};
 assert.deepEqual(snapClay(s,[1.32,3,26],.5).point,[1,3,26]);
 assert.deepEqual(snapClay(s,[1.32,3,26],0).point,[1.32,3,26]);
 assert.deepEqual(snapClay(s,[6,9,35.2],.5).point,[6,9,35]);
 assert.deepEqual(snapClay(s,[-7.1,2,35],.5).point,[-7,2,35]);
 assert.equal(snapClay(s,[9.1,2,35.1],.5,0).label,'');
});

test('stabilisation holds endpoints, offsets on a loop are periodic and zero leaves the original',()=>{
 const p=[[0,0],[2,1],[4,-.7],[6,.6],[8,-.8],[10,0]];
 const line=steadyLine(p,80);
 assert.deepEqual(line[0],p[0]);assert.deepEqual(line.at(-1),p.at(-1));
 assert.ok(line.reduce((n,a)=>n+Math.abs(a[1]),0)<1);
 const loop=[[0,0],[8,0],[8,7],[0,7]];
 assert.notDeepEqual(steadyLine(loop,35,true)[0],loop[0]);
 assert.deepEqual(steadyLine(loop,0,true),loop);
});

test('an originally straight tail can gain an editable bend with its own diameter, including after resizing',()=>{
 const line=make('line',{points:[[0,0,38],[0,0,62]]},{radius:5,depth:4});
 const split=withMidpoint(line,0),f=transformForm(split,{node:1,delta:[4,0,0],width:11});
 assert.deepEqual(lineWidths(f),[10,11,4]);
 assert.deepEqual(f.path[1].slice(0,3),[4,0,50]);
 assert.equal(line.path.length,2);
 assert.ok(formField(f).distance(4,5,50)<0);
 const spec={...structuredClone(ball),surface:[f]};
 assert.ok(inspectSculptSurface(organicSurface(spec)).ok);
 resizeOrganic(spec,1.25);assert.deepEqual(spec.surface[0].widths,[12.5,13.75,5]);
 assert.throws(()=>checkForm({...line,widths:[2,4,7]}));
});

test('local fine mesh and wall reinforcement retain the reverse side, connectivity and protection',async()=>{
 const m=await fromGeometry(new BoxGeometry(26,26,.9)),base=organicSurface(shape(m));
 const path=[[0,0,.9,0,0,1]],stroke={path,brush:'reinforce',radius:6,wallTarget:1.6,strength:1};
 const refined=organicSurface(shape(m,[{...stroke,brush:'refine',edge:.6}]));
 assert.ok(refined.finish.refined>0&&refined.triangles.length<=30000);
 const out=organicSurface(shape(m,[stroke]));
 near(wallAt(base,path[0],[0,0,1]),.9);near(out.finish.wall.after,1.6);
 near(Math.min(...out.vertices.filter((_,i)=>i%3===2)),0);
 near(wallAt(out,[10,9,.9],[0,0,1]),.9);
 assert.ok(inspectSculptSurface(out).ok);
 assert.throws(()=>organicSurface(shape(m,[{...stroke,wallTarget:.5}])),/赤く/);
 assert.throws(()=>organicSurface(shape(m,[{...stroke,wallTarget:40}])),/厚み/);
});

test('original feature payload is lossless, guarded against bad bounds and not used for multi-body CAD',()=>{
 const master=packOriginal([0,0,0,1.00000000003,0,0,0,1,0,0,0,1],[0,2,1,0,1,3,1,2,3,2,0,3],['#ff3377','#000000','#00cc01','#ffffff']);
 assert.equal(unpackOriginal(master).vertices[3],1.00000000003);
 assert.equal(unpackOriginal(master).colors[1],'#000000');
 assert.equal(unpackOriginal(master,false).colors,undefined);
 assert.throws(()=>unpackOriginal({...master,t:-1}));
 assert.throws(()=>unpackOriginal({...master,bytes:'?'}));
 assert.ok(originalAvailable(shape({master})));
 assert.ok(!fullDetail(shape({master,fidelity:false})));
 assert.ok(!originalAvailable({...shape({master}),targets:['other']}));
 const mesh={vertices:[.25,.25,.12,4,0,.5],triangles:[]};
 const low={vertices:[0,0,0,1,0,0,0,1,0,4,0,0,5,0,0,4,1,0],triangles:[0,1,2,3,4,5]};
 const next=structuredClone(low);next.vertices[2]=1;
 assert.equal(warpDetail(mesh,low,next),1);near(mesh.vertices[2],.62);assert.equal(mesh.vertices[5],.5);
});

test('a coloured 3MF is editable at low resolution, committed at original density, and carries matching native and Bambu face counts',async()=>{
 const g=new SphereGeometry(20,94,60),n=g.index.count/3;
 const palette=['#296658','#dfd3bf','#475363','#a97044'];
 const m=await fromGeometry(g,Array.from({length:n},(_,i)=>palette[i%4]));
 assert.ok(m.triangles.length<=24000&&m.master.t===n*3);
 const spec=shape(m,[{brush:'inflate',radius:5,strength:.35,path:[[0,0,40,0,0,1]]}]);
 const origin=unpackOriginal(m.master);
 const result=detailedFeature(spec),o=result.outputs[0];
 assert.equal(o.triangles.length,n*3);assert.ok(result.analysis.organic.moved>0);
 assert.ok(inspectSculptSurface(o).ok);
 for(let i=0;i<o.vertices.length;i+=3)if(origin.vertices[i+2]<20)assert.equal(origin.vertices[i+2],o.vertices[i+2]);
 const colors=painted(result);
 for(const c of palette)assert.equal(colors.filter(s=>s===c).length,n/4);
 const {data,colorCount}=packColor3mf([{...o,name:'example',color:o.materialColor.color,colors}],{assemblyName:'example',bambuA1Mini:true});
 assert.equal(colorCount,4);
 const xml=strFromU8(unzipSync(data)['3D/3dmodel.model']);
 const ids=[...xml.matchAll(/paint_color="([^"]+)"/g)].map(m=>paintedSlot(m[1]));
 for(let i=0;i<4;i++)assert.equal(ids.filter(id=>id===i).length,n/4);
 for(let i=1;i<=40;i++)assert.equal(paintedSlot(bambuPaintCode(i)),i-1);
 assert.equal(paintedSlot('invalid'),-1);
 const unpainted=detailedFeature(shape({...m,keepColors:false}));
 assert.ok(!unpainted.outputs[0].materialColor&&!unpainted.bodyFaceColors);
 await prepareDetailEngine();
 const added=detailedFeature(shape(m,[make('sphere',{},{ink:'#2082ff'})]));
 assert.ok(painted(added).includes('#2082ff'));
 assert.ok(inspectSculptSurface(added.outputs[0]).ok);
 resizeOrganic(spec,1.2);near(unpackOriginal(spec.meshSource.master).vertices[25],origin.vertices[25]*1.2);
});
