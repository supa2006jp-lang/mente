import assert from 'node:assert/strict';
import {test} from 'node:test';
import {validateSnapLidPreset} from '../src/snap-lid-presets.js';
const p={bodyWall:4.2,lidWall:2.4,floor:2.4,insertion:4,clearance:.25,ridge:.4,divider:true,dividerThickness:2.4,dividerDirection:'short',dividerCompartments:3,dividerOffsets:[-3,2],filletInside:true,filletOutside:false,innerFilletRadius:1,outerFilletRadius:1,openingGroove:false,openingWidth:24,openingHeight:3,openingDepth:.8,openingMode:'both',openingSide:0,pose:'print'};
test('presets whitelist settings and clone offsets, without body IDs or selected geometry',()=>{const safe=validateSnapLidPreset({...p,target:'old',lidTarget:'old lid',openingFace:{point:[0,0,0]},outputs:['geometry']});assert.deepEqual(safe,p);safe.dividerOffsets[0]=100;assert.equal(p.dividerOffsets[0],-3);});
test('reject malformed and out-of-range settings before saving or applying',()=>{for(const bad of [null,{}, {...p,dividerCompartments:5},{...p,dividerOffsets:[0]},{...p,dividerOffsets:[NaN,0]},{...p,dividerThickness:1},{...p,bodyWall:Infinity},{...p,filletInside:'true'},{...p,openingMode:'bad'},{...p,openingSide:2},{...p,pose:'bad'},{...p,clearance:2}])assert.throws(()=>validateSnapLidPreset(bad));});
test('body-only ridge settings survive presets while old presets stay automatic',()=>{
 const v={...p,ridge:.48,ridgeWidth:1.3,grooveDepth:.4,grooveWidth:1.6};
 assert.deepEqual(validateSnapLidPreset(v),v);
 for(const bad of [{grooveDepth:.4},{ridgeWidth:NaN},{grooveWidth:-1},{grooveDepth:'0.4',grooveWidth:2}])
  assert.throws(()=>validateSnapLidPreset({...p,...bad}));
});
test('rounding compensation survives presets, including zero, without a display setting',()=>{
 for(const roundingExtra of [0,.17,.30]){
  const value={...p,ridge:Number((.4+roundingExtra).toFixed(2)),ridgeRadius:.15,ridgeBeforeRounding:.4,roundingExtra};
  assert.deepEqual(validateSnapLidPreset({...value,ridgeColor:true}),value);
 }
 for(const roundingExtra of [-.01,NaN,.005])assert.throws(()=>validateSnapLidPreset({...p,ridgeRadius:.15,roundingExtra}),/補正量/);
});
