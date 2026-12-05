import {plateKeepouts,areaOverlap} from './rib-layout-keepouts.js';
export function routePartBounds(candidate,items,plate){return candidate.plan.placements.filter(p=>(p.plate??0)===plate).flatMap(p=>{const item=items.find(v=>v.id===p.id);if(!item)return [];const size=item.max.map((v,i)=>v-item.min[i]),angle=p.rotation*Math.PI/180,c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle)),half=[(size[0]*c+size[1]*s)/2,(size[0]*s+size[1]*c)/2],pos=p.platePosition||p.position;return [{id:p.id,min:pos.slice(0,2).map((v,i)=>v-half[i]),max:pos.slice(0,2).map((v,i)=>v+half[i]),zMin:pos[2]-size[2]/2,zMax:pos[2]+size[2]/2}];});}
export function routePreview(candidate,items,bridge,path){
 const height=bridge.height??candidate.input.rib.footThickness,parts=routePartBounds(candidate,items,bridge.plate).filter(p=>p.zMin<height&&p.zMax>0),areas=plateKeepouts(candidate.input,bridge.plate),margin=(candidate.input.margin||0)+(candidate.input.brimWidth||0),bed=candidate.input.bed,width=bridge.width??2;
 const check=(a,b,extra)=>{const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(len<.001)return ['短すぎる区間'];const u=[dx/len,dy/len],v=[-u[1],u[0]],half=width/2+extra,cap=.35+extra,points=[[-cap,-half],[-cap,half],[len+cap,-half],[len+cap,half]].map(([x,y])=>a.map((n,i)=>n+u[i]*x+v[i]*y)),min=[0,1].map(i=>Math.min(...points.map(p=>p[i]))),max=[0,1].map(i=>Math.max(...points.map(p=>p[i]))),hits=[];
  if(min.some((n,i)=>n< -bed[i]/2+margin||max[i]>bed[i]/2-margin))hits.push('印刷範囲・余白');
  for(const p of parts){const rect=[[p.min[0],p.min[1]],[p.max[0],p.min[1]],[p.max[0],p.max[1]],[p.min[0],p.max[1]]];const separated=[[1,0],[0,1],u,v].some(axis=>{const aa=points.map(q=>q[0]*axis[0]+q[1]*axis[1]),bb=rect.map(q=>q[0]*axis[0]+q[1]*axis[1]);return Math.max(...aa)<=Math.min(...bb)||Math.max(...bb)<=Math.min(...aa);});if(!separated)hits.push('部品 '+p.id);}
  for(const area of areas)if(areaOverlap(min,max,area))hits.push('禁止領域 '+area.name);return hits;
 };
 return path.slice(1).map((b,i)=>{const a=path[i],hits=check(a,b,0),near=hits.length?[]:check(a,b,1);return {index:i,a,b,status:hits.length?'blocked':near.length?'near':'clear',hits:hits.length?hits:near};});
}
