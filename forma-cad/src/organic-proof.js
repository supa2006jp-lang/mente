import {saveStl} from './save-stl.js';
import {canFinish,canSample,proofs} from './organic-products.js';
import {hasEars} from './organic-animals.js';

// Keep a standalone, editable specimen. No link to the original feature ID,
// unrelated fittings or pedestal. The producer clips the actual CAD solid
// before dividing it into colour regions, keeping the cut faces closed.
export function proofSpec(s,kind,whole=false,clip=null){
 if(!(kind==='custom'?canFinish(s):canSample(s))||!Object.hasOwn(proofs,kind)||['left','right'].includes(kind)&&!hasEars(s))
  throw Error('今の作例で切り出せる場所を選んでください。');
 if(kind==='feet'&&!s.pedestal)throw Error('台座を付けてから切り出してください。');
 const out=structuredClone(s);
 out.type='organic';out.id=crypto.randomUUID();out.proofPiece=kind;
 delete out.fittings;
 delete out.kit;delete out.proofClip;
 if(kind==='custom'){
  if(!clip)throw Error('試し刷りの範囲を囲んでください。');
  out.proofClip=structuredClone(clip);
 }
 if(out.sizeLock?.complete)delete out.sizeLock;
 delete out.fullProofBase;
 if(kind!=='feet')delete out.pedestal;
 else{
  if(whole)out.fullProofBase=true;
  if(out.pedestal.mode==='removable')out.pedestal.separate=true;
 }
 return out;
}
function checkProof(spec,outputs){
 if(!Object.hasOwn(proofs,spec.proofPiece)||!outputs?.length||outputs.some(p=>!p.brep||p.shapeMetrics?.solids===0))
  throw Error('試し刷りの立体を作れませんでした。サイズやポーズを確認してください。');
}
export function proofFile(spec,data){
 checkProof(spec,data.outputs);
 const title=proofs[spec.proofPiece];
 const name='部分試し刷り ・ '+title;
 const f={id:spec.id,kind:'cadop',name,spec,...data};
 return JSON.stringify({format:'forma-cad',version:1,units:'mm',features:[f]},(_,v)=>ArrayBuffer.isView(v)?Array.from(v):v);
}
export function downloadProof(spec,data){
 download(proofFile(spec,data),'FORMA-部分試し刷り-'+proofs[spec.proofPiece]+'.forma.json','application/json');
}
// Ask for the save location during the click. Only then run both jobs using
// the same revision and cancellation signal; the original spec stays intact.
export function exportProofStl(spec,run,isCurrent){
 return saveStl(async()=>{
  if(!isCurrent())throw new DOMException('中止','AbortError');
  const {outputs}=await run([],{...spec,proofSingle:true});
  if(!isCurrent())throw new DOMException('中止','AbortError');
  checkProof(spec,outputs);
  const {createPreciseStl}=await import('./stl-export-mesh.js');
  return createPreciseStl(outputs.map(({id,brep})=>({id,brep})),run,{isCurrent});
 },download,{suggestedName:'FORMA-部分試し刷り-'+proofs[spec.proofPiece]+'.stl',isCurrent});
}
export function download(data,name,type){
 const href=URL.createObjectURL(new Blob([data],{type}));
 try{
  const link=document.createElement('a');link.href=href;
  link.download=name;
  document.body.append(link);try{link.click();}finally{link.remove();}
 }finally{setTimeout(()=>URL.revokeObjectURL(href),30000);}
}
