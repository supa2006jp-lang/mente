import {basisFor} from './frames.js';
import {axisHits,mm,entryDiameter} from './hole-layout.js';
import {Box3} from 'three';
import {axialSurface} from './hole-clearance.js';

// Common nominal lengths in mm. Availability depends on head style and
// supplier. The user can substitute the lengths in their own parts box.
export const commonLengths=[3,4,5,6,8,10,12,14,15,16,18,20,22,25,28,30,35,40,45,50,55,60,65,70,75,80,85,90,95,100,110,120,130,140,150,160,170,180,190,200];
export function parseLengths(value=''){
 const lengths=value.trim()?value.normalize('NFKC').trim().split(/[、,，\s]+/).map(Number):commonLengths;
 if(lengths.length>100||lengths.some(n=>!Number.isFinite(n)||n<.1||n>10000))
  throw Error('候補は長さを空白かカンマで区切って100個以内で指定してください');
 return [...new Set(lengths)].sort((a,b)=>a-b);
}
export function boltChoices(b,mate,limit,through,stock){
 const seat=b.flat?b.recess:b.base,pitch=b.pitch;
 const target=mate?.suggested??(limit-seat-(through?0:Math.min(pitch,limit*.1)));
 let min=b.flat?b.height+.1:.1,max=limit-seat+(through?Math.max(b.d,2):-.05);
 if(through&&!mate)min=Math.max(min,limit-seat);
 if(mate){
  const {grip,length,kind}=mate;
  min=Math.max(min,grip+Math.min(pitch,length));
  max=grip+length+(mate.through?2*pitch:-.05);
  if(kind==='nut'||kind==='pass'){
   min=Math.max(min,grip+length-(mate.nut?.sink??0));
   max=grip+length+Math.max(b.d,3*pitch);
  }
  if(kind==='insert')max=Math.min(max,grip+mate.insert.length);
 }
 const candidates=parseLengths(stock).filter(n=>n>=min-.0001&&n<=max+.0001)
  .sort((a,c)=>Math.abs(a-target)-Math.abs(c-target)||a-c);
 return {candidates:candidates.slice(0,4),target:mm(target),min:mm(min),max:mm(max)};
}

const socketWidths={'M1.6':1.5,M2:1.5,'M2.5':2,M3:2.5,'M3.5':3,M4:3,M5:4,M6:5,M8:6,M10:8,M12:10,M14:12,M16:14,M18:14,M20:17,M22:17,M24:19,M27:19,M30:22};
export function accessDimensions(b,options){
 const type=(!options.type||options.type==='auto')?(b.flat?'driver':'key'):options.type;
 const diameter=options.diameter??(type==='key'?mm((socketWidths[b.size]||b.d)/Math.cos(Math.PI/6)):Math.max(3,mm(b.d*1.4)));
 const length=options.length??40;
 if(!['key','driver'].includes(type)||![diameter,length].every(x=>Number.isFinite(x)&&x>=.1&&x<=10000))
  throw Error('工具の外径と差し込む長さを0.1〜10000 mmで指定してください');
 return {type,diameter,length};
}

// Check the full straight tool envelope from the bolt head outward.
// Start at the entry plane for a recessed head, excluding the planned cut.
export function toolAccess(placement,meshes,f,b,options){
 const tool=accessDimensions(b,options);
 const {diameter,length}=tool,{point,bodyId}=placement,{n}=basisFor(f);
 const outer=point.clone().addScaledVector(n,length-b.recess),head=point.clone().addScaledVector(n,-b.recess);
 const bounds=new Box3().setFromPoints([head,outer]).expandByScalar(diameter/2);
 if(b.recess>0&&diameter>(b.flat?b.head:entryDiameter(f))+.001)return {...tool,blocked:bodyId,at:0};
 let nearest=Infinity;
 for(const [id,mesh] of meshes){
  const g=mesh.geometry;
  if(mesh.visible===false||!g?.attributes?.position)continue;
  if(!g.boundingBox)g.computeBoundingBox();
  if(!g.boundingBox.intersectsBox(bounds))continue;
  const offset=id===bodyId?Math.max(0,b.recess):0;
  if(offset>=length)continue;
  // The head may already be inside another body. An exit before
  // any entry along the centreline also blocks the insertion.
  const inside=id!==bodyId&&axisHits(g,head,n.clone().negate())[0]?.facing<0;
  const depth=inside?0:axialSurface(g,head,f,{radius:diameter/2,outward:true,
   from:offset+(id===bodyId ? .0001:0),to:Math.min(length-.0001,nearest)});
  if(depth<nearest){
   nearest=depth;tool.blocked=id;tool.at=mm(depth);
  }
 }
 return tool;
}
