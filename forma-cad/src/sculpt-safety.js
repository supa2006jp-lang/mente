import {Vector3} from 'three';
import {inspectStlMesh} from './stl-mesh-health.js';
import {analyzeStl} from './stl-import-mesh.js';
// Preview and final CAD conversion use the same closed-surface checks.
export function inspectSculptSurface(mesh){
 const audit=inspectStlMesh(mesh);if(!audit.ok||audit.removedDegenerate)return {ok:false,reason:'topology',audit};
 const checked=analyzeStl({points:Array.from({length:mesh.vertices.length/3},(_,i)=>new Vector3(...mesh.vertices.slice(i*3,i*3+3))),triangles:Array.from({length:mesh.triangles.length/3},(_,i)=>mesh.triangles.slice(i*3,i*3+3))});
 const ok=!!checked.solidFaces&&!checked.repair&&!Object.values(checked.counts).some(n=>n!==0);
 return {ok,reason:ok?null:'intersection',audit,checked};
}
