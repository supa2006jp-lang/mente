import test from 'node:test';
import assert from 'node:assert/strict';
import {color3mfPreviewParts} from '../src/color-3mf.js';
import {createColorRegions,paintedRegionFaces} from '../src/four-color-regions.js';
import {createFourColorSettings} from '../src/four-color-settings.js';
import {fourColorPrintPart} from '../src/filament-palette.js';
import {bambuModelPlacement,bambuOuterLineWidth} from '../src/bambu-a1-mini-project.js';

const red='#a10000',orange='#a10100',blue='#0000a1',inks=[red,blue];
function panel(x,y,w,h,color,id='reflector'){
 return {id,group:{id},color,vertices:[x,y,0,x+w,y,0,x+w,y+h,0,x,y+h,0],triangles:[0,1,2,0,2,3]};
}
test('partial paint crosses duplicated vertices and source ranges, stopping at another original shade, body or vertex contact',()=>{
 const parts=color3mfPreviewParts([panel(0,0,1,1,red),panel(1,0,1,1,red),panel(2,0,1,1,orange),
  panel(0,1,1,1,red,'other'),panel(-1,1,1,1,red)],{rawColors:true});
 const mesh=createColorRegions(parts),island=mesh.regionAt('reflector',0,0);
 assert.strictEqual(mesh.regionAt('reflector',1,1),island);
 assert.notStrictEqual(mesh.regionAt('reflector',4,0),island);
 assert.notStrictEqual(mesh.regionAt('reflector',2,1),island);
 assert.notStrictEqual(mesh.regionAt('other',3,0),island);
 assert.deepEqual(island.runs,[{index:0,start:0,count:2},{index:1,start:0,count:2}]);
 const s=createFourColorSettings(new Map([[red,10],[orange,2]]));s.paintRegion(island,1);
 const layer=paintedRegionFaces(parts,s.regionSlots,4);assert.equal(layer.faceSlots.size,2);
 s.paint('reflector',0);assert.equal(s.regionSlots.size,0);s.travel(false);assert.equal(s.regionSlots.get(island),1);
 s.paint('reflector',undefined);assert.equal(s.regionSlots.size,0);s.travel(false);assert.equal(s.regionSlots.size,1);
 const joined={...panel(0,0,1,1,red),colors:[red,orange],sourceRanges:[{id:'a',start:0,count:1,color:red},{id:'b',start:1,count:1,color:orange}]};
 const split=color3mfPreviewParts([joined],{rawColors:true});
 const second=createColorRegions(split).regionAt('b',1,0);
 const edits=paintedRegionFaces(split,new Map([[second,1]]),2);
 const paint={...edits,palette:new Map([[orange,red]]),sourceSlots:new Map([[orange,0],[red,0]]),filaments:inks,filamentOrder:inks};
 const out=fourColorPrintPart(joined,paint,0);
 assert.deepEqual(out.colors,inks);assert.deepEqual(out.faceFilamentSlots,[0,1]);assert.deepEqual(joined.colors,[red,orange]);
});

test('detail check measures the final connected colours and the scaled width of a rotated band',()=>{
 const raw=[panel(0,0,10,.5,red),panel(0,.5,10,2,orange)];
 const angle=.63;
 for(const {vertices:v} of raw)for(let i=0;i<v.length;i+=3){
  const x=v[i],y=v[i+1];v[i]=x*Math.cos(angle)-y*Math.sin(angle);v[i+1]=x*Math.sin(angle)+y*Math.cos(angle);
 }
 const parts=color3mfPreviewParts(raw,{rawColors:true}),mesh=createColorRegions(parts);
 const paint={faceSlots:new Map(),bodySlots:new Map(),sourceSlots:new Map([[red,0],[orange,1]])};
 const separate=mesh.details('reflector',paint).sort((a,b)=>a.width-b.width);
 assert.equal(separate.length,2);assert(Math.abs(separate[0].width-.5)<1e-8);
 assert.deepEqual(separate[0].direction,[0,0,1]);
 const scale=bambuModelPlacement([...raw,panel(399,0,1,1,red)],true).scale;
 assert.equal(bambuOuterLineWidth({material:'PLA',nozzleDiameter:.4}),.42);
 assert.equal(bambuOuterLineWidth({material:'PETG',nozzleDiameter:.6}),.62);
 assert(separate[0].width*scale<.42&&separate[0].width>.42);
 paint.sourceSlots.set(orange,0);const joined=mesh.details('reflector',paint);
 assert.equal(joined.length,1);assert(Math.abs(joined[0].width-2.5)<1e-8);
 paint.faceSlots.set(0,Int8Array.of(1,1));
 assert.equal(mesh.details('reflector',paint).length,2);
});
