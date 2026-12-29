import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {readDrive,toleranceStack,driveValue} from '../src/assembly-values.js';
import {driveTransforms} from '../src/transmission-view.js';
import {productionFields,restoreProduction,setProduction,savedProduction} from '../src/production-records.js';

const near=(x,y,tol=1e-6)=>assert(Math.abs(x-y)<tol,x+' ≠ '+y);
const drive={driver:'a',follower:'b',axisA:'Z',axisB:'Z',centerA:[10,5,3],centerB:[50,5,3],mode:'gear',teethA:20,teethB:40,lead:1.25,reverse:true};
const chain=[{name:'内幅',value:20.4,sign:1,count:1,below:.1,above:.1},{name:'部品',value:10,sign:-1,count:2,below:.1,above:.1}];
test('a stack sums both signed asymmetric limits and repeated items',()=>{
 const r=toleranceStack(chain);
 assert.deepEqual([r.min,r.nominal,r.max],[.1,.4,.7]);
 const q=toleranceStack([chain[0],{...chain[1],below:.07,above:.25}]);
 near(q.min,-.2);near(q.max,.64);near(q.contributions[1].range,.64);
 assert.throws(()=>toleranceStack([chain[0],chain[0]]));
 assert.throws(()=>toleranceStack([{...chain[0],count:.5},chain[1]]));
});
test('drive ratio can be back-driven and each gear keeps its own rotation centre',()=>{
 const {matrices,output}=driveTransforms(drive,180);
 near(output,-90);
 const point=(p,id)=>new Vector3(...p).applyMatrix4(matrices.get(id));
 near(point([11,5,3],'a').x,9);near(point([51,5,3],'b').y,4);
 near(driveValue(drive,-90,true).angle,180);
 const screw=driveTransforms({...drive,mode:'screw',axisB:'X',reverse:false},720);
 near(screw.output,2.5);near(screw.matrices.get('b').elements[12],2.5);
 assert.throws(()=>readDrive({...drive,follower:drive.driver}));
 assert.throws(()=>readDrive({...drive,lead:0}));
});
test('motion pairs and tolerance data stay local to their project',()=>{
 restoreProduction();setProduction({chain,drive});const data=productionFields();
 assert.equal(data.production.chain.length,2);
 restoreProduction();assert.deepEqual(productionFields(),{});
 restoreProduction(data.production);assert.deepEqual(savedProduction().drive,drive);
 restoreProduction();
});

import {planCable} from '../src/path-planner.js';
test('route retains tangent radius, includes hollow-wall clearance, and handles direct runs',()=>{
 const spec={start:[-28,0,0],end:[28,0,0],radius:5,diameter:4,clearance:1,wall:.8,avoid:['a']},boxes=[{min:[-10,-10,-5],max:[10,10,5]}];
 const plan=planCable(spec,boxes);
 assert(plan.length>56);assert.equal(plan.bends,2);
 for(const edge of plan.segments.filter(e=>e.length===3))near(Math.hypot(...edge[0].map((v,i)=>v-edge[2][i])),5*Math.SQRT2);
 assert.throws(()=>planCable({...spec,radius:2},boxes));
 assert.throws(()=>planCable({...spec,wall:2},boxes));
 assert.equal(planCable({...spec,avoid:[]},[]).length,56);
});

import {sectionValues,screenLayers,sectionOverlay} from '../src/layer-strength.js';
import {BoxGeometry} from 'three';
test('section estimate integrates a rectangle, ranks layer direction and isolates the root',async()=>{
 const r=sectionValues([0,0,4,0,4,10,4,10,0,10,0,0]);
 near(r.area,40);near(r.inertia,10*4**3/12);near(r.mid,2);
 const b=new BoxGeometry(40,10,4);
 const cube={vertices:b.attributes.position.array,triangles:b.index.array};
 const report=await screenLayers(cube,{anchor:[-20,0,0],point:[20,0,0],force:[0,0,-1]});
 const worst=report.options.at(-1);
 assert.equal(worst.up[0],'x');
 assert.equal(report.checked,40);
 assert(worst.worst.z<1);near(worst.worst.area,40);assert(worst.index>report.options[0].index);
 const colors=sectionOverlay(report,worst);assert(colors.some(p=>p.tint===0xd92326));
 await assert.rejects(()=>screenLayers(cube,{anchor:[0,0,0],point:[0,0,0],force:[1,0,0]}));
});

import {drawingDriver,planDrawingEdit,verifyDrawingEdit} from '../src/drawing-drive.js';
import {sketchFreedom} from '../src/sketch-freedom.js';
import {addSketchConstraint} from '../src/sketch-constraints.js';
import {defaults} from '../src/geometry.js';
import {checkPlateContours} from '../src/whole-slice.js';
import {readSupportSliceLayers} from '../src/print-support-slice-paths.js';

const block={...defaults,kind:'extrusion',name:'原型',id:'body',width:20,height:20,depth:-10};
test('Drawing dimensions resolve by axis, center and limits, including negative and symmetric depth',()=>{
 const data={bounds:[[-10,-10,-10],[10,10,0]]};
 const w={view:'front',kind:'horizontal',a:[-10,0],b:[10,0]};
 const dimension=(d=w,f=block,extra=[],box=data)=>drawingDriver({features:[...extra,f],targets:[f.id],d,data:box});
 const width=dimension();
 assert.equal(width.key,'width');
 assert.equal(dimension({...w,kind:'aligned',a:w.b,b:w.a}).key,'width');
 assert.equal(dimension({...w,kind:'aligned',b:[10,1]}).id,undefined);
 assert.equal(dimension(w,{...block,angle:90}).key,'height');
 assert.equal(dimension(w,{...block,angle:45}).id,undefined);
 assert.equal(dimension(w,{...block,x:2}).id,undefined);
 assert.equal(dimension({...w,displayValue:23}).id,undefined);
 assert.match(dimension(w,{...block,dimensionLinks:{width:'base'}}).reason,/式/);
 assert.match(dimension(w,{...block,sketchMirrorLink:{enabled:true}}).reason,/連動/);
 assert.deepEqual(planDrawingEdit([block],width,30).next[0],{...block,width:30});
 const side={view:'right',kind:'vertical',a:[0,10],b:[0,0]};
 assert.equal(dimension({...side,kind:'aligned'}).key,'depth');
 assert.equal(planDrawingEdit([block],dimension(side),20).next[0].depth,-20);
 const sym={...block,symmetric:true,depth:5,z:-5};
 assert.equal(planDrawingEdit([sym],dimension(side,sym),20).next[0].depth,10);
 assert.throws(()=>planDrawingEdit([block],width,0));
 assert.throws(()=>verifyDrawingEdit(width,40,data));
 assert.doesNotThrow(()=>verifyDrawingEdit(width,20,data));
 const sketch={...block,kind:'sketch',id:'sketch'};
 assert.equal(dimension(w,{...block,region:{plane:'XY',offset:0,sourceIds:['sketch']}},[sketch]).id,'sketch');
 const circle={view:'top',kind:'radius',center:[0,0],radius:4};
 const hole={...block,id:'cut',target:'body',profile:'circle',operation:'cut',diameter:8,hole:true};
 assert.equal(dimension(circle,block,[hole]).id,'cut');
 assert.equal(dimension(circle,block,[hole,{...hole,id:'dup'}]).id,undefined);
 assert.equal(dimension({...circle,center:[1,0]},block,[hole]).id,undefined);
 assert.equal(planDrawingEdit([block,hole],dimension(circle,block,[hole]),3).next[1].diameter,6);
});
test('Sketch mobility uses independent gradient rank, tangents and disabled constraints',()=>{
 const a={...block,profile:'line',kind:'sketch',id:'line',groupId:'g',angle:0};
 const ref={featureId:a.id,index:0};
 const fixed=addSketchConstraint([a],'fixed',ref);
 assert.deepEqual(sketchFreedom(fixed).shapes[0].points.map(p=>p.dirs.length),[0,2]);
 const horizontal=addSketchConstraint(fixed,'horizontal',ref);
 const points=sketchFreedom(horizontal).shapes[0].points;
 assert.equal(points[1].dirs.length,1);near(Math.abs(points[1].dirs[0][0]),1);
 const full=addSketchConstraint(horizontal,'length',ref,undefined,{value:20});
 assert.equal(sketchFreedom(full).free,0);
 assert.equal(sketchFreedom(full.map(f=>({...f,sketchConstraintsEnabled:false}))).free,2);
 const redundant=addSketchConstraint(full,'fixed',{...ref,index:1});
 assert.equal(sketchFreedom(redundant).dof,0);
 const rotation=addSketchConstraint(fixed,'length',ref,undefined,{value:20});
 near(Math.abs(sketchFreedom(rotation).shapes[0].points[1].dirs[0][1]),1);
 assert.equal(sketchFreedom([{...a,profile:'circle'}]).free,1);
});
test('Toolpaths must cover the model perimeter, including when support paths are present',()=>{
 const g=new BoxGeometry(10,10,.2);g.translate(5,5,.1);
 const part={vertices:g.attributes.position.array,triangles:g.index.array};
 const gcode='M83\n; Z_HEIGHT: 0.2\n; LAYER_HEIGHT: 0.2\n; FEATURE: Outer wall\nG0 X0 Y0 Z0.2\nG1 X10 E1\nG1 Y10 E1\nG1 X0 E1\n; LAYER_HEIGHT: 0.68\n';
 const missing=gcode+'; FEATURE: Support\nG1 Y0 E1\n';
 assert.equal(readSupportSliceLayers(missing).layers[0].height,.2);
 assert.equal(checkPlateContours([part],gcode+'G1 Y0 E1\n').missing,0);
 const check=checkPlateContours([part],missing);
 assert.equal(check.missing,1);assert(check.rows[0].red.length>0);
 assert.throws(()=>checkPlateContours([part],gcode.replaceAll('X10','X1000')),/位置/);
 g.dispose();
});

import {zipSync,strToU8} from 'three/addons/libs/fflate.module.js';
import {plateModel} from '../src/plate-model.js';
test('Studio empty build uses a companion, plate-specific instances and object-scoped modifiers',()=>{
 const zip=entries=>zipSync(Object.fromEntries(Object.entries(entries).map(([name,text])=>[name,strToU8(text)])));
 const root='3D/3dmodel.model';
 const sliced=zip({[root]:'<model><resources/><build/></model>','Metadata/plate_1.gcode':'first','Metadata/plate_2.gcode':'second'});
 const triangle='<model><resources><object id="1"><mesh><vertices><vertex x="0" y="0" z="0"/><vertex x="1" y="0" z="0"/><vertex x="0" y="1" z="0"/></vertices><triangles><triangle v1="0" v2="1" v3="2"/></triangles></mesh></object></resources></model>';
 const object=id=>'<object id="'+id+'"><components><component p:path="/3D/Objects/part'+id+'.model" objectid="1"/></components></object>';
 const item=(id,x)=>'<item objectid="'+id+'" transform="1 0 0 0 1 0 0 0 1 '+x+' 0 0"/>';
 const meta=(k,v)=>'<metadata key="'+k+'" value="'+v+'"/>';
 const instance=(obj,n)=>'<model_instance>'+meta('object_id',obj)+meta('instance_id',n)+'</model_instance>';
 const plate=(n,instances)=>'<plate>'+meta('plater_id',n)+instances+'</plate>';
 const original=zip({
  [root]:'<model><resources>'+object(2)+object(3)+'</resources><build>'+item(2,4)+item(3,8)+item(2,220)+'</build></model>',
  '3D/Objects/part2.model':triangle,'3D/Objects/part3.model':triangle,
  'Metadata/model_settings.config':'<config><object id="2"><part id="1" subtype="normal_part"/></object><object id="3"><part id="1" subtype="modifier_part"/></object>'+plate(1,instance(2,0)+instance(3,0))+plate(2,instance(2,1))+'</config>'
 });
 assert.deepEqual(plateModel(sliced,3),{plates:[1,2],missingPlate:true});
 assert.equal(plateModel(sliced,1).needsOriginal,true);
 assert.throws(()=>plateModel(original,1),/印刷経路がありません/);
 for(const n of [1,2]){
  const result=plateModel(sliced,n,original);
  assert(result.external);assert.equal(result.parts.length,1);
  assert.equal(result.parts[0].vertices[0],n===1?4:220);
  assert.equal(result.gcode,n===1?'first':'second');
 }
});
