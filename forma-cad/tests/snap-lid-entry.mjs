import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import * as R from 'replicad';
import {makeSnapLid} from '../src/snap-lid.js';
import {entrySettings} from '../src/snap-lid-entry.js';
import {ridgeDimensions} from '../src/snap-lid-ridge.js';
import {snapLidSectionData} from '../src/snap-lid-section.js';
import {makeOffsetHinge} from '../src/offset-hinge.js';
import {hingeSizes} from '../src/offset-hinge-section.js';
import {hingeLimits} from '../src/offset-hinge-sweep.js';

R.setOC(await init({wasmBinary:await readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const base={bodyWall:4.2,lidWall:2.4,floor:2.4,insertion:4,clearance:.25,ridge:.4,pose:'assembled'};
const settings={...base,entryChamfer:.30,playPadHeight:.12};
const close=(a,b,tol=1e-5)=>assert.ok(Math.abs(a-b)<tol,a+' != '+b);
function material(s,x,y,z){
 const probe=R.makeBox([x-.005,y-.005,z-.005],[x+.005,y+.005,z+.005]);
 const hit=s.intersect(probe);
 try{return R.measureVolume(hit)>5e-7;}finally{hit.delete();probe.delete();}
}
function unchanged(a,b){
 const ab=a.cut(b),ba=b.cut(a);
 try{close(R.measureVolume(ab)+R.measureVolume(ba),0);}finally{ab.delete();ba.delete();}
}
for(const bad of [{entryChamfer:.36},{entryChamfer:-1},{entrySide:'both2'},{playPadHeight:NaN},{playPadHeight:.25},{playPadHeight:-.01},{frontRidge:true},{insertion:2.2}]){
 const v={...settings,...bad};
 assert.throws(()=>entrySettings(v,ridgeDimensions(v)));
}
const box=(z,h)=>R.makeBox([-18,-13,z],[18,13,z+h]);
const circle=(z,h)=>R.makeCylinder(18,h,[0,0,z]);
const hex=(z,h)=>R.draw([-32,-20]).lineTo([0,-40]).lineTo([32,-20]).lineTo([32,20]).lineTo([0,40]).lineTo([-32,20]).close().sketchOnPlane('XY',z).extrude(h);
for(const [name,shape,count] of [['rect',box,8],['round',circle,8],['polygon',hex,12]]){
 if(process.argv[2]&&process.argv[2]!==name)continue;
 const a=shape(0,16),b=shape(16,8),all=[a,b];
 function build(options){
  const r=makeSnapLid(a,b,options);all.push(r.body,r.lid);close(r.analysis.overlap,0);return r;
 }
 try{
  const r=build(settings),{body,lid}=r;
  const {sites,land,height,gap}=r.analysis.entry.pad;
  assert.equal(sites.length,count);close(gap,.13);
  for(const {x,y,nx,ny} of sites){
   const at=(s,u,z)=>material(s,x+nx*u,y+ny*u,z);
   assert.ok(at(body,.10,16.6)&&!at(body,.14,16.6),'actual pad height');
   assert.ok(!at(body,.10,16+land+.20),'entry ramp');
   assert.ok(!at(lid,.23,16.6)&&at(lid,.27,16.6),'wall position');
   assert.ok(!at(lid,.37,16.10)&&at(lid,.48,16.10),'lid C0.30');
   assert.ok(!at(body,-.13,19.90)&&at(body,-.25,19.90),'body C0.30');
   assert.ok(at(body,.35,18),'full ridge');
  }
  const outputs=[body,lid].map(v=>v.mesh({tolerance:.01,angularTolerance:.10}));
  const section=snapLidSectionData({outputs,analysis:r.analysis},settings,true);
  assert.ok(section.parts.every(row=>row.fill.length>0));
  const xs=section.parts.map(row=>{
   const xs=[],t=row.segments;
   for(let j=0;j<t.length;j+=6)if((t[j+2]>.6)!==(t[j+5]>.6))
    xs.push(t[j]+(t[j+3]-t[j])*(.6-t[j+2])/(t[j+5]-t[j+2]));
   return xs;
  });
  assert.ok(xs[0].some(x=>Math.abs(x+2.53)<.02)&&xs[1].some(x=>Math.abs(x+2.4)<.02));
  if(name==='rect'){
   const raw=build(base),bodyOnly=build({...settings,entrySide:'body'}),lidOnly=build({...base,entryChamfer:.30,entrySide:'lid'});
   unchanged(raw.lid,bodyOnly.lid);unchanged(raw.body,lidOnly.body);
   assert.ok(!material(body,15.45,0,16.6),'no continuous pad ring');
   build({...settings,pose:'print',divider:true,dividerThickness:2.4,filletInside:true,innerFilletRadius:1});
  }
  console.log(name,count,'pads, two 45 degree leads, radial clearance and section OK');
 }finally{all.forEach(s=>s.delete());}
}
const hingeOptions={target:'a',other:'b',...hingeSizes.standard,bodyMode:'container',cover:true,printPose:false};
for(const [shape,azimuth] of [[box,0],[box,180],[circle,0],[hex,0]]){
 if(process.argv[2]&&process.argv[2]!==shape.name+azimuth)continue;
 const a=shape(0,16),b=shape(16,8),parts=[a,b];
 function hinge(opt){
  const h=makeOffsetHinge(new Map([['a',a],['b',b]]),{...hingeOptions,azimuth,...opt});
  parts.push(...h.items.map(p=>p.shape));return h;
 }
 try{
  const front={coverFrontRidge:true,coverPlayPadHeight:.12,coverEntryChamfer:.3,checkSwing:true};
  const made=hinge(front),cover=made.info.cover;
  assert.deepEqual(made.info.swing.rigid,[]);
  assert.ok(made.info.swing.flex.length>0);
  assert.ok(cover.entry.pad.sites.length>1);
  close(cover.separation,.13,.002);
  const limits=hingeLimits({gap:.35},{height:26},null,[[[0,-13,0]]],0,null,cover);
  close(limits.bead.keepTo,cover.entry.ridgeEnd);
  if(shape===box){
   const side=azimuth===0?1:-1,body=made.items[0].shape,z=18.35;
   assert.ok(material(body,0,-10.68*side,z),'retaining bead faces away from pin');
   assert.ok(!material(body,0,10.68*side,z),'hinge side is clear');
   assert.ok(material(body,0,10*side,z),'collar behind hinge remains solid');
   if(!azimuth){
    const old=hinge({}),mask=hinge({coverFrontRidge:true});
    assert.ok(material(old.items[0].shape,0,10.68,z));
    unchanged(old.items[1].shape,mask.items[1].shape);
    assert.equal(old.info.cover.entry.ridgeEnd,undefined);
   }
  }
  console.log(shape.name,azimuth,'front-only catch, continuous collar, swing and fit checked');
 }finally{parts.forEach(s=>s.delete());}
}
