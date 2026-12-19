import * as R from 'replicad';
import {measurePhase} from './phase-timings.js';

// The document already stores the render mesh. BREP only needs exact surfaces,
// curves and topology, not another copy of their cached triangulations.
// Deserialize independently: shallow CAD clones share face caches with inputs.
export function serializeCadShape(shape){
 return measurePhase('save',()=>compactBrep(shape.serialize()));
}
export function compactBrep(brep){
 const copy=R.deserializeShape(brep).asShape3D();
 try{return serializeWithoutMesh(copy);}
 finally{copy.delete();}
}

// Only for independent shapes owned by the caller, after all mesh reads.
export function serializeWithoutMesh(shape){
 R.getOC().BRepTools.Clean(shape.wrapped,false);
 return shape.serialize();
}
