import {reinforcementRibSettings} from './reinforcement-rib-settings.js';
import {ribRotate} from './rib-layout-controls.js';
export function layoutContactEligibility(input,analysis,target,ref,{surfaceOnly=false}={}){
 const no=(code,message)=>({ok:false,code,message});
 const placement=analysis.placements.find(p=>p.id===target),group=analysis.reserved.find(g=>g.targets.includes(target));
 if(!placement?.supported||!group)return no('unsupported','この部品は補強対象ではありません');
 if(!ref||![ref.point,ref.normal].every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)))return no('reference','面の位置を取得できません');
 const p=reinforcementRibSettings({...input.rib,...input.partSettings?.[target],target,direction:placement.sourceDirection});
 const normal=ribRotate(ref.normal,(360-p.direction)%360),directions=[normal[0],normal[1],-normal[0],-normal[1]].slice(0,group.targets.length>1?1:2),side=directions.indexOf(Math.max(...directions));
 if(Math.hypot(normal[0],normal[1])<.7)return no('horizontal','上面・底面です。壁へ向く側面を選んでください');
 if(directions[side]<.5)return no('back','壁の反対側、または壁に向いていない面です');
 if(surfaceOnly)return {ok:true,code:'surface',message:'壁に向く候補面です。高さを選んでください',side};
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 for(const face of [...(input.partSettings?.[target]?.protectedFaces||[]),...(input.protectedFacesByTarget?.[target]||[])])if(dot(face.normal,ref.normal)>.95&&Math.abs(dot(ref.point.map((v,i)=>v-face.point[i]),face.normal))<.2)return no('protected','接続禁止に指定した面です');
 for(const region of p.protectedRegions||[])if(distance(region.point,ref.point)<region.radius+p.tabWidth/2)return no('protected-region','接続禁止の範囲内です');
 const bottom=placement.pivot[2]-placement.position[2],height=Math.round((ref.point[2]-bottom-p.tabHeight/2)/p.layerHeight)*p.layerHeight;
 if(height<=2)return no('bottom','底面から2 mmより上を選んでください');
 const rows=analysis.plates.flatMap(v=>v.groups.flatMap(g=>g.contactDetails||[])).filter(c=>c.target===target);
 if(rows.some(c=>c.side===side&&Math.abs(c.localHeight-height)<3.5))return no('near','既存の接続から高さを3.5 mm以上離してください');
 if((p.preferredContacts||[]).length>=24)return no('limit','指定できる接続は部品ごとに24か所までです');
 return {ok:true,code:'candidate',message:'追加候補：底面から '+height.toFixed(2)+' mm。クリック後に実形状で確認します',side,height};
}
