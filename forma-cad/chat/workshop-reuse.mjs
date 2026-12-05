import {bodyOutputIds} from '../src/project-display-data.js';
export async function hashValue(value){const data=new TextEncoder().encode(JSON.stringify(value));return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),n=>n.toString(16).padStart(2,'0')).join('');}
// Feature digests include native parameters, geometry, removals, appearance and recipes.
// The conservative history prefix also invalidates downstream native dependencies.
export async function workshopSource(document){const bodies={},prefix=[];for(const f of document.features){const digest=await hashValue(f);prefix.push(digest);for(const id of f.cadResult?.remove||f.remove||[])delete bodies[id];for(const id of bodyOutputIds(f))bodies[id]=await hashValue(f.chatRecipe?[digest]:prefix);}return {bodies,dimensions:await hashValue(document.namedDimensions||{})};}
export function reusableWorkshopParts(saved,design,source,settings,message){
 if(!saved?.source||saved.message!==message||JSON.stringify(saved.requestSettings)!==JSON.stringify(settings)||saved.source.dimensions!==source.dimensions||saved.design.layout!==design.layout)return [];
 const old=new Map(saved.design.parts.map(p=>[p.key,p])),pending=new Set(saved.pending.map(p=>p.key));
 return saved.generated.filter(([key])=>{const p=design.parts.find(p=>p.key===key),prior=old.get(key);if(!p||!prior||pending.has(key)||JSON.stringify({...prior,bounds:[]})!==JSON.stringify({...p,bounds:[]}))return false;const deps=[...new Set([...(p.dependencies??Object.keys(saved.source.bodies)),...p.targets])];return deps.every(id=>saved.source.bodies[id]&&saved.source.bodies[id]===source.bodies[id]);});
}
