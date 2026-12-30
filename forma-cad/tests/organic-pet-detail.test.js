import assert from 'node:assert/strict';
import test from 'node:test';
import {alignPhotos,photoStroke} from '../src/organic-photo-register.js';
import {scanPhoto} from '../src/organic-photo-scan.js';
import {photoLoft,reconstructPhotos} from '../src/organic-photo-model.js';
import {outlineField} from '../src/organic-outlines.js';
import {organicPreset,organicProfile} from '../src/organic-profile.js';
import {organicSurface} from '../src/organic-field.js';
import {faceKnobs,dragFace} from '../src/organic-face.js';
import {combStroke} from '../src/organic-comb.js';
import {setFur} from '../src/organic-pet-pose-panel.js';

function silhouette(shadow=false){
 const w=128,h=144,data=new Uint8ClampedArray(w*h*4);
 for(let y=16;y<128;y++)for(let x=24;x<104;x++)data.set([135,98,35,255],4*(y*w+x));
 if(shadow)for(let y=108;y<120;y++)for(let x=103;x<121;x++)data.set([46,38,27,255],4*(y*w+x));
 return {data,width:w,height:h};
}
test('foreground strokes remove a connected shadow, restore a patch and never change source pixels',()=>{
 const raw=silhouette(true),before=raw.data.slice(),matte=new Int8Array(raw.width*raw.height);
 const scan=flip=>scanPhoto(raw,55,flip,{matte});
 assert.equal(scan(false).box.w,97);
 photoStroke(matte,128,[112,104],[112,123],9,-1);
 assert.equal(scan(false).box.w,80);
 photoStroke(matte,128,[102,110],[115,110],3,1);
 assert.ok(scan(true).box.w>90);
 photoStroke(matte,128,[112,104],[112,123],11,0);
 assert.equal(scan(true).box.w,97);
 assert.deepEqual(raw.data,before);
 assert.throws(()=>scanPhoto(raw,55,false,{matte:[1]}),/マスク/);
});
test('shared landmarks deskew views and the same transform carries ink and leg paths',()=>{
 const photo=silhouette();
 const scan=(anchors,flip=false)=>scanPhoto(photo,55,flip,{anchors,parts:[{kind:'leg',r:9,points:[[44,72],[42,120]]}]});
 const views={front:scan({eye:[40,49],eye2:[88,49],neck:[64,82]}),side:scan({eye:[32,67],neck:[80,92]}),back:scan({eye:[41,38],eye2:[89,48]},true)};
 const fixed=alignPhotos(views);
 assert.deepEqual(fixed.side.matches,['eye','neck']);assert.ok(fixed.back.roll<0);
 assert.ok(fixed.side.parts[0].line[0][1]>fixed.front.parts[0].line[0][1]+.07);
 for(const v of Object.values(fixed))for(let i=0;i<v.mask.length;i++)if(v.mask[i])assert.equal(v.pixels[i].length,3);
 assert.throws(()=>alignPhotos({...views,side:scan({eye:[50,93],neck:[63,46]})}),/順序/);
 assert.equal(views.back.parts[0].points[0][0],44);
});
test('annotated legs leave real negative space, an ear, tail and gap affect the requested projection only',async()=>{
 const raw=scanPhoto(silhouette());
 const base=photoLoft({front:raw},80,'draft'),orig=outlineField(base.outlines);
 const leg=x=>({kind:'leg',r:8,points:[[x,96],[x,126]]});
 const front={...raw,parts:[leg(44),leg(84),{kind:'ear',r:8,points:[[42,38],[44,19]]},{kind:'ear',r:8,points:[[86,38],[84,19]]}]};
 const o=photoLoft(alignPhotos({front}),80,'draft').outlines,part=outlineField(o);
 assert.ok(orig.field(0,0,7)<0&&part.field(0,0,7)>1);
 assert.ok(part.field(-13,0,7)<0&&part.field(13,0,7)<0&&part.field(0,0,40)<0);
 assert.ok(part.field(0,0,76)>1);
 const t={kind:'tail',view:'side',r:.06,line:[[.25,.46],[.28,.56]]};
 const tail=outlineField({...o,parts:[t]});
 const surface=o.width*.5*Math.sqrt(1-.5**2);
 assert.ok(tail.field(surface,.25*o.depth,.46*80)<orig.field(surface,.25*o.depth,.46*80)-.2);
 const cut=outlineField({...o,parts:[{...t,kind:'gap'}]});
 assert.ok(cut.field(0,.25*o.depth,.46*80)>0);
 assert.throws(()=>outlineField({...o,parts:[{...t,r:Infinity}]}),/部位/);
 const result=await reconstructPhotos({detail:'draft'},null,{front},{mode:'loft',height:80,colors:0},async s=>organicSurface(s));
 assert.equal(result.model.photoRecipe.marked,4);
 assert.ok(!JSON.stringify(result.model).includes('matte'));
 assert.ok(Math.abs(result.span[2]-80)<.6);
});
test('comb drags change direction, length and density in the touched region and persist in local coordinates',()=>{
 const s=organicPreset('cat');setFur(s,'soft');
 const f=organicProfile(s);
 const hits=[0,.15,.28,.41,.53,.66].map(t=>({point:[16*Math.sin(t),15*Math.cos(t),30-8*t],normal:[0,1,0]}));
 const row=combStroke(s,f,hits,{width:14,length:125,density:145});
 const check=r=>{s.fur.strokes=[r];return organicProfile(s);};
 const full=check(row),thin=check({...row,density:35}),short=check({...row,length:55}),bare=check({...row,density:0});
 assert.ok(full.combed>thin.combed&&thin.combed>bare.combed);
 assert.ok(bare.tufts<f.tufts);
 const bounds=m=>m.motifs.slice(-m.combed).map(p=>p.bounds);
 assert.notDeepEqual(bounds(short),bounds(full));
 assert.notDeepEqual(bounds(check({...row,points:row.points.slice().reverse()})),bounds(full));
 assert.deepEqual(bounds(check(JSON.parse(JSON.stringify(row)))),bounds(full));
 assert.throws(()=>check({...row,length:-6}),/毛並み/);
 assert.throws(()=>combStroke(s,f,[],row),/なぞって/);
});
test('facial drags change brow relief, lid and ink together, mouth corners and cheek volume',()=>{
 const s={...organicPreset('cat'),detail:'draft'},mesh=organicSurface(s);
 for(const [k,delta] of [['brow',[1.5,1]],['lid',[0,-1.7]],['corner',[0,2]],['puff',[3,0]]]){
  const input=faceKnobs(s).knobs.find(p=>p.sign===1&&p.k===k);
  dragFace(s,mesh,input,delta);
 }
 assert.equal(s.motifs.filter(p=>p.motif==='brow').length,1);
 assert.ok(s.motifs.find(p=>p.motif==='eye').opening<.8);
 assert.ok(s.regions.find(p=>p.faceMouth).corner>0);
 assert.ok(s.regions.some(p=>p.faceBrow&&p.mirror));
 assert.ok(s.motifs.find(p=>p.motif==='cheek').puff>.5);
 const before=faceKnobs(s);
 dragFace(s,mesh,before.knobs.find(p=>p.k==='brow'),[-.4,.45]);
 assert.equal(s.regions.filter(p=>p.faceBrow).length,1);
 assert.ok(organicSurface(s).vertices.length>0);
 assert.throws(()=>faceKnobs({...s,kit:{parts:['face']}}),/交換式/);
});
