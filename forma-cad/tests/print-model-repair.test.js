import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry} from 'three';
import {repairPrintModel} from '../src/print-model-repair.js';
import {printRepairFeature,printRepairColors} from '../src/print-repair-copy.js';
import {stitchCollinearSeams} from '../src/print-collinear-seams.js';
import {inspectStlMesh} from '../src/stl-mesh-health.js';
import {prepareColor3mfParts,packColor3mf} from '../src/color-3mf.js';
import {unzipSync,strFromU8} from 'three/addons/libs/fflate.module.js';
function box(id,x,size,color){
 const g=new BoxGeometry(size,size,size);g.translate(x,0,0);
 const result={id,name:id,color,vertices:Array.from(g.attributes.position.array),triangles:Array.from(g.index.array)};g.dispose();return result;
}
test('a partly embedded eye is part of the head and retains its exterior filament',async()=>{
 const bodies=[box('head',0,8,'#73923d'),box('eye',4,2,'#161815')],before=JSON.stringify(bodies);
 const r=await repairPrintModel(bodies);assert.equal(r.components,1);assert.equal(r.volume,516);
 assert.deepEqual(new Set(r.part.colors),new Set(bodies.map(p=>p.color)));
 const feature=printRepairFeature(r,['head','eye'],'印刷用','merged');assert.deepEqual(feature.remove,['head','eye']);assert.equal(feature.outputs.length,1);assert.equal(feature.bodyFaceColors.merged.length,1);
 const [checked]=await prepareColor3mfParts([{...r.part,id:'merged',name:'head and eye'}]);
 const {data}=packColor3mf([checked],{bambuA1Mini:true});const z=unzipSync(data),model=strFromU8(z['3D/3dmodel.model']);
 assert.equal((model.match(/<mesh>/g)||[]).length,1);assert.equal((model.match(/<item /g)||[]).length,1);assert.match(model,/paint_color=/);
 assert.equal(JSON.stringify(bodies),before);
});
test('a real gap and a fully enclosed cavity survive a print repair',async()=>{
 const part=box('outer',0,8,'#667744'),inner=box('inner',0,4,'#667744');
 const offset=part.vertices.length/3;part.vertices.push(...inner.vertices);
 for(let i=0;i<inner.triangles.length;i+=3)part.triangles.push(offset+inner.triangles[i],offset+inner.triangles[i+2],offset+inner.triangles[i+1]);
 const r=await repairPrintModel([part,box('loose',5.1,2,'#aaaaaa')]);
 assert.equal(r.components,2);assert.ok(Math.abs(r.volume-(512-64+8))<1e-5);
});
test('a collapsed collinear triangle stitches the existing boundary without changing paint or volume',()=>{
 const vertices=[0,0,0, 2,0,0, 0,2,0, 0,0,2, 1,0,0],t=[0,2,4,4,2,1, 0,1,3, 0,3,2, 1,2,3],slots=[3,3,6,1,2];
 assert.equal(inspectStlMesh({vertices,triangles:t}).ok,false);
 assert.equal(stitchCollinearSeams(vertices,t,slots,[0,4,1]),1);
 assert.equal(slots.at(-1),6);assert.equal(inspectStlMesh({vertices,triangles:t}).ok,true);
});
test('the four filament palette preserves the darkest pupil and monochrome retains all geometry',async()=>{
 const parts=Array.from({length:6},(_,i)=>box(String(i),i*4,5,['#808f44','#71843d','#9aa34a','#222222','#ddddbc','#a8a08d'][i]));
 const {part}=await repairPrintModel(parts);const four=printRepairColors(part,'four'),single=printRepairColors(part,'single');
 assert.equal(four.count,4);assert(four.part.colors.includes('#222222'));assert(four.part.colors.includes('#ddddbc'));
 assert.equal(single.part.colors,null);assert.equal(single.part.triangles,part.triangles);assert.equal(printRepairColors(part,'original').part,part);
});
test('a missing or unusable body aborts the whole repair and identifies the part',async()=>{
 const b=box('broken eye',0,3,'#444444');b.triangles=[1,2,1000];await assert.rejects(()=>repairPrintModel([box('head',0,8,'#888888'),b]),/broken eye/);
});
