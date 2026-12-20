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
for(const bad of [{entryChamfer:.36},{entryChamfer:-1},{entrySide:'both2'},{playPadHeight:NaN},{playPadHeight:.25},{playPadHeight:-.01},{insertion:2.2}]){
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
// Compare the original lid grooves across layouts, before swing-dependent relief.
const hingeOptions={target:'a',other:'b',...hingeSizes.standard,bodyMode:'container',cover:true,coverAutoFit:false,printPose:false};
for(const [shape,azimuth] of [[box,0],[box,180],[circle,0],[hex,0]]){
 if(process.argv[2]&&process.argv[2]!==shape.name+azimuth)continue;
 const a=shape(0,16),b=shape(16,8),parts=[a,b];
 function hinge(opt){
  const h=makeOffsetHinge(new Map([['a',a],['b',b]]),{...hingeOptions,azimuth,...opt});
  parts.push(...h.items.map(p=>p.shape));return h;
 }
 try{
  const options={coverPlayPadHeight:.12,coverEntryChamfer:.3,checkSwing:true};
  const made=hinge(options),cover=made.info.cover;
  assert.equal(cover.entry.layout.mode,'all');
  assert.ok(made.info.swing.flex.length>0);
  assert.ok(cover.entry.pad.sites.length>1);
  close(cover.separation,.13,.002);
  if(shape===box){
   const body=made.items[0].shape,z=18.35;
   for(const [x,y] of [[0,-10.68],[0,10.68],[-15.68,0],[15.68,0]]){
    assert.ok(material(body,x,y,z),'ridge at '+[x,y]);
    assert.ok(!material(body,x,y,z+1),'probe is outside the collar');
   }
   if(!azimuth){
    const face=hinge({...options,coverRidgeLayout:'face',coverRidgeDirection:-90});
    assert.ok(material(face.items[0].shape,0,-10.68,z));
    assert.ok(!material(face.items[0].shape,0,10.68,z));
    assert.deepEqual(face.info.swing.rigid,[]);
    unchanged(made.items[1].shape,face.items[1].shape);
    // A partial layout may purposefully include the side touching the bed.
    // Changing the bed end must never clip the selected bead or the pads.
    const partial={coverPlayPadHeight:.12,coverEntryChamfer:.3,coverRidgeDirection:0,coverFrontRidge:true};
    for(const [mode,locations] of [
     ['opposite',[[-15.68,0],[15.68,0]]],
     ['face',[[15.68,0]]],
     ['corners',[[-15.68,9],[15.68,9],[-15.68,-9],[15.68,-9]]]
    ]){
     for(const bedEnd of ['negative','positive']){
      const result=hinge({...partial,coverRidgeLayout:mode,bedEnd});
      assert.equal(result.info.cover.entry.pad.sites.length,cover.entry.pad.sites.length);
      for(const [x,y] of locations)assert.ok(material(result.items[0].shape,x,y,z),mode+' / '+bedEnd+' / '+[x,y]);
      if(mode==='face')assert.ok(!material(result.items[0].shape,-15.68,0,z));
      if(mode==='corners')assert.ok(!material(result.items[0].shape,15.68,0,z));
     }
    }
   }
  }
  console.log(shape.name,azimuth,'full perimeter, swing and fit checked');
 }finally{parts.forEach(s=>s.delete());}
}

// Probe the actual bead on all eight sides, including the edge facing the
// bed. Cover saved projects with either value of the retired checkbox.
if(!process.argv[2]||process.argv[2]==='octagon'){
 const vertices=[[-14,-7],[-7,-14],[7,-14],[14,-7],[14,7],[7,14],[-7,14],[-14,7]];
 const octagon=(z,h)=>vertices.slice(1).reduce((path,v)=>path.lineTo(v),R.draw(vertices[0])).close().sketchOnPlane('XY',z).extrude(h);
 const a=octagon(0,16),b=octagon(16,8),stock=new Map([['a',a],['b',b]]);
 try{
  for(const opt of [
   {coverFrontRidge:false,bedEnd:'negative',coverRidge:.4,coverPlayPadHeight:.12},
   {coverFrontRidge:true,bedEnd:'negative',coverRidge:.7,coverRidgeRadius:.15},
   {coverRidgeLayout:'all',bedEnd:'positive',coverRidge:.7,coverRidgeRadius:.15,coverPlayPadHeight:.12,coverInsertion:4.2}
  ]){
   const h=makeOffsetHinge(stock,{...hingeOptions,...opt,coverEntryChamfer:.3});
   try{
    const {cover}=h.info;
    assert.equal(cover.frontRidge,undefined);
    assert.equal(cover.entry.ridgeEnd,undefined);
    if(opt.coverPlayPadHeight)assert.equal(cover.entry.pad.sites.length,8);
    const inset=cover.lidWall+cover.clearance-cover.ridgeFit.height+.04,z=16.35+cover.insertion/2;
    for(const [i,[x,y]] of vertices.entries()){
     const [u,v]=vertices[(i+1)%vertices.length],len=Math.hypot(u-x,v-y);
     const px=(x+u)/2-(v-y)*inset/len,py=(y+v)/2+(u-x)*inset/len;
     assert.ok(material(h.items[0].shape,px,py,z),'missing ridge on edge '+i+' / '+opt.bedEnd);
     assert.ok(!material(h.items[1].shape,px,py,z),'groove on edge '+i);
    }
    console.log('Octagon',opt.bedEnd,opt.coverRidge,'8/8 ridge and groove locations verified');
   }finally{h.items.forEach(item=>item.shape.delete());}
  }
 }finally{a.delete();b.delete();}
}
