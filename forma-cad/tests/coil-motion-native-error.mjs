import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as R from 'replicad';
import init from '../node_modules/replicad-opencascadejs/dist/replicad_single.js';
import {parallelCoilMotion} from '../src/coil-motion-pool.js';
import {coilNodeFactory} from './helpers/coil-node-factory.mjs';

R.setOC(await init({wasmBinary:await fs.readFile('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')}));
const body=R.makeBox([0,0,0],[10,10,10]),lid=body.clone(),workers=[];
try{
 const task={body,lid,q:{pitch:4,turns:2,radius:20,gap:.4,seam:0,jointLatch:false,rimSeat:false},samples:[0,.125,.5,1].map(turns=>({turns,deflection:0}))};
 await assert.rejects(parallelCoilMotion(task,null,{count:4,factory(){
  const worker=coilNodeFactory(),terminate=worker.terminate.bind(worker);worker.stopped=false;
  worker.terminate=()=>{worker.stopped=true;return terminate();};workers.push(worker);return worker;
 }}),/干渉/);
 assert.equal(workers.length,4);assert(workers.every(worker=>worker.stopped));
 console.log('PASS native collision errors reject the parallel job and terminate all four engines.');
}finally{body.delete();lid.delete();}
