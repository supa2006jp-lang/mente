import test from 'node:test';
import {canExportA1Mini} from '../src/bambu-preview.js';
import {defaultPrintProfile} from '../src/project-session.js';
import presets from '../src/bambu-project-profiles.json' with {type:'json'};
import assert from 'node:assert/strict';
import * as T from 'three';
import {footprint,balanceReport} from '../src/balance.js';
import {suggestSplitSteps} from '../src/split-guide.js';
import {fitEnvelope} from '../src/fit-envelope.js';
import {divisionGrid,cellsOf} from '../src/plate-divisions.js';
import {gateSites,packFrames} from '../src/sprue-pack.js';
import {poseSequence,stopPositions} from '../src/sequence-poses.js';
import {readGuards,readSequence} from '../src/workshop-settings.js';
import {productionFields,restoreProduction,savedProduction,setProduction} from '../src/production-records.js';
import {markGuardCheck,validateProtectedEdit} from '../src/protected-edits.js';
import {assemblySource} from '../src/trial-core.js';
import {crossSection,sliceMesh,sliceSnapshot} from '../src/dual-slice.js';
import {basisFor,planarFace} from '../src/frames.js';
import {datumEdges,nearestDatum,workDatum,datumUV,localGridPoint} from '../src/work-datum.js';
import {scopedFaceGrid} from '../src/face-grid.js';
import {offsetPlaneGridFace} from '../src/offset-plane.js';

function near(a,b,eps=1e-6){assert(Math.abs(a-b)<eps,a+' ≠ '+b);}
const guard={id:'lock',target:'body',label:'ヒンジ穴',center:[3,1,0],size:[4,4,4],shape:'Z',mode:'both'};
const slide={label:'解錠',targets:['lock','lid'],motion:'slide',axisVector:[2,0,0],travel:2};
const pivot={label:'開く',targets:['lid'],motion:'rotate',axisVector:[0,0,6],angle:-90,origin:[1,0,0]};
test('portable workshop records are optional, detached from the caller and validated',()=>{
 restoreProduction(null);
 assert.deepEqual(productionFields(),{});
 const rows=[structuredClone(guard)];
 setProduction({guards:rows,sequence:[slide,pivot]});
 rows[0].center[0]=123;
 const saved=productionFields();
 assert.equal(saved.production.guards[0].center[0],3);
 restoreProduction(JSON.parse(JSON.stringify(saved)).production);
 assert.deepEqual(savedProduction().sequence,[slide,pivot]);
 assert.throws(()=>readGuards([guard,guard]));
 assert.throws(()=>readGuards([{...guard,center:[NaN,0,0]}]));
 assert.throws(()=>readSequence([{...pivot,axisVector:[0,0,0]}]));
 assert.throws(()=>readSequence([{...pivot,targets:['lid','lid']}]));
 assert.throws(()=>readSequence([{...pivot,angle:-361}]));
 restoreProduction(null);
});
test('a guard approval is limited to one edit and one document revision',()=>{
 restoreProduction(null);setProduction({guards:[guard]});
 const before=[{kind:'extrusion',id:'body',depth:2}],after=[{...before[0],depth:1}];
 const reject=()=>false;
 assert.throws(()=>validateProtectedEdit(before,after,reject),/保護/);
 validateProtectedEdit(before,[...before,{kind:'extrusion',id:'other'}],reject);
 validateProtectedEdit(before,[...before,{kind:'cadop',spec:{type:'printLayout'},outputs:[{id:'body'}]}],reject);
 markGuardCheck(before,after);validateProtectedEdit(before,after,reject);
 assert.throws(()=>validateProtectedEdit(before,after,reject));
 markGuardCheck(before,after);setProduction({guards:[{...guard,mode:'cut'}]});
 assert.throws(()=>validateProtectedEdit(before,after,reject));
 restoreProduction(null);validateProtectedEdit(before,after,reject);
});
test('independent manufacturing errors, corrective shift, and unachievable range',()=>{
 const value={low:.25,errorA:.1,errorB:.1,min:.1,max:.55},r=fitEnvelope(value);
 near(r.smallest,.05);near(r.largest,.45);near(r.shift,.05);
 assert(!r.hit&&r.tight&&!r.loose);
 near(fitEnvelope({...value,low:.7}).shift,-.35);
 const bad=fitEnvelope({...value,low:.1,high:.41});
 assert(bad.hit&&bad.loose&&bad.tight);assert.equal(bad.shift,null);near(bad.excess,.26);
 assert.throws(()=>fitEnvelope({...value,high:-.1}));
});
test('rigid groups carry previous poses into the following rotation',()=>{
 const steps=[slide,pivot],m=poseSequence(steps,2);
 assert.deepEqual(new T.Vector3().applyMatrix4(m.get('lock')).toArray(),[2,0,0]);
 const p=new T.Vector3().applyMatrix4(m.get('lid'));
 near(p.x,1);near(p.y,-1);
 const half=poseSequence(steps,.5);near(half.get('lid').elements[12],1);
 assert.deepEqual(stopPositions(steps,[{first:0},{first:-45}]),[0,1.5]);
 assert.equal(poseSequence(steps,0).size,0);
});
const base={id:'box',center:[0,0,5],vertices:new T.BoxGeometry(10,20,10).translate(0,0,5).attributes.position.array,volume:2000};
test('center of mass and supported side are consistent for each possible vertical axis',()=>{
 for(const up of ['+X','-X','+Y','-Y','+Z','-Z']){
  const b=balanceReport([base],{up});
  near(b.total,2.48);assert(b.stable);near(b.margin,5);assert.equal(b.polygon.length,4);
  near(b.angle,Math.atan2(5,up[1]==='Y'?10:5)*180/Math.PI);
 }
 assert.deepEqual(footprint([[2,1],[0,1],[1,1],[2,1]]),[[0,1],[2,1]]);
});
test('floating loads cannot increase the footprint or hide instability',()=>{
 const top={...base,id:'load',center:[14,0,18],vertices:[14,0,15,14,0,21]};
 const r=balanceReport([base,top],{weights:new Map([['box',1],['load',1]])});
 assert.deepEqual(r.contacts,['box']);near(r.margin,-2);assert.equal(r.direction,'+X');assert.equal(r.stable,false);
 near(balanceReport([base],{load:2.48,at:[14,0,18]}).margin,-2);
 assert.equal(balanceReport([{...base,vertices:[-5,0,0,5,0,0,0,5,10]}]).stable,false);
});
test('the build volume includes the joint projection even at the 2-piece limit',()=>{
 const opt={bed:[180,180,180],margin:3,joint:'pin',depth:4,orient:false};
 const limits=[[20,5,1],[364,20,10]],g=divisionGrid(limits,opt);
 assert.deepEqual(g.counts,[2,1,1]);near(g.cuts[0][0],190);
 const cells=cellsOf(g,limits);near(cells[0].hi[0],cells[1].lo[0]);
 assert.equal(divisionGrid([[0,0,0],[344.1,15,9]],opt).count,3);
 assert.equal(divisionGrid([[0,0,0],[344.1,15,9]],{...opt,joint:'none'}).count,2);
 assert.equal(divisionGrid([[0,0,0],[180,15,9]],{...opt,orient:true}).count,1);
 assert.equal(divisionGrid([[0,0,0],[260,260,9]],opt).count,4);
 assert.throws(()=>divisionGrid([[0,0,0],[1800,1800,1800]],opt));
});
test('runners pack all rows within the bed and reach actual side walls',()=>{
 const parts=Array.from({length:21},(_,i)=>({number:i+1,width:12+i%6,depth:18,height:12}));
 const frames=packFrames(parts,[75,70,50],3,3);
 assert(frames.length>1);
 assert.equal(frames.flatMap(f=>f.rows.flatMap(r=>r.parts)).length,21);
 for(const f of frames)assert(f.width<=69&&f.depth<=64);
 assert.throws(()=>packFrames([{...parts[0],height:60}],[50,50,50],3,3));
 const g=new T.BoxGeometry(10,6,4).translate(6,2,2);
 const s=gateSites({vertices:g.attributes.position.array,triangles:g.index.array},.6,.8);
 near(s.front,-1);near(s.back,5);assert(s.overlap>0&&s.overlap<.4);
 assert.throws(()=>gateSites({vertices:[],triangles:[]},.6,.8));
});
test('an assembly keeps the plate plan unless a newer print plan is selected',()=>{
 const kit={analysis:{plateSplit:{printSpec:{type:'printLayoutPlan',bed:[180,180,180]}}}};
 assert.deepEqual(assemblySource([kit]).plan.bed,[180,180,180]);
 const placement={spec:{type:'printLayout',bed:[250,250,250]}};
 const result=assemblySource([kit,placement]);
 assert.deepEqual(result.plan.bed,[250,250,250]);assert.deepEqual(result.source,[kit]);assert(result.moved);
});
function area(points){
 let a=0;
 for(let i=0;i<points.length;i+=6){
  const [x,y,u,v,w,h]=points.slice(i,i+6);a+=Math.abs((u-x)*(h-y)-(v-y)*(w-x))/2;
 }
 return a;
}
test('dual sections preserve holes in a translated, non-indexed solid',()=>{
 const shape=new T.Shape([[-5,-5],[5,-5],[5,5],[-5,5]].map(p=>new T.Vector2(...p)));
 shape.holes.push(new T.Path([[-1,-1],[-1,1],[1,1],[1,-1]].map(p=>new T.Vector2(...p))));
 const g=new T.ExtrudeGeometry(shape,{depth:4,bevelEnabled:false}),m=new T.Matrix4().makeTranslation(3,4,5);
 near(area(sliceMesh(g,m,'XY',7).triangles),96);
 near(area(sliceMesh(g,m,'XZ',4).triangles),32);
 assert.equal(sliceMesh(g,m,'YZ',-3).lines.length,0);
});
test('only visibility, transform and geometry changes invalidate the slice cache',()=>{
 const mesh=new T.Mesh(new T.BoxGeometry(30,10,5));
 const items=new Map([['a',mesh]]),s=sliceSnapshot(null,items);
 assert.equal(sliceSnapshot(s,items),s);
 const c=crossSection(s[0],'XY',0);near(area(c.triangles),300);assert.equal(crossSection(s[0],'XY',0),c);
 mesh.position.z=20;const s2=sliceSnapshot(s,items);assert.notEqual(s,s2);assert.equal(crossSection(s2[0],'XY',0),null);
 mesh.visible=false;assert.equal(sliceSnapshot(s2,items).length,0);
});
test('a selected corner becomes the local origin even on a tilted plane',()=>{
 const g=new T.BoxGeometry(10,8,4).rotateX(.38).rotateZ(.23).translate(1.125,2.25,3.875);
 const f=planarFace(g,8),edges=datumEdges(f);
 assert.equal(edges.length,4);
 const a=edges[0].start;
 assert.equal(nearestDatum(edges,a.toArray(),true),0);
 assert.equal(nearestDatum(edges,edges[2].getCenter(new T.Vector3()).toArray()),2);
 const datum=workDatum(f,a,edges[0]),b=basisFor(datum),q=a.clone().addScaledVector(b.u,10).addScaledVector(b.v,-20);
 const hit=q.clone().addScaledVector(b.u,.13);
 near(q.distanceTo(localGridPoint(hit,b,datum,datum.offset,10)),0);
 const [u,v]=datumUV(datum,b);near(a.dot(b.u)-u,0);near(a.dot(b.v)-v,0);
 const grid=scopedFaceGrid(offsetPlaneGridFace(datum),'face',10).grid;
 const pos=grid.geometry.attributes.position;
 for(let i=0;i<pos.count;i+=2){
  const t=pos.getX(i)===pos.getX(i+1)?pos.getX(i)-u:pos.getZ(i)-v;
  near(t/10,Math.round(t/10),1e-5);
 }
 const rev=basisFor(workDatum(f,a,edges[0],true,true));
 near(rev.u.dot(b.u),-1);near(rev.n.dot(b.n),-1);near(rev.v.dot(b.v),1);
});

test('assembly guide joins pinned rows independently before mating the rows',()=>{
 const cells=[[0,0,0],[1,0,0],[0,1,0],[1,1,0]].map((index,i)=>({id:'c'+i,index,number:i+1}));
 const order=cells.map(c=>({id:c.id,code:'P'+c.number})).reverse();
 const seams=[[0,1,0],[0,2,1],[1,3,1],[2,3,0]].map(([i,j,k])=>({a:'c'+i,b:'c'+j,k,kind:'pin'}));
 const plates=cells.map(c=>({placements:[{id:c.id}]}));
 assert(suggestSplitSteps(order,{cells,seams,plates}));
 assert.deepEqual(order.map(p=>p.id),cells.map(c=>c.id));
 assert.match(order[2].noteJa,/別に組む/);
 assert.match(order[3].noteEn,/Plate 4.*P3.*from the back/);
 assert.equal(order[3].direction,'+X');
 assert.equal(suggestSplitSteps(order,{cells:[],seams,plates}),false);
});

test('workshop suggests A1 mini projects only within the supported printer, bed and stock layer ranges',()=>{
 const profile=defaultPrintProfile();
 assert.equal(canExportA1Mini(profile),true);
 for(const [key,{project}] of Object.entries(presets.variants)){
  const [material,nozzle]=key.split('-');
  const value={...profile,material,nozzleDiameter:Number(nozzle),printer:'Bambu Lab A1 mini'};
  const min=Number(project.min_layer_height[0]),max=Number(project.max_layer_height[0]);
  for(const layerHeight of [min,max])assert.equal(canExportA1Mini({...value,layerHeight}),true);
  for(const layerHeight of [min-.01,max+.01])assert.equal(canExportA1Mini({...value,layerHeight}),false);
 }
 for(const mismatch of [{printer:'A1'},{bed:[180,180,250]},{material:'TPU'},{nozzleDiameter:.2}])
  assert.equal(canExportA1Mini({...profile,...mismatch}),false);
 assert.equal(canExportA1Mini(null),false);
});
