import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,BufferGeometry,Float32BufferAttribute,Matrix4,Mesh,MeshStandardMaterial} from 'three';
import {strFromU8,unzipSync} from 'three/addons/libs/fflate.module.js';
import {bodyAppearances,faceColorsByBody} from '../src/body-appearance.js';
import {facePaintReference,prepareBodyPaint,trianglePaintColors} from '../src/body-face-paint.js';
import {color3mfPreviewParts,packColor3mf,prepareColor3mfParts} from '../src/color-3mf.js';
import {colorSurfaceAreas,filamentPalette,remapPartColors} from '../src/filament-palette.js';
import {applyModelPalette,modelColorSources} from '../src/model-four-colors.js';
import {createFourColorSettings} from '../src/four-color-settings.js';
import {colorQrGeometry} from '../src/qr-code-display.js';
import {setVolumeDisplay} from '../src/volume-color-view.js';

function box(id,color,x){
 const g=new BoxGeometry(2,2,2);g.translate(x,0,0);
 const output={id,vertices:Array.from(g.attributes.position.array),triangles:Array.from(g.index.array)};
 return {kind:'cadop',id,name:id,remove:[],outputs:[output],bodyNames:{[id]:id},bodyColors:{[id]:color}};
}
function geometry(o){return new BufferGeometry().setAttribute('position',new Float32BufferAttribute(o.vertices,3)).setIndex(o.triangles);}
test('reserving three reflector colours leaves one filament for every other source, even on a painted face',()=>{
 const inks=['#c83224','#e87726','transparent:#f2cb88'],other=['#171717','#616161','#a8a8a8'];
 const areas=new Map([...inks,...other].map((c,i)=>[c,i<3?1:40+i]));
 const s=createFourColorSettings(areas);
 for(const color of inks)s.pin(color);
 for(const color of inks)assert.equal(s.palette.get(color),color);
 assert.equal(new Set(other.map(c=>s.palette.get(c))).size,1);
 assert.equal(new Set(s.palette.values()).size,4);
 const normal=s.palette.get(other[0]);assert(!inks.includes(normal));
 s.setLimit(2);assert.equal(s.limit,4);
 s.setLimit(3);assert.deepEqual(new Set(s.palette.values()),new Set(inks));
 s.travel(false);assert.equal(s.palette.get(other[0]),normal);
 s.pin(other[0]);s.pin(other[1]);assert.equal(s.lockedSlots.size,4);
 s.setFilament(s.lockedSlots.get(inks[2]),'#000000');s.assign(inks[2],0);
 assert.equal(s.palette.get(inks[2]),inks[2]);assert.equal(s.filaments.length,4);
 s.travel(false);assert.equal(s.lockedSlots.size,3);
 s.unpin(inks[1]);s.travel(false);assert.equal(s.palette.get(inks[1]),inks[1]);
});
test('each brush stroke has its own undo, including overrides, palette edits, reset and redo branching',()=>{
 const s=createFourColorSettings(new Map([['#112233',8],['#aa4400',4]]));
 const automatic=new Map(s.palette);
 s.paint('left',1);s.paint('right',2);s.paint('right',2);s.paint('right',3);
 s.travel(false);assert.equal(s.bodySlots.get('right'),2);
 s.travel(false);assert.deepEqual([...s.bodySlots],[['left',1]]);
 s.travel(true);assert.equal(s.bodySlots.get('right'),2);
 s.paint('left',undefined);assert.equal(s.canRedo,false);s.travel(false);assert.equal(s.bodySlots.get('left'),1);
 s.assign('#aa4400',2);s.setFilament(2,'#bb8866');assert.equal(s.palette.get('#aa4400'),'#bb8866');
 s.pin('#aa4400');assert.equal(s.palette.get('#aa4400'),'#aa4400');
 s.reset();assert.deepEqual(s.palette,automatic);assert.equal(s.bodySlots.size,0);
 s.travel(false);assert.equal(s.lockedSlots.size,1);assert.equal(s.bodySlots.get('right'),2);
 s.travel(false);assert.equal(s.palette.get('#aa4400'),'#bb8866');
 s.travel(true);s.travel(true);assert.equal(s.canRedo,false);assert.equal(s.bodySlots.size,0);
});
function read(features,ids=features.map(f=>f.id)){
 const meshes=new Map(),styles=bodyAppearances(features),faces=faceColorsByBody(features);
 for(const f of features){
  const o=(f.cadResult??f).outputs[0],g=geometry(o),mesh=new Mesh(prepareBodyPaint(g,faces.get(o.id)),new MeshStandardMaterial());
  mesh.userData.bodyAppearance=styles.get(o.id);if(o.materialParts)setVolumeDisplay(mesh,o.materialParts);
  meshes.set(o.id,mesh);
 }
 return modelColorSources(features,meshes,ids,id=>id);
}
test('one palette is shared by separate bodies and painted faces, preserving the mesh and editable face references',async()=>{
 const colors=['#28753b','#51894e','#718960','#282121','#efedcc','#945c48'];
 const features=colors.map((color,i)=>box('part'+i,color,i*5)),f=features[0],g=geometry(f.outputs[0]);
 f.bodyFaceColors={[f.id]:[{...facePaintReference(g,[{start:0,count:6}]),color:'#15231a'}]};
 const before=JSON.stringify(features),source=read(features),areas=colorSurfaceAreas(source.parts),mapping=filamentPalette(areas);
 assert.equal(areas.size,7);assert.equal(new Set(mapping.values()).size,4);
 const changed=applyModelPalette(features,source.bodies,mapping);assert.equal(JSON.stringify(features),before);
 for(const [i,item] of changed.entries()){assert.strictEqual(item.outputs,features[i].outputs);assert.strictEqual(item.bodyNames,features[i].bodyNames);}
 assert.equal(changed[0].bodyFaceColors.part0[0].fingerprint,f.bodyFaceColors.part0[0].fingerprint);
 const parts=read(changed).parts;assert.equal(parts.length,features.length);assert.equal(colorSurfaceAreas(parts).size,4);
 for(const [i,p] of parts.entries()){
  const expected=remapPartColors(source.parts[i],mapping);
  assert.deepEqual(p.colors??p.color,expected.colors??expected.color);
 }
 const prepared=await prepareColor3mfParts(parts),exported=packColor3mf(prepared,{bambuA1Mini:true});
 const files=unzipSync(exported.data),xml=strFromU8(files['3D/3dmodel.model']);
 assert.equal((xml.match(/<mesh>/g)||[]).length,features.length);
 assert.equal(JSON.parse(strFromU8(files['Metadata/project_settings.config'])).filament_colour.length,4);
});
test('only selected bodies change, and existing one to four colour models keep their exact colour choices',()=>{
 const fs=[box('a','#224433',0),box('b','#cdcdcd',6)],{bodies,parts}=read(fs,['a']);
 assert.strictEqual(applyModelPalette(fs,bodies,filamentPalette(colorSurfaceAreas(parts))),fs);
 const converted=applyModelPalette(fs,bodies,new Map([['#224433','#333333']]));
 assert.strictEqual(converted[1],fs[1]);assert.equal(converted[0].bodyColors.a,'#333333');
 const areas=colorSurfaceAreas([{...parts[0],color:'#EEEEEE'},{...parts[0],color:'#eeeeee'},{...parts[0],color:'transparent:#eeeeee'}]);
 assert.equal(areas.size,2);assert.deepEqual([...filamentPalette(areas)].map(([a,b])=>a===b),[true,true]);
});
test('painting one of two same-coloured bodies overrides its faces and retains both meshes',()=>{
 const body=box('body','#224433',0),other=box('other','#224433',8);
 body.bodyFaceColors={body:[{...facePaintReference(geometry(body.outputs[0]),[{start:0,count:6}]),color:'#ff5533'}]};
 const original=[body,other],source=read(original),palette=filamentPalette(colorSurfaceAreas(source.parts));
 const edits=new Map([['body','#4466ee']]);
 const next=applyModelPalette(original,source.bodies,palette,edits);
 assert.strictEqual(next[1],other);assert.strictEqual(next[0].outputs,body.outputs);
 assert.equal(next[0].bodyFaceColors.body[0].color,'#4466ee');
 assert.deepEqual(read(next).parts.map(p=>[p.color,p.colors]),[['#4466ee',null],['#224433',null]]);
 assert.equal(body.bodyFaceColors.body[0].color,'#ff5533');
});
test('a painted original body keeps its own colour after print repair joins two source ranges',()=>{
 const original=box('joined','#334433',0).outputs[0];
 const color='#334433',ranges=[{id:'a',start:0,count:6,color},{id:'b',start:6,count:6,color}];
 for(const colors of [null,Array(12).fill(color).map((c,i)=>i===7?'#aabb00':c)]){
  const part={...original,color,sourceRanges:ranges,colors},palette=new Map([[color,'#445544'],['#aabb00','#ffee00']]);
  const painted=remapPartColors(part,palette,new Map([['a','#cc3322']]));
  assert.strictEqual(painted.triangles,part.triangles);
  assert.deepEqual(painted.colors,Array.from({length:12},(_,i)=>i<6?'#cc3322':colors&&i===7?'#ffee00':'#445544'));
  const preview=color3mfPreviewParts([painted]);assert.deepEqual(preview.map(p=>p.id),['a','b']);assert.equal(preview[0].color,'#cc3322');
  const exported=unzipSync(packColor3mf([painted],{bambuA1Mini:true}).data);
  assert.equal(JSON.parse(strFromU8(exported['Metadata/project_settings.config'])).filament_colour.length,colors?3:2);
 }
});
test('a material body keeps its two native volumes and the surface paint projected onto them',()=>{
 const f=box('body','#ffffff',0),o=f.outputs[0];delete f.bodyColors;
 const region=color=>({...o,color,brep:'native region',painted:true});
 o.materialParts=[region('#bb6600'),region('#dd9944')];o.brep='native body';
 f.bodyFaceColors={body:[{...facePaintReference(geometry(o),[{start:0,count:6}]),color:'#cc0033'}]};
 const wrapper={kind:'extrusion',id:'body',cadResult:{outputs:[o],remove:[]},bodyFaceColors:f.bodyFaceColors};
 const before=[wrapper],{bodies,parts}=read(before);assert(parts.every(p=>p.colors.includes('#cc0033')));
 const mapping=new Map([['#bb6600','#994411'],['#dd9944','#dedeaa'],['#cc0033','#771133']]);
 const out=applyModelPalette(before,bodies,mapping),after=out[0].cadResult.outputs[0];
 assert.equal(out[0].bodyColors,undefined);assert.equal(after.brep,'native body');
 assert.deepEqual(after.materialParts.map(p=>p.color),['#994411','#dedeaa']);
 assert.strictEqual(after.materialParts[0].vertices,o.materialParts[0].vertices);
 assert(read(out).parts.every(p=>p.colors.includes('#771133')));assert.equal(o.materialParts[0].color,'#bb6600');
 const byBody=applyModelPalette(before,bodies,new Map(),new Map([['body','#2468ac']]));
 assert.equal(byBody[0].cadResult.outputs[0].materialParts.length,2);
 assert(read(byBody).parts.every(p=>p.color==='#2468ac'&&(!p.colors||p.colors.every(c=>c==='#2468ac'))));
});
test('changing generated QR colours records ordinary face paint and keeps manual face overrides',()=>{
 const f=box('badge','#222222',0),g=geometry(f.outputs[0]);g.translate(0,0,1);
 const displays=[{layout:{size:4,pitch:4,quiet:0,matrix:[[true]]},matrix:new Matrix4(),text:'QR'}];
 const qr=()=>colorQrGeometry(g,displays);
 const source=qr(),manual={...facePaintReference(source,[{start:0,count:3}]),color:'#112244'};
 f.bodyFaceColors={badge:[manual]};const painted=prepareBodyPaint(source,[manual]);
 const map=new Map([['#000000','#164521'],['#ffffff','#ddd188'],['#112244','#112244']]);
 const result=applyModelPalette([f],[{id:'badge',base:'#222222',geometry:painted}],map);
 const original=trianglePaintColors(painted,'#222222'),updated=trianglePaintColors(prepareBodyPaint(qr(),result[0].bodyFaceColors.badge),'#222222');
 assert(original.includes('#000000')&&original.includes('#ffffff'));assert.deepEqual(updated,original.map(c=>map.get(c)??c));
 assert.strictEqual(result[0].bodyFaceColors.badge.at(-1),manual);
 const uniform=applyModelPalette([f],[{id:'badge',base:'#222222',geometry:painted}],new Map(),new Map([['badge','#bc1234']]))[0];
 assert(trianglePaintColors(prepareBodyPaint(qr(),uniform.bodyFaceColors.badge),uniform.bodyColors.badge).every(c=>c==='#bc1234'));
});
