export function ribPreviewState(dialog){
 const note=document.createElement('p');note.dataset.ribPreviewState='';note.setAttribute('role','status');note.hidden=true;note.style.cssText='padding:8px;border:1px solid #bd9655;border-radius:5px;color:#ffe0a2';dialog.querySelector('[data-status]').before(note);
 let root=null,materials=[];
 function reset(){for(const [material,opacity,transparent]of materials){material.opacity=opacity;material.transparent=transparent;material.needsUpdate=true;}materials=[];root=null;note.hidden=true;delete dialog.dataset.ribPreviewState;}
 function show(group,calculating=false){if(!group)return;const changed=root!==group;if(changed){reset();root=group;const seen=new Set();group.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){if(seen.has(m))continue;seen.add(m);materials.push([m,m.opacity,m.transparent]);m.transparent=true;m.opacity*=.55;m.needsUpdate=true;}});}note.hidden=false;note.textContent=calculating?'計算中：直前のプレビューを表示しています。':'未計算の変更があります。表示は直前のプレビューです。';dialog.dataset.ribPreviewState=calculating?'calculating':'stale';}
 return {show,reset};
}
