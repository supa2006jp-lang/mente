import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {geometryIssue,legalValue,purposes,categoryFor} from '../src/command-aid-settings.js';
import {dimensionKind,dimensionUnit,illustration} from '../src/command-aid-diagrams.js';
import {highlightDimensions} from '../src/command-aid-preview.js';
import {checkRidgeFit} from '../src/snap-lid-ridge.js';
import {hingeDimensions} from '../src/offset-hinge-section.js';
import {ratchetDimensions} from '../src/ratchet-settings.js';

const snap={bodyWall:4.2,lidWall:2.4,ridge:.4,floor:2.4,insertion:4,clearance:.25};
test('Purpose presets preserve targets, satisfy the kernel and increase actual retention',()=>{
 const strengths=purposes['snap-lid-dialog'].map(([,settings])=>{
  const input={...snap,...settings};
  assert.equal(geometryIssue('snap-lid-dialog',input),null);
  return checkRidgeFit(input).retention;
 });
 assert(strengths.every((v,i)=>v>0&&(i===0||strengths[i-1]<v)));
 for(const [,s]of purposes.offsetHinge)assert.equal(hingeDimensions(s).pinDiameter,s.pinDiameter);
 for(const [,s]of purposes.ratchet)assert.equal(ratchetDimensions({...s,pawlSide:'inside'}).teeth,s.teeth);
 for(const list of Object.values(purposes))for(const [,changes]of list){
  assert(Object.values(changes).every(Number.isFinite));
  assert(!('target' in changes||'operation' in changes||'pose' in changes));
 }
});
test('Geometry fixes follow wall, clearance, pitch and bore constraints and leave input unchanged',()=>{
 const expect=(command,values,key,value)=>{
  const before={...values},result=geometryIssue(command,values);
  assert.equal(result.key,key);assert.equal(result.value,value);
  assert.deepEqual(values,before);assert.equal(geometryIssue(command,{...values,[key]:value}),null);
 };
 expect('snap-lid-dialog',{...snap,bodyWall:2.4},'bodyWall',3.85);
 expect('snap-lid-dialog',{...snap,ridge:.2},'ridge',.4);
 expect('offsetHinge',{cover:true,coverLidWall:2.4,coverClearance:.25,coverBodyWall:2.4},'coverBodyWall',3.85);
 expect('offsetHinge',{pinDiameter:2.2,clearance:.6},'pinDiameter',2.96);
 expect('slide-lid-dialog',{wall:1.2,railDepth:1.2,clearance:.25},'wall',2.4);
 expect('pipe',{hollow:'中空',diameter:6,wall:3},'wall',1.5);
 assert.equal(geometryIssue('pipe',{hollow:'中実',diameter:6,wall:3}),null);
 expect('coil',{wire:3,pitch:2},'pitch',3.2);
 expect('hole-panel',{diameter:6,counterbore:true,'counterbore-diameter':6},'counterbore-diameter',8);
 assert.equal(geometryIssue('snap-lid-dialog',{...snap,lockRetention:true,ridge:.2}),null);
});
test('Numeric candidates respect step base and avoid rounding required thickness down',()=>{
 const field={min:'0.05',max:'4',step:'0.05'};
 assert.equal(legalValue(3.8500000000000005,field,'ceil'),3.85);
 assert.equal(legalValue(3.851,field,'ceil'),3.9);
 assert.equal(legalValue(-10,field),.05);
 assert.equal(legalValue(7,{min:'1',max:'6',step:'2'}),5);
 assert.equal(legalValue(NaN,field),null);
});
test('Dimension glyphs, units and detail categories are distinct',()=>{
 for(const [key,kind]of Object.entries({pinDiameter:'pin',clearance:'clearance',bodyWall:'wall',ridge:'ridge',diameter:'diameter',depth:'depth',angle:'angle',teeth:'count',layerHeight:'layer'})){
  assert.equal(dimensionKind('offsetHinge',key),kind);
  assert.match(illustration(kind).svg,/path d=/);
 }
 assert.equal(dimensionUnit('count','列数'),'');
 assert.equal(dimensionUnit('angle','角度'),'°');
 assert.deepEqual(['width','pinDiameter','仕上げ','試し刷り'].map(categoryFor),[0,1,2,3]);
});
test('Only pin triangles of the current preview are highlighted, including after rebuild and pose changes',()=>{
 const scene=new THREE.Scene(),root={id:'part-workshop-dialog'};
 const helper=highlightDimensions({scene,getPreview:()=>null});
 const make=()=>{
  const body=new THREE.Group();
  body.userData.commandAid={command:'offsetHinge',analysis:{axis:[1,0,0],pivot:[8,4,0],totalLength:10,pinDiameter:4,outerDiameter:9}};
  const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([
   7,6,0,9,6,0,9,4,2, 7,1,0,9,7,0,9,4,4
  ],3));
  body.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial()));scene.add(body);return body;
 };
 const update=()=>helper.update('offsetHinge','pinDiameter',{},root);
 const first=make();let disposed=0;
 first.children[0].geometry.addEventListener('dispose',()=>disposed++);
 assert.equal(update(),'ヒンジ軸');
 const highlight=scene.children[1].children[0];
 assert.equal(highlight.geometry.index.count,3);
 assert.equal(first.children[0].geometry.index,null);
 first.position.set(3,2,1);update();
 assert.deepEqual(highlight.matrix.elements.slice(12,15),[3,2,1]);
 scene.remove(first);assert.equal(update(),'');assert.equal(scene.children.length,0);
 make();assert.equal(update(),'ヒンジ軸');assert.equal(scene.children.length,2);
 helper.clear();assert.equal(scene.children.length,1);assert.equal(disposed,0);
});
