import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry} from 'three';
import {createColorRegions,paintedRegionFaces} from '../src/four-color-regions.js';
import {createFourColorSettings} from '../src/four-color-settings.js';
import {createPaintSpatialIndex} from '../src/four-color-spatial.js';
import {printLayerBoards,layerColorRanges,printLayerSection} from '../src/four-color-layers.js';
import {color3mfPreviewParts} from '../src/color-3mf.js';
import {fourColorPrintPart} from '../src/filament-palette.js';

const inks=['#404040','#3464b4','#ee9911','#22aa66'];
const preview=parts=>color3mfPreviewParts(parts,{rawColors:true});
const paint=()=>({filaments:inks,palette:new Map(),sourceSlots:new Map(inks.map((c,i)=>[c,i])),faceSlots:new Map(),bodySlots:new Map(),revision:0});
function cube(id='cover',x=0,y=0,z=0,w=4,d=4,h=4){
 const g=new BoxGeometry(w,d,h);g.translate(x,y,z+h/2);
 return {id,color:inks[0],vertices:[...g.attributes.position.array],triangles:[...g.index.array]};
}
function panel(id,x,y,w,h,color,z=0){
 return {id,color,vertices:[x,y,z,x+w,y,z,x+w,y+h,z,x,y+h,z],triangles:[0,1,2,0,2,3]};
}
test('creased islands stop on the cube rim, cross reversed coplanar seams and replay overlaps in stroke order',()=>{
 const raw=cube(),parts=preview([raw]),mesh=createColorRegions(parts);
 const top=mesh.regionAt('cover',0,8,45),all=mesh.regionAt('cover',0,8,null);
 assert.deepEqual(top.runs,[{index:0,start:8,count:2}]);assert.equal(all.runs[0].count,12);
 assert.equal(mesh.regionAt('cover',0,8,90).runs[0].count,2);assert.equal(mesh.regionAt('cover',0,9,0).runs[0].count,2);
 const s=createFourColorSettings(new Map([[inks[0],2]]));
 const values=()=>{const p={...paint(),...paintedRegionFaces(parts,s.regionSlots,4)};const out=fourColorPrintPart(raw,p,0);return out.colors??Array(12).fill(out.color);};
 s.paintRegion(top,2);s.paintRegion(all,1);s.paintRegion(top,2);
 assert.deepEqual(values(),Array.from({length:12},(_,i)=>i===8||i===9?inks[2]:inks[1]));
 s.travel(false);assert(values().every(c=>c===inks[1]));s.travel(true);
 s.paintMany(['cover'],0);assert.equal(s.regionSlots.size,0);s.travel(false);assert.equal(values()[8],inks[2]);assert.equal(values()[0],inks[1]);
 const a=panel('strip',0,0,1,1,inks[0]);a.triangles=[0,1,2,0,3,2];
 assert.equal(createColorRegions(preview([a])).regionAt('strip',0,0,15).runs[0].count,2);
 const wedge={id:'fold',color:inks[0],vertices:[0,0,0,1,0,0,0,1,0,0,-1,.5],triangles:[0,1,2,1,0,3]};
 const folded=createColorRegions(preview([wedge]));assert.equal(folded.regionAt('fold',0,0,15).runs[0].count,1);
 assert.equal(folded.regionAt('fold',0,0,30).runs[0].count,2);
});
test('merging uses one final-colour island and only its actual edge or contact neighbours',()=>{
 const parts=preview([panel('badge',0,0,2,.2,inks[1]),panel('badge',2,0,2,.2,inks[2]),panel('badge',0,.2,2,1,inks[0]),
  panel('backing',.5,-.3,1,.4,inks[3]),panel('point',4,.2,1,1,inks[2]),panel('gap',2,-.501,1,.5,inks[2])]);
 const state=paint();state.bodySlots.set('point',2);state.bodySlots.set('gap',2);state.faceSlots.set(1,Int8Array.of(1,1));
 const island=createColorRegions(parts).details('badge',state).find(r=>r.slot===1);
 assert.deepEqual(island.runs,[{index:0,start:0,count:2},{index:1,start:0,count:2}]);assert.deepEqual(island.neighbors,[0]);
 assert.deepEqual(createPaintSpatialIndex(parts).contactSlots(island,state),[0,3]);
 const merged=paintedRegionFaces(parts,new Map([[island,0]]),4);
 assert.deepEqual([...merged.partPaint.keys()],[0,1]);assert.equal(merged.faceSlots.size,2);
});
test('scaled layer colours and contour loops use bed-relative heights, real first layers and both horizontal caps',()=>{
 const raw=cube('case',4,2,10);raw.colors=Array.from({length:12},(_,i)=>i>=10?inks[1]:inks[0]);
 const parts=preview([raw]),spatial=createPaintSpatialIndex(parts),state=paint();
 state.faceSlots.set(0,Int8Array.from({length:12},(_,i)=>i===8||i===9?2:-1));
 const [b]=printLayerBoards(spatial,{layerPlacement:{scale:.5,offset:[80,90,-5]},printProfile:{material:'PETG',nozzleDiameter:.6,layerHeight:.24}});
 assert.equal(b.count,9);assert.equal(b.first,.3);
 assert.deepEqual(layerColorRanges(b,b.entries,state),[[[1,9]],[[1,1]],[[9,9]],[]]);
 const bottom=printLayerSection(spatial,b,b.entries,1,state),middle=printLayerSection(spatial,b,b.entries,5,state),top=printLayerSection(spatial,b,b.entries,9,state);
 assert.deepEqual([...new Set(bottom.surfaces.map(p=>p.slot))],[1]);assert.equal(middle.surfaces.length,0);
 assert.equal(middle.fills[0].loops.length,1);assert.equal(middle.outlines.length,8);
 assert.deepEqual([...new Set(top.surfaces.map(p=>p.slot))],[2]);assert(top.surfaces[0].points.every(([x,y])=>x>=81&&x<=83&&y>=90&&y<=92));
 const full=printLayerBoards(spatial,{placement:{scale:1,offset:[0,0,-10]},printProfile:{material:'PLA',nozzleDiameter:.4,layerHeight:.2}})[0];
 assert.equal(full.first,.2);assert.equal(full.count,20);assert.deepEqual(layerColorRanges(full,full.entries,state)[2],[[20,20]]);
});
test('plates use their own Z origin and profile, and surfaces on a shared layer boundary appear on the material side',()=>{
 const low=panel('upper skin',0,0,1,1,inks[0],5.3),high=panel('lower skin',0,0,1,1,inks[1],5.3);
 high.triangles=[0,2,1,0,3,2];const tip=panel('tiny',0,0,1,1,inks[2],5.31);tip.vertices[2]=5.32;
 const cap=panel('lid',0,0,1,1,inks[2],6);
 for(const p of [low,high,tip,cap])p.ribPlate={layoutId:'print',index:0,offset:[0,0,5],bed:[180,180,180],profile:{material:'PETG',nozzleDiameter:.6,layerHeight:.24}};
 const spare=cube('other',4,2,50,1,1,1);spare.ribPlate={...cap.ribPlate,index:1,offset:[0,0,50],profile:{material:'PLA',nozzleDiameter:.4,layerHeight:.2}};
 const spatial=createPaintSpatialIndex(preview([low,high,tip,cap,spare])),[a,b]=printLayerBoards(spatial),s=paint();
 assert.equal(a.count,4);assert.equal(b.count,5);
 const ranges=layerColorRanges(a,a.entries,s);assert.deepEqual(ranges[0],[[1,1]]);assert.deepEqual(ranges[1],[[2,2]]);
 assert.deepEqual(ranges[2],[[2,2],[4,4]]);
 const section=printLayerSection(spatial,a,a.entries,2,s);assert.deepEqual(new Set(section.surfaces.map(p=>p.slot)),new Set([1,2]));
});

test('slices close contours across repaired source ranges of the same solid',()=>{
 const body=cube();body.sourceRanges=[{id:'near',start:0,count:4,color:inks[0]},{id:'far',start:4,count:8,color:inks[1]}];
 body.colors=Array.from({length:12},(_,i)=>i<4?inks[0]:inks[1]);
 const spatial=createPaintSpatialIndex(preview([body])),[board]=printLayerBoards(spatial);
 const slice=printLayerSection(spatial,board,board.entries,3,paint());
 assert.equal(slice.fills.length,1);assert.equal(slice.fills[0].loops.length,1);assert.equal(slice.fills[0].slot,null);
});
