import {sameValue} from './document-values.js';

// Saved settings are merged, never cleared, by project restore. In particular
// an empty list must not access storage or cause another draft invalidation.
export function mergeRibSettings(incoming,read,write,limit,replace=(a,b)=>Date.parse(b.updatedAt)>Date.parse(a.updatedAt)){
 if(!incoming.length)return;
 const current=read(),rows=new Map(current.map(r=>[r.id,r]));
 for(const r of incoming){
  const previous=rows.get(r.id);
  if(!previous||replace(previous,r))rows.set(r.id,r);
 }
 const merged=[...rows.values()];
 if(limit&&merged.length>limit)merged.splice(0,merged.length-limit);
 if(!sameValue(current,merged))write(merged);
}
