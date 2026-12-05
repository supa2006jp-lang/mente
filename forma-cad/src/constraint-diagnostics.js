import {solveSketchConstraints,sketchConstraints,constraintRefs} from './sketch-constraints.js';
export function constraintDiagnosticError(error,features){
 if(error.constraintDiagnostics||!/(拘束|固定)/.test(String(error.message)))return error;
 const sketches=features.filter(f=>f.kind==='sketch'),all=sketchConstraints(sketches).filter(c=>c.enabled!==false),failed=error.constraintIds||all.map(c=>c.id),ids=new Set(failed),bodies=new Set(all.filter(c=>ids.has(c.id)).flatMap(c=>constraintRefs(c).map(r=>r.featureId)));
 let changed=true;while(changed){changed=false;for(const c of all)if(constraintRefs(c).some(r=>bodies.has(r.featureId))&&!ids.has(c.id)){ids.add(c.id);constraintRefs(c).forEach(r=>bodies.add(r.featureId));changed=true;}}
 error.constraintDiagnostics={version:1,failed,related:[...ids],sketches:structuredClone(sketches)};return error;
}
export function previewConstraintRelease(diagnostics,ids,before){
 const allowed=new Set(diagnostics.related),chosen=new Set(ids);if(!chosen.size||[...chosen].some(id=>!allowed.has(id)))throw Error('OFFにする拘束を選択してください。');
 const proposed=diagnostics.sketches.map(f=>({...f,...(f.sketchConstraints?{sketchConstraints:f.sketchConstraints.map(c=>chosen.has(c.id)?{...c,enabled:false}:c)}:{})}));
 const solved=solveSketchConstraints(proposed,{before:before.filter(f=>f.kind==='sketch')}),byId=new Map(solved.map(f=>[f.id,f]));return before.map(f=>byId.get(f.id)||f);
}
export function reportConstraintProblem(error,options){if(error?.constraintDiagnostics&&typeof window!=='undefined')window.dispatchEvent(new CustomEvent('forma-constraint-problem',{detail:{error,...options}}));}
