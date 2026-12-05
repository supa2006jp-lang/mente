import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,Mesh,Vector3} from 'three';
import {brushStroke,mirrorBrushHit,namedMirrorPlane,refinedPrintSources} from '../src/four-color-brush.js';
import {createPaintSpatialIndex} from '../src/four-color-spatial.js';
import {paintedRegionFaces} from '../src/four-color-regions.js';
import {fourColorPrintPart} from '../src/filament-palette.js';
import {color3mfPreviewParts,colorMeshSnapshot} from '../src/color-3mf.js';
import {inspectIndexed3mfMesh} from '../src/print-support-3mf-mesh.js';
import {applyModelPalette,modelColorSources} from '../src/model-four-colors.js';
import {prepareBodyPaint} from '../src/body-face-paint.js';
import {encodeProjectDocument,decodeProjectDocument} from '../src/project-codec.js';
import {printLayerBoards} from '../src/four-color-layers.js';
import {layerMasks,layerChanges,tryBodyColor} from '../src/four-color-layer-compare.js';

const gray='#777777',blue='#1646a9',red='#cc1122',inks=[gray,blue,red,'#ffffff'];
function box(id,x=0){
 const geometry=new BoxGeometry(20,14,6);geometry.translate(x,0,3);const mesh=new Mesh(geometry);mesh.userData.bodyAppearance={customColor:true,color:gray};
 return {geometry,mesh,src:{...colorMeshSnapshot(mesh,id),id}};
}
const hit=(i,x,y)=>({index:i,point:new Vector3(x,y,6),normal:new Vector3(0,0,1)});
const stamp=(parts,hits,r)=>brushStroke(parts,createPaintSpatialIndex(parts),hits,r);
function paint(parts,strokes){
 const regions=new Map(strokes.flatMap(([s,tool,slot])=>s.areas.map(area=>[{...area,tool},slot])));
 return {...paintedRegionFaces(parts,regions,4),refinedSources:refinedPrintSources(parts),filaments:inks,filamentOrder:inks,
  palette:new Map([[gray,gray]]),sourceSlots:new Map([[gray,0]]),bodyColors:new Map(),bodySlots:new Map()};
}
function area(part,color){
 let sum=0;const p=part.vertices,t=part.triangles;
 for(let i=0;i<t.length;i+=3)if(part.colors?.[i/3]===color){
  const [a,b,c]=t.slice(i,i+3).map(ix=>new Vector3().fromArray(p,3*ix));
  assert(Math.abs(a.z-6)<1e-5);sum+=b.sub(a).cross(c.sub(a)).length()/2;
 }
 return sum;
}
test('a real-mm dot crosses a large face seam, remains watertight and erases only its centre',async()=>{
 const {geometry,mesh,src}=box('a'),initial=color3mfPreviewParts([src],{rawColors:true});
 const first=stamp(initial,[hit(0,0,0)],1),second=stamp(first.parts,[hit(0,0,0)],.44);
 const p=paint(second.parts,[[first,'brush',1],[second,'erase',0]]),output=fourColorPrintPart(src,p,0);
 assert(!inspectIndexed3mfMesh(output).error);
 assert(Math.abs(area(output,blue)-Math.PI*(1-.44**2))<.18);
 const justDot=fourColorPrintPart(src,paint(second.parts,[[first,'brush',1]]),0);
 assert(Math.abs(area(justDot,blue)-Math.PI)<.18);
 const fs=[{kind:'cadop',id:'build',remove:[],outputs:[{id:'a',vertices:src.vertices,triangles:src.triangles}],bodyColors:{a:gray}}];
 const models=modelColorSources(fs,new Map([['a',mesh]]),['a'],id=>id);
 const changed=applyModelPalette(fs,models.bodies,p.palette,p.bodyColors,p.partPaint,inks,p.refinedSources);
 assert.equal(changed[0].outputs,fs[0].outputs);
 const doc={format:'forma-cad',units:'mm',version:1,features:changed},decoded=await decodeProjectDocument((await encodeProjectDocument(doc,{compress:true})).text);
 const rebuild=prepareBodyPaint(geometry,decoded.document.features[0].bodyFaceColors.a),restored=new Mesh(rebuild);restored.userData.bodyAppearance=mesh.userData.bodyAppearance;
 assert(Math.abs(area(colorMeshSnapshot(restored,'a'),blue)-area(output,blue))<1e-7);
});
test('a reflected brush lands on its matching surface and ignores isolated or opposite-facing parts',()=>{
 const a=box('left',-16),b=box('right',16),parts=color3mfPreviewParts([a.src,b.src],{rawColors:true}),s=createPaintSpatialIndex(parts),p=hit(0,-15,.7);
 const matching=mirrorBrushHit(s,p,0,0,.2);
 assert.equal(matching.index,1);assert(Math.abs(matching.point.x-15)<1e-10);
 assert.equal(mirrorBrushHit(s,p,0,30,.2),undefined);
 const stroke=brushStroke(parts,s,[p,matching],.8),state=paint(stroke.parts,[[stroke,'brush',2]]);
 for(const [i,src] of [a.src,b.src].entries())assert(Math.abs(area(fourColorPrintPart(src,state,i),red)-Math.PI*.8**2)<.13);
});
test('repaired colour ranges share split edges and keep their physical slots',()=>{
 const {src}=box('joined');src.sourceRanges=[{id:'a',start:0,count:9,color:gray},{id:'b',start:9,count:3,color:gray}];
 const parts=color3mfPreviewParts([src],{rawColors:true}),stroke=stamp(parts,[hit(0,0,0)],1),state=paint(stroke.parts,[[stroke,'brush',1]]);
 const output=fourColorPrintPart(src,state,0);
 assert(!inspectIndexed3mfMesh(output).error);assert.deepEqual(output.sourceRanges.map(r=>r.id),['a','b']);
 assert(output.sourceRanges[1].start>9);assert(area(output,blue)>1);
 assert(output.faceFilamentSlots.includes(1));
});
test('left and right part names determine the local plane of a turned head',()=>{
 const shape=(id,y)=>{const g=new BoxGeometry(4,2,4);g.translate(0,y,3);g.rotateZ(.32);g.translate(7,2,0);
  return {id,color:gray,vertices:[...g.attributes.position.array],triangles:[...g.index.array]};};
 const parts=color3mfPreviewParts([shape('a',9),shape('b',-9)],{rawColors:true}),spatial=createPaintSpatialIndex(parts);
 const layout=namedMirrorPlane(spatial,new Map([['a','右の瞳'],['b','左の瞳']]),0),pair=layout.opposites.get('a');
 const pt=new Vector3(1.1,9,5).applyAxisAngle(new Vector3(0,0,1),.32).add(new Vector3(7,2,0));
 const other=mirrorBrushHit(spatial,{id:'a',index:0,point:pt,normal:new Vector3(0,0,1)},pair.normal,pair.offset,.1,pair.id);
 assert.equal(other.id,'b');assert.equal(layout.axis,1);
});
test('a hypothetical recolour counts layers exactly once per plate and does not edit the draft',()=>{
 const parts=[-18,18,50,80].map((x,i)=>({...box('p'+i,x).src,color:inks[i]})),rows=color3mfPreviewParts(parts,{rawColors:true});
 const state={filaments:inks,bodySlots:new Map(),faceSlots:new Map(),sourceSlots:new Map(inks.map((c,i)=>[c,i]))};
 const board=printLayerBoards(createPaintSpatialIndex(rows),{scale:1})[0],before=layerMasks(board,state);
 const trial=tryBodyColor(state,board,'p3',0),after=layerMasks(board,trial),result=layerChanges(before,after);
 assert.equal(result.countsBefore[4],board.count);assert.equal(result.countsAfter[3],board.count);
 assert.deepEqual(result.changes,[{start:1,end:board.count,before:15,after:7}]);assert.equal(state.bodySlots.size,0);
});
test('a freehand mark retains independent material volumes and the native solid',()=>{
 const a=box('assembly'),b=box('b',30),original={kind:'cadop',id:'owner',remove:[],outputs:[{...a.src,brep:'fused',
  materialParts:[{...a.src,brep:'first',color:gray},{...b.src,brep:'second',color:red}]}]};
 const read=fs=>modelColorSources(fs,new Map([['assembly',a.mesh]]),['assembly'],id=>id);
 const source=read([original]),parts=color3mfPreviewParts(source.parts,{rawColors:true});
 const first=stamp(parts,[hit(0,0,0)],1),state=paint(first.parts,[[first,'brush',1]]);
 const next=applyModelPalette([original],source.bodies,state.palette,state.bodyColors,state.partPaint,inks,state.refinedSources);
 const out=next[0].outputs[0],again=read(next).parts;assert.equal(out.brep,'fused');assert.deepEqual(out.materialParts.map(p=>p.brep),['first','second']);
 assert(Math.abs(area(again[0],blue)-Math.PI)<.18);assert(!inspectIndexed3mfMesh(again[0]).error);assert.equal(again[1].color,red);
});
