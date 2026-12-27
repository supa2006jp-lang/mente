import {mainCommands,recommend,selectionPriority} from './solid-suggestions.js';

const storageKey='forma.solid.layout.v1';
const groupNames=['plane','surface','body','multi','multi-face','edge','point'];
export const menuScales=[65,75,85,100];

export function layoutGroup(ctx){
 if(ctx.faceCount>1)return 'multi-face';
 if(ctx.edges?.length)return 'edge';
 return groupNames.includes(ctx.kind)?ctx.kind:'point';
}
function stableIds(value){
 return Array.isArray(value)?[...new Set(value.filter(id=>typeof id==='string'&&/^[a-z][a-z0-9-]{0,79}$/i.test(id)))].slice(0,160):[];
}
function clean(data){
 const other=stableIds(data?.other);
 return {order:stableIds(data?.order),main:stableIds(data?.main).filter(id=>!other.includes(id)),other};
}
export function menuLayout(storage){
 let data={};
 try{storage??=globalThis.localStorage;data=JSON.parse(storage?.getItem(storageKey)||'{}')||{};}catch{}
 let scale=menuScales.includes(data.scale)?data.scale:75;
 const groups={};
 for(const key of groupNames)if(data.groups?.[key])groups[key]=clean(data.groups[key]);
 function save(){try{storage?.setItem(storageKey,JSON.stringify({scale,groups}));}catch{}}
 return {
  get scale(){return scale;},
  set scale(value){if(menuScales.includes(value)){scale=value;save();}},
  read(ctx){return clean(groups[layoutGroup(ctx)]);},
  write(ctx,settings){
   const key=layoutGroup(ctx);
   if(settings)groups[key]=clean(settings);else delete groups[key];
   save();
  }
 };
}

// Project-dependent edit buttons keep their own labels, order and availability.
// Only stable, currently available command IDs can enter the layout editor.
export const movableCommand=a=>!a.holeId&&!a.thread&&!a.editId&&!a.reason;
export function menuSections(items,ctx,prefs,settings){
 const context=selectionPriority(items,ctx,prefs);
 const leading=context?.primary||[...items.filter(a=>a.entryEdge),...recommend(items,ctx,prefs)];
 const ordered=[...new Set([...leading,...(context?.rest||items)])];
 const normal=mainCommands(items,prefs,ctx),main=[],other=[];
 const {order,main:keep,other:send}=clean(settings);
 const rank=new Map(order.map((id,i)=>[id,i]));
 if(order.length)ordered.sort((a,b)=>(rank.get(a.id)??rank.size)-(rank.get(b.id)??rank.size));
 for(const item of ordered){
  const isMain=send.includes(item.id)?false:keep.includes(item.id)||normal.has(item);
  (isMain?main:other).push(item);
 }
 return {context,leading,main,other,custom:order.length>0};
}

// Preserve slots belonging to unavailable commands, e.g. Join on a single solid.
export function updateLayout(settings,sections,id,destination,index){
 const lists={main:sections.main.map(a=>a.id),other:sections.other.map(a=>a.id)};
 const source=lists.main.includes(id)?'main':'other';
 if(!lists[source].includes(id)||!['main','other'].includes(destination))return settings;
 const from=lists[source].indexOf(id);
 lists[source].splice(from,1);
 const to=Math.max(0,Math.min(index,lists[destination].length));
 if(source===destination&&from===to)return settings;
 lists[destination].splice(to,0,id);
 const next=clean(settings);
 if(source!==destination){
  next[source]=next[source].filter(v=>v!==id);
  if(!next[destination].includes(id))next[destination].push(id);
 }
 const visible=lists.main.concat(lists.other),available=new Set(visible);
 let i=0;
 next.order=next.order.map(old=>available.has(old)?visible[i++]:old).concat(visible.slice(i));
 return next;
}
