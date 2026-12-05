const ribTypes=new Set(['reinforcementRibSupport','reinforcementRibLayout']);
// Preserve a rib's ownership through later edits of the same body ID. Editing that
// feature uses the normal history replay, so subsequent operations remain intact.
export function selectedRibFeature(features,selected){
 if(!selected.length)return null;const owners=new Map();
 for(const f of features){
  const outputs=f.outputs||f.cadResult?.outputs||[],previous=new Map(owners);
  for(const id of f.remove||f.cadResult?.remove||[])owners.delete(id);
  if(f.kind==='extrusion'&&(f.operation==='new'||!f.target))owners.delete(f.id);
  for(const o of outputs){if(ribTypes.has(f.spec?.type)){if(f.spec.releasedTargets?.includes(o.id)||f.spec.type==='reinforcementRibLayout'&&(f.spec.addRibs===false||Array.isArray(f.spec.supportTargets)&&!f.spec.supportTargets.includes(o.id)))owners.delete(o.id);else owners.set(o.id,f);}else if(previous.has(o.id))owners.set(o.id,previous.get(o.id));else owners.delete(o.id);}
 }
 const feature=owners.get(selected[0]);return feature&&selected.every(id=>owners.get(id)===feature)?feature:null;
}
