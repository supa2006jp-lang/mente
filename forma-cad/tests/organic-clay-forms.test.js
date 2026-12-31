import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,DoubleSide,Ray,SphereGeometry,Vector3} from 'three';
import {massProperties,printReview} from '../src/organic-analysis.js';
import {makeForm,formField,checkForm,mirroredForm} from '../src/organic-clay-forms.js';
import {organicSurface} from '../src/organic-field.js';
import {prepareOrganicPart,organicFileParts} from '../src/organic-mesh-codec.js';
import {resizeOrganic} from '../src/organic-proportions.js';
import {seedShape,guidedOrigin} from '../src/organic-start-shapes.js';
import {inspectSculptSurface} from '../src/sculpt-safety.js';
import {sculptTree} from '../src/sculpt-surface.js';

const o={normal:[0,0,1],right:[1,0,0],point:[0,0,40]};
const stamp=(form,p={},options={})=>makeForm({...o,...p},{form,radius:8,depth:12,blend:2,...options});
const ball=seedShape('sphere'),empty=seedShape('empty');
const apply=(...surface)=>organicSurface({...ball,surface});
const ray=(m,x,y)=>sculptTree(m).raycastFirst(new Ray(new Vector3(x,y,100),new Vector3(0,0,-1)),DoubleSide);
const axis=(m,i)=>m.vertices.filter((_,j)=>j%3===i);
const max=(m,i=2)=>Math.max(...axis(m,i));
const min=(m,i=2)=>Math.min(...axis(m,i));
function valid(m){
 const test=inspectSculptSurface(m);
 assert.ok(test.ok);
 assert.equal(test.checked.shells.length,1);
 assert.ok(m.triangles.length<=30000);
}

test('each clay primitive can add volume and cut a blind recess on a closed solid',()=>{
 const volume=massProperties(organicSurface(ball)).volume;
 for(const shape of ['sphere','box','cylinder']){
  const raised=apply(stamp(shape)),cut=apply(stamp(shape,{},{subtract:true}));
  valid(raised);valid(cut);
  assert.ok(massProperties(raised).volume>volume+250,shape);
  assert.ok(massProperties(cut).volume<volume-250,shape);
  assert.ok(max(raised)>44);
  assert.ok(ray(cut,.1,.2).point.z<36);
 }
});

test('through tools bore all the way through; ordered replay also handles hidden layers',()=>{
 const a=stamp('sphere'),b=stamp('cylinder',{},{radius:4,subtract:true,through:true,blend:0});
 const before=apply(a);
 const result=apply(a,b);valid(result);
 assert.equal(result.finish.forms,2);
 assert.equal(ray(result,.3,-.1),null);
 assert.ok(ray(result,8,0));
 assert.ok(ray(apply(b,a),.3,-.1));
 assert.deepEqual(apply(a,{...b,hidden:true}).vertices,before.vertices);
 const replay=apply(...structuredClone([a,b]));
 assert.deepEqual(replay.vertices,result.vertices);
 assert.deepEqual(replay.triangles,result.triangles);
});

test('a hole cannot silently stay plugged by a guard or by insufficient grid resolution',()=>{
 const hole=stamp('cylinder',{},{subtract:true,through:true,radius:4,blend:0});
 const guards=[{kind:'bore',center:[0,0,20],normal:[0,0,1],radius:8}];
 assert.throws(()=>organicSurface({...ball,guards,surface:[hole]}),/保護範囲/);
 assert.throws(()=>apply({...hole,radius:.1}),/裏まで抜けません/);
 const both=apply(stamp('cylinder',{point:[8,0,38]},{radius:4,blend:0,through:true,subtract:true,mirror:true}));
 valid(both);
 assert.equal(ray(both,-8,.1),null);
 assert.equal(ray(both,8,.1),null);
 assert.ok(ray(both,.1,.1));
});

test('mirrored round stamps and recesses keep both silhouettes and depths aligned',()=>{
 const leftAndRight=apply(
  stamp('sphere',{point:[12,0,36]},{radius:7,mirror:true}),
  stamp('sphere',{point:[12,0,42]},{radius:3,mirror:true,subtract:true}));
 valid(leftAndRight);
 assert.ok(Math.abs(max(leftAndRight,0)+min(leftAndRight,0))<.001);
 const at=x=>ray(leftAndRight,x,.15).point.z;
 assert.ok(at(8)-at(12)>1&&at(16)-at(12)>1);
 for(const x of [2,8,10,12,14,16])assert.ok(Math.abs(at(x)-at(-x))<.001);
});

test('mirrored tapered lines can grow directly from a body and combine with an impression',()=>{
 const arm=stamp('line',{points:[[14,0,34],[22,2,40],[32,4,36]]},{mirror:true,radius:5,depth:5});
 const out=apply(stamp('sphere'),arm);
 valid(out);
 assert.ok(min(out,0)<-33&&max(out,0)>33);
 const field=formField(arm);
 assert.ok(field.distance(14,0,34)<-4.9);
 assert.ok(field.distance(32,4,36)>-2.6);
 const base=apply(stamp('sphere'));
 assert.throws(()=>apply(stamp('sphere',{point:[90,0,40]})),/離れた|接続/);
 assert.deepEqual(apply(stamp('sphere')).vertices,base.vertices);
});

test('puffed outline preserves concavities, local frame and dimensions through resize',()=>{
 const loop=[[-18,-11],[18,-11],[18,13],[6,13],[6,2],[-6,2],[-6,13],[-18,13]];
 const pillow=stamp('pillow',{point:[3,0,8],loop}),s={...empty,pillow};
 const a=organicSurface(s);valid(a);
 assert.equal(ray(a,3.1,8),null);
 assert.ok(ray(a,14,8));
 assert.deepEqual(guidedOrigin(s),['ink','pillow']);
 const reflected=formField(mirroredForm({},pillow));
 assert.ok(reflected.distance(-14,8,8)<0);
 assert.ok(reflected.distance(-3,8,8)>0);
 resizeOrganic(s,1.5);
 assert.equal(s.pillow.depth,18);
 assert.equal(s.pillow.path[0][2],12);
 assert.deepEqual(s.pillow.path[0].slice(3),[0,0,1]);
 assert.deepEqual(s.pillow.right,[1,0,0]);
 const b=organicSurface(s);
 assert.ok(Math.abs((max(b)-min(b))-18)<1);
 assert.ok(Math.abs(massProperties(b).volume/massProperties(a).volume-1.5**3)<.05);
});

const pull={brush:'grab',radius:12,path:[[0,0,40,0,0,1]],delta:[4,0,16],strength:.8,adaptive:true};
test('stretch refinement is local, optional and keeps a reference for the partial restore brush',()=>{
 const preview=(...surface)=>organicSurface({...ball,type:'organicPreview',surface});
 const original=organicSurface(ball),a=preview(pull),off=preview({...pull,adaptive:false});
 valid(a);
 assert.ok(a.finish.stretched>0);
 assert.equal(off.triangles.length,original.triangles.length);
 assert.equal(a.rest.length,a.vertices.length);
 assert.ok(Math.min(...axis({vertices:a.rest.slice(original.vertices.length)},2))>20);
 const i=a.vertices.indexOf(max(a));
 const back={brush:'restore',path:[[...a.vertices.slice(i-2,i+1),0,0,1]],radius:22,strength:1};
 const b=preview(pull,back);valid(b);
 assert.ok(max(b)<max(a)-1);
 assert.equal(min(a),min(b));
 const saved=apply(pull,back);
 assert.deepEqual(saved.vertices,b.vertices);
 assert.equal(saved.rest,undefined);
 const fresh=apply(back);
 assert.deepEqual(fresh.vertices,original.vertices);
 assert.ok(fresh.finish.unchanged);
});

test('bend and material edits interleave; reference coordinates survive the change in topology',()=>{
 const add=stamp('sphere'),bend={...pull,brush:'bend',path:[[0,0,48,0,0,1]],delta:[9,0,0]};
 const a=apply(add,bend);
 assert.ok(a.finish.unchanged===0);
 assert.notDeepEqual(a.vertices,apply(add).vertices);
 const cut=stamp('cylinder',{point:[-16,0,32]},{subtract:true,radius:5});
 const s={...ball,type:'organicPreview',surface:[add,bend,cut]};
 const b=organicSurface(s);
 valid(b);
 assert.equal(b.rest.length,b.vertices.length);
 assert.ok(b.rest.some((x,i)=>Math.abs(x-b.vertices[i])>1));
 assert.equal(b.finish.forms,2);
 const copy=JSON.parse(JSON.stringify(s));
 apply(pull);
 assert.deepEqual(organicSurface(copy).vertices,b.vertices);
});

test('invalid tool dimensions, degenerate lines, crossing outlines and bad axes are rejected',()=>{
 assert.throws(()=>stamp('line',{points:[[0,0,10],[0,0,10]]}));
 assert.throws(()=>stamp('pillow',{loop:[[0,0],[3,3],[0,3],[3,0]]}));
 assert.throws(()=>stamp('sphere',{},{through:true,subtract:true}));
 assert.throws(()=>stamp('box',{},{depth:NaN}));
 assert.throws(()=>checkForm({...stamp('box'),right:[0,0,1]}));
 assert.throws(()=>apply({...pull,adaptive:'no'}));
});

const item=g=>({name:'sample',vertices:g.attributes.position.array,triangles:g.index.array});
test('external meshes are selected independently, welded, centered and editable without changing the source',async()=>{
 const g=new BoxGeometry(30,25,20).translate(40,50,12);
 const parts=organicFileParts({items:[item(g),item(new BoxGeometry(25,20,.9))]});
 assert.equal(parts.length,2);
 const meshSource=await prepareOrganicPart(parts[0],'3MF'),s={...empty,meshSource};
 const base=organicSurface(s);
 assert.equal(meshSource.triangles.length,36);
 assert.equal(meshSource.vertices.length,24);
 assert.equal(min(base),0);
 assert.equal(max(base),20);
 assert.equal(max(base,0),15);
 assert.ok(base.triangles.length/3>1100);
 assert.deepEqual(guidedOrigin(s),['solid','']);
 const modified=organicSurface({...s,surface:[{...pull,path:[[0,0,20,0,0,1]]}]});
 valid(modified);assert.ok(max(modified)>21);
 resizeOrganic(s,1.5);
 assert.equal(max(organicSurface(s)),30);
 assert.equal(g.attributes.position.getX(0),55);
 const thin=organicSurface({...empty,meshSource:await prepareOrganicPart(parts[1],'STL')});
 const report=printReview(thin,'wall',{wall:1.2});
 assert.ok(report.faces.length&&Math.abs(report.min-.9)<.001);
 assert.equal(printReview(thin,'wall',{wall:.6}).faces.length,0);
});

test('STL triangle soup is read as a solid; invalid, open and tampered data are rejected',async()=>{
 const box=item(new BoxGeometry(6,5,4));
 const bytes=new ArrayBuffer(84+50*12),data=new DataView(bytes);
 data.setUint32(80,12,true);
 for(let i=0;i<12;i++)for(let j=0;j<9;j++){
  const index=box.triangles[3*i+Math.floor(j/3)];
  data.setFloat32(84+50*i+12+4*j,box.vertices[index*3+j%3],true);
 }
 const [part]=organicFileParts({name:'sample.stl',stl:bytes});
 const meshSource=await prepareOrganicPart(part,'STL');
 assert.equal(meshSource.before,12);
 valid(organicSurface({...empty,meshSource}));
 const bad=structuredClone(meshSource);bad.triangles[4]=100;
 assert.throws(()=>organicSurface({...empty,meshSource:bad}));
 const open=organicFileParts({items:[{...box,triangles:box.triangles.slice(6)}]});
 await assert.rejects(prepareOrganicPart(open[0],'mesh'));
 assert.throws(()=>organicFileParts({items:[{...box,triangles:[0,1,100]}]}));
});

test('dense imported geometry leaves headroom for brush refinement',async()=>{
 const [part]=organicFileParts({items:[item(new SphereGeometry(30,144,96))]});
 const meshSource=await prepareOrganicPart(part,'3MF');
 assert.ok(meshSource.simplified);
 assert.equal(meshSource.before,27360);
 assert.ok(meshSource.triangles.length/3<=8000);
 valid(organicSurface({...empty,meshSource}));
});
