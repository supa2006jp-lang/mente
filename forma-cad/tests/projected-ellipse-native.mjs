import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {measureVolume,setOC} from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {featureSolid} from '../src/kernel.js';
import {defaults,validateProject} from '../src/geometry.js';
import {findRegions} from '../src/regions.js';
import {projectSketch,projectionEdge} from '../src/sketch-projection.js';

setOC(await init({wasmBinary:await readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const eq=(a,b)=>assert.ok(Math.abs(a-b)<Math.max(1e-8,Math.abs(b)*1e-9),a+' != '+b);
function project(radius,cosine,reverse=false){
 const center=[4,3,7],points=[];
 for(let i=0;i<=64;i++){
  const a=(reverse?-1:1)*i*Math.PI/32;
  points.push([4+radius*Math.cos(a),3+radius*Math.sin(a),7]);
 }
 const edge=projectionEdge({bodyId:'rim',circle:{center,radius,points}});
 const c=cosine,s=Math.sqrt(1-c*c);
 const target={plane:'CUSTOM',offset:11,frame:{u:[.6*c,.8*c,-s],v:[-.8,.6,0],n:[.6*s,.8*s,c]}};
 return projectSketch([edge],target)[0];
}
function check(f,area,edgeCount){
 const body=featureSolid({...f,kind:'extrusion',depth:6});
 try{
  const edges=body.edges;
  try{
   assert.equal(edges.filter(e=>e.geomType==='ELLIPSE').length,edgeCount);
   eq(measureVolume(body),area*6);
  }finally{edges.forEach(edge=>edge.delete());}
 }finally{body.delete();}
}

for(const cosine of [.5,.9999998,.003,-.6]){
 const f=project(9,cosine),area=Math.PI*81*Math.abs(cosine);
 assert.equal(f.profile,'ellipse');assert.equal(f.points,undefined);
 eq(f.width,18);eq(f.height,18*Math.abs(cosine));
 check(f,area,2);
 const [region]=findRegions([f]);
 assert.equal(region.ellipses.length,1);eq(region.area,area);
 check({...defaults,profile:'region',plane:region.plane,frame:region.frame,region},area,2);
}
const outer=project(12,.4),inner=project(6,.4,true);
const region=findRegions([outer,inner]).find(r=>r.holes.length);
assert.equal(region.ellipses.length,2);
const f={...defaults,id:'test',name:'楕円環',kind:'extrusion',profile:'region',plane:region.plane,frame:region.frame,region};
const data=JSON.parse(JSON.stringify({format:'forma-cad',version:1,units:'mm',features:[outer,inner,f]}));
validateProject(data);
check(data.features.at(-1),Math.PI*(12**2-6**2)*.4,4);
console.log('Native elliptical edges and analytic extrusion volumes verified including holes, nearly circular and narrow projections.');
