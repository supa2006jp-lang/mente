import {recommend} from './solid-suggestions.js';

// Rank only commands already available for this selection. The same buttons
// handle focus, previews and clicks in both views.
const key='forma.solid.menu-view.v1';
export function menuView(storage){
 let simple=true;
 try{storage??=globalThis.localStorage;simple=storage?.getItem(key)!=='standard';}catch{}
 return {get simple(){return simple;},set simple(on){
  simple=!!on;try{storage?.setItem(key,simple?'simple':'standard');}catch{}
 }};
}

export function briefActions({primary=[],tools=[],source=[],suggested=[],pinned=[],frequent=[],recent=[]}){
 const order=[];
 function take(list,n=6){
  for(const item of list){
   if(n===0||order.length>=6)break;
   if(item&&!order.includes(item)){order.push(item);n--;}
  }
 }
 // Protect the direct edits for the clicked feature before personalisation.
 take(primary,2);
 take(tools,2);
 if(!primary.length)take(suggested,2);
 take(pinned,1);
 take(frequent,1);
 take(tools,2);
 take(source,1);
 take(recent,1);
 take(suggested);
 take(primary);take(source);take(tools);take(pinned);
 return order;
}

export function markBriefActions({quick,origin,shortcuts,top,actions,prefs,command,current}){
 const buttons=box=>[...box.querySelectorAll('button:enabled')];
 const quickButtons=buttons(quick),sourceButtons=buttons(origin),tools=buttons(shortcuts);
 // A hole elsewhere on the part must not displace the face or edge tools.
 const primary=quickButtons.filter(el=>el.dataset.command!=='existing-holes');
 const source=sourceButtons.filter(el=>el.dataset.edit);
 // Moving or copying a hole is more common than removing it. Destructive
 // commands remain available in the complete menu.
 const features=['position','copy','fit','layout','align','transfer','section','diameter'];
 const preferred=tools.filter(el=>features.includes(el.dataset.feature))
  .sort((a,b)=>features.indexOf(a.dataset.feature)-features.indexOf(b.dataset.feature));
 const contextual=tools.filter(el=>el.dataset.related||el.dataset.command==='selection-print-bed');
 if(current.kind==='body'&&!primary.length)contextual.unshift(...quickButtons);
 const recommended=buttons(top);
 const byId=new Map([...quickButtons,...sourceButtons,...tools,...recommended].map(el=>[el.dataset.command,el]));
 const common=items=>items.filter(a=>!a.reason&&!a.button?.disabled&&
  !['delete','hide','rename','body-quick-cut'].includes(a.id)).map(a=>{
   if(!byId.has(a.id)){
    const el=command(a);
    if(prefs.pinned(a))el.dataset.pinned='';
    byId.set(a.id,el);
   }
   return byId.get(a.id);
  });
 const pinned=common(prefs.favorites(actions));
 const frequent=common(prefs.frequent(actions));
 const recent=common(prefs.recent(actions));
 const suggested=common(recommend(actions,current,null,6));
 const ordered=briefActions({primary,source,tools:primary.length?preferred:[],pinned,frequent,recent,
  suggested:[...suggested.slice(0,3),...contextual,...preferred,...suggested,...recommended]});
 for(const el of [...quickButtons,...sourceButtons,...tools,...recommended]){
  el.removeAttribute('data-brief-action');el.style.removeProperty('--brief-order');
 }
 for(const [i,el] of ordered.entries()){
  el.dataset.briefAction=String(i+1);
  el.style.setProperty('--brief-order',i+1);
  if(!el.parentNode){el.dataset.briefOnly='';top.append(el);}
 }
}
