import test from 'node:test';
import assert from 'node:assert/strict';
import {unzipSync,strFromU8} from 'three/addons/libs/fflate.module.js';
import {readPrintProfile,defaultPrintProfile,restoreProjectSession,projectSessionFields} from '../src/project-session.js';
import {measureProjectSize} from '../src/project-size.js';
import {searchCommands} from '../src/workspace-hub.js';
import {planPrintPlates,movePrintPlacement,printPlacementMatrix} from '../src/print-layout.js';
import {packColor3mf} from '../src/color-3mf.js';
test('capacity is exact UTF-8 bytes including Japanese text, attachments and history',async()=>{
 const document={format:'forma-cad',features:[{name:'猫😺',id:'cat',outputs:[]}],chatWorkspace:{versions:[{name:'初版'}],design:{references:['画像']}}};
 const r=await measureProjectSize(document);assert.equal(r.bytes,Buffer.byteLength(JSON.stringify(document)));assert(r.historyBytes>2);
 await assert.rejects(measureProjectSize(document,{current:()=>false}),{name:'AbortError'});
});
test('public save retains chat workspace and project profile; command aliases find intended tools',()=>{
 const p=readPrintProfile({...defaultPrintProfile(),bed:[250,200,300]});restoreProjectSession({printProfile:p,chatHistory:{version:1},chatWorkspace:{versions:[],printSettings:{notes:'test'}}});
 const fields=projectSessionFields(null);assert.deepEqual(fields.printProfile.bed,[250,200,300]);assert.equal(fields.chatWorkspace.printSettings.notes,'test');assert.deepEqual(fields.chatHistory,{version:1});assert.equal(fields.chatWorkspace,projectSessionFields(null).chatWorkspace);
 assert.throws(()=>readPrintProfile({nozzleDiameter:NaN}));
 assert.equal(searchCommands([{name:'フィレット',category:'立体編集'}],'丸める').length,1);
 assert.equal(searchCommands([{name:'押し出し',category:'立体編集'}],'穴開け').length,1);
 const hinge={name:'ヒンジ接合',category:'組立'};
 for(const query of ['ヒンジ接合','オフセットヒンジ'])
  assert.deepEqual(searchCommands([hinge,{name:'円柱ヒンジ蓋',category:'組立'}],query,'組立'),[hinge]);
});
test('rectangular build volume handles rotated parts, saved positions and export coordinates',()=>{
 const items=[{id:'wide',min:[0,0,0],max:[190,240,20]}],bed=[250,200,300];
 const plate=planPrintPlates(items,{targets:['wide'],bed,margin:2,gap:3}).plates[0];
 assert.equal(plate.placements[0].rotation,90);assert.deepEqual(plate.bed,bed);
 assert.equal(movePrintPlacement(plate,'wide',100,0),null);
 assert.equal(printPlacementMatrix({...plate.placements[0],translation:[0,0,0],pivot:[0,0,0],rotation:0},{plateCoordinates:true}).elements[12],125);
 assert.throws(()=>planPrintPlates([{id:'tall',min:[0,0,0],max:[10,10,301]}],{targets:['tall'],bed}),/高さ300/);
});
test('3MF preserves profile and selects real PETG/0.6 settings instead of relabeling PLA',()=>{
 const p=defaultPrintProfile(),part={name:'part',color:'#223344',vertices:[0,0,0,1,0,0,0,1,0,0,0,1],triangles:[0,2,1,0,1,3,0,3,2,1,2,3]};
 const files=unzipSync(packColor3mf([part],{bambuA1Mini:true,printProfile:p}).data),config=JSON.parse(strFromU8(files['Metadata/project_settings.config']));
 assert.deepEqual(config.nozzle_diameter,['0.6']);assert.deepEqual(config.filament_type,['PETG']);assert.equal(config.layer_height,'0.24');assert(Number(config.nozzle_temperature[0])>=240);assert.deepEqual(JSON.parse(strFromU8(files['Metadata/forma_print_profile.json'])),p);
 assert.throws(()=>packColor3mf([part],{bambuA1Mini:true,printProfile:{...p,material:'TPU'}}),/3MF/);
});
