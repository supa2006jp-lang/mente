import {applySculptStroke} from './sculpt-mesh.js';
import {readSculptLayers,sculptLayerWeight} from './sculpt-studio.js';
export const SCULPT_MAX_STROKES=10000;
export const SCULPT_CHECKPOINT_INTERVAL=300;
// Runtime-only checkpoints. Saved projects always retain the complete operation
// log; geometry from an untrusted file is never accepted as a replay shortcut.
let context='',checkpoints=[];
const meshKey=m=>JSON.stringify([m.vertices,m.triangles,m.maxTriangles]);
function selectContext(reference,layers){const key=meshKey(reference)+'|'+JSON.stringify(layers?.map(({id,visible,strength})=>({id,visible,strength})));if(key!==context){context=key;checkpoints=[];}}
export function storeSculptCheckpoint(reference,strokes,layers,mesh){
 if(!strokes.length||strokes.length%SCULPT_CHECKPOINT_INTERVAL)return;
 selectContext(reference,layers);const prefix=JSON.stringify(strokes),existing=checkpoints.find(c=>c.prefix===prefix);if(existing)return;
 const {displayMesh,diagnostic,...saved}=mesh;checkpoints.push({count:strokes.length,prefix,mesh:saved});if(checkpoints.length>4)checkpoints.shift();
}
export function replaySculptStrokes(reference,strokes,layers,progress=()=>{}){
 if(!Array.isArray(strokes)||strokes.length>SCULPT_MAX_STROKES)throw Error('1回の編集は10,000計算点までです。モデルを確定して続けてください。');layers=readSculptLayers(layers);selectContext(reference,layers);
 let mesh=reference,start=0;
 for(const c of checkpoints)if(c.count<=strokes.length&&c.count>start&&JSON.stringify(strokes.slice(0,c.count))===c.prefix){mesh=c.mesh;start=c.count;}
 progress({done:start,total:strokes.length,cached:start});
 for(let i=start;i<strokes.length;i++){mesh=applySculptStroke(mesh,strokes[i],{reference,layerWeight:sculptLayerWeight(strokes[i],layers),allowNoop:!!layers});if((i+1)%SCULPT_CHECKPOINT_INTERVAL===0)storeSculptCheckpoint(reference,strokes.slice(0,i+1),layers,mesh);if(i%20===0||i===strokes.length-1)progress({done:i+1,total:strokes.length,cached:start});}
 return {mesh,cached:start};
}
export function clearSculptCheckpoints(){context='';checkpoints=[];}
export function sameSculptBase(a,b){return a===b||meshKey(a)===meshKey(b)&&JSON.stringify(a.mask||[])===JSON.stringify(b.mask||[])&&JSON.stringify(a.regions||[])===JSON.stringify(b.regions||[]);}
