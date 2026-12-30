import {canSample,proofs} from './organic-products.js';
import {hasEars} from './organic-animals.js';

// Keep a standalone, editable specimen. No link to the original feature ID,
// unrelated fittings or pedestal. The producer clips the actual CAD solid
// before dividing it into colour regions, keeping the cut faces closed.
export function proofSpec(s,kind,whole=false){
 if(!canSample(s)||!Object.hasOwn(proofs,kind)||['left','right'].includes(kind)&&!hasEars(s))
  throw Error('今の作例で切り出せる場所を選んでください。');
 if(kind==='feet'&&!s.pedestal)throw Error('台座を付けてから切り出してください。');
 const out=structuredClone(s);
 out.type='organic';out.id=crypto.randomUUID();out.proofPiece=kind;
 delete out.fittings;
 delete out.fullProofBase;
 if(kind!=='feet')delete out.pedestal;
 else{
  if(whole)out.fullProofBase=true;
  if(out.pedestal.mode==='removable')out.pedestal.separate=true;
 }
 return out;
}
export function proofFile(spec,data){
 const title=proofs[spec.proofPiece];
 if(!title||!data.outputs?.length||data.outputs.some(p=>!p.brep||p.shapeMetrics?.solids===0))
  throw Error('試し刷りの立体を作れませんでした。サイズやポーズを確認してください。');
 const name='部分試し刷り ・ '+title;
 const f={id:spec.id,kind:'cadop',name,spec,...data};
 return JSON.stringify({format:'forma-cad',version:1,units:'mm',features:[f]},(_,v)=>ArrayBuffer.isView(v)?Array.from(v):v);
}
export function downloadProof(spec,data){
 const href=URL.createObjectURL(new Blob([proofFile(spec,data)],{type:'application/json'}));
 try{
  const link=document.createElement('a');link.href=href;
  link.download='FORMA-部分試し刷り-'+proofs[spec.proofPiece]+'.forma.json';
  document.body.append(link);try{link.click();}finally{link.remove();}
 }finally{setTimeout(()=>URL.revokeObjectURL(href),30000);}
}
