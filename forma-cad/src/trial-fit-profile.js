// Match comparable trials before estimating the next clearance. A missing
// field in an old record is never assigned an invented printing condition.
export const orientations={unknown:'未指定',vertical:'縦向き',horizontal:'横向き',oblique:'斜め'};
const numbers=['ball','shaft','wall','layer'];
const limits={ball:1000,shaft:1000,wall:500,layer:3};
export function fitContext(raw){
 const out={};
 if(raw?.orientation!=='unknown'&&Object.hasOwn(orientations,raw?.orientation))out.orientation=raw.orientation;
 for(const key of numbers){
  const v=raw?.[key];if(Number.isFinite(v)&&v>0&&v<=limits[key])out[key]=Number(v.toFixed(4));
 }
 return out;
}
export function gradeFit(rows,raw){
 const request=fitContext(raw);
 const matches=rows.flatMap(row=>{
  const sample=fitContext(row.context);
  let joint=0,penalty=0,miss=0;
  if(request.orientation&&sample.orientation&&request.orientation!==sample.orientation)return [];
  if(request.orientation&&sample.orientation)joint+=3;
  else if(request.orientation||sample.orientation)miss++;
  for(const key of numbers){
   const v=sample[key],goal=request[key];
   if(!v||!goal){if(v||goal)miss++;continue;}
   const gap=Math.abs(goal-v)/goal;
   if(gap>({wall:.3,layer:.25,ball:.15,shaft:.15})[key]+1e-7)return [];
   joint+=key==='layer'?1:2;penalty+=gap;
  }
  return [{row,score:joint-miss*.35-penalty,exact:!miss&&penalty<1e-6}];
 });
 if(!matches.length)return {records:[],match:'none'};
 const top=Math.max(...matches.map(m=>m.score));
 // The same score can represent different print axes or diameters. Choose
 // the newest equally good condition, then only learn from that group.
 const near=matches.filter(m=>top-m.score<=.00001);
 const signature=m=>JSON.stringify(fitContext(m.row.context));
 const selected=signature(near.at(-1));
 const choice=near.filter(m=>signature(m)===selected).slice(-30);
 const exact=choice.every(m=>m.exact);
 return {records:choice.map(m=>m.row),match:exact?'exact':'similar'};
}
export function contextLabel(raw){
 const p=fitContext(raw);
 return [p.ball&&'球 Ø'+p.ball,p.shaft&&'軸 Ø'+p.shaft,p.wall&&'壁 '+p.wall,p.layer&&'積層 '+p.layer,
  p.orientation&&orientations[p.orientation]].filter(Boolean).join(' ／ ')||'詳細なし';
}
export function featureConditions(kind,spec,profile){
 const p=spec||{};
 const shaft=kind==='ballJoint'?p.neckDiameter:kind==='bossJoint'?p.diameter:
  kind==='thread'?p.diameter||p.nominalDiameter:p.pinDiameter;
 const wall=kind==='bossJoint'?p.bossWall:kind==='cylinderHinge'?p.hingeWall:
  kind==='snapLid'?p.lidWall||p.bodyWall:kind==='offsetHinge'?p.wall||p.bodyWall:p.wall;
 return fitContext({ball:p.ballDiameter,shaft,wall,layer:profile.layerHeight});
}
const inputs={
 ballJoint:{ball:'#ball-joint-ballDiameter',shaft:'#ball-joint-neckDiameter',wall:'#ball-joint-wall'},
 offsetHinge:{shaft:'[data-key=pinDiameter]',wall:'[data-key=bodyWall]'},
 cylinderHinge:{shaft:'#cylinder-hinge-pinDiameter',wall:'#cylinder-hinge-hingeWall'},
 snapLid:{wall:'#snap-lid-lidWall'},slideLid:{wall:'#slide-lid-wall'},
 bossJoint:{shaft:'#boss-joint-diameter',wall:'#boss-joint-bossWall'},
 coilJoint:{wall:'#cad-wall'},thread:{shaft:'#thread-size'}
};
export function commandConditions(dialog,kind,profile,preferred={}){
 const request={...preferred,layer:profile.layerHeight};
 for(const [key,selector] of Object.entries(inputs[kind]||{})){
  const element=dialog.querySelector(selector);
  const value=element&&parseFloat(element.value??element.textContent);
  if(Number.isFinite(value)&&value>0)request[key]=value;
 }
 return fitContext(request);
}
