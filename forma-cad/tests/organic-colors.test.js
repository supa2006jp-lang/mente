import test,{before} from 'node:test';
import assert from 'node:assert/strict';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import fs from 'node:fs';
import {BufferGeometry,Float32BufferAttribute,Mesh,MeshStandardMaterial} from 'three';
import {runOperation} from '../src/kernel.js';
import {batchedDisplayMesh,batchedStlMesh} from '../src/stl-cad-mesh.js';
import {cadMesh} from '../src/cad-mesh.js';
import {defaults} from '../src/geometry.js';
import {bodyAppearances} from '../src/body-appearance.js';
import {modelColorSources,applyModelPalette} from '../src/model-four-colors.js';
import {organicPreset} from '../src/organic-profile.js';
import {tintGeometry} from '../src/organic-region-view.js';
import {colorRegions,paintId,inks} from '../src/organic-regions.js';

before(async()=>R.setOC(await init({wasmBinary:fs.readFileSync(new URL('../node_modules/replicad-opencascadejs/dist/replicad_single.wasm',import.meta.url))})));
test('bounded display batches preserve precise coordinates, normals, topology and selection IDs',()=>{
 const face=R.makePolygon(Array.from({length:132},(_,i)=>[31*Math.cos(i*Math.PI/66),31*Math.sin(i*Math.PI/66),0]));
 const v=new R.Vector([0,0,17]),stock=R.basicFaceExtrusion(face,v),tool=R.makeCylinder(5,21,[0,0,-2]);
 let shape;
 try{
  shape=stock.cut(tool);
  const options={tolerance:.08,angularTolerance:.15};
  const full=cadMesh(shape,options);
  assert.ok(full.faceGroups.length>=128);
  R.getOC().BRepTools.Clean(shape.wrapped,true);
  assert.deepEqual(batchedDisplayMesh(shape),full);
  R.getOC().BRepTools.Clean(shape.wrapped,true);
  const {normals,...stl}=full;
  assert.deepEqual(batchedStlMesh(shape,options),stl);
  assert.equal(batchedDisplayMesh(tool),null);
 }finally{shape?.delete();tool.delete();stock.delete();v.delete();face.delete();}
});

const base={...defaults,kind:'extrusion',name:'母材',id:'box',profile:'rect',width:40,height:30,depth:12};
const spot={id:1,kind:'oval',normal:[0,0,1],center:[-10,0,12],width:8,height:6,depth:3,ink:1,mirror:true};
const loop={id:2,kind:'lasso',normal:[0,0,1],center:[0,0,12],right:[1,0,0],
 loop:[[-4,-5],[4,-5],[4,-1],[2,4],[-1,1],[-4,4]],through:true,depth:2,ink:2};
const spec={...organicPreset('body'),id:'model',blobs:[],targets:['box'],regions:[spot,loop,{...spot,mirror:false,center:[-10,0,12],width:4,height:4,id:3,ink:3}]};
const op=(f,s)=>({id:s.id,kind:'cadop',name:'造形',spec:s,...runOperation(f,s)});
test('four colours are real, complementary solids, stable IDs and recolourable through the palette',()=>{
 const m=colorRegions(spec);
 assert.deepEqual([paintId(m,10,0,11),paintId(m,1,0,1),paintId(m,-10,0,11),paintId(m,-10,0,7)],[1,2,3,0]);
 const result=op([base],spec),features=JSON.parse(JSON.stringify([base,result]));
 const ids=result.outputs.map(o=>o.id);
 assert.deepEqual(ids,['model','model-region-1','model-region-2','model-region-3']);
 assert.deepEqual(result.remove,['box']);
 assert.deepEqual(result.analysis.organic.partNames.map(p=>p.id),ids);
 assert.equal(result.analysis.organic.partNames[0].name,'本体');
 const bodies=result.outputs.map(o=>R.deserializeShape(o.brep).asShape3D());
 try{
  assert(Math.abs(bodies.reduce((v,m)=>v+R.measureVolume(m),0)-40*30*12)<.001);
  for(let i=0;i<bodies.length;i++)for(const b of bodies.slice(i+1)){
   const both=bodies[i].intersect(b);try{assert(Math.abs(R.measureVolume(both))<1e-6);}finally{both.delete();}
  }
 }finally{bodies.forEach(b=>b.delete());}
 const apps=bodyAppearances(features);
 assert.deepEqual(ids.map(id=>apps.get(id)?.color),inks);
 const meshes=new Map(result.outputs.map(o=>{
  const geo=new BufferGeometry().setAttribute('position',new Float32BufferAttribute(o.vertices,3)).setIndex(o.triangles);
  const mesh=new Mesh(geo,new MeshStandardMaterial());mesh.userData.bodyAppearance=apps.get(o.id);
  return [o.id,mesh];
 }));
 const source=modelColorSources(features,meshes,ids,id=>id);
 assert.equal(source.parts.length,4);
 const painted=applyModelPalette(features,source.bodies,new Map([[inks[1],'#444444']]));
 assert.equal(bodyAppearances(painted).get(ids[1]).color,'#444444');
 assert.equal(bodyAppearances(painted).get(ids[3]).color,inks[3]);
});
test('split a curved generated model without an interface gap, reject crossings or a miss',()=>{
 const s={...organicPreset('body'),id:'head',blobs:[[0,0,0,32,25,30]],detail:'draft',
  regions:[{...spot,center:[6,-10,3],normal:[0,-1,0],width:6,height:5,depth:4}]};
 const f=op([],s),info=f.analysis.organic;
 assert.equal(f.outputs.length,2);
 assert(Math.abs(info.originalVolume-info.regions.reduce((v,b)=>v+b.volume,0))<.001);
 assert.throws(()=>colorRegions({...s,regions:[{...loop,loop:[[0,0],[3,2],[2,0],[0,4]]}]}),/交差/);
 assert.throws(()=>op([base],{...spec,regions:[{...spot,center:[130,0,3]}]}),/色分け/);
});

test('preview clips a shallow inlay to a flat face and follows a concave hand-drawn boundary',()=>{
 const geo=new BufferGeometry().setAttribute('position',new Float32BufferAttribute([
  -40,-30,12,40,-30,12,0,50,12,-40,-30,0,40,-30,0,0,50,0],3));
 geo.computeVertexNormals();
 const r={kind:'lasso',id:1,center:[0,0,12],normal:[0,0,1],loop:[[0,0],[8,0],[8,3],[3,3],[3,6],[0,6]],depth:2,ink:1};
 const frame=colorRegions({regions:[r]})[0].tools[0];
 for(const [depth,area] of [[2,33],[Infinity,66]]){
  const out=tintGeometry(geo,frame,depth),p=out.attributes.position;
  let total=0;
  for(let j=0;j<p.count;j+=3){
   const a=p.getX(j),b=p.getY(j);
   total+=.5*Math.abs((p.getX(j+1)-a)*(p.getY(j+2)-b)-(p.getX(j+2)-a)*(p.getY(j+1)-b));
   if(depth===2)assert.equal(p.getZ(j),12);
  }
  assert(Math.abs(total-area)<.0001);out.dispose();
 }
 geo.dispose();
});
