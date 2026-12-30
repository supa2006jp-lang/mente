import test from 'node:test';
import assert from 'node:assert/strict';
import {resizeOrganic} from '../src/organic-proportions.js';
import {walk,canWalk} from '../src/organic-quadruped.js';
import {massProperties} from '../src/organic-analysis.js';
import {finishedRegions} from '../src/organic-regions.js';
import {quickPose} from '../src/organic-quick-pose.js';
import {setOption} from '../src/organic-wardrobe.js';
import {scanPhoto,photoPigments} from '../src/organic-photo-scan.js';
import {reconstructPhotos,photoLoft} from '../src/organic-photo-model.js';
import {organicSurface} from '../src/organic-field.js';
import {organicPreset,organicProfile} from '../src/organic-profile.js';
function demo(w,bg,back=false){
 const width=128,height=152,data=new Uint8ClampedArray(width*height*4);
 for(let i=0;i<width*height;i++){
 const x=(i%width-64)/w,y=((i/width)|0)-76;
 const inside=(x*x+(y/57)**2<1||Math.abs(x)<.716&&Math.abs(x)>.27&&y>26&&y<62);
 const col=!inside?bg:((x+(back?.3:-.2))**2+((y+(back?-12:12))/60)**2<.118)?back?[32,24,18]:[244,224,123]:[167,84,41];
 data.set([...col.slice(0,3),col[3]??255],i*4);
 }
 return {width,height,data};
}
const front=scanPhoto(demo(41,[252,250,250])),side=scanPhoto(demo(29,[0,0,0,0])),back=scanPhoto(demo(37,[255,255,255],true));
const pack={front,side,back};

const pet=(name='cat')=>({...organicPreset(name),detail:'draft'});
test('four paws reach the floor in each standing pose, and the upright rig survives save and resize',()=>{
 for(const a of ['cat','dog','cub','rabbit']){
  const s=pet(a),neutral=structuredClone(s.blobs);
  for(const k of ['stand','sit','lie','stretch']){
   walk(s,k);
   const m=organicSurface(s),v=m.vertices;
   assert.ok(massProperties(m).margin>2,a+k);
   const quarters=new Set();
   for(let i=0;i<v.length;i+=3)if(v[i+2]<.02)quarters.add(Math.sign(v[i])+','+Math.sign(v[i+1]));
   if(k==='stand'||k==='stretch')assert.equal(quarters.size,4);
   const eyes=finishedRegions(s).find(r=>r.name==='黒目');
   assert.equal(eyes.tools.length,2);
   assert.ok(eyes.tools[0].origin[1]<s.blobs[1][1]-6);
   assert.ok(finishedRegions(s).find(r=>r.name==='おなか').tools[0].normal[2]<0);
  }
  const restored=JSON.parse(JSON.stringify(s));resizeOrganic(restored,2);walk(restored,'upright');
  for(const [i,p] of restored.blobs.entries())p.forEach((n,j)=>assert.ok(Math.abs(n-neutral[i][j]*2)<1e-5));
  walk(s,'upright');assert.deepEqual(s.blobs,neutral);assert.deepEqual(s.branches.map(b=>b.points),pet(a).branches.map(b=>b.points));
 }
 assert.equal(canWalk(pet('penguin')),false);
 const broken=pet();walk(broken,'sit');broken.quad.home.paths[0][1][0]=Infinity;assert.throws(()=>organicSurface(broken));
});
test('correction follows the actual arm and leg paths, preserves sockets and authored control rows',()=>{
 const s=pet('dog');s.branches[0].points.at(-1)[2]+=7;
 s.branches[2].points[1][0]=7;s.branches[2].points.at(-1)[0]=6;
 const original=structuredClone(s);
 const a=organicProfile(s);s.autoPose={feet:true,arms:true};const b=organicProfile(s);
 const get=(p,i)=>p.tracks.find(t=>t.key==='arm'+i).path;
 assert.equal(b.poseFixes.filter(m=>m.axis==='X').length,2);
 assert.ok(get(b,2).at(-1)[0]-get(a,2).at(-1)[0]>8);
 assert.ok(get(b,0).at(-1)[2]<6);assert.deepEqual(get(b,2)[0],get(a,2)[0]);
 assert.deepEqual(s.branches,original.branches);assert.deepEqual(organicSurface(s).vertices,organicSurface(structuredClone(s)).vertices);
 const human=pet('doll');human.blobs[5][2]+=8;human.autoPose={feet:true,arms:false};
 const q=organicProfile(human);assert.ok(q.ellipsoids[5][2]<6);assert.equal(q.ellipsoids[5][2],q.ellipsoids[6][2]);
 const other=pet();quickPose(other,'walk');other.autoPose={feet:true,arms:false};
 assert.deepEqual(organicProfile(other).poseFixes,[]);
});
test('fur changes geometry, protects the covered torso, and tailored clothes follow the walking rig',()=>{
 const s=pet();const before=organicSurface(s);
 s.fur={style:'long',amount:100,face:true,body:true,tail:true};
 const hair=organicProfile(s);assert.ok(hair.tufts>35);
 assert.notDeepEqual(before.vertices,organicSurface(s).vertices);
 setOption(s,'shirt','vest');setOption(s,'pack','bag');
 const plain=organicProfile(s);
 assert.ok(plain.tufts<hair.tufts);
 setOption(s,'fabric','folds');
 assert.ok(organicProfile(s).motifs.length>plain.motifs.length+10);
 walk(s,'stretch');assert.ok(organicSurface(s).triangles.length);
 s.fur.amount=200;assert.throws(()=>organicProfile(s),/毛並み/);
});
test('auto contours reject blank backgrounds, support alpha, and mirror the right view',()=>{
 assert.throws(()=>scanPhoto({width:36,height:36,data:new Uint8Array(36*36*4)}),/背景/);
 assert.ok(front.ratio>side.ratio);
 assert.equal(front.clipped,false);
 const a=scanPhoto(demo(29,[0,0,0,0]),55,true);
 assert.ok(a.flip);assert.equal(a.ratio,side.ratio);
 assert.equal(photoPigments(pack,2).toneCount,2);
 assert.ok(photoLoft(pack,72,'normal').outlines.back);
 assert.throws(()=>photoLoft({},80,'normal'),/正面/);
 assert.throws(()=>photoLoft(pack,0,'normal'));
});
test('three photographs produce a sized loft or a fitted animal, without storing image data',async()=>{
 for(const mode of ['loft','animal']){
  const s=pet(),original=structuredClone(s);
  const r=await reconstructPhotos(s,organicSurface(s),pack,{mode,height:72,colors:4},a=>organicSurface(a));
  assert.ok(Math.abs(r.span[2]-72)<.15);
  assert.equal(r.paint.count,3);
  assert.deepEqual(new Set(r.paint.views),new Set(['front','back','side']));
  assert.ok(r.model.inks.length===4);
  assert.deepEqual(s,original);
  assert.doesNotMatch(JSON.stringify(r.model),/pixels|data:image|data:application/);
  if(mode==='animal'){
   assert.notEqual(r.model.blobs[1][3],s.blobs[1][3]);assert.ok(r.model.motifs.length);
  }else{
   assert.ok(r.span[0]>r.span[1]);
   assert.equal(r.model.outlines.separate,true);
   for(const id of ['front','side','back'])assert.ok(r.model.outlines[id].every(([x,y])=>x>0&&y>0&&x<200&&y<232));
  }
  const p=finishedRegions(r.model);assert.deepEqual(p.find(q=>q.name.startsWith('背面の模様')).tools[0].normal,[0,1,0]);
 }
 const s=pet();
 await assert.rejects(()=>reconstructPhotos(s,null,{front},{mode:'loft',height:60},()=>{throw Error('不要');},()=>false),/中止/);
});
