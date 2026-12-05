const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
export function supportHull(points){
 const sorted=[...new Map(points.filter(p=>p?.length>=2&&p.slice(0,2).every(Number.isFinite)).map(p=>[p[0].toFixed(6)+','+p[1].toFixed(6),p.slice(0,2)])).values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);if(sorted.length<3)return sorted;
 const lower=[],upper=[];for(const p of sorted){while(lower.length>=2&&cross(lower.at(-2),lower.at(-1),p)<=1e-9)lower.pop();lower.push(p);}for(const p of sorted.toReversed()){while(upper.length>=2&&cross(upper.at(-2),upper.at(-1),p)<=1e-9)upper.pop();upper.push(p);}return lower.slice(0,-1).concat(upper.slice(0,-1));
}
export function supportMargins(hull,center){if(hull.length<3)return [];return hull.map((a,i)=>{const b=hull[(i+1)%hull.length],length=Math.hypot(b[0]-a[0],b[1]-a[1]),outward=[(b[1]-a[1])/length,(a[0]-b[0])/length];return {outward,margin:-(center[0]-a[0])*outward[0]-(center[1]-a[1])*outward[1]};});}
export function supportAssessment(points,center,desired){const hull=supportHull(points),margins=supportMargins(hull,center);return {known:margins.length>0,hull,center:[...center],desired,margin:margins.length?Math.min(...margins.map(e=>e.margin)):null,weak:margins.filter(e=>e.margin<desired-.01)};}
