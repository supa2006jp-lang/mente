import {inks} from './organic-regions.js';
import {planPrintPlates,centerPrintPlacements} from './print-layout.js';
import {jointPlan} from './organic-joints.js';

export const pitch=200;
function preferred(s){
 const choices={};
 if(s.joint)for(const {j,index,order} of jointPlan(s)){
  const axis=j.axis.toLowerCase();
  choices[String.fromCharCode(65+index)]=axis+'-';
  choices[String.fromCharCode(65+order)]=axis+'+';
  choices['pin'+order]='xyz'[('xyz'.indexOf(axis)+(j.flip?1:2))%3]+'+';
 }
 return choices;
}
export function packingOptions(s){
 const {gap=4,margin=4,orientations={}}=s.printPack||{};
 if(![gap,margin].every(n=>Number.isFinite(n)&&n>=1&&n<=15))throw Error('間隔と端の余白は1〜15 mmです。');
 if(!orientations||typeof orientations!=='object'||Array.isArray(orientations))throw Error('印刷方向を選び直してください。');
 return {gap,margin,orientations};
}
// Compare a fresh single-filament layout with splitting each mixed bed
// by filament. Respect the specified spacing and keep the cheaper one.
function oneFilament(rows,mixed,params,aliases){
 const colors=[...new Set(rows.map(row=>row.color))],plates=[];
 let beforeCount=0;
 const extent=placements=>{
  const span=i=>Math.max(...placements.map(p=>p.max[i]))-Math.min(...placements.map(p=>p.min[i]));
  return {width:span(0),height:span(1)};
 };
 const cost=group=>group.reduce((sum,p)=>sum+p.used.width*p.used.height,0);
 for(const color of colors){
  const selected=rows.filter(r=>r.color===color);
  const orientations=Object.fromEntries(selected.map(r=>[r.id,params.orientations[r.id]]));
  const {plates:packed}=planPrintPlates(selected,{...params,orientations});
  const old=[];
  for(const bed of mixed){
   const placements=bed.placements.filter(p=>aliases.get(p.id).color===color);
   if(placements.length)old.push({...bed,placements,used:extent(placements)});
  }
  beforeCount+=old.length;
  const best=packed.length<old.length||packed.length===old.length&&cost(packed)<=cost(old)?packed:old;
  for(const bed of best)plates.push({...centerPrintPlacements(bed),color});
 }
 return {plates,pitch,byColor:true,colors,beforeCount};
}
export function packSections(s,info,items){
 const rows=[],aliases=new Map();let serial=0;
 for(const input of items){
  const {id,min,max}=input;
  const n=info.partNames?.find(p=>p.id===id);
  const code=n?.section==='pin'?'pin'+(++serial):n?.section||'A';
  if(!aliases.has(code)){
   const name=n?.section==='pin'?n.name:info.sectionTitles?.[code]||'部品 '+code;
   const color=(input.color||s.inks?.[0]||inks[0]).toLowerCase();
   const row={id:code,name,color,min:min.slice(),max:max.slice(),members:[]};
   rows.push(row);aliases.set(code,row);
  }
  const r=aliases.get(code);r.members.push(id);
  for(let k=0;k<3;k++){r.min[k]=Math.min(r.min[k],min[k]);r.max[k]=Math.max(r.max[k],max[k]);}
 }
 const {margin,gap,orientations:specified}=packingOptions(s);
 const auto={...preferred(s),...info.directions};
 const orientations=Object.fromEntries(rows.map(({id})=>[id,specified[id]||auto[id]||'z+']));
 const params={orientations,margin,gap,allowRotation:true,bed:[180,180,180]};
 const {plates}=planPrintPlates(rows,params);
 const plan=s.kit?.layout==='color'?oneFilament(rows,plates,params,aliases):{plates,pitch};
 for(const plate of plan.plates)for(const p of plate.placements)p.members=aliases.get(p.id).members;
 return plan;
}
function move(obj,p,k){
 const center=[0,0,0];
 switch(p.orientation){
  case 'x+':obj.shape=obj.shape.rotate(-90,center,[0,1,0]);break;
  case 'x-':obj.shape=obj.shape.rotate(90,center,[0,1,0]);break;
  case 'y+':obj.shape=obj.shape.rotate(90,center,[1,0,0]);break;
  case 'y-':obj.shape=obj.shape.rotate(-90,center,[1,0,0]);break;
  case 'z-':obj.shape=obj.shape.rotate(180,center,[1,0,0]);break;
 }
 if(p.rotation)obj.shape=obj.shape.rotate(p.rotation,p.pivot,[0,0,1]);
 const shift=p.translation.slice();shift[0]+=k*pitch;obj.shape=obj.shape.translate(shift);
}
// All colours of one piece share a bounding box and a single rigid transform.
// In particular, the eyes cannot be packed as separate loose objects.
export function arrangePrint(s,info,emit,produce){
 const held=[];
 try{
  produce((id,shape,src,color)=>held.push({id,shape:shape.clone(),src,color}));
  const items=held.map(({id,shape,color})=>{
   const b=shape.boundingBox;
   try{const [min,max]=b.bounds;return {id,min,max,color};}finally{b.delete();}
  });
  const packing=packSections(s,info,items);
  for(const [i,plate] of packing.plates.entries())for(const plan of plate.placements){
   for(const id of plan.members)move(held.find(a=>a.id===id),plan,i);
  }
  for(const {id,shape,src,color} of held)emit(id,shape,src,color);
  info.packing=packing;
 }finally{for(const obj of held)obj.shape.delete();}
}
