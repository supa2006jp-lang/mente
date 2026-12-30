import assert from 'node:assert/strict';
import test from 'node:test';
import {alignPhotos} from '../src/organic-photo-register.js';
import {scanPhoto} from '../src/organic-photo-scan.js';
import {photoLoft} from '../src/organic-photo-model.js';
import {depthWarp,tunePhotoPart} from '../src/organic-photo-parts.js';
import {outlineField} from '../src/organic-outlines.js';
import {organicPreset,organicProfile} from '../src/organic-profile.js';
import {organicSurface} from '../src/organic-field.js';
import {dragFace,faceKnobs,snapshotFace} from '../src/organic-face.js';
import {maskBank,faceOrder,storeMask} from '../src/organic-mask-bank.js';
import {faceCuts} from '../src/organic-mount-cad.js';
import {combStroke,combPaths} from '../src/organic-comb.js';
import {setFur} from '../src/organic-pet-pose-panel.js';

const close=(n,m,eps=.001)=>assert.ok(Math.abs(n-m)<eps,n+' vs '+m);
function raw(flip,anchors,parts){
 const data=new Uint8ClampedArray(128*144*4);
 for(let y=16;y<128;y++)for(let x=24;x<104;x++)data.set([135,98,35,255],4*(y*128+x));
 return scanPhoto({data,width:128,height:144},55,flip,{anchors,parts});
}
test('overlay reprojects marked points through levelling, mirror and nonuniform height registration',()=>{
 const marks=[{kind:'nose',r:6,points:[[58,58],[60,61]],thickness:140,advance:3}];
 const views={front:raw(false,{eye:[38,55],eye2:[88,46],neck:[63,87]},marks),
  back:raw(true,{eye:[41,38],eye2:[89,48],neck:[62,104]},marks),
  side:raw(true,{neck:[64,92]},marks)};
 const proj={},registered=alignPhotos(views,(id,f)=>proj[id]=f);
 for(const [id,v] of Object.entries(registered)){
  const p=v.parts[0];
  assert.equal(p.thickness,140);assert.equal(p.advance,3);
  for(const [i,[x,z]] of p.line.entries()){
   const [u,v]=proj[id]([.5+(id==='back'?-x:x),1-z]);
   close(u,marks[0].points[i][0],.01);close(v,marks[0].points[i][1],.01);
  }
 }
 assert.ok(!JSON.stringify(photoLoft(registered,80,'draft')).includes('pixels'));
});
test('depth corrections remain local, move toward -Y and leave the other side of a nose or tail intact',()=>{
 const o={width:60,height:100,depth:40};
 for(const [kind,view] of [['nose','front'],['tail','back'],['ear','front'],['leg','front'],['leg','side']]){
  const p={kind,view,r:.06,line:[[0,.47],[0,.53]]};
  const setup={...o,parts:[p]};
  assert.equal(depthWarp(setup),undefined);
  tunePhotoPart(p,100,3);
  const warp=depthWarp(setup);
  const at=(x,y,h)=>warp(x,y,h,0,0,30,20);
  const sign=view==='back'?1:-1,orig=view==='side'?0:sign*20;
  close(at(0,orig-3,50),orig);
  if(['nose','tail'].includes(kind))assert.equal(at(0,-sign*20,50),-sign*20);
  assert.equal(at(0,orig,88),orig);
  if(view!=='side')assert.equal(at(24,orig,50),orig);
  tunePhotoPart(p,135,0);
  assert.notEqual(depthWarp(setup)(0,view==='side'?2:sign*22,50,0,0,30,20),view==='side'?2:sign*22);
  tunePhotoPart(p,100,0);assert.equal(depthWarp(setup),undefined);
 }
 assert.throws(()=>tunePhotoPart({},44,0));assert.throws(()=>tunePhotoPart({},150,Infinity));
 const photos={front:raw(false,{},[{kind:'nose',points:[[64,71],[64,73]],r:8}])};
 const outline=photoLoft(alignPhotos(photos),80,'draft').outlines;
 const a=outlineField(outline);tunePhotoPart(outline.parts[0],130,3);const b=outlineField(outline);
 const scan=f=>{for(let y=-70;y<0;y+=.1)if(f.field(0,y,40)<0)return y;};
 assert.ok(scan(b)<scan(a)-2);
 assert.ok(b.bounds[0][1]<scan(b));close(a.field(0,20,40),b.field(0,20,40));
});
test('independent changes release mirrored geometry and colour together and keep saved face snapshots unchanged',()=>{
 const s={...organicPreset('cat'),detail:'draft',monochrome:true},mesh=organicSurface(s);
 const knob=(k,sign)=>faceKnobs(s).knobs.find(p=>p.k===k&&p.sign===sign);
 const original=snapshotFace(s,'最初');
 const ref=structuredClone(original);
 for(const [key,move] of [['brow',[-1,1]],['lid',[0,-6]],['corner',[0,1.2]],['puff',[-2,0]]]){
  const right=knob(key,1),left=knob(key,-1);
  dragFace(s,mesh,left,move,true);
  assert.equal(knob(key,1).v,right.v,key);assert.notEqual(knob(key,-1).v,left.v,key);
 }
 const saved=snapshotFace(s,'片目');
 assert.deepEqual(maskBank(s)[0],ref);
 assert.ok(saved.sides[0].lid<saved.sides[1].lid&&saved.sides[0].corner>saved.sides[1].corner);
 assert.notDeepEqual(faceCuts(saved.sides),faceCuts(original.sides));
 assert.equal(s.motifs.filter(m=>m.motif==='eye'&&!m.mirror).length,2);
 assert.ok(s.motifs.some(m=>m.motif==='lip'&&m.bows[0]!==m.bows[1]));
 assert.ok(organicSurface(s).vertices.length>0);
 assert.throws(()=>snapshotFace(s,'片目'));
 s.kit={faceOrder:['own2','smile','own1']};
 assert.deepEqual(faceOrder(s,{smile:'笑顔'}),s.kit.faceOrder);
 s.kit.faceOrder=['own1','own1'];assert.throws(()=>faceOrder(s,{}));
 for(let i=0;i<4;i++)storeMask(s,'顔'+i,ref.sides);
 assert.throws(()=>storeMask(s,'追加',ref.sides),/6種類/);
 for(const id of [null,['own1'],'constructor','own0'])assert.throws(()=>maskBank({facePrints:[{...ref,id}]}));
});
test('combing rotates fibres while preserving the original stroke positions',()=>{
 const s=organicPreset('cat');setFur(s,'soft');
 const f=organicProfile(s);
 const hits=[0,.15,.28,.41,.53,.66].map(t=>({point:[16*Math.sin(t),15*Math.cos(t),30-8*t],normal:[0,1,0]}));
 const stroke=combStroke(s,f,hits,{width:14,length:135,density:125});
 const shape=angle=>{
  s.fur.strokes=[{...stroke,angle}];const profile=organicProfile(s);
  return {geometry:profile.motifs.slice(-profile.combed).map(p=>p.bounds),lines:combPaths(s,profile)};
 };
 const a=shape(0),b=shape(75);
 assert.deepEqual(a.lines,b.lines);assert.notDeepEqual(a.geometry,b.geometry);
 assert.throws(()=>shape(181));assert.throws(()=>shape(NaN));
});
