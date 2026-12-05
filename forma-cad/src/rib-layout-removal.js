import {fuseSolids} from './solid-fuse.js';import {makeRemovalMeshes} from './reinforcement-rib-production.js';import {checkRibRemoval} from './reinforcement-rib-removal.js';import {checkRibRemovalOrder} from './reinforcement-rib-order.js';
export function checkLayoutRemoval(moved,records,p,bodies){
 if(!records.length)return {...(p.captureAnimation?{animation:{pieces:[],contacts:[],orderCheck:{order:[],unresolved:[],rows:[]},tools:[]}}:{}),checked:true,tools:[],toolBlocked:0,uncheckedTools:0,order:[],unresolved:[],rows:[],pieces:[],complete:true,note:'補強対象はありません。'};
 const owned=[],keep=s=>(owned.push(s),s),sources=keep(fuseSolids([...moved.values()])),others=new Map([...bodies].filter(([id])=>!moved.has(id))),pieces=[],tools=[],allContacts=[];let uncheckedTools=0;
 try{
  for(const [group,r]of records.entries()){
   const obstacles=new Map([...others,...records.filter(x=>x!==r).map((x,i)=>['support-'+i,x.aid])]),contacts=r.contacts.slice(0,Math.max(0,120-tools.length));uncheckedTools+=r.contacts.length-contacts.length;
   const check=checkRibRemoval(sources,r.aid,[],contacts,{...p.rib,target:null,skipPullCheck:true},obstacles);tools.push(...check.tools.map(t=>({...t,group,contactIndex:allContacts.length+t.number-1})));
   const cuts=r.removalMeshes||makeRemovalMeshes([{shape:r.aid,allSides:true,side:0,direction:r.direction}],r.contacts,[],keep);const contactOffset=allContacts.length;allContacts.push(...r.contacts.map(c=>({...c,group})));pieces.push(...cuts.map(c=>({...c,group,contacts:c.contacts.map(i=>i+contactOffset)})));
  }
  const order=checkRibRemovalOrder(sources,pieces,others,null),toolBlocked=tools.filter(t=>!t.clear).length;
  return {...(p.captureAnimation?{animation:{pieces:pieces.map(({brep,...c})=>c),contacts:allContacts,orderCheck:order,tools}}:{}),...order,checked:true,toolBlocked,uncheckedTools,tools,pieces:pieces.map(p=>({group:p.group,direction:p.direction,from:p.from,to:p.to})),complete:order.complete&&!toolBlocked&&!uncheckedTools,note:order.note+' 工具は指定した先端2枚の通過範囲を確認します。グリップ形状は含みません。'+(uncheckedTools?' 工具検査は120接続までで、残りは未確認です。':'')};
 }finally{owned.reverse().forEach(s=>s.delete());}
}
