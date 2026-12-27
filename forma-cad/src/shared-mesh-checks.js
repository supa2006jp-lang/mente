import {fingerprint} from './display-store.js';
import {STL_INSPECTION_MAX_TRIANGLES,stlInspectionSummary} from './stl-mesh-health.js';

// Geometry-only key: ordinary and typed arrays use the same exact numeric
// representation. Never round coordinates or change the order of triangles.
// Invalid values cannot become valid indices through typed array coercion.
export async function sharedMeshKey({vertices:v,triangles:t}){
 if(!globalThis.crypto?.subtle||!v?.length||!t?.length||v.length%3||t.length%3||
    t.length>STL_INSPECTION_MAX_TRIANGLES*3||v.length>4_800_000||
    !(Array.isArray(v)||v instanceof Float32Array||v instanceof Float64Array)||
    !(Array.isArray(t)||t instanceof Uint32Array||t instanceof Uint16Array||t instanceof Uint8Array))return;
 for(let i=0;i<v.length;i++)if(!Number.isFinite(v[i]))return;
 for(let i=0;i<t.length;i++)if(!Number.isInteger(t[i])||t[i]<0||t[i]>=v.length/3)return;
 const [points,faces]=await Promise.all([fingerprint(v instanceof Float64Array?v:new Float64Array(v)),
  fingerprint(t instanceof Uint32Array?t:new Uint32Array(t))]);
 return points+'.'+faces;
}

// Only small proofs of clean, unchanged topology cross formats. No colours,
// repairs, identifiers, policy decisions or native CAD validity are shared.
export function rememberChecks(cache,proofs){
 const checks=cache?.checks;
 if(!checks)return;
 for(const [key,volume] of proofs){
  if(!key||!(volume>0&&Number.isFinite(volume)))continue;
  checks.delete(key);checks.set(key,volume);
  if(checks.size>384)checks.delete(checks.keys().next().value);
 }
}

export function sharedStlHit(body,volume){
 if(body.brep||!Array.isArray(body.vertices)||!Array.isArray(body.triangles)||!(volume>0))return;
 const {id,vertices,triangles}=body;
 const row={id,ok:true,complete:true,triangles:triangles.length/3,removedDegenerate:0,
  counts:{boundary:0,nonmanifold:0,orientation:0,duplicate:0},issues:[],segments:[],
  segmentsTruncated:false,volume,repaired:false,attempts:1};
 return {outputs:[{id,vertices:new Float64Array(vertices),triangles:new Uint32Array(triangles)}],
  inspection:stlInspectionSummary([row]),comparisons:[]};
}
