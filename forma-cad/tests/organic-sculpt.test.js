import {test} from 'node:test';
import assert from 'node:assert/strict';
import {organicPreset,organicProfile} from '../src/organic-profile.js';
import {organicSurface} from '../src/organic-field.js';
import {changeFace,faceState,mixFace} from '../src/organic-face.js';
import {saveExpression} from '../src/organic-expressions.js';
import {paintSurface,detailBrushes} from '../src/organic-brush.js';
import {inspectSculptSurface} from '../src/sculpt-safety.js';
import {changeRoute,routes} from '../src/organic-guided.js';
import {attachLayers} from '../src/organic-follow.js';

test('the four routes can be stepped through and exited without touching the model',()=>{
 for(const [k,path] of Object.entries(routes)){
  const t={panel:'base'},go=n=>{t.panel=n;t.routeAt=path.indexOf(n)};
  changeRoute(t,'route',k,go);assert.equal(t.panel,path[0]);
  for(const p of path.slice(1)){changeRoute(t,'routeNext',null,go);assert.equal(t.panel,p);}
  changeRoute(t,'routePrev',null,go);assert.equal(t.panel,path.at(-2));
  changeRoute(t,'route','all',go);assert.equal(t.route,'all');assert.equal(t.panel,path.at(-2));
 }
});
test('custom expressions mix linearly and keep colour, proportions, and an absent mouth',()=>{
 const s=organicPreset('cub'),base=organicSurface(s);
 attachLayers(s,organicProfile(s));
 const gap=faceState(s).eyes[0].center[0];
 saveExpression(s,faceState(s),'元');
 changeFace(s,base,'smile');
 changeFace(s,base,'puff',.5); saveExpression(s,faceState(s),'にこ');
 const inks=s.regions.map(r=>r.ink);
 mixFace(s,base,'1','sleep',70);
 const state=faceState(s);assert.equal(state.eyes[0].center[0],gap);
 assert(Math.abs(state.eyes[0].q.opening-.168)<1e-7);assert.equal(state.cheek.q.puff,.35);
 assert(Math.abs(state.mouth.q.corner-(.32*.7+.04*.3)/.34)<1e-7);
 assert.deepEqual(s.regions.map(r=>r.ink),inks);
 assert(organicSurface(s).vertices.length);
 mixFace(s,base,'0','1',100);
 assert(!faceState(s).mouth);assert(!faceState(s).cheek);
 assert.throws(()=>saveExpression(s,faceState(s),'元'),/同じ/);
 const bad=structuredClone(s);bad.expressions[0].eyes[0][0]=Infinity;assert.throws(()=>organicProfile(bad),/表情/);
});
test('four carving profiles differ and respect the protected patch; the blade is narrower than the crease',()=>{
 const vertices=[0,0,0, 1,0,0, 0,1,0, 2,1,0],plane={vertices,triangles:[0,1,2,1,3,2]};
 const op=brush=>({brush,path:[[0,0,0,0,0,1],[0,2,0,0,0,1]],radius:3,strength:.65});
 const [p,c,h,b]=detailBrushes.map(x=>paintSurface(plane,op(x)).vertices);
 assert(p[3]<1&&p[5]>0);assert(c[3]<1&&c[5]<0);
 assert(h[3]===1&&h[5]<0&&b[2]<c[2]);assert.equal(b[11],0);
 for(const brush of detailBrushes){
  const m=paintSurface(plane,op(brush),[{kind:'ball',radius:20,normal:[1,0,0],center:[0,0,0]}]);
  assert.deepEqual(m.vertices,vertices);
  const s={...organicPreset('ear'),blobs:[[0,0,0,20,20,20]],surface:[{...op(brush),radius:4,path:[[0,0,10,0,0,1],[0,2,9.8,0,0,1]],detail:true}]};
  assert(inspectSculptSurface(organicSurface(s)).ok);
 }
});

import {resizeOrganic,proportion,resetProportions} from '../src/organic-proportions.js';
import {articulationPlan,dimensions} from '../src/organic-articulation-plan.js';
import {dollGuides} from '../src/organic-doll.js';
import {poses,savePose,restorePose} from '../src/organic-pose-bank.js';
import {followed} from '../src/organic-follow.js';
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' should be '+y);
test('all six controls follow 14 joints, poses and feet and can return to the original rest shape',()=>{
 const s=organicPreset('doll'),p=structuredClone(s);
 s.articulations=dollGuides(s);
 savePose(s,'基準');
 for(const key of ['head','shoulder','trunk','arms','legs','belly']){
  proportion(s,key,110);proportion(s,key,115);
  assert.deepEqual(s.articulations.map(j=>j.center.map(Math.round)),dollGuides(s).map(j=>j.center.map(Math.round)));
 }
 assert.equal(s.blobs[5][2],5.8);close(s.branches[1].points.at(-1)[2],8);
 close(s.blobs[1][5],34*1.15);
 close(s.branches[0].points[1][0],28+12*.15);
 close(s.branches[0].points.at(-1)[0],28+12*.15+56*1.15);
 const q=structuredClone(s);restorePose(q,0);
 for(const [i,b] of q.blobs.entries())b.forEach((x,k)=>close(x,s.blobs[i][k]));
 const base=organicSurface(s);assert.equal(articulationPlan(s,base).length,14);
 resetProportions(s);
 for(const [i,b] of s.blobs.entries())b.forEach((x,k)=>close(x,p.blobs[i][k]));
 for(const [i,b] of s.branches.entries())b.points.forEach((r,j)=>r.forEach((x,k)=>close(x,p.branches[i].points[j][k])));
});
test('scale preserves all fitted hardware by default, including custom sockets',()=>{
 const s=organicPreset('doll');s.articulations=dollGuides(s);s.articulations[1].adjust=.05;
 const old=s.articulations.map(dimensions);savePose(s,'p');
 resizeOrganic(s,1.25);
 for(const [i,q] of articulationPlan(s,organicSurface(s)).entries()){
  for(const key of ['diameter','seat','mouth','edge','base','outer','stem','wall'])assert.equal(q[key],old[i][key]);
  q.center.forEach((v,k)=>close(v,old[i].center[k]*1.25));
 }
 restorePose(s,0);close(s.blobs[1][2],165*1.25);
 resizeOrganic(s,.8,false);close(dimensions(s.articulations[1]).diameter,6.7*.8);
 assert.throws(()=>resizeOrganic(s,.27),/間隔|幅|近すぎ/);
});
test('coloured animal keeps the face registered through proportions and world resize',()=>{
 const s=organicPreset('cub');proportion(s,'head',118);proportion(s,'legs',119);
 const info=organicProfile(s),eye=followed(info,s.regions[0]);
 close(eye.width,5.3*1.18);
 resizeOrganic(s,1.2);const q=followed(organicProfile(s),s.regions[0]);
 q.center.forEach((v,k)=>close(v,eye.center[k]*1.2));
 close(q.width,eye.width*1.2);close(s.regions[2].width,24);
});

import {gapPlan,addGap,gapDefaults} from '../src/organic-clearance.js';
import {gapPreview} from '../src/organic-gap-cut.js';
import {photoCalibration} from '../src/organic-photo-compare.js';
import {projectSilhouette,silhouetteDelta} from '../src/organic-silhouette.js';
import {deltaAt,fitPhotoStroke} from '../src/organic-photo-fit.js';
import {commitPaint} from '../src/organic-actions.js';
test('width of the subtractive gap is independent from the voxel pitch and body scale',()=>{
 const s=organicPreset('cub');
 addGap(s,{...gapDefaults(),gapPair:'2-body'});
 const [a,b]=gapPlan(s);close(a.center[0],-b.center[0]);assert.equal(a.mm,.6);
 resizeOrganic(s,1.25);assert.equal(gapPlan(s)[1].mm,.6);
 const obj=organicPreset('tail');obj.points=[];obj.blobs=[[0,0,20,35,20,40]];
 addGap(obj,{...gapDefaults(),gapPair:'manual',gapC2:6,gapLength:50,gapDepth:32});
 const m=gapPreview(organicSurface(obj),gapPlan(obj));
 for(const x of [-.3,.3])assert.ok(m.vertices.some((v,i)=>i%3===0&&Math.abs(v-x)<1e-6));
 obj.separations[0].mm=0;assert.throws(()=>gapPlan(obj),/最小すき間/);
});
test('clicking blue and red uses the actual contour and improves the silhouette on either projection',()=>{
 for(const axis of ['front','side'])for(const shift of [-12,12]){
  const s=organicPreset('tail');s.points=[];s.blobs=[[4,-13,10,32,32,32]];
  const mesh=organicSurface(s),cal=photoCalibration(mesh,axis);
  const w=400,h=464,shape=projectSilhouette(mesh,cal),target=shape.slice();
  const at=y=>shape.lastIndexOf(1,(y+1)*w-1)%w;
  for(let y=174;y<290;y++){
   const end=at(y)+1+y*w;
   target.fill(shift>0?1:0,Math.min(end,end+shift),Math.max(end,end+shift));
  }
  const selection=deltaAt({w,h,shape,target},at(232)+shift/2,232);
  const stroke=fitPhotoStroke(mesh,cal,selection,72,5);
  assert.equal(Math.sign(stroke.delta[cal.i]),Math.sign(shift));
  commitPaint(s,stroke);const next=organicSurface(s);
  const after=silhouetteDelta(projectSilhouette(next,cal),target);
  assert.ok(after.missing+after.excess<116*12,'Silhouette closer to the photo');assert.equal(stroke.strength,.72);
  assert.throws(()=>deltaAt({w,h,shape,target},0,0),/赤か青/);
 }
});

import {sectionModel,scanSections} from '../src/organic-slices.js';
import {colorFindings,applyColorFixes,checkColorFixes} from '../src/organic-color-repair.js';
test('scan rescues mirrored shallow eyes, keeps their colour, and rejects a risky through-cut',async()=>{
 const s=organicPreset('tail');s.points=[];s.blobs=[[0,0,15,30,30,30]];
 s.regions=[{name:'黒目',id:1,ink:1,mirror:true,center:[4,-16,15],width:1.2,height:.48,depth:.25,kind:'oval',normal:[0,-1,0]}];
 const mesh=organicSurface(s),cfg={nozzle:.6,layerHeight:.24},model=sectionModel(s,mesh,cfg);
 const report=await scanSections(model);
 assert.equal(report.problems.filter(v=>v.kind==='absent').length,2);
 const fixes=colorFindings(s,mesh,model,report);
 assert.equal(fixes.length,1);assert.ok(fixes[0].change.depth>2);
 assert.deepEqual(await checkColorFixes(s,mesh,fixes,cfg,()=>false),[]);
 const approved=await checkColorFixes(s,mesh,fixes,cfg);
 assert.equal(approved.length,1);
 applyColorFixes(s,approved);const after=await scanSections(sectionModel(s,mesh,cfg));
 assert.equal(after.marks.length,2);assert.equal(s.regions[0].ink,1);
 assert.equal(after.problems.filter(p=>['thin','absent','loose'].includes(p.kind)).length,0);
 const missed={...s,regions:[{...s.regions[0],center:[80,80,80],height:2}]};
 const far=sectionModel(missed,mesh,cfg);
 assert.equal(colorFindings(missed,mesh,far,await scanSections(far)).length,0);
});

import {BoxGeometry} from 'three';
import {scanMotion,jointTransforms,contactPoints} from '../src/organic-joint-motion.js';
import {trialSteps,trialLayout,recallTrial,rememberTrial,trialSpec} from '../src/organic-ball-trial.js';
test('sweep isolates the chosen moving group and brackets real triangle contact to 0.1 degree',async()=>{
 const block=(id,x,y,z,w,d,h)=>{
  const geo=new BoxGeometry(w,d,h).translate(x,y,z);
  return {id,vertices:[...geo.attributes.position.array],triangles:[...geo.index.array]};
 };
 const q={order:1,parent:0,kind:'shoulder',facing:'x+',center:[0,0,0],axis:'z+',n:[0,0,1]};
 const outputs=[block('stop',1.4,0,1.4,.5,.4,.5),block('arm',0,0,1.4,.3,.3,2.2),block('rest',1.4,0,1.4,.4,.5,.4)];
 const data={outputs,analysis:{organic:{articulations:[q,{...q,order:2}],sectionTitles:{A:'胴',B:'腕',C:'別部品'},
  partNames:outputs.map((o,i)=>({id:o.id,section:'ABC'[i]}))}}};
 const before=JSON.stringify(data);
 const r=await scanMotion(data,[12,0],0);
 assert.equal(r[0].at,null);assert.ok(r[1].at>25&&r[1].at<45);
 close(r[1].at-r[1].limit,.1);
 assert.ok(r[1].hits[0].point[0]>1);
 assert.equal(contactPoints(data,jointTransforms(data,[r[1].limit,0]),0).length,0);
 assert.equal(await scanMotion(data,[0,0],0,{active:()=>false}),null);
 assert.equal(JSON.stringify(data),before);
});
test('the 8 joint families get distinct usable 0.05 mm trials with profile-specific fit memory',()=>{
 const s=organicPreset('doll');s.articulations=dollGuides(s);
 const db=new Map(),store={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};
 for(const [ballIndex,j] of s.articulations.slice(0,8).entries()){
  const t={trialMaterial:'PETG',sliceNozzle:.6,ballIndex},trial=trialSpec(s,t);
  const rows=trialSteps(trial.ballTrial);
  assert.equal(rows.length,5);assert.ok(rows.some(a=>!a.adjust));assert.ok(rows.every(r=>r.q.stem===dimensions(j).stem));
  for(let i=1;i<5;i++)close(rows[i].q.mouth-rows[i-1].q.mouth,.05);
  const {steps,side}=trialLayout(j);
  for(const item of steps)assert.ok(Math.abs(item.at[0])+side/2<90);
  const list=rows.map(a=>a.adjust);
  assert.equal(rememberTrial(j,t,{list,best:list[1]},store),true);
  assert.deepEqual(recallTrial(j,t,store).values,list);
  assert.equal(recallTrial(j,t,store).best,list[1]);
  assert.equal(recallTrial(j,{...t,sliceNozzle:.4},store).best,null);
  assert.equal(recallTrial(j,{...t,trialMaterial:'PLA'},store).best,null);
 }
});
