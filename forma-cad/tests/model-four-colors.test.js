import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,BufferGeometry,Float32BufferAttribute,Matrix4,Mesh,MeshStandardMaterial} from 'three';
import {strFromU8,unzipSync} from 'three/addons/libs/fflate.module.js';
import {bodyAppearances,faceColorsByBody} from '../src/body-appearance.js';
import {facePaintReference,prepareBodyPaint,trianglePaintColors} from '../src/body-face-paint.js';
import {color3mfPreviewParts,packColor3mf,prepareColor3mfParts} from '../src/color-3mf.js';
import {colorSurfaceAreas,filamentPalette,fourColorPrintPart,remapPartColors} from '../src/filament-palette.js';
import {applyModelPalette,modelColorSources} from '../src/model-four-colors.js';
import {createFourColorSettings} from '../src/four-color-settings.js';
import {packRibPlateFiles} from '../src/rib-layout-export.js';
import {colorQrGeometry} from '../src/qr-code-display.js';
import {setVolumeDisplay} from '../src/volume-color-view.js';
import {encodeProjectDocument,decodeProjectDocument} from '../src/project-codec.js';

function box(id,color,x){
 const g=new BoxGeometry(2,2,2);g.translate(x,0,0);
 const output={id,vertices:Array.from(g.attributes.position.array),triangles:Array.from(g.index.array)};
 return {kind:'cadop',id,name:id,remove:[],outputs:[output],bodyNames:{[id]:id},bodyColors:{[id]:color}};
}
function geometry(o){return new BufferGeometry().setAttribute('position',new Float32BufferAttribute(o.vertices,3)).setIndex(o.triangles);}
test('each saved A1 mini plate carries the same physical spool order',async()=>{
 const order=['#101010','#aabbee','#557733','#ddeeaa'];
 const parts=[1,3].map((slot,index)=>{
  const mesh=box('p'+index,order[slot],0).outputs[0];
  return {...mesh,vertices:mesh.vertices.map((v,i)=>i%3===2?v+1:v),name:mesh.id,color:order[slot],filamentSlot:slot,
   ribPlate:{layoutId:'pair',index,bed:[180,180,180],offset:[0,0,0]}};
 });
 const result=await packRibPlateFiles(parts,{name:'Pair',bambuA1Mini:true,filamentOrder:order});
 const plates=unzipSync(result.data);
 for(const [i,part] of parts.entries()){
  const files=unzipSync(plates['Pair-plate-'+(i+1)+'.3mf']);
  assert.deepEqual(JSON.parse(strFromU8(files['Metadata/project_settings.config'])).filament_colour.map(c=>c.toLowerCase()),order);
  assert(strFromU8(files['3D/3dmodel.model']).includes('pindex="'+part.filamentSlot+'"'));
 }
});
test('batch paint restores each earlier assignment in one undo and branches the redo history',()=>{
 const s=createFourColorSettings(new Map([['#344455',5]]));
 s.paint('right',1);s.paint('other',3);s.paintMany(['right','left','right'],2);s.paintMany(['left','right'],2);
 s.travel(false);assert.deepEqual([...s.bodySlots],[['right',1],['other',3]]);
 s.travel(true);assert.equal(s.bodySlots.get('left'),2);assert.equal(s.bodySlots.get('right'),2);
 s.travel(false);s.paintMany(['left'],0);assert.equal(s.canRedo,false);
});
test('recalled filaments map new source colours to the closest spool, retaining pins and their physical order',()=>{
 const s=createFourColorSettings(new Map([['#e80a02',2],['#010103',10],['#ebebed',8],['#11cc15',2]]));
 const order=['#11cc15','#ffffff','#e80000','#000000'];
 s.pin(order[0]);const before=new Map(s.palette);s.loadFilaments(order);
 assert.deepEqual(s.filaments,order);assert.equal(s.lockedSlots.get(order[0]),0);
 assert.deepEqual([...s.assignments.values()],[2,3,1,0]);
 assert.throws(()=>s.loadFilaments(['#ffffff']),/固定色/);assert.deepEqual(s.filaments,order);
 s.travel(false);assert.deepEqual(s.palette,before);assert.equal(s.hasSpools,false);s.travel(true);assert.deepEqual(s.filaments,order);
});
test('ordered A1 mini filaments keep unused and duplicate slots, even across repaired ranges on the same RGB surface',()=>{
 const part=box('one','#aa2200',0).outputs[0],rgb='#cc4422',order=['#008844',rgb,rgb,'#eeeeee'];
 const original={...part,name:'Joined',color:'#aa2200',sourceRanges:[{id:'left',start:0,count:6,color:'#aa2200'},{id:'right',start:6,count:6,color:'#aa2200'}]};
 const paint={filamentOrder:order,palette:new Map([['#aa2200',rgb]]),sourceSlots:new Map([['#aa2200',1]]),bodyColors:new Map([['right',rgb]]),bodySlots:new Map([['right',2]])};
 const converted=fourColorPrintPart(original,paint);assert.equal(converted.colors,null);assert.deepEqual(converted.faceFilamentSlots,[1,1,1,1,1,1,2,2,2,2,2,2]);
 const output=packColor3mf([converted],{bambuA1Mini:true,filamentOrder:order});assert.equal(output.colorCount,1);
 const files=unzipSync(output.data),xml=strFromU8(files['3D/3dmodel.model']);
 assert.deepEqual(JSON.parse(strFromU8(files['Metadata/project_settings.config'])).filament_colour.map(c=>c.toLowerCase()),order);
 assert.equal((xml.match(/p1="1" p2="1" p3="1" paint_color="8"/g)||[]).length,6);
 assert.equal((xml.match(/p1="2" p2="2" p3="2" paint_color="0C"/g)||[]).length,6);
 assert.match(strFromU8(files['Metadata/model_settings.config']),/key="extruder" value="2"/);
});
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

test('partial paint survives reopening normal and native material bodies including later face edits',async()=>{
 const gray='#787878',red='#cc1100',blue='#0055cc',green='#00aa55';
 const ordinary=box('reflector',gray,0),g=geometry(ordinary.outputs[0]);
 ordinary.bodyFaceColors={reflector:[{...facePaintReference(g,[{start:24,count:12}]),color:red}]};
 const edits=new Map([[0,[{start:8,count:2,slot:1}]]]),source=read([ordinary]);
 const changed=applyModelPalette([ordinary],source.bodies,new Map(),new Map(),edits,[gray,blue]);
 async function reopen(features){
  const saved=await encodeProjectDocument({format:'forma-cad',version:1,units:'mm',features},{compress:true});
  return read((await decodeProjectDocument(saved.text)).document.features).parts;
 }
 const faces=(await reopen(changed))[0].colors;
 assert.deepEqual(faces.slice(8),[blue,blue,red,red]);assert(faces.slice(0,8).every(c=>c===gray));
 const parent=box('reflector',gray,0),o=parent.outputs[0];delete parent.bodyColors;
 o.materialParts=[{...o,brep:'left',color:gray},{...o,brep:'right',color:green}];
 parent.bodyFaceColors=ordinary.bodyFaceColors;
 const parts=read([parent]),result=applyModelPalette([parent],parts.bodies,new Map(),new Map(),edits,[gray,blue]);
 const again=await reopen(result);
 assert.deepEqual(again[0].colors.slice(8),[blue,blue,red,red]);assert.deepEqual(again[1].colors.slice(8),[red,red,red,red]);
 assert.equal(result[0].outputs[0].materialParts[0].brep,'left');
 result[0].bodyFaceColors.reflector=[{...facePaintReference(g,[{start:24,count:3}]),color:green}];
 assert.deepEqual(read(result).parts[0].colors.slice(8),[green,blue,red,red]);
});
