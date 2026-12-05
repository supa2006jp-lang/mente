import {preserveIndividualRibParts} from './rib-individual-settings.js';
import {reinforcementRibSettings} from './reinforcement-rib-settings.js';
import {ribLayoutSettings} from './rib-auto-layout.js';
import {manualContactAt} from './rib-manual-contact.js';
import {layoutContactRows,contactPatch} from './rib-layout-contact-edits.js';
import {ribRotate} from './rib-layout-controls.js';

export function addRibAtReference(input,analysis,target,ref){
 const layout=input.type==='reinforcementRibLayout',placement=analysis.placements?.find(p=>p.id===target),part=analysis.parts?.find(p=>p.target===target)?.analysis||analysis;
 if(!ref||![ref.point,ref.normal].every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)))throw Error('部品の側面を選び直してください。');
 const rows=layout?layoutContactRows(analysis).filter(c=>c.target===target):(part.contactDetails||[]).map(c=>({...c,target,plate:0}));
 if(!rows.length||layout&&!placement?.supported)throw Error('補強されている部品の側面を選んでください。');
 const old=layout?input.partSettings?.[target]:input.overrides?.[target],p=reinforcementRibSettings({...layout?input.rib:input,...old,target,direction:layout?placement.sourceDirection:part.direction??input.direction});
 if(layout)p.sides=analysis.reserved.find(g=>g.targets.includes(target)).targets.length>1?1:2;
 const anchor=layout?[placement.pivot[0],placement.pivot[1],placement.pivot[2]-placement.position[2]]:rows[0].anchor;
 const added=manualContactAt(p,ref,anchor),max=layout?placement.position[2]*2:part.sourceBounds[1][2]-part.sourceBounds[0][2];
 if(added.height+p.tabHeight+.8>=max)throw Error('部品の上端から離れた側面を選んでください。');
 if(rows.length>=264)throw Error('横つなぎは部品ごとに264本までです。');
 if(rows.some(c=>c.side===added.side&&Math.abs(c.localHeight-added.height)<3.5))throw Error('既存の接続から高さを3.5 mm以上離してください。');
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
 for(const f of [...p.protectedFaces,...layout?input.protectedFacesByTarget?.[target]||[]:[]])if(dot(f.normal,ref.normal)>.95&&Math.abs(dot(ref.point.map((v,i)=>v-f.point[i]),f.normal))<.2)throw Error('接続禁止に指定した面です。');
 if(p.protectedRegions.some(r=>Math.hypot(...r.point.map((v,i)=>v-ref.point[i]))<r.radius+p.tabWidth/2))throw Error('接続禁止の範囲内です。');
 const angle=p.direction+added.side*90,rad=angle*Math.PI/180;
 added.surface=(ref.point[0]-anchor[0])*Math.cos(rad)+(ref.point[1]-anchor[1])*Math.sin(rad);
 const patch={direction:p.direction,supportMode:'independent',sideLevels:{},manualContacts:[...rows.map(c=>({side:c.side,height:c.localHeight,tangent:c.tangent})),added],contactOverrides:rows.map(c=>contactPatch({...c,sourceDirection:p.direction},{}))};
 const next=structuredClone(input);
 if(layout){next.partSettings??={};next.partSettings[target]={...old,...patch,sourceDirection:p.direction};next.locks=analysis.reserved.map(g=>({targets:g.targets,center:g.center,rotation:g.rotation,facing:g.facing,spacing:g.spacing,plate:g.plate||0}));delete next.layoutReviews;}
 else{next.autoDirection=false;preserveIndividualRibParts(next,input,analysis);if(next.targets?.length){next.overrides??={};for(const part of analysis.parts||[])next.overrides[part.target]={...next.overrides[part.target],direction:part.analysis.direction};next.overrides[target]={...next.overrides[target],...patch};}if(next.target===target||!next.targets)Object.assign(next,patch);delete next.gcodeReview;}
 const source=rows.filter(c=>c.side===added.side).sort((a,b)=>Math.abs(a.localHeight-added.height)-Math.abs(b.localHeight-added.height))[0]||rows[0];
 let origin=[ref.point[0],ref.point[1],anchor[2]+added.height],direction=[Math.cos(rad),Math.sin(rad),0];
 if(layout){origin=ribRotate(origin.map((v,i)=>v-placement.pivot[i]),placement.rotation).map((v,i)=>v+placement.position[i]);direction=ribRotate(direction,placement.rotation);}
 const c={...source,target,sourceDirection:p.direction,side:added.side,tangent:added.tangent,localHeight:added.height,previousHeight:added.height,surface:added.surface,heightLocked:false,bridge:{...source.bridge,origin,direction:direction.slice(0,2),height:p.tabHeight,halfWidth:Math.max(1.54,p.tabWidth+.45)/2},point:origin.map((v,i)=>v+(i<2?direction[i]*p.cutOffset:p.tabHeight/2))};
 return {input:layout?ribLayoutSettings(next):next,plan:{type:'add',reference:c,before:[],after:[c],rows:[...rows,c],column:rows.length,remaining:rows.length+1},contact:c};
}
