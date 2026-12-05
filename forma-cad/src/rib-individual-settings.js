import {reinforcementRibSettings} from './reinforcement-rib-settings.js';
import {individualHeightLocks} from './rib-height-locks.js';
// Materialise each part's old settings before changing the root settings of a
// batch. Root-level manual contacts and pins must not spill into another part.
export function preserveIndividualRibParts(next,input,analysis){
 if(!next.targets?.length)return;
 const {targets,overrides,autoDirection,...base}=input;next.overrides??={};
 for(const target of targets){const part=analysis.parts?.find(p=>p.target===target)?.analysis||analysis,combined={...base,...overrides?.[target],target,direction:part.direction??overrides?.[target]?.direction??input.direction,heightLocks:individualHeightLocks(input,target)};delete combined.targets;delete combined.overrides;delete combined.autoDirection;next.overrides[target]=reinforcementRibSettings(combined);}
}
