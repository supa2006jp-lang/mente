const KEY='forma-rib-contact-dimensions-v1';
export function contactProfileKey(p){
 if(!p||typeof p.material!=='string'||!p.material.trim()||p.material.trim().length>40||!Number.isFinite(p.nozzleDiameter)||p.nozzleDiameter<.1||p.nozzleDiameter>3||!Number.isFinite(p.layerHeight)||p.layerHeight<.02||p.layerHeight>2||p.layerHeight>p.nozzleDiameter)return null;
 return JSON.stringify([p.material.normalize('NFKC').trim().toUpperCase(),Number(p.nozzleDiameter.toFixed(6)),Number(p.layerHeight.toFixed(6))]);
}
const valid=p=>p&&['contactWidth','contactHeight'].every(k=>p[k]===null||Number.isFinite(p[k])&&p[k]>=(k==='contactWidth'?.3:.1)&&p[k]<=3);
function records(storage){const rows=JSON.parse(storage?.getItem(KEY)||'[]');return Array.isArray(rows)?rows.filter(r=>r&&typeof r.key==='string'&&r.key.length<150&&valid(r.value)).slice(-64):[];}
export function rememberedContactSize(profile,storage=globalThis.localStorage){const fallback={contactWidth:null,contactHeight:null},key=contactProfileKey(profile);if(!key)return fallback;try{return {...(records(storage).find(r=>r.key===key)?.value||fallback)};}catch{return fallback;}}
export function rememberContactSize(profile,value,storage=globalThis.localStorage){const key=contactProfileKey(profile);if(!key||!valid(value))return false;try{let rows;try{rows=records(storage);}catch{rows=[];}storage?.setItem(KEY,JSON.stringify([...rows.filter(r=>r.key!==key),{key,value:{contactWidth:value.contactWidth,contactHeight:value.contactHeight}}].slice(-64)));return !!storage;}catch{return false;}}
// Called only after the native model change has succeeded.
export function rememberRibContextSize(action,plan,storage){
 if(!['size','editContacts'].includes(action.type)||action.type==='editContacts'&&!action.resize||action.rememberSize!==true)return true;
 try{storage??=globalThis.localStorage;const profiles=[...new Map((plan.profiles||[]).map(p=>[contactProfileKey(p),p])).values()];
 return profiles.length>0&&profiles.map(p=>rememberContactSize(p,{contactWidth:action.width,contactHeight:action.height},storage)).every(Boolean);}catch{return false;}
}
